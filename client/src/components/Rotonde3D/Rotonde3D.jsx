import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ACESFilmicToneMapping, CanvasTexture, DirectionalLight, Fog, Group, HemisphereLight, Mesh, MeshStandardMaterial,
  PerspectiveCamera, PlaneGeometry, Raycaster, Scene, SRGBColorSpace, TextureLoader, Vector2, Vector3, WebGLRenderer,
} from 'three'
import { getEraYear } from '../../lib/era.js'
import { makeHall, makeGoldenBanana, piecesFor, skyOf } from './scene.js'
import { fitHeight, loadModel, loadSky } from './assets.js'
import { HALL, clampToHall, stepPlayer } from './roam.js'
import './rotonde.css'

const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
const FRAME_RING = 6.4

/** Cartel sous un tableau : année + titre, dessinés dans une texture. */
function plaque(exhibit) {
  const c = document.createElement('canvas')
  c.width = 512; c.height = 128
  const g = c.getContext('2d')
  g.fillStyle = '#1d1a16'; g.fillRect(0, 0, 512, 128)
  g.strokeStyle = '#c9a24a'; g.lineWidth = 6; g.strokeRect(6, 6, 500, 116)
  g.fillStyle = '#e9c46a'; g.font = 'bold 30px Georgia, serif'; g.fillText(String(exhibit.year), 26, 50)
  g.fillStyle = '#fffaf0'; g.font = '26px Georgia, serif'
  const words = exhibit.title.split(' ')
  let line = ''; let y = 92
  for (const w of words) {
    if (g.measureText(line + w).width > 460 && line) { g.fillText(line.trim(), 26, y); line = ''; y += 30; if (y > 122) break }
    line += w + ' '
  }
  if (y <= 122) g.fillText(line.trim(), 26, y)
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  return new Mesh(new PlaneGeometry(1.3, .325), new MeshStandardMaterial({ map: t, roughness: .5, metalness: .2 }))
}

