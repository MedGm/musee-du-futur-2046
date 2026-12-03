import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { sendHit } from '../api.js'

// Mesure d'audience maison : envoie seulement le chemin de la page (#/…). Aucun cookie, aucun identifiant côté navigateur.
export function useHit() {
  const { pathname } = useLocation()
  useEffect(() => {
    sendHit('#' + pathname)
  }, [pathname])
}
