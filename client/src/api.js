import { isGhost, note } from './lib/visitPrivacy.js'
import { privacyAnswer } from './lib/chronoPrivacy.js'
// Contrat front <-> API PHP. Chemins relatifs : marche en dev (proxy Vite) et sous /~team4/.
// Chaque fonction renvoie le JSON parsé ou lève Error(message en français).

const BASE = 'api/'

async function request(path, { method = 'GET', body } = {}) {
  if (isGhost() && ['hit.php', 'chrono.php', 'bluff.php', 'future.php', 'croupier.php'].includes(path)) {
    throw new Error('Cette opération est suspendue en mode Fantôme.')
  }
  if (method === 'POST') {
    const kind = { 'chrono.php': 'question', 'croupier.php': 'game', 'future.php': 'game', 'bluff.php': 'game',
      'guestbook.php': 'book', 'decisions.php': 'decision' }[path]
    if (kind) note(kind)
  }
  const res = await fetch(BASE + path, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  })
  if (res.status === 204) return null
  let data = null
  try {
    data = await res.json()
  } catch {
    throw new Error('Réponse invalide du serveur.')
  }
  if (!res.ok) throw new Error(data?.error || `Erreur ${res.status}`)
  if (data?.source === 'ai') note('ai')
  if (data?.source === 'fallback') note('fallback')
  return data
}

const qs = (params) => {
  const p = new URLSearchParams()
  for (const [k, v] of Object.entries(params || {})) if (v !== undefined && v !== null && v !== '') p.set(k, v)
  const s = p.toString()
  return s ? `?${s}` : ''
}

// Contenu — { rooms, exhibits } / { exhibit }
export const getExhibits = ({ q, room } = {}) => request('exhibits.php' + qs({ q, room }))
export const getExhibit = (id) => request('exhibits.php' + qs({ id }))

// Audience (Conforme by design) — 204 / { days, top, total } / { rows }
export async function sendHit(path) {
  if (isGhost()) return note('skipped')
  try {
    await request('hit.php', { method: 'POST', body: { path } })
    note('audience')
  } catch { note('failed') }
}
export const getStats = () => request('stats.php')
export const getRawHits = () => request('stats.php?raw=exhibits')

// Livre d'or — { entries } / 201 { entry }
export const getGuestbook = () => request('guestbook.php')
export const postMemory = ({ author, message }) =>
  request('guestbook.php', { method: 'POST', body: { author, message } })

// IA (appelée côté serveur uniquement) — { reply, source } / { line, source }
export async function askChrono({ room, question }) {
  const answer = privacyAnswer(question)
  if (answer || isGhost()) {
    note('local')
    return { reply: answer || 'Je suis en mode Fantôme. Demandez-moi comment fonctionne le musée, par exemple « Qui reçoit mes questions ? » ou « Comment effacer mes données ? ».', source: 'local' }
  }
  return request('chrono.php', { method: 'POST', body: { room, question } })
}
export const askCroupier = ({ exhibit_id, seen }) =>
  request('croupier.php', { method: 'POST', body: { exhibit_id, seen } })

// Data Detective — { decisions } / 201 { decision }
export const getDecisions = () => request('decisions.php')
export const postDecision = (d) => request('decisions.php', { method: 'POST', body: d })

// Casino Chronos — Vrai ou Bluff : { deal, exhibit, claim, line, source } / { bluffed, truth, win, explanation, exhibit, source }
export const bluffDeal = (streak) => request('bluff.php', { method: 'POST', body: { action: 'deal', streak } })
export const bluffResolve = (deal, guess) => request('bluff.php', { method: 'POST', body: { action: 'resolve', deal, guess } })

// Casino Chronos — Main du Futur : { headline, subhead, body, quote, source }
export const writeFuture = (exhibit_ids, combo) => request('future.php', { method: 'POST', body: { exhibit_ids, combo } })
