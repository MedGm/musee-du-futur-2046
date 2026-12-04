import { useEffect, useState } from 'react'
import { getGuestbook, postMemory } from '../api.js'
import { Loading, ErrorMsg } from '../components/Status.jsx'

const MAX = 280

export default function LivreOr() {
  const [entries, setEntries] = useState(null)
  const [error, setError] = useState(null)
  const [form, setForm] = useState({ author: '', message: '' })
  const [status, setStatus] = useState('')
  const [sending, setSending] = useState(false)

  const load = () => getGuestbook().then((d) => setEntries(d.entries)).catch((e) => setError(e.message))
  useEffect(() => {
    load()
    window.dispatchEvent(new CustomEvent('musee:chrono', { detail: { event: 'guestbook' } }))
    const t = setInterval(load, 15000) // les messages laissés par une IA via MCP apparaissent en direct
    return () => clearInterval(t)
  }, [])

  async function submit(ev) {
    ev.preventDefault()
    setSending(true)
    setStatus('')
    try {
      const { entry } = await postMemory(form)
      setEntries((list) => [entry, ...(list || [])])
      setForm({ author: '', message: '' })
      setStatus('Merci ! Votre souvenir est exposé.')
    } catch (e) {
      window.dispatchEvent(new CustomEvent('musee:chrono', { detail: { event: 'form-error' } }))
      setStatus(e.message)
    } finally {
      setSending(false)
    }
  }

  return (
    <section>
      <h1>Livre d'or <span className="holo-text">Souvenirs du futur</span></h1>
      <p className="lead">Qu'avez-vous vu en 2046 ? Laissez un message aux visiteurs suivants.</p>

      <form className="form glass" onSubmit={submit}>
        <label htmlFor="lo-author">Votre nom ou pseudo (facultatif)</label>
        <input id="lo-author" maxLength={40} value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} autoComplete="nickname" />
        <label htmlFor="lo-message">Votre souvenir du futur</label>
        <textarea id="lo-message" required maxLength={MAX} rows={3} value={form.message}
          aria-describedby="lo-count lo-hint" onChange={(e) => setForm({ ...form, message: e.target.value })} />
        <p id="lo-count" className="hint">{form.message.length} / {MAX} caractères</p>
        <p id="lo-hint" className="hint">Message public. N'y mettez pas d'informations personnelles. Détails : <a href="#/legal/confidentialite">confidentialité</a>.</p>
        <button className="button" disabled={sending || !form.message.trim()}>{sending ? 'Envoi…' : 'Laisser mon souvenir'}</button>
        <p role="status" className="hint">{status}</p>
      </form>

      <h2>Les souvenirs</h2>
      {error && <ErrorMsg message={error} />}
      {!entries && !error && <Loading />}
      {entries && entries.length === 0 && <p>Personne n'a encore écrit. Soyez le premier !</p>}
      <ul className="guestbook">
        {entries?.map((e) => (
          <li key={e.id} className="glass">
            <blockquote>{e.message}</blockquote>
            <p className="hint">
              — {e.author}{e.source === 'mcp' && <span className="badge badge-ai"> écrit via une IA (MCP)</span>}
              {' · '}<time dateTime={e.created_at}>{new Date(e.created_at.replace(' ', 'T')).toLocaleString('fr-FR')}</time>
            </p>
          </li>
        ))}
      </ul>
    </section>
  )
}
