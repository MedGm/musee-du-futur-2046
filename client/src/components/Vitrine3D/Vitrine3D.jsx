import { useEffect, useRef } from 'react'
import {
  ACESFilmicToneMapping, AmbientLight, BoxGeometry, Color, CylinderGeometry, DirectionalLight, EdgesGeometry, Group, LineBasicMaterial, LineSegments,
  Mesh, MeshStandardMaterial, PCFShadowMap, PerspectiveCamera, PlaneGeometry, Scene, ShadowMaterial, SRGBColorSpace, Vector3, WebGLRenderer,
} from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { buildModel, modelKind, INK, PAPER } from './models.js'
import { loadSky } from '../Rotonde3D/assets.js'
import './vitrine.css'

const ROOM_COLORS = { sante: '#b3261e', climat: '#2f6b3a', espace: '#2b50ff', numerique: '#6b3fa0', societe: '#8a5512', secrete: '#1d1a16' }
const UP = new Vector3(0, 1, 0)
const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/** Socle de musée + cloche de verre (simples arêtes) : la mise en scène commune à toutes les vitrines. */
function pedestal(roomColor) {
  const g = new Group()
  const ink = new LineBasicMaterial({ color: INK })
  const box = (w, h, d, color, y) => {
    const geo = new BoxGeometry(w, h, d)
    const m = new Mesh(geo, new MeshStandardMaterial({ color: new Color(color), roughness: .35, metalness: color === roomColor ? .6 : 0 }))
    m.position.y = y
    m.receiveShadow = true
    g.add(m)
  }
  box(2.4, .9, 2.4, PAPER, -.45)
  box(2.6, .16, 2.6, roomColor, -.22) // moulure colorée sous le plateau (pas au même niveau : évite le scintillement)
  box(2.7, .1, 2.7, INK, -.95)
  const glass = new LineSegments(new EdgesGeometry(new BoxGeometry(2.3, 3.4, 2.3)), new LineBasicMaterial({ color: INK, transparent: true, opacity: .25 }))
  glass.position.y = 1.7
  g.add(glass)
  return g
}

// Une fiche = un objet exposé dans une vitrine, que le visiteur fait tourner (souris, doigt ou flèches du clavier).
export default function Vitrine3D({ exhibit }) {
  const host = useRef(null)

  useEffect(() => {
    const el = host.current
    if (!el) return
    const scene = new Scene()
    const camera = new PerspectiveCamera(32, 1, .1, 100)
    camera.position.set(4.6, 3.4, 6.2)

    const renderer = new WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.outputColorSpace = SRGBColorSpace
    renderer.toneMapping = ACESFilmicToneMapping
    // Même lumière que le musée : le ciel HDRI éclaire et se reflète dans l'or et le marbre.
    loadSky(renderer).then(({ env }) => { scene.environment = env }).catch(() => {})
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = PCFShadowMap
    el.appendChild(renderer.domElement)

    scene.add(new AmbientLight('#fff6e0', .5))
    const sun = new DirectionalLight('#ffffff', 2.2)
    sun.position.set(3, 7, 4)
    sun.castShadow = true
    sun.shadow.mapSize.set(1024, 1024)
    sun.shadow.bias = -0.0015
    sun.shadow.normalBias = 0.03
    scene.add(sun)
    const floor = new Mesh(new PlaneGeometry(14, 14), new ShadowMaterial({ opacity: .18 }))
    floor.rotation.x = -Math.PI / 2
    floor.position.y = -1
    floor.receiveShadow = true
    scene.add(floor)

    const roomColor = ROOM_COLORS[exhibit.room] ?? INK
    scene.add(pedestal(roomColor))
    const model = buildModel(modelKind(exhibit), roomColor)
    scene.add(model)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.target.set(0, 1.15, 0)
    controls.enableDamping = true
    controls.enablePan = false
    controls.minDistance = 4.5
    controls.maxDistance = 11
    controls.minPolarAngle = .35
    controls.maxPolarAngle = 1.45
    const still = reducedMotion()
    controls.autoRotate = !still
    controls.autoRotateSpeed = 1.6
    controls.addEventListener('start', () => { controls.autoRotate = false })
    controls.update()

    const resize = () => {
      const w = el.clientWidth
      const h = el.clientHeight
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(el)

    // Le rendu ne tourne que si la vitrine est visible à l'écran (batterie, CPU).
    let visible = true
    const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting })
    io.observe(el)

    let raf = 0
    const t0 = performance.now()
    const loop = () => {
      raf = requestAnimationFrame(loop)
      if (!visible) return
      const t = (performance.now() - t0) / 1000
      if (!still) model.userData.tick?.(t)
      controls.update()
      renderer.render(scene, camera)
    }
    loop()

    // Clavier : ← → font tourner l'objet (la vitrine est focalisable).
    const onKey = (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
      e.preventDefault()
      controls.autoRotate = false
      const angle = (e.key === 'ArrowLeft' ? -1 : 1) * Math.PI / 12
      const p = camera.position.clone().sub(controls.target)
      p.applyAxisAngle(UP, angle)
      camera.position.copy(controls.target).add(p)
      controls.update()
    }
    el.addEventListener('keydown', onKey)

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
    }
  }, [exhibit])

  return (
    <figure className="vitrine">
      <div ref={host} className="vitrine-stage" tabIndex={0} role="img"
        aria-label={`Objet 3D exposé pour « ${exhibit.title} ». ${exhibit.alt}. Flèches gauche et droite pour le faire tourner.`} />
      <figcaption className="type">Pièce exposée en vitrine · faites-la tourner (souris, doigt ou ← →)</figcaption>
    </figure>
  )
}
