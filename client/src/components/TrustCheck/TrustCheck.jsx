import { useState } from 'react'
import { Link } from 'react-router-dom'
import { getRawHits, postDecision } from '../../api.js'
import { computeTop, findDuplicates, diffRanking, simulateReloads, RULE } from '../../lib/trust.js'
import './trust.css'

// Défi Data Detective : depuis le Top 5 affiché, (1) voir la règle et les données sources,
// (2) rejouer une incohérence et comparer avant/après, (3) appliquer ou laisser à vérifier, avec motif tracé.
export default function TrustCheck({ officialTop, titleOf }) {
  const [open, setOpen] = useState(false)
  const [rows, setRows] = useState(null)
  const [error, setError] = useState(null)
  const [replayed, setReplayed] = useState(false)
  const [reason, setReason] = useState('')
  const [status, setStatus] = useState('')

  async function toggle() {
    const next = !open
    setOpen(next)
    if (next && !rows) {
      try { setRows((await getRawHits()).rows) } catch (e) { setError(e.message) }
    }
  }

  const dups = rows ? findDuplicates(rows) : []
  function simulate() {
    const target = officialTop[0]?.exhibit_id || rows?.[0]?.path?.split('/').pop() || 'crispr-2012'
    setRows((r) => simulateReloads(r || [], target, 3))
    setReplayed(false)
  }

  const before = rows ? computeTop(rows, { dedup: false }) : []
  const after = rows ? computeTop(rows, { dedup: true }) : []
  const diff = diffRanking(before, after)

  async function decide(action) {
    setStatus('')
    try {
      await postDecision({
        anomaly: dups.some((d) => d.visit_hash === 'simulation') ? 'doublon (rechargement simulé)' : 'doublon (rechargement)',
        action, reason, before, after,
      })
      setReason('')
      setStatus(action === 'apply' ? 'Correction appliquée et tracée dans le journal.' : 'Anomalie laissée à vérifier, décision tracée dans le journal.')
    } catch (e) {
      setStatus(e.message)
    }
  }

  return (
    <div className="trust">
      <button type="button" className="button button-ghost" aria-expanded={open} aria-controls="trust-panel" onClick={toggle}>
        🔍 Peut-on s'y fier ?
      </button>
      {open && (
        <div id="trust-panel" className="trust-panel glass">
          <h3>1. D'où vient ce classement ?</h3>
          <p><strong>Règle de calcul :</strong> {RULE}</p>
          <p className="hint">Source : table <code>hits</code> (7 derniers jours, pages de fiches). L'identifiant de visite est tronqué : il sert seulement à repérer les doublons.</p>
          {error && <p role="alert">{error}</p>}
          {rows && (
            <details>
              <summary>Voir les {rows.length} lignes brutes</summary>
              <table>
                <thead><tr><th scope="col">Quand</th><th scope="col">Fiche</th><th scope="col">Visite</th></tr></thead>
                <tbody>
                  {rows.slice(0, 100).map((r) => {
                    const dup = dups.some((d) => d.visit_hash === r.visit_hash && d.path === r.path && d.day === r.day)
                    return (
                      <tr key={r.id} className={dup ? 'is-dup' : ''}>
                        <td>{r.created_at}</td><td><code>{r.path}</code></td>
                        <td><code>{r.visit_hash}</code>{dup && <span className="badge badge-warn"> doublon</span>}{r.simulated && <span className="badge"> simulé</span>}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </details>
          )}

          <h3>2. Rejouer une incohérence</h3>
          <p>
            {dups.length > 0
              ? `${dups.length} visite(s) comptée(s) plusieurs fois (rechargement de page). Exemple : ${dups[0].path}, compté ${dups[0].count} fois pour une seule visite.`
              : "Aucun doublon dans les données réelles pour l'instant."}
          </p>
          <p>
            <button type="button" className="button button-ghost" onClick={simulate}>Simuler 3 rechargements d'une fiche</button>{' '}
            <button type="button" className="button" disabled={!rows} onClick={() => setReplayed(true)}>Comparer avant / après correction</button>
          </p>

          {replayed && (
            <>
              <table className="trust-diff">
                <caption>Comptage brut (chaque rechargement compte) vs corrigé (une visite = une fois)</caption>
                <thead><tr><th scope="col">Fiche</th><th scope="col">Rang brut</th><th scope="col">Vues brutes</th><th scope="col">Rang corrigé</th><th scope="col">Vues corrigées</th></tr></thead>
                <tbody>
                  {diff.map((d) => (
                    <tr key={d.exhibit_id} className={d.before_rank !== d.after_rank ? 'is-changed' : ''}>
                      <td>{titleOf(d.exhibit_id)}</td>
                      <td>{d.before_rank ?? '—'}</td><td>{d.before_views}</td>
                      <td>{d.after_rank ?? '—'}</td><td>{d.after_views}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <h3>3. Votre décision</h3>
              <label htmlFor="trust-reason">Motif (obligatoire, 3 à 300 caractères)</label>
              <textarea id="trust-reason" rows={2} maxLength={300} value={reason} onChange={(e) => setReason(e.target.value)} />
              <p>
                <button type="button" className="button" disabled={reason.trim().length < 3} onClick={() => decide('apply')}>Appliquer la correction</button>{' '}
                <button type="button" className="button button-ghost" disabled={reason.trim().length < 3} onClick={() => decide('defer')}>Laisser l'anomalie à vérifier</button>
              </p>
            </>
          )}
          <p role="status" className="hint">{status}</p>
          <p><Link to="/confiance">Voir le journal des décisions</Link></p>
        </div>
      )}
    </div>
  )
}
