<?php

declare(strict_types=1);

namespace PokerMaster\Db;

use PDO;

class Database
{
    private static ?PDO $instance = null;

    public static function connect(): PDO
    {
        if (self::$instance !== null) {
            return self::$instance;
        }

        $dataDir = __DIR__;
        $existingDb = $dataDir . '/pokermaster.sqlite';
        $canWriteLocal = is_writable($dataDir) && (!file_exists($existingDb) || is_writable($existingDb));

        if (!$canWriteLocal) {
            $temp = rtrim(sys_get_temp_dir(), '/\\');
            if (strpos($temp, 'cache') !== false) {
                // Android: /data/user/0/<pkg>/cache -> /data/user/0/<pkg>/files/app_data
                $dataDir = dirname($temp) . '/files/app_data';
            } else {
                // iOS: .../tmp -> .../Documents/app_data
                $dataDir = dirname($temp) . '/Documents/app_data';
            }
        }
        if (!is_dir($dataDir)) {
            @mkdir($dataDir, 0777, true);
        }

        $dbPath = $dataDir . '/pokermaster.sqlite';
        $pdo = new PDO('sqlite:' . $dbPath);
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);

        self::initSchema($pdo);
        self::$instance = $pdo;

        return $pdo;
    }

    private static function initSchema(PDO $pdo): void
    {
        $pdo->exec("
            CREATE TABLE IF NOT EXISTS settings (
                key TEXT PRIMARY KEY,
                value TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS tables (
                id TEXT PRIMARY KEY,
                admin_token TEXT NOT NULL,
                currency TEXT NOT NULL DEFAULT 'COP',
                state_json TEXT NOT NULL,
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS players (
                id TEXT PRIMARY KEY,
                table_id TEXT NOT NULL,
                name TEXT NOT NULL,
                balance REAL NOT NULL DEFAULT 0,
                seat INTEGER,
                FOREIGN KEY (table_id) REFERENCES tables(id)
            );

            CREATE TABLE IF NOT EXISTS training_sessions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                seats INTEGER NOT NULL DEFAULT 2,
                state_json TEXT NOT NULL,
                created_at TEXT NOT NULL
            );
        ");
    }
}
