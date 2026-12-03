import { Link } from 'react-router-dom'
import { useContent } from '../hooks/useContent.js'
import ShareButtons from '../components/ShareButtons.jsx'
import YearCounter from '../components/YearCounter.jsx'
import HoloRing from '../components/HoloRing.jsx'

export default function Hall() {
  const { data } = useContent()
  const rooms = data?.rooms.filter((r) => r.id !== 'secrete') ?? []
  const count = (id) => data?.exhibits.filter((e) => e.room === id).length ?? 0

  return (
    <>
      <section className="hero">
        <div>
          <p className="kicker">Nuit de l'Info 2026 · 20ᵉ édition</p>
          <h1>
            Le Musée du Futur
            <span className="holo-text">2006 — 2046</span>
          </h1>
          <p className="lead">
            Vous avez tapé n'importe quoi dans le prompt d'une IA obscure… et vous voilà de retour de 2046.
            Vos souvenirs du futur s'effacent déjà : ce musée les garde pour vous. Quarante ans de réussites
            de l'Humanité, celles qu'on a vécues et celles qui nous attendent.
          </p>
          <p className="cta">
            <Link className="button" to="/frise">Lancer le voyage ▸</Link>
            <Link className="button button-ghost" to="/casino">🎰 Casino Chronos</Link>
            <Link className="button button-ghost" to="/livre-or">Livre d'or</Link>
          </p>
        </div>
        <HoloRing>
          <YearCounter />
          <small>Destination atteinte</small>
        </HoloRing>
      </section>

      <section aria-labelledby="salles-titre">
        <h2 id="salles-titre"><span className="holo-text">Les salles</span></h2>
        <ul className="rooms">
          {rooms.map((r) => (
            <li key={r.id}>
              <Link to={`/salle/${r.id}`} className={`room-tile glass room-${r.id}`}>
                <strong>{r.name}</strong>
                <span>{r.intro}</span>
                <span className="room-count">{count(r.id)} pièces exposées</span>
              </Link>
            </li>
          ))}
          <li>
            <Link to="/salle-secrete" className="room-tile glass" style={{ '--c': '#ff4fd8' }}>
              <strong>🔒 Salon VIP</strong>
              <span>Ouvert uniquement par le jackpot de la roulette du temps.</span>
              <span className="room-count">accès restreint</span>
            </Link>
          </li>
        </ul>
      </section>

      <section aria-labelledby="visite-titre" className="howto glass">
        <h2 id="visite-titre">Comment visiter</h2>
        <ul>
          <li><strong>Chrono</strong>, votre guide venu de 2046 (en bas à gauche), répond à vos questions sur chaque salle. Vous pouvez le faire taire à tout moment.</li>
          <li>Chaque fiche visitée vous rapporte un <strong>jeton</strong> et devient une <strong>carte</strong> de votre collection.</li>
          <li>Misez vos jetons au <Link to="/casino"><strong>Casino Chronos</strong></Link> : démasquez les bluffs du croupier IA, abattez une main de cartes-inventions et recevez la Une de votre 2046. Aucun argent réel.</li>
          <li>La <strong>roulette du temps</strong> (en bas à droite) tire une invention au hasard ; son jackpot ouvre le Salon VIP.</li>
          <li>Ce musée ne dépose aucun cookie et ne vous piste pas : <Link to="/stats">ses statistiques sont publiques</Link>.</li>
        </ul>
      </section>

      <ShareButtons title="Le Musée du Futur 2006–2046" />
    </>
  )
}
