import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import CroupierAvatar from '../components/Casino/CroupierAvatar.jsx'

// Page 404 thématisée casino.
export default function NotFound() {
  useEffect(() => { window.dispatchEvent(new CustomEvent('musee:chrono', { detail: { event: 'lost' } })) }, [])
  return (
    <section className="not-found">
      <CroupierAvatar tilt={-6} caption="AGENT BANANE · « PAS DE CHANCE »" />
      <p className="kicker">Erreur 404</p>
      <h1><span className="holo-text">La banque a sauté !</span></h1>
      <p className="lead">Cette salle n’existe pas… vous avez misé sur une case qui n’est pas sur le tapis. Agent Banane ramasse les jetons, sourit, et vous raccompagne. Il sourit toujours.</p>
      <p className="cta">
        <Link className="button" to="/">Retour au hall</Link>
        <Link className="button button-ghost" to="/casino">Retenter sa chance au casino</Link>
      </p>
    </section>
  )
}
