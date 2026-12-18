<?php

declare(strict_types=1);

namespace PokerMaster\Engine;

class AmbiciosoGame
{
    private array $state;

    public function __construct(array $state)
    {
        $this->state = $state;
    }

    public static function newGame(
        array $players,
        float $baseBet = 10,
        int $diceCount = 1,
        int $targetPoints = 100,
        string $twoDiceRule = 'classic'
    ): self {
        $dice = $diceCount === 2 ? 2 : 1;
        $target = max(10, $targetPoints);
        $rule = in_array($twoDiceRule, ['classic', 'standard', 'soft'], true) ? $twoDiceRule : 'classic';

        $pot = 0.0;
        $seats = [];
        foreach ($players as $p) {
            $chips = (float) $p['chips'];
            $paid = min($chips, $baseBet);
            $pot += $paid;
            $seats[] = [
                'id' => $p['id'],
                'name' => $p['name'],
                'chips' => $chips - $paid,
                'score' => 0,
            ];
        }

        return new self([
            'mode' => 'ambicioso',
            'base_bet' => $baseBet,
            'dice_count' => $dice,
            'target_points' => $target,
            'two_dice_rule' => $rule,
            'pot' => $pot,
            'turn' => 0,
            'turn_points' => 0,
            'phase' => 'playing', // playing | finished
            'winner' => null,
            'last_dice' => $dice === 2 ? [random_int(1, 6), random_int(1, 6)] : [random_int(1, 6)],
            'last_event' => '', // roll | bank | bust_turn | bust_all | win
            'last_message' => '',
            'seats' => $seats,
        ]);
    }

    public function roll(int $seatIndex): array
    {
        if ($this->state['phase'] !== 'playing' || $seatIndex !== $this->state['turn']) {
            return ['ok' => false, 'error' => 'Not your turn to roll'];
        }

        $diceCount = (int) ($this->state['dice_count'] ?? 1);
        $rule = (string) ($this->state['two_dice_rule'] ?? 'classic');
        $seat = &$this->state['seats'][$seatIndex];

        $d1 = random_int(1, 6);
        $dice = [$d1];
        if ($diceCount === 2) {
            $d2 = random_int(1, 6);
            $dice[] = $d2;
        }
        $this->state['last_dice'] = $dice;

        $ones = count(array_filter($dice, fn(int $v) => $v === 1));

        if ($diceCount === 1 && $ones === 1) {
            $lost = (int) $this->state['turn_points'];
            $this->state['turn_points'] = 0;
            $this->state['last_event'] = 'bust_turn';
            $this->state['last_message'] = $seat['name'] . " sacó 1 y perdió {$lost} pts del turno.";
            $this->advanceTurn();
            return ['ok' => true, 'state' => $this->state];
        }

        if ($diceCount === 2) {
            if ($ones === 2 && $rule === 'classic') {
                $lostTotal = (int) $seat['score'] + (int) $this->state['turn_points'];
                $seat['score'] = 0;
                $this->state['turn_points'] = 0;
                $this->state['last_event'] = 'bust_all';
                $this->state['last_message'] = $seat['name'] . " sacó 1-1 y perdió TODO ({$lostTotal} pts).";
                $this->advanceTurn();
                return ['ok' => true, 'state' => $this->state];
            }

            $busted = ($rule === 'soft') ? ($ones === 2) : ($ones >= 1);
            if ($busted) {
                $lost = (int) $this->state['turn_points'];
                $this->state['turn_points'] = 0;
                $this->state['last_event'] = 'bust_turn';
                $rollStr = implode('-', $dice);
                $this->state['last_message'] = $seat['name'] . " sacó {$rollStr} y perdió {$lost} pts del turno.";
                $this->advanceTurn();
                return ['ok' => true, 'state' => $this->state];
            }
        }

        $sum = array_sum($dice);
        $this->state['turn_points'] = (int) $this->state['turn_points'] + $sum;
        $this->state['last_event'] = 'roll';
        $rollStr = implode(' + ', $dice);
        $this->state['last_message'] = $seat['name'] . " sacó {$rollStr} (+{$sum} pts).";
        return ['ok' => true, 'state' => $this->state];
    }

    public function bank(int $seatIndex): array
    {
        if ($this->state['phase'] !== 'playing' || $seatIndex !== $this->state['turn']) {
            return ['ok' => false, 'error' => 'Not your turn'];
        }

        $turnPts = (int) $this->state['turn_points'];
        if ($turnPts <= 0) {
            return ['ok' => false, 'error' => 'Roll at least once before banking'];
        }

        $seat = &$this->state['seats'][$seatIndex];
        $seat['score'] = (int) $seat['score'] + $turnPts;
        $this->state['turn_points'] = 0;

        $target = (int) ($this->state['target_points'] ?? 100);
        if ($seat['score'] >= $target) {
            $won = (float) $this->state['pot'];
            $seat['chips'] += $won;
            $this->state['pot'] = 0.0;
            $this->state['phase'] = 'finished';
            $this->state['winner'] = $seatIndex;
            $this->state['last_event'] = 'win';
            $this->state['last_message'] = $seat['name'] . " llegó a {$seat['score']} pts y GANÓ {$won}!";
            return ['ok' => true, 'state' => $this->state];
        }

        $this->state['last_event'] = 'bank';
        $this->state['last_message'] = $seat['name'] . " se plantó y aseguró +{$turnPts} pts (Total: {$seat['score']}).";
        $this->advanceTurn();
        return ['ok' => true, 'state' => $this->state];
    }

    private function advanceTurn(): void
    {
        $count = count($this->state['seats']);
        if ($count > 0) {
            $this->state['turn'] = ($this->state['turn'] + 1) % $count;
        }
    }

    public function getState(): array
    {
        return $this->state;
    }
}
