<?php
// Chrono répond aux questions sur la salle courante. Groq côté serveur, repli scripté si l'IA est indisponible.
declare(strict_types=1);
require_once __DIR__ . '/lib/bootstrap.php';
require_once __DIR__ . '/lib/groq.php';
require_once __DIR__ . '/lib/ai.php';
require_once __DIR__ . '/lib/visit.php';

require_method('POST');
$b = read_json_body();
$room = preg_replace('/[^a-z]/', '', (string) ($b['room'] ?? '')) ?: '_default';
$question = trim((string) ($b['question'] ?? ''));
if ($question === '') json_out(['error' => 'Pose-moi une question !'], 422);

$reply = rate_limit('ai', 20, 300) ? groq_chat(chrono_messages($room, $question), 220) : null;
json_out($reply !== null
    ? ['reply' => $reply, 'source' => 'ai']
    : ['reply' => chrono_fallback($room), 'source' => 'fallback']);
