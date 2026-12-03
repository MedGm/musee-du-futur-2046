import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  AmbientLight, DirectionalLight, Fog, Group, PCFSoftShadowMap, PerspectiveCamera, Raycaster, Scene, SRGBColorSpace, Vector2, Vector3, WebGLRenderer,
} from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { buildModel, modelKind } from '../Vitrine3D/models.js'
import { getEraYear } from '../../lib/era.js'
import { makeRotunda, makeSky, makeStatue, piecesFor, skyOf } from './scene.js'
import './rotonde.css'

const ROOM_COLORS = { sante: '#b3261e', climat: '#2f6b3a', espace: '#2b50ff', numerique: '#6b3fa0', societe: '#8a5512', secrete: '#1d1a16' }
const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

// La rotonde du musée : on regarde autour (glisser, doigt, flèches), on clique sur une pièce pour s'en approcher
// et ouvrir sa fiche. Les pièces exposées et la lumière suivent l'année de la machine temporelle.
export default function Rotonde3D({ exhibits }) {
  const host = useRef(null)
  const navigate = useNavigate()
  const [year, setYear] = useState(getEraYear)
  const [hover, setHover] = useState(null) // { title, year, x, y }
  const pieces = piecesFor(exhibits, year)
  const api = useRef({})

  useEffect(() => {
    const onEra = (e) => setYear(e.detail.year)
    window.addEventListener('musee:era', onEra)
    return () => window.removeEventListener('musee:era', onEra)
  }, [])

  // Scène : construite une fois.
  useEffect(() => {
    const el = host.current
    if (!el) return
    const still = reducedMotion()
    const scene = new Scene()
    scene.fog = new Fog('#ffffff', 30, 90)
    const camera = new PerspectiveCamera(50, 1, .1, 200)
    camera.position.set(1.2, 2.3, 6.1) // à l'intérieur de la colonnade
    const renderer = new WebGLRenderer({ antialias: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.outputColorSpace = SRGBColorSpace
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = PCFSoftShadowMap
    el.appendChild(renderer.domElement)

    const sky = makeSky()
    scene.add(sky)
    scene.add(new AmbientLight('#fff4e0', 1.5))
    const sun = new DirectionalLight('#fff1d6', 2.4)
    sun.position.set(-8, 14, 6)
    sun.castShadow = true
    sun.shadow.mapSize.set(2048, 2048)
    Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12 })
    sun.shadow.bias = -0.001
    sun.shadow.normalBias = .03
    scene.add(sun)
    const rotunda = makeRotunda()
    scene.add(rotunda)
    const statue = makeStatue(buildModel('banana', '#e3ac22'))
    scene.add(statue)
    const ring = new Group()
    scene.add(ring)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.target.set(0, 2.4, 0)
    controls.enableDamping = true
    controls.enablePan = false
    controls.minDistance = 3.6
    controls.maxDistance = 6.3
    controls.minPolarAngle = .95
    controls.maxPolarAngle = 1.6
    controls.autoRotate = !still
    controls.autoRotateSpeed = .5
    controls.addEventListener('start', () => { controls.autoRotate = false })

    const resize = () => {
      const [w, h] = [el.clientWidth, el.clientHeight]
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      // Grand écran : la carte de titre couvre la gauche, on recadre la scène vers la droite.
      if (w > 832) camera.setViewOffset(w, h, -w * .16, 0, w, h)
      else camera.clearViewOffset()
      camera.updateProjectionMatrix()
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(el)
    let visible = true
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting })
    io.observe(el)

    // Survol et clic sur les pièces (un clic = un appui sans glisser).
    const ray = new Raycaster()
    const ptr = new Vector2()
    let down = null
    let flying = null
    const pick = (ev) => {
      const r = renderer.domElement.getBoundingClientRect()
      ptr.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1)
      ray.setFromCamera(ptr, camera)
      let o = ray.intersectObjects(ring.children, true)[0]?.object
      while (o && !o.userData.exhibit) o = o.parent
      return o ? { obj: o, x: ev.clientX - r.left, y: ev.clientY - r.top } : null
    }
    const onMove = (ev) => {
      const hit = pick(ev)
      renderer.domElement.style.cursor = hit ? 'pointer' : 'grab'
      ring.children.forEach((c) => { c.userData.hot = c === hit?.obj })
      setHover(hit ? { title: hit.obj.userData.exhibit.title, year: hit.obj.userData.exhibit.year, x: hit.x, y: hit.y } : null)
    }
    const onDown = (ev) => { down = { x: ev.clientX, y: ev.clientY } }
    const onUp = (ev) => {
      if (!down || Math.hypot(ev.clientX - down.x, ev.clientY - down.y) > 6) { down = null; return }
      down = null
      const hit = pick(ev)
      if (!hit) return
      const id = hit.obj.userData.exhibit.id
      if (still) { navigate(`/fiche/${id}`); return }
      // On s'approche de la pièce, puis la fiche s'ouvre.
      const target = hit.obj.position.clone()
      flying = { from: camera.position.clone(), to: target.clone().multiplyScalar(1.6).setY(target.y + .6), look: target, t: 0, id }
      controls.autoRotate = false
    }
    renderer.domElement.addEventListener('pointermove', onMove)
    renderer.domElement.addEventListener('pointerdown', onDown)
    renderer.domElement.addEventListener('pointerup', onUp)
    renderer.domElement.addEventListener('pointerleave', () => setHover(null))

    const onKey = (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
      e.preventDefault()
      controls.autoRotate = false
      const p = camera.position.clone().sub(controls.target)
      p.applyAxisAngle(new Vector3(0, 1, 0), (e.key === 'ArrowLeft' ? -1 : 1) * Math.PI / 16)
      camera.position.copy(controls.target).add(p)
    }
    el.addEventListener('keydown', onKey)

    let raf = 0
    const t0 = performance.now()
    const loop = () => {
      raf = requestAnimationFrame(loop)
      if (!visible) return
      const t = (performance.now() - t0) / 1000
      ring.children.forEach((c, i) => {
        if (!still) {
          c.position.y = c.userData.baseY + Math.sin(t * .9 + i) * .18
          c.rotation.y = t * .35 + i
          c.userData.model.userData.tick?.(t)
        }
        const s = c.userData.hot ? .55 : .42
        c.scale.lerp(new Vector3(s, s, s), .2)
      })
      if (flying) {
        flying.t = Math.min(1, flying.t + .03)
        const k = 1 - (1 - flying.t) ** 3
        camera.position.lerpVectors(flying.from, flying.to, k)
        controls.target.lerp(flying.look, .08)
        if (flying.t >= 1) { const id = flying.id; flying = null; navigate(`/fiche/${id}`) }
      } else {
        controls.update()
      }
      camera.lookAt(controls.target)
      renderer.render(scene, camera)
    }
    loop()

    api.current = {
      // Ambiance de l'époque : ciel, brouillard, pierre, mer, or de la statue.
      setYear(y) {
        const s = skyOf(y)
        sky.material.uniforms.top.value.set(s.top)
        sky.material.uniforms.horizon.value.set(s.horizon)
        scene.fog.color.set(s.horizon)
        rotunda.userData.recolor(s)
        statue.userData.plinth.material.color.set(s.stone)
      },
      // Pièces exposées : un anneau d'objets qui flottent entre la statue et les colonnes.
      setPieces(list) {
        ring.children.forEach((c) => c.traverse((o) => { o.geometry?.dispose() }))
        ring.clear()
        list.forEach((e, i) => {
          const a = (i / list.length) * Math.PI * 2 + .3
          const holder = new Group()
          const model = buildModel(modelKind(e), ROOM_COLORS[e.room] ?? '#1d1a16')
          model.position.y = -1.2
          holder.add(model)
          holder.position.set(Math.cos(a) * 3.2, 1.7 + (i % 3) * .75, Math.sin(a) * 3.2)
          holder.scale.setScalar(.42)
          Object.assign(holder.userData, { exhibit: e, model, baseY: holder.position.y })
          ring.add(holder)
        })
      },
    }

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      el.removeEventListener('keydown', onKey)
      controls.dispose()
      scene.traverse((o) => {
        o.geometry?.dispose()
        if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose())
      })
      renderer.dispose()
      renderer.domElement.remove()
      api.current = {}
    }
  }, [navigate])

  const ids = pieces.map((p) => p.id).join(',')
  useEffect(() => { api.current.setYear?.(year) }, [year])
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { api.current.setPieces?.(pieces) }, [ids])

  return (
    <div className="rotonde">
      <div ref={host} className="rotonde-stage" tabIndex={0} role="application"
        aria-label={`Rotonde du musée en 3D, année ${year}. Glissez ou utilisez les flèches gauche et droite pour regarder autour ; les pièces sont aussi listées sous la scène.`} />
      {hover && (
        <p className="rotonde-tip" style={{ left: hover.x, top: hover.y }} aria-hidden="true">
          <span className="type">{hover.year}</span> {hover.title}
        </p>
      )}
      <p className="rotonde-hint type" aria-hidden="true">Glissez pour regarder autour · cliquez sur une pièce pour vous en approcher</p>
      <nav className="rotonde-list" aria-label={`Pièces exposées dans la rotonde (autour de ${year})`}>
        {pieces.map((p) => <Link key={p.id} to={`/fiche/${p.id}`}><span className="type">{p.year}</span> {p.title}</Link>)}
      </nav>
    </div>
  )
}
