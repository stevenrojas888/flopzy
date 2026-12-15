<?php

declare(strict_types=1);

namespace PokerMaster\Engine;

class HandEvaluator
{
    private const RANK_VALUES = [
        '2' => 2, '3' => 3, '4' => 4, '5' => 5, '6' => 6,
        '7' => 7, '8' => 8, '9' => 9, '10' => 10,
        'J' => 11, 'Q' => 12, 'K' => 13, 'A' => 14,
    ];

    public const HAND_NAMES = [
        9 => 'Royal Flush',
        8 => 'Straight Flush',
        7 => 'Four of a Kind',
        6 => 'Full House',
        5 => 'Flush',
        4 => 'Straight',
        3 => 'Three of a Kind',
        2 => 'Two Pair',
        1 => 'One Pair',
        0 => 'High Card',
    ];

    /**
     * Evaluate best 5-card hand from 5..7 cards.
     * Returns ['category' => int, 'tiebreakers' => int[], 'name' => string].
     */
    public static function evaluateBest(array $cards): array
    {
        $n = count($cards);
        if ($n < 5) {
            return ['category' => 0, 'tiebreakers' => [], 'name' => self::HAND_NAMES[0]];
        }

        if ($n === 5) {
            return self::evaluateFive($cards);
        }

        $best = null;
        $combos = self::combinations($cards, 5);
        foreach ($combos as $five) {
            $score = self::evaluateFive($five);
            if ($best === null || self::compareScores($score, $best) > 0) {
                $best = $score;
            }
        }

        return $best ?? ['category' => 0, 'tiebreakers' => [], 'name' => self::HAND_NAMES[0]];
    }

    public static function compareScores(array $a, array $b): int
    {
        if ($a['category'] !== $b['category']) {
            return $a['category'] <=> $b['category'];
        }
        $len = max(count($a['tiebreakers']), count($b['tiebreakers']));
        for ($i = 0; $i < $len; $i++) {
            $va = $a['tiebreakers'][$i] ?? 0;
            $vb = $b['tiebreakers'][$i] ?? 0;
            if ($va !== $vb) {
                return $va <=> $vb;
            }
        }
        return 0;
    }

    private static function evaluateFive(array $cards): array
    {
        $values = [];
        $suits = [];
        foreach ($cards as $c) {
            $values[] = self::RANK_VALUES[$c['rank']] ?? 2;
            $suits[] = $c['suit'];
        }
        rsort($values);

        $isFlush = count(array_unique($suits)) === 1;
        $straightHigh = self::getStraightHigh($values);

        if ($isFlush && $straightHigh > 0) {
            $cat = $straightHigh === 14 ? 9 : 8;
            return ['category' => $cat, 'tiebreakers' => [$straightHigh], 'name' => self::HAND_NAMES[$cat]];
        }

        $counts = array_count_values($values);
        arsort($counts);

        $groups = [];
        foreach ($counts as $val => $cnt) {
            $groups[] = [$cnt, (int) $val];
        }
        usort($groups, static function (array $x, array $y): int {
            if ($x[0] !== $y[0]) {
                return $y[0] <=> $x[0];
            }
            return $y[1] <=> $x[1];
        });

        $pattern = array_map(static fn(array $g): int => $g[0], $groups);
        $tie = array_map(static fn(array $g): int => $g[1], $groups);

        if ($pattern[0] === 4) {
            return ['category' => 7, 'tiebreakers' => $tie, 'name' => self::HAND_NAMES[7]];
        }
        if ($pattern[0] === 3 && ($pattern[1] ?? 0) === 2) {
            return ['category' => 6, 'tiebreakers' => $tie, 'name' => self::HAND_NAMES[6]];
        }
        if ($isFlush) {
            return ['category' => 5, 'tiebreakers' => $values, 'name' => self::HAND_NAMES[5]];
        }
        if ($straightHigh > 0) {
            return ['category' => 4, 'tiebreakers' => [$straightHigh], 'name' => self::HAND_NAMES[4]];
        }
        if ($pattern[0] === 3) {
            return ['category' => 3, 'tiebreakers' => $tie, 'name' => self::HAND_NAMES[3]];
        }
        if ($pattern[0] === 2 && ($pattern[1] ?? 0) === 2) {
            return ['category' => 2, 'tiebreakers' => $tie, 'name' => self::HAND_NAMES[2]];
        }
        if ($pattern[0] === 2) {
            return ['category' => 1, 'tiebreakers' => $tie, 'name' => self::HAND_NAMES[1]];
        }

        return ['category' => 0, 'tiebreakers' => $values, 'name' => self::HAND_NAMES[0]];
    }

    private static function getStraightHigh(array $sortedDesc): int
    {
        $unique = array_values(array_unique($sortedDesc));
        if (count($unique) !== 5) {
            return 0;
        }
        if ($unique[0] - $unique[4] === 4) {
            return $unique[0];
        }
        // Wheel straight: A-2-3-4-5
        if ($unique === [14, 5, 4, 3, 2]) {
            return 5;
        }
        return 0;
    }

    private static function combinations(array $items, int $k): array
    {
        $result = [];
        $n = count($items);
        $recurse = static function (int $start, array $current) use (&$recurse, &$result, $items, $n, $k): void {
            if (count($current) === $k) {
                $result[] = $current;
                return;
            }
            for ($i = $start; $i < $n; $i++) {
                $current[] = $items[$i];
                $recurse($i + 1, $current);
                array_pop($current);
            }
        };
        $recurse(0, []);
        return $result;
    }
}
