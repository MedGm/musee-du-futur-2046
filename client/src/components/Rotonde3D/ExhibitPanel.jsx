import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { sendHit } from '../../api.js'
import { useContent, roomName } from '../../hooks/useContent.js'
import Stamp from '../Dossier/Stamp.jsx'
import DossierNote from '../Dossier/DossierNote.jsx'
import Polaroid from '../Dossier/Polaroid.jsx'
import { witnessesOf } from '../../story/characters.js'
import { MINUTES_PER_STEP, parcoursStepLink } from '../../lib/parcours.js'
import { note } from '../../lib/visitPrivacy.js'
import { eraScope } from '../../lib/era.js'
import './rotonde.css'

/**
 * Infos d'une pièce, sur le côté de la rotonde pendant que la caméra reste verrouillée face au tableau
 * (ou dans la page, sans 3D : variante « static »). Panneau qui défile, fermé par le bouton ou Échap.
 * countHit : compter la visite de la fiche (déjà comptée quand on arrive par un lien #/fiche/…).
 * parcours : { steps, index } pour la visite guidée préparée par l'assistant MCP.
 */
export default function ExhibitPanel({ exhibit, onClose, countHit = true, parcours = null, variant = 'side' }) {
  const title = useRef(null)
  const body = useRef(null)
  const visited = useRef(null)
  const { data } = useContent()

  useEffect(() => {
    if (visited.current === exhibit.id) return
    visited.current = exhibit.id
    title.current?.focus({ preventScroll: true })
    body.current?.scrollTo(0, 0)
    // Même effet qu'une visite de fiche : statistiques, jeton de roulette, Chrono informé.
    // Le Salon VIP n'est pas mesuré (même règle que useHit) ; en mode fantôme, sendHit n'envoie rien.
    if (countHit && !exhibit.secret) sendHit(`#/fiche/${exhibit.id}`)
    note('visit') // reçu de visite (page « Mes données »)
    window.dispatchEvent(new CustomEvent('musee:visit', { detail: { exhibitId: exhibit.id, room: exhibit.room } }))
  }, [exhibit, countHit])

  useEffect(() => {
    const onKey = (ev) => { if (ev.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const room = exhibit.room === 'secrete' ? 'Salon VIP' : roomName(data?.rooms, exhibit.room)
  const witnesses = witnessesOf(exhibit)
  const steps = parcours?.steps
  const era = eraScope(exhibit.year) // le panneau prend le style de l'époque du tableau

  return (
    <aside {...era} className={`rotonde-panel era-surface${variant === 'static' ? ' is-static card-bristol' : ''}`} aria-labelledby="rotonde-panel-title">
      <div className="rotonde-panel-bar">
        <p className="cote">{exhibit.year} · {room}</p>
        <button type="button" className="button button-ghost" onClick={onClose}>
          <span aria-hidden="true">✕ </span>Fermer<span className="sr-only">{parcours ? ' et quitter la visite guidée' : ' et reprendre la visite'}</span>
        </button>
      </div>
      <div ref={body} className="rotonde-panel-body">
        {parcours && (
          <section className="rotonde-parcours" aria-label="Votre visite guidée">
            <p><strong>Visite guidée</strong> · étape {parcours.index + 1} sur {steps.length} · {steps.length * MINUTES_PER_STEP} min environ</p>
            <progress aria-label="Progression de la visite" value={parcours.index + 1} max={steps.length} />
          </section>
        )}
        <h2 id="rotonde-panel-title" ref={title} tabIndex={-1}>{exhibit.title}</h2>
        <Stamp tone={exhibit.real ? 'ink' : 'red'} tilt={exhibit.real ? -4 : -8}>
          {exhibit.real ? 'Réel — source vérifiée' : 'Souvenir du futur'}
        </Stamp>
        {variant === 'static' && <img className="rotonde-panel-img" src={exhibit.image} alt={exhibit.alt} width="800" height="480" />}
        <p className="lead">{exhibit.summary}</p>
        <h3>Pourquoi c'est une réussite</h3>
        <p>{exhibit.why}</p>
        {exhibit.note && <DossierNote as="h3">{exhibit.note}</DossierNote>}
        {witnesses.length > 0 && (
          <section aria-labelledby="rotonde-temoins">
            <h3 id="rotonde-temoins">Témoins</h3>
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
        <p className="hint">{exhibit.real ? 'Événement réel' : 'Souvenir rapporté de 2046 (fiction)'} · {exhibit.credit}</p>
        {parcours && (
          <nav className="rotonde-parcours-nav" aria-label="Étapes de la visite guidée">
            {parcours.index > 0 && <Link className="button button-ghost" to={parcoursStepLink(steps[parcours.index - 1], steps)}>← Étape précédente</Link>}
            {parcours.index < steps.length - 1
              ? <Link className="button" to={parcoursStepLink(steps[parcours.index + 1], steps)}>Étape suivante →</Link>
              : <Link className="button" to="/livre-or">Terminer au livre d’or →</Link>}
          </nav>
        )}
      </div>
    </aside>
  )
}
