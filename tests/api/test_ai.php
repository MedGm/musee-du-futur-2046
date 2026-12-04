<?php
declare(strict_types=1);
require_once __DIR__ . '/../../api/lib/llm.php';
require_once __DIR__ . '/../../api/lib/ai.php';

// Sans clé : null immédiatement (le site doit marcher sans IA)
$t = microtime(true);
check('llm without key returns null', llm_chat([['role' => 'user', 'content' => 'x']], 10, '') === null);
check('provider openai url', llm_endpoint('openai') === 'https://api.openai.com/v1/chat/completions');
check('provider groq url', llm_endpoint('groq') === 'https://api.groq.com/openai/v1/chat/completions');
check('unknown provider falls back to openai', llm_endpoint('nope') === 'https://api.openai.com/v1/chat/completions');
check('default model openai', llm_default_model('openai') !== '' && llm_default_model('groq') === 'llama-3.3-70b-versatile');
check('llm without key is fast', microtime(true) - $t < 1);

check('chrono fallback known room', chrono_fallback('espace') !== '' && is_string(chrono_fallback('espace')));
check('chrono fallback unknown room', is_string(chrono_fallback('nope')));
check('croupier fallback mentions title', str_contains(croupier_fallback(['title' => 'Le premier atterrissage', 'year' => 2015]), 'Le premier atterrissage'));

$p = chrono_messages('espace', 'Quelle est la première base lunaire ?');
check('chrono prompt has system + user', count($p) === 2 && $p[0]['role'] === 'system' && $p[1]['role'] === 'user');
check('chrono prompt scoped to room', str_contains($p[0]['content'], 'Artemis Village') && !str_contains($p[0]['content'], 'CRISPR'));
check('chrono prompt excludes secret', !str_contains($p[0]['content'], 'Le prompt qui vous a envoyé'));
$home = chrono_messages('_default', 'Que voir ?')[0]['content'];
check('chrono knows the whole museum outside a room', str_contains($home, 'CRISPR') && str_contains($home, 'Artemis Village') && !str_contains($home, 'Le prompt qui vous a envoyé'));
check('chrono attributes curator notes to Agent Banane', str_contains(chrono_messages('societe', 'x')[0]['content'], "Note d'Agent Banane")
    && str_contains($home, 'Tu es Chrono, pas Agent Banane'));
check('chrono question truncated', mb_strlen(chrono_messages('espace', str_repeat('a', 1000))[1]['content']) <= 300);

// Le Dossier 2046 : Agent Banane tient les cartes, Chrono connaît le personnel… mais pas le twist.
$crSys = croupier_messages(get_exhibit('fusion-2039'), [])[0]['content'];
check('croupier prompt is Agent Banane', str_contains($crSys, 'Agent Banane'));
$chSys = chrono_messages('societe', 'Qui est Agent Banane ?')[0]['content'];
check('chrono knows the story', str_contains($chSys, 'Agent Banane') && str_contains($chSys, 'bien commun')
    && preg_match('/Abdoza|Walis|Caramel/u', $chSys) === 0);
check('chrono sees curator notes', str_contains($chSys, 'vous m\'entendez'));
check('chrono prompt has no twist', preg_match('/salle de classe|jamais été fait pour vous/iu', chrono_messages('secrete', 'x')[0]['content'] . $chSys) === 0);
