import { Link } from 'react-router-dom'
import { useTilt } from '../hooks/useTilt.js'

export default function ExhibitCard({ exhibit }) {
  const tilt = useTilt()
  return (
    <article className="card glass" {...tilt}>
      <img src={exhibit.image} alt="" loading="lazy" width="400" height="240" />
      <div className="card-body">
        <p className="card-meta">
          <span className="year">{exhibit.year}</span>
          <span className={`badge ${exhibit.real ? 'badge-real' : 'badge-imagined'}`}>{exhibit.real ? 'Réel' : 'Souvenir du futur'}</span>
        </p>
        <h3><Link to={`/fiche/${exhibit.id}`}>{exhibit.title}</Link></h3>
        <p>{exhibit.summary}</p>
      </div>
    </article>
  )
}
