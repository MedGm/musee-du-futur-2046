import { useRef, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { destinations, publicUrl } from '../lib/share.js'
import { note } from '../lib/visitPrivacy.js'
import './privacy.css'

export default function ShareButtons({ title }) {
  const [status, setStatus] = useState('')
  const [selected, setSelected] = useState(null)
  const dialog = useRef(null)
  const url = publicUrl(window.location.href)
  const links = destinations(title, url)

  function preview(item) {
    setStatus('')
    setSelected(item)
    dialog.current.showModal()
    if (item.qr) note('qr')
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      note('copied')
      setStatus('Lien public copié.')
    } catch { setStatus('Sélectionnez ce lien pour le copier manuellement. ' + url) }
  }
  async function nativeShare() {
    try {
      await navigator.share({ title, text: selected.text, url })
      note('share')
      dialog.current.close()
    } catch (error) {
      if (error.name !== 'AbortError') setStatus('Partage indisponible. Vous pouvez copier le lien.')
    }
  }

  return (
    <aside className="share glass" aria-label="Partager cette page">
      <p>Partager</p>
      <ul>
        {links.map((item) => <li key={item.name}>
          <button className="linklike" type="button" onClick={() => preview(item)}>{item.name}</button>
        </li>)}
        <li><button type="button" className="linklike" onClick={copy}>Copier le lien</button></li>
        <li><button type="button" className="linklike" onClick={() => preview({ name: 'QR code', qr: true })}>QR code</button></li>
        {navigator.share && <li><button type="button" className="linklike" onClick={() => preview({ name: 'Autres applications', native: true, text: links[0].text })}>Autres applications…</button></li>}
      </ul>
      <span role="status" className="hint">{status}</span>
      <dialog className="share-preview" ref={dialog} aria-label="Aperçu du partage">
        {selected && <>
          <h2>{selected.name}</h2>
          {selected.qr ? <QRCodeSVG value={url} size={208} marginSize={4} title="Adresse publique du musée" /> :
            <div>À l’ouverture, {selected.native ? 'l’application choisie' : new URL(selected.href).hostname} recevra les éléments suivants.</div>}
          {selected.native && <strong>{title}</strong>}
          {selected.text && <blockquote>{selected.text}</blockquote>}
          <code>{url}</code>
          <div className="hint">Le lien exclut votre parcours, les paramètres de visite et les jetons.</div>
          <div className="privacy-actions">
            <button className="button button-ghost" onClick={() => dialog.current.close()} autoFocus>{selected.qr ? 'Fermer' : 'Annuler'}</button>
            {selected.native && <button className="button" onClick={nativeShare}>Continuer</button>}
            {selected.href && <a className="button" href={selected.href} target="_blank" rel="noopener noreferrer"
              onClick={() => { note('share'); dialog.current.close() }}>Continuer</a>}
          </div>
        </>}
      </dialog>
    </aside>
  )
}
