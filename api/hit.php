<?php
// Mesure d'audience maison, exemptée de consentement (CNIL) : sans cookie, IP jamais stockée,
// identifiant de visite = hash avec sel journalier détruit chaque jour, données supprimées après 30 jours.
declare(strict_types=1);
require_once __DIR__ . '/lib/bootstrap.php';
require_once __DIR__ . '/lib/db.php';
require_once __DIR__ . '/lib/stats.php';
require_once __DIR__ . '/lib/visit.php';

require_method('POST');
$path = (string) (read_json_body()['path'] ?? '');
if (!is_valid_hit_path($path)) json_out(['error' => 'Chemin invalide.'], 422);
if (!rate_limit('hit', 120, 60)) json_out(null, 204);

$stmt = db()->prepare('INSERT INTO hits (day, path, visit_hash, created_at) VALUES (CURDATE(), ?, ?, NOW())');
$stmt->execute([$path, visit_hash()]);

if (random_int(1, 100) === 1) {
    db()->exec('DELETE FROM hits WHERE day < CURDATE() - INTERVAL 30 DAY');
}
json_out(null, 204);
