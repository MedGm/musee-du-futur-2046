import { useEffect, useState } from 'react'
import { getEraYear, setEraYear } from '../lib/era.js'
import { getRawHits, getStats } from '../api.js'
import { KEYS, choice } from '../lib/privacyStorage.js'
import { publicUrl } from '../lib/share.js'
import { LEGAL } from '../legal.js'

const periods = [
  [2006, 'La bannière indiscrète', 'Simulation. Une publicité intégrée à la page contacte sa régie dès l’ouverture. Elle peut ainsi apprendre quelle page a été consultée.'],
  [2018, 'Le droit de savoir', 'Le RGPD entre en application. Qui reçoit les données de votre visite, pourquoi et pour combien de temps ? Le registre donne les réponses.'],
  [2026, 'Dans les coulisses du musée', 'Une visite classique envoie le chemin de la page. Le serveur calcule un pseudonyme quotidien pour dédupliquer les vues. Le mode Fantôme suspend ces envois.'],
  [2046, 'Une visite à emporter', 'Fiction. Le musée vous remet une capsule personnelle à la sortie. Vous choisissez les souvenirs qui la composent et quand elle disparaît.'],
]

const clues = [
  ['Une vidéo charge son lecteur distant dès l’ouverture de la fiche. Quel geste évite ce premier contact ?',
    ['Masquer le lecteur avec du CSS', 'Afficher une affiche locale avant le clic'], 1, 'Un lecteur masqué peut déjà avoir envoyé une requête. Une affiche locale permet d’attendre votre choix.'],
  ['Un ami veut voir une seule invention de votre parcours. Quel lien lui enverriez-vous ?',
    ['La fiche seule', 'La fiche et la liste de vos étapes'], 0, 'Le lien public suffit. Le bouton de partage retire la liste de vos étapes.'],
  ['Un compteur public remplace chaque nom par un code quotidien. Peut-on encore regrouper les visites d’une journée ?',
    ['Oui, si le code est stable', 'Non, car les noms sont absents'], 0, 'Un pseudonyme peut relier plusieurs visites. Le musée publie des totaux, sans ces codes.'],
  ['Un bouton social télécharge son icône depuis le réseau avant le premier clic. Qui reçoit déjà une requête ?',
    ['Le musée uniquement', 'Le réseau social'], 1, 'Héberger les icônes sur le site et employer un lien simple évite le contact anticipé.'],
]

export function PrivacyStories() {
  const [year, setYear] = useState(() => Number(document.documentElement.dataset.year) || getEraYear())
  const [answers, setAnswers] = useState([])
  useEffect(() => {
    const follow = (event) => setYear(event.detail.year)
    window.addEventListener('musee:era', follow)
    return () => window.removeEventListener('musee:era', follow)
  }, [])
  const period = periods.filter(([start]) => year >= start).at(-1) || periods[0]
  const solved = answers.length === clues.length
  const index = Math.min(answers.length, clues.length - 1)
  const [question, options] = clues[index]
  return (
    <div className="privacy-grid">
      <section className="glass privacy-panel">
        <h2>La vie privée à travers le temps</h2>
        <div className="privacy-years" aria-label="Époques de la démonstration">
          {periods.map(([start]) => <button key={start} aria-pressed={start === period[0]} onClick={() => setEraYear(start, false)}>{start}</button>)}
        </div>
        <div aria-live="polite"><h3>{period[1]}</h3><p>{period[2]}</p></div>
        <p className="hint">Ces scènes utilisent la machine temporelle du musée. Les exemples sont simulés sur votre appareil.</p>
      </section>
      <section className="glass privacy-panel">
        <h2>Data Detective</h2>
        {solved ? <div role="status">
          <strong className="sticker sticker-yellow">Gardien de la vie privée 2046</strong>
          <p>Vous avez résolu les quatre énigmes. Le badge reste dans cette page.</p>
          <button className="linklike" onClick={() => setAnswers([])}>Rejouer l’enquête</button>
        </div> : <>
          <div className="cote">Indice {index + 1} sur {clues.length}</div>
          <p>{question}</p>
          <div className="privacy-actions">
            {options.map((option, i) => <button key={option} className="button button-ghost"
              onClick={() => setAnswers([...answers, i])}>{option}</button>)}
          </div>
        </>}
        {answers.length > 0 && <p role="status">{answers.at(-1) === clues[answers.length - 1][2] ? 'Bien vu ! ' : 'À retenir. '}{clues[answers.length - 1][3]}</p>}
      </section>
    </div>
  )
}

