<?php
declare(strict_types=1);

/** Contenu du musée (content/exhibits.json), mis en cache pour la requête. */
function load_content(): array {
    static $content = null;
    if ($content === null) {
        $candidates = [
            __DIR__ . '/../../content/exhibits.json', // repo + public_html (api/ et content/ côte à côte)
        ];
        foreach ($candidates as $path) {
            if (is_file($path)) {
                $content = json_decode((string) file_get_contents($path), true, 512, JSON_THROW_ON_ERROR);
                break;
            }
        }
        if ($content === null) throw new RuntimeException('content/exhibits.json introuvable');
    }
    return $content;
}

/** Recherche : exclut les fiches secrètes sauf si on demande la salle secrète. */
function find_exhibits(?string $q, ?string $room): array {
    $q = $q !== null ? mb_strtolower(trim($q)) : '';
    $out = [];
    foreach (load_content()['exhibits'] as $e) {
        if ($room !== null && $room !== '' && $e['room'] !== $room) continue;
        if ($e['secret'] && $room !== 'secrete') continue;
        if ($q !== '') {
            $hay = mb_strtolower($e['title'] . ' ' . $e['summary'] . ' ' . $e['why'] . ' ' . $e['year']);
            if (!str_contains($hay, $q)) continue;
        }
        $out[] = $e;
    }
    usort($out, fn($a, $b) => $a['year'] <=> $b['year']);
    return $out;
}

function get_exhibit(string $id): ?array {
    foreach (load_content()['exhibits'] as $e) if ($e['id'] === $id) return $e;
    return null;
}

/** Les outils de visite n'ont accès qu'aux fiches publiques. */
function get_public_exhibit(mixed $id): ?array {
    if (!is_string($id)) return null;
    $exhibit = get_exhibit($id);
    return $exhibit !== null && !$exhibit['secret'] ? $exhibit : null;
}
