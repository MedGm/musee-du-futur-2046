<?php
declare(strict_types=1);

/*
 * « Vrai ou Bluff ? » (Casino Chronos, défi CGI).
 * Le croupier IA affirme qu'une invention est réelle ou un souvenir de 2046 — et bluffe parfois.
 * Le taux de bluff s'adapte à la série du visiteur. La donne est chiffrée (AES-256-GCM) : la vérité
 * n'est jamais lisible par le navigateur avant la mise.
 */

const DEAL_TTL_S = 600;

/** Probabilité de bluff selon la série (positive = victoires d'affilée, négative = défaites). */
function bluff_rate(int $streak): float {
    if ($streak >= 3) return 0.5;
    if ($streak <= -3) return 0.25;
    return 1 / 3;
}

/** Ce que le croupier affirme : la vérité, ou son contraire s'il bluffe. */
function bluff_claim(bool $real, bool $bluff): string {
    return ($real xor $bluff) ? 'real' : 'future';
}

function b64url(string $s): string { return rtrim(strtr(base64_encode($s), '+/', '-_'), '='); }
function b64url_decode(string $s): string|false { return base64_decode(strtr($s, '-_', '+/'), true); }

/** Donne chiffrée et authentifiée (AES-256-GCM) : illisible et infalsifiable côté navigateur. */
function deal_sign(array $deal, string $secret): string {
    $key = hash('sha256', $secret, true);
    $iv = random_bytes(12);
    $tag = '';
    $cipher = openssl_encrypt(json_encode($deal), 'aes-256-gcm', $key, OPENSSL_RAW_DATA, $iv, $tag);
    return b64url($iv . $tag . $cipher);
}

function deal_verify(string $token, string $secret, int $now): ?array {
    $raw = b64url_decode($token);
    if ($raw === false || strlen($raw) < 29) return null;
    $key = hash('sha256', $secret, true);
    $json = openssl_decrypt(substr($raw, 28), 'aes-256-gcm', $key, OPENSSL_RAW_DATA, substr($raw, 0, 12), substr($raw, 12, 16));
    $deal = $json === false ? null : json_decode($json, true);
    if (!is_array($deal) || !isset($deal['id'], $deal['bluff'], $deal['exp'])) return null;
    if ($now > (int) $deal['exp']) return null;
    return $deal;
}

/**
 * Carte montrée AVANT la mise : titre et salle seulement. L'année (et l'id, qui la contient) trahirait
 * la réponse — réussites réelles ≤ 2023, souvenirs du futur ≥ 2030. Le visiteur juge sur la plausibilité.
 */
function bluff_public_card(array $e): array {
    return ['title' => bluff_hide_years($e['title']), 'room' => $e['room']];
}

/** Retire les années 2000–2049 d'un texte envoyé à l'IA avant la mise. */
function bluff_hide_years(string $s): string {
    return trim((string) preg_replace('/\b(?:en |l\'an )?20[0-4]\d\b,?\s*/iu', '', $s));
}

/* ---------- Textes : prompts IA et replis ---------- */

function bluff_line_fallback(array $e, string $claim): string {
    $title = bluff_hide_years($e['title']);
    return $claim === 'real'
        ? "« $title » ? C'est arrivé, je vous le garantis. Parole de croupier."
        : "« $title » ? Un souvenir du futur, tout droit sorti de l’imagination du musée.";
}

function bluff_explanation_fallback(array $e): string {
    return $e['real']
        ? "C'était en {$e['year']}, et cette réussite est documentée par des sources publiques. Le réflexe : chercher une source (article, institution) et une date avant de croire."
        : "Prévu pour {$e['year']} : personne ne peut encore l'avoir vécu. Le réflexe : si aucune source ne le date dans le passé, c'est une promesse, pas un fait.";
}

function bluff_line_messages(array $e, string $claim): array {
    $affirm = $claim === 'real' ? "que cette invention a RÉELLEMENT eu lieu" : "que cette invention est un SOUVENIR DU FUTUR (fiction de 2046)";
    return [
        ['role' => 'system', 'content' =>
            "Tu es Agent Banane, croupier du Casino Chronos (Musée du Futur 2006–2046) l'AGI devenue conservateur du musée : sourire fixe, sûr de toi, taquin. "
            . "En 2 phrases maximum, en français, tu affirmes $affirm. Tu ne dis jamais si tu bluffes. "
            . "Ne donne JAMAIS d'année ni de date : le visiteur doit juger sur la plausibilité. "
            . "Tu ne mentionnes pas d'argent réel. N'invente pas d'autres faits que ceux fournis."],
        ['role' => 'user', 'content' => "Carte : " . bluff_hide_years($e['title']) . " — " . bluff_hide_years((string) $e['summary'])],
    ];
}

function bluff_explanation_messages(array $e, bool $bluffed, bool $win): array {
    $truth = $e['real'] ? 'réelle (elle a eu lieu)' : 'un souvenir du futur (fiction écrite par le musée)';
    return [
        ['role' => 'system', 'content' =>
            "Tu es Agent Banane, croupier du Casino Chronos. Le visiteur vient de miser sur ton affirmation. "
            . "En 3 phrases maximum, en français : dis si tu bluffais, félicite ou console avec humour, "
            . "puis donne UN indice concret et réutilisable pour distinguer un fait réel d'une fiction (date, source vérifiable, plausibilité technique). "
            . "Pas d'argent réel."],
        ['role' => 'user', 'content' => "Carte : {$e['title']} ({$e['year']}) — {$e['summary']}. Vérité : $truth. "
            . "Tu bluffais : " . ($bluffed ? 'oui' : 'non') . ". Le visiteur a " . ($win ? 'gagné' : 'perdu') . '.'],
    ];
}
