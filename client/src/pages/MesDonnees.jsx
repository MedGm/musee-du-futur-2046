import { useState } from 'react'
import { Link } from 'react-router-dom'
import { KEYS, choice, persistedData, privacyStorage, savesProgress, setProgressChoice, toggleGhost } from '../lib/privacyStorage.js'
import { clearVisit, receipt, useVisit } from '../lib/visitPrivacy.js'
import { getEraYear, setEraYear } from '../lib/era.js'
import { PrivacyChecks, PrivacyStories } from '../components/PrivacyLab.jsx'
import { LEGAL } from '../legal.js'

function download(name, body, type) {
  const url = URL.createObjectURL(new Blob([body], { type }))
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function Receipt({ counts }) {
  const items = receipt(counts)
  function save() {
    const lines = items.map(([label, count]) => label + ' — ' + count)
    download('recu-musee-2046.txt', ['Musée du Futur · Reçu de visite', new Date().toLocaleString('fr-FR'),
      'Depuis le chargement ou le dernier effacement du journal.', '', ...lines].join('\n'), 'text/plain;charset=utf-8')
  }
  return <section className="privacy-panel privacy-receipt">
    <p className="cote">Musée du Futur · 2046</p>
    <h2>Reçu de visite</h2>
    <dl className="privacy-values">{items.map(([label, count]) => <div key={label}><dt>{label}</dt><dd>{count}</dd></div>)}</dl>
    <p className="hint">Depuis le chargement de cet onglet ou le dernier effacement du journal.</p>
    <button type="button" className="linklike" onClick={save}>Télécharger mon reçu (.txt)</button>
  </section>
}

export default function MesDonnees() {
  const [status, setStatus] = useState('')
  const { ghost, journal, counts, sessionAvailable } = useVisit()
  const entries = Object.entries(persistedData())
  function choose(accepted) {
    const saved = setProgressChoice(accepted)
    setStatus(saved ? accepted ? 'Sauvegarde activée.' : 'Sauvegarde désactivée.' : 'Le navigateur a bloqué une modification du stockage.')
  }
  function erase(key) {
    if (key) privacyStorage.removeItem(key)
    else [...KEYS, choice].forEach((entry) => privacyStorage.removeItem(entry))
    location.reload()
  }
  function switchMode() {
    toggleGhost()
    setStatus('')
    setEraYear(getEraYear(), false)
  }
  return <section className="passport">
    <p className="cote">Archives personnelles · TryCatch</p>
    <h1>Passeport numérique</h1>
    <section className="privacy-mode" data-ghost={ghost}>
      <div>
        <h2>{ghost ? 'Mode Fantôme actif' : 'Mode Fantôme'}</h2>
        <p>Suspendez la mesure d’audience et les appels IA de cet onglet. Chrono et le casino fonctionnent alors localement. Les gains et les réglages temporaires disparaissent à la sortie du mode ou au rechargement.</p>
        <p className="hint">L’hébergeur reçoit toujours les demandes de pages. Les publications volontaires restent publiques.</p>
      </div>
      <button className="button" aria-pressed={ghost} onClick={switchMode}>{ghost ? 'Quitter le mode Fantôme' : 'Activer le mode Fantôme'}</button>
      {!sessionAvailable && <p role="alert">Le navigateur bloque le stockage de session. Vérifiez le mode après rechargement.</p>}
    </section>
    <div className="privacy-grid">
      <section className="glass privacy-panel">
        <h2>Journal en direct</h2>
        <p className="hint">Les 80 dernières opérations suivies par le musée restent en mémoire, sans le texte de vos questions ni vos adresses de pages.</p>
        <ol className="privacy-log" tabIndex={0} aria-label="Opérations de la visite">
          {journal.map((item, i) => <li key={i}><time>{new Date(item.at).toLocaleTimeString('fr-FR')}</time>{item.label}</li>)}
        </ol>
        {journal.length === 0 && <p>Journal vide.</p>}
        <button className="linklike" onClick={clearVisit}>Effacer le journal et le reçu</button>
      </section>
      <Receipt counts={counts} />
    </div>
    <section className="glass privacy-panel">
      <h2>Sur cet appareil</h2>
      <p>La sauvegarde de la progression est {savesProgress() ? 'activée' : 'désactivée'}. {ghost ? 'Quittez le mode Fantôme pour modifier cette préférence.' : 'En cas de refus, vos jetons restent disponibles jusqu’au rechargement.'}</p>
      {!ghost && <div className="privacy-actions">
        <button className="button" onClick={() => choose(true)}>Accepter la sauvegarde</button>
        <button className="button" onClick={() => choose(false)}>Refuser la sauvegarde</button>
      </div>}
      <p role="status">{status}</p>
      {entries.length ? <ul className="privacy-data">{entries.map(([key, value]) => <li key={key}>
        <code>{key}</code> <code>{value}</code>
        <button className="linklike" onClick={() => erase(key)}>{key === choice ? 'Effacer le choix et la progression sauvegardée' : 'Effacer ' + key}</button>
      </li>)}</ul> : <p>Aucune préférence active enregistrée.</p>}
      <div className="privacy-actions">
        <button className="button button-ghost" onClick={() => download('donnees-locales-musee.json', JSON.stringify(persistedData(), null, 2), 'application/json')}>Exporter en JSON</button>
        <button className="button button-ghost" onClick={() => erase()}>Effacer mes données locales</button>
      </div>
      <p className="hint">L’effacement recharge la page. Le choix du mode Fantôme reste valable dans cet onglet.</p>
      <Link to="/legal/traceurs">Comprendre les clés</Link> · <Link to="/legal/confidentialite">Données traitées par le serveur</Link>
      {LEGAL.CONTACT_EMAIL && <a href={'mailto:' + LEGAL.CONTACT_EMAIL}> · Exercer mes droits</a>}
    </section>
    <PrivacyStories />
    <PrivacyChecks />
  </section>
}
