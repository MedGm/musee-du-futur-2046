import { privacyStorage } from './privacyStorage.js'
// Roulette du temps (défi « All in sur l'expérience utilisateur »). Aucun argent réel : des jetons gagnés en visitant.
// Stockage : localStorage['musee.tokens'] = { count, earnedFrom: [ids] } — déclaré dans la page Traceurs.

export const JACKPOT_P = 1 / 12
const KEY = 'musee.tokens'
const UNLOCK_KEY = 'musee.secret'

export function spin(exhibitIds, rng = Math.random) {
  if (!exhibitIds.length) throw new Error('Aucune œuvre disponible pour la roulette.')
  const x = rng()
  if (x < JACKPOT_P) return { kind: 'jackpot' }
  const t = (x - JACKPOT_P) / (1 - JACKPOT_P)
  const i = Math.min(exhibitIds.length - 1, Math.floor(t * exhibitIds.length))
  return { kind: 'exhibit', id: exhibitIds[i] }
}

export function getTokens() {
  try {
    const v = JSON.parse(privacyStorage.getItem(KEY) || 'null')
    if (v && Number.isInteger(v.count) && Array.isArray(v.earnedFrom)) return v
  } catch { /* stockage corrompu : on repart de zéro */ }
  return { count: 0, earnedFrom: [] }
}

function save(v) {
  privacyStorage.setItem(KEY, JSON.stringify(v))
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('musee:tokens', { detail: v }))
}

export function earnToken(exhibitId) {
  const t = getTokens()
  if (t.earnedFrom.includes(exhibitId)) return false
  save({ count: t.count + 1, earnedFrom: [...t.earnedFrom, exhibitId] })
  return true
}

/** Gains du casino (Vrai ou Bluff, Main du Futur, Konami). */
export function addTokens(n) {
  if (!Number.isInteger(n) || n <= 0) return
  const t = getTokens()
  save({ ...t, count: t.count + n })
}

/** Dépense n jetons d'un coup (mise). Renvoie false sans rien dépenser si le solde est insuffisant. */
export function spendTokens(n) {
  const t = getTokens()
  if (!Number.isInteger(n) || n <= 0 || t.count < n) return false
  save({ ...t, count: t.count - n })
  return true
}

export function spendToken() {
  const t = getTokens()
  if (t.count <= 0) return false
  save({ ...t, count: t.count - 1 })
  return true
}

export function resetTokens() {
  privacyStorage.removeItem(KEY)
}

export const isSecretUnlocked = () => privacyStorage.getItem(UNLOCK_KEY) === '1'
export const unlockSecret = () => privacyStorage.setItem(UNLOCK_KEY, '1')

// ---- Roue : 6 cases de 60° (2006, 2016, 2026, 2036, 2046, ★), case k centrée à k*60+30°. ----
export const WHEEL_LABELS = ['2006', '2016', '2026', '2036', '2046', '★']
const FULL_TURNS = 4

/** Case sur laquelle la roue doit s'arrêter : ★ pour le jackpot, sinon la décennie de l'invention tirée. */
export function sectorFor(result, year) {
  if (result.kind === 'jackpot') return 5
  return Math.min(4, Math.max(0, Math.round((year - 2006) / 10)))
}

/** Angle final (toujours croissant) qui amène le centre de la case k sous la bille, en haut. */
export function wheelAngle(current, k) {
  const target = (360 - (k * 60 + 30)) % 360
  const base = current + FULL_TURNS * 360
  return base + ((target - (base % 360)) + 360) % 360
}
