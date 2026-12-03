import { useEffect } from 'react'
import { useParams, Link, Navigate } from 'react-router-dom'
import { useContent } from '../hooks/useContent.js'
import { Loading, ErrorMsg } from '../components/Status.jsx'
import ExhibitCard from '../components/ExhibitCard.jsx'

export default function Salle() {
  const { id } = useParams()
  const { data, error, loading } = useContent()

  useEffect(() => {
    window.dispatchEvent(new CustomEvent('musee:room', { detail: { room: id } }))
  }, [id])

  if (id === 'secrete') return <Navigate to="/salle-secrete" replace />
  if (loading) return <Loading />
  if (error) return <ErrorMsg message={error} />
  const room = data.rooms.find((r) => r.id === id)
  if (!room) return <p>Cette salle n'existe pas (encore). <Link to="/">Retour au hall</Link></p>
  const exhibits = data.exhibits.filter((e) => e.room === id).sort((a, b) => a.year - b.year)

  return (
    <section className={`room-${id}`}>
      <p className="breadcrumb"><Link to="/">Dossier</Link> › {room.name}</p>
      <nav className="room-tabs" aria-label="Autres intercalaires">
        {data.rooms.filter((r) => r.id !== 'secrete').map((r) => (
          <Link key={r.id} to={`/salle/${r.id}`} className={`room-${r.id}`} aria-current={r.id === id ? 'page' : undefined}>{r.name}</Link>
        ))}
      </nav>
      <header className="room-divider">
        <p className="cote">Intercalaire · {exhibits.length} pièces</p>
        <h1>{room.name}</h1>
        <p className="lead">{room.intro}</p>
      </header>
      <div className="cards">
        {exhibits.map((e) => <ExhibitCard key={e.id} exhibit={e} />)}
      </div>
    </section>
  )
}
