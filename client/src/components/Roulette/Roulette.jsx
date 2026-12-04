import { isGhost, note } from '../../lib/visitPrivacy.js'
import { useEffect, useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import { askCroupier } from '../../api.js'
import { loadContent } from '../../hooks/useContent.js'
import { spin, JACKPOT_P, getTokens, earnToken, spendToken, unlockSecret, sectorFor, wheelAngle, WHEEL_LABELS } from '../../lib/roulette.js'
import './roulette.css'

// Défi « All in sur l'expérience utilisateur » : la Roulette du temps.
// Mécanique casino (jetons, mise, roue, jackpot), composante IA (croupier qui présente la fiche tirée), aucun argent réel.
const SPIN_MS = 1800
const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

export default function Roulette() {
  const panel = useRef(null)
  const toggle = useRef(null)
  const opener = useRef(null)
  const pending = useRef(false)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [open, setOpen] = useState(false)
  const [tokens, setTokens] = useState(getTokens)
  const [spinning, setSpinning] = useState(false)
  const [result, setResult] = useState(null)
  const [exhibits, setExhibits] = useState([])
  const [earned, setEarned] = useState('')
  const [angle, setAngle] = useState(0)

  useEffect(() => {
    loadContent().then(d => setExhibits(d.exhibits)).catch(() => setLoadError(true)).finally(() => setLoading(false))
    const onTokens = (e) => setTokens(e.detail)
    const onVisit = (e) => { if (earnToken(e.detail.exhibitId)) setEarned('+1 jeton !') }
    const onOpen = () => { opener.current = document.activeElement; setOpen(true) }
    window.addEventListener('musee:tokens', onTokens)
    window.addEventListener('musee:visit', onVisit)
    window.addEventListener('musee:open-roulette', onOpen)
    return () => {
      window.removeEventListener('musee:tokens', onTokens)
      window.removeEventListener('musee:visit', onVisit)
      window.removeEventListener('musee:open-roulette', onOpen)
    }
  }, [])
  useEffect(() => { if (earned) { const t = setTimeout(() => setEarned(''), 2500); return () => clearTimeout(t) } }, [earned])

  useEffect(() => {
    if (!open) return
    panel.current?.focus({ preventScroll: true })
  }, [open])
  function close() {
    setOpen(false)
    const target = opener.current?.isConnected ? opener.current : toggle.current
    requestAnimationFrame(() => target?.focus({ preventScroll: true }))
  }
  useEffect(() => {
    if (!open) return
    const onEscape = e => {
      if (e.key !== 'Escape') return
      e.preventDefault()
      e.stopImmediatePropagation()
      close()
    }
    window.addEventListener('keydown', onEscape, true)
    return () => window.removeEventListener('keydown', onEscape, true)
  }, [open])
  async function play() {
    if (pending.current || !exhibits.length || !spendToken()) return
    pending.current = true
    setSpinning(true)
    setResult(null)
    window.dispatchEvent(new CustomEvent('musee:roulette'))
    const r = spin(exhibits.map((e) => e.id))
    const drawn = r.kind === 'exhibit' ? exhibits.find((e) => e.id === r.id) : null
    setAngle((a) => wheelAngle(a, sectorFor(r, drawn?.year)))
    await new Promise((res) => setTimeout(res, reducedMotion() ? 0 : SPIN_MS))
    if (r.kind === 'jackpot') {
      unlockSecret()
      setResult({ kind: 'jackpot', line: 'JACKPOT ! Faites vos jeux… le Salon VIP vous est ouvert.' })
    } else {
      const ex = drawn
      setResult({ kind: 'exhibit', exhibit: ex, line: '« Rien ne va plus… » Le croupier réfléchit…' })
      try {
        let line
        if (isGhost()) {
          note('offlineGame')
          line = ex.summary
        } else {
          const reply = await askCroupier({ exhibit_id: ex.id, seen: getTokens().earnedFrom })
          line = reply.line
        }
        setResult({ kind: 'exhibit', exhibit: ex, line })
      } catch {
        setResult({ kind: 'exhibit', exhibit: ex, line: `La bille s'arrête sur « ${ex.title} » !` })
      }
    }
    pending.current = false
    setSpinning(false)
  }

  return (
    <div className="roulette">
      <button ref={toggle} type="button" className="roulette-toggle" aria-expanded={open} aria-controls="roulette-panel" onClick={() => { if (open) close(); else { opener.current = document.activeElement; setOpen(true) } }}>
        🎰 Roulette du temps <span className="chip" aria-label={`${tokens.count} jetons`}>{tokens.count}</span>
        {earned && <span className="roulette-earned" role="status">{earned}</span>}
      </button>
      {open && (
        <section ref={panel} tabIndex={-1} role="dialog" aria-modal="false" id="roulette-panel" className="roulette-panel" aria-labelledby="roulette-title"
          onKeyDown={e => { if (e.key === 'Escape') { e.stopPropagation(); e.nativeEvent.stopImmediatePropagation(); close() } }}>
          <button type="button" className="linklike roulette-close" onClick={close}>Fermer la roulette</button>
          <h2 id="roulette-title">Roulette du temps</h2>
          <p className="hint">
            Chaque fiche visitée rapporte 1 jeton. Misez-en un : la roue vous envoie vers une invention au hasard.
            Chance de jackpot : 1 sur {Math.round(1 / JACKPOT_P)} ({Math.round(JACKPOT_P * 100)} %). Aucun argent réel.
          </p>
          <div className="wheel-stage" aria-hidden="true">
            <div className="wheel" style={{ '--angle': `${angle}deg`, '--spin-ms': `${SPIN_MS}ms` }}>
              <div className="wheel-inner">{WHEEL_LABELS.map((y, i) => <span key={y} style={{ '--i': i }}><b>{y}</b></span>)}</div>
            </div>
            <div className="wheel-ball" />
          </div>
          <button type="button" className="button" onClick={play} disabled={spinning || loading || !exhibits.length || tokens.count < 1}>
            {loading ? 'Chargement des œuvres…' : !exhibits.length ? 'Catalogue indisponible' : spinning ? 'La roue tourne…' : tokens.count < 1 ? 'Visitez une fiche pour gagner un jeton' : 'Miser 1 jeton'}
          </button>
          {(loadError || (!loading && !exhibits.length)) && <p role="status">Aucune œuvre disponible. Rechargez la page pour réessayer. Aucun jeton n’a été débité.</p>}
          <div aria-live="polite" className="roulette-result">
            {result && <p className="croupier">🎩 {result.line}</p>}
            {result?.kind === 'exhibit' && <p><Link to={`/fiche/${result.exhibit.id}`} onClick={() => setOpen(false)}>Voir la fiche : {result.exhibit.title} ({result.exhibit.year})</Link></p>}
            {result?.kind === 'jackpot' && <p><Link to="/salle-secrete" onClick={() => setOpen(false)}>Entrer dans le Salon VIP</Link></p>}
          </div>
        </section>
      )}
    </div>
  )
}