// Le musée en 3D, en promenade libre : ZQSD/flèches pour marcher, glisser pour regarder, clic au sol pour y aller,
// clic sur un tableau pour s'en approcher et ouvrir sa fiche. Pièces exposées et lumière suivent la machine temporelle.
export default function Rotonde3D({ exhibits }) {
  const host = useRef(null)
  const navigate = useNavigate()
  const [year, setYear] = useState(getEraYear)
  const [hover, setHover] = useState(null)
  const [status, setStatus] = useState('Ouverture du musée…')
  const pieces = piecesFor(exhibits, year)
  const api = useRef({})
  const input = useRef({ forward: 0, strafe: 0, turn: 0 })

  useEffect(() => {
    const onEra = (e) => setYear(e.detail.year)
    window.addEventListener('musee:era', onEra)
    return () => window.removeEventListener('musee:era', onEra)
  }, [])

  useEffect(() => {
    const el = host.current
    if (!el) return
    const still = reducedMotion()
    let disposed = false
    const scene = new Scene()
    scene.fog = new Fog('#f6d3a2', 35, 160)
    const camera = new PerspectiveCamera(62, 1, .05, 400)
    const renderer = new WebGLRenderer({ antialias: true })
    // Résolution adaptative : on part de 1 et on ajuste selon la fluidité mesurée (cartes graphiques modestes).
    const maxRatio = Math.min(window.devicePixelRatio, 1.25)
    let ratio = Math.min(1, maxRatio)
    renderer.setPixelRatio(ratio)
    renderer.outputColorSpace = SRGBColorSpace
    renderer.toneMapping = ACESFilmicToneMapping
    // Pas d'ombres calculées : trop lourdes pour les cartes graphiques intégrées (mesuré : ×3 sur le temps d'image).
    // Les ombres sont peintes au sol (voir blobShadow dans scene.js).
    const refreshShadows = () => {}
    el.appendChild(renderer.domElement)

    scene.add(new HemisphereLight('#fff1d6', '#6b5a45', .6))
    const sun = new DirectionalLight('#ffd9a8', 2.4)
    sun.position.set(-14, 11, -10)
    scene.add(sun)
    if (import.meta.env.DEV) window.__rotonde = { renderer, scene, sun, camera } // outil de mesure en développement
    const hall = makeHall()
    scene.add(hall)
    const banana = makeGoldenBanana()
    banana.position.set(-5.6, 0, -4.2)
    scene.add(banana)
    const floating = new Group() // horloges et chandelier qui flottent
    scene.add(floating)
    const frames = new Group()
    scene.add(frames)

    // Joueur : position au sol + regard (yaw/pitch). On entre face au buste.
    const player = { pos: { x: 0, z: 5.2 }, yaw: 0, pitch: .1 }
    let walkTo = null
    let approach = null

    // Ciel HDRI + modèles (Poly Haven, CC0). En cas d'échec, la rotonde reste visitable sans eux.
    loadSky(renderer).then(({ background, env }) => {
      if (disposed) return
      scene.background = background
      scene.environment = env
      refreshShadows()
      api.current.setYear?.(getEraYear())
    }).catch(() => {})
    Promise.all([loadModel('bust'), loadModel('chandelier')]).then(([bust, chandelier]) => {
      if (disposed) return
      fitHeight(bust, 3.6)
      bust.position.y = 1.3
      bust.rotation.y = 0 // face à l'entrée
      scene.add(bust)
      fitHeight(chandelier, 2.2)
      chandelier.position.y = 6.2
      floating.add(chandelier)
      floating.traverse((o) => { o.castShadow = false }) // ce qui flotte ne projette pas d'ombre (ombres figées)
      refreshShadows()
      setStatus('')
    }).catch(() => setStatus(''))

    const resize = () => {
      const [w, h] = [el.clientWidth, el.clientHeight]
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(el)
    let visible = true
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting })
    io.observe(el)

    // Regard à la souris / au doigt ; un appui sans glisser = clic (tableau ou sol).
    const ray = new Raycaster()
    const ptr = new Vector2()
    let drag = null
    const toNdc = (ev) => {
      const r = renderer.domElement.getBoundingClientRect()
      ptr.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1)
      ray.setFromCamera(ptr, camera)
      return r
    }
    const frameHit = () => {
      let o = ray.intersectObjects(frames.children, true)[0]?.object
      while (o && !o.userData.exhibit) o = o.parent
      return o
    }
    const onDown = (ev) => { drag = { x: ev.clientX, y: ev.clientY, moved: 0 }; renderer.domElement.setPointerCapture?.(ev.pointerId) }
    const onMove = (ev) => {
      if (drag) {
        const dx = ev.clientX - drag.x
        const dy = ev.clientY - drag.y
        drag.moved += Math.abs(dx) + Math.abs(dy)
        drag.x = ev.clientX; drag.y = ev.clientY
        player.yaw += dx * .0045
        player.pitch = Math.max(-.5, Math.min(.7, player.pitch + dy * .0035))
        return
      }
      const r = toNdc(ev)
      const hit = frameHit()
      renderer.domElement.style.cursor = hit ? 'pointer' : 'grab'
      frames.children.forEach((f) => { f.userData.hot = f === hit })
      setHover(hit ? { title: hit.userData.exhibit.title, year: hit.userData.exhibit.year, x: ev.clientX - r.left, y: ev.clientY - r.top } : null)
    }
    const onUp = (ev) => {
      const wasClick = drag && drag.moved < 6
      drag = null
      if (!wasClick) return
      toNdc(ev)
      const hit = frameHit()
      if (hit) {
        const e = hit.userData.exhibit
        if (still) { navigate(`/fiche/${e.id}`); return }
        const fp = hit.position
        const d = Math.hypot(fp.x, fp.z)
        approach = { id: e.id, to: clampToHall({ x: fp.x - (fp.x / d) * 1.9, z: fp.z - (fp.z / d) * 1.9 }), look: fp }
        return
      }
      const floorHit = ray.intersectObject(hall, true).find((h) => h.point.y > -.05 && h.point.y < .1)
      if (floorHit) walkTo = clampToHall({ x: floorHit.point.x, z: floorHit.point.z })
    }
    renderer.domElement.addEventListener('pointerdown', onDown)
    renderer.domElement.addEventListener('pointermove', onMove)
    renderer.domElement.addEventListener('pointerup', onUp)
    renderer.domElement.addEventListener('pointerleave', () => setHover(null))

    // Clavier (quand la scène a le focus) : ZQSD / WASD pour marcher, flèches pour marcher et tourner.
    const KEYS = { z: ['forward', 1], w: ['forward', 1], s: ['forward', -1], q: ['strafe', -1], a: ['strafe', -1], d: ['strafe', 1],
      arrowup: ['forward', 1], arrowdown: ['forward', -1], arrowleft: ['turn', -1], arrowright: ['turn', 1] }
    const onKey = (down) => (e) => {
      const k = KEYS[e.key.toLowerCase()]
      if (!k) return
      e.preventDefault()
      input.current[k[0]] = down ? k[1] : 0
      walkTo = null
    }
    const kd = onKey(true)
    const ku = onKey(false)
    const blur = () => { input.current = { forward: 0, strafe: 0, turn: 0 } }
    el.addEventListener('keydown', kd)
    el.addEventListener('keyup', ku)
    el.addEventListener('blur', blur)

    let raf = 0
    let frames60 = 0
    let tick = performance.now()
    let last = performance.now()
    const t0 = last
    const look = new Vector3()
    const loop = () => {
      raf = requestAnimationFrame(loop)
      const now = performance.now()
      const dt = Math.min(.05, (now - last) / 1000)
      last = now
      if (!visible) return
      // Toutes les 1,5 s : sous 25 images/s on baisse la résolution, au-dessus de 45 on la remonte (30 images/s suffisent pour marcher).
      frames60++
      if (now - tick > 1500) {
        const fps = frames60 / ((now - tick) / 1000)
        const next = fps < 25 ? Math.max(.55, ratio - .15) : fps > 45 ? Math.min(maxRatio, ratio + .1) : ratio
        if (next !== ratio) { ratio = next; renderer.setPixelRatio(ratio); resize() }
        frames60 = 0; tick = now
      }
      const t = (now - t0) / 1000
      const inp = input.current
      player.yaw += inp.turn * dt * 1.6
      player.pos = stepPlayer(player.pos, player.yaw, inp, dt)
      const goal = approach?.to ?? walkTo
      if (goal) {
        const dx = goal.x - player.pos.x
        const dz = goal.z - player.pos.z
        const d = Math.hypot(dx, dz)
        if (d < .08) {
          walkTo = null
          if (approach) { const id = approach.id; approach = null; navigate(`/fiche/${id}`) }
        } else {
          const v = Math.min(d, HALL.speed * 1.4 * dt)
          player.pos = clampToHall({ x: player.pos.x + (dx / d) * v, z: player.pos.z + (dz / d) * v })
          if (approach) {
            const want = Math.atan2(-(approach.look.x - player.pos.x), -(approach.look.z - player.pos.z))
            let diff = want - player.yaw
            diff = Math.atan2(Math.sin(diff), Math.cos(diff))
            player.yaw += diff * Math.min(1, dt * 5)
            player.pitch += (0 - player.pitch) * Math.min(1, dt * 4)
          }
        }
      }
      camera.position.set(player.pos.x, HALL.eye, player.pos.z)
      look.set(player.pos.x - Math.sin(player.yaw) * Math.cos(player.pitch), HALL.eye + Math.sin(player.pitch), player.pos.z - Math.cos(player.yaw) * Math.cos(player.pitch))
      camera.lookAt(look)
      if (!still) {
        floating.children.forEach((o, i) => {
          if (o.userData.baseY !== undefined) { o.position.y = o.userData.baseY + Math.sin(t * .8 + i) * .25; o.rotation.y += dt * .3 }
          else o.rotation.y = t * .08
        })
        frames.children.forEach((f, i) => { f.position.y = f.userData.baseY + Math.sin(t * .7 + i * 1.3) * .06 })
      }
      frames.children.forEach((f) => {
        const s = f.userData.hot ? 1.06 : 1
        f.scale.setScalar(f.scale.x + (s - f.scale.x) * .2)
      })
      renderer.render(scene, camera)
    }
    loop()

    const texLoader = new TextureLoader()
    api.current = {
      setYear(y) {
        const s = skyOf(y)
        hall.userData.recolor(s)
        scene.fog.color.set(s.horizon)
        renderer.toneMappingExposure = s.exposure
        scene.backgroundIntensity = .55 + s.exposure * .45
        renderer.domElement.style.filter = s.sepia > .01 ? `sepia(${s.sepia.toFixed(2)}) contrast(${(1 + s.sepia * .15).toFixed(2)})` : ''
      },
      // Les pièces de l'époque, encadrées et accrochées en cercle face au buste, à hauteur d'yeux.
      async setPieces(list) {
        let model
        try { model = await loadModel('frame') } catch { return }
        if (disposed) return
        frames.clear()
        const ref = fitHeight(model, 1.5)
        list.forEach((e, i) => {
          const a = (i / list.length) * Math.PI * 2 + Math.PI / 2 + .32
          const holder = new Group()
          const frame = ref.clone(true)
          frame.traverse((o) => {
            if (o.isMesh && o.material?.name?.includes('canvas')) {
              o.material = o.material.clone()
              const tex = texLoader.load(e.image)
              tex.colorSpace = SRGBColorSpace
              tex.flipY = false // convention des UV glTF
              o.material.map = tex
              o.material.roughness = .55
            }
          })
          frame.traverse((o) => { o.castShadow = false })
          holder.add(frame)
          const p = plaque(e)
          p.position.set(0, -.28, .03)
          holder.add(p)
          holder.position.set(Math.cos(a) * FRAME_RING, 1.05, Math.sin(a) * FRAME_RING)
          holder.lookAt(0, 1.05, 0)
          Object.assign(holder.userData, { exhibit: e, baseY: 1.05 })
          frames.add(holder)
        })
        refreshShadows()
      },
    }

    return () => {
      disposed = true
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      el.removeEventListener('keydown', kd)
      el.removeEventListener('keyup', ku)
      el.removeEventListener('blur', blur)
      scene.traverse((o) => {
        o.geometry?.dispose()
        if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => { m.map?.dispose(); m.dispose() })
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

  // Boutons tactiles : maintenir pour marcher ou tourner.
  const hold = (key, value) => ({
    onPointerDown: () => { input.current[key] = value },
    onPointerUp: () => { input.current[key] = 0 },
    onPointerLeave: () => { input.current[key] = 0 },
  })

  return (
    <div className="rotonde">
      <div ref={host} className="rotonde-stage" tabIndex={0} role="application"
        aria-label={`Musée en 3D, année ${year}. Cliquez dans la scène puis marchez avec Z Q S D ou les flèches ; glissez pour regarder ; les pièces sont aussi listées sous la scène.`} />
      {status && <p className="rotonde-status type" role="status">{status}</p>}
      {hover && (
        <p className="rotonde-tip" style={{ left: hover.x, top: hover.y }} aria-hidden="true">
          <span className="type">{hover.year}</span> {hover.title}
        </p>
      )}
      <div className="rotonde-pad" aria-hidden="true">
        <button type="button" tabIndex={-1} {...hold('turn', -1)}>↺</button>
        <button type="button" tabIndex={-1} {...hold('forward', 1)}>▲</button>
        <button type="button" tabIndex={-1} {...hold('turn', 1)}>↻</button>
        <button type="button" tabIndex={-1} className="pad-back" {...hold('forward', -1)}>▼</button>
      </div>
      <p className="rotonde-hint type" aria-hidden="true">Z Q S D / flèches pour marcher · glisser pour regarder · clic au sol pour y aller · clic sur un tableau pour l'ouvrir</p>
      <nav className="rotonde-list" aria-label={`Pièces exposées dans la rotonde (autour de ${year})`}>
        {pieces.map((p) => <Link key={p.id} to={`/fiche/${p.id}`}><span className="type">{p.year}</span> {p.title}</Link>)}
      </nav>
    </div>
  )
}
