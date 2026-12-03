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
// Secret de chiffrement des donnes : APP_SECRET si présent, sinon dérivé de la config (jamais exposé).
$secret = (string) (config('APP_SECRET') ?: hash('sha256', 'musee-bluff|' . config('DB_PASS', '') . '|' . config('AI_API_KEY', '')));
$public = fn(array $e) => ['id' => $e['id'], 'title' => $e['title'], 'year' => $e['year'], 'room' => $e['room']];
$aiAllowed = rate_limit('ai', 30, 300);

if (($b['action'] ?? '') === 'deal') {
    $streak = max(-10, min(10, (int) ($b['streak'] ?? 0)));
    $targeted = array_key_exists('exhibit_id', $b);
    if ($targeted) {
        $e = get_public_exhibit($b['exhibit_id']);
        if ($e === null) json_out(['error' => 'Fiche indisponible pour le quiz.'], 422);
    } else {
        $pool = find_exhibits(null, null);
        $e = $pool[random_int(0, count($pool) - 1)];
    }
    $bluff = random_int(1, 1000) <= (int) round(bluff_rate($streak) * 1000);
    $claim = bluff_claim((bool) $e['real'], $bluff);
    $line = $aiAllowed ? llm_chat(bluff_line_messages($e, $claim), 120) : null;
    // Une date proposée par le modèle donnerait un indice avant la réponse.
    if ($line !== null && (trim($line) === '' || bluff_hide_years($line) !== trim($line))) $line = null;
    json_out([
        'deal' => deal_sign(['id' => $e['id'], 'bluff' => $bluff, 'claim' => $claim, 'exp' => time() + DEAL_TTL_S], $secret),
        'exhibit' => bluff_public_card($e),
        'claim' => $claim,
        'line' => $line ?? bluff_line_fallback($e, $claim),
        'source' => $line !== null ? 'ai' : 'fallback',
    ] + ($targeted ? ['targeted' => true] : []));
}

if (($b['action'] ?? '') === 'resolve') {
    $deal = deal_verify((string) ($b['deal'] ?? ''), $secret, time());
    if ($deal === null) json_out(['error' => 'Donne invalide ou expirée : le croupier redistribue.'], 422);
    $guess = $b['guess'] ?? '';
    if (!in_array($guess, ['believe', 'bluff'], true)) json_out(['error' => 'Choix inconnu.'], 422);
    $e = get_public_exhibit($deal['id']);
    if ($e === null) json_out(['error' => 'Carte introuvable.'], 422);
    $bluffed = (bool) $deal['bluff'];
    $win = ($guess === 'bluff') === $bluffed;
    $text = $aiAllowed ? llm_chat(bluff_explanation_messages($e, $bluffed, $win), 200) : null;
    json_out([
        'bluffed' => $bluffed,
        'truth' => $e['real'] ? 'real' : 'future',
        'win' => $win,
        'explanation' => $text ?? bluff_explanation_fallback($e),
        'exhibit' => $public($e),
        'source' => $text !== null ? 'ai' : 'fallback',
    ]);
}

json_out(['error' => 'Action inconnue (deal ou resolve).'], 422);
