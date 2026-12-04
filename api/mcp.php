<?php
// Serveur MCP en ligne : https://nuit-info.univ-brest.fr/~team4/api/mcp.php
// Transport « Streamable HTTP » sans état : POST d'un message JSON-RPC → réponse JSON. Pas de flux SSE (GET → 405).
declare(strict_types=1);
require_once __DIR__ . '/lib/mcp.php';

const MCP_MAX_BODY = 65536;

$origin = $_SERVER['HTTP_ORIGIN'] ?? null;
if (!mcp_origin_allowed($origin)) json_out(mcp_error(null, -32000, 'Origine refusée.'), 403);

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
if ($method === 'OPTIONS' && $origin !== null) {
    header('Access-Control-Allow-Origin: ' . $origin);
    header('Access-Control-Allow-Methods: POST');
    header('Access-Control-Allow-Headers: Content-Type, Accept, Mcp-Protocol-Version, Mcp-Session-Id');
    http_response_code(204);
    exit;
}
if ($method !== 'POST') {
    header('Allow: POST');
    json_out(mcp_error(null, -32000, 'Serveur MCP sans état : envoyez vos messages JSON-RPC en POST.'), 405);
}
if ($origin !== null) header('Access-Control-Allow-Origin: ' . $origin);
if (!rate_limit('mcp', 120, 60)) json_out(mcp_error(null, -32000, 'Trop de requêtes, réessayez dans une minute.'), 429);

$raw = file_get_contents('php://input', false, null, 0, MCP_MAX_BODY + 1) ?: '';
if (strlen($raw) > MCP_MAX_BODY) json_out(mcp_error(null, -32600, 'Requête trop volumineuse (64 Kio max).'), 413);
$msg = json_decode($raw, true);
if ($msg === null && json_last_error() !== JSON_ERROR_NONE) json_out(mcp_error(null, -32700, 'JSON invalide.'), 400);

$response = mcp_handle($msg);
if ($response === null) { http_response_code(202); exit; } // notifications seules : accusé de réception, sans corps
json_out($response);
