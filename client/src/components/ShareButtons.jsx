import { useState } from 'react'

// Partage « privacy by design » : de simples liens vers les pages de partage des réseaux.
// Aucun script, aucune image, aucun bouton tiers n'est chargé : le réseau n'apprend rien tant qu'on ne clique pas.
export default function ShareButtons({ title }) {
  const [copied, setCopied] = useState('')
  const url = typeof window !== 'undefined' ? window.location.href : ''
  const text = `${title} — un musée des réussites de l'Humanité, de 2006 à 2046.`
  const enc = encodeURIComponent

  const links = [
    { name: 'Mastodon', href: `https://mastodonshare.com/?text=${enc(text)}&url=${enc(url)}` },
    { name: 'Bluesky', href: `https://bsky.app/intent/compose?text=${enc(`${text} ${url}`)}` },
    { name: 'LinkedIn', href: `https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}` },
  ]

  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      setCopied('Lien copié.')
    } catch {
      setCopied('Copie impossible : sélectionnez l’adresse dans la barre du navigateur.')
    }
  }

  async function nativeShare() {
    try { await navigator.share({ title, text, url }) } catch { /* partage annulé */ }
  }

  return (
    <aside className="share glass" aria-label="Partager cette page">
      <p>Partager :</p>
      <ul>
        {links.map((l) => (
          <li key={l.name}>
            <a href={l.href} target="_blank" rel="noopener noreferrer">{l.name}<span className="sr-only"> (nouvel onglet)</span></a>
          </li>
        ))}
        <li><button type="button" className="linklike" onClick={copy}>Copier le lien</button></li>
        {typeof navigator !== 'undefined' && navigator.share && (
          <li><button type="button" className="linklike" onClick={nativeShare}>Autres applications…</button></li>
        )}
      </ul>
      <p role="status" className="hint">{copied}</p>
    </aside>
  )
}
