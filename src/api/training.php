<?php

declare(strict_types=1);

if (function_exists('set_time_limit')) {
    @set_time_limit(0);
}

require_once __DIR__ . '/../engine/PokerGame.php';
require_once __DIR__ . '/../engine/OddsCalculator.php';
require_once __DIR__ . '/../engine/AiPlayer.php';

use PokerMaster\Engine\PokerGame;
use PokerMaster\Engine\OddsCalculator;
use PokerMaster\Engine\AiPlayer;

header('Content-Type: application/json; charset=utf-8');

if (!function_exists('trainingFilePath')) {
function trainingFilePath(int $sessionId): string
{
    return __DIR__ . '/../db/pm_training_' . $sessionId . '.json';
}
}

if (!function_exists('handleTrainingRequest')) {
function handleTrainingRequest(): array
{
    $raw = $_GET['data'] ?? file_get_contents('php://input');
    $body = json_decode($raw ?: '{}', true);
    if (!is_array($body)) {
        http_response_code(400);
        return ['ok' => false, 'error' => 'Invalid JSON'];
    }

    $cmd = $body['cmd'] ?? 'load';

    if ($cmd === 'new') {
        $seatsCount = max(2, min(8, (int) ($body['seats'] ?? 2)));
        $startingChips = max(100, (int) ($body['chips'] ?? 1000));
        $players = [
            ['id' => 'hero', 'name' => 'You', 'is_ai' => false, 'chips' => $startingChips],
        ];
        for ($i = 1; $i < $seatsCount; $i++) {
            $players[] = ['id' => 'ai_' . $i, 'name' => 'AI #' . $i, 'is_ai' => true, 'chips' => $startingChips];
        }

        $game = PokerGame::newHand($players, 0, 10, 20);
        $game = runAiTurns($game, $body);
        $state = $game->getState();

        $sessionId = random_int(10000, 999999);
        @file_put_contents(trainingFilePath($sessionId), json_encode($state));

        return buildTrainingResponse($sessionId, $game);
    }

    $sessionId = (int) ($body['session_id'] ?? 0);
    $file = trainingFilePath($sessionId);
    if ($sessionId <= 0 || !is_file($file)) {
        return ['ok' => false, 'error' => 'Session not found'];
    }
    $state = json_decode((string) @file_get_contents($file), true);
    if (!is_array($state)) {
        return ['ok' => false, 'error' => 'Corrupt session'];
    }

    $game = new PokerGame($state);

    if ($cmd === 'next_hand') {
        $oldSeats = $state['seats'] ?? [];
        $players = [];
        foreach ($oldSeats as $s) {
            if (($s['chips'] ?? 0) > 0) {
                $players[] = [
                    'id' => $s['id'],
                    'name' => $s['name'],
                    'is_ai' => $s['is_ai'],
                    'chips' => $s['chips'],
                ];
            }
        }
        if (count($players) <= 1) {
            return [
                'ok' => true,
                'session_id' => $sessionId,
                'state' => $game->toPublicState(0),
                'odds' => null,
                'game_over' => true,
                'champion' => $players[0] ?? null,
            ];
        }
        $nextDealer = (($state['dealer'] ?? 0) + 1) % count($players);
        $game = PokerGame::newHand($players, $nextDealer, 10, 20);
        $game = runAiTurns($game, $body);

        @file_put_contents($file, json_encode($game->getState()));

        return buildTrainingResponse($sessionId, $game);
    }

    if ($cmd === 'action') {
        $seat = (int) ($body['seat'] ?? 0);
        $action = (string) ($body['action'] ?? 'check');
        $amount = (float) ($body['amount'] ?? 0);
        $rawSource = strtolower((string) ($body['ai_source'] ?? ''));
        $aiSource = match ($rawSource) {
            'ai', 'llm' => 'ai',
            'local' => 'local',
            default => null,
        };
        $res = $game->applyAction($seat, $action, $amount, $aiSource);
        if (!$res['ok']) {
            return $res;
        }
        $game = runAiTurns($game, $body);

        @file_put_contents($file, json_encode($game->getState()));
    }

    return buildTrainingResponse($sessionId, $game);
}
}

if (!function_exists('runAiTurns')) {
function runAiTurns(PokerGame $game, array $body = []): PokerGame
{
    if (!empty($body['use_client_ai'])) {
        return $game;
    }

    $cfg = [
        'api_key' => (string) ($body['api_key'] ?? ''),
        'ai_provider' => (string) ($body['ai_provider'] ?? 'gemini'),
    ];

    $guard = 0;
    while ($guard < 40) {
        $guard++;
        $st = $game->getState();
        if ($st['stage'] === PokerGame::STAGE_SHOWDOWN) {
            break;
        }
        $turn = $st['turn'];
        if (!($st['seats'][$turn]['is_ai'] ?? false)) {
            break;
        }
        $publicForAi = $game->toPublicState($turn);
        $decision = AiPlayer::decide($publicForAi, $turn, $cfg['api_key'], $cfg['ai_provider']);
        $res = $game->applyAction($turn, $decision['action'], $decision['amount'], $decision['source'] ?? 'local');
        if (!$res['ok']) {
            $toCall = max(0.0, ($st['current_bet'] ?? 0.0) - ($st['seats'][$turn]['bet'] ?? 0.0));
            $game->applyAction($turn, $toCall > 0 ? 'call' : 'check', 0.0, 'local');
        }
    }

    return $game;
}
}

if (!function_exists('buildTrainingResponse')) {
function buildTrainingResponse(int $sessionId, PokerGame $game): array
{
    $public = $game->toPublicState(0);
    $heroCards = $public['seats'][0]['cards'] ?? [];
    $activeOpponents = 0;
    foreach ($public['seats'] as $idx => $s) {
        if ($idx !== 0 && !$s['folded']) {
            $activeOpponents++;
        }
    }

    $odds = OddsCalculator::estimateEquity(
        $heroCards,
        $public['community'] ?? [],
        max(1, $activeOpponents),
        30
    );

    return [
        'ok' => true,
        'session_id' => $sessionId,
        'state' => $public,
        'odds' => $odds,
    ];
}
}

try {
    echo json_encode(handleTrainingRequest(), JSON_UNESCAPED_UNICODE);
} catch (\Throwable $e) {
    http_response_code(500);
    echo json_encode([
        'ok' => false,
        'error' => $e->getMessage(),
        'file' => basename($e->getFile()),
        'line' => $e->getLine(),
    ], JSON_UNESCAPED_UNICODE);
}
