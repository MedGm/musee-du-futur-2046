import { useRef, useState } from 'react'
import { toPng } from 'html-to-image'
import ChronoSvg from './ChronoSvg.jsx'

export default function ChronoReward({ count }) {
  const card = useRef(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function save() {
    setBusy(true)
    setError('')
    try {
      const url = await toPng(card.current, { pixelRatio: 2, backgroundColor: '#f4ecd8' })
      const a = document.createElement('a')
      a.href = url
      a.download = 'chrono-certificat-temporel.png'
      a.click()
    } catch { setError('L’image n’a pas pu être créée. La version texte reste disponible.') }
    finally { setBusy(false) }
  }
  function text() {
    const url = URL.createObjectURL(new Blob([`Musée du Futur · TryCatch\nGardien du temps\n5 salles explorées\n${count} œuvres découvertes\nMémoire restaurée à 100 %\nLe futur se souviendra de toi. — Chrono`], { type: 'text/plain;charset=utf-8' }))
    const a = document.createElement('a')
    a.href = url; a.download = 'chrono-certificat-temporel.txt'; a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  return <section aria-label="Votre récompense temporelle">
    <div className="chrono-reward" ref={card}>
      <p>Musée du Futur · 2046</p><ChronoSvg level={5} emotion="happy" />
      <h3>Gardien du temps</h3><p>5 salles explorées · {count} œuvres découvertes</p>
      <p>Mémoire restaurée à 100 %</p><p>« Le futur se souviendra de toi. » — Chrono</p><small>TryCatch</small>
    </div>
    <button className="button" disabled={busy} onClick={save}>{busy ? 'Création…' : 'Télécharger mon souvenir'}</button>
    <button className="linklike" onClick={text}>Version texte</button>
    {error && <p role="status">{error}</p>}
  </section>
}
