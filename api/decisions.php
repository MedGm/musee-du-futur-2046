<?php
// Data Detective : journal des décisions (appliquer la correction / laisser à vérifier) avec motif.
declare(strict_types=1);
require_once __DIR__ . '/lib/bootstrap.php';
require_once __DIR__ . '/lib/db.php';
require_once __DIR__ . '/lib/retention.php';
require_once __DIR__ . '/lib/guestbook.php'; // clean_text()
require_once __DIR__ . '/lib/visit.php';

$method = require_method('GET', 'POST');
maintain_retention(db());

$decode = function (array $d): array {
    $d['before'] = json_decode($d['before_json'], true);
    $d['after'] = json_decode($d['after_json'], true);
    unset($d['before_json'], $d['after_json']);
    return $d;
};

if ($method === 'GET') {
    $rows = db()->query('SELECT * FROM decisions WHERE created_at >= NOW() - INTERVAL 12 MONTH ORDER BY id DESC LIMIT 100')->fetchAll();
    json_out(['decisions' => array_map($decode, $rows)]);
}

$b = read_json_body();
$action = $b['action'] ?? '';
if (!in_array($action, ['apply', 'defer'], true)) json_out(['error' => 'Action inconnue (apply ou defer).'], 422);
$reason = clean_text((string) ($b['reason'] ?? ''));
if (mb_strlen($reason) < 3 || mb_strlen($reason) > 300) json_out(['error' => 'Le motif doit faire entre 3 et 300 caractères.'], 422);
$anomaly = mb_substr(clean_text((string) ($b['anomaly'] ?? 'doublon')), 0, 100) ?: 'doublon';
$before = json_encode($b['before'] ?? [], JSON_UNESCAPED_UNICODE);
$after = json_encode($b['after'] ?? [], JSON_UNESCAPED_UNICODE);
if (strlen($before) > 20000 || strlen($after) > 20000) json_out(['error' => 'Données trop volumineuses.'], 422);
if (!rate_limit('decision', 20, 600)) json_out(['error' => 'Trop de décisions, réessayez plus tard.'], 429);

$stmt = db()->prepare('INSERT INTO decisions (anomaly, action, reason, before_json, after_json, created_at) VALUES (?, ?, ?, ?, ?, NOW())');
$stmt->execute([$anomaly, $action, $reason, $before, $after]);
$row = db()->query('SELECT * FROM decisions WHERE id = ' . (int) db()->lastInsertId())->fetch();
json_out(['decision' => $decode($row)], 201);
