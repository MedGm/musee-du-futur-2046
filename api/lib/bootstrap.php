<?php
declare(strict_types=1);

/**
 * Charge la config (secrets) : api/config.local.php en local,
 * sinon ~/config.php sur le serveur UBO (HORS public_html).
 */
function config(string $key, mixed $default = null): mixed {
    static $cfg = null;
    if ($cfg === null) {
        $cfg = [];
        // Sur le serveur UBO, PHP tourne en www-data sans HOME : on remonte depuis
        // ~/public_html/api/lib jusqu'au dossier de l'équipe (3 niveaux) pour trouver ~/config.php.
        $teamHome = dirname(__DIR__, 3);
        $home = getenv('HOME') ?: '';
        foreach ([__DIR__ . '/../config.local.php', $teamHome . '/config.php', $home . '/config.php'] as $path) {
            if ($path && is_file($path)) { $cfg = require $path; break; }
        }
    }
    return $cfg[$key] ?? $default;
}

function json_out(mixed $data, int $code = 200): never {
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    header('X-Content-Type-Options: nosniff');
    if ($code !== 204) echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function read_json_body(): array {
    $raw = file_get_contents('php://input') ?: '';
    if ($raw === '') return [];
    $data = json_decode($raw, true);
    if (!is_array($data)) json_out(['error' => 'Corps JSON invalide.'], 400);
    return $data;
}

function require_method(string ...$methods): string {
    $m = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    if (!in_array($m, $methods, true)) json_out(['error' => 'Méthode non autorisée.'], 405);
    return $m;
}

set_exception_handler(function (Throwable $e): void {
    error_log('[musee] ' . $e->getMessage());
    json_out(['error' => 'Erreur interne du musée.'], 500);
});
