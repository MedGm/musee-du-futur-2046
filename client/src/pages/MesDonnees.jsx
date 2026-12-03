import { useState } from 'react'
import { Link } from 'react-router-dom'
import { KEYS, persistedData, privacyStorage, savesProgress, setProgressChoice } from '../lib/privacyStorage.js'
import { LEGAL } from '../legal.js'

export default function MesDonnees() {
  const [status, setStatus] = useState('')
  const entries = Object.entries(persistedData())
  function choose(accepted) {
    setProgressChoice(accepted)
    setStatus(accepted && !savesProgress() ? 'Stockage indisponible sur cet appareil.' : accepted ? 'Sauvegarde activée.' : 'Sauvegarde désactivée.')
  }
  function erase(key) {
    if (key) privacyStorage.removeItem(key)
    else {
      KEYS.forEach((entry) => privacyStorage.removeItem(entry))
      privacyStorage.removeItem('musee.saveProgress')
    }
    location.reload()
  }
  function download() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(persistedData(), null, 2)], { type: 'application/json' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'donnees-locales-musee.json'
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  return <section className="legal">
    <h1>Passeport numérique</h1>
    <p>Les jetons et la progression restent en mémoire pendant la navigation. Tu peux choisir de les sauvegarder sur cet appareil.</p>
    <p>Sauvegarde de la progression {savesProgress() ? 'activée' : 'désactivée'}.</p>
    <p><button className="button" onClick={() => choose(true)}>Accepter la sauvegarde</button>{' '}
      <button className="button" onClick={() => choose(false)}>Refuser la sauvegarde</button></p>
    <p role="status">{status}</p>
    <h2>Données enregistrées sur cet appareil</h2>
    {entries.length ? <ul>{entries.map(([key, value]) => <li key={key}><code>{key}</code> <code>{value}</code>{' '}
      <button className="linklike" onClick={() => erase(key)}>Effacer {key}</button></li>)}</ul> : <p>Aucune donnée enregistrée.</p>}
    <p><button className="button" onClick={download}>Exporter en JSON</button>{' '}
      <button className="button button-ghost" onClick={() => erase()}>Effacer toutes les données locales</button></p>
    <p><Link to="/legal/confidentialite">Données traitées par le serveur</Link>{' '}
      {LEGAL.CONTACT_EMAIL && <a href={'mailto:' + LEGAL.CONTACT_EMAIL}>Exercer mes droits</a>}</p>
  </section>
}
