import { useGhost } from '../../lib/visitPrivacy.js'
import { privacyStorage } from '../../lib/privacyStorage.js'
import { useEffect, useRef, useState, useCallback } from 'react'
import { useLocation } from 'react-router-dom'
import { askChrono } from '../../api.js'
import { nextChronoLine, DEFAULT_PREFS } from '../../lib/chronoSituations.js'
import { LEGAL } from '../../legal.js'
import ChronoSvg from './ChronoSvg.jsx'
import './chrono.css'

// Défi « Faire revenir une mascotte d'antan » : Chrono, guide venu de 2046.
// Réagit à 5 situations, répond sur la salle courante, se réduit / se tait / règle sa fréquence (mémorisé),
// utilisable au clavier, sans son, animations coupées si prefers-reduced-motion. Mode Clippy = démonstration de ce qu'il ne faut pas faire.
const PREFS_KEY = 'musee.chrono'
const IDLE_MS = 45000
const PEEK_MS = 9000
const GREETING = 'Bonjour ! Je suis Chrono, ton guide venu de 2046. Clique sur moi pour me poser une question sur le musée.'

function loadPrefs() {
  try { return { ...DEFAULT_PREFS, ...JSON.parse(privacyStorage.getItem(PREFS_KEY) || '{}') } } catch { return DEFAULT_PREFS }
}

