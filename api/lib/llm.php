<?php
declare(strict_types=1);
require_once __DIR__ . '/bootstrap.php';

/*
 * Appel à un LLM via l'API « chat completions » (format OpenAI), côté serveur uniquement.
 * Fournisseur choisi dans la config : AI_PROVIDER = 'openai' (défaut) ou 'groq'.
 *   AI_API_KEY, AI_MODEL (facultatif). Compatibilité : GROQ_API_KEY / GROQ_MODEL => provider groq.
 * Si le fournisseur change, mettre à jour la politique de confidentialité (sous-traitant) — règle d'équipe.
 */

const LLM_TIMEOUT_S = 8;
const LLM_PROVIDERS = [
    'openai' => ['url' => 'https://api.openai.com/v1/chat/completions', 'model' => 'gpt-4o-mini'],
    'groq'   => ['url' => 'https://api.groq.com/openai/v1/chat/completions', 'model' => 'llama-3.3-70b-versatile'],
];

function llm_provider(): string {
    $p = (string) config('AI_PROVIDER', '');
    if ($p === '' && config('GROQ_API_KEY') && !config('AI_API_KEY')) $p = 'groq';
    return isset(LLM_PROVIDERS[$p]) ? $p : 'openai';
}

function llm_endpoint(string $provider): string {
    return (LLM_PROVIDERS[$provider] ?? LLM_PROVIDERS['openai'])['url'];
}

function llm_default_model(string $provider): string {
    return (LLM_PROVIDERS[$provider] ?? LLM_PROVIDERS['openai'])['model'];
}

/**
 * Renvoie le texte de la réponse, ou null si : pas de clé, timeout, erreur HTTP, JSON invalide.
 * L'appelant DOIT prévoir un repli : le site fonctionne sans IA.
 */
function llm_chat(array $messages, int $maxTokens = 300, ?string $apiKey = null): ?string {
    $provider = llm_provider();
    $key = $apiKey ?? (string) (config('AI_API_KEY') ?: config('GROQ_API_KEY', ''));
    if ($key === '' || !function_exists('curl_init')) return null;

    $payload = [
        'model' => (string) (config('AI_MODEL') ?: config('GROQ_MODEL') ?: llm_default_model($provider)),
        'messages' => $messages,
    ];
    // OpenAI : max_completion_tokens (accepté par tous ses modèles de chat) ; Groq : max_tokens + température.
    if ($provider === 'openai') {
        $payload['max_completion_tokens'] = $maxTokens;
    } else {
        $payload['max_tokens'] = $maxTokens;
        $payload['temperature'] = 0.8;
    }

    $ch = curl_init(llm_endpoint($provider));
    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => LLM_TIMEOUT_S,
        CURLOPT_CONNECTTIMEOUT => 4,
        CURLOPT_HTTPHEADER => ['Content-Type: application/json', 'Authorization: Bearer ' . $key],
        CURLOPT_POSTFIELDS => json_encode($payload, JSON_UNESCAPED_UNICODE),
    ]);
    $raw = curl_exec($ch);
    $status = (int) curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
    if ($raw === false || $status !== 200) {
        error_log('[musee] llm provider=' . $provider . ' status=' . $status . ' err=' . curl_error($ch));
        return null;
    }
    $data = json_decode((string) $raw, true);
    $text = $data['choices'][0]['message']['content'] ?? null;
    return is_string($text) && trim($text) !== '' ? trim($text) : null;
}
