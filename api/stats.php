<?php
// Statistiques publiques (accès lecture pour le jury Conforme by design) + données brutes pour Data Detective.
declare(strict_types=1);
require_once __DIR__ . '/lib/bootstrap.php';
require_once __DIR__ . '/lib/db.php';
require_once __DIR__ . '/lib/stats.php';

require_method('GET');

if (($_GET['raw'] ?? '') === 'exhibits') {
    // Lignes brutes des fiches sur 7 jours. visit_hash tronqué : suffit pour repérer un doublon, ne sert à rien d'autre.
    $rows = db()->query(
        "SELECT id, day, path, LEFT(visit_hash, 10) AS visit_hash, created_at FROM hits
         WHERE day >= CURDATE() - INTERVAL 7 DAY AND path LIKE '#/fiche/%' ORDER BY created_at DESC LIMIT 2000"
    )->fetchAll();
    json_out(['rows' => $rows]);
}

$days = db()->query(
    "SELECT day, path, COUNT(DISTINCT visit_hash) AS views, COUNT(*) AS hits FROM hits
     WHERE day >= CURDATE() - INTERVAL 30 DAY GROUP BY day, path ORDER BY day DESC, views DESC LIMIT 500"
)->fetchAll();
$total = (int) db()->query('SELECT COUNT(*) FROM hits WHERE day >= CURDATE() - INTERVAL 30 DAY')->fetchColumn();
$visitors = (int) db()->query('SELECT COUNT(DISTINCT visit_hash, day) FROM hits WHERE day >= CURDATE() - INTERVAL 30 DAY')->fetchColumn();
$rows = db()->query("SELECT visit_hash, path, day FROM hits WHERE day >= CURDATE() - INTERVAL 7 DAY AND path LIKE '#/fiche/%'")->fetchAll();
$last = db()->query('SELECT path, created_at FROM hits ORDER BY id DESC LIMIT 20')->fetchAll();

json_out([
    'days' => array_map(fn($d) => ['day' => $d['day'], 'path' => $d['path'], 'views' => (int) $d['views'], 'hits' => (int) $d['hits']], $days),
    'top' => top_exhibits($rows, true),
    'total' => $total,
    'visitors' => $visitors,
    'last' => $last,
]);
