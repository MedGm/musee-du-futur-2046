import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useContent, roomName } from '../hooks/useContent.js'
import { Loading, ErrorMsg } from '../components/Status.jsx'
import { witnessesOf } from '../story/characters.js'
import { setEraYear } from '../lib/era.js'

const NOW = 2026

export default function Frise() {
  const { data, error, loading } = useContent()
  const scroller = useRef(null)

  // Fin de frise atteinte → Chrono peut réagir (situation « timeline-end »)
  useEffect(() => {
    const end = document.getElementById('frise-fin')
    const root = scroller.current
    if (!end || !root || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) window.dispatchEvent(new CustomEvent('musee:chrono', { detail: { event: 'timeline-end' } }))
    }, { root, threshold: .6 })
    io.observe(end)
    return () => io.disconnect()
  }, [data])

  // Longueur du fil rouge = toute la largeur défilable
  useEffect(() => {
    const el = scroller.current
    if (el) el.style.setProperty('--track', `${el.scrollWidth}px`)
  }, [data])

  // Machine temporelle : en faisant défiler la frise, le design suit l'année de la fiche au centre de l'écran.
  useEffect(() => {
    const el = scroller.current
    if (!el) return
    let raf = 0
    let last = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const mid = el.scrollLeft + el.clientWidth / 2
        const nodes = [...el.querySelectorAll('[data-year]')]
        const node = nodes.find((n) => n.offsetLeft + n.offsetWidth >= mid) ?? nodes.at(-1)
        const y = Number(node?.dataset.year)
        if (y && y !== last) { last = y; setEraYear(y, false) }
      })
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => { el.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf) }
  }, [data])

  // Molette verticale → défilement horizontal (souris classique)
  useEffect(() => {
    const el = scroller.current
    if (!el) return
    const onWheel = (e) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return
      const atStart = el.scrollLeft <= 0 && e.deltaY < 0
      const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 1 && e.deltaY > 0
      if (atStart || atEnd) return
      e.preventDefault()
      el.scrollLeft += e.deltaY
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [data])

  if (loading) return <Loading />
  if (error) return <ErrorMsg message={error} />
  const items = [...data.exhibits].sort((a, b) => a.year - b.year)
  const nowIndex = items.findIndex((e) => e.year > NOW)

  const scrollBy = (dir) => scroller.current?.scrollBy({ left: dir * scroller.current.clientWidth * .8, behavior: 'smooth' })

  // Chaque fiche est épinglée sur le fil rouge ; les fiches de l'histoire montrent leurs témoins.
  const node = (e, k) => {
    const witnesses = witnessesOf(e)
    return (
      <li key={e.id} data-year={e.year} className={`timeline-node card-bristol room-${e.room} ${e.real ? 'is-real' : 'is-imagined'}`} style={{ '--tilt': `${[-1.5, 1, -.5, 1.5][k % 4]}deg` }}>
        <span className="year">{e.year}</span>
        <Link to={`/fiche/${e.id}`}>{e.title}</Link>
        <span className="timeline-room">{roomName(data.rooms, e.room)} · {e.real ? 'réel' : 'souvenir du futur'}</span>
        {witnesses.length > 0 && (
          <span className="witness-dots" aria-label={`Témoins : ${witnesses.map((w) => w.name).join(', ')}`}>
            {witnesses.map((w) => <img key={w.id} className={`ph-${w.photo}`} src={w.img} alt="" title={w.name} loading="lazy" />)}
          </span>
        )}
      </li>
    )
  }

  return (
    <section>
      <p className="kicker">Pièces du dossier, dans l'ordre</p>
      <h1>La frise <span className="holo-text">2006 → 2046</span></h1>
      <p className="lead">Quarante ans de réussites, épinglées sur un fil rouge. Avant 2026 : l'Histoire, sources à l'appui. Après : vos souvenirs du futur… et le personnel du musée qui y traîne. Faites défiler vers la droite.</p>

      <div className="timeline-bar">
        <p className="timeline-legend"><span className="l-real">Réel</span><span className="l-imag">Souvenir du futur</span></p>
        <div className="timeline-controls">
          <button type="button" className="button button-ghost" onClick={() => scrollBy(-1)} aria-label="Années précédentes"><span aria-hidden="true">←</span></button>
          <button type="button" className="button button-ghost" onClick={() => scrollBy(1)} aria-label="Années suivantes"><span aria-hidden="true">→</span></button>
        </div>
      </div>

      <div className="timeline-wrap">
        <ol className="timeline-scroll" ref={scroller} aria-label="Frise chronologique de 2006 à 2046" tabIndex={0}>
          {items.slice(0, nowIndex === -1 ? items.length : nowIndex).map((e, k) => node(e, k))}
          <li className="timeline-now" aria-label="Aujourd'hui, 2026">
            <div><small>Aujourd'hui</small><strong>2026</strong><small>vous êtes ici</small></div>
          </li>
          {nowIndex !== -1 && items.slice(nowIndex).map((e, k) => node(e, k + nowIndex))}
          <li id="frise-fin" className="timeline-now is-end">
            <div><strong>2046</strong><small>fin du voyage</small></div>
          </li>
        </ol>
      </div>

      <p className="timeline-end card-bristol">
        Arrivé en 2046 ? <Link to="/livre-or">Laissez un souvenir dans le livre d'or</Link> pour les prochains visiteurs.
      </p>
    </section>
  )
}
