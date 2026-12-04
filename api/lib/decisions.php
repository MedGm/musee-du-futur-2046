<?php
// Data Detective : validation d'une décision avant de l'écrire dans le journal public (table decisions).
// Pas de nouvelle colonne : le scénario va dans `anomaly`, le motif (libellé de la liste + précision) dans `reason`.
declare(strict_types=1);
require_once __DIR__ . '/guestbook.php'; // clean_text()

const DECISION_SCENARIOS = [
    'doublon' => 'Doublon',
    'donnee-manquante' => 'Donnée manquante',
    'valeur-incoherente' => 'Valeur incohérente',
];
// Mêmes clés que MOTIFS dans client/src/lib/trust.js.
const DECISION_MOTIFS = [
    'regle' => 'La correction applique la règle annoncée',
    'source' => "Les données sources confirment l'anomalie",
    'impact' => "L'anomalie change le classement",
    'faible' => 'Impact trop faible pour corriger',
    'verifier' => 'Il faut vérifier la source avant de corriger',
    'autre' => 'Autre',
];
const DECISION_NOTE_MAX = 200;

/** Classement envoyé par le navigateur, réduit à ce que le journal affiche : 10 lignes { exhibit_id, views } au plus. */
function clean_ranking(mixed $list): ?array {
    if (!is_array($list) || !array_is_list($list) || count($list) > 10) return null;
    $out = [];
    foreach ($list as $item) {
        if (!is_array($item) || !is_string($item['exhibit_id'] ?? null) || !is_int($item['views'] ?? null)) return null;
        if (!preg_match('/^[a-z0-9()\- ]{1,60}$/u', $item['exhibit_id'])) return null;
        $out[] = ['exhibit_id' => $item['exhibit_id'], 'views' => $item['views']];
    }
    return $out;
}

/**
 * Valide le corps de POST decisions.php.
 * Renvoie ['anomaly', 'action', 'reason', 'before', 'after'] prêts à enregistrer, ou un message d'erreur (string).
 */
function validate_decision(array $b): array|string {
    $action = $b['action'] ?? '';
    if (!in_array($action, ['apply', 'defer'], true)) return 'Action inconnue (apply ou defer).';
    $scenario = $b['scenario'] ?? '';
    if (!is_string($scenario) || !isset(DECISION_SCENARIOS[$scenario])) return 'Scénario inconnu.';
    $motif = $b['motif'] ?? '';
    if (!is_string($motif) || !isset(DECISION_MOTIFS[$motif])) return 'Choisissez un motif dans la liste.';
    $note = clean_text(is_string($b['note'] ?? null) ? $b['note'] : '');
    if (mb_strlen($note) > DECISION_NOTE_MAX) return 'La précision ne doit pas dépasser ' . DECISION_NOTE_MAX . ' caractères.';
    if ($motif === 'autre' && mb_strlen($note) < 3) return 'Précisez le motif « Autre » (3 caractères au moins).';
    $before = clean_ranking($b['before'] ?? []);
    $after = clean_ranking($b['after'] ?? []);
    if ($before === null || $after === null) return 'Classements invalides.';
    return [
        'anomaly' => DECISION_SCENARIOS[$scenario] . (($b['simulated'] ?? false) === true ? ' (rejoué)' : ' (données réelles)'),
        'action' => $action,
        'reason' => DECISION_MOTIFS[$motif] . ($note !== '' ? ' — ' . $note : ''),
        'before' => $before,
        'after' => $after,
    ];
}
