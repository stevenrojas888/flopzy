<?php

declare(strict_types=1);

if (function_exists('set_time_limit')) {
    @set_time_limit(0);
}

require_once __DIR__ . '/../db/Database.php';
require_once __DIR__ . '/../engine/PokerGame.php';
require_once __DIR__ . '/../engine/GuayabitaGame.php';
require_once __DIR__ . '/../engine/AmbiciosoGame.php';

use PokerMaster\Db\Database;
use PokerMaster\Engine\PokerGame;
use PokerMaster\Engine\GuayabitaGame;
use PokerMaster\Engine\AmbiciosoGame;

header('Content-Type: application/json; charset=utf-8');

if (!function_exists('handleLoungeRequest')) {
function handleLoungeRequest(): array
{
    $pdo = Database::connect();
    $raw = $_GET['data'] ?? file_get_contents('php://input');
    $body = json_decode($raw ?: '{}', true);
    if (!is_array($body)) {
        http_response_code(400);
        return ['ok' => false, 'error' => 'Invalid JSON'];
    }

    $cmd = $body['cmd'] ?? 'state';

    if ($cmd === 'share_summary') {
        $text = (string) ($body['text'] ?? '');
        if ($text === '') {
            return ['ok' => false, 'error' => 'Empty text'];
        }
        $shared = \Phphone\Device::share($text);
        return ['ok' => $shared];
    }

    if ($cmd === 'create') {
        $tableId = strtoupper(substr(bin2hex(random_bytes(3)), 0, 6));
        $adminToken = bin2hex(random_bytes(8));
        $rawMode = (string) ($body['mode'] ?? 'poker');
        $mode = in_array($rawMode, ['guayabita', 'ambicioso'], true) ? $rawMode : 'poker';
        $currency = (string) ($body['currency'] ?? 'COP');
        $adminName = trim((string) ($body['name'] ?? 'Admin')) ?: 'Admin';
        $baseBet = max(1, (float) ($body['base_bet'] ?? 100));
        $smallBlind = max(0, (float) ($body['small_blind'] ?? 10));
        $bigBlind = max(0, (float) ($body['big_blind'] ?? 20));
        $ante = max(0, (float) ($body['ante'] ?? 0));
        $penalty = max(0, (float) ($body['penalty'] ?? $ante));
        $minBet = max(1, (float) ($body['min_bet'] ?? 10));

        $initState = [
            'mode' => $mode,
            'started' => false,
            'base_bet' => $baseBet,
            'small_blind' => $smallBlind,
            'big_blind' => $bigBlind,
            'ante' => $ante,
            'penalty' => $penalty,
            'min_bet' => $minBet,
            'dice_count' => (int) ($body['dice_count'] ?? 1) === 2 ? 2 : 1,
            'target_points' => max(10, (int) ($body['target_points'] ?? 100)),
            'two_dice_rule' => (string) ($body['two_dice_rule'] ?? 'classic'),
            'base_bet' => $ante > 0 ? $ante : 10,
            'game' => null,
        ];

        $pdo->prepare('INSERT INTO tables (id, admin_token, currency, state_json, created_at) VALUES (:id, :tok, :cur, :st, :c)')
            ->execute([
                ':id' => $tableId,
                ':tok' => $adminToken,
                ':cur' => $currency,
                ':st' => json_encode($initState),
                ':c' => date('c'),
            ]);

        $playerId = 'p_' . bin2hex(random_bytes(4));
        $pdo->prepare('INSERT INTO players (id, table_id, name, balance, seat) VALUES (:pid, :tid, :name, :bal, :seat)')
            ->execute([
                ':pid' => $playerId,
                ':tid' => $tableId,
                ':name' => $adminName,
                ':bal' => 1000.0,
                ':seat' => 0,
            ]);

        return buildLoungeResponse($pdo, $tableId, $playerId, $adminToken);
    }

    $tableId = strtoupper(trim((string) ($body['table_id'] ?? '')));
    if ($tableId === '') {
        return ['ok' => false, 'error' => 'Missing table_id'];
    }

    if ($cmd === 'join') {
        $name = trim((string) ($body['name'] ?? 'Player')) ?: 'Player';
        $existingId = (string) ($body['player_id'] ?? '');
        if ($existingId !== '') {
            $chk = $pdo->prepare('SELECT id FROM players WHERE id = :pid AND table_id = :tid');
            $chk->execute([':pid' => $existingId, ':tid' => $tableId]);
            if ($chk->fetch()) {
                $pdo->prepare('UPDATE players SET name = :n WHERE id = :pid AND table_id = :tid')
                    ->execute([':n' => $name, ':pid' => $existingId, ':tid' => $tableId]);
                return buildLoungeResponse($pdo, $tableId, $existingId, (string) ($body['admin_token'] ?? ''));
            }
        }

        $cntStmt = $pdo->prepare('SELECT COUNT(*) FROM players WHERE table_id = :tid');
        $cntStmt->execute([':tid' => $tableId]);
        $seat = (int) $cntStmt->fetchColumn();

        $playerId = 'p_' . bin2hex(random_bytes(4));
        $pdo->prepare('INSERT INTO players (id, table_id, name, balance, seat) VALUES (:pid, :tid, :name, 0, :seat)')
            ->execute([':pid' => $playerId, ':tid' => $tableId, ':name' => $name, ':seat' => $seat]);

        return buildLoungeResponse($pdo, $tableId, $playerId, '');
    }

    $playerId = (string) ($body['player_id'] ?? '');
    $adminToken = (string) ($body['admin_token'] ?? '');

    $tStmt = $pdo->prepare('SELECT * FROM tables WHERE id = :id');
    $tStmt->execute([':id' => $tableId]);
    $table = $tStmt->fetch();
    if (!$table) {
        return ['ok' => false, 'error' => 'Table not found'];
    }

    $state = json_decode($table['state_json'], true);

    if ($cmd === 'assign_chips') {
        if ($adminToken !== $table['admin_token']) {
            return ['ok' => false, 'error' => 'Unauthorized'];
        }
        $targetId = (string) ($body['target_player_id'] ?? '');
        $amount = (float) ($body['amount'] ?? 0);
        $mode = (string) ($body['mode'] ?? (!empty($state['started']) ? 'add' : 'set'));

        if ($mode === 'set') {
            $newBal = max(0.0, $amount);
            $pdo->prepare('UPDATE players SET balance = :b WHERE id = :pid AND table_id = :tid')
                ->execute([':b' => $newBal, ':pid' => $targetId, ':tid' => $tableId]);
        } else {
            $pdo->prepare('UPDATE players SET balance = MAX(0, balance + :b) WHERE id = :pid AND table_id = :tid')
                ->execute([':b' => $amount, ':pid' => $targetId, ':tid' => $tableId]);
        }

        $seatStmt = $pdo->prepare('SELECT seat, balance FROM players WHERE id = :pid AND table_id = :tid');
        $seatStmt->execute([':pid' => $targetId, ':tid' => $tableId]);
        $targetRow = $seatStmt->fetch();
        if ($targetRow && isset($state['game']['seats'][(int) $targetRow['seat']])) {
            $seatIdx = (int) $targetRow['seat'];
            if ($mode === 'set') {
                $state['game']['seats'][$seatIdx]['chips'] = (float) $targetRow['balance'];
            } else {
                $updatedChips = max(0.0, (float) ($state['game']['seats'][$seatIdx]['chips'] ?? 0) + $amount);
                $state['game']['seats'][$seatIdx]['chips'] = $updatedChips;
                $pdo->prepare('UPDATE players SET balance = :b WHERE id = :pid AND table_id = :tid')
                    ->execute([':b' => $updatedChips, ':pid' => $targetId, ':tid' => $tableId]);
            }
            $pdo->prepare('UPDATE tables SET state_json = :st WHERE id = :id')
                ->execute([':st' => json_encode($state), ':id' => $tableId]);
        }

        return buildLoungeResponse($pdo, $tableId, $playerId, $adminToken);
    }

    if ($cmd === 'start') {
        if ($adminToken !== $table['admin_token']) {
            return ['ok' => false, 'error' => 'Unauthorized'];
        }
        $pStmt = $pdo->prepare('SELECT * FROM players WHERE table_id = :tid AND balance > 0 ORDER BY seat ASC');
        $pStmt->execute([':tid' => $tableId]);
        $players = $pStmt->fetchAll();
        if (count($players) < 2) {
            return ['ok' => false, 'error' => 'Need at least 2 players with chips'];
        }

        $roster = array_map(static fn(array $p): array => [
            'id' => $p['id'],
            'name' => $p['name'],
            'is_ai' => false,
            'chips' => (float) $p['balance'],
        ], $players);

        if ($state['mode'] === 'guayabita') {
            $g = GuayabitaGame::newGame($roster, (float) ($state['base_bet'] ?? 10), (float) ($state['penalty'] ?? 10), (float) ($state['min_bet'] ?? 10));
            $state['game'] = $g->getState();
        } elseif ($state['mode'] === 'ambicioso') {
            $baseBet = (float) ($state['base_bet'] ?? 10);
            foreach ($roster as $p) {
                if ((float) $p['chips'] < $baseBet) {
                    return [
                        'ok' => false,
                        'error' => "{$p['name']} necesita al menos {$baseBet} fichas para cubrir la entrada (tiene {$p['chips']}). Agrega fichas con Refill antes de iniciar."
                    ];
                }
            }
            $g = AmbiciosoGame::newGame(
                $roster,
                $baseBet,
                (int) ($state['dice_count'] ?? 1),
                (int) ($state['target_points'] ?? 100),
                (string) ($state['two_dice_rule'] ?? 'classic')
            );
            $state['game'] = $g->getState();
        } else {
            $sb = (float) ($state['small_blind'] ?? 10);
            $bb = (float) ($state['big_blind'] ?? 20);
            $ante = (float) ($state['ante'] ?? 0);
            $prevDealer = isset($state['game']['dealer']) ? (int) $state['game']['dealer'] : -1;
            $nextDealer = ($prevDealer + 1) % count($roster);
            $g = PokerGame::newHand($roster, $nextDealer, $sb, $bb, $ante);
            $state['game'] = $g->getState();
        }
        $state['started'] = true;

        $pdo->prepare('UPDATE tables SET state_json = :st WHERE id = :id')
            ->execute([':st' => json_encode($state), ':id' => $tableId]);

        return buildLoungeResponse($pdo, $tableId, $playerId, $adminToken);
    }

    if ($cmd === 'action' && $state['started'] && is_array($state['game'])) {
        $pStmt = $pdo->prepare('SELECT seat FROM players WHERE id = :pid AND table_id = :tid');
        $pStmt->execute([':pid' => $playerId, ':tid' => $tableId]);
        $seatIdx = $pStmt->fetchColumn();
        if ($seatIdx === false) {
            return ['ok' => false, 'error' => 'Player not in table'];
        }
        $seatIdx = (int) $seatIdx;

        $act = (string) ($body['action'] ?? '');
        $amt = (float) ($body['amount'] ?? 0);

        if ($state['mode'] === 'guayabita') {
            $g = new GuayabitaGame($state['game']);
            $res = match ($act) {
                'roll' => $g->rollFirst($seatIdx),
                'pass' => $g->passTurn($seatIdx),
                'bet' => $g->betSecond($seatIdx, $amt),
                default => ['ok' => false, 'error' => 'Unknown action'],
            };
        } elseif ($state['mode'] === 'ambicioso') {
            $g = new AmbiciosoGame($state['game']);
            $res = match ($act) {
                'roll' => $g->roll($seatIdx),
                'bank' => $g->bank($seatIdx),
                default => ['ok' => false, 'error' => 'Unknown action'],
            };
        } else {
            $g = new PokerGame($state['game']);
            $res = $g->applyAction($seatIdx, $act, $amt);
        }

        if (!$res['ok']) {
            return $res;
        }
        $state['game'] = $g->getState();
        $pdo->prepare('UPDATE tables SET state_json = :st WHERE id = :id')
            ->execute([':st' => json_encode($state), ':id' => $tableId]);
        $updBal = $pdo->prepare('UPDATE players SET balance = :bal WHERE id = :pid AND table_id = :tid');
        foreach ($state['game']['seats'] ?? [] as $s) {
            if (isset($s['id'])) {
                $updBal->execute([':bal' => (float) ($s['chips'] ?? 0), ':pid' => $s['id'], ':tid' => $tableId]);
            }
        }
    }

    if ($cmd === 'request_refill') {
        $pStmt = $pdo->prepare('SELECT name FROM players WHERE id = :pid AND table_id = :tid');
        $pStmt->execute([':pid' => $playerId, ':tid' => $tableId]);
        $pName = $pStmt->fetchColumn();
        if ($pName === false) {
            return ['ok' => false, 'error' => 'Player not in table'];
        }
        $amt = max(1, (float) ($body['amount'] ?? 1000));
        if (!isset($state['refill_requests']) || !is_array($state['refill_requests'])) {
            $state['refill_requests'] = [];
        }
        $state['refill_requests'][$playerId] = [
            'player_id' => $playerId,
            'name' => (string) $pName,
            'amount' => $amt,
        ];
        $pdo->prepare('UPDATE tables SET state_json = :st WHERE id = :id')
            ->execute([':st' => json_encode($state), ':id' => $tableId]);
    }

    if ($cmd === 'approve_refill') {
        if ($adminToken === '' || $adminToken !== $table['admin_token']) {
            return ['ok' => false, 'error' => 'Only Admin can approve refill'];
        }
        $targetPid = (string) ($body['target_player_id'] ?? '');
        $approve = (bool) ($body['approve'] ?? true);
        if ($approve && $targetPid !== '') {
            $amt = max(1, (float) ($body['amount'] ?? 1000));
            $pdo->prepare('UPDATE players SET chips = chips + :amt WHERE id = :pid AND table_id = :tid')
                ->execute([':amt' => $amt, ':pid' => $targetPid, ':tid' => $tableId]);
            if (!empty($state['started']) && isset($state['game']['seats']) && is_array($state['game']['seats'])) {
                foreach ($state['game']['seats'] as &$s) {
                    if ((string) ($s['id'] ?? '') === $targetPid) {
                        $s['chips'] = (float) ($s['chips'] ?? 0) + $amt;
                    }
                }
                unset($s);
            }
        }
        unset($state['refill_requests'][$targetPid]);
        $pdo->prepare('UPDATE tables SET state_json = :st WHERE id = :id')
            ->execute([':st' => json_encode($state), ':id' => $tableId]);
    }

    if ($cmd === 'kick_player') {
        if ($adminToken !== $table['admin_token']) {
            return ['ok' => false, 'error' => 'Unauthorized'];
        }
        $targetId = (string) ($body['target_player_id'] ?? '');
        if ($targetId === '' || $targetId === $playerId) {
            return ['ok' => false, 'error' => 'Invalid target player'];
        }
        $state = json_decode($table['state_json'] ?? '{}', true) ?: [];
        if (!empty($state['started']) && !empty($state['game']['seats'])) {
            $seats = $state['game']['seats'];
            $turnIdx = $state['game']['turn'] ?? -1;
            $targetIdx = null;
            foreach ($seats as $idx => $s) {
                if ((string) ($s['id'] ?? '') === $targetId) {
                    $targetIdx = $idx;
                    break;
                }
            }
            if ($targetIdx !== null) {
                if (($state['mode'] ?? 'poker') === 'poker' && $turnIdx === $targetIdx) {
                    $state['game'] = PokerGame::applyAction($state['game'], $targetId, 'fold', 0);
                } elseif (isset($state['game']['seats'][$targetIdx])) {
                    $state['game']['seats'][$targetIdx]['folded'] = true;
                }
                $uStmt = $pdo->prepare('UPDATE tables SET state_json = :sj WHERE id = :tid');
                $uStmt->execute([':sj' => json_encode($state), ':tid' => $tableId]);
            }
        }
        $dStmt = $pdo->prepare('DELETE FROM players WHERE table_id = :tid AND id = :pid');
        $dStmt->execute([':tid' => $tableId, ':pid' => $targetId]);
        return buildLoungeResponse($pdo, $tableId, $playerId, $adminToken);
    }

    if ($cmd === 'close_table') {
        if ($adminToken === '' || $adminToken !== $table['admin_token']) {
            return ['ok' => false, 'error' => 'Only Admin can close the table'];
        }
        $state['closed'] = true;
        $pdo->prepare('UPDATE tables SET state_json = :st WHERE id = :id')
            ->execute([':st' => json_encode($state), ':id' => $tableId]);
    }

    return buildLoungeResponse($pdo, $tableId, $playerId, $adminToken);
}
}

