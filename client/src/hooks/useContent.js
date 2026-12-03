import { useEffect, useState } from 'react'
import { getExhibits } from '../api.js'

// Contenu public du musée (sans la salle secrète), chargé une seule fois et partagé entre les pages.
let cache = null
let pending = null

export function loadContent() {
  if (cache) return Promise.resolve(cache)
  if (!pending) pending = getExhibits().then((d) => (cache = d)).finally(() => { pending = null })
  return pending
}

export function useContent() {
  const [state, setState] = useState({ data: cache, error: null, loading: !cache })
  useEffect(() => {
    // Le contenu a pu finir de charger (demandé par un autre composant) entre le rendu et cet effet.
    if (cache) { setState((s) => (s.data === cache ? s : { data: cache, error: null, loading: false })); return }
    let alive = true
    loadContent()
      .then((data) => alive && setState({ data, error: null, loading: false }))
      .catch((e) => alive && setState({ data: null, error: e.message, loading: false }))
    return () => { alive = false }
  }, [])
  return state
}

export const roomName = (rooms, id) => rooms?.find((r) => r.id === id)?.name ?? id
