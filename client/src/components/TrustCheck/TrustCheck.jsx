import { useState } from 'react'
import { Link } from 'react-router-dom'
import { getRawHits, postDecision } from '../../api.js'
import { computeTop, diffRanking, simulateAggregateReloads, RULE } from '../../lib/trust.js'
import './trust.css'

const formatDay = (day) => {
  const d = new Date(`${day}T12:00:00`)
  return Number.isNaN(d.getTime()) ? day : d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })
}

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

  const dups = rows ? rows.filter((row) => row.duplicates > 0) : []
  function simulate() {
    const target = officialTop[0]?.exhibit_id || rows?.[0]?.path?.split('/').pop() || 'crispr-2012'
    setRows((r) => simulateAggregateReloads(r || [], target))
    setReplayed(false)
  }

  const before = rows ? computeTop(rows, { dedup: false }) : []
  const after = rows ? computeTop(rows, { dedup: true }) : []
  const diff = diffRanking(before, after)

  async function decide(action) {
    setStatus('')
    try {
      await postDecision({
        anomaly: dups.some((d) => d.simulated) ? 'doublon (rechargement simulé)' : 'doublon (rechargement)',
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
          <p className="hint">Source : table <code>hits</code> (7 derniers jours, pages de fiches). Les données sont regroupées par jour et par fiche.</p>
          {error && <p role="alert">{error}</p>}
          {rows && (
            <details>
              <summary>Voir les données sources ({rows.length} lignes, une par fiche et par jour)</summary>
              <p className="hint trust-legend">
                <strong>Affichages</strong> : chaque ouverture de la fiche, rechargements compris.{' '}
                <strong>Visites</strong> : un visiteur compte une fois par jour (la règle officielle).{' '}
                <span className="trust-dup-key">Ligne surlignée</span> : des rechargements gonflent le compteur brut.
              </p>
              <div className="trust-scroll" tabIndex={0} role="region" aria-label="Données sources du classement">
                <table className="trust-rows">
                  <thead><tr><th scope="col">Jour</th><th scope="col">Fiche</th><th scope="col" className="num">Affichages</th><th scope="col" className="num">Visites</th><th scope="col" className="num">Rechargements</th></tr></thead>
                  <tbody>
                    {rows.slice(0, 100).map((r, i) => {
                      const dup = r.duplicates > 0
                      const id = r.path.split('/').pop()
                      const title = titleOf(id)
                      return (
                        <tr key={i} className={dup ? 'is-dup' : ''}>
                          <td className="nowrap">{formatDay(r.day)}</td>
                          <td>
                            {title !== id ? <Link to={`/fiche/${id}`}>{title}</Link> : <span>{id} <em className="hint">(pièce retirée)</em></span>}
                            {r.simulated && <span className="badge trust-badge">simulé</span>}
                          </td>
                          <td className="num">{r.hits}</td>
                          <td className="num">{r.views}</td>
                          <td className="num">{dup ? <span className="trust-dup">+{r.duplicates}</span> : '—'}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </details>
          )}

          <h3>2. Rejouer une incohérence</h3>
          <p>
            {dups.length > 0
              ? dups.reduce((sum, row) => sum + row.duplicates, 0) + " rechargement(s) détecté(s)."
              : "Aucun doublon dans les données réelles pour l'instant."}
          </p>
          <p>
            <button type="button" className="button button-ghost" disabled={!rows} onClick={simulate}>Simuler 3 rechargements d'une fiche</button>{' '}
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
