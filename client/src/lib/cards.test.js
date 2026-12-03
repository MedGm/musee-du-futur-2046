import { describe, it, expect } from 'vitest'
import { toCard, evaluateHand, RANK_LABELS } from './cards.js'

const ex = (id, room, year, real = true, secret = false) => ({ id, title: id, room, year, real, secret })
const c = (room, year) => toCard(ex(`${room}-${year}-${Math.random()}`, room, year))

describe('toCard', () => {
  it('suit = room, rank = decade index 0..4', () => {
    expect(toCard(ex('a', 'espace', 2007))).toMatchObject({ suit: 'espace', rank: 0 })
    expect(toCard(ex('a', 'espace', 2015)).rank).toBe(1)
    expect(toCard(ex('a', 'espace', 2041)).rank).toBe(4)
    expect(toCard(ex('a', 'espace', 2046)).rank).toBe(4)
    expect(RANK_LABELS).toEqual(['2000s', '2010s', '2020s', '2030s', '2040s'])
  })
  it('rarity', () => {
    expect(toCard(ex('a', 'sante', 2012, true)).rarity).toBe('commune')
    expect(toCard(ex('a', 'sante', 2031, false)).rarity).toBe('rare')
    expect(toCard(ex('a', 'secrete', 2046, false, true)).rarity).toBe('légendaire')
  })
})

describe('evaluateHand', () => {
  it('Quinte temporelle (5 distinct decades) beats everything', () => {
    expect(evaluateHand([c('sante', 2007), c('sante', 2012), c('sante', 2023), c('sante', 2031), c('sante', 2041)])).toEqual({ name: 'Quinte temporelle', payout: 8 })
  })
  it('Couleur (5 same room)', () => {
    expect(evaluateHand([c('espace', 2015), c('espace', 2015), c('espace', 2021), c('espace', 2041), c('espace', 2045)]).name).toBe('Couleur')
  })
  it('Carré', () => {
    expect(evaluateHand([c('espace', 2015), c('espace', 2015), c('espace', 2021), c('espace', 2041), c('sante', 2012)])).toEqual({ name: 'Carré', payout: 5 })
  })
  it('Full', () => {
    expect(evaluateHand([c('espace', 2015), c('espace', 2015), c('espace', 2021), c('sante', 2012), c('sante', 2013)]).name).toBe('Full')
  })
  it('Brelan', () => {
    expect(evaluateHand([c('espace', 2015), c('espace', 2015), c('espace', 2021), c('sante', 2012), c('climat', 2015)]).name).toBe('Brelan')
  })
  it('Double paire', () => {
    expect(evaluateHand([c('espace', 2015), c('espace', 2015), c('sante', 2012), c('sante', 2013), c('climat', 2015)]).name).toBe('Double paire')
  })
  it('Paire', () => {
    expect(evaluateHand([c('espace', 2015), c('espace', 2015), c('sante', 2012), c('numerique', 2007), c('climat', 2015)])).toEqual({ name: 'Paire', payout: 1 })
  })
  it('Carte haute', () => {
    expect(evaluateHand([c('espace', 2015), c('societe', 2015), c('sante', 2012), c('numerique', 2007), c('climat', 2015)])).toEqual({ name: 'Carte haute', payout: 0 })
  })
  it('requires exactly 5 cards', () => {
    expect(() => evaluateHand([c('espace', 2015)])).toThrow()
  })
})
