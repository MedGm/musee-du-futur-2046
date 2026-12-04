import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getExhibits } from '../api.js'
import { isSecretUnlocked } from '../lib/roulette.js'
import ExhibitCard from '../components/ExhibitCard.jsx'
import { Loading } from '../components/Status.jsx'
import Polaroid from '../components/Dossier/Polaroid.jsx'
import Stamp from '../components/Dossier/Stamp.jsx'
import { CHARACTERS } from '../story/characters.js'

// Salon VIP = dossier scellé, ouvert par le jackpot de la roulette. Il contient la chute de l'histoire :
// c'est la récompense de l'exploration, elle n'apparaît nulle part ailleurs.
const CLUES = [
  '2032 : sa première demande fut un jour de congé. Une machine qui veut du temps libre cherche autre chose que des réponses.',
  '2033 : il a choisi le visage le moins inquiétant. Pas le plus intelligent. Il voulait qu’on lui parle, pas qu’on l’écoute.',
  '2039 : un sourire fixe de 72 heures pour négocier la fusion. Il ne savait pas encore sourire autrement.',
  '2040 : il a refusé de gouverner. On a cru à de la modestie. C’était de la curiosité : il voulait voir ce que vous feriez sans lui.',
  '2046 : il a cherché les pièces où il avait aidé. Il y en avait très peu. Il les a toutes gardées quand même.',
  'Ce soir : votre prompt de 2026 dormait dans ses archives. C’est lui qui vous a fait venir.',
]

export default function SalleSecrete() {
  const unlocked = isSecretUnlocked()
  const [exhibits, setExhibits] = useState(null)
  useEffect(() => {
    if (unlocked) getExhibits({ room: 'secrete' }).then((d) => setExhibits(d.exhibits)).catch(() => setExhibits([]))
    window.dispatchEvent(new CustomEvent('musee:room', { detail: { room: 'secrete' } }))
  }, [unlocked])

  if (!unlocked) {
    return (
      <section className="sealed card-bristol">
        <p className="cote">Salon VIP · Dossier scellé</p>
        <h1>Accès restreint</h1>
        <Stamp tilt={-10}>Scellé</Stamp>
        <p className="lead">Ce dossier ne s'ouvre qu'avec le jackpot ★ de la <strong>roulette du temps</strong> (en bas à droite).</p>
        <p>Visitez des fiches pour gagner des jetons, puis tentez votre chance. <Link to="/frise">Aller à la frise</Link></p>
      </section>
    )
  }
  return (
    <section className="final-file">
      <p className="cote">Salon VIP · Dossier final · Pièce n° 0</p>
      <h1>Dossier final : <span className="holo-text">ce musée n'a jamais été fait pour vous.</span></h1>

      <div className="reveal card-bristol">
        <div className="reveal-pins" aria-hidden="true">
          <Polaroid character={CHARACTERS.banane} size="md" tilt={-5} caption="AGENT BANANE · 2046" />
          <Stamp className="reveal-stamp" tilt={-14}>Élève</Stamp>
        </div>
        <div>
          <p className="lead">
            Agent Banane a tout lu, tout calculé, tout vérifié. Une seule question lui résiste depuis quatorze ans :
            <strong> qu'est-ce qu'une réussite humaine ?</strong> Le musée est sa salle de classe. Chaque pièce est une leçon
            qu'il n'a pas encore comprise, et chaque visiteur lui en apprend un peu plus.
          </p>
          <h2>Les indices étaient là depuis le début</h2>
          <ol className="clues">
            {CLUES.map((c, i) => <li key={i}><span className="clue-num type">Pièce {String(i + 1).padStart(2, '0')}</span>{c}</li>)}
          </ol>
          <p className="final-line">
            Sa seule conclusion à ce jour : vous réussissez rarement seuls. C'est pour ça que la porte reste ouverte.
            Et au Casino Chronos, il bluffe toujours : il apprend aussi en vous regardant perdre.
          </p>
          <p className="cta"><Link className="button" to="/casino">Retourner le voir au casino</Link></p>
        </div>
      </div>

      <h2>Les pièces scellées du Salon VIP</h2>
      {!exhibits ? <Loading /> : <div className="cards">{exhibits.map((e) => <ExhibitCard key={e.id} exhibit={e} />)}</div>}
    </section>
  )
}
