<?php

declare(strict_types=1);

namespace PokerMaster\Engine;

require_once __DIR__ . '/Deck.php';
require_once __DIR__ . '/HandEvaluator.php';

class OddsCalculator
{
    private const RANK_VAL = [
        '2' => 2, '3' => 3, '4' => 4, '5' => 5, '6' => 6,
        '7' => 7, '8' => 8, '9' => 9, '10' => 10,
        'J' => 11, 'Q' => 12, 'K' => 13, 'A' => 14,
    ];

    /**
     * Fast Monte Carlo equity estimate (%) for hero's hole cards + community cards vs $opponents.
     */
    public static function estimateEquity(array $holeCards, array $community, int $opponents = 1, int $simulations = 200): array
    {
        if (count($holeCards) < 2) {
            return ['win_pct' => 0.0, 'tie_pct' => 0.0, 'tier' => 'Unknown'];
        }

        $used = [];
        foreach (array_merge($holeCards, $community) as $c) {
            $used[$c['rank'] . $c['suit']] = true;
        }

        $remaining = [];
        foreach (Deck::SUITS as $suit) {
            foreach (Deck::RANKS as $rank) {
                if (!isset($used[$rank . $suit])) {
                    $remaining[] = ['rank' => $rank, 'suit' => $suit];
                }
            }
        }

        $wins = 0;
        $ties = 0;
        $neededBoard = 5 - count($community);
        $opponents = max(1, min(8, $opponents));

        for ($s = 0; $s < $simulations; $s++) {
            $pool = $remaining;
            $poolCount = count($pool);
            for ($i = $poolCount - 1; $i > 0; $i--) {
                $j = random_int(0, $i);
                $tmp = $pool[$i];
                $pool[$i] = $pool[$j];
                $pool[$j] = $tmp;
            }

            $idx = 0;
            $board = $community;
            for ($b = 0; $b < $neededBoard; $b++) {
                $board[] = $pool[$idx++];
            }

            $heroScore = HandEvaluator::evaluateBest(array_merge($holeCards, $board));
            $heroBeatAll = true;
            $heroTied = false;

            for ($o = 0; $o < $opponents; $o++) {
                $oppHole = [$pool[$idx++], $pool[$idx++]];
                $oppScore = HandEvaluator::evaluateBest(array_merge($oppHole, $board));
                $cmp = HandEvaluator::compareScores($heroScore, $oppScore);
                if ($cmp < 0) {
                    $heroBeatAll = false;
                    $heroTied = false;
                    break;
                }
                if ($cmp === 0) {
                    $heroTied = true;
                }
            }

            if ($heroBeatAll && !$heroTied) {
                $wins++;
            } elseif ($heroBeatAll && $heroTied) {
                $ties++;
            }
        }

        $winPct = round(($wins / $simulations) * 100, 1);
        $tiePct = round(($ties / $simulations) * 100, 1);

        return [
            'win_pct' => $winPct,
            'tie_pct' => $tiePct,
            'tier' => self::preflopTier($holeCards),
        ];
    }

    public static function preflopTier(array $holeCards): string
    {
        if (count($holeCards) < 2) {
            return 'Unknown';
        }
        $v1 = self::RANK_VAL[$holeCards[0]['rank']] ?? 2;
        $v2 = self::RANK_VAL[$holeCards[1]['rank']] ?? 2;
        $suited = $holeCards[0]['suit'] === $holeCards[1]['suit'];
        $pair = $v1 === $v2;
        $high = max($v1, $v2);
        $low = min($v1, $v2);

        if ($pair && $high >= 10) return 'Premium';
        if ($high === 14 && $low >= 12) return 'Premium';
        if ($pair && $high >= 7) return 'Strong';
        if ($suited && $high >= 12 && $low >= 10) return 'Strong';
        if ($high >= 11 && $low >= 9) return 'Playable';
        if ($pair || ($suited && ($high - $low) <= 2)) return 'Speculative';

        return 'Marginal';
    }
}
