import { describe, it, expect } from 'vitest'
import { settleHand } from './casinoHands.js'
import { privacyStorage } from './privacyStorage.js'
import { toggleGhost } from './privacyStorage.js'
import { getTokens } from './roulette.js'
const cards = ['a','b','c','d','e'].map((id, rank) => ({ id, rank, suit: 'sante' }))
describe('paiement unique par main et par visite', () => {
  it('paie une fois, même si les cartes changent d’ordre', () => {
    privacyStorage.setItem('musee.tokens', JSON.stringify({ count: 10, earnedFrom: [] }))
    expect(settleHand(cards)).toMatchObject({ payout: 8, stake: 1, balance: 17 })
    expect(settleHand([...cards].reverse()).repeated).toBe(true)
    expect(getTokens().count).toBe(17)
  })
  it('refuse une main invalide ou une mise sans provision', () => {
    const hand = cards.map(c => ({ ...c, id: c.id + '2' }))
    privacyStorage.setItem('musee.tokens', JSON.stringify({ count: 0, earnedFrom: [] }))
    expect(settleHand(hand)).toBeNull()
    expect(settleHand([cards[0], ...cards.slice(0,4)])).toBeNull()
    expect(getTokens().count).toBe(0)
  })
  it('isole le mode Fantôme et efface ses mains à chaque sortie', () => {
    privacyStorage.setItem('musee.tokens', JSON.stringify({ count: 10, earnedFrom: [] }))
    toggleGhost()
    expect(settleHand(cards).repeated).toBeUndefined()
    expect(settleHand(cards).repeated).toBe(true)
    toggleGhost()
    expect(getTokens().count).toBe(10)
    expect(settleHand(cards).repeated).toBe(true)
    toggleGhost()
    expect(settleHand(cards).repeated).toBeUndefined()
    toggleGhost()
  })
})
