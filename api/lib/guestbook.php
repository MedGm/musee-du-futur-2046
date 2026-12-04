<?php
declare(strict_types=1);

const MEMORY_AUTHOR_MAX = 40;
const MEMORY_MESSAGE_MAX = 280;

function clean_text(string $s): string {
    $s = strip_tags($s);
    $s = preg_replace('/\s+/u', ' ', $s) ?? '';
    return trim($s);
}

/**
 * Valide un « souvenir du futur ». Renvoie ['author','message'] nettoyés, ou un message d'erreur (string).
 * Le contenu est toujours traité comme du texte : jamais interprété, jamais renvoyé à un LLM comme instruction.
 */
function validate_memory(string $author, string $message): array|string {
    $author = clean_text($author);
    $message = clean_text($message);
    if ($author === '') $author = 'Anonyme';
    if (mb_strlen($author) > MEMORY_AUTHOR_MAX) return 'Le nom fait au maximum ' . MEMORY_AUTHOR_MAX . ' caractères.';
    if ($message === '') return 'Le message est vide.';
    if (mb_strlen($message) > MEMORY_MESSAGE_MAX) return 'Le message fait au maximum ' . MEMORY_MESSAGE_MAX . ' caractères.';
    return ['author' => $author, 'message' => $message];
}

/** Publie un souvenir déjà validé (validate_memory) et renvoie l'entrée enregistrée. Nécessite db.php. */
function guestbook_insert(array $valid, string $source): array {
    $source = $source === 'mcp' ? 'mcp' : 'web';
    $stmt = db()->prepare('INSERT INTO guestbook (author, message, source, created_at) VALUES (?, ?, ?, NOW())');
    $stmt->execute([$valid['author'], $valid['message'], $source]);
    $id = (int) db()->lastInsertId();
    $q = db()->prepare('SELECT id, author, message, source, created_at FROM guestbook WHERE id = ?');
    $q->execute([$id]);
    return $q->fetch();
}
