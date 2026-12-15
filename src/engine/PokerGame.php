<?php

declare(strict_types=1);

namespace PokerMaster\Engine;

require_once __DIR__ . '/Deck.php';
require_once __DIR__ . '/HandEvaluator.php';

class PokerGame
{
    public const STAGE_PREFLOP = 'preflop';
    public const STAGE_FLOP = 'flop';
    public const STAGE_TURN = 'turn';
    public const STAGE_RIVER = 'river';
    public const STAGE_SHOWDOWN = 'showdown';

    private array $state;

    public function __construct(array $state)
    {
        $this->state = $state;
    }

    public static function newHand(array $players, int $dealerIndex = 0, float $smallBlind = 10, float $bigBlind = 20, float $ante = 0): self
    {
        $deck = new Deck();
        $count = count($players);

        $seats = [];
        foreach ($players as $idx => $p) {
            $seats[] = [
                'id' => $p['id'],
                'name' => $p['name'],
                'is_ai' => (bool) ($p['is_ai'] ?? false),
                'chips' => (float) $p['chips'],
                'bet' => 0.0,
                'total_bet' => 0.0,
                'cards' => $deck->drawMany(2),
                'folded' => false,
                'all_in' => false,
                'acted' => false,
            ];
        }

        $sbIdx = ($dealerIndex + 1) % $count;
        $bbIdx = ($dealerIndex + 2) % $count;
        if ($count === 2) {
            $sbIdx = $dealerIndex;
            $bbIdx = ($dealerIndex + 1) % $count;
        }

        $pot = 0.0;
        if ($ante > 0) {
            foreach ($seats as &$seat) {
                $paid = min($seat['chips'], $ante);
                $seat['chips'] -= $paid;
                $seat['total_bet'] += $paid;
                $pot += $paid;
                if ($seat['chips'] <= 0) {
                    $seat['all_in'] = true;
                }
            }
            unset($seat);
        }
        if ($smallBlind > 0) {
            $pot += self::postBlind($seats[$sbIdx], $smallBlind);
        }
        if ($bigBlind > 0) {
            $pot += self::postBlind($seats[$bbIdx], $bigBlind);
        }

        $firstTurn = ($bbIdx + 1) % $count;
        $minRaise = $bigBlind > 0 ? $bigBlind : max(1.0, $ante);

        return new self([
            'stage' => self::STAGE_PREFLOP,
            'dealer' => $dealerIndex,
            'turn' => $firstTurn,
            'pot' => $pot,
            'current_bet' => $bigBlind,
            'min_raise' => $minRaise,
            'small_blind' => $smallBlind,
            'big_blind' => $bigBlind,
            'ante' => $ante,
            'community' => [],
            'deck' => $deck->toArray(),
            'seats' => $seats,
            'winners' => [],
        ]);
    }

    private static function postBlind(array &$seat, float $amount): float
    {
        $paid = min($seat['chips'], $amount);
        $seat['chips'] -= $paid;
        $seat['bet'] += $paid;
        $seat['total_bet'] += $paid;
        if ($seat['chips'] <= 0) {
            $seat['all_in'] = true;
        }
        return $paid;
    }

