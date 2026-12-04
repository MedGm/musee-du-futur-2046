<?php
declare(strict_types=1);
// L'histoire du musée : Agent Banane (l'AGI) est le seul personnage ; ses notes vivent uniquement dans les fiches fictives,
// la chute (le musée est sa salle de classe) uniquement au Salon VIP.

$exhibits = load_content()['exhibits'];
$byId = array_column($exhibits, null, 'id');
$CHARACTER_IDS = ['banane'];
$NEW_IDS = ['brouillard-2029', 'agi-bien-commun-2032', 'visage-agi-2033', 'ia-dit-non-2040', 'musee-2046'];
$REQUIRED = ['title', 'year', 'room', 'summary', 'why', 'image', 'alt', 'credit'];

check('story new exhibits exist', all($NEW_IDS, fn($id) => isset($byId[$id])
    && $byId[$id]['real'] === false
    && array_key_exists('secret', $byId[$id])
    && all($REQUIRED, fn($k) => !empty($byId[$id][$k]))));

$story = array_filter($exhibits, fn($e) => isset($e['witnesses']) || isset($e['note']));
check('story notes only on fiction', count($story) >= 10 && all($story, fn($e) => $e['real'] === false));
check('story witness ids valid', all($story, fn($e) => all($e['witnesses'] ?? [], fn($w) => in_array($w, $CHARACTER_IDS, true))));
check('story old characters gone', none($exhibits, fn($e) => preg_match('/Abdoza|Walis|Caramel|Kinnay|Epilpsi/u', json_encode($e, JSON_UNESCAPED_UNICODE)) === 1));
check('story twist only secret', none(array_filter($exhibits, fn($e) => !$e['secret']), fn($e) =>
    preg_match('/salle de classe|jamais été fait pour vous/iu', ($e['summary'] ?? '') . ' ' . ($e['why'] ?? '') . ' ' . ($e['note'] ?? '')) === 1));
check('story founding principle', str_contains($byId['ia-dit-non-2040']['summary'] ?? '', 'Je conseille, vous décidez'));
check('story jury witness kept', isset($byId['base-lunaire-2041']) && $byId['base-lunaire-2041']['secret'] === false);
