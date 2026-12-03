import Polaroid from '../Dossier/Polaroid.jsx'
import { CHARACTERS } from '../../story/characters.js'

// Le croupier du Casino Chronos : Agent Banane (corps officiel de « l'AGI », PDG de BananIA).
export default function CroupierAvatar({ size = 'md', tilt = -4, caption = 'AGENT BANANE · CROUPIER' }) {
  return <Polaroid character={CHARACTERS.banane} size={size} tilt={tilt} caption={caption} className="croupier-avatar" />
}
