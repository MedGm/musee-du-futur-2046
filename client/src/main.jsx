import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Police auto-hébergée (aucun appel à Google Fonts — exigence Conforme by design)
import '@fontsource/atkinson-hyperlegible/400.css'
import '@fontsource/atkinson-hyperlegible/700.css'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