export default function Chrono() {
  const ghost = useGhost()
  const [prefs, setPrefs] = useState(loadPrefs)
  const [bubble, setBubble] = useState(null)
  const [room, setRoom] = useState(null)
  const [question, setQuestion] = useState('')
  const [thinking, setThinking] = useState(false)
  const [aiNoticeSeen, setAiNoticeSeen] = useState(false)
  const [peek, setPeek] = useState(true) // bulle courte quand Chrono est réduit
  const state = useRef({ seenRooms: [], said: [] })
  const lastLineAt = useRef(0)
  const { pathname } = useLocation()
  const prefsRef = useRef(prefs)
  prefsRef.current = prefs

  const updatePrefs = (patch) => {
    const next = { ...prefsRef.current, ...patch }
    setPrefs(next)
    privacyStorage.setItem(PREFS_KEY, JSON.stringify(next))
  }

  const react = useCallback((event, r) => {
    const line = nextChronoLine(event, prefsRef.current, state.current, r)
    if (event === 'enter-room' && r && !state.current.seenRooms.includes(r)) state.current.seenRooms.push(r)
    if (!state.current.said.includes(event)) state.current.said.push(event)
    if (line) { setBubble(line); setPeek(true); lastLineAt.current = Date.now() }
  }, [])

  // Changement de page : la bulle de la page précédente disparaît (sauf si la nouvelle page vient de faire parler Chrono).
  const firstPage = useRef(pathname)
  useEffect(() => {
    if (pathname === firstPage.current) return // première page : on garde le message d'accueil
    firstPage.current = null
    const t = setTimeout(() => { if (Date.now() - lastLineAt.current > 600) setPeek(false) }, 300)
    return () => clearTimeout(t)
  }, [pathname])

  useEffect(() => {
    if (!peek) return
    const t = setTimeout(() => setPeek(false), PEEK_MS)
    return () => clearTimeout(t)
  }, [peek, bubble])

  // Situations : entrée dans une salle, fiche visitée, fin de frise, roulette, livre d'or, inactivité
  useEffect(() => {
    const onRoom = (e) => { setRoom(e.detail.room); react('enter-room', e.detail.room) }
    const onVisit = (e) => { setRoom(e.detail.room); if (!state.current.seenRooms.includes(e.detail.room)) react('enter-room', e.detail.room) }
    const onChrono = (e) => react(e.detail.event)
    const onRoulette = () => react('first-roulette')
    window.addEventListener('musee:room', onRoom)
    window.addEventListener('musee:visit', onVisit)
    window.addEventListener('musee:chrono', onChrono)
    window.addEventListener('musee:roulette', onRoulette)
    let timer = setTimeout(() => react('idle'), IDLE_MS)
    const reset = () => { clearTimeout(timer); timer = setTimeout(() => react('idle'), prefsRef.current.clippy ? 8000 : IDLE_MS) }
    window.addEventListener('pointerdown', reset)
    window.addEventListener('keydown', reset)
    return () => {
      window.removeEventListener('musee:room', onRoom)
      window.removeEventListener('musee:visit', onVisit)
      window.removeEventListener('musee:chrono', onChrono)
      window.removeEventListener('musee:roulette', onRoulette)
      window.removeEventListener('pointerdown', reset)
      window.removeEventListener('keydown', reset)
      clearTimeout(timer)
    }
  }, [react])

  async function ask(e) {
    e.preventDefault()
    if (!question.trim()) return
    setThinking(true)
    setAiNoticeSeen(true)
    try {
      const { reply, source } = await askChrono({ room: room || '_default', question })
      setBubble({ text: reply, kind: source === 'local' ? 'local' : source === 'ai' ? 'answer' : 'fallback' })
      setQuestion('')
    } catch (err) {
      setBubble({ text: `Ma connexion temporelle a sauté (${err.message}). Réessaie dans un instant !`, kind: 'fallback' })
    } finally {
      setThinking(false)
    }
  }

  if (prefs.minimized) {
    const open = () => updatePrefs({ minimized: false })
    const peekText = ghost ? null : prefs.muted && !prefs.clippy ? null : bubble?.text ?? GREETING
    return (
      <div className="chrono chrono-min">
        <button type="button" className="chrono-fab" onClick={open} aria-label="Ouvrir Chrono, le guide">
          <ChronoSvg talking={peek && !!peekText} />
        </button>
        <div aria-live="polite">
          {peek && peekText && (
            <button type="button" className={`chrono-peek ${prefs.clippy ? 'is-clippy' : ''}`} onClick={open}>
              {peekText}
            </button>
          )}
        </div>
      </div>
    )
  }

  return (
    <aside className={`chrono ${prefs.clippy ? 'is-clippy' : ''}`} aria-label="Chrono, votre guide venu de 2046">
      <div className="chrono-head">
        <ChronoSvg talking={!!bubble && !prefs.muted} />
        <strong>Chrono</strong>
        <button type="button" className="chrono-icon" onClick={() => updatePrefs({ minimized: true })} aria-label="Réduire Chrono">—</button>
      </div>

      <div className="chrono-bubble" aria-live="polite">
        {prefs.muted && !prefs.clippy && !bubble ? <p className="hint">Chrono se tait. Il répond seulement si vous lui posez une question.</p>
          : bubble ? <p>{bubble.text}{bubble.kind === 'fallback' && <span className="hint"> (réponse hors ligne)</span>}</p>
          : <p>Bonjour ! Je suis Chrono, ton guide venu de 2046. Demande-moi ce que tu veux sur le tableau que tu regardes ou sur tout le musée : « Pourquoi c’est une réussite ? », « Que voir en 10 minutes ? », « Qui est Agent Banane ? »</p>}
      </div>

      <form className="chrono-ask" onSubmit={ask}>
        <label htmlFor="chrono-q" className="sr-only">Votre question à Chrono</label>
        <input id="chrono-q" maxLength={300} value={question} onChange={(e) => setQuestion(e.target.value)}
          placeholder={room ? 'Une question sur ce tableau ou sa salle ?' : 'Une question sur le musée ?'} />
        <button type="submit" className="button" disabled={thinking || !question.trim()}>{thinking ? '…' : 'Demander'}</button>
      </form>
      {ghost ? <p className="hint">Mode Fantôme · Toutes les réponses restent locales.</p> :
        !aiNoticeSeen && <p className="hint chrono-notice">Je réponds moi-même aux questions sur tes données. Les autres passent par notre serveur vers l’IA {(LEGAL.AI_PROCESSOR || 'du musée').split(' (')[0]} : n’y écris rien de personnel.</p>}
      <button className="linklike" type="button" onClick={() => setQuestion('Qui reçoit mes questions ?')}>Qui reçoit mes questions ?</button>

      <details className="chrono-settings">
        <summary>Réglages de Chrono</summary>
        <label><input type="checkbox" checked={prefs.muted} onChange={(e) => updatePrefs({ muted: e.target.checked })} /> Chut ! (ne parle plus de lui-même)</label>
        <label htmlFor="chrono-freq">Fréquence</label>
        <select id="chrono-freq" value={prefs.frequency} onChange={(e) => updatePrefs({ frequency: e.target.value })}>
          <option value="rare">Rare : seulement à l'entrée des salles</option>
          <option value="normal">Normal : une fois par situation</option>
          <option value="bavard">Bavard : aussi souvent que possible</option>
        </select>
        <label><input type="checkbox" checked={prefs.clippy} onChange={(e) => updatePrefs({ clippy: e.target.checked })} /> Mode Clippy (à ne pas faire, pour comparer)</label>
        <p className="hint">Réglages mémorisés sur cet appareil uniquement.</p>
      </details>
    </aside>
  )
}
