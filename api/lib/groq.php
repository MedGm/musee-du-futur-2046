<?php
declare(strict_types=1);
require_once __DIR__ . '/bootstrap.php';

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_TIMEOUT_S = 8;

/**
 * Appel Groq (API compatible OpenAI), côté serveur uniquement.
 * Renvoie le texte de la réponse, ou null si : pas de clé, timeout, erreur HTTP, JSON invalide.
 * L'appelant DOIT prévoir un repli : le site fonctionne sans IA.
 */
function groq_chat(array $messages, int $maxTokens = 300, ?string $apiKey = null): ?string {
    $key = $apiKey ?? (string) config('GROQ_API_KEY', '');
    if ($key === '' || !function_exists('curl_init')) return null;

    $ch = curl_init(GROQ_URL);
    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => GROQ_TIMEOUT_S,
        CURLOPT_CONNECTTIMEOUT => 4,
        CURLOPT_HTTPHEADER => ['Content-Type: application/json', 'Authorization: Bearer ' . $key],
        CURLOPT_POSTFIELDS => json_encode([
            'model' => (string) config('GROQ_MODEL', 'llama-3.3-70b-versatile'),
            'messages' => $messages,
            'max_tokens' => $maxTokens,
            'temperature' => 0.8,
        ], JSON_UNESCAPED_UNICODE),
    ]);
    $raw = curl_exec($ch);
    $status = (int) curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
    if ($raw === false || $status !== 200) {
        error_log('[musee] groq status=' . $status . ' err=' . curl_error($ch));
        return null;
    }
    $data = json_decode((string) $raw, true);
    $text = $data['choices'][0]['message']['content'] ?? null;
    return is_string($text) && trim($text) !== '' ? trim($text) : null;
}
