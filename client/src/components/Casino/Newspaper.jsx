import { useRef, useState } from 'react'
import { toPng } from 'html-to-image'

// La Une du « Chronos » du 4 décembre 2046, écrite par l'IA à partir de la main du visiteur.
// Export PNG généré dans le navigateur (aucun service externe), ou impression.
export default function Newspaper({ page, cards, combo }) {
  const ref = useRef(null)
  const [status, setStatus] = useState('')

  async function download() {
    setStatus('Impression de votre Une…')
    try {
      const url = await toPng(ref.current, { pixelRatio: 2, backgroundColor: '#f4ecd8' })
      const a = document.createElement('a')
      a.href = url
      a.download = 'le-chronos-4-decembre-2046.png'
      a.click()
      setStatus('Une téléchargée.')
    } catch {
      setStatus('Téléchargement impossible sur ce navigateur : utilisez « Imprimer ».')
    }
  }

  return (
    <div className="newspaper-wrap">
      <article className="newspaper" ref={ref} aria-label="La Une du Chronos, 4 décembre 2046">
        <header className="np-masthead">
          <p className="np-meta"><span>Édition spéciale</span><span>Vendredi 4 décembre 2046</span><span>Prix : 1 jeton</span></p>
          <p className="np-title">Le Chronos</p>
          <p className="np-tagline">Le quotidien du futur que vous avez construit · Main : {combo}</p>
        </header>
        <h3 className="np-headline">{page.headline}</h3>
        {page.subhead && <p className="np-subhead">{page.subhead}</p>}
        <div className="np-columns"><p>{page.body}</p></div>
        {page.quote && <blockquote className="np-quote">{page.quote}</blockquote>}
        <footer className="np-footer">
          Inventions à la Une : {cards.map((c) => `${c.title} (${c.year})`).join(' · ')}
          <br />Musée du Futur 2006–2046 · {page.source === 'ai' ? 'Rédigé par l’IA du musée' : 'Édition hors ligne'}
        </footer>
      </article>
      <p className="np-actions">
        <button type="button" className="button" onClick={download}>Télécharger ma Une</button>{' '}
        <button type="button" className="button button-ghost" onClick={() => window.print()}>Imprimer</button>
      </p>
      <p role="status" className="hint">{status}</p>
    </div>
  )
}
