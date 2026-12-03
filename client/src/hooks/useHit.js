import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { sendHit } from '../api.js'

// Mesure d'audience maison : envoie seulement le chemin de la page (#/…). Aucun cookie, aucun identifiant côté navigateur.
export function useHit() {
  const previous = useRef(null)
  const { pathname } = useLocation()
  useEffect(() => {
    if (previous.current === pathname) return
    previous.current = pathname
    if (pathname === '/salle-secrete' || pathname === '/salle/secrete') return
    sendHit('#' + pathname)
  }, [pathname])
}
