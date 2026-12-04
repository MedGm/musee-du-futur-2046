import { lazy } from 'react'
import { HashRouter, Routes, Route, Navigate, useLocation, useParams } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import Hall from './pages/Hall.jsx'

// Pages chargées à la demande (morceaux séparés) ; l'accueil reste dans le paquet principal.
const MesDonnees = lazy(() => import('./pages/MesDonnees.jsx'))
const Frise = lazy(() => import('./pages/Frise.jsx'))
const Salle = lazy(() => import('./pages/Salle.jsx'))
const LivreOr = lazy(() => import('./pages/LivreOr.jsx'))
const SalleSecrete = lazy(() => import('./pages/SalleSecrete.jsx'))
const Stats = lazy(() => import('./pages/Stats.jsx'))
const Confiance = lazy(() => import('./pages/Confiance.jsx'))
const Credits = lazy(() => import('./pages/Credits.jsx'))
const NotFound = lazy(() => import('./pages/NotFound.jsx'))
const Mentions = lazy(() => import('./pages/legal/Mentions.jsx'))
const Confidentialite = lazy(() => import('./pages/legal/Confidentialite.jsx'))
const Traceurs = lazy(() => import('./pages/legal/Traceurs.jsx'))
const Casino = lazy(() => import('./pages/Casino.jsx'))

// HashRouter : URLs en #/..., aucune réécriture Apache nécessaire sur le serveur UBO.
export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Hall />} />
          <Route path="frise" element={<Frise />} />
          <Route path="salle/:id" element={<Salle />} />
          <Route path="fiche/:id" element={<FicheToHall />} />
          <Route path="livre-or" element={<LivreOr />} />
          <Route path="salle-secrete" element={<SalleSecrete />} />
          <Route path="casino" element={<Casino />} />
          <Route path="stats" element={<Stats />} />
          <Route path="confiance" element={<Confiance />} />
          <Route path="credits" element={<Credits />} />
          <Route path="mes-donnees" element={<MesDonnees />} />
          <Route path="legal/mentions" element={<Mentions />} />
          <Route path="legal/confidentialite" element={<Confidentialite />} />
          <Route path="legal/traceurs" element={<Traceurs />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </HashRouter>
  )
}

// Plus de page fiche : #/fiche/X (frise, salles, roulette, liens de l'assistant MCP, visite témoin…) ouvre la pièce
// dans la galerie 3D. La visite de #/fiche/X est comptée avant la redirection (useHit dans Layout) ; les étapes d'une visite
// guidée restent sur l'accueil (?piece=X) et sont comptées par le panneau de la pièce.
function FicheToHall() {
  const { id } = useParams()
  const { search } = useLocation()
  const p = new URLSearchParams(search)
  p.set('piece', id)
  return <Navigate replace to={`/?${p}`} state={{ counted: true }} /> // visite déjà comptée par #/fiche/X
}
