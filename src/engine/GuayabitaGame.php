<?php

declare(strict_types=1);

namespace PokerMaster\Engine;

class GuayabitaGame
{
    private array $state;

    public function __construct(array $state)
    {
        $this->state = $state;
    }

    public static function newGame(array $players, float $baseBet = 10, float $penalty = 0, float $minBet = 0): self
    {
        $penaltyVal = $penalty > 0 ? $penalty : $baseBet;
        $minBetVal = $minBet > 0 ? $minBet : $baseBet;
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
            ];
        }

        return new self([
            'mode' => 'guayabita',
            'base_bet' => $baseBet,
            'penalty' => $penaltyVal,
            'min_bet' => $minBetVal,
            'pot' => $pot,
            'turn' => 0,
            'phase' => 'roll_first', // roll_first | decide_bet
            'initial_die' => random_int(1, 6),
            'first_roll' => null,
            'second_roll' => null,
            'last_message' => '',
            'seats' => $seats,
        ]);
    }

    public function rollFirst(int $seatIndex): array
    {
        if ($seatIndex !== $this->state['turn'] || $this->state['phase'] !== 'roll_first') {
            return ['ok' => false, 'error' => 'Not your turn to roll'];
        }

        $roll = random_int(1, 6);
        $this->state['first_roll'] = $roll;
        $this->state['second_roll'] = null;
        $seat = &$this->state['seats'][$seatIndex];

        if ($roll === 1 || $roll === 6) {
            $penaltyAmount = (float) ($this->state['penalty'] ?? $this->state['base_bet']);
            $penalty = min($seat['chips'], $penaltyAmount);
            $seat['chips'] -= $penalty;
            $this->state['pot'] += $penalty;
            $this->state['last_message'] = $seat['name'] . " sacó {$roll} y pagó al pozo.";
            $this->advanceTurn();
            return ['ok' => true, 'state' => $this->state];
        }

        $this->state['phase'] = 'decide_bet';
        $this->state['last_message'] = $seat['name'] . " sacó {$roll}.";
        return ['ok' => true, 'state' => $this->state];
    }

    public function passTurn(int $seatIndex): array
    {
        if ($seatIndex !== $this->state['turn'] || $this->state['phase'] !== 'decide_bet') {
            return ['ok' => false, 'error' => 'Cannot pass now'];
        }

        $name = $this->state['seats'][$seatIndex]['name'];
        $this->state['last_message'] = $name . ' pasó.';
        $this->advanceTurn();
        return ['ok' => true, 'state' => $this->state];
    }

    public function betSecond(int $seatIndex, float $amount): array
    {
        if ($seatIndex !== $this->state['turn'] || $this->state['phase'] !== 'decide_bet') {
            return ['ok' => false, 'error' => 'Cannot bet now'];
        }

        $seat = &$this->state['seats'][$seatIndex];
        $minBet = (float) ($this->state['min_bet'] ?? $this->state['base_bet']);
        $bet = min($this->state['pot'], $seat['chips'], max($minBet, $amount));
        if ($bet <= 0) {
            return $this->passTurn($seatIndex);
        }

        $second = random_int(1, 6);
        $this->state['second_roll'] = $second;

        if ($second > $this->state['first_roll']) {
            $seat['chips'] += $bet;
            $this->state['pot'] -= $bet;
            $this->state['last_message'] = $seat['name'] . " sacó {$second} (> {$this->state['first_roll']}) y GANÓ {$bet}!";
        } else {
            $seat['chips'] -= $bet;
            $this->state['pot'] += $bet;
            $this->state['last_message'] = $seat['name'] . " sacó {$second} (<= {$this->state['first_roll']}) y PERDIÓ {$bet}.";
        }

        if ($this->state['pot'] <= 0) {
            $this->reseedPot();
        }

        $this->advanceTurn();
        return ['ok' => true, 'state' => $this->state];
    }

    private function reseedPot(): void
    {
        $base = $this->state['base_bet'];
        foreach ($this->state['seats'] as &$s) {
            $paid = min($s['chips'], $base);
            $s['chips'] -= $paid;
            $this->state['pot'] += $paid;
        }
        $this->state['last_message'] .= ' Pozo vacío — ¡todos pusieron base!';
    }

    private function advanceTurn(): void
    {
        $this->state['phase'] = 'roll_first';
        $this->state['turn'] = ($this->state['turn'] + 1) % count($this->state['seats']);
    }

    public function getState(): array
    {
        return $this->state;
    }
}
