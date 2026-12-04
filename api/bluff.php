<?php
// Casino Chronos — « Vrai ou Bluff ? ». deal : le croupier affirme ; resolve : vérité + explication IA.
declare(strict_types=1);
require_once __DIR__ . '/lib/bootstrap.php';
require_once __DIR__ . '/lib/content.php';
require_once __DIR__ . '/lib/llm.php';
require_once __DIR__ . '/lib/bluff.php';
require_once __DIR__ . '/lib/visit.php';

require_method('POST');
$b = read_json_body();
$aiAllowed = rate_limit('ai', 30, 300);

if (($b['action'] ?? '') === 'deal') {
    $targeted = array_key_exists('exhibit_id', $b);
    if ($targeted) {
        $e = get_public_exhibit($b['exhibit_id']);
        if ($e === null) json_out(['error' => 'Fiche indisponible pour le quiz.'], 422);
    } else {
        $pool = find_exhibits(null, null);
        $e = $pool[random_int(0, count($pool) - 1)];
    }
    json_out(bluff_deal($e, (int) ($b['streak'] ?? 0), $aiAllowed) + ($targeted ? ['targeted' => true] : []));
}

if (($b['action'] ?? '') === 'resolve') {
    $r = bluff_resolve((string) ($b['deal'] ?? ''), $b['guess'] ?? '', $aiAllowed);
    if (is_string($r)) json_out(['error' => $r], 422);
    json_out($r);
}

json_out(['error' => 'Action inconnue (deal ou resolve).'], 422);
