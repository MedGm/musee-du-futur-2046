import { describe, it, expect, beforeEach } from 'vitest'
import { spin, JACKPOT_P, getTokens, earnToken, spendToken, resetTokens, sectorFor, wheelAngle, addTokens, spendTokens } from './roulette.js'

// localStorage minimal pour l'environnement node
globalThis.localStorage = (() => {
  let s = {}
  return { getItem: (k) => (k in s ? s[k] : null), setItem: (k, v) => { s[k] = String(v) }, removeItem: (k) => { delete s[k] }, clear: () => { s = {} } }
})()

describe('roulette', () => {
  it('refuse un catalogue vide sans tirer de jackpot', () => {
    expect(() => spin([], () => 0)).toThrow('Aucune œuvre')
  })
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


describe('wheel landing', () => {
  it('jackpot lands on star sector (index 5)', () => {
    expect(sectorFor({ kind: 'jackpot' })).toBe(5)
  })
  it('exhibit lands on its decade', () => {
    expect(sectorFor({ kind: 'exhibit' }, 2007)).toBe(0)
    expect(sectorFor({ kind: 'exhibit' }, 2015)).toBe(1)
    expect(sectorFor({ kind: 'exhibit' }, 2023)).toBe(2)
    expect(sectorFor({ kind: 'exhibit' }, 2036)).toBe(3)
    expect(sectorFor({ kind: 'exhibit' }, 2046)).toBe(4)
  })
  it('final angle puts sector center under the top pointer, after full turns, always increasing', () => {
    for (const k of [0, 1, 2, 3, 4, 5]) {
      const a = wheelAngle(0, k)
      expect(((a % 360) + k * 60 + 30) % 360).toBe(0)
      expect(a).toBeGreaterThanOrEqual(4 * 360)
    }
    const a1 = wheelAngle(0, 2)
    expect(wheelAngle(a1, 2)).toBeGreaterThan(a1 + 4 * 360 - 1)
  })
})

describe('addTokens', () => {
  beforeEach(() => { localStorage.clear(); resetTokens() })
  it('adds n tokens, ignores n <= 0', () => {
    addTokens(3)
    expect(getTokens().count).toBe(3)
    addTokens(0); addTokens(-2)
    expect(getTokens().count).toBe(3)
  })
  it('keeps earnedFrom', () => {
    earnToken('a'); addTokens(2)
    expect(getTokens()).toEqual({ count: 3, earnedFrom: ['a'] })
  })
  it('spendTokens refuses more than balance and spends nothing', () => {
    addTokens(2)
    expect(spendTokens(3)).toBe(false)
    expect(getTokens().count).toBe(2)
    expect(spendTokens(2)).toBe(true)
    expect(getTokens().count).toBe(0)
  })
})
