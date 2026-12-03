// Roulette du temps (défi « All in sur l'expérience utilisateur »). Aucun argent réel : des jetons gagnés en visitant.
// Stockage : localStorage['musee.tokens'] = { count, earnedFrom: [ids] } — déclaré dans la page Traceurs.

export const JACKPOT_P = 1 / 12
const KEY = 'musee.tokens'
const UNLOCK_KEY = 'musee.secret'

export function spin(exhibitIds, rng = Math.random) {
  const x = rng()
  if (x < JACKPOT_P || exhibitIds.length === 0) return { kind: 'jackpot' }
  const t = (x - JACKPOT_P) / (1 - JACKPOT_P)
  const i = Math.min(exhibitIds.length - 1, Math.floor(t * exhibitIds.length))
  return { kind: 'exhibit', id: exhibitIds[i] }
}

export function getTokens() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || 'null')
    if (v && Number.isInteger(v.count) && Array.isArray(v.earnedFrom)) return v
  } catch { /* stockage corrompu : on repart de zéro */ }
  return { count: 0, earnedFrom: [] }
}

function save(v) {
  localStorage.setItem(KEY, JSON.stringify(v))
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('musee:tokens', { detail: v }))
}

export function earnToken(exhibitId) {
  const t = getTokens()
  if (t.earnedFrom.includes(exhibitId)) return false
  save({ count: t.count + 1, earnedFrom: [...t.earnedFrom, exhibitId] })
  return true
}

export function spendToken() {
  const t = getTokens()
  if (t.count <= 0) return false
  save({ ...t, count: t.count - 1 })
  return true
}

export function resetTokens() {
  localStorage.removeItem(KEY)
}

export const isSecretUnlocked = () => localStorage.getItem(UNLOCK_KEY) === '1'
export const unlockSecret = () => localStorage.setItem(UNLOCK_KEY, '1')
