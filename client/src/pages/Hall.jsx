import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { useContent } from '../hooks/useContent.js'
import { getExhibit } from '../api.js'
import { getParcours, guidedTour, guidedTourLink, MINUTES_PER_STEP } from '../lib/parcours.js'
import ExhibitPanel from '../components/Rotonde3D/ExhibitPanel.jsx'
import ShareButtons from '../components/ShareButtons.jsx'
import Polaroid from '../components/Dossier/Polaroid.jsx'
import Stamp from '../components/Dossier/Stamp.jsx'
import { CHARACTERS } from '../story/characters.js'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { hasWebGL } from '../components/Vitrine3D/webgl.js'
import Safe3D from '../components/Safe3D.jsx'
import { useAdventure } from '../components/Chrono/ChronoAdventure.jsx'

// La galerie du temps en 3D (three.js) est un morceau séparé, chargé seulement sur l'accueil.
const Rotonde3D = lazy(() => import('../components/Rotonde3D/Rotonde3D.jsx'))

/** Image fixe de l'entrée de la galerie (capture de la 3D), affichée tant que la 3D n'est pas chargée. */
function Poster() {
  return (
    <div className="rotonde-stage rotonde-poster">
      <img src="img/galerie-poster.webp" srcSet="img/galerie-poster-800.webp 800w, img/galerie-poster.webp 1600w" sizes="100vw"
        width="1600" height="702" fetchPriority="high" decoding="async"
        alt="La galerie du temps : un long couloir bordé de tableaux, de 2006 à l'entrée jusqu'à 2046 au fond." />
    </div>
  )
}
// (dossier Rotonde3D conservé : il contient désormais la galerie du temps)

// Accueil : la galerie du temps en 3D, puis le conservateur (Agent Banane, l'AGI) et les collections permanentes.

