<?php
declare(strict_types=1);

/**
 * Dossier de travail privé (hors public_html) : sels journaliers + compteurs de débit.
 */
function private_dir(): string {
    $dir = sys_get_temp_dir() . '/musee_' . substr(hash('sha256', __DIR__), 0, 12);
    if (!is_dir($dir)) @mkdir($dir, 0700, true);
    return $dir;
}

/**
 * Sel du jour : aléatoire, régénéré chaque jour, les sels des jours précédents sont détruits.
 * Conséquence : impossible de relier deux journées d'un même visiteur, ni de retrouver une IP.
 */
function daily_salt(): string {
    $dir = private_dir();
    $file = $dir . '/salt_' . date('Y-m-d');
    if (!is_file($file)) {
        foreach (glob($dir . '/salt_*') ?: [] as $old) @unlink($old);
        file_put_contents($file, bin2hex(random_bytes(32)), LOCK_EX);
        @chmod($file, 0600);
    }
    return (string) file_get_contents($file);
}

/** Identifiant de visite pseudonyme du jour. L'IP n'est jamais stockée. */
function visit_hash(): string {
    $ip = $_SERVER['REMOTE_ADDR'] ?? '';
    $ua = substr($_SERVER['HTTP_USER_AGENT'] ?? '', 0, 300);
    return hash('sha256', $ip . '|' . $ua . '|' . daily_salt());
}

/**
 * Limite de débit simple : au plus $max actions par $windowSec pour ce visiteur et ce seau.
 * Renvoie false si la limite est dépassée.
 */
function rate_limit(string $bucket, int $max, int $windowSec): bool {
    $file = private_dir() . '/rl_' . $bucket . '_' . visit_hash();
    $now = time();
    $times = is_file($file) ? (json_decode((string) file_get_contents($file), true) ?: []) : [];
    $times = array_values(array_filter($times, fn($t) => $t > $now - $windowSec));
    if (count($times) >= $max) return false;
    $times[] = $now;
    file_put_contents($file, json_encode($times), LOCK_EX);
    return true;
}

function purge_visit_files(): void {
    $dir = private_dir();
    $now = time();
    foreach (glob($dir . '/rl_*') ?: [] as $file) {
        $modified = @filemtime($file);
        if ($modified !== false && $modified < $now - 600) @unlink($file);
    }
    foreach (glob($dir . '/salt_*') ?: [] as $file) {
        if (basename($file) !== 'salt_' . date('Y-m-d', $now)) @unlink($file);
    }
}
