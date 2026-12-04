import { privacyStorage } from './privacyStorage.js'
// Machine temporelle : le design du musée suit l'année choisie.
// 2006 = Antiquité du Web (bronze, parchemin, police gravée) … 2046 = Âge d'or (ciel, or, formes rondes).
// Les couleurs s'interpolent année par année ; polices et matières changent à mi-chemin entre deux époques.
// Année mémorisée dans localStorage['musee.era'] (déclaré dans la page Traceurs).

export const ERA_KEY = 'musee.era'
export const ERA_MIN = 2006
export const ERA_MAX = 2046
export const ERA_DEFAULT = 2026

export const ERAS = [
  { year: 2006, name: 'Antiquité du Web', paper: '#d9c8a1', paper2: '#efe3c3', ink: '#2a1d10', ink2: '#523b22', accent: '#7f3410', link: '#1d4870', edge: '#a3865a', button: '#c08f45',
    radius: 2, title: "'IM Fell English', Georgia, serif", type: "'Special Elite', 'Courier New', monospace" },
  { year: 2016, name: 'Époque classique', paper: '#ebe6dd', paper2: '#f8f5f0', ink: '#211f1c', ink2: '#524d46', accent: '#8c2f39', link: '#24548a', edge: '#cdc4b5', button: '#d4ad3a',
    radius: 3, title: "'Cinzel', Georgia, serif", type: "'Special Elite', 'Courier New', monospace" },
  { year: 2026, name: 'Aujourd’hui', paper: '#f3ecdc', paper2: '#fffaf0', ink: '#1d1a16', ink2: '#5a5246', accent: '#b3261e', link: '#2b50ff', edge: '#c9bda4', button: '#ffd400',
    radius: 4, title: "'Fraunces', Georgia, serif", type: "'Special Elite', 'Courier New', monospace" },
  { year: 2036, name: 'Âge du verre', paper: '#e6eff3', paper2: '#ffffff', ink: '#13202a', ink2: '#3f4f5b', accent: '#0b6680', link: '#3434c8', edge: '#b5cbd5', button: '#8ee6ff',
    radius: 12, title: "'Space Grotesk', system-ui, sans-serif", type: "'Space Mono', 'Courier New', monospace" },
  { year: 2046, name: 'Âge d’or', paper: '#e3eefa', paper2: '#fffdf5', ink: '#0f1726', ink2: '#3a4659', accent: '#8a5a00', link: '#1d46c8', edge: '#dcbf6e', button: '#f3c234',
    radius: 18, title: "'Unbounded', system-ui, sans-serif", type: "'Space Mono', 'Courier New', monospace" },
]

const COLOR_KEYS = ['paper', 'paper2', 'ink', 'ink2', 'accent', 'link', 'edge', 'button']

export function clampYear(y) {
  const n = Number.parseInt(y, 10)
  if (Number.isNaN(n)) return ERA_DEFAULT
  return Math.min(ERA_MAX, Math.max(ERA_MIN, n))
}

const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16))
export function lerpColor(a, b, t) {
  const [x, y] = [hex(a), hex(b)]
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('')
}

/** L'époque la plus proche d'une année (nom, polices, matières). */
export function eraOf(year) {
  const y = clampYear(year)
  return ERAS.reduce((best, e) => (Math.abs(e.year - y) < Math.abs(best.year - y) ? e : best))
}

/** Jetons de design d'une année : couleurs interpolées entre les deux époques voisines, polices de l'époque la plus proche. */
export function eraTokens(year) {
  const y = clampYear(year)
  const i = Math.min(ERAS.length - 2, Math.floor((y - ERA_MIN) / 10))
  const [a, b] = [ERAS[i], ERAS[i + 1]]
  const t = (y - a.year) / (b.year - a.year)
  const near = eraOf(y)
  const out = { year: y, era: near.year, name: near.name, title: near.title, type: near.type, radius: Math.round(a.radius + (b.radius - a.radius) * t) }
  for (const k of COLOR_KEYS) out[k] = lerpColor(a[k], b[k], t)
  return out
}

/* ---------- Navigateur : appliquer, mémoriser, prévenir les composants ---------- */

export function getEraYear() {
  try { return clampYear(privacyStorage.getItem(ERA_KEY) ?? ERA_DEFAULT) } catch { return ERA_DEFAULT }
}

export function applyEra(year) {
  const t = eraTokens(year)
  const s = document.documentElement.style
  s.setProperty('--paper', t.paper)
  s.setProperty('--paper-2', t.paper2)
  s.setProperty('--ink', t.ink)
  s.setProperty('--ink-2', t.ink2)
  s.setProperty('--stamp', t.accent)
  s.setProperty('--blue', t.link)
  s.setProperty('--paper-edge', t.edge)
  s.setProperty('--banana', t.button)
  s.setProperty('--radius', `${t.radius}px`)
  s.setProperty('--f-title', t.title)
  s.setProperty('--f-type', t.type)
  document.documentElement.dataset.year = String(t.year)
  document.documentElement.dataset.era = String(t.era)
  return t
}

export function setEraYear(year, remember = true) {
  const y = clampYear(year)
  if (remember) privacyStorage.setItem(ERA_KEY, String(y))
  const t = applyEra(y)
  window.dispatchEvent(new CustomEvent('musee:era', { detail: t }))
  return t
}
