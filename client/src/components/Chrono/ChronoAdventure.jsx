import { useGhost } from '../../lib/visitPrivacy.js'
import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

const Adventure = createContext(null)
export const useAdventure = () => useContext(Adventure)
export function ChronoAdventure({ children }) {
  const [trip, setTrip] = useState(null)
  const [status, setStatus] = useState('idle')
  const ghost = useGhost()
  const location = useLocation()
  const navigate = useNavigate()
  function guide(exhibit) {
    setTrip(exhibit)
    setStatus('travelling')
    navigate('/')
  }
  const finish = useCallback(next => { setStatus(next); setTrip(null) }, [])
  useEffect(() => {
    if (!trip) return
    const cancel = e => { if (e.key === 'Escape') finish('cancelled') }
    window.addEventListener('keydown', cancel)
    return () => window.removeEventListener('keydown', cancel)
  }, [trip, finish])
  useEffect(() => { setTrip(null); setStatus('idle') }, [ghost])
  useEffect(() => {
    if (location.pathname !== '/') { setTrip(null); setStatus('idle') }
  }, [location.pathname])
  return <Adventure.Provider value={{ trip, status, guide, finish }}>{children}
    {trip && <section className="chrono-trip" role="status" aria-label="Guidage de Chrono">
      <p>Chrono te guide vers {trip.title}.</p>
      <button className="button" onClick={() => finish('cancelled')}>Arrêter le guidage</button>
      <button className="button button-ghost" onClick={() => { const id = trip.id; finish('cancelled'); navigate('/?piece=' + encodeURIComponent(id), { state: { chronoDirect: true } }) }}>Rejoindre directement</button>
    </section>}
    {status === 'cancelled' && <p className="sr-only" role="status">Guidage arrêté.</p>}
  </Adventure.Provider>
}
