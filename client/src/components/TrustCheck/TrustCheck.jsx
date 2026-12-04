import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { getRawHits, postDecision } from '../../api.js'
import {
  computeTop, describeChanges, detectAnomalies, diffRanking, moveOf, replay, today, MOTIFS, NOTE_MAX, RULE, SCENARIOS,
} from '../../lib/trust.js'
import './trust.css'

const formatDay = (day) => {
  const d = new Date(`${day}T12:00:00`)
  return Number.isNaN(d.getTime()) ? String(day) : d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: day > today() ? 'numeric' : undefined })
}

// Repère de chaque mouvement : une icône ET un mot, pour ne pas reposer sur la couleur seule.
const MOVE = {
  up: ['▲', 'monte'], down: ['▼', 'descend'], out: ['✕', 'sort'], in: ['＋', 'entre'], count: ['≈', 'total corrigé'], same: ['=', 'inchangé'],
}
const ISSUE = { doublon: 'doublon', 'donnee-manquante': 'fiche inconnue', 'valeur-incoherente': 'valeur incohérente' }

/**
 * Défi Data Detective, sous le Top 5 de /stats. Le bouton « Peut-on s'y fier ? » ouvre une boîte de dialogue :
 * 1. la règle et les données sources ; 2. trois scénarios d'incohérence à rejouer (et la détection sur les vraies données) ;
 * 3. classement initial et corrigé côte à côte ; 4. décision avec motif, tracée dans le journal (#/confiance).
 */
