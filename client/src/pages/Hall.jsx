import { Link } from 'react-router-dom'
import { useContent } from '../hooks/useContent.js'
import ShareButtons from '../components/ShareButtons.jsx'

export default function Hall() {
  const { data } = useContent()
  const rooms = data?.rooms.filter((r) => r.id !== 'secrete') ?? []
  return (
    <>
      <section className="hero">
        <p className="kicker">Nuit de l'Info 2026 — 20ᵉ édition</p>
        <h1>Le Musée du Futur <span>2006 – 2046</span></h1>
        <p className="lead">
          Vous avez tapé n'importe quoi dans le prompt d'une IA obscure… et vous voilà revenu de 2046.
          Vos souvenirs du futur s'effacent déjà : ce musée les garde pour vous. Quarante ans de réussites
          de l'Humanité, des vraies et de celles qui nous attendent.
        </p>
        <p className="cta">
          <Link className="button" to="/frise">Commencer la visite par la frise</Link>
          <Link className="button button-ghost" to="/livre-or">Lire le livre d'or</Link>
        </p>
      </section>

      <section aria-labelledby="salles-titre">
        <h2 id="salles-titre">Les salles</h2>
        <ul className="rooms">
          {rooms.map((r) => (
            <li key={r.id}>
              <Link to={`/salle/${r.id}`} className={`room-tile room-${r.id}`}>
                <strong>{r.name}</strong>
                <span>{r.intro}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="visite-titre" className="howto">
        <h2 id="visite-titre">Comment visiter</h2>
        <ul>
          <li><strong>Chrono</strong>, votre guide venu de 2046, répond à vos questions sur chaque salle. Vous pouvez le faire taire à tout moment.</li>
          <li>Chaque fiche visitée vous rapporte un <strong>jeton</strong> pour la <strong>roulette du temps</strong>. Le jackpot ouvre la salle secrète.</li>
          <li>Ce musée ne dépose aucun cookie et ne vous piste pas. <Link to="/legal/confidentialite">Voir comment</Link>.</li>
        </ul>
      </section>

      <ShareButtons title="Le Musée du Futur 2006–2046" />
    </>
  )
}
