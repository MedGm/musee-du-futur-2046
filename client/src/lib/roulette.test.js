import { describe, it, expect, beforeEach } from 'vitest'
import { spin, JACKPOT_P, getTokens, earnToken, spendToken, resetTokens } from './roulette.js'

// localStorage minimal pour l'environnement node
globalThis.localStorage = (() => {
  let s = {}
  return { getItem: (k) => (k in s ? s[k] : null), setItem: (k, v) => { s[k] = String(v) }, removeItem: (k) => { delete s[k] }, clear: () => { s = {} } }
})()

describe('roulette', () => {
  beforeEach(() => { localStorage.clear(); resetTokens() })
  it('jackpot when rng below JACKPOT_P', () => {
    expect(spin(['a', 'b'], () => 0)).toEqual({ kind: 'jackpot' })
    expect(spin(['a', 'b'], () => JACKPOT_P - 0.001)).toEqual({ kind: 'jackpot' })
  })
  it('exhibit otherwise, within list', () => {
    const r = spin(['a', 'b'], () => 0.5)
    expect(r.kind).toBe('exhibit')
    expect(['a', 'b']).toContain(r.id)
    expect(spin(['a', 'b'], () => 0.9999).id).toBe('b')
  })
  it('one token per distinct exhibit', () => {
    earnToken('a'); earnToken('a')
    expect(getTokens().count).toBe(1)
    earnToken('b')
    expect(getTokens().count).toBe(2)
  })
  it('spend tokens', () => {
    earnToken('a')
    expect(spendToken()).toBe(true)
    expect(spendToken()).toBe(false)
    expect(getTokens().count).toBe(0)
  })
  it('survives corrupted storage', () => {
    localStorage.setItem('musee.tokens', '{oops')
    expect(getTokens().count).toBe(0)
  })
})

