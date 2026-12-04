import Polaroid from '../Dossier/Polaroid.jsx'
import { CHARACTERS } from '../../story/characters.js'

// Le croupier du Casino Chronos : Agent Banane (l'AGI du musée, conservateur le jour, croupier le soir).
export default function CroupierAvatar({ size = 'md', tilt = -4, caption = 'AGENT BANANE · CROUPIER' }) {
  return <Polaroid character={CHARACTERS.banane} size={size} tilt={tilt} caption={caption} className="croupier-avatar" />
}
