import { privacyStorage } from './privacyStorage.js'
// Code Konami (↑ ↑ ↓ ↓ ← → ← → B A) : jackpot caché, une fois par jour.
// localStorage['musee.konami'] = date du dernier jackpot (déclaré dans la page Traceurs).
export const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']
const KEY = 'musee.konami'

export function konamiStep(state, key) {
  const k = key.length === 1 ? key.toLowerCase() : key
  if (k === KONAMI[state]) {
    const next = state + 1
    return next === KONAMI.length ? { state: 0, done: true } : { state: next, done: false }
  }
  // ↑↑ déjà tapés puis ↑ encore : on reste sur « ↑↑ »
  if (k === 'ArrowUp') return { state: state === 2 ? 2 : 1, done: false }
  return { state: 0, done: false }
}

export function claimKonami(today) {
  if (privacyStorage.getItem(KEY) === today) return false
  privacyStorage.setItem(KEY, today)
  return true
}
