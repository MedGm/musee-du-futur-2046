// Le seul personnage du musée : Agent Banane, l'AGI devenue conservateur. Personnage fictif, portrait généré par IA.
export const AI_PORTRAIT_NOTICE = 'Portrait généré par IA — personnage fictif'

const portrait = (id) => `img/characters/${id}.webp`

export const CHARACTERS = {
  banane: {
    id: 'banane',
    name: 'Agent Banane',
    role: 'L’AGI, conservateur du musée et croupier',
    caption: 'AGENT BANANE · AGI',
    photo: 'bw',
    img: portrait('banane'),
    alt: 'Portrait en noir et blanc d’Agent Banane, une banane en costume-cravate au sourire poli (généré par IA, personnage fictif)',
  },
}

/** Les personnages témoins d'une fiche (ids inconnus ignorés). */
export function witnessesOf(exhibit) {
  return (exhibit?.witnesses ?? []).map((id) => CHARACTERS[id]).filter(Boolean)
}
