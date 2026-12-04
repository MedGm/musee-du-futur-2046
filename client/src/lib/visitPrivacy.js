import { useSyncExternalStore } from 'react'

const FLAG = 'musee.ghost'
const listeners = new Set()
export const subscribeVisit = (notify) => {
  listeners.add(notify)
  return () => listeners.delete(notify)
}
function loadFlag() {
  try { return globalThis.sessionStorage.getItem(FLAG) === '1' } catch { return false }
}

// The journal contains fixed labels only. Never accept a request body or URL here.
const events = {
  visit: 'Fiche consultée',
  audience: 'Audience · envoi au musée réussi',
  failed: 'Audience · échec de l’envoi',
  skipped: 'Audience · envoi suspendu',
  local: 'Chrono · réponse locale',
  ai: 'Réponse de l’IA via le musée',
  fallback: 'Réponse de secours du musée',
  question: 'Question envoyée au musée',
  game: 'Casino · requête au musée',
  offlineGame: 'Casino · jeu local',
  book: 'Livre d’or · publication envoyée',
  decision: 'Décision envoyée au journal public',
  share: 'Partage ouvert',
  copied: 'Lien public copié',
  qr: 'QR code créé localement',
  saved: 'Écriture sur cet appareil',
  temporary: 'Mise à jour en mémoire',
  removed: 'Effacement local',
  ghostOn: 'Mode Fantôme activé',
  ghostOff: 'Mode Fantôme quitté',
}
let state = { ghost: loadFlag(), journal: [], counts: {}, sessionAvailable: true }
const snapshot = () => state
export const isGhost = () => state.ghost
export const useGhost = () => useSyncExternalStore(subscribeVisit, isGhost)
export const useVisit = () => useSyncExternalStore(subscribeVisit, snapshot)

function publish(next) {
  state = next
  listeners.forEach((notify) => notify())
}
export function note(type) {
  const entry = { at: Date.now(), label: events[type] }
  publish({
    ...state,
    counts: { ...state.counts, [type]: (state.counts[type] || 0) + 1 },
    journal: [entry, ...state.journal.slice(0, 79)],
  })
}
export function clearVisit() {
  publish({ ...state, journal: [], counts: {} })
}
export function changeMode(ghost) {
  let sessionAvailable = true
  try {
    if (ghost) globalThis.sessionStorage.setItem(FLAG, '1')
    else globalThis.sessionStorage.removeItem(FLAG)
  } catch { sessionAvailable = false }
  state = { ...state, ghost, sessionAvailable }
  note(ghost ? 'ghostOn' : 'ghostOff')
}

export function receipt(counts) {
  return [
    ['Fiches consultées', counts.visit || 0],
    ['Envois d’audience réussis', counts.audience || 0],
    ['Envois d’audience suspendus', counts.skipped || 0],
    ['Questions envoyées au musée', counts.question || 0],
    ['Réponses locales de Chrono', counts.local || 0],
    ['Réponses IA confirmées, jeux compris', counts.ai || 0],
    ['Partages ouverts', counts.share || 0],
  ]
}
