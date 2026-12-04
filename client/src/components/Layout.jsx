import { useGhost } from '../lib/visitPrivacy.js'
import './privacy.css'
import { Suspense, useEffect } from 'react'
import { Loading } from './Status.jsx'
import { NavLink, Outlet, Link, useLocation, useNavigate } from 'react-router-dom'
import { useHit } from '../hooks/useHit.js'
import { ChronoAdventure } from './Chrono/ChronoAdventure.jsx'
import Chrono from './Chrono/Chrono.jsx'
import Roulette from './Roulette/Roulette.jsx'
import KonamiJackpot from './Casino/KonamiJackpot.jsx'
import { loadContent } from '../hooks/useContent.js'

// Squelette commun : lien d'évitement, navigation, <main id="contenu">, pied de page légal,
// transitions de page, mesure d'audience (useHit), Chrono et Roulette sur toutes les pages.
export default function Layout() { return <ChronoAdventure><LayoutContent /></ChronoAdventure> }

function LayoutContent() {
  useHit()
  const ghost = useGhost()
  const { pathname } = useLocation()
  const navigate = useNavigate()

  // Mode « Tapis vert » : la maison choisit pour vous une fiche au hasard.
  async function tapisVert() {
    try {
      const { exhibits } = await loadContent()
      navigate(`/fiche/${exhibits[Math.floor(Math.random() * exhibits.length)].id}`)
    } catch { /* contenu indisponible */ }
  }

  // À chaque changement de page : retour en haut et focus sur le contenu (lecteurs d'écran).
  useEffect(() => {
    window.scrollTo(0, 0)
    document.getElementById('contenu')?.focus({ preventScroll: true })
  }, [pathname])

  return (
    <>
      <a className="skip-link" href="#contenu" onClick={(e) => { e.preventDefault(); document.getElementById('contenu')?.focus() }}>
        Aller au contenu
      </a>
      <header className="site-header">
        <Link to="/" className="brand">
          <small>DOSSIER N° 2046 · ARCHIVES</small>
          <strong>Musée du Futur <em>2006–2046</em></strong>
        </Link>
        <nav aria-label="Navigation principale">
          <ul>
            <li><NavLink to="/frise">Frise</NavLink></li>
            <li><NavLink to="/salle/espace">Salles</NavLink></li>
            <li><NavLink to="/casino">Casino</NavLink></li>
            <li><NavLink to="/livre-or">Livre d'or</NavLink></li>
            <li><NavLink to="/stats">Statistiques</NavLink></li>
            <li><NavLink to="/mes-donnees" className={ghost ? 'ghost-active' : ''}>{ghost ? 'Fantôme actif' : 'Passeport'}</NavLink></li>
            <li><button type="button" className="tapis-vert" onClick={tapisVert} title="Mode aléatoire : une fiche au hasard">Tapis vert</button></li>
          </ul>
        </nav>
      </header>
      <main id="contenu" tabIndex={-1}>
        <div className="page" key={pathname}>
          <Suspense fallback={<Loading />}>
            <Outlet />
          </Suspense>
        </div>
      </main>
      <footer className="site-footer">
        <nav aria-label="Informations légales">
          <ul>
            <li><Link to="/legal/mentions">Mentions légales</Link></li>
            <li><Link to="/legal/confidentialite">Confidentialité</Link></li>
            <li><Link to="/legal/traceurs">Traceurs</Link> <Link to="/mes-donnees">Mes données</Link></li>
            <li><Link to="/confiance">Journal des décisions</Link></li>
            <li><Link to="/credits">Crédits</Link></li>
          </ul>
        </nav>
        <button type="button" className="linklike" onClick={() => window.dispatchEvent(new Event('musee:open-chrono'))}>Retrouver Chrono</button>
        <p>Équipe TryCatch — Nuit de l'Info 2026 — aucun cookie sur ce site</p>
      </footer>
      <Chrono key={ghost ? "private" : "normal"} />
      <Roulette key={ghost ? "private-game" : "game"} />
      <KonamiJackpot />
    </>
  )
}
