import MesDonnees from './pages/MesDonnees.jsx'
import { HashRouter, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import Hall from './pages/Hall.jsx'
import Frise from './pages/Frise.jsx'
import Salle from './pages/Salle.jsx'
import Fiche from './pages/Fiche.jsx'
import LivreOr from './pages/LivreOr.jsx'
import SalleSecrete from './pages/SalleSecrete.jsx'
import Stats from './pages/Stats.jsx'
import Confiance from './pages/Confiance.jsx'
import Credits from './pages/Credits.jsx'
import NotFound from './pages/NotFound.jsx'
import Mentions from './pages/legal/Mentions.jsx'
import Confidentialite from './pages/legal/Confidentialite.jsx'
import Traceurs from './pages/legal/Traceurs.jsx'
import Casino from './pages/Casino.jsx'

// HashRouter : URLs en #/..., aucune réécriture Apache nécessaire sur le serveur UBO.
export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Hall />} />
          <Route path="frise" element={<Frise />} />
          <Route path="salle/:id" element={<Salle />} />
          <Route path="fiche/:id" element={<Fiche />} />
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
