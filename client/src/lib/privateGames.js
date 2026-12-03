// La donne reste dans le composant de jeu pendant la manche.
export function localDeal(exhibits, streak, random = Math.random) {
  if (!exhibits.length) throw new Error('Aucune carte disponible.')
  const exhibit = exhibits[Math.floor(random() * exhibits.length)]
  const bluffed = random() < (streak >= 3 ? 0.5 : streak <= -3 ? 0.25 : 1 / 3)
  const claim = exhibit.real !== bluffed ? 'real' : 'future'
  return { exhibit, deal: { exhibit, bluffed }, claim, line: 'À vous de juger, sans consulter les archives !' }
}

export function resolveLocal({ exhibit, bluffed }, guess) {
  return {
    exhibit, bluffed, truth: exhibit.real ? 'real' : 'future',
    win: (guess === 'bluff') === bluffed, explanation: exhibit.summary,
  }
}

export function localNewspaper(cards, combo) {
  const sorted = [...cards].sort((a, b) => a.year - b.year)
  return {
    headline: sorted[0].title + ' ouvre la voie à 2046',
    subhead: 'Édition Fantôme · ' + combo,
    body: 'En ' + sorted[0].year + ', tout commence avec « ' + sorted[0].title +
      ' ». Nos archivistes retracent la suite de cette histoire fictive à travers quatre pièces du musée. ' +
      sorted.slice(1).map((card) => card.year + ' — ' + card.title).join(' · ') + '.',
    source: 'local',
  }
}
