import { lazy, Suspense, useEffect, useState } from 'react'
import { useParams, useLocation, Link } from 'react-router-dom'
import { getExhibit } from '../api.js'
import { useContent, roomName } from '../hooks/useContent.js'
import { Loading, ErrorMsg } from '../components/Status.jsx'
import ShareButtons from '../components/ShareButtons.jsx'
import Polaroid from '../components/Dossier/Polaroid.jsx'
import Stamp from '../components/Dossier/Stamp.jsx'
import DossierNote from '../components/Dossier/DossierNote.jsx'
import { witnessesOf } from '../story/characters.js'
import { getParcours, MINUTES_PER_STEP, parcoursLink } from '../lib/parcours.js'
import { hasWebGL } from '../components/Vitrine3D/webgl.js'
import { setEraYear } from '../lib/era.js'
import Safe3D from '../components/Safe3D.jsx'

// Three.js n'est téléchargé que sur les fiches (morceau séparé du site).
const Vitrine3D = lazy(() => import('../components/Vitrine3D/Vitrine3D.jsx'))

// Une fiche = une pièce à conviction du Dossier 2046 : cote, tampon, illustration, résumé,
// « Note du dossier » (l'humour) et témoins (les personnages) pour les fiches de l'histoire.
export default function Fiche() {
  const { id } = useParams()
  const { search } = useLocation()
  const { data, loading } = useContent()
  const [state, setState] = useState(null)

  useEffect(() => {
    let alive = true
    getExhibit(id)
      .then(({ exhibit }) => {
        if (!alive) return
        setState({ id, exhibit })
        setEraYear(exhibit.year) // la fiche ouverte règle la machine temporelle sur son année
        // Écouté par Chrono (salle courante) et la roulette (jeton gagné)
        window.dispatchEvent(new CustomEvent('musee:visit', { detail: { exhibitId: exhibit.id, room: exhibit.room } }))
      })
      .catch((e) => alive && setState({ id, error: e.message }))
    return () => { alive = false }
  }, [id])

  // Visite personnalisée (parcours préparé par l'assistant MCP) : ?parcours=id1,id2,…
  const wantsParcours = new URLSearchParams(search).has('parcours')
  if (state?.id !== id) return <Loading />
  if (state.error) return <ErrorMsg message={state.error} />
  if (wantsParcours && loading) return <Loading label="Chargement du parcours…" />
  const e = state.exhibit
  const parcours = getParcours(search, data?.exhibits, e.id)

  const list = data?.exhibits.slice().sort((a, b) => a.year - b.year) ?? []
  const i = list.findIndex((x) => x.id === e.id)
  const prev = i > 0 ? list[i - 1] : null
  const next = i >= 0 && i < list.length - 1 ? list[i + 1] : null
  const room = e.room === 'secrete' ? 'Salon VIP' : roomName(data?.rooms, e.room)
  const witnesses = witnessesOf(e)
  const portrait = e.image.includes('characters/') ? witnesses[0] : null
  // Repli sans WebGL (et pendant le chargement de la 3D) : l'illustration ou le portrait du témoin.
  const illustration = portrait ? <Polaroid character={portrait} size="lg" tilt={-3} /> : (
    <figure className="evidence-photo">
      <img src={e.image} alt={e.alt} width="800" height="480" />
      <figcaption className="type">{e.credit}</figcaption>
    </figure>
  )

  return (
    <article className={`evidence room-${e.room}`}>
      <p className="breadcrumb">
        <Link to="/">Dossier</Link> › {e.room === 'secrete' ? <Link to="/salle-secrete">Salon VIP</Link> : <Link to={`/salle/${e.room}`}>{room}</Link>}
      </p>
      {parcours && (
        <section className="fiche-parcours card-bristol" aria-label="Votre visite personnalisée">
          <strong>Votre visite personnalisée</strong>
          <p>Étape {parcours.index + 1} sur {parcours.steps.length} · {parcours.steps.length * MINUTES_PER_STEP} min environ</p>
          <progress aria-label="Progression de la visite" value={parcours.index + 1} max={parcours.steps.length} />
          <Link to={`/fiche/${encodeURIComponent(e.id)}`}>Quitter la visite</Link>
        </section>
      )}
      <header className="evidence-head">
        <p className="cote">Pièce n° {String(i + 1).padStart(2, '0')} · {room} · {e.year}</p>
        <h1>{e.title}</h1>
        <Stamp tone={e.real ? 'ink' : 'red'} tilt={e.real ? -4 : -8}>{e.real ? 'Réel — source vérifiée' : 'Souvenir du futur'}</Stamp>
      </header>

      <div className="evidence-grid">
        {hasWebGL() ? (
          <Safe3D fallback={illustration}>
            <Suspense fallback={illustration}>
              <Vitrine3D exhibit={e} />
            </Suspense>
          </Safe3D>
        ) : illustration}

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

      {parcours ? (
        <nav className="fiche-nav" aria-label="Étapes de la visite personnalisée">
          {parcours.index > 0
            ? <Link className="button button-ghost" to={parcoursLink(parcours.steps[parcours.index - 1], parcours.steps)}>← Étape précédente</Link>
            : <span />}
          {parcours.index < parcours.steps.length - 1
            ? <Link className="button" to={parcoursLink(parcours.steps[parcours.index + 1], parcours.steps)}>Étape suivante →</Link>
            : <Link className="button" to="/livre-or">Terminer au livre d’or →</Link>}
        </nav>
      ) : (
        <nav className="fiche-nav" aria-label="Fiches voisines sur la frise">
          {prev ? <Link className="button button-ghost" to={`/fiche/${prev.id}`}>← {prev.year} · {prev.title}</Link> : <span />}
          {next ? <Link className="button button-ghost" to={`/fiche/${next.id}`}>{next.year} · {next.title} →</Link> : <Link className="button button-ghost" to="/livre-or">Livre d'or →</Link>}
        </nav>
      )}
      <ShareButtons title={`${e.title} — Musée du Futur`} />
    </article>
  )
}
