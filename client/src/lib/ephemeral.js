// Exposition éphémère : chaque jour, une salle du musée est mise à l'honneur dans la galerie du temps
// (ruban « Éphémère » sur ses tableaux, affiche, parcours à suivre). Rotation sur les cinq salles, même choix toute la journée.

export const EPHEMERAL_THEMES = {
  espace: 'Cap sur les étoiles',
  sante: 'Soigner le monde',
  climat: 'Réparer la planète',
  numerique: 'Des machines qui aident',
  societe: 'Vivre ensemble',
}
const ORDER = Object.keys(EPHEMERAL_THEMES)

/** L'exposition du jour (date locale) : { room, title, ids } — ids des pièces publiques de la salle, par année. */
export function ephemeralOf(exhibits, date = new Date()) {
  const day = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000)
  const room = ORDER[((day % ORDER.length) + ORDER.length) % ORDER.length]
  const ids = (exhibits ?? []).filter((e) => !e.secret && e.room === room)
    .sort((a, b) => a.year - b.year).map((e) => e.id)
  return { room, title: EPHEMERAL_THEMES[room], ids }
}
