import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getExhibits } from '../api.js'
import { isSecretUnlocked } from '../lib/roulette.js'
import ExhibitCard from '../components/ExhibitCard.jsx'
import { Loading } from '../components/Status.jsx'

export default function SalleSecrete() {
  const unlocked = isSecretUnlocked()
  const [exhibits, setExhibits] = useState(null)
  useEffect(() => {
    if (unlocked) getExhibits({ room: 'secrete' }).then((d) => setExhibits(d.exhibits)).catch(() => setExhibits([]))
    window.dispatchEvent(new CustomEvent('musee:room', { detail: { room: 'secrete' } }))
  }, [unlocked])

  if (!unlocked) {
    return (
      <section>
        <h1>🔒 Salle secrète</h1>
        <p>Cette porte ne s'ouvre qu'avec le jackpot de la <strong>roulette du temps</strong> (en bas à droite).</p>
        <p>Visitez des fiches pour gagner des jetons, puis tentez votre chance. <Link to="/frise">Aller à la frise</Link></p>
      </section>
    )
  }
  return (
    <section>
      <h1>🗝️ Salle secrète</h1>
      <p className="lead">Bravo, joueur du futur. Peu de visiteurs voient ces pièces.</p>
      {!exhibits ? <Loading /> : <div className="cards">{exhibits.map((e) => <ExhibitCard key={e.id} exhibit={e} />)}</div>}
    </section>
  )
}
