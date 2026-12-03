import { useRef, useCallback } from 'react'

// Inclinaison 3D + reflet holographique qui suit le pointeur. Désactivé si prefers-reduced-motion
// ou sur écran tactile (pas de survol). Pilote des variables CSS : --rx, --ry, --mx, --my.
const MAX_DEG = 8

export function useTilt() {
  const ref = useRef(null)

  const onPointerMove = useCallback((e) => {
    const el = ref.current
    if (!el || e.pointerType === 'touch') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width
    const y = (e.clientY - r.top) / r.height
    el.style.setProperty('--ry', `${(x - .5) * 2 * MAX_DEG}deg`)
    el.style.setProperty('--rx', `${(.5 - y) * 2 * MAX_DEG}deg`)
    el.style.setProperty('--mx', `${x * 100}%`)
    el.style.setProperty('--my', `${y * 100}%`)
  }, [])

  const onPointerLeave = useCallback(() => {
    const el = ref.current
    if (!el) return
    el.style.setProperty('--rx', '0deg')
    el.style.setProperty('--ry', '0deg')
  }, [])

  return { ref, onPointerMove, onPointerLeave }
}
