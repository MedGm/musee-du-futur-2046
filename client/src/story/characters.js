// Le Dossier 2046 : le personnel du musée. Personnages fictifs, portraits générés par IA.
// photo : traitement d'archive. Uoilas et Agent Banane sont les deux seuls en noir et blanc pur (indice du twist).
export const AI_PORTRAIT_NOTICE = 'Portrait généré par IA — personnage fictif'

const portrait = (id) => `img/characters/${id}.webp`

export const CHARACTERS = {
  mokhismail: {
    id: 'mokhismail',
    name: 'Mokhismail Kchamri',
    role: 'Stagiaire du musée depuis 2029',
    caption: 'M. KCHAMRI · STAGIAIRE',
    photo: 'color',
    img: portrait('mokhismail'),
    alt: 'Portrait de Mokhismail Kchamri, jeune homme souriant aux cheveux bouclés et lunettes (généré par IA, personnage fictif)',
  },
  uoilas: {
    id: 'uoilas',
    name: 'Uoilas Eppiliph',
    role: 'Conservateur en chef, créateur de « l’AGI »',
    caption: 'U. EPPILIPH · CONSERVATEUR',
    photo: 'bw',
    img: portrait('uoilas'),
    alt: 'Portrait en noir et blanc d’Uoilas Eppiliph, jeune homme souriant aux cheveux bouclés (généré par IA, personnage fictif)',
  },
  caramel: {
    id: 'caramel',
    name: 'Caramel Kinnay',
    role: 'Détective des données, encadrant de stage',
    caption: 'C. KINNAY · ENQUÊTEUR',
    photo: 'sepia',
    img: portrait('caramel'),
    alt: 'Portrait sépia de Caramel Kinnay, homme barbu à lunettes au sourire en coin (généré par IA, personnage fictif)',
  },
  banane: {
    id: 'banane',
    name: 'Agent Banane',
    role: 'Corps de « l’AGI », PDG de BananIA, croupier',
    caption: 'AGENT BANANE · ?',
    photo: 'bw',
    img: portrait('banane'),
    alt: 'Portrait en noir et blanc d’Agent Banane, une banane en costume-cravate au sourire figé (généré par IA, personnage fictif)',
  },
}

/** Les personnages témoins d'une fiche (ids inconnus ignorés). */
export function witnessesOf(exhibit) {
  return (exhibit?.witnesses ?? []).map((id) => CHARACTERS[id]).filter(Boolean)
}