    public function applyAction(int $seatIndex, string $action, float $amount = 0, ?string $aiSource = null): array
    {
        if ($this->state['stage'] === self::STAGE_SHOWDOWN) {
            return ['ok' => false, 'error' => 'Hand already finished'];
        }
        if ($seatIndex !== $this->state['turn']) {
            return ['ok' => false, 'error' => 'Not your turn'];
        }

        $seat = &$this->state['seats'][$seatIndex];
        if ($aiSource !== null) {
            $seat['ai_source'] = $aiSource;
        }
        $toCall = max(0.0, $this->state['current_bet'] - $seat['bet']);

        switch ($action) {
            case 'fold':
                $seat['folded'] = true;
                $seat['acted'] = true;
                break;

            case 'check':
                if ($toCall > 0) {
                    return ['ok' => false, 'error' => 'Cannot check facing a bet'];
                }
                $seat['acted'] = true;
                break;

            case 'call':
                $paid = min($seat['chips'], $toCall);
                $seat['chips'] -= $paid;
                $seat['bet'] += $paid;
                $seat['total_bet'] += $paid;
                $this->state['pot'] += $paid;
                if ($seat['chips'] <= 0) {
                    $seat['all_in'] = true;
                }
                $seat['acted'] = true;
                break;

            case 'bet':
            case 'raise':
                $targetBet = max($this->state['current_bet'] + $this->state['min_raise'], $amount);
                $needed = max(0.0, $targetBet - $seat['bet']);
                $paid = min($seat['chips'], $needed);
                $seat['chips'] -= $paid;
                $seat['bet'] += $paid;
                $seat['total_bet'] += $paid;
                $this->state['pot'] += $paid;

                if ($seat['bet'] > $this->state['current_bet']) {
                    $this->state['min_raise'] = $seat['bet'] - $this->state['current_bet'];
                    $this->state['current_bet'] = $seat['bet'];
                    foreach ($this->state['seats'] as $idx => &$other) {
                        if ($idx !== $seatIndex && !$other['folded'] && !$other['all_in']) {
                            $other['acted'] = false;
                        }
                    }
                    unset($other);
                }
                if ($seat['chips'] <= 0) {
                    $seat['all_in'] = true;
                }
                $seat['acted'] = true;
                break;

            case 'allin':
                $paid = $seat['chips'];
                $seat['chips'] = 0.0;
                $seat['bet'] += $paid;
                $seat['total_bet'] += $paid;
                $this->state['pot'] += $paid;
                $seat['all_in'] = true;
                $seat['acted'] = true;

                if ($seat['bet'] > $this->state['current_bet']) {
                    $this->state['current_bet'] = $seat['bet'];
                    foreach ($this->state['seats'] as $idx => &$other) {
                        if ($idx !== $seatIndex && !$other['folded'] && !$other['all_in']) {
                            $other['acted'] = false;
                        }
                    }
                    unset($other);
                }
                break;

            default:
                return ['ok' => false, 'error' => 'Unknown action'];
        }

        $this->advanceTurnOrStage();
        return ['ok' => true, 'state' => $this->state];
    }

    private function advanceTurnOrStage(): void
    {
        $active = [];
        $canAct = [];
        foreach ($this->state['seats'] as $idx => $s) {
            if (!$s['folded']) {
                $active[] = $idx;
                if (!$s['all_in']) {
                    $canAct[] = $idx;
                }
            }
        }

        if (count($active) === 1) {
            $winnerIdx = $active[0];
            $this->state['seats'][$winnerIdx]['chips'] += $this->state['pot'];
            $this->state['winners'] = [
                ['seat' => $winnerIdx, 'amount' => $this->state['pot'], 'hand' => 'Opponents folded'],
            ];
            $this->state['stage'] = self::STAGE_SHOWDOWN;
            return;
        }

        $allActed = true;
        foreach ($canAct as $idx) {
            if (!$this->state['seats'][$idx]['acted']) {
                $allActed = false;
                break;
            }
        }

        if ($allActed || count($canAct) === 0) {
            $this->nextStage();
            return;
        }

        $count = count($this->state['seats']);
        $next = ($this->state['turn'] + 1) % $count;
        for ($i = 0; $i < $count; $i++) {
            $s = $this->state['seats'][$next];
            if (!$s['folded'] && !$s['all_in']) {
                $this->state['turn'] = $next;
                return;
            }
            $next = ($next + 1) % $count;
        }
    }

    private function nextStage(): void
    {
        foreach ($this->state['seats'] as &$s) {
            $s['bet'] = 0.0;
            $s['acted'] = false;
        }
        unset($s);
        $this->state['current_bet'] = 0.0;
        $this->state['min_raise'] = $this->state['big_blind'];

        $deck = new Deck($this->state['deck']);

        switch ($this->state['stage']) {
            case self::STAGE_PREFLOP:
                $this->state['community'] = $deck->drawMany(3);
                $this->state['stage'] = self::STAGE_FLOP;
                break;
            case self::STAGE_FLOP:
                $this->state['community'][] = $deck->draw();
                $this->state['stage'] = self::STAGE_TURN;
                break;
            case self::STAGE_TURN:
                $this->state['community'][] = $deck->draw();
                $this->state['stage'] = self::STAGE_RIVER;
                break;
            case self::STAGE_RIVER:
                $this->resolveShowdown();
                return;
        }

        $this->state['deck'] = $deck->toArray();
        $canActCount = count(array_filter(
            $this->state['seats'],
            fn($s) => !$s['folded'] && !$s['all_in'] && $s['chips'] > 0
        ));
        if ($canActCount < 2) {
            $this->nextStage();
            return;
        }

        $count = count($this->state['seats']);
        $next = ($this->state['dealer'] + 1) % $count;
        for ($i = 0; $i < $count; $i++) {
            $s = $this->state['seats'][$next];
            if (!$s['folded'] && !$s['all_in']) {
                $this->state['turn'] = $next;
                return;
            }
            $next = ($next + 1) % $count;
        }
    }

