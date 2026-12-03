import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getExhibits } from '../api.js'
import { isSecretUnlocked } from '../lib/roulette.js'
import ExhibitCard from '../components/ExhibitCard.jsx'
import { Loading } from '../components/Status.jsx'
import Polaroid from '../components/Dossier/Polaroid.jsx'
import Stamp from '../components/Dossier/Stamp.jsx'
import { CHARACTERS } from '../story/characters.js'

// Salon VIP = dossier scellé, ouvert par le jackpot de la roulette. Il contient le twist du Dossier 2046 :
// c'est la récompense de l'exploration, il n'apparaît nulle part ailleurs.
const CLUES = [
  'Agent Banane et Uoilas sont les deux seuls personnages du dossier en noir et blanc pur.',
  'Le sourire fixe de 72 heures pendant la négociation de la fusion, en 2039 : c’était un masque.',
  'Pourquoi une banane ? C’est le seul costume conforme au RGPD : aucun visage visible, donc aucune donnée biométrique.',
  'L’enquête de Caramel concluait à « 97,3 % banane ». Les 2,7 % restants, c’était Uoilas.',
  'Le visage flou sur la Lune, en 2045 : Uoilas était monté rendre visite à son stagiaire préféré.',
  'Le prompt que vous avez tapé ce soir ? C’est lui qui l’a lu. Et c’est lui qui vous a répondu en vous envoyant en 2046.',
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
      <h1>Dossier final : <span className="holo-text">l'AGI n'a jamais existé.</span></h1>

      <div className="reveal card-bristol">
        <div className="reveal-pins" aria-hidden="true">
          <Polaroid character={CHARACTERS.banane} size="md" tilt={-5} caption="« L'AGI », 2033" />
          <Polaroid character={CHARACTERS.uoilas} size="md" tilt={6} caption="U. EPPILIPH, 2032" />
          <Stamp className="reveal-stamp" tilt={-14}>Même personne</Stamp>
        </div>
        <div>
          <p className="lead">
            En 2032, Uoilas Eppiliph n'a pas réussi à automatiser ses formulaires RGPD. Plutôt que de l'avouer, il a annoncé
            « l'AGI » au monde entier… puis il a enfilé un costume de banane. Pendant quatorze ans, il a répondu <strong>à la main</strong> à
            chaque prompt de la planète.
          </p>
          <h2>Les indices étaient là depuis le début</h2>
          <ol className="clues">
            {CLUES.map((c, i) => <li key={i}><span className="clue-num type">Pièce {String(i + 1).padStart(2, '0')}</span>{c}</li>)}
          </ol>
          <p className="final-line">Le croupier du Casino Chronos bluffe depuis le début de votre visite. Vous savez maintenant qui tient les cartes.</p>
          <p className="cta"><Link className="button" to="/casino">Retourner le voir au casino</Link></p>
        </div>
      </div>

      <h2>Les pièces scellées du Salon VIP</h2>
      {!exhibits ? <Loading /> : <div className="cards">{exhibits.map((e) => <ExhibitCard key={e.id} exhibit={e} />)}</div>}
    </section>
  )
}
