import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useContent, roomName } from '../hooks/useContent.js'
import { Loading, ErrorMsg } from '../components/Status.jsx'

const NOW = 2026

export default function Frise() {
  const { data, error, loading } = useContent()

  // Fin de frise atteinte → Chrono peut réagir (situation « timeline-end »)
  useEffect(() => {
    const end = document.getElementById('frise-fin')
    if (!end || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) window.dispatchEvent(new CustomEvent('musee:chrono', { detail: { event: 'timeline-end' } }))
    })
    io.observe(end)
    return () => io.disconnect()
  }, [data])

  if (loading) return <Loading />
  if (error) return <ErrorMsg message={error} />
  const items = [...data.exhibits].sort((a, b) => a.year - b.year)
  const past = items.filter((e) => e.year <= NOW)
  const future = items.filter((e) => e.year > NOW)

  const renderItem = (e) => (
    <li key={e.id} className={`timeline-item ${e.real ? 'is-real' : 'is-imagined'}`}>
      <span className="timeline-year">{e.year}</span>
      <div>
        <Link to={`/fiche/${e.id}`}>{e.title}</Link>
        <span className="timeline-room"> — {roomName(data.rooms, e.room)}</span>
      </div>
    </li>
  )

  return (
    <section>
      <h1>Frise 2006 → 2046</h1>
      <p className="lead">Quarante ans de réussites. Avant 2026 : l'Histoire. Après : vos souvenirs du futur.</p>
      <ol className="timeline" aria-label="Réussites de 2006 à 2026">{past.map(renderItem)}</ol>
      <p className="timeline-now" role="note"><strong>Aujourd'hui — 2026.</strong> Vous êtes ici. La suite, vous l'avez vue en 2046.</p>
      <ol className="timeline timeline-future" aria-label="Souvenirs du futur, de 2027 à 2046">{future.map(renderItem)}</ol>
      <p id="frise-fin" className="timeline-end">2046 — fin du voyage. <Link to="/livre-or">Laissez un souvenir dans le livre d'or</Link>.</p>
    </section>
  )
}
