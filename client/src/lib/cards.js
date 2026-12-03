// Main du Futur : chaque fiche visitée devient une carte à collectionner.
// Couleur = salle, rang = décennie, rareté = réel / souvenir du futur / salle VIP.
// Les combinaisons du poker sont détournées : la « quinte » traverse les décennies.

export const RANK_LABELS = ['2000s', '2010s', '2020s', '2030s', '2040s']
export const SUIT_SYMBOLS = { sante: '♥', climat: '♣', espace: '★', numerique: '◆', societe: '♠', secrete: '✦' }

export const HANDS = [
  { name: 'Quinte temporelle', payout: 8, desc: 'cinq décennies différentes, de 2000 à 2040' },
  { name: 'Couleur', payout: 6, desc: 'cinq cartes de la même salle' },
  { name: 'Carré', payout: 5, desc: 'quatre cartes de la même salle' },
  { name: 'Full', payout: 4, desc: 'trois cartes d’une salle et deux d’une autre' },
  { name: 'Brelan', payout: 3, desc: 'trois cartes de la même salle' },
  { name: 'Double paire', payout: 2, desc: 'deux paires de salles' },
  { name: 'Paire', payout: 1, desc: 'deux cartes de la même salle' },
  { name: 'Carte haute', payout: 0, desc: 'aucune combinaison' },
]

export function toCard(exhibit) {
  return {
    id: exhibit.id,
    title: exhibit.title,
    year: exhibit.year,
    suit: exhibit.room,
    rank: Math.min(4, Math.max(0, Math.floor((exhibit.year - 2000) / 10))),
    rarity: exhibit.secret ? 'légendaire' : exhibit.real ? 'commune' : 'rare',
  }
}

const result = (name) => {
  const h = HANDS.find((x) => x.name === name)
  return { name: h.name, payout: h.payout }
}

export function evaluateHand(cards) {
  if (!Array.isArray(cards) || cards.length !== 5) throw new Error('Une main compte exactement 5 cartes.')
  if (new Set(cards.map((c) => c.rank)).size === 5) return result('Quinte temporelle')
  const counts = Object.values(cards.reduce((m, c) => ({ ...m, [c.suit]: (m[c.suit] || 0) + 1 }), {})).sort((a, b) => b - a)
  if (counts[0] === 5) return result('Couleur')
  if (counts[0] === 4) return result('Carré')
  if (counts[0] === 3 && counts[1] === 2) return result('Full')
  if (counts[0] === 3) return result('Brelan')
  if (counts[0] === 2 && counts[1] === 2) return result('Double paire')
  if (counts[0] === 2) return result('Paire')
  return result('Carte haute')
}
