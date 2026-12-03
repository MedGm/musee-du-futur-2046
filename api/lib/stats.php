<?php
declare(strict_types=1);

const HIT_PATH_MAX = 200;
const TOP_SIZE = 5;

function is_valid_hit_path(string $path): bool {
    return str_starts_with($path, '#/') && strlen($path) <= HIT_PATH_MAX && !preg_match('/[\s<>"]/', $path);
}

function exhibit_id_from_path(string $path): ?string {
    return preg_match('~^#/fiche/([a-z0-9-]+)$~', $path, $m) ? $m[1] : null;
}

/**
 * Classement des fiches les plus visitées.
 * $rows : lignes de `hits` (visit_hash, path, day).
 * $dedup = true : une même visite (visit_hash, path, day) ne compte qu'une fois (règle officielle du musée).
 * $dedup = false : comptage brut, chaque rechargement compte (sert à montrer l'anomalie — Data Detective).
 */
function top_exhibits(array $rows, bool $dedup): array {
    $counts = [];
    $seen = [];
    foreach ($rows as $r) {
        $id = exhibit_id_from_path($r['path']);
        if ($id === null) continue;
        if ($dedup) {
            $key = $r['visit_hash'] . '|' . $r['path'] . '|' . $r['day'];
            if (isset($seen[$key])) continue;
            $seen[$key] = true;
        }
        $counts[$id] = ($counts[$id] ?? 0) + 1;
    }
    $out = [];
    foreach ($counts as $id => $n) $out[] = ['exhibit_id' => (string) $id, 'views' => $n];
    usort($out, fn($a, $b) => [$b['views'], $a['exhibit_id']] <=> [$a['views'], $b['exhibit_id']]);
    return array_slice($out, 0, TOP_SIZE);
}
