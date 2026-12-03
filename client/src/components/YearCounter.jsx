import { useEffect, useState } from 'react'

// Compteur « voyage dans le temps » : défile de `from` à `to`. Valeur finale immédiate si prefers-reduced-motion.
export default function YearCounter({ from = 2006, to = 2046, duration = 2600 }) {
  const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const [year, setYear] = useState(reduce ? to : from)

  useEffect(() => {
    if (reduce) return
    let raf = 0
    const t0 = performance.now()
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / duration)
      const eased = 1 - Math.pow(1 - p, 3)
      setYear(Math.round(from + (to - from) * eased))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [from, to, duration, reduce])

  return (
    <p className="year-counter">
      <span className="sr-only">De {from} à {to}</span>
      <span className="holo-text" aria-hidden="true">{year}</span>
    </p>
  )
}
