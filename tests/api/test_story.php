<?php
declare(strict_types=1);
// Le Dossier 2046 : les personnages vivent uniquement dans les fiches fictives, le twist uniquement au Salon VIP.

$exhibits = load_content()['exhibits'];
$byId = array_column($exhibits, null, 'id');
$CHARACTER_IDS = ['mokhismail', 'uoilas', 'caramel', 'banane'];
$NEW_IDS = ['stage-eternel-2029', 'agi-2032', 'agent-banane-2033', 'convention-2040', 'enquete-2046'];
$REQUIRED = ['title', 'year', 'room', 'summary', 'why', 'image', 'alt', 'credit'];

check('story new exhibits exist', all($NEW_IDS, fn($id) => isset($byId[$id])
    && $byId[$id]['real'] === false
    && array_key_exists('secret', $byId[$id])
    && all($REQUIRED, fn($k) => !empty($byId[$id][$k]))));

$story = array_filter($exhibits, fn($e) => isset($e['witnesses']) || isset($e['note']));
check('story witnesses only on fiction', count($story) >= 10 && all($story, fn($e) => $e['real'] === false));
check('story witness ids valid', all($story, fn($e) => !empty($e['witnesses'])
    && all($e['witnesses'], fn($w) => in_array($w, $CHARACTER_IDS, true))));
check('story twist only secret', none(array_filter($exhibits, fn($e) => !$e['secret']), fn($e) =>
    preg_match('/jamais existé|costume/iu', ($e['summary'] ?? '') . ' ' . ($e['why'] ?? '') . ' ' . ($e['note'] ?? '')) === 1));
check('story enquete clue', str_contains($byId['enquete-2046']['note'] ?? '', '97,3 %')
    && str_contains($byId['enquete-2046']['note'] ?? '', '2,7 %'));
