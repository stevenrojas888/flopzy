<?php

declare(strict_types=1);

namespace PokerMaster\Engine;

require_once __DIR__ . '/OddsCalculator.php';

class AiPlayer
{
    /**
     * Decide action for an AI seat using ONLY $publicState (never sees hero's cards).
     * Returns ['action' => string, 'amount' => float, 'source' => 'ai'|'local'].
     */
    public static function decide(array $publicState, int $seatIndex, string $apiKey = '', string $provider = 'gemini'): array
    {
        $seat = $publicState['seats'][$seatIndex] ?? null;
        if (!$seat) {
            return ['action' => 'fold', 'amount' => 0.0, 'source' => 'local'];
        }

        $toCall = max(0.0, ($publicState['current_bet'] ?? 0.0) - ($seat['bet'] ?? 0.0));

        if ($apiKey !== '') {
            $endpoints = [
                'openai' => ['https://api.openai.com/v1/chat/completions', 'gpt-4o-mini'],
                'groq' => ['https://api.groq.com/openai/v1/chat/completions', 'llama-3.3-70b-versatile'],
                'openrouter' => ['https://openrouter.ai/api/v1/chat/completions', 'meta-llama/llama-3.3-70b-instruct:free'],
            ];

            $aiDecision = isset($endpoints[$provider])
                ? self::callOpenAiCompatible($endpoints[$provider][0], $endpoints[$provider][1], $publicState, $seatIndex, $toCall, $apiKey)
                : self::callGemini($publicState, $seatIndex, $toCall, $apiKey);

            if ($aiDecision !== null) {
                return $aiDecision;
            }
        }

        return self::localFallback($publicState, $seat, $toCall);
    }

    private static function httpPostJson(string $url, array $headers, array $payload): ?string
    {
        // Disabled in embedded PHP to prevent Android native crash; JS fetch handles external AI calls.
        return null;
    }

    private static function callGemini(array $publicState, int $seatIndex, float $toCall, string $apiKey): ?array
    {
        $seat = $publicState['seats'][$seatIndex];
        $prompt = 'You are a skilled Texas Holdem poker player. Evaluate hand strength, pot odds, and occasionally bluff when appropriate. Reply ONLY with valid JSON: {"action":"fold|check|call|raise|allin","amount":number}. State: '
            . json_encode([
                'stage' => $publicState['stage'],
                'my_cards' => $seat['cards'],
                'community' => $publicState['community'],
                'pot' => $publicState['pot'],
                'to_call' => $toCall,
                'my_chips' => $seat['chips'],
                'big_blind' => $publicState['big_blind'],
            ]);

        $url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent?key=' . urlencode($apiKey);
        $raw = self::httpPostJson($url, ['Content-Type: application/json'], [
            'contents' => [['parts' => [['text' => $prompt]]]],
            'generationConfig' => ['temperature' => 0.65, 'maxOutputTokens' => 60],
        ]);
        if ($raw === null) {
            return null;
        }

        $resp = json_decode($raw, true);
        $text = $resp['candidates'][0]['content']['parts'][0]['text'] ?? '';
        if (preg_match('/\{.*\}/s', $text, $m)) {
            $parsed = json_decode($m[0], true);
            $act = $parsed['action'] ?? '';
            if (in_array($act, ['fold', 'check', 'call', 'raise', 'allin'], true)) {
                if ($act === 'check' && $toCall > 0) {
                    $act = 'call';
                }
                return [
                    'action' => $act,
                    'amount' => (float) ($parsed['amount'] ?? 0),
                    'source' => 'ai',
                ];
            }
        }

        return null;
    }

    private static function callOpenAiCompatible(string $url, string $model, array $publicState, int $seatIndex, float $toCall, string $apiKey): ?array
    {
        $seat = $publicState['seats'][$seatIndex];
        $payload = [
            'model' => $model,
            'temperature' => 0.4,
            'max_tokens' => 60,
            'messages' => [
                [
                    'role' => 'system',
                    'content' => 'You are a Texas Holdem poker player. Reply ONLY with valid JSON: {"action":"fold|check|call|raise|allin","amount":number}. Never invent cards.',
                ],
                [
                    'role' => 'user',
                    'content' => json_encode([
                        'stage' => $publicState['stage'],
                        'my_cards' => $seat['cards'],
                        'community' => $publicState['community'],
                        'pot' => $publicState['pot'],
                        'to_call' => $toCall,
                        'my_chips' => $seat['chips'],
                        'big_blind' => $publicState['big_blind'],
                    ]),
                ],
            ],
        ];

        $raw = self::httpPostJson($url, [
            'Content-Type: application/json',
            'Authorization: Bearer ' . $apiKey,
        ], $payload);
        if ($raw === null) {
            return null;
        }

        $resp = json_decode($raw, true);
        $text = $resp['choices'][0]['message']['content'] ?? '';
        if (preg_match('/\{.*\}/s', $text, $m)) {
            $parsed = json_decode($m[0], true);
            $act = $parsed['action'] ?? '';
            if (in_array($act, ['fold', 'check', 'call', 'raise', 'allin'], true)) {
                if ($act === 'check' && $toCall > 0) {
                    $act = 'call';
                }
                return [
                    'action' => $act,
                    'amount' => (float) ($parsed['amount'] ?? 0),
                    'source' => 'ai',
                ];
            }
        }

        return null;
    }

    private static function localFallback(array $publicState, array $seat, float $toCall): array
    {
        $eq = OddsCalculator::estimateEquity($seat['cards'], $publicState['community'], 1, 30);
        $win = $eq['win_pct'];

        if ($toCall <= 0) {
            if ($win >= 62 && $seat['chips'] > ($publicState['big_blind'] ?? 20)) {
                return [
                    'action' => 'raise',
                    'amount' => ($publicState['current_bet'] ?? 0) + ($publicState['big_blind'] ?? 20),
                    'source' => 'local',
                ];
            }
            return ['action' => 'check', 'amount' => 0.0, 'source' => 'local'];
        }

        $bb = (float) ($publicState['big_blind'] ?? 20);
        $currentBet = (float) ($publicState['current_bet'] ?? 0);

        if ($win >= 68 && $currentBet < $bb * 4 && mt_rand(1, 100) <= 45) {
            return [
                'action' => 'raise',
                'amount' => $currentBet + $bb,
                'source' => 'local',
            ];
        }
        if ($win >= 35 || $toCall <= ($publicState['big_blind'] ?? 20)) {
            return ['action' => 'call', 'amount' => 0.0, 'source' => 'local'];
        }

        return ['action' => 'fold', 'amount' => 0.0, 'source' => 'local'];
    }
}
