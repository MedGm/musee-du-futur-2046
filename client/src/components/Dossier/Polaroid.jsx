import { AI_PORTRAIT_NOTICE } from '../../story/characters.js'

// Portrait d'un personnage du dossier, scotché comme un polaroïd d'archive.
// Le traitement photo (couleur, sépia, noir et blanc) fait partie de l'histoire.
export default function Polaroid({ character, size = 'md', tilt = 0, caption, className = '' }) {
  if (!character) return null
  return (
    <figure className={`polaroid polaroid-${size} ph-${character.photo} ${className}`} style={{ '--tilt': `${tilt}deg` }} title={AI_PORTRAIT_NOTICE}>
      <img src={character.img} alt={character.alt} loading="lazy" width="600" height="750" />
      <figcaption>{caption ?? character.caption}<span className="sr-only"> — {AI_PORTRAIT_NOTICE}</span></figcaption>
    </figure>
  )
}
