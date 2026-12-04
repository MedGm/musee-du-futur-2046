import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js'
import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'

const client = new Client({ name: 'musee-demo', version: '1.0.0' })
const http = process.argv.includes('--http')
const endpoint = new URL((http && process.env.MCP_URL) || 'http://127.0.0.1:3001/mcp')
if (endpoint.protocol !== 'https:' && !['localhost', '127.0.0.1'].includes(endpoint.hostname)) {
  throw new Error('Utilisez HTTPS pour joindre un serveur MCP distant.')
}
const token = process.env.MCP_HTTP_TOKEN
const transport = http ? new StreamableHTTPClientTransport(endpoint, {
  requestInit: token ? { headers: { Authorization: 'Bearer ' + token } } : undefined,
}) : new StdioClientTransport({
  command: process.execPath,
  args: [fileURLToPath(new URL('../dist/index.js', import.meta.url))],
  env: process.env.MUSEE_API ? { MUSEE_API: process.env.MUSEE_API } : undefined,
  stderr: 'inherit',
})

async function call(name, args, structured = false) {
  const result = await client.callTool({ name, arguments: args })
  const text = result.content.filter((item) => item.type === 'text').map((item) => item.text).join('\n')
  assert.ok(!result.isError && text, `${name} — ${text || 'réponse vide'}`)
  return structured ? result.structuredContent : text
}

async function demo() {
  await client.connect(transport)
  const { tools } = await client.listTools()
  assert.deepEqual(tools.map((tool) => tool.name).sort(), [
    'answer_quiz', 'generate_newspaper', 'get_room', 'leave_memory', 'plan_visit', 'search_exhibits', 'start_quiz',
  ])
  console.log('Sept outils MCP disponibles.')

  const search = await call('search_exhibits', { query: 'CRISPR' })
  assert.match(search, /#\/fiche\/crispr-2012\b/)
  console.log('Recherche de CRISPR réussie.')

  const room = await call('get_room', { room: 'espace' })
  const roomIds = new Set([...room.matchAll(/#\/fiche\/([^\s]+)/g)].map((match) => decodeURIComponent(match[1])))
  assert.match(room, /^# Salle .*espace/im)
  assert.ok(roomIds.size >= 3, 'La salle Espace doit proposer au moins trois fiches.')
  console.log('Consultation de la salle Espace réussie.')

  const plan = await call('plan_visit', { minutes: 9, interests: ['espace'] })
  const steps = [...plan.matchAll(/^\d+\. (\d{4}) · .* — (https?:\/\/[^\s]+#\/fiche\/([^\s]+))$/gm)]
  assert.equal(steps.length, 3, 'Le parcours de neuf minutes doit contenir trois fiches.')
  const years = steps.map((step) => Number(step[1]))
  assert.deepEqual(years, years.toSorted((a, b) => a - b))
  const ids = steps.map((step) => decodeURIComponent(step[3]))
  assert.equal(new Set(ids).size, ids.length)
  assert.ok(ids.every((id) => roomIds.has(id)), 'Chaque étape doit appartenir à la salle Espace.')

  const start = plan.match(/^\[Démarrer ma visite\]\((https?:\/\/[^\s]+)\)$/m)?.[1]
  assert.ok(start, 'Le lien « Démarrer ma visite » est introuvable.')
  const [first, query] = start.split('?')
  assert.equal(first, steps[0][2], 'Le lien doit ouvrir la première fiche.')
  assert.deepEqual(new URLSearchParams(query).get('parcours')?.split(','), ids)
  console.log(`Parcours de neuf minutes vérifié.\n${start}`)

  let quiz = await call('start_quiz', { exhibit_ids: ids }, true)
  assert.equal(quiz.total, 3)
  for (let round = 1; round <= ids.length; round++) {
    assert.equal(quiz.round, round)
    assert.equal(quiz.question.year, undefined)
    assert.equal(quiz.question.id, undefined)
    const answer = { quiz_id: quiz.quiz_id, round, guess: 'believe' }
    quiz = await call('answer_quiz', answer, true)
    assert.equal(quiz.feedback.round, round)
    assert.ok(quiz.feedback.explanation)
    if (round === 1) assert.deepEqual(await call('answer_quiz', answer, true), quiz)
  }
  assert.equal(quiz.finished, true)
  console.log(`Quiz terminé · Score ${quiz.score}/${quiz.total}`)

  const edition = await call('generate_newspaper', { exhibit_ids: ids }, true)
  assert.ok(edition.headline && edition.body)
  assert.deepEqual(edition.exhibits.map((exhibit) => exhibit.id), ids)
  console.log(`Le Chronos · ${edition.headline}`)

  for (const uri of ['ui://musee/quiz.html', 'ui://musee/newspaper.html']) {
    const resource = await client.readResource({ uri })
    assert.match(resource.contents[0].text, /<script>/)
  }

  const preview = await call('leave_memory', { message: 'Depuis la Lune, salut au Musée du Futur !' })
  assert.match(preview, /^Aperçu \(rien n'est publié\)/)
  console.log('Aperçu du livre d’or vérifié.')
}

try {
  await demo()
} catch (error) {
  console.error(`Échec de la démonstration — ${error.message}`)
  process.exitCode = 1
} finally {
  try {
    if (http && transport.sessionId) await transport.terminateSession()
  } finally {
    await client.close()
  }
}
