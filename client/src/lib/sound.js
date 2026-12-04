import { privacyStorage } from './privacyStorage.js'
// Sons de casino synthétisés (Web Audio, aucun fichier ni service externe). Coupés par défaut.
// Préférence : localStorage['musee.sound'] = '1' (déclaré dans la page Traceurs).
const KEY = 'musee.sound'
let ctx = null

export const isSoundOn = () => privacyStorage.getItem(KEY) === '1'
export function setSound(on) {
  if (on) privacyStorage.setItem(KEY, '1')
  else privacyStorage.removeItem(KEY)
}

function tone(freq, start, dur, type = 'triangle', gain = .08) {
  ctx ||= new (window.AudioContext || window.webkitAudioContext)()
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  o.type = type
  o.frequency.value = freq
  g.gain.setValueAtTime(gain, ctx.currentTime + start)
  g.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime + start + dur)
  o.connect(g).connect(ctx.destination)
  o.start(ctx.currentTime + start)
  o.stop(ctx.currentTime + start + dur)
}

const SOUNDS = {
  chip: () => { tone(1800, 0, .05, 'square', .04); tone(2400, .04, .05, 'square', .03) },
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .09, .25)),
  lose: () => { tone(330, 0, .2, 'sawtooth', .05); tone(247, .18, .35, 'sawtooth', .05) },
  jackpot: () => [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, i * .07, .3, 'square', .05)),
  card: () => tone(900, 0, .06, 'triangle', .05),
}

export function play(name) {
  if (!isSoundOn() || !SOUNDS[name]) return
  try { SOUNDS[name]() } catch { /* audio indisponible : silence */ }
}
