import { useEffect, useRef, useState } from 'react'
import { getStats } from '../api.js'

const path = '#/fiche/base-lunaire-2041'
const count = (stats) => stats.witness
export default function VisiteTemoin({ stats }) {
  const [run, setRun] = useState(null)
  const before = run?.before ?? null
  const [current, setCurrent] = useState(null)
  const [status, setStatus] = useState('')
  const deadline = useRef(0)
  async function refresh(baseline) {
    try {
      const next = count(await getStats())
      setCurrent(next)
      if (next > baseline) setStatus('Hausse observée. Le compteur inclut les consultations simultanées.')
      else if (Date.now() >= deadline.current) setStatus('Aucune hausse observée pendant la minute de vérification.')
      else setStatus('En attente d’une consultation…')
    } catch { setStatus('Statistiques indisponibles. Essaie de les actualiser.') }
  }
  useEffect(() => {
    if (before === null) return
    const timer = setInterval(() => {
      refresh(before)
      if (Date.now() >= deadline.current) clearInterval(timer)
    }, 3000)
    return () => clearInterval(timer)
  }, [run])
  return <section>
    <h2>Vérifier la mesure d’audience</h2>
    <p>Ouvrez la fiche Base lunaire 2041 et revenez ici pour voir évoluer son compteur global.</p>
    <p>Pages vues avant la visite {before ?? count(stats)}. Après actualisation {current ?? '—'}.</p>
    <button className="button" type="button" onClick={async () => {
      const tab = window.open('about:blank', '_blank')
      if (!tab) {
        setStatus('Autorisez l’ouverture d’un onglet pour effectuer la visite.')
        return
      }
      tab.opener = null
      try {
        const baseline = count(await getStats())
        tab.location.href = new URL(path, window.location.href).href
        setRun({ before: baseline })
      } catch {
        tab.close()
        setStatus('Impossible de lire le compteur de départ.')
        return
      }
      deadline.current = Date.now() + 60000
      setCurrent(null)
      setStatus('En attente d’une consultation…')
    }}>Effectuer une visite témoin</button>{' '}
    <button className="button button-ghost" disabled={before === null} onClick={() => refresh(before)}>Actualiser les statistiques</button>
    <p role="status">{status}</p>
  </section>
}
