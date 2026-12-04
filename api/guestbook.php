<?php
declare(strict_types=1);
require_once __DIR__ . '/lib/bootstrap.php';
require_once __DIR__ . '/lib/db.php';
require_once __DIR__ . '/lib/retention.php';
require_once __DIR__ . '/lib/guestbook.php';
require_once __DIR__ . '/lib/visit.php';

$method = require_method('GET', 'POST');
maintain_retention(db());

if ($method === 'GET') {
    $entries = db()->query('SELECT id, author, message, source, created_at FROM guestbook WHERE created_at >= NOW() - INTERVAL 12 MONTH ORDER BY id DESC LIMIT 50')->fetchAll();
    json_out(['entries' => $entries]);
}

$body = read_json_body();
$valid = validate_memory((string) ($body['author'] ?? ''), (string) ($body['message'] ?? ''));
if (is_string($valid)) json_out(['error' => $valid], 422);
$source = ($body['source'] ?? 'web') === 'mcp' ? 'mcp' : 'web';
if (!rate_limit('guestbook', 5, 600)) json_out(['error' => 'Trop de messages, réessayez dans quelques minutes.'], 429);

$stmt = db()->prepare('INSERT INTO guestbook (author, message, source, created_at) VALUES (?, ?, ?, NOW())');
$stmt->execute([$valid['author'], $valid['message'], $source]);
$id = (int) db()->lastInsertId();
$entry = db()->query('SELECT id, author, message, source, created_at FROM guestbook WHERE id = ' . $id)->fetch();
json_out(['entry' => $entry], 201);
