<?php
// Compteur de pages vues côté serveur, sans cookie.
declare(strict_types=1);
require_once __DIR__ . '/lib/bootstrap.php';
require_once __DIR__ . '/lib/db.php';
require_once __DIR__ . '/lib/retention.php';
require_once __DIR__ . '/lib/stats.php';
require_once __DIR__ . '/lib/visit.php';

require_method('POST');
maintain_retention(db());
$path = read_json_body()['path'] ?? null;
if (!is_string($path) || !is_public_museum_path($path)) json_out(['error' => 'Chemin invalide.'], 422);
if (!rate_limit('hit', 120, 60)) json_out(null, 204);

$stmt = db()->prepare('INSERT INTO hits (day, path, visit_hash, created_at) VALUES (CURDATE(), ?, ?, NOW())');
$stmt->execute([$path, visit_hash()]);

json_out(null, 204);
