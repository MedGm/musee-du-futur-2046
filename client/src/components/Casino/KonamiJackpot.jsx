import { useEffect, useState } from 'react'
import { konamiStep, claimKonami } from '../../lib/konami.js'
import { addTokens } from '../../lib/roulette.js'
import { play } from '../../lib/sound.js'
import './casino.css'

// Easter egg : ↑ ↑ ↓ ↓ ← → ← → B A n'importe où dans le musée → +5 jetons (une fois par jour) et pluie de jetons.
const BONUS = 5
const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

export default function KonamiJackpot() {
  const [show, setShow] = useState(null)

  useEffect(() => {
    let state = 0
    const onKey = (e) => {
      if (e.target.closest?.('input, textarea, select')) return
      const r = konamiStep(state, e.key)
      state = r.state
      if (!r.done) return
      window.dispatchEvent(new Event('musee:chrono-konami'))
      const today = new Date().toISOString().slice(0, 10)
      if (claimKonami(today)) {
        addTokens(BONUS)
        play('jackpot')
        setShow(`JACKPOT ! +${BONUS} jetons`)
      } else {
        setShow('Déjà encaissé aujourd’hui… la banque vous a à l’œil.')
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    if (!show) return
    const t = setTimeout(() => setShow(null), 3500)
    return () => clearTimeout(t)
  }, [show])

  if (!show) return null
  return (
    <>
      {!reduced() && show.startsWith('JACKPOT') && (
        <div className="chip-rain" aria-hidden="true">
          {Array.from({ length: 40 }, (_, i) => (
            <span key={i} style={{ '--x': `${Math.random() * 100}%`, '--d': `${1.6 + Math.random() * 1.6}s`, '--delay': `${Math.random() * .8}s` }} />
          ))}
        </div>
      )}
      <p className="jackpot-banner" role="status">{show}</p>
    </>
  )
}
