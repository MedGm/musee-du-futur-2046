<?php
declare(strict_types=1);
require_once __DIR__ . '/lib/bootstrap.php';
require_once __DIR__ . '/lib/content.php';

require_method('GET');

$id = isset($_GET['id']) ? (string) $_GET['id'] : null;
if ($id !== null && $id !== '') {
    $e = get_exhibit($id);
    if ($e === null) json_out(['error' => 'Fiche introuvable.'], 404);
    json_out(['exhibit' => $e]);
}

$q = isset($_GET['q']) ? mb_substr((string) $_GET['q'], 0, 100) : null;
$room = isset($_GET['room']) ? (string) $_GET['room'] : null;

json_out([
    'rooms' => load_content()['rooms'],
    'exhibits' => find_exhibits($q, $room),
]);