function checkStorage() {
  try {
    const known = [...KEYS, choice]
    const unknown = Object.keys(localStorage).filter((key) => key.startsWith('musee.') && !known.includes(key))
    return unknown.length ? unknown.length + ' clé(s) à examiner' : 'Clés musee.* reconnues'
  } catch { return 'Stockage indisponible' }
}

export function aggregateOnly(stats, details) {
  const exact = (row, keys) => row && Object.keys(row).length === keys.length && keys.every((key) => Object.hasOwn(row, key))
  return exact(stats, ['days', 'top', 'visitors', 'total', 'witness']) &&
    ['visitors', 'total', 'witness'].every((key) => Number.isInteger(stats[key])) &&
    Array.isArray(stats.top) && stats.top.every((row) => exact(row, ['exhibit_id', 'views'])) &&
    Array.isArray(stats.days) && stats.days.every((row) => exact(row, ['day', 'path', 'hits', 'views'])) &&
    exact(details, ['rows']) && Array.isArray(details.rows) &&
    details.rows.every((row) => exact(row, ['day', 'path', 'hits', 'views', 'duplicates']) && row.duplicates === row.hits - row.views)
}

export function PrivacyChecks() {
  const [results, setResults] = useState(null)
  const [busy, setBusy] = useState(false)
  async function check() {
    setBusy(true)
    const resources = performance.getEntriesByType('resource').map((entry) => new URL(entry.name))
    const thirdParties = new Set(resources.filter((r) => /^https?:$/.test(r.protocol) && r.origin !== location.origin).map((r) => r.hostname))
    const example = location.origin + location.pathname
    const report = [
      ['Ressources HTTP observées par le navigateur', thirdParties.size ? [...thirdParties].join(', ') : 'Aucun domaine externe observé'],
      ['Stockage local du musée', checkStorage()],
      ['Lien de test avec parcours', publicUrl(example + '?source=test#/fiche/test?parcours=prive') === example + '#/fiche/test' ? 'Paramètres retirés' : 'Lien à vérifier'],
      ['Contact et fournisseur IA', LEGAL.CONTACT_EMAIL && LEGAL.AI_PROCESSOR && LEGAL.AI_COUNTRY && LEGAL.AI_TRANSFER ? 'Champs renseignés, à valider par l’équipe' : 'Configuration à compléter'],
    ]
    try {
      const [stats, rows] = await Promise.all([getStats(), getRawHits()])
      report.push(['Champs des deux réponses statistiques', aggregateOnly(stats, rows) ? 'Format agrégé attendu' : 'Format à examiner'])
    } catch { report.push(['Statistiques', 'API indisponible, contrôle impossible']) }
    setResults({ time: new Date().toLocaleString('fr-FR'), report })
    setBusy(false)
  }
  return <section className="glass privacy-panel">
    <h2>Contrôles techniques</h2>
    <p>Examinez les ressources visibles dans cet onglet, les clés locales du musée et les réponses publiques de l’API. Les appels internes du serveur et la validation juridique relèvent de l’équipe.</p>
    <button className="button button-ghost" onClick={check} disabled={busy}>{busy ? 'Contrôle en cours…' : 'Lancer les contrôles'}</button>
    {results && <div role="status">
      <p>Vérification du {results.time}</p>
      <dl className="privacy-values">{results.report.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    </div>}
  </section>
}
