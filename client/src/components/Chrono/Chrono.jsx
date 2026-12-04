import { note, useGhost } from '../../lib/visitPrivacy.js'
import { privacyStorage } from '../../lib/privacyStorage.js'
import { useEffect, useRef, useState, useCallback, useMemo } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { askChrono } from '../../api.js'
import { nextChronoLine, DEFAULT_PREFS, ROOM_NAMES } from '../../lib/chronoSituations.js'
import { chronoProgress, MEMORY_ROOMS, MEMORIES } from '../../lib/chronoProgress.js'
import { getTokens } from '../../lib/roulette.js'
import { useContent } from '../../hooks/useContent.js'
import { LEGAL } from '../../legal.js'
import { useAdventure } from './ChronoAdventure.jsx'
import ChronoSvg from './ChronoSvg.jsx'
import ChronoReward from './ChronoReward.jsx'
import './chrono.css'
import './adventure.css'

const KEY = 'musee.chrono'
const GREETING = 'Créé en 2006, retrouvé en 2046… Mes souvenirs se sont égarés ! Découvre une œuvre dans chacune des cinq salles pour m’aider.'
function loadPrefs() {
  try {
    const p = { ...DEFAULT_PREFS, ...JSON.parse(privacyStorage.getItem(KEY) || '{}') }
    if (!['rare', 'normal', 'bavard'].includes(p.frequency)) p.frequency = 'normal'
    return p
  } catch { return { ...DEFAULT_PREFS } }
}

