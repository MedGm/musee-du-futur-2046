import { isGhost, subscribeVisit } from './visitPrivacy.js'
import { evaluateHand } from './cards.js'
import { spendTokens, addTokens, getTokens } from './roulette.js'

const normal = new Map()
const privateHands = new Map()
let ghost = isGhost()
subscribeVisit(() => {
  if (ghost !== isGhost()) { privateHands.clear(); ghost = isGhost() }
})
const ledger = () => isGhost() ? privateHands : normal
export const handKey = cards => JSON.stringify(cards.map(c => c.id).sort())
export const previousHand = cards => ledger().get(handKey(cards))
export function settleHand(cards) {
  if (cards.length !== 5 || new Set(cards.map(c => c.id)).size !== 5) return null
  const previous = previousHand(cards)
  if (previous) return { ...previous, repeated: true }
  const hand = evaluateHand(cards)
  if (!spendTokens(1)) return null
  addTokens(hand.payout)
  const result = { hand, stake: 1, payout: hand.payout, balance: getTokens().count }
  ledger().set(handKey(cards), result)
  return result
}
