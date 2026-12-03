import { useGhost } from '../lib/visitPrivacy.js'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getTokens } from '../lib/roulette.js'
import { isSoundOn, setSound, play } from '../lib/sound.js'
import BluffTable from '../components/Casino/BluffTable.jsx'
import FutureHand from '../components/Casino/FutureHand.jsx'
import CroupierAvatar from '../components/Casino/CroupierAvatar.jsx'
import '../components/Casino/casino.css'

// Casino Chronos (défi CGI « All in sur l'expérience utilisateur ») :
// on ne mise pas d'argent, on mise sur le futur. Jetons gagnés en visitant le musée.
export default function Casino() {
  const ghost = useGhost()
  const [tokens, setTokens] = useState(() => getTokens().count)
  const [sound, setSoundState] = useState(isSoundOn)

  useEffect(() => {
    const onTokens = (e) => setTokens(e.detail.count)
    window.addEventListener('musee:tokens', onTokens)
    return () => window.removeEventListener('musee:tokens', onTokens)
  }, [])

  const toggleSound = () => {
    setSound(!sound)
    setSoundState(!sound)
    if (!sound) setTimeout(() => play('chip'), 0)
  }

  return (
    <div className="casino-page">
      <header className="casino-hero">
        <CroupierAvatar />
        <div>
          <p className="kicker">Faites vos jeux</p>
          <h1>Casino <span className="holo-text">Chronos</span></h1>
          <p className="lead">
            Ici, on ne mise pas d’argent : <strong>on mise sur le futur</strong>. Démasquez les bluffs d'Agent Banane pour aiguiser
            votre esprit critique, abattez vos cartes-inventions et créez la Une de votre 2046.
          </p>
        </div>
        <div className="casino-bank" aria-live="polite">
          <div className="chip-stack" aria-hidden="true">
            {Array.from({ length: Math.min(tokens, 8) }, (_, i) => <span key={i} style={{ '--i': i }} />)}
          </div>
          <p><strong>{tokens}</strong> jeton{tokens > 1 ? 's' : ''}</p>
          <button type="button" className="linklike" onClick={toggleSound} aria-pressed={sound}>{sound ? '🔊 Sons activés' : '🔈 Sons coupés'}</button>
        </div>
      </header>

      <p className="hint casino-rules">
        Jetons gagnés en visitant des fiches (1 par fiche nouvelle) et aux tables. Aucun argent réel, rien à acheter.
        {ghost ? 'Mode Fantôme · La donne et la Une sont créées sur cet appareil.' : 'Le croupier utilise les fiches tirées et le résultat des manches pour ses interventions IA.'}
      </p>

      <div className="casino-tables">
        <BluffTable tokens={tokens} />
        <FutureHand tokens={tokens} />
        <section className="casino-table glass" aria-labelledby="roulette-table-title">
          <header className="table-head">
            <h2 id="roulette-table-title">♦ Roulette du temps</h2>
            <p className="hint">Misez un jeton : la roue s’arrête sur une décennie et Agent Banane vous présente une invention. Le jackpot ★ ouvre le Salon VIP.</p>
          </header>
          <button type="button" className="button" onClick={() => window.dispatchEvent(new CustomEvent('musee:open-roulette'))}>Approcher de la roulette</button>
          <p className="hint">Astuce de vieux joueur : ↑ ↑ ↓ ↓ ← → ← → B A…</p>
        </section>
      </div>

      <p className="casino-exit"><Link to="/frise">Retourner au musée gagner des jetons</Link></p>
    </div>
  )
}
