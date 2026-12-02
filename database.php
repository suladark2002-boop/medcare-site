<?php
declare(strict_types=1);

function medcarePdo(): PDO
{
    return new PDO(
        'mysql:host=' . (getenv('DB_HOST') ?: 'db') . ';dbname=' . (getenv('DB_NAME') ?: 'medcare') . ';charset=utf8mb4',
        getenv('DB_USER') ?: 'medcare',
        getenv('DB_PASSWORD') ?: 'medcare_demo_password',
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]
    );
}

function medcareEnsureAuthSchema(PDO $pdo): void
{
    $pdo->exec('CREATE TABLE IF NOT EXISTS users (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        full_name VARCHAR(120) NOT NULL,
        email VARCHAR(254) NOT NULL UNIQUE,
        password_hash VARCHAR(255) NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4');

    foreach (['appointments', 'health_records'] as $table) {
        $column = $pdo->prepare('SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = \'user_id\'');
        $column->execute([$table]);
        if ((int)$column->fetchColumn() === 0) {
            $pdo->exec('ALTER TABLE ' . $table . ' ADD COLUMN user_id INT UNSIGNED NULL AFTER id');
        }
        $indexName = 'idx_' . $table . '_user_id';
        $index = $pdo->prepare('SELECT COUNT(*) FROM INFORMATION_SCHEMA.STATISTICS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND INDEX_NAME = ?');
        $index->execute([$table, $indexName]);
        if ((int)$index->fetchColumn() === 0) {
            $pdo->exec('CREATE INDEX ' . $indexName . ' ON ' . $table . ' (user_id)');
        }
    }
}
