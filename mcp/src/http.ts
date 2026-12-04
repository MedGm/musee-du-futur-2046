import { randomUUID, timingSafeEqual } from 'node:crypto'
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http'
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js'
import { isInitializeRequest } from '@modelcontextprotocol/sdk/types.js'
import { createMuseumServer } from './museum.js'

const IDLE_MS = 30 * 60_000
const MAX_SESSIONS = 100
const MAX_BODY = 128 * 1024
type Session = { transport: StreamableHTTPServerTransport, lastUse: number }

function error(res: ServerResponse, status: number, message: string) {
  if (res.headersSent) return res.end()
  res.writeHead(status, { 'Content-Type': 'application/json' })
  res.end(JSON.stringify({ jsonrpc: '2.0', error: { code: -32000, message }, id: null }))
}

function authorized(header: string | undefined, token: string) {
  const expected = Buffer.from('Bearer ' + token)
  const received = Buffer.from(header ?? '')
  return received.length === expected.length && timingSafeEqual(received, expected)
}

export function createMuseumHttp({ token = '', publicOrigin = '' } = {}) {
  const sessions = new Map<string, Session>()
  let initializing = 0
  let stopping = false
  const origin = publicOrigin ? new URL(publicOrigin) : null
  if (origin && (origin.protocol !== 'https:' || origin.origin !== publicOrigin || token.length < 32)) {
    throw new Error('Indiquez une origine HTTPS sans chemin et un jeton MCP de 32 caractères minimum.')
  }

  async function handle(req: IncomingMessage, res: ServerResponse) {
    res.setHeader('Cache-Control', 'no-store')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    if (stopping) return error(res, 503, 'Arrêt du service en cours.')
    if (req.method === 'GET' && req.url === '/healthz') {
      res.writeHead(200, { 'Content-Type': 'application/json' })
      return res.end('{"status":"ok"}')
    }
    if (req.url !== '/mcp') return error(res, 404, 'Endpoint inconnu.')
    const authorities = origin ? [origin.host] : ['localhost', '127.0.0.1'].map(host => host + ':' + req.socket.localPort)
    if (!authorities.includes(req.headers.host ?? '')) return error(res, 403, 'Hôte refusé.')
    const allowedOrigin = origin?.origin ?? 'http://' + req.headers.host
    if (req.headers.origin !== undefined && req.headers.origin !== allowedOrigin) {
      return error(res, 403, 'Origine refusée.')
    }
    if (token && !authorized(req.headers.authorization, token)) {
      res.setHeader('WWW-Authenticate', 'Bearer realm="musee"')
      return error(res, 401, 'Jeton MCP requis.')
    }
    if (!['GET', 'POST', 'DELETE'].includes(req.method ?? '')) {
      res.setHeader('Allow', 'GET, POST, DELETE')
      return error(res, 405, 'Méthode inconnue.')
    }

    const id = req.headers['mcp-session-id']
    if (id !== undefined && (typeof id !== 'string' || !sessions.has(id))) {
      return error(res, 404, 'Session expirée. Reconnectez le client MCP.')
    }
    let body: unknown
    if (req.method === 'POST') {
      if (req.headers['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/json') {
        return error(res, 415, 'Content-Type application/json requis.')
      }
      if (Number(req.headers['content-length'] || 0) > MAX_BODY) {
        req.resume()
        return error(res, 413, 'Requête trop volumineuse.')
      }
      const chunks: Buffer[] = []
      let size = 0
      for await (const chunk of req.iterator({ destroyOnReturn: false })) {
        size += chunk.length
        if (size > MAX_BODY) {
          req.resume()
          return error(res, 413, 'Requête trop volumineuse.')
        }
        chunks.push(chunk)
      }
      try { body = JSON.parse(Buffer.concat(chunks).toString('utf8')) }
      catch { return error(res, 400, 'JSON invalide.') }
    }
    if (id !== undefined) {
      const session = sessions.get(id)
      if (!session) return error(res, 404, 'Session expirée.')
      session.lastUse = Date.now()
      return session.transport.handleRequest(req, res, body)
    }
    if (req.method !== 'POST' || !isInitializeRequest(body)) {
      return error(res, 400, 'Initialisez une session MCP.')
    }
    if (stopping) return error(res, 503, 'Arrêt du service en cours.')
    if (sessions.size + initializing >= MAX_SESSIONS) return error(res, 503, 'Trop de sessions actives.')
    initializing++

    const server = createMuseumServer()
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: randomUUID,
      enableJsonResponse: true,
      onsessioninitialized(sessionId) {
        sessions.set(sessionId, { transport, lastUse: Date.now() })
      },
    })
    transport.onclose = () => {
      if (transport.sessionId) sessions.delete(transport.sessionId)
    }
    try {
      await server.connect(transport)
      if (!stopping) await transport.handleRequest(req, res, body)
      else error(res, 503, 'Arrêt du service en cours.')
    } finally {
      initializing--
      if (!transport.sessionId || stopping) await transport.close()
    }
  }

  const http = createServer({ requestTimeout: 30_000 }, (req, res) => {
    handle(req, res).catch(() => error(res, 500, 'Erreur interne du serveur MCP.'))
  })
  const sweep = setInterval(() => {
    for (const session of sessions.values()) {
      if (Date.now() - session.lastUse >= IDLE_MS) void session.transport.close()
    }
  }, 60_000).unref()
  http.once('close', () => clearInterval(sweep))
  function shutdown() {
    stopping = true
    clearInterval(sweep)
    http.close()
    for (const session of sessions.values()) void session.transport.close()
  }
  return { http, shutdown }
}
