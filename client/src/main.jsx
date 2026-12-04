import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Polices auto-hébergées (aucun appel à Google Fonts — exigence Conforme by design)
import '@fontsource/atkinson-hyperlegible/400.css'
import '@fontsource/atkinson-hyperlegible/700.css'
import '@fontsource/fraunces/latin-700.css'
import '@fontsource/fraunces/latin-800.css'
import '@fontsource/fraunces/latin-900.css'
import '@fontsource/fraunces/latin-700-italic.css'
import '@fontsource/fraunces/latin-900-italic.css'
import '@fontsource/special-elite/latin-400.css'
import '@fontsource/archivo-black/latin-400.css'
// Polices des époques (téléchargées seulement quand l'époque est affichée)
import '@fontsource/im-fell-english/latin-400.css'
import '@fontsource/im-fell-english/latin-400-italic.css'
import '@fontsource/cinzel/latin-700.css'
import '@fontsource/cinzel/latin-900.css'
import '@fontsource/space-grotesk/latin-700.css'
import '@fontsource/unbounded/latin-700.css'
import '@fontsource/unbounded/latin-900.css'
import '@fontsource/space-mono/latin-400.css'
import '@fontsource/space-mono/latin-700.css'
import './index.css'
import App from './App.jsx'
// Ancienne machine temporelle : la clé musee.era n'est plus utilisée, on l'efface chez les visiteurs déjà venus.
try { localStorage.removeItem('musee.era') } catch { /* stockage indisponible */ }

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