export default function Hall() {
  const { data } = useContent()
  const rooms = data?.rooms.filter((r) => r.id !== 'secrete') ?? []
  const count = (id) => data?.exhibits.filter((e) => e.room === id).length ?? 0

  const { trip, finish } = useAdventure()
  const [failed3D, setFailed3D] = useState(false)
  const webgl = hasWebGL() && !failed3D
  const [inside, setInside] = useState(false) // carte de titre repliée : on se promène dans le musée
  // Guide des trois gestes : affiché à la première entrée de la page (rien n'est mémorisé dans le navigateur).
  const [guide, setGuide] = useState(false)
  useEffect(() => { if (trip) { setInside(true); setGuide(false) } }, [trip])
  const guided = useRef(false)
  const guideTitle = useRef(null)
  const enter = () => {
    setInside(true)
    if (!guided.current) { guided.current = true; setGuide(true) }
  }
  const closeGuide = () => {
    setGuide(false)
    document.querySelector('.rotonde-stage')?.focus({ preventScroll: true }) // prêt à marcher au clavier
  }
  useEffect(() => { if (guide) guideTitle.current?.focus({ preventScroll: true }) }, [guide])

  // Façade : tant que le visiteur n'a rien touché, une image fixe de la galerie tient lieu de 3D. three.js, les modèles,
  // le ciel et les 25 peintures (≈ 2 Mo, plus la compilation des shaders) ne se chargent qu'au premier geste :
  // entrer, cliquer, toucher, une touche, la souris qui bouge, un défilement, un lien vers une pièce ou la visite de Chrono.
  const [live, setLive] = useState(false)

  // Lien vers une pièce (#/fiche/X redirige ici avec ?piece=X) :
  // on entre dans le musée et la caméra se verrouille sur son tableau, infos sur le côté.
  const [params, setParams] = useSearchParams()
  const counted = useLocation().state?.counted === true // arrivé par #/fiche/X : visite déjà comptée
  const qs = params.toString()
  const pieceId = params.get('piece')
  const [request, setRequest] = useState(null)
  useEffect(() => {
    if (!webgl && trip) {
      setRequest({ exhibit: trip, countHit: true, parcours: null })
      finish('arrived')
    }
  }, [webgl, trip, finish])
  useEffect(() => {
    if (!pieceId || !data) return
    let alive = true
    const known = data.exhibits.find((e) => e.id === pieceId)
    const load = known ? Promise.resolve(known) : getExhibit(pieceId).then((r) => r.exhibit) // Salon VIP : hors du contenu public
    load.then((e) => {
      if (!alive) return
      setInside(true)
      guided.current = true // arrivé par un lien : pas de guide
      // Par #/fiche/X, la visite est déjà comptée ; une étape de visite guidée (?piece=X) est comptée par le panneau.
      setRequest({ exhibit: e, countHit: !counted, parcours: getParcours(`?${qs}`, data.exhibits, e.id) })
    }).catch(() => setParams({}, { replace: true }))
    return () => { alive = false }
  }, [pieceId, qs, data, setParams, counted])
  useEffect(() => {
    if (live) return
    if (inside || pieceId || trip) { setLive(true); return }
    const wake = () => setLive(true)
    const events = ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart', 'scroll']
    events.forEach((e) => window.addEventListener(e, wake, { once: true, passive: true }))
    return () => events.forEach((e) => window.removeEventListener(e, wake))
  }, [live, inside, pieceId, trip])
  const tour = guidedTourLink(data?.exhibits)
  const tourLabel = `Visite guidée · ${guidedTour(data?.exhibits).length * MINUTES_PER_STEP} min`
  const closePiece = () => { setRequest(null); if (pieceId) setParams({}, { replace: true }) }
  return (
    <>
      {webgl && (
        <section className="rotonde-hero" aria-labelledby="cover-title">
          {inside ? (
            <button type="button" className="button button-ghost rotonde-enter" onClick={() => setInside(false)}>Afficher l'accueil</button>
          ) : (
          <div className="rotonde-card">
            <p className="kicker">Nuit de l'Info 2026 · Musée du Futur 2006–2046</p>
            <h1 id="cover-title">40 ans de réussites. <em>Commentées par une banane.</em></h1>
            <p className="lead">
              Une galerie, quarante ans : on entre en 2006, on ressort en 2046. Chaque tableau raconte une réussite
              de son année, dans le style de son époque.
            </p>
            <p className="cta">
              <button type="button" className="button" onClick={enter}>Entrer dans le musée</button>
              {tour && <Link className="button button-ghost" to={tour}>{tourLabel}</Link>}
            </p>
            <p className="hint rotonde-more"><Link to="/frise">Frise</Link> · <Link to="/casino">Casino Chronos</Link> · <Link to="/livre-or">Livre d'or</Link></p>
          </div>
          )}
          {guide && (
            <section className="gallery-guide" role="dialog" aria-modal="false" aria-labelledby="guide-title" onKeyDown={(e) => { if (e.key === 'Escape') closeGuide() }}>
              <h2 id="guide-title" ref={guideTitle} tabIndex={-1}>Bienvenue dans la galerie du temps</h2>
              <p>Vous êtes en 2006. Au fond du couloir : 2046.</p>
              <ol>
                <li><span><strong>Avancez dans le temps</strong>Touches <kbd>Z</kbd> <kbd>Q</kbd> <kbd>S</kbd> <kbd>D</kbd> ou flèches, ou cliquez sur le sol. Glissez pour regarder autour.</span></li>
                <li><span><strong>Cliquez sur un tableau</strong>Vous vous en approchez et son histoire s’affiche. Échap pour revenir.</span></li>
                <li><span><strong>Ou sautez à une année</strong>La frise du temps, sous la galerie, mène directement à chaque tableau.</span></li>
              </ol>
              <button type="button" className="button" onClick={closeGuide}>C’est parti</button>
            </section>
          )}
          {live ? (
            <Safe3D onFailure={() => setFailed3D(true)} fallback={<div className="rotonde-stage rotonde-fallback" />}>
              <Suspense fallback={<Poster />}>
                <Rotonde3D exhibits={data?.exhibits} request={request} onClose={closePiece} guidance={trip} onGuidanceEnd={finish} />
              </Suspense>
            </Safe3D>
          ) : (
            <Poster />
          )}
        </section>
      )}
      {!webgl && request && !trip && (
        <ExhibitPanel variant="static" exhibit={request.exhibit} countHit={request.countHit} parcours={request.parcours} onClose={closePiece} />
      )}
      {!webgl && (
      <section className="cover card-bristol" aria-labelledby="cover-title">
        <p className="cote">Musée du Futur · Dossier n° 2046 · Archives — ne pas plier</p>
        <div className="cover-grid">
          <div>
            <p className="kicker">Nuit de l'Info 2026 · 20ᵉ édition</p>
            <h1 id="cover-title" className="cover-title">40 ans de réussites. <em>Commentées par une banane.</em></h1>
            <p className="lead">
              Quarante ans de réussites de l'Humanité, de 2006 à 2046 : celles qu'on a vécues, celles qui nous attendent.
              Leur conservateur est une intelligence artificielle. Elle a choisi d'avoir l'air d'une banane.
            </p>
            <p className="cta">
              <Link className="button" to="/frise">Ouvrir le dossier →</Link>
              {tour && <Link className="button button-blue" to={tour}>{tourLabel}</Link>}
              <Link className="button button-ghost" to="/casino">Casino Chronos</Link>
            </p>
          </div>
          <div className="cover-pins" aria-hidden="true">
            <Polaroid character={CHARACTERS.banane} size="md" tilt={5} caption="AGENT BANANE · 2033" />
            <Stamp className="cover-stamp" tilt={-12}>Classé 2046</Stamp>
          </div>
        </div>
      </section>
      )}

      <section aria-labelledby="staff-title" className="curator card-bristol">
        <Polaroid character={CHARACTERS.banane} size="md" tilt={-3} caption="AGENT BANANE" />
        <div>
          <p className="cote">Le conservateur du musée</p>
          <h2 id="staff-title">Agent Banane, l’AGI</h2>
          <p>
            Intelligence artificielle générale annoncée en 2032, déclarée bien commun de l’Humanité. En 2033, 4,1 milliards de votants
            lui ont choisi un visage : celui-ci. Il conseille, vous décidez. Le jour, il tient le musée et signe une note sous chaque pièce.
            Le soir, il tient le Casino Chronos, et là, il bluffe.
          </p>
          <p className="hint">Personnage fictif, portrait généré par IA.</p>
        </div>
      </section>

      <section aria-labelledby="salles-titre">
        <h2 id="salles-titre">Les collections permanentes</h2>
        <p className="hint">Cinq salles thématiques, toujours ouvertes. La galerie du temps les traverse toutes dans l’ordre des années, et chaque jour une exposition éphémère y met l’une d’elles à l’honneur.</p>
        <ul className="binder">
          {rooms.map((r) => (
            <li key={r.id}>
              <Link to={`/salle/${r.id}`} className={`binder-tab room-${r.id}`}>
                <span className="binder-label">{r.name}</span>
                <span className="binder-intro">{r.intro}</span>
                <span className="binder-count type">{count(r.id)} pièces</span>
              </Link>
            </li>
          ))}
          <li>
            <Link to="/salle-secrete" className="binder-tab room-secrete">
              <span className="binder-label">Salon VIP</span>
              <span className="binder-intro">Dossier scellé. Ouvert uniquement par le jackpot de la roulette du temps.</span>
              <span className="binder-count type">accès restreint</span>
            </Link>
          </li>
        </ul>
      </section>

      <section aria-labelledby="visite-titre" className="howto card-bristol">
        <h2 id="visite-titre">Comment lire ce dossier</h2>
        <ul>
          <li><strong>Chrono</strong>, votre guide venu de 2046 (en bas à gauche), répond à vos questions sur chaque salle. Il connaît chaque pièce. Vous pouvez le faire taire à tout moment.</li>
          <li>Chaque fiche visitée est une <strong>pièce à conviction</strong> : elle vous rapporte un <strong>jeton</strong> et devient une <strong>carte</strong> de votre collection.</li>
          <li>Misez vos jetons au <Link to="/casino"><strong>Casino Chronos</strong></Link>, tenu par Agent Banane : démasquez ses bluffs, abattez une main de cartes-inventions et recevez la Une de votre 2046. Aucun argent réel.</li>
          <li>La <strong>roulette du temps</strong> (en bas à droite) tire une invention au hasard ; son jackpot ouvre le Salon VIP… et le dossier final.</li>
          <li>Ce musée ne dépose aucun cookie et ne vous piste pas : <Link to="/stats">ses statistiques sont publiques</Link>, et vous pouvez les vérifier vous-même.</li>
        </ul>
      </section>

      <ShareButtons title="Le Musée du Futur 2006–2046" />
    </>
  )
}
