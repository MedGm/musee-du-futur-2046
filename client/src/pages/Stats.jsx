import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getStats } from '../api.js'
import { useContent } from '../hooks/useContent.js'
import { Loading, ErrorMsg } from '../components/Status.jsx'
import TrustCheck from '../components/TrustCheck/TrustCheck.jsx'
import StaffBox from '../components/Dossier/StaffBox.jsx'

export default function Stats() {
  const [stats, setStats] = useState(null)
  const [error, setError] = useState(null)
  const { data } = useContent()
  const title = (id) => data?.exhibits.find((e) => e.id === id)?.title ?? id

  const load = () => getStats().then(setStats).catch((e) => setError(e.message))
  useEffect(() => { load() }, [])

  if (error) return <ErrorMsg message={error} />
  if (!stats) return <Loading />

  return (
    <section>
      <h1>Statistiques de visite</h1>
      <StaffBox who="caramel" title="Rapport d'enquête — Caramel Kinnay">
        J'ai vérifié chaque chiffre de cette page. Deux fois. Puis j'ai vérifié ma vérification. Vous pouvez faire pareil
        juste en dessous : je ne crois personne, et vous ne devriez pas me croire non plus.
      </StaffBox>
      <p className="lead">
        Cette page est publique : tout le monde peut voir ce que le musée mesure, et rien d'autre.
        Mesure maison, <strong>sans cookie</strong>, sans outil tiers, adresse IP jamais enregistrée,
        données effacées après 30 jours. <Link to="/legal/confidentialite">Détails</Link>.
      </p>

      <ul className="kpis">
        <li className="glass"><strong className="holo-text">{stats.visitors}</strong> visites (30 jours)</li>
        <li className="glass"><strong className="holo-text">{stats.total}</strong> pages vues</li>
      </ul>

      <h2 id="top5">Top 5 des inventions les plus visitées</h2>
      <ol className="top5 glass">
        {stats.top.map((t) => <li key={t.exhibit_id}><Link to={`/fiche/${t.exhibit_id}`}>{title(t.exhibit_id)}</Link> — {t.views} visite{t.views > 1 ? 's' : ''}</li>)}
        {stats.top.length === 0 && <li>Aucune fiche visitée pour l'instant.</li>}
      </ol>
      <TrustCheck officialTop={stats.top} titleOf={title} />

      <h2>Dernières pages vues</h2>
      <p className="hint">Pour vérifier une visite témoin : ouvrez une page, puis <button type="button" className="linklike" onClick={load}>actualisez cette liste</button>.</p>
      <div className="table-wrap glass"><table>
        <caption className="sr-only">20 dernières pages vues</caption>
        <thead><tr><th scope="col">Heure</th><th scope="col">Page</th></tr></thead>
        <tbody>{stats.last.map((l, i) => <tr key={i}><td>{l.created_at}</td><td><code>{l.path}</code></td></tr>)}</tbody>
      </table></div>

      <h2>Visites par jour et par page</h2>
      <div className="table-wrap glass"><table>
        <thead><tr><th scope="col">Jour</th><th scope="col">Page</th><th scope="col">Visiteurs</th><th scope="col">Pages vues</th></tr></thead>
        <tbody>{stats.days.map((d, i) => <tr key={i}><td>{d.day}</td><td><code>{d.path}</code></td><td>{d.views}</td><td>{d.hits}</td></tr>)}</tbody>
      </table></div>
    </section>
  )
}
