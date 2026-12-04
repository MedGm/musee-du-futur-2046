import Polaroid from './Polaroid.jsx'
import { CHARACTERS } from '../../story/characters.js'

// Encadré du conservateur (Agent Banane) en tête des pages des défis. L'humour reste ici, jamais dans le texte juridique.
export default function StaffBox({ who, title, children }) {
  const c = CHARACTERS[who]
  return (
    <aside className="staff-box card-bristol" aria-label={title}>
      <Polaroid character={c} size="sm" tilt={-4} caption={c.name} />
      <div>
        <p className="cote">{title}</p>
        <p>{children}</p>
      </div>
    </aside>
  )
}
