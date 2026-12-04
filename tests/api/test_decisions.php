<?php
declare(strict_types=1);
require_once __DIR__ . '/../../api/lib/decisions.php';

// --- decisions.php : validate_decision (Data Detective) ---
$ok = ['action' => 'apply', 'scenario' => 'doublon', 'simulated' => true, 'motif' => 'regle', 'note' => '',
       'before' => [['exhibit_id' => 'a', 'views' => 9]], 'after' => [['exhibit_id' => 'b', 'views' => 5]]];
$d = validate_decision($ok);
check('decision valide', is_array($d));
check('decision scénario rejoué tracé', $d['anomaly'] === 'Doublon (rejoué)');
check('decision motif = libellé', $d['reason'] === 'La correction applique la règle annoncée');
check('decision données réelles', validate_decision(['simulated' => false] + $ok)['anomaly'] === 'Doublon (données réelles)');
check('decision précision ajoutée', validate_decision(['note' => 'vu au journal'] + $ok)['reason'] === 'La correction applique la règle annoncée — vu au journal');
check('decision action inconnue', is_string(validate_decision(['action' => 'delete'] + $ok)));
check('decision scénario inconnu', is_string(validate_decision(['scenario' => 'drop table'] + $ok)));
check('decision motif obligatoire', is_string(validate_decision(['motif' => ''] + $ok)));
check('decision motif hors liste', is_string(validate_decision(['motif' => 'nimporte'] + $ok)));
check('decision précision 200 max', is_string(validate_decision(['note' => str_repeat('a', 201)] + $ok)));
check('decision précision 200 acceptée', is_array(validate_decision(['note' => str_repeat('a', 200)] + $ok)));
check('decision « autre » exige une précision', is_string(validate_decision(['motif' => 'autre', 'note' => ''] + $ok)));
check('decision balises retirées', validate_decision(['motif' => 'autre', 'note' => '<b>vu</b> ici'] + $ok)['reason'] === 'Autre — vu ici');
check('decision classement trop long', is_string(validate_decision(['before' => array_fill(0, 11, ['exhibit_id' => 'a', 'views' => 1])] + $ok)));
check('decision classement mal formé', is_string(validate_decision(['after' => [['exhibit_id' => '<script>', 'views' => 1]]] + $ok)));
check('decision champs en trop ignorés', array_keys(validate_decision(['after' => [['exhibit_id' => 'b', 'views' => 5, 'x' => 'y']]] + $ok)['after'][0]) === ['exhibit_id', 'views']);
