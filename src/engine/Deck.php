<?php

declare(strict_types=1);

namespace PokerMaster\Engine;

class Deck
{
    public const SUITS = ['S', 'H', 'D', 'C'];
    public const RANKS = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];

    /** @var array<int, array{rank: string, suit: string}> */
    private array $cards = [];

    public function __construct(?array $cards = null)
    {
        if ($cards !== null) {
            $this->cards = $cards;
            return;
        }

        foreach (self::SUITS as $suit) {
            foreach (self::RANKS as $rank) {
                $this->cards[] = ['rank' => $rank, 'suit' => $suit];
            }
        }
        $this->shuffle();
    }

    public function shuffle(): void
    {
        $count = count($this->cards);
        for ($i = $count - 1; $i > 0; $i--) {
            $j = random_int(0, $i);
            $tmp = $this->cards[$i];
            $this->cards[$i] = $this->cards[$j];
            $this->cards[$j] = $tmp;
        }
    }

    /** @return array{rank: string, suit: string}|null */
    public function draw(): ?array
    {
        if (empty($this->cards)) {
            return null;
        }
        return array_shift($this->cards);
    }

    /** @return array<int, array{rank: string, suit: string}> */
    public function drawMany(int $n): array
    {
        $drawn = [];
        for ($i = 0; $i < $n; $i++) {
            $card = $this->draw();
            if ($card === null) {
                break;
            }
            $drawn[] = $card;
        }
        return $drawn;
    }

    /** @return array<int, array{rank: string, suit: string}> */
    public function toArray(): array
    {
        return $this->cards;
    }
}
