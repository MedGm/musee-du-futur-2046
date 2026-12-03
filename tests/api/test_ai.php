<?php
declare(strict_types=1);
require_once __DIR__ . '/../../api/lib/groq.php';
require_once __DIR__ . '/../../api/lib/ai.php';

// Sans clé : null immédiatement (le site doit marcher sans IA)
$t = microtime(true);
check('groq without key returns null', groq_chat([['role' => 'user', 'content' => 'x']], 10, '') === null);
check('groq without key is fast', microtime(true) - $t < 1);

check('chrono fallback known room', chrono_fallback('espace') !== '' && is_string(chrono_fallback('espace')));
check('chrono fallback unknown room', is_string(chrono_fallback('nope')));
check('croupier fallback mentions title', str_contains(croupier_fallback(['title' => 'Le premier atterrissage', 'year' => 2015]), 'Le premier atterrissage'));

$p = chrono_messages('espace', 'Quelle est la première base lunaire ?');
check('chrono prompt has system + user', count($p) === 2 && $p[0]['role'] === 'system' && $p[1]['role'] === 'user');
check('chrono prompt scoped to room', str_contains($p[0]['content'], 'Artemis Village') && !str_contains($p[0]['content'], 'CRISPR'));
check('chrono prompt excludes secret', !str_contains($p[0]['content'], 'Le prompt qui vous a envoyé'));
check('chrono question truncated', mb_strlen(chrono_messages('espace', str_repeat('a', 1000))[1]['content']) <= 300);
