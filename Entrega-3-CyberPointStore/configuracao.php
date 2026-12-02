<?php

declare(strict_types=1);

function conectarBanco(): PDO
{
    $host = getenv('CYBERPOINT_DB_HOST') ?: '127.0.0.1';
    $porta = getenv('CYBERPOINT_DB_PORT') ?: '3307';
    $banco = getenv('CYBERPOINT_DB_NAME') ?: 'cyberpointstore';
    $usuario = getenv('CYBERPOINT_DB_USER') ?: 'cyberpoint_app';
    $senha = getenv('CYBERPOINT_DB_PASSWORD');

    if ($senha === false || $senha === '') {
        throw new RuntimeException('Senha do banco não configurada.');
    }

    if (!ctype_digit($porta) || (int) $porta < 1 || (int) $porta > 65535
        || !preg_match('/^[a-zA-Z0-9_]+$/', $banco)
        || !preg_match('/^[a-zA-Z0-9.:-]+$/', $host)) {
        throw new RuntimeException('Configuração do banco inválida.');
    }

    $dsn = 'mysql:host=' . $host .
        ';port=' . $porta .
        ';dbname=' . $banco .
        ';charset=utf8mb4';

    return new PDO($dsn, $usuario, $senha, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false
    ]);
}
