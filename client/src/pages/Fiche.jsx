import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getExhibit } from '../api.js'
import { useContent, roomName } from '../hooks/useContent.js'
import { Loading, ErrorMsg } from '../components/Status.jsx'
import ShareButtons from '../components/ShareButtons.jsx'

export default function Fiche() {
  const { id } = useParams()
  const { data } = useContent()
  const [state, setState] = useState({ exhibit: null, error: null })

  useEffect(() => {
    let alive = true
    setState({ exhibit: null, error: null })
    getExhibit(id)
      .then(({ exhibit }) => {
        if (!alive) return
        setState({ exhibit, error: null })
        // Écouté par Chrono (salle courante) et la roulette (jeton gagné)
        window.dispatchEvent(new CustomEvent('musee:visit', { detail: { exhibitId: exhibit.id, room: exhibit.room } }))
      })
      .catch((e) => alive && setState({ exhibit: null, error: e.message }))
    return () => { alive = false }
  }, [id])

  if (state.error) return <ErrorMsg message={state.error} />
  const e = state.exhibit
  if (!e) return <Loading />

  const list = data?.exhibits.slice().sort((a, b) => a.year - b.year) ?? []
  const i = list.findIndex((x) => x.id === e.id)
  const prev = i > 0 ? list[i - 1] : null
  const next = i >= 0 && i < list.length - 1 ? list[i + 1] : null

  return (
    <article className="fiche">
      <p className="breadcrumb">
        <Link to="/">Hall</Link> › {e.room === 'secrete' ? <Link to="/salle-secrete">Salle secrète</Link> : <Link to={`/salle/${e.room}`}>{roomName(data?.rooms, e.room)}</Link>}
      </p>
      <header>
        <p className="card-meta">
          <span className="year">{e.year}</span>
          <span className={`badge ${e.real ? 'badge-real' : 'badge-imagined'}`}>{e.real ? 'Réel' : 'Souvenir du futur'}</span>
        </p>
        <h1 className="holo-text">{e.title}</h1>
      </header>
      <figure className="holo-frame">
        <img src={e.image} alt={e.alt} width="800" height="480" />
        <figcaption>{e.credit}</figcaption>
      </figure>
      <div className="fiche-text glass">
        <p className="lead">{e.summary}</p>
        <h2>Pourquoi c'est une réussite</h2>
        <p>{e.why}</p>
        <h2>Cartel</h2>
        <p className="hint">{e.year} · {roomName(data?.rooms, e.room)} · {e.real ? 'Événement réel' : 'Souvenir rapporté de 2046 (fiction)'}</p>
      </div>
      <nav className="fiche-nav" aria-label="Fiches voisines sur la frise">
        {prev ? <Link className="glass" to={`/fiche/${prev.id}`}>← {prev.year} · {prev.title}</Link> : <span />}
        {next ? <Link className="glass" to={`/fiche/${next.id}`}>{next.year} · {next.title} →</Link> : <Link className="glass" to="/livre-or">Livre d'or →</Link>}
      </nav>
      <ShareButtons title={`${e.title} — Musée du Futur`} />
    </article>
  )
}
