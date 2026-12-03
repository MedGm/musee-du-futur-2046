<?php
// Le croupier IA de la roulette du temps annonce la fiche tirée. Repli scripté si l'IA est indisponible.
declare(strict_types=1);
require_once __DIR__ . '/lib/bootstrap.php';
require_once __DIR__ . '/lib/groq.php';
require_once __DIR__ . '/lib/ai.php';
require_once __DIR__ . '/lib/visit.php';

require_method('POST');
$b = read_json_body();
$exhibit = get_exhibit((string) ($b['exhibit_id'] ?? ''));
if ($exhibit === null) json_out(['error' => 'Fiche introuvable.'], 404);
$seen = [];
foreach (array_slice((array) ($b['seen'] ?? []), 0, 30) as $id) {
    $e = is_string($id) ? get_exhibit($id) : null;
    if ($e) $seen[] = $e['title'];
}

$line = rate_limit('ai', 20, 300) ? groq_chat(croupier_messages($exhibit, $seen), 160) : null;
json_out($line !== null
    ? ['line' => $line, 'source' => 'ai']
    : ['line' => croupier_fallback($exhibit), 'source' => 'fallback']);
