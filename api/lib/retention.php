<?php
declare(strict_types=1);

function purge_expired(PDO $db): void {
    $db->exec('DELETE FROM hits WHERE created_at < NOW() - INTERVAL 30 DAY');
    $db->exec('DELETE FROM guestbook WHERE created_at < NOW() - INTERVAL 12 MONTH');
    $db->exec('DELETE FROM decisions WHERE created_at < NOW() - INTERVAL 12 MONTH');
}

function maintain_retention(PDO $db): void {
    $file = fopen(private_dir() . '/retention', 'c+');
    if ($file === false) return;
    try {
        if (!flock($file, LOCK_EX | LOCK_NB)) return;
        $last = (int) stream_get_contents($file);
        if ($last > time() - 600) return;
        purge_expired($db);
        purge_visit_files();
        rewind($file);
        ftruncate($file, 0);
        fwrite($file, (string) time());
    } catch (Throwable $error) {
        error_log('[musee] retention: ' . $error->getMessage());
    } finally {
        fclose($file);
    }
}