if (!function_exists('buildLoungeResponse')) {
function buildLoungeResponse(PDO $pdo, string $tableId, string $playerId, string $adminToken): array
{
    $tStmt = $pdo->prepare('SELECT * FROM tables WHERE id = :id');
    $tStmt->execute([':id' => $tableId]);
    $table = $tStmt->fetch();

    $pStmt = $pdo->prepare('SELECT id, name, balance, seat FROM players WHERE table_id = :tid ORDER BY seat ASC');
    $pStmt->execute([':tid' => $tableId]);
    $players = $pStmt->fetchAll();

    $state = json_decode($table['state_json'], true);
    $viewerSeat = 0;
    foreach ($players as $p) {
        if ($p['id'] === $playerId) {
            $viewerSeat = (int) $p['seat'];
            break;
        }
    }

    if ($state['started'] && $state['mode'] === 'poker' && is_array($state['game'])) {
        $pg = new PokerGame($state['game']);
        $state['game'] = $pg->toPublicState($viewerSeat);
    }

    return [
        'ok' => true,
        'table_id' => $tableId,
        'currency' => $table['currency'],
        'is_admin' => $adminToken !== '' && $adminToken === $table['admin_token'],
        'admin_token' => $adminToken === $table['admin_token'] ? $adminToken : '',
        'player_id' => $playerId,
        'viewer_seat' => $viewerSeat,
        'players' => $players,
        'state' => $state,
    ];
}
}

try {
    echo json_encode(handleLoungeRequest(), JSON_UNESCAPED_UNICODE);
} catch (\Throwable $e) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => $e->getMessage()], JSON_UNESCAPED_UNICODE);
}