export default function TrustCheck({ officialTop, titleOf, exhibits = [] }) {
  const dialog = useRef(null)
  const opener = useRef(null)
  const heading = useRef(null)
  const motifField = useRef(null)
  const [real, setReal] = useState(null) // lignes sources réelles
  const [error, setError] = useState(null)
  const [scenario, setScenario] = useState('doublon')
  const [played, setPlayed] = useState(null) // id du scénario rejoué, ou null = données réelles
  const [motif, setMotif] = useState('')
  const [note, setNote] = useState('')
  const [formError, setFormError] = useState('')
  const [status, setStatus] = useState('')
  const [sending, setSending] = useState(false)

  const known = useMemo(() => new Set(exhibits.map((e) => e.id)), [exhibits])
  const day = today()
  const target = officialTop[0]?.exhibit_id ?? exhibits[0]?.id ?? 'crispr-2012'
  const topIds = new Set(officialTop.map((t) => t.exhibit_id))
  const other = exhibits.find((e) => !e.secret && !topIds.has(e.id))?.id ?? 'falcon9-2015'

  const rows = useMemo(() => (real && played ? replay(played, real, { target, other, day }) : real ?? []), [real, played, target, other, day])
  const realIssues = useMemo(() => detectAnomalies(real ?? [], known, day), [real, known, day])
  const issueCount = Object.values(realIssues).reduce((n, l) => n + l.length, 0)
  const before = computeTop(rows, { fix: false, known, day })
  const after = computeTop(rows, { fix: true, known, day })
  const diff = diffRanking(before, after)
  const changes = describeChanges(diff, titleOf)
  // Scénario tracé : celui rejoué, sinon la première anomalie réelle trouvée.
  const traced = played ?? Object.keys(realIssues).find((k) => realIssues[k].length > 0) ?? 'doublon'

  async function open() {
    setStatus('')
    dialog.current?.showModal()
    heading.current?.focus()
    if (!real) {
      try { setReal((await getRawHits()).rows) } catch (e) { setError(e.message) }
    }
  }
  function close() { dialog.current?.close() }

  async function decide(action) {
    setStatus('')
    if (!motif) { setFormError('Choisissez un motif dans la liste.'); motifField.current?.focus(); return }
    if (motif === 'autre' && note.trim().length < 3) { setFormError('Précisez le motif « Autre » (3 caractères au moins).'); return }
    setFormError('')
    setSending(true)
    try {
      await postDecision({ scenario: traced, simulated: Boolean(played), action, motif, note: note.trim(), before, after })
      setMotif(''); setNote('')
      setStatus(action === 'apply' ? 'Correction acceptée et tracée dans le journal.' : 'Anomalie laissée à vérifier, décision tracée dans le journal.')
    } catch (e) {
      setStatus(e.message)
    } finally {
      setSending(false)
    }
  }

  const rank = (list) => (
    <ol className="trust-rank">
      {list.map((t, i) => (
        <li key={t.exhibit_id}>
          <span className="trust-rank-n" aria-hidden="true">{i + 1}.</span>
          <span className="trust-rank-title">{titleOf(t.exhibit_id)}</span>
          <span className="num">{t.views}<span className="sr-only"> {t.views > 1 ? 'visites' : 'visite'}</span></span>
        </li>
      ))}
      {list.length === 0 && <li className="hint">Aucune fiche.</li>}
    </ol>
  )

  return (
    <div className="trust">
      <button ref={opener} type="button" className="button button-ghost" aria-haspopup="dialog" onClick={open}>
        <span aria-hidden="true">🔍 </span>Peut-on s'y fier ?
      </button>
      <dialog ref={dialog} className="trust-dialog card-bristol" aria-labelledby="trust-title" onClose={() => opener.current?.focus()}>
        <div className="trust-head">
          <h2 id="trust-title" ref={heading} tabIndex={-1}>Peut-on se fier au Top 5 ?</h2>
          <button type="button" className="button button-ghost" onClick={close}><span aria-hidden="true">✕ </span>Fermer</button>
        </div>
        <div className="trust-panel">
          <section aria-labelledby="trust-s1">
            <h3 id="trust-s1">1. D'où vient ce classement ?</h3>
            <p><strong>Règle de calcul :</strong> {RULE}</p>
            <p className="hint">
              Source : table <code>hits</code>, regroupée par jour et par fiche (l'identifiant des visiteurs ne sort jamais du serveur).{' '}
              <a href="api/stats.php?raw=exhibits" target="_blank" rel="noopener">Ouvrir les données brutes (JSON)<span className="sr-only"> dans un nouvel onglet</span></a>
            </p>
            {error && <p role="alert">{error}</p>}
            {!real && !error && <p className="hint" role="status">Chargement des données sources…</p>}
            {real && (
              <details>
                <summary>Voir le tableau des données sources ({rows.length} lignes{played ? ', dont des lignes rejouées' : ''})</summary>
                <p className="hint trust-legend">
                  <strong>Affichages</strong> : chaque ouverture de la fiche, rechargements compris.{' '}
                  <strong>Visites</strong> : un visiteur compte une fois par jour (la règle). La colonne <strong>Anomalie</strong> dit ce qui cloche.
                </p>
                <div className="trust-scroll" tabIndex={0} role="region" aria-label="Données sources du classement">
                  <table className="trust-rows">
                    <thead><tr>
                      <th scope="col">Jour</th><th scope="col">Fiche</th><th scope="col" className="num">Affichages</th>
                      <th scope="col" className="num">Visites</th><th scope="col">Anomalie</th>
                    </tr></thead>
                    <tbody>
                      {rows.slice(0, 120).map((r, i) => {
                        const id = r.path.split('/').pop()
                        const issues = detectAnomalies([r], known, day)
                        const found = Object.keys(issues).filter((k) => issues[k].length)
                        return (
                          <tr key={i} className={found.length ? 'is-dup' : ''}>
                            <th scope="row" className="nowrap">{formatDay(r.day)}</th>
                            <td>
                              {known.has(id) ? <Link to={`/fiche/${id}`}>{titleOf(id)}</Link> : <code>{r.path}</code>}
                              {r.simulated && <span className="badge trust-badge">rejoué</span>}
                            </td>
                            <td className="num">{r.hits}</td>
                            <td className="num">{r.views}</td>
                            <td>{found.length ? <span className="trust-dup">⚠ {found.map((k) => ISSUE[k]).join(', ')}{r.hits > r.views && found.includes('doublon') ? ` (+${r.hits - r.views})` : ''}</span> : '—'}</td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </details>
            )}
          </section>

          <section aria-labelledby="trust-s2">
            <h3 id="trust-s2">2. Rejouer une incohérence</h3>
            <p>
              <strong>Sur les vraies données : </strong>
              {!real ? '…' : issueCount === 0
                ? 'aucune anomalie détectée.'
                : SCENARIOS.filter((s) => realIssues[s.id].length).map((s) => `${realIssues[s.id].length} ligne${realIssues[s.id].length > 1 ? 's' : ''} « ${s.label.toLowerCase()} »`).join(', ') + ' ; le Top 5 officiel les corrige déjà.'}
            </p>
            <fieldset className="trust-scenarios">
              <legend>Choisissez un scénario à rejouer</legend>
              {SCENARIOS.map((s) => (
                <label key={s.id} className="trust-scenario">
                  <input type="radio" name="trust-scenario" value={s.id} checked={scenario === s.id} onChange={() => setScenario(s.id)} />
                  <span><strong>{s.label}</strong> — {s.explain}</span>
                </label>
              ))}
            </fieldset>
            <p>
              <button type="button" className="button" disabled={!real} onClick={() => { setPlayed(scenario); setStatus('') }}>Rejouer ce scénario</button>{' '}
              {played && <button type="button" className="button button-ghost" onClick={() => setPlayed(null)}>Revenir aux données réelles</button>}
            </p>
            <p role="status" className="hint">
              {played ? `Scénario « ${SCENARIOS.find((s) => s.id === played).label} » rejoué : lignes ajoutées, marquées « rejoué », jamais enregistrées.` : ''}
            </p>
          </section>

          <section aria-labelledby="trust-s3">
            <h3 id="trust-s3">3. Classement initial et classement corrigé</h3>
            <div className="trust-compare">
              <div>
                <h4>Initial <span className="hint">(chaque affichage compte, aucune ligne écartée)</span></h4>
                {rank(before)}
              </div>
              <div>
                <h4>Corrigé <span className="hint">(la règle ci-dessus)</span></h4>
                {rank(after)}
              </div>
            </div>
            <table className="trust-diff">
              <caption>Ce qui change, fiche par fiche</caption>
              <thead><tr><th scope="col">Fiche</th><th scope="col">Rang initial</th><th scope="col">Rang corrigé</th><th scope="col">Changement</th></tr></thead>
              <tbody>
                {diff.map((d) => {
                  const [icon, word] = MOVE[moveOf(d)]
                  return (
                    <tr key={d.exhibit_id} className={moveOf(d) === 'same' ? '' : 'is-changed'}>
                      <th scope="row">{titleOf(d.exhibit_id)}</th>
                      <td>{d.before_rank ?? 'hors Top 5'}</td>
                      <td>{d.after_rank ?? 'hors Top 5'}</td>
                      <td><span aria-hidden="true">{icon} </span>{word}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            <ul className="trust-changes">
              {changes.length ? changes.map((c) => <li key={c}>{c}</li>) : <li>Aucun changement : le classement brut et le classement corrigé sont identiques.</li>}
            </ul>
          </section>

          <section aria-labelledby="trust-s4">
            <h3 id="trust-s4">4. Votre décision</h3>
            <p className="hint">Scénario tracé : <strong>{SCENARIOS.find((s) => s.id === traced).label}</strong>{played ? ' (rejoué)' : ' (données réelles)'}.</p>
            <form onSubmit={(e) => e.preventDefault()} noValidate>
              <label htmlFor="trust-motif">Motif <span className="hint">(obligatoire)</span></label>
              <select id="trust-motif" ref={motifField} value={motif} required aria-invalid={Boolean(formError && !motif)}
                aria-describedby="trust-form-error" onChange={(e) => { setMotif(e.target.value); setFormError('') }}>
                <option value="">— Choisir un motif —</option>
                {MOTIFS.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
              </select>
              <label htmlFor="trust-note">Précision <span className="hint">({motif === 'autre' ? 'obligatoire' : 'facultative'}, {NOTE_MAX} caractères au plus)</span></label>
              <textarea id="trust-note" rows={2} maxLength={NOTE_MAX} value={note} aria-describedby="trust-note-count" onChange={(e) => setNote(e.target.value)} />
              <p id="trust-note-count" className="hint">{note.length} / {NOTE_MAX}</p>
              <p id="trust-form-error" role="alert" className="trust-error">{formError}</p>
              <p>
                <button type="button" className="button" disabled={sending || !real} onClick={() => decide('apply')}>Accepter la correction</button>{' '}
                <button type="button" className="button button-ghost" disabled={sending || !real} onClick={() => decide('defer')}>Laisser à vérifier</button>
              </p>
            </form>
            <p role="status">{status}</p>
            <p><Link to="/confiance">Voir le journal des décisions</Link></p>
          </section>
        </div>
      </dialog>
    </div>
  )
}
