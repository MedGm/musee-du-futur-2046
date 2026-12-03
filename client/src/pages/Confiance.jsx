import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getDecisions } from '../api.js'
import { Loading, ErrorMsg } from '../components/Status.jsx'
import StaffBox from '../components/Dossier/StaffBox.jsx'

export default function Confiance() {
  const [list, setList] = useState(null)
  const [error, setError] = useState(null)
  useEffect(() => { getDecisions().then((d) => setList(d.decisions)).catch((e) => setError(e.message)) }, [])

  return (
    <section>
      <h1>Journal des décisions</h1>
      <StaffBox who="caramel" title="Note de l'enquêteur — Caramel Kinnay">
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
          <thead><tr><th scope="col">Date</th><th scope="col">Anomalie</th><th scope="col">Décision</th><th scope="col">Motif</th><th scope="col">N°1 avant → après</th></tr></thead>
          <tbody>
            {list.map((d) => (
              <tr key={d.id}>
                <td>{d.created_at}</td>
                <td>{d.anomaly}</td>
                <td>{d.action === 'apply' ? 'Correction appliquée' : 'Laissée à vérifier'}</td>
                <td>{d.reason}</td>
                <td>{d.before?.[0]?.exhibit_id ?? '—'} → {d.after?.[0]?.exhibit_id ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table></div>
      )}
    </section>
  )
}
