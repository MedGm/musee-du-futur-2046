import { once } from 'node:events'
import { request } from 'node:http'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js'
import { expect, it, vi } from 'vitest'
import { createMuseumHttp } from './http.js'

it('expose les sept outils et sépare deux clients HTTP', async () => {
  const token = 'test-only'.repeat(4)
  const { http, shutdown } = createMuseumHttp({ token })
  http.listen(0, '127.0.0.1')
  await once(http, 'listening')
  const address = http.address()
  if (!address || typeof address === 'string') throw new Error('Port indisponible')
  const url = new URL('http://127.0.0.1:' + address.port + '/mcp')
  const clients = [1, 2].map(id => ({
    client: new Client({ name: 'test-' + id, version: '1' }),
    transport: new StreamableHTTPClientTransport(url, {
      requestInit: { headers: { Authorization: 'Bearer ' + token } },
    }),
  }))
  const actualFetch = globalThis.fetch
  // Only the museum API is simulated. The MCP client connects over real HTTP.
  const api = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
    const url = String(input)
    if (url.endsWith('/api/exhibits.php')) {
      return Response.json({ exhibits: [{ id: 'test', title: 'Test', year: 2020, room: 'espace', real: true, secret: false }] })
    }
    if (url.endsWith('/api/bluff.php')) {
      return Response.json({ targeted: true, deal: 'test', exhibit: { title: 'Test', room: 'espace' }, claim: 'real', line: 'À vous de jouer.' })
    }
    return actualFetch(input, init)
  })
  try {
    expect((await fetch(new URL('/healthz', url))).status).toBe(200)
    expect((await fetch(url)).status).toBe(401)
    await Promise.all(clients.map(({ client, transport }) => client.connect(transport)))
    const [first, second] = clients
    expect(first.transport.sessionId).toBeTruthy()
    expect(first.transport.sessionId).not.toEqual(second.transport.sessionId)
    const { tools } = await first.client.listTools()
    expect(tools.map(tool => tool.name).sort()).toEqual([
      'answer_quiz', 'generate_newspaper', 'get_room', 'leave_memory', 'plan_visit', 'search_exhibits', 'start_quiz',
    ])
    const preview = await first.client.callTool({ name: 'leave_memory', arguments: { message: 'Souvenir de test' } })
    expect(preview.content).toEqual([expect.objectContaining({ text: expect.stringContaining('Aperçu') })])
    const quiz = await first.client.callTool({ name: 'start_quiz', arguments: { exhibit_ids: ['test'] } })
    const foreign = await second.client.callTool({ name: 'answer_quiz', arguments: {
      quiz_id: quiz.structuredContent?.quiz_id, round: 1, guess: 'believe',
    } })
    expect(foreign.isError).toBe(true)
    expect(foreign.content).toEqual([expect.objectContaining({ text: expect.stringContaining('Partie inconnue') })])
    const expiredId = first.transport.sessionId!
    await first.transport.terminateSession()
    expect((await fetch(url, { headers: { Authorization: 'Bearer ' + token, 'mcp-session-id': expiredId } })).status).toBe(404)
    expect((await second.client.listResources()).resources).toHaveLength(2)
    await second.transport.terminateSession()
  } finally {
    api.mockRestore()
    await Promise.allSettled(clients.map(({ client }) => client.close()))
    shutdown()
  }
})

it('refuse les requêtes sans origine fiable, sans jeton et trop volumineuses', async () => {
  const token = 'secret-for-tests'.repeat(3)
  const { http, shutdown } = createMuseumHttp({ token })
  http.listen(0, '127.0.0.1')
  await once(http, 'listening')
  const address = http.address()
  if (!address || typeof address === 'string') throw new Error('Port indisponible')
  const url = new URL('http://127.0.0.1:' + address.port + '/mcp')
  const headers = { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' }
  try {
    expect((await fetch(url, { headers: { Authorization: 'Bearer incorrect' } })).status).toBe(401)
    expect((await fetch(url, { headers: { ...headers, Origin: 'https://other.example' } })).status).toBe(403)
    expect((await fetch(url, { method: 'PUT', headers })).status).toBe(405)
    expect((await fetch(url, { method: 'POST', headers, body: '{' })).status).toBe(400)
    expect((await fetch(url, { method: 'POST', headers, body: '{}' })).status).toBe(400)
    expect((await fetch(url, { method: 'POST', headers: { Authorization: headers.Authorization }, body: '{}' })).status).toBe(415)
    expect((await fetch(url, { method: 'POST', headers, body: 'x'.repeat(129 * 1024) })).status).toBe(413)
    const raw = (extra: Record<string, string>, large = false) => new Promise<number | undefined>((resolve, reject) => {
      const req = request(url, { method: 'POST', headers: { ...headers, ...extra } }, res => {
        res.resume()
        res.once('end', () => resolve(res.statusCode))
      })
      req.on('error', reject)
      if (large) req.write('x'.repeat(129 * 1024))
      req.end()
    })
    expect(await raw({ Host: 'attacker.example' })).toBe(403)
    expect(await raw({ 'Transfer-Encoding': 'chunked' }, true)).toBe(413)
  } finally {
    shutdown()
  }
})

it('exige une configuration HTTPS et un jeton pour une origine publique', () => {
  expect(() => createMuseumHttp({ publicOrigin: 'https://musee.example' })).toThrow()
  expect(() => createMuseumHttp({ publicOrigin: 'http://musee.example', token: 'x'.repeat(32) })).toThrow()
})
