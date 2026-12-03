import { NavLink, Outlet, Link } from 'react-router-dom'
import { useHit } from '../hooks/useHit.js'
import Chrono from './Chrono/Chrono.jsx'
import Roulette from './Roulette/Roulette.jsx'

// Squelette commun : lien d'évitement, navigation, <main id="contenu">, pied de page légal,
// mesure d'audience (useHit), Chrono (mascotte) et Roulette du temps présents sur toutes les pages.
export default function Layout() {
  useHit()
  return (
    <>
      <a className="skip-link" href="#contenu" onClick={(e) => { e.preventDefault(); document.getElementById('contenu')?.focus() }}>
        Aller au contenu
      </a>
      <header className="site-header">
        <Link to="/" className="brand">Musée du Futur <span>2006–2046</span></Link>
        <nav aria-label="Navigation principale">
          <ul>
            <li><NavLink to="/frise">Frise</NavLink></li>
            <li><NavLink to="/salle/espace">Salles</NavLink></li>
            <li><NavLink to="/livre-or">Livre d'or</NavLink></li>
            <li><NavLink to="/stats">Statistiques</NavLink></li>
          </ul>
        </nav>
      </header>
      <main id="contenu" tabIndex={-1}>
        <Outlet />
      </main>
      <footer className="site-footer">
        <nav aria-label="Informations légales">
          <ul>
            <li><Link to="/legal/mentions">Mentions légales</Link></li>
            <li><Link to="/legal/confidentialite">Confidentialité</Link></li>
            <li><Link to="/legal/traceurs">Traceurs</Link></li>
            <li><Link to="/confiance">Journal des décisions</Link></li>
            <li><Link to="/credits">Crédits</Link></li>
          </ul>
        </nav>
        <p>Équipe TryCatch — Nuit de l'Info 2026 — aucun cookie sur ce site</p>
      </footer>
      <Chrono />
      <Roulette />
    </>
  )
}
