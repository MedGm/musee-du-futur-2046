import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getExhibit } from '../api.js'
import { useContent, roomName } from '../hooks/useContent.js'
import { Loading, ErrorMsg } from '../components/Status.jsx'
import ShareButtons from '../components/ShareButtons.jsx'
import Polaroid from '../components/Dossier/Polaroid.jsx'
import Stamp from '../components/Dossier/Stamp.jsx'
import DossierNote from '../components/Dossier/DossierNote.jsx'
import { witnessesOf } from '../story/characters.js'

// Une fiche = une pièce à conviction du Dossier 2046 : cote, tampon, illustration, résumé,
// « Note du dossier » (l'humour) et témoins (les personnages) pour les fiches de l'histoire.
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
  const room = e.room === 'secrete' ? 'Salon VIP' : roomName(data?.rooms, e.room)
  const witnesses = witnessesOf(e)
  const portrait = e.image.includes('characters/') ? witnesses[0] : null

  return (
    <article className={`evidence room-${e.room}`}>
      <p className="breadcrumb">
        <Link to="/">Dossier</Link> › {e.room === 'secrete' ? <Link to="/salle-secrete">Salon VIP</Link> : <Link to={`/salle/${e.room}`}>{room}</Link>}
      </p>
      <header className="evidence-head">
        <p className="cote">Pièce n° {String(i + 1).padStart(2, '0')} · {room} · {e.year}</p>
        <h1>{e.title}</h1>
        <Stamp tone={e.real ? 'ink' : 'red'} tilt={e.real ? -4 : -8}>{e.real ? 'Réel — source vérifiée' : 'Souvenir du futur'}</Stamp>
      </header>

      <div className="evidence-grid">
        {portrait ? (
          <Polaroid character={portrait} size="lg" tilt={-3} />
        ) : (
          <figure className="evidence-photo">
            <img src={e.image} alt={e.alt} width="800" height="480" />
            <figcaption className="type">{e.credit}</figcaption>
          </figure>
        )}

        <div className="evidence-text card-bristol">
          <p className="lead">{e.summary}</p>
          <h2>Pourquoi c'est une réussite</h2>
          <p>{e.why}</p>
          {e.note && <DossierNote>{e.note}</DossierNote>}
          {witnesses.length > 0 && (
            <section aria-labelledby="temoins">
              <h2 id="temoins">Témoins</h2>
              <ul className="witnesses">
                {witnesses.map((w, k) => (
                  <li key={w.id}>
                    <Polaroid character={w} size="sm" tilt={k % 2 ? 3 : -3} caption={w.name} />
                    <span className="type">{w.role}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <h2>Cartel</h2>
          <p className="hint">{e.year} · {room} · {e.real ? 'Événement réel' : 'Souvenir rapporté de 2046 (fiction)'}</p>
        </div>
      </div>

      <nav className="fiche-nav" aria-label="Fiches voisines sur la frise">
        {prev ? <Link className="button button-ghost" to={`/fiche/${prev.id}`}>← {prev.year} · {prev.title}</Link> : <span />}
        {next ? <Link className="button button-ghost" to={`/fiche/${next.id}`}>{next.year} · {next.title} →</Link> : <Link className="button button-ghost" to="/livre-or">Livre d'or →</Link>}
      </nav>
      <ShareButtons title={`${e.title} — Musée du Futur`} />
    </article>
  )
}
