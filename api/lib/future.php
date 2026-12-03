<?php
declare(strict_types=1);
require_once __DIR__ . '/guestbook.php'; // clean_text()

/*
 * « Main du Futur » : l'IA écrit la Une du journal Le Chronos du 4 décembre 2046
 * à partir des 5 inventions de la main du visiteur.
 */

/** Extrait la Une de la réponse de l'IA (JSON, éventuellement entouré de ```json). null si inutilisable. */
function parse_front_page(string $raw): ?array {
    $raw = trim($raw);
    if (preg_match('/\{.*\}/s', $raw, $m)) $raw = $m[0];
    $d = json_decode($raw, true);
    if (!is_array($d) || empty($d['headline']) || empty($d['body'])) return null;
    $f = fn(string $k, int $max) => mb_substr(clean_text((string) ($d[$k] ?? '')), 0, $max);
    return ['headline' => $f('headline', 120), 'subhead' => $f('subhead', 200), 'body' => $f('body', 1200), 'quote' => $f('quote', 200)];
}

function future_fallback(array $exhibits, string $combo): array {
    $titles = array_map(fn($e) => "« {$e['title']} » ({$e['year']})", $exhibits);
    $last = array_pop($titles);
    $list = $titles ? implode(', ', $titles) . ' et ' . $last : $last;
    return [
        'headline' => 'Le monde de 2046 tient ses promesses',
        'subhead' => "Main gagnante : $combo — retour sur quarante ans de réussites",
        'body' => "Ce matin, les historiens du Musée du Futur retracent le chemin parcouru : $list. "
            . "Aucune de ces réussites n'était écrite d'avance. Chacune est née d'une poignée de personnes obstinées, "
            . "d'un peu de chance et de beaucoup de coopération. En 2046, on ne se demande plus si l'avenir peut être meilleur : on se demande qui va le construire.",
        'quote' => "« Le futur n'est pas un pari, c'est une mise collective. » — Chrono, guide du musée",
    ];
}

function future_messages(array $exhibits, string $combo): array {
    $lines = implode("\n", array_map(fn($e) => "- {$e['title']} ({$e['year']}, " . ($e['real'] ? 'réel' : 'imaginé') . ") : {$e['summary']}", $exhibits));
    return [
        ['role' => 'system', 'content' =>
            "Tu es rédacteur en chef du journal « Le Chronos », édition du 4 décembre 2046. "
            . "Écris la Une du jour en français, optimiste mais crédible, qui relie les 5 inventions fournies dans un même récit "
            . "(comment elles ont changé la vie en 2046). Pas d'argent réel, pas de personnes réelles inventées. "
            . "Réponds UNIQUEMENT en JSON : {\"headline\": titre ≤ 90 caractères, \"subhead\": chapô ≤ 160, \"body\": article de 120 à 180 mots, \"quote\": citation d'un personnage fictif ≤ 140}."],
        ['role' => 'user', 'content' => "Combinaison obtenue au Casino Chronos : $combo.\nInventions de la main :\n$lines"],
    ];
}
