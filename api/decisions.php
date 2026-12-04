<?php
// Data Detective : journal des décisions (appliquer la correction / laisser à vérifier) avec motif.
declare(strict_types=1);
require_once __DIR__ . '/lib/bootstrap.php';
require_once __DIR__ . '/lib/db.php';
require_once __DIR__ . '/lib/retention.php';
require_once __DIR__ . '/lib/decisions.php';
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

$d = validate_decision(read_json_body());
if (is_string($d)) json_out(['error' => $d], 422);
if (!rate_limit('decision', 20, 600)) json_out(['error' => 'Trop de décisions, réessayez plus tard.'], 429);

$stmt = db()->prepare('INSERT INTO decisions (anomaly, action, reason, before_json, after_json, created_at) VALUES (?, ?, ?, ?, ?, NOW())');
$stmt->execute([$d['anomaly'], $d['action'], $d['reason'],
    json_encode($d['before'], JSON_UNESCAPED_UNICODE), json_encode($d['after'], JSON_UNESCAPED_UNICODE)]);
$row = db()->query('SELECT * FROM decisions WHERE id = ' . (int) db()->lastInsertId())->fetch();
json_out(['decision' => $decode($row)], 201);