    private function resolveShowdown(): void
    {
        $this->state['stage'] = self::STAGE_SHOWDOWN;
        $evaluated = [];
        $scoresBySeat = [];

        foreach ($this->state['seats'] as $idx => $s) {
            if ($s['folded']) {
                continue;
            }
            $seven = array_merge($s['cards'], $this->state['community']);
            $score = HandEvaluator::evaluateBest($seven);
            $scoresBySeat[$idx] = $score;
            $evaluated[] = [
                'seat' => $idx,
                'name' => $s['name'],
                'hand' => $score['name'] ?? 'High Card',
                'score' => $score,
            ];
        }

        if (empty($evaluated)) {
            return;
        }

        // Build side pot levels from all positive total_bet amounts
        $levels = [];
        foreach ($this->state['seats'] as $s) {
            $tb = (float) ($s['total_bet'] ?? 0.0);
            if ($tb > 0) {
                $levels[] = $tb;
            }
        }
        $levels = array_values(array_unique($levels));
        sort($levels);

        $payouts = [];
        $prevLevel = 0.0;

        foreach ($levels as $level) {
            $slicePot = 0.0;
            $eligible = [];
            foreach ($this->state['seats'] as $idx => $s) {
                $tb = (float) ($s['total_bet'] ?? 0.0);
                if ($tb > $prevLevel) {
                    $slicePot += min($tb, $level) - $prevLevel;
                }
                if (!$s['folded'] && $tb >= $level && isset($scoresBySeat[$idx])) {
                    $eligible[] = $idx;
                }
            }
            $prevLevel = $level;

            if ($slicePot <= 0 || empty($eligible)) {
                continue;
            }

            $bestSliceScore = null;
            $sliceWinners = [];
            foreach ($eligible as $idx) {
                $sc = $scoresBySeat[$idx];
                if ($bestSliceScore === null) {
                    $bestSliceScore = $sc;
                    $sliceWinners = [$idx];
                    continue;
                }
                $cmp = HandEvaluator::compareScores($sc, $bestSliceScore);
                if ($cmp > 0) {
                    $bestSliceScore = $sc;
                    $sliceWinners = [$idx];
                } elseif ($cmp === 0) {
                    $sliceWinners[] = $idx;
                }
            }

            $share = $slicePot / count($sliceWinners);
            foreach ($sliceWinners as $wIdx) {
                $payouts[$wIdx] = ($payouts[$wIdx] ?? 0.0) + $share;
            }
        }

        $winners = [];
        foreach ($payouts as $wIdx => $amt) {
            $this->state['seats'][$wIdx]['chips'] += $amt;
            $winners[] = [
                'seat' => $wIdx,
                'amount' => $amt,
                'hand' => $scoresBySeat[$wIdx]['name'] ?? 'Winner',
            ];
        }
        $this->state['winners'] = $winners;

        usort($evaluated, fn($a, $b) => HandEvaluator::compareScores($b['score'], $a['score']));
        $this->state['showdown_hands'] = array_map(function ($item) use ($payouts) {
            $amt = $payouts[$item['seat']] ?? 0.0;
            return [
                'seat' => $item['seat'],
                'name' => $item['name'],
                'hand' => $item['hand'],
                'is_winner' => $amt > 0,
                'amount' => $amt,
            ];
        }, $evaluated);
    }

    public function getState(): array
    {
        return $this->state;
    }

    /**
     * Returns state visible only to $viewerSeat (hides other players' hole cards unless showdown).
     */
    public function toPublicState(int $viewerSeat): array
    {
        $copy = $this->state;
        unset($copy['deck']);
        $isShowdown = $copy['stage'] === self::STAGE_SHOWDOWN;
        $activeCount = count(array_filter($copy['seats'], fn($seat) => !$seat['folded']));
        $revealAtShowdown = $isShowdown && $activeCount > 1;

        foreach ($copy['seats'] as $idx => &$s) {
            if ($idx !== $viewerSeat && (!$revealAtShowdown || $s['folded'])) {
                $s['cards'] = [];
            }
        }
        unset($s);

        return $copy;
    }
}
