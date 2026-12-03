import { useEffect, useRef } from 'react'

// Fond étoilé animé (canvas, décoratif). Statique si prefers-reduced-motion, en pause quand l'onglet est caché.
const COLORS = ['#ffffff', '#22e4ff', '#ff4fd8', '#a98bff']

export default function Starfield() {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    let stars = []
    let raf = 0
    let w = 0
    let h = 0
    let mx = 0
    let my = 0

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const n = Math.round((w * h) / 9000)
      stars = Array.from({ length: n }, () => ({
        x: Math.random() * w, y: Math.random() * h, z: Math.random() * .9 + .1,
        r: Math.random() * 1.3 + .2, c: COLORS[Math.random() < .85 ? 0 : 1 + Math.floor(Math.random() * 3)],
        tw: Math.random() * Math.PI * 2,
      }))
      draw(0)
    }

    function draw(t) {
      ctx.clearRect(0, 0, w, h)
      for (const s of stars) {
        const px = s.x + mx * s.z * 18
        const py = s.y + my * s.z * 18
        const a = .35 + .65 * Math.abs(Math.sin(s.tw + t / 1400 * s.z))
        ctx.globalAlpha = a
        ctx.fillStyle = s.c
        ctx.beginPath()
        ctx.arc(px, py, s.r * (s.z + .3), 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1
    }

    function loop(t) {
      for (const s of stars) {
        s.y -= .05 * s.z
        if (s.y < -2) { s.y = h + 2; s.x = Math.random() * w }
      }
      draw(t)
      raf = requestAnimationFrame(loop)
    }

    const start = () => { cancelAnimationFrame(raf); if (!reduce.matches && !document.hidden) raf = requestAnimationFrame(loop) }
    const onMove = (e) => { mx = e.clientX / w - .5; my = e.clientY / h - .5 }
    const onVis = () => (document.hidden ? cancelAnimationFrame(raf) : start())

    resize()
    start()
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onMove)
    document.addEventListener('visibilitychange', onVis)
    reduce.addEventListener?.('change', start)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('visibilitychange', onVis)
      reduce.removeEventListener?.('change', start)
    }
  }, [])

  return <canvas ref={ref} className="starfield" aria-hidden="true" />
}
