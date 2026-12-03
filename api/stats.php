<?php
declare(strict_types=1);
require_once __DIR__ . '/lib/db.php';
require_once __DIR__ . '/lib/retention.php';
require_once __DIR__ . '/lib/visit.php';
require_once __DIR__ . '/lib/stats.php';

require_method('GET');
header('Cache-Control: no-store');
$db = db();
maintain_retention($db);

function public_counts(array $rows): array {
    $result = [];
    foreach ($rows as $row) {
        if (!is_public_museum_path($row['path'])) continue;
        $result[] = [
            'day' => $row['day'], 'path' => $row['path'],
            'hits' => (int) $row['hits'], 'views' => (int) $row['views'],
        ];
    }
    return $result;
}

$exhibits = public_counts($db->query(
    "SELECT day, path, COUNT(*) AS hits, COUNT(DISTINCT visit_hash) AS views
     FROM hits WHERE day >= CURDATE() - INTERVAL 6 DAY AND path LIKE '#/fiche/%'
     GROUP BY day, path ORDER BY day DESC, path"
)->fetchAll());
if (($_GET['raw'] ?? '') === 'exhibits') {
    json_out(['rows' => array_map(static fn(array $row): array => $row + [
        'duplicates' => $row['hits'] - $row['views'],
    ], $exhibits)]);
}
$counts = [];
foreach ($exhibits as $row) {
    $id = exhibit_id_from_path($row['path']);
    $counts[$id] = ($counts[$id] ?? 0) + $row['views'];
}
$top = [];
foreach ($counts as $id => $views) $top[] = ['exhibit_id' => (string) $id, 'views' => $views];
usort($top, static fn(array $a, array $b): int => [$b['views'], $a['exhibit_id']] <=> [$a['views'], $b['exhibit_id']]);

$days = public_counts($db->query(
    "SELECT day, path, COUNT(DISTINCT visit_hash) AS views, COUNT(*) AS hits FROM hits
     WHERE created_at >= NOW() - INTERVAL 30 DAY GROUP BY day, path ORDER BY day DESC, views DESC LIMIT 500"
)->fetchAll());
$totals = $db->query('SELECT COUNT(*) AS hits, COUNT(DISTINCT visit_hash, day) AS visitors
    FROM hits WHERE created_at >= NOW() - INTERVAL 30 DAY')->fetch();
$witness = $db->query("SELECT COUNT(*) FROM hits WHERE path = '#/fiche/base-lunaire-2041'
    AND created_at >= NOW() - INTERVAL 30 DAY")->fetchColumn();
json_out([
    'witness' => (int) $witness,
    'days' => $days,
    'top' => array_slice($top, 0, TOP_SIZE),
    'total' => (int) $totals['hits'],
    'visitors' => (int) $totals['visitors'],
]);
