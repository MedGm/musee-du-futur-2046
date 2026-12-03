<?php
// Une du Chronos du 4 décembre 2046, à partir d'une main du Casino ou d'une visite guidée.
declare(strict_types=1);
require_once __DIR__ . '/lib/bootstrap.php';
require_once __DIR__ . '/lib/content.php';
require_once __DIR__ . '/lib/llm.php';
require_once __DIR__ . '/lib/future.php';
require_once __DIR__ . '/lib/visit.php';

const HAND_NAMES = ['Quinte temporelle', 'Couleur', 'Carré', 'Full', 'Brelan', 'Double paire', 'Paire', 'Carte haute'];

require_method('POST');
$b = read_json_body();
$visit = ($b['mode'] ?? '') === 'visit';
if ($visit) {
    $exhibits = future_visit_exhibits($b['exhibit_ids'] ?? null);
    if ($exhibits === null) json_out(['error' => 'Choisissez entre 1 et 5 fiches publiques différentes.'], 422);
    $combo = null;
} else {
    $ids = array_values(array_unique(array_filter((array) ($b['exhibit_ids'] ?? []), 'is_string')));
    if (count($ids) !== 5) json_out(['error' => 'Il faut exactement 5 cartes différentes.'], 422);
    $exhibits = [];
    foreach ($ids as $id) {
        $e = get_exhibit($id);
        if ($e === null) json_out(['error' => 'Carte inconnue.'], 422);
        $exhibits[] = $e;
    }
    $combo = in_array($b['combo'] ?? '', HAND_NAMES, true) ? $b['combo'] : 'Carte haute';
}

$raw = rate_limit('ai', 30, 300) ? llm_chat(future_messages($exhibits, $combo), 700) : null;
$page = $raw !== null ? parse_front_page($raw) : null;
$result = $page ?? future_fallback($exhibits, $combo);
$result['source'] = $page !== null ? 'ai' : 'fallback';
if ($visit) $result['mode'] = 'visit';
json_out($result);
