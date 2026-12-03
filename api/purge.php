<?php
declare(strict_types=1);
if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}
require_once __DIR__ . '/lib/db.php';
require_once __DIR__ . '/lib/visit.php';
require_once __DIR__ . '/lib/retention.php';
purge_expired(db());
purge_visit_files();
