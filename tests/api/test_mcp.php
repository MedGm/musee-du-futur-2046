<?php
declare(strict_types=1);
// Point d'accès MCP en ligne (api/mcp.php) : JSON-RPC sans état, mêmes outils que le serveur Node.
require_once __DIR__ . '/../../api/lib/mcp.php';

$rpc = fn(string $method, array $params = [], int $id = 1) => mcp_handle(['jsonrpc' => '2.0', 'id' => $id, 'method' => $method, 'params' => $params]);
$call = fn(string $name, array $args = []) => $rpc('tools/call', ['name' => $name, 'arguments' => $args])['result'] ?? null;
$txt = fn(?array $r) => $r['content'][0]['text'] ?? '';

$init = $rpc('initialize', ['protocolVersion' => '2025-06-18', 'capabilities' => [], 'clientInfo' => ['name' => 't', 'version' => '1']]);
check('mcp initialize', ($init['result']['serverInfo']['name'] ?? '') === 'musee-du-futur'
    && ($init['result']['protocolVersion'] ?? '') === '2025-06-18' && isset($init['result']['capabilities']['tools']));
check('mcp initialize unknown version → latest', $rpc('initialize', ['protocolVersion' => '1999-01-01'])['result']['protocolVersion'] === MCP_PROTOCOLS[0]);
check('mcp notification has no response', mcp_handle(['jsonrpc' => '2.0', 'method' => 'notifications/initialized']) === null);
check('mcp ping', $rpc('ping')['result'] === []);

$tools = array_column($rpc('tools/list')['result']['tools'] ?? [], null, 'name');
check('mcp lists the 7 tools', array_keys($tools) == ['search_exhibits', 'get_room', 'plan_visit', 'leave_memory', 'start_quiz', 'answer_quiz', 'generate_newspaper']);
check('mcp tools have schemas', all($tools, fn($t) => ($t['inputSchema']['type'] ?? '') === 'object' && $t['description'] !== ''));

check('mcp unknown method', ($rpc('nope')['error']['code'] ?? 0) === -32601);
check('mcp unknown tool', ($rpc('tools/call', ['name' => 'nope'])['error']['code'] ?? 0) === -32602);
check('mcp invalid request', (mcp_handle(['id' => 3])['error']['code'] ?? 0) === -32600);

$s = $call('search_exhibits', ['query' => 'lune']);
check('mcp search', str_contains($txt($s), 'Artemis Village') && str_contains($txt($s), '#/fiche/base-lunaire-2041'));
check('mcp search hides secret', !str_contains($txt($call('search_exhibits', ['query' => 'prompt'])), 'machine-a-temps'));
check('mcp search bad room is a tool error', ($call('search_exhibits', ['room' => 'cave'])['isError'] ?? false) === true);
check('mcp get_room', str_contains($txt($call('get_room', ['room' => 'espace'])), "Pourquoi c'est une réussite"));

$plan = $call('plan_visit', ['minutes' => 12, 'interests' => ['espace']]);
$ids = $plan['structuredContent']['exhibit_ids'] ?? [];
check('mcp plan_visit fits time', count($ids) === 4 && all($ids, fn($id) => get_exhibit($id)['room'] === 'espace'));
check('mcp plan_visit start link', str_contains($plan['structuredContent']['start_url'] ?? '', '?parcours='));
check('mcp plan_visit validates minutes', ($call('plan_visit', ['minutes' => 500])['isError'] ?? false) === true);

$preview = $call('leave_memory', ['message' => 'Bonjour 2046']);
check('mcp leave_memory previews without confirm', str_contains($txt($preview), "rien n'est publié"));
check('mcp leave_memory validates', ($call('leave_memory', ['message' => str_repeat('x', 300), 'confirm' => true])['isError'] ?? false) === true);

$q = $call('start_quiz', ['exhibit_ids' => ['crispr-2012', 'fusion-2039']]);
$st = $q['structuredContent'] ?? [];
check('mcp quiz starts', ($st['round'] ?? 0) === 1 && ($st['total'] ?? 0) === 2 && isset($st['quiz_state'], $st['question']['claim']));
check('mcp quiz hides year before the bet', !preg_match('/20[0-4]\d/', json_encode($st['question'] ?? [], JSON_UNESCAPED_UNICODE))); // sans échappement : « ’ » donnerait \u2019
$a1 = $call('answer_quiz', ['quiz_state' => $st['quiz_state'] ?? '', 'guess' => 'believe'])['structuredContent'] ?? [];
check('mcp quiz answer 1', ($a1['round'] ?? 0) === 2 && isset($a1['feedback']['truth']) && $a1['feedback']['title'] === 'CRISPR-Cas9, les ciseaux génétiques');
$a2 = $call('answer_quiz', ['quiz_state' => $a1['quiz_state'] ?? '', 'guess' => 'bluff'])['structuredContent'] ?? [];
check('mcp quiz finishes', ($a2['finished'] ?? false) === true && ($a2['score'] ?? -1) >= 0 && ($a2['score'] ?? 9) <= 2);
check('mcp quiz rejects forged state', ($call('answer_quiz', ['quiz_state' => 'abc', 'guess' => 'bluff'])['isError'] ?? false) === true);
check('mcp quiz rejects secret exhibit', ($call('start_quiz', ['exhibit_ids' => ['machine-a-temps-2046']])['isError'] ?? false) === true);

$n = $call('generate_newspaper', ['exhibit_ids' => ['jwst-2022', 'base-lunaire-2041']]);
check('mcp newspaper', ($n['structuredContent']['headline'] ?? '') !== '' && count($n['structuredContent']['exhibits'] ?? []) === 2);
check('mcp newspaper max 5', ($call('generate_newspaper', ['exhibit_ids' => ['a', 'b', 'c', 'd', 'e', 'f']])['isError'] ?? false) === true);

check('mcp batch', count(mcp_handle([['jsonrpc' => '2.0', 'id' => 1, 'method' => 'ping'], ['jsonrpc' => '2.0', 'method' => 'notifications/x']]) ?? []) === 1);
check('mcp origin policy', mcp_origin_allowed(null) && mcp_origin_allowed('https://nuit-info.univ-brest.fr')
    && mcp_origin_allowed('http://localhost:6274') && !mcp_origin_allowed('https://evil.example'));
