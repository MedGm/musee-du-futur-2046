import { describe, it, expect, beforeEach } from 'vitest'
import { konamiStep, claimKonami, KONAMI } from './konami.js'

globalThis.localStorage = (() => {
  let s = {}
  return { getItem: (k) => (k in s ? s[k] : null), setItem: (k, v) => { s[k] = String(v) }, removeItem: (k) => { delete s[k] }, clear: () => { s = {} } }
})()

describe('konami', () => {
  it('full sequence completes', () => {
    let st = 0, done = false
    for (const k of KONAMI) ({ state: st, done } = konamiStep(st, k))
    expect(done).toBe(true)
  })
  it('wrong key resets, but ArrowUp restarts at 1', () => {
    expect(konamiStep(3, 'x')).toEqual({ state: 0, done: false })
    expect(konamiStep(3, 'ArrowUp')).toEqual({ state: 1, done: false })
    expect(konamiStep(2, 'ArrowUp')).toEqual({ state: 2, done: false })
  })
  it('letters are case-insensitive', () => {
    expect(konamiStep(8, 'B')).toEqual({ state: 9, done: false })
  })
  it('claim once per day', () => {
    localStorage.clear()
    expect(claimKonami('2026-12-03')).toBe(true)
    expect(claimKonami('2026-12-03')).toBe(false)
    expect(claimKonami('2026-12-04')).toBe(true)
  })
})