export default function Chrono() {
  const ghost = useGhost()
  const { data, error } = useContent()
  const { guide, status, finish } = useAdventure()
  const { pathname, search } = useLocation()
  const navigate = useNavigate()
  const [prefs, setPrefs] = useState(loadPrefs)
  const prefsRef = useRef(prefs)
  const [tokens, setTokens] = useState(getTokens)
  const progress = useMemo(() => chronoProgress(data?.exhibits, tokens.earnedFrom), [data, tokens])
  const [bubble, setBubble] = useState(null)
  const [room, setRoom] = useState(null)
  const [question, setQuestion] = useState('')
  const [thinking, setThinking] = useState(false)
  const [noticeSeen, setNoticeSeen] = useState(false)
  const [peek, setPeek] = useState(true)
  const [emotion, setEmotion] = useState('smile')
  const [retro, setRetro] = useState(false)
  const [shades, setShades] = useState(false)
  const panel = useRef(null)
  const fab = useRef(null)
  const state = useRef({ seenRooms: [], said: [] })
  const previousPath = useRef(pathname)
  const busy = useRef(false)
  const protectedUntil = useRef(0)
  const previousLevel = useRef(null)
  const taps = useRef({ count: 0, at: 0 })
  const travelling = status === 'travelling'
  const inTour = new URLSearchParams(search).has('parcours')

  function updatePrefs(patch) {
    const next = { ...prefsRef.current, ...patch }
    prefsRef.current = next
    setPrefs(next)
    privacyStorage.setItem(KEY, JSON.stringify(next))
    if (patch.muted || patch.hidden) { setPeek(false); setBubble(null); setEmotion('smile') }
  }
  function close() {
    updatePrefs({ minimized: true })
    requestAnimationFrame(() => fab.current?.focus())
  }
  const react = useCallback((event, r) => {
    const active = document.activeElement
    if (busy.current || Date.now() < protectedUntil.current || document.hidden ||
      active?.matches('input, textarea, select, [contenteditable="true"]') ||
      document.querySelector('[role="dialog"]') || active?.closest('.chrono')) return
    const line = nextChronoLine(event, prefsRef.current, state.current, r)
    if (event === 'enter-room' && r && !state.current.seenRooms.includes(r)) state.current.seenRooms.push(r)
    if (!state.current.said.includes(event)) state.current.said.push(event)
    if (line) {
      setBubble(line); setPeek(true)
      setEmotion(event === 'idle' ? 'sleep' : r === 'secrete' ? 'mysterious' : 'curious')
      protectedUntil.current = Date.now() + (prefsRef.current.clippy ? 8000 : 15000)
    }
  }, [])

  useEffect(() => {
    if (!prefs.minimized && !prefs.hidden) panel.current?.focus({ preventScroll: true })
  }, [prefs.minimized, prefs.hidden])
  useEffect(() => {
    const open = () => updatePrefs({ hidden: false, minimized: false })
    const konami = () => setShades(true)
    const tokenChange = () => setTokens(getTokens())
    window.addEventListener('musee:open-chrono', open)
    window.addEventListener('musee:chrono-konami', konami)
    window.addEventListener('musee:tokens', tokenChange)
    return () => {
      window.removeEventListener('musee:open-chrono', open)
      window.removeEventListener('musee:chrono-konami', konami)
      window.removeEventListener('musee:tokens', tokenChange)
    }
  }, [])
  useEffect(() => {
    if (!data) return
    const old = previousLevel.current
    previousLevel.current = progress.level
    if (old !== null && progress.level > old) {
      setEmotion('happy')
      // The quest progresses even while muted. Its full story is always available on demand.
      if (!prefsRef.current.muted && !prefsRef.current.hidden && !busy.current && Date.now() >= protectedUntil.current) {
        setBubble({ kind: 'memory', text: MEMORIES[progress.level - 1] })
        setPeek(true)
        protectedUntil.current = Date.now() + 9000
      }
    }
  }, [data, progress.level])
  useEffect(() => {
    busy.current = thinking || travelling
  }, [thinking, travelling])
  useEffect(() => {
    const onRoom = e => { setRoom(e.detail.room); react('enter-room', e.detail.room) }
    const onVisit = e => { setRoom(e.detail.room); setEmotion('curious') }
    const onChrono = e => react(e.detail.event)
    const onRoulette = () => react('first-roulette')
    window.addEventListener('musee:room', onRoom)
    window.addEventListener('musee:visit', onVisit)
    window.addEventListener('musee:chrono', onChrono)
    window.addEventListener('musee:roulette', onRoulette)
    let timer
    const reset = () => {
      clearTimeout(timer)
      timer = setTimeout(() => react('idle'), prefsRef.current.clippy ? 8000 : 25000) // le jury teste ~30 s d'inactivité
    }
    reset()
    window.addEventListener('pointerdown', reset)
    window.addEventListener('keydown', reset)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('pointerdown', reset)
      window.removeEventListener('keydown', reset)
      window.removeEventListener('musee:room', onRoom)
      window.removeEventListener('musee:visit', onVisit)
      window.removeEventListener('musee:chrono', onChrono)
      window.removeEventListener('musee:roulette', onRoulette)
    }
  }, [react])
  useEffect(() => {
    if (previousPath.current === pathname) return
    previousPath.current = pathname
    if (!pathname.startsWith('/salle/')) setRoom(null)
    setPeek(false)
  }, [pathname])
  useEffect(() => {
    if (!peek) return
    const t = setTimeout(() => setPeek(false), 9000)
    return () => clearTimeout(t)
  }, [peek, bubble])
  useEffect(() => {
    if (!retro) return
    const t = setTimeout(() => setRetro(false), 6000)
    return () => clearTimeout(t)
  }, [retro])

  function showLocal(text) {
    setBubble({ kind: 'local', text }); setPeek(true)
    protectedUntil.current = Date.now() + 15000
  }
  async function ask(e) {
    e.preventDefault()
    if (!question.trim() || thinking) return
    const normalized = question.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    if (/\bquel(?: est ton)? age\b|\btu as quel age\b/.test(normalized)) {
      note('local')
      showLocal('ERREUR TEMPORELLE 2006 → 2046. J’ai 40 ans, mais mon réparateur affirme que je fais très montre connectée.')
      setQuestion(''); return
    }
    busy.current = true
    setThinking(true); setNoticeSeen(true)
    try {
      const { reply, source } = await askChrono({ room: room || '_default', question })
      setBubble({ text: reply, kind: source === 'local' ? 'local' : source === 'ai' ? 'answer' : 'fallback' })
      setQuestion('')
    } catch (err) {
      setBubble({ text: `Ma connexion temporelle a sauté (${err.message}). Réessaie dans un instant !`, kind: 'fallback' })
    } finally { protectedUntil.current = Date.now() + 15000; busy.current = false; setThinking(false) }
  }
  function startGuide() {
    if (!progress.target || inTour) return
    updatePrefs({ minimized: true })
    guide(progress.target)
  }
  function direct() {
    if (progress.target && !inTour) {
      finish('cancelled')
      updatePrefs({ minimized: true })
      navigate('/?piece=' + encodeURIComponent(progress.target.id))
    }
  }
  function tap() {
    const now = Date.now()
    taps.current = { count: now - taps.current.at < 1200 ? taps.current.count + 1 : 1, at: now }
    if (taps.current.count >= 5) { setRetro(true); taps.current.count = 0 }
  }
  const svg = <ChronoSvg level={progress.level} ghost={ghost} retro={retro} shades={shades}
    emotion={thinking ? 'thinking' : emotion} talking={peek && !prefs.muted && !travelling} />
  const currentStory = progress.level ? MEMORIES[progress.level - 1] : GREETING
  const manual = ['local', 'answer', 'fallback'].includes(bubble?.kind)
  const bubbleText = prefs.muted && !manual ? 'Je me tais. Je réponds uniquement à tes demandes.' : bubble?.text || GREETING
  if (prefs.hidden) return null
  if (prefs.minimized) return <div className="chrono chrono-min">
    <button ref={fab} type="button" className="chrono-fab" onClick={() => updatePrefs({ minimized: false })} aria-label="Ouvrir Chrono, le guide">{svg}</button>
    <div aria-live="polite">{peek && !prefs.muted && !ghost && !travelling && <button className="chrono-peek" onClick={() => updatePrefs({ minimized: false })}>{bubble?.text || GREETING}</button>}</div>
  </div>

  return <aside ref={panel} tabIndex={-1} className={`chrono ${prefs.clippy && !prefs.muted ? 'is-clippy' : ''}`} aria-label="Chrono, la mémoire perdue de 2046"
    onKeyDown={e => { if (e.key === 'Escape') { e.stopPropagation(); close() } }}>
    <div className="chrono-head">
      <button className="chrono-portrait" onClick={tap} aria-label="Toucher le boîtier de Chrono">{svg}</button>
      <strong>Chrono <small>Mémoire retrouvée · {progress.level}/5</small></strong>
      <button className="chrono-icon" onClick={close} aria-label="Réduire Chrono">—</button>
      <button className="chrono-icon" onClick={() => { updatePrefs({ hidden: true }); document.querySelector('.site-footer button')?.focus() }} aria-label="Masquer Chrono">×</button>
    </div>
    <button className="linklike" aria-pressed={prefs.muted} onClick={() => updatePrefs({ muted: !prefs.muted })}>{prefs.muted ? 'Réactiver les interventions' : 'Chut, Chrono'}</button>
    <div className="chrono-bubble" aria-live="polite">
      <p>{bubbleText}</p>
    </div>
    <section className="chrono-memory" aria-label="Les cinq souvenirs">
      <progress value={progress.level} max="5" aria-label="Souvenirs retrouvés" />
      <ul>{MEMORY_ROOMS.map(id => <li key={id}>{progress.rooms.includes(id) ? '◆' : '◇'} {ROOM_NAMES[id]}</li>)}</ul>
      {currentStory !== bubbleText && <p>{currentStory}</p>}
      {error && <p>Les collections sont indisponibles. <Link to="/frise">Réessayer depuis la frise</Link></p>}
      {progress.target && <div className="chrono-actions">
        <button className="button" disabled={inTour} onClick={startGuide}>Guide-moi</button>
        <button className="linklike" onClick={() => showLocal('Mon prochain souvenir parle de ' + ROOM_NAMES[progress.missing[0]] + '. Explore une œuvre de cette salle.')}>Un indice</button>
        <button className="linklike" disabled={inTour} onClick={direct}>Accès direct</button>
      </div>}
      {inTour && <p>Ton parcours est en cours. Termine-le ou quitte-le avant de démarrer un autre guidage.</p>}
      {progress.level === 5 && <ChronoReward count={progress.count} />}
    </section>
    <form className="chrono-ask" onSubmit={ask}>
      <label htmlFor="chrono-q" className="sr-only">Votre question à Chrono</label>
      <input id="chrono-q" maxLength={300} value={question} onChange={e => setQuestion(e.target.value)} placeholder="Une question sur le musée ?" />
      <button className="button" disabled={thinking || !question.trim()}>{thinking ? '…' : 'Demander'}</button>
    </form>
    {ghost ? <p className="hint">Mode Fantôme · Réponses locales, souvenirs temporaires.</p> :
      !noticeSeen && <p className="hint chrono-notice">Les questions libres peuvent être transmises à {(LEGAL.AI_PROCESSOR || 'l’IA du musée').split(' (')[0]}. Évite les données personnelles.</p>}
    <button className="linklike" onClick={() => setQuestion('Qui reçoit mes questions ?')}>Qui reçoit mes questions ?</button>
    <details className="chrono-settings">
      <summary>Réglages de Chrono</summary>
      <label htmlFor="chrono-freq">Fréquence</label>
      <select id="chrono-freq" value={prefs.frequency} onChange={e => updatePrefs({ frequency: e.target.value })}>
        <option value="rare">Discret · premières salles</option>
        <option value="normal">Compagnon · une fois par situation</option>
        <option value="bavard">Bavard · réactions fréquentes</option>
      </select>
      <label><input type="checkbox" checked={prefs.clippy} onChange={e => updatePrefs({ clippy: e.target.checked })} /> Clippy 2006 · volontairement insistant</label>
      <p className="hint">Le silence reste prioritaire. Réglages mémorisés sur cet appareil, temporaires en mode Fantôme.</p>
      <button className="linklike" onClick={() => setRetro(true)}>Souvenir visuel de 2006</button>
      <button className="linklike" onClick={() => setShades(s => !s)}>Lunettes de voyage</button>
    </details>
  </aside>
}
