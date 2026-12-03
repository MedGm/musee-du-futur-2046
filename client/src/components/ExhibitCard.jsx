import { Link } from 'react-router-dom'
import { witnessesOf } from '../story/characters.js'

// Fiche bristol d'une salle ou d'une recherche : année, tampon court, titre, résumé, témoins éventuels.
export default function ExhibitCard({ exhibit }) {
  const witnesses = witnessesOf(exhibit)
  return (
    <article className={`card card-bristol room-${exhibit.room}`}>
      <img src={exhibit.image} alt="" loading="lazy" width="400" height="240" />
      <div className="card-body">
        <p className="card-meta">
          <span className={`year ${exhibit.real ? '' : 'is-imagined'}`}>{exhibit.year}</span>
          <span className={`badge ${exhibit.real ? 'badge-real' : 'badge-imagined'}`}>{exhibit.real ? 'Réel' : 'Souvenir du futur'}</span>
        </p>
        <h3><Link to={`/fiche/${exhibit.id}`}>{exhibit.title}</Link></h3>
        <p>{exhibit.summary}</p>
        {witnesses.length > 0 && (
          <p className="witness-dots" aria-label={`Témoins : ${witnesses.map((w) => w.name).join(', ')}`}>
            {witnesses.map((w) => <img key={w.id} className={`ph-${w.photo}`} src={w.img} alt="" title={w.name} loading="lazy" />)}
          </p>
        )}
      </div>
    </article>
  )
}
