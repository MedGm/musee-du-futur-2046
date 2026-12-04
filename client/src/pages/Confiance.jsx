import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getDecisions } from '../api.js'
import { Loading, ErrorMsg } from '../components/Status.jsx'
import StaffBox from '../components/Dossier/StaffBox.jsx'
import { useContent } from '../hooks/useContent.js'

const when = (at) => {
  const d = new Date(String(at).replace(' ', 'T'))
  return Number.isNaN(d.getTime()) ? at : d.toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' })
}

export default function Confiance() {
  const [list, setList] = useState(null)
  const [error, setError] = useState(null)
  const { data } = useContent()
  const title = (id) => (id ? data?.exhibits.find((e) => e.id === id)?.title ?? id : '—')
  useEffect(() => { getDecisions().then((d) => setList(d.decisions)).catch((e) => setError(e.message)) }, [])

  return (
    <section>
      <h1>Journal des décisions</h1>
      <StaffBox who="banane" title="Note du conservateur — Agent Banane">
        Chaque correction est consignée, avec son motif. Même les miennes. Surtout les miennes.
      </StaffBox>
      <p className="lead">
        Chaque fois qu'un visiteur examine le <Link to="/stats#top5">Top 5</Link> et décide d'appliquer une correction
        ou de laisser une anomalie à vérifier, son choix et son motif sont conservés ici.
      </p>
      {error && <ErrorMsg message={error} />}
      {!list && !error && <Loading />}
      {list?.length === 0 && <p>Aucune décision pour l'instant.</p>}
      {list?.length > 0 && (
        <div className="table-wrap glass"><table>
          <thead><tr><th scope="col">Date</th><th scope="col">Scénario</th><th scope="col">Décision</th><th scope="col">Motif</th><th scope="col">N°1 initial → corrigé</th></tr></thead>
          <tbody>
            {list.map((d) => (
              <tr key={d.id}>
                <th scope="row" className="nowrap">{when(d.created_at)}</th>
                <td>{d.anomaly}</td>
                <td>{d.action === 'apply' ? <><span aria-hidden="true">✔ </span>Correction acceptée</> : <><span aria-hidden="true">⏸ </span>Laissée à vérifier</>}</td>
                <td>{d.reason}</td>
                <td>{title(d.before?.[0]?.exhibit_id)} → {title(d.after?.[0]?.exhibit_id)}</td>
              </tr>
            ))}
          </tbody>
        </table></div>
      )}
    </section>
  )
}
