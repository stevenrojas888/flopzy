<?php

declare(strict_types=1);

require_once __DIR__ . '/../db/Database.php';

use PokerMaster\Db\Database;

header('Content-Type: application/json; charset=utf-8');

function handleSettingsRequest(): array
{
    $pdo = Database::connect();
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

    $raw = $_GET['data'] ?? file_get_contents('php://input');
    $isWrite = isset($_GET['data']) || $method === 'POST';

    if ($isWrite) {
        $data = json_decode($raw ?: '{}', true);
        if (!is_array($data)) {
            http_response_code(400);
            return ['ok' => false, 'error' => 'Invalid JSON'];
        }

        $allowed = ['language', 'theme', 'currency', 'ai_provider', 'api_key', 'username'];
        $stmt = $pdo->prepare('INSERT INTO settings (key, value) VALUES (:k, :v) ON CONFLICT(key) DO UPDATE SET value = :v');

        foreach ($allowed as $key) {
            if (array_key_exists($key, $data)) {
                $stmt->execute([':k' => $key, ':v' => (string) $data[$key]]);
            }
        }

        return ['ok' => true];
    }

    $rows = $pdo->query('SELECT key, value FROM settings')->fetchAll();
    $settings = [
        'language' => 'auto',
        'theme' => 'dark',
        'currency' => 'COP',
        'ai_provider' => 'gemini',
        'api_key' => '',
    ];

    foreach ($rows as $row) {
        $settings[$row['key']] = $row['value'];
    }

    return ['ok' => true, 'settings' => $settings];
}

try {
    echo json_encode(handleSettingsRequest(), JSON_UNESCAPED_UNICODE);
} catch (\Throwable $e) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => $e->getMessage()], JSON_UNESCAPED_UNICODE);
}
