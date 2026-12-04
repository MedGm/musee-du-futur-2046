import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ACESFilmicToneMapping, Box3, BufferAttribute, CanvasTexture, CylinderGeometry, DirectionalLight, Fog, Group, HemisphereLight, Mesh, MeshBasicMaterial,
  PerspectiveCamera, PlaneGeometry, Raycaster, Scene, SRGBColorSpace, TextureLoader, Vector2, Vector3, WebGLRenderer, BoxGeometry,
} from 'three'
import { ERAS, eraOf, eraTokens, frameStyle } from '../../lib/era.js'
import { decadeMarkers, makeGallery } from './scene.js'
import { fitHeight, loadModel, loadSky } from './assets.js'
import { GALLERY, clampToGallery, galleryLayout, galleryLength, lockPose, pieceAt, stepPlayer, viewSpot } from './gallery.js'
import ExhibitPanel from './ExhibitPanel.jsx'
import { Link } from 'react-router-dom'
import { ephemeralOf } from '../../lib/ephemeral.js'
import { parcoursStepLink } from '../../lib/parcours.js'
import { ROOM_NAMES } from '../../lib/chronoSituations.js'
import './rotonde.css'

const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
const FRAME_Y = 1.0 // bas du cadre (le tableau est centré vers 1,75 m)
const CHANDELIER_H = 1.25
const FRAME_H = 1.2 // hauteur d'un cadre (m) ; sa largeur suit le format de la peinture

/** Cartel sous un tableau, aux couleurs et à la police de son époque. */
function plaque(exhibit) {
  const t = eraTokens(exhibit.year)
  const c = document.createElement('canvas')
  c.width = 512; c.height = 128
  const g = c.getContext('2d')
  g.fillStyle = t.paper2; g.fillRect(0, 0, 512, 128)
  g.strokeStyle = t.accent; g.lineWidth = 6; g.strokeRect(6, 6, 500, 116)
  g.fillStyle = t.accent; g.font = `bold 30px ${t.title}`; g.fillText(String(exhibit.year), 26, 48)
  const after = 26 + g.measureText(String(exhibit.year)).width + 16
  g.fillStyle = t.ink2; g.font = `16px ${t.type}`; g.fillText(t.name.toUpperCase(), after, 46)
  g.fillStyle = t.ink; g.font = `24px ${t.title}`
  const words = exhibit.title.split(' ')
  let line = ''; let y = 88
  for (const w of words) {
    if (g.measureText(line + w).width > 460 && line) { g.fillText(line.trim(), 26, y); line = ''; y += 28; if (y > 118) break }
    line += w + ' '
  }
  if (y <= 118) g.fillText(line.trim(), 26, y)
  const tex = new CanvasTexture(c)
  tex.colorSpace = SRGBColorSpace
  // Comme la toile : couleurs exactes, lisibles quel que soit l'éclairage du couloir.
  return new Mesh(new PlaneGeometry(1.3, .325), new MeshBasicMaterial({ map: tex, toneMapped: false }))
}

/** Image du tableau ; vieillie (sépia) pour les années 2006–2015. Convention glTF : pas de retournement vertical. */
function paintingTexture(src, sepia, loader, onAspect) {
  if (!sepia) {
    const tex = loader.load(src, (t) => onAspect?.(t, t.image.width / t.image.height))
    tex.colorSpace = SRGBColorSpace
    tex.flipY = false
    return tex
  }
  const c = document.createElement('canvas')
  c.width = 800; c.height = 480
  const tex = new CanvasTexture(c)
  tex.colorSpace = SRGBColorSpace
  tex.flipY = false
  const img = new Image()
  img.onload = () => {
    const g = c.getContext('2d')
    g.filter = `sepia(${sepia}) contrast(1.06) brightness(.97)`
    g.drawImage(img, 0, 0, c.width, c.height)
    g.filter = 'none'
    const v = g.createRadialGradient(400, 240, 180, 400, 240, 520) // vignette de vieille photo
    v.addColorStop(0, 'rgba(60,40,20,0)'); v.addColorStop(1, `rgba(60,40,20,${(.45 * sepia).toFixed(2)})`)
    g.fillStyle = v; g.fillRect(0, 0, c.width, c.height)
    tex.needsUpdate = true
    onAspect?.(tex, c.width / c.height)
  }
  img.src = src
  return tex
}

/** Ruban rouge « Exposition éphémère » posé au-dessus d'un cadre. */
function ribbon() {
  const c = document.createElement('canvas')
  c.width = 512; c.height = 96
  const g = c.getContext('2d')
  g.fillStyle = '#b3261e'; g.beginPath(); g.moveTo(0, 0); g.lineTo(512, 0); g.lineTo(492, 48); g.lineTo(512, 96); g.lineTo(0, 96); g.lineTo(20, 48); g.closePath(); g.fill()
  g.fillStyle = '#fffaf0'; g.font = 'bold 40px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'
  g.fillText('EXPOSITION ÉPHÉMÈRE', 256, 50)
  const tex = new CanvasTexture(c)
  tex.colorSpace = SRGBColorSpace
  return new Mesh(new PlaneGeometry(.9, .17), new MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false }))
}

// Galerie du temps en 3D : un couloir fixe de 2006 (entrée) à 2046 (fond, le buste). Chaque tableau porte son année :
// cadre, cartel et image au style de son époque. ZQSD/flèches pour marcher, glisser pour regarder, clic au sol pour y aller,
// clic sur un tableau (ou sur la frise du temps sous la scène) pour s'en approcher : la caméra se cale face à lui
// et ses infos s'affichent sur le côté.
// request : { exhibit, countHit, parcours } pour ouvrir une pièce depuis un lien (#/fiche/…) ; onClose prévient l'accueil.
export default function Rotonde3D({ exhibits, request = null, onClose, guidance = null, onGuidanceEnd }) {
  const host = useRef(null)
  const trail = useRef(null)
  const [opened, setOpened] = useState(null) // { exhibit, countHit, parcours } : pièce regardée, infos sur le côté
  const locked = useRef(false)
  const lockId = useRef(null) // tableau à cadrer : la scène le lit quand ses tableaux sont accrochés
  const [hover, setHover] = useState(null)
  const [here, setHere] = useState(null) // id du tableau le plus proche du visiteur
  const [status, setStatus] = useState('Ouverture du musée…')
  const layout = useMemo(() => galleryLayout(exhibits), [exhibits])
  const expo = useMemo(() => ephemeralOf(exhibits), [exhibits]) // exposition éphémère du jour
  const expoIds = useRef(new Set())
  expoIds.current = new Set(expo.ids)
  const api = useRef({})
  const guideRef = useRef(null)
  const guideEnd = useRef(onGuidanceEnd)
  useEffect(() => { guideEnd.current = onGuidanceEnd }, [onGuidanceEnd])
  const input = useRef({ forward: 0, strafe: 0, turn: 0 })

  function openExhibit(e, meta = {}) {
    if (guideRef.current) {
      const arrived = guideRef.current === e.id
      guideRef.current = null
      api.current.cancel?.()
      guideEnd.current?.(arrived ? 'arrived' : 'cancelled')
    }
    locked.current = true
    input.current = { forward: 0, strafe: 0, turn: 0 }
    setHover(null)
    lockId.current = e.id
    api.current.lock?.(e.id)
    setOpened({ exhibit: e, countHit: true, parcours: null, ...meta })
    host.current?.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' }) // tableau et panneau entiers à l'écran
  }
  function closeExhibit() {
    api.current.unlock?.()
    lockId.current = null
    locked.current = false
    setOpened(null)
    host.current?.focus({ preventScroll: true })
    onClose?.()
  }
  // Frise du temps : on rejoint le tableau en glissant dans le couloir (ou directement si mouvements réduits), puis il s'ouvre.
  function travelTo(e) {
    if (guideRef.current) { api.current.cancel?.(); guideRef.current = null; guideEnd.current?.('cancelled') }
    if (opened) { api.current.unlock?.(); lockId.current = null; locked.current = false; setOpened(null) }
    if (!api.current.travel?.(e.id)) openExhibit(e)
  }
  const openRef = useRef(openExhibit) // lu par la boucle 3D (créée une seule fois)
  useEffect(() => { openRef.current = openExhibit })
  const openedRef = useRef(null)
  useEffect(() => { openedRef.current = opened })
  // Pièce demandée par un lien : ouverte tout de suite ; la caméra se verrouille dès que son tableau est accroché.
  // Si un tableau est déjà ouvert (étape suivante d'une visite guidée), on glisse jusqu'au nouveau sans quitter la galerie.
  useEffect(() => {
    if (!request) return
    const meta = { countHit: request.countHit, parcours: request.parcours }
    if (openedRef.current && openedRef.current.exhibit.id !== request.exhibit.id) {
      api.current.unlock?.(); lockId.current = null; locked.current = false; setOpened(null)
      if (api.current.travel?.(request.exhibit.id, meta)) return
    }
    openRef.current(request.exhibit, meta)
  }, [request])

  useEffect(() => {
    const el = host.current
    if (!el) return
    const still = reducedMotion()
    let disposed = false
    const scene = new Scene()
    scene.fog = new Fog('#efe4d0', 18, 70)
    const camera = new PerspectiveCamera(62, 1, .05, 400)
    const renderer = new WebGLRenderer({ antialias: true })
    // Résolution adaptative : on part de 1 et on ajuste selon la fluidité mesurée (cartes graphiques modestes).
    const maxRatio = Math.min(window.devicePixelRatio, 1.25)
    let ratio = Math.min(1, maxRatio)
    renderer.setPixelRatio(ratio)
    renderer.outputColorSpace = SRGBColorSpace
    renderer.toneMapping = ACESFilmicToneMapping
    renderer.toneMappingExposure = .95
    // Pas d'ombres calculées (trop lourdes pour les cartes graphiques intégrées) : ombres peintes au sol (scene.js).
    el.appendChild(renderer.domElement)

    scene.add(new HemisphereLight('#fff4e0', '#6b5a45', .75))
    // Lumière de la verrière, venue d'en haut : les deux murs sont éclairés pareil (plus de côté délavé).
    const sun = new DirectionalLight('#ffe9cc', 1.6)
    sun.position.set(0, 14, -3)
    scene.add(sun)
    if (import.meta.env.DEV) window.__rotonde = { renderer, scene, sun, camera } // outil de mesure en développement
    let hall = new Group()
    scene.add(hall)
    let length = galleryLength(0)
    let pieces = [] // placement courant (gallery.js)
    const floating = new Group() // lustres
    const chainMat = new MeshBasicMaterial({ color: '#b8923a' })
    scene.add(floating)
    const marker = new Mesh(new BoxGeometry(1.7, 2.1, .025), new MeshBasicMaterial({ color: '#ffc928', transparent: true, opacity: .35, depthWrite: false }))
    marker.visible = false
    scene.add(marker)
    const frames = new Group()
    scene.add(frames)

    // Visiteur : position au sol + regard (yaw/pitch). On entre en 2006, face au couloir.
    const player = { pos: { x: 0, z: .8 }, yaw: 0, pitch: .04 }
    let walkTo = null
    let approach = null
    let lock = null // pose verrouillée face au tableau regardé
    let blend = 0 // 0 = regard du visiteur, 1 = verrouillé sur le tableau
    const narrow = () => el.clientWidth < 720 // panneau en bas sur petit écran, sur le côté sinon

    // Ciel HDRI + modèles (Poly Haven, CC0). En cas d'échec, la galerie reste visitable sans eux.
    loadSky(renderer).then(({ background, env }) => {
      if (disposed) return
      scene.background = background
      scene.environment = env
      scene.backgroundIntensity = .95
    }).catch(() => {})
    let bust = null
    let chandelier = null
    const placeDecor = () => {
      if (bust) { const s = hall.userData.bustSpot; if (s) bust.position.set(s.x, s.y, s.z) }
      floating.clear()
      if (!chandelier) return
      // Lustres accrochés sous une poutre de la verrière (vers 20 %, 50 % et 80 % du couloir), au bout d'une chaîne.
      const beams = hall.userData.beams ?? []
      const top = (hall.userData.beamBottom ?? 5.6) - .25
      for (const k of [.2, .5, .8]) {
        const z = beams.reduce((best, b) => (Math.abs(b + length * k) < Math.abs(best + length * k) ? b : best), -length * k)
        const c = chandelier.clone(true)
        c.position.set(0, top - CHANDELIER_H, z)
        floating.add(c)
        const chain = new Mesh(new CylinderGeometry(.018, .018, .27, 8), chainMat)
        chain.position.set(0, top + .12, z)
        floating.add(chain)
      }
    }
    Promise.all([loadModel('bust'), loadModel('chandelier')]).then(([b, ch]) => {
      if (disposed) return
      fitHeight(b, 2.2)
      b.rotation.y = 0 // face à l'entrée
      bust = b
      scene.add(bust)
      fitHeight(ch, CHANDELIER_H)
      chandelier = ch
      placeDecor()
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
    // Se rendre devant un tableau (glissement), puis l'ouvrir à l'arrivée. Retourne false si le tableau n'est pas accroché.
    const goTo = (id, meta = {}) => {
      const piece = pieces.find((p) => p.exhibit.id === id)
      if (!piece) return false
      if (still) { player.pos = viewSpot(piece, length); player.yaw = piece.side > 0 ? -Math.PI / 2 : Math.PI / 2; openRef.current(piece.exhibit, meta); return true }
      walkTo = null
      approach = { exhibit: piece.exhibit, meta, to: viewSpot(piece, length), look: { x: piece.x, z: piece.z } }
      return true
    }
    const cancelGuide = () => {
      approach = null; walkTo = null
      if (guideRef.current) { guideRef.current = null; marker.visible = false; guideEnd.current?.('cancelled') }
    }
    const onDown = (ev) => { cancelGuide(); if (locked.current) return; drag = { x: ev.clientX, y: ev.clientY, moved: 0 }; renderer.domElement.setPointerCapture?.(ev.pointerId) }
    const onMove = (ev) => {
      if (locked.current) { renderer.domElement.style.cursor = 'default'; return }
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
      if (hit) { goTo(hit.userData.exhibit.id); return }
      const floorHit = ray.intersectObject(hall, true).find((h) => h.point.y > -.05 && h.point.y < .1)
      if (floorHit) { approach = null; walkTo = clampToGallery({ x: floorHit.point.x, z: floorHit.point.z }, length) }
    }
    renderer.domElement.addEventListener('pointerdown', onDown)
    renderer.domElement.addEventListener('pointermove', onMove)
    renderer.domElement.addEventListener('pointerup', onUp)
    renderer.domElement.addEventListener('pointerleave', () => setHover(null))

    // Clavier (quand la scène a le focus) : ZQSD / WASD pour marcher, flèches pour marcher et tourner.
    const KEYS = { z: ['forward', 1], w: ['forward', 1], s: ['forward', -1], q: ['strafe', -1], a: ['strafe', -1], d: ['strafe', 1],
      arrowup: ['forward', 1], arrowdown: ['forward', -1], arrowleft: ['turn', -1], arrowright: ['turn', 1] }
    const onKey = (down) => (e) => {
      if (e.key === 'Escape' && down) { cancelGuide(); return }
      const k = KEYS[e.key.toLowerCase()]
      if (!k || locked.current) return
      e.preventDefault()
      if (down) cancelGuide()
      input.current[k[0]] = down ? k[1] : 0
      walkTo = null
      approach = null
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
    let lastHere = null
    let hereTick = 0
    const t0 = last
    const look = new Vector3()
    const loop = () => {
      raf = requestAnimationFrame(loop)
      const now = performance.now()
      const dt = Math.min(.05, (now - last) / 1000)
      last = now
      if (!visible) return
      // Toutes les 1,5 s : sous 25 images/s on baisse la résolution, au-dessus de 45 on la remonte.
      frames60++
      if (now - tick > 1500) {
        const fps = frames60 / ((now - tick) / 1000)
        const next = fps < 25 ? Math.max(.55, ratio - .15) : fps > 45 ? Math.min(maxRatio, ratio + .1) : ratio
        if (next !== ratio) { ratio = next; renderer.setPixelRatio(ratio); resize() }
        frames60 = 0; tick = now
      }
      const t = (now - t0) / 1000
      const inp = input.current
      if (!locked.current) {
        player.yaw += inp.turn * dt * 1.6
        player.pos = stepPlayer(player.pos, player.yaw, inp, dt, length)
      }
      const goal = locked.current ? null : approach?.to ?? walkTo
      if (goal) {
        const dx = goal.x - player.pos.x
        const dz = goal.z - player.pos.z
        const d = Math.hypot(dx, dz)
        if (d < .08) {
          walkTo = null
          if (approach) { const { exhibit: e, meta } = approach; approach = null; openRef.current(e, meta) }
        } else {
          // Long trajet (frise du temps) : on accélère pour arriver en une seconde et demie environ.
          const v = Math.min(d, Math.max(GALLERY.speed * 1.4, d * 1.6) * dt)
          player.pos = clampToGallery({ x: player.pos.x + (dx / d) * v, z: player.pos.z + (dz / d) * v }, length)
          const target = approach ? approach.look : (d > .5 ? goal : null)
          if (target) {
            const want = Math.atan2(-(target.x - player.pos.x), -(target.z - player.pos.z))
            let diff = want - player.yaw
            diff = Math.atan2(Math.sin(diff), Math.cos(diff))
            player.yaw += diff * Math.min(1, dt * (approach && d < 3 ? 5 : 3))
            player.pitch += (0 - player.pitch) * Math.min(1, dt * 4)
          }
        }
      }
      // « Vous êtes en … » : année du tableau le plus proche, mise à jour quatre fois par seconde au plus.
      if (now - hereTick > 250) {
        hereTick = now
        const id = pieceAt(player.pos.z, pieces)?.exhibit.id ?? null
        if (id !== lastHere) { lastHere = id; setHere(id) }
      }
      camera.position.set(player.pos.x, GALLERY.eye, player.pos.z)
      look.set(player.pos.x - Math.sin(player.yaw) * Math.cos(player.pitch), GALLERY.eye + Math.sin(player.pitch), player.pos.z - Math.cos(player.yaw) * Math.cos(player.pitch))
      // Verrouillage : glissement en douceur vers la pose face au tableau (et retour à la fermeture).
      const target = locked.current && lock ? 1 : 0
      blend = still ? target : Math.max(0, Math.min(1, blend + Math.sign(target - blend) * dt * 1.8))
      if (blend > 0 && lock) {
        const k = blend * blend * (3 - 2 * blend)
        camera.position.lerp(lock.posV, k)
        look.lerp(lock.lookV, k)
        // Décale l'image pour garder le tableau au centre de la partie que le panneau ne couvre pas.
        const [w, h] = [el.clientWidth, el.clientHeight]
        if (narrow()) camera.setViewOffset(w, h, 0, h * .29 * k, w, h)
        else camera.setViewOffset(w, h, w * .2 * k, 0, w, h)
      } else if (camera.view?.enabled) camera.clearViewOffset()
      camera.lookAt(look)
      if (!still) floating.children.forEach((o) => { o.rotation.y = t * .08 })
      frames.children.forEach((f) => {
        const s = f.userData.hot ? 1.05 : 1
        f.scale.setScalar(f.scale.x + (s - f.scale.x) * .2)
      })
      renderer.render(scene, camera)
    }
    loop()

    const texLoader = new TextureLoader()
    let build = 0
    api.current = {
      lock(id) {
        const holder = frames.children.find((f) => f.userData.exhibit?.id === id)
        if (!holder) return // pas encore accroché, ou pièce du Salon VIP (hors galerie) : infos seules
        approach = null
        walkTo = null
        const box = new Box3().setFromObject(holder)
        const c = box.getCenter(new Vector3())
        const p = lockPose(c, holder.userData.side, box.getSize(new Vector3()).y, camera.fov, narrow() ? .36 : .78)
        lock = { id, posV: new Vector3(p.pos.x, p.pos.y, p.pos.z), lookV: new Vector3(p.look.x, p.look.y, p.look.z) }
        // En quittant le tableau, on reste dans le couloir, en face de lui.
        const piece = pieces.find((q) => q.exhibit.id === id)
        if (piece) { player.pos = viewSpot(piece, length); player.yaw = piece.side > 0 ? -Math.PI / 2 : Math.PI / 2; player.pitch = 0 }
      },
      unlock() { /* la pose reste connue le temps du retour en douceur */ },
      travel: goTo,
      cancel() { approach = null; walkTo = null; marker.visible = false },
      guide(id) {
        const piece = pieces.find(p => p.exhibit.id === id)
        if (!piece) return false
        marker.position.set(piece.x * .98, FRAME_Y + .7, piece.z)
        marker.lookAt(0, FRAME_Y + .7, piece.z)
        marker.visible = true
        return goTo(id)
      },
      // Construit le couloir et accroche toutes les pièces, une fois le contenu chargé.
      async setLayout(list) {
        const id = ++build
        length = galleryLength(list.length)
        pieces = list
        scene.remove(hall)
        hall = makeGallery(length, decadeMarkers(list))
        scene.add(hall)
        placeDecor()
        let model
        try {
          // Polices des cartels (chargées à la demande par le navigateur) avant de les dessiner.
          await Promise.all(ERAS.flatMap((e) => [`bold 30px ${e.title}`, `16px ${e.type}`]).map((f) => document.fonts?.load(f).catch(() => {})))
          model = await loadModel('frame')
        } catch { return }
        if (disposed || id !== build) return
        frames.clear()
        const ref = fitHeight(model, FRAME_H)
        // La toile du modèle est au format 4:3 : on recalcule ses coordonnées de texture (0→1 sur toute la toile, haut de
        // l'image en haut) pour pouvoir ensuite élargir le cadre au format de chaque peinture sans la déformer.
        let canvasAspect = 4 / 3
        ref.traverse((o) => {
          if (!o.isMesh || !o.material?.name?.includes('canvas')) return
          const geo = o.geometry.clone()
          geo.computeBoundingBox()
          const { min, max } = geo.boundingBox
          const [w, h] = [max.x - min.x, max.y - min.y]
          const pos = geo.attributes.position
          const uv = new Float32Array(pos.count * 2)
          for (let i = 0; i < pos.count; i++) { uv[2 * i] = (pos.getX(i) - min.x) / w; uv[2 * i + 1] = (max.y - pos.getY(i)) / h }
          geo.setAttribute('uv', new BufferAttribute(uv, 2))
          o.geometry = geo
          canvasAspect = w / h
        })
        const frameMats = new Map() // une matière de cadre par époque, partagée
        const sharp = Math.min(8, renderer.capabilities.getMaxAnisotropy())
        list.forEach((piece) => {
          const e = piece.exhibit
          const style = frameStyle(e.year)
          const era = eraOf(e.year).year
          const holder = new Group()
          const frame = ref.clone(true)
          const baseScaleX = frame.scale.x
          // Format de la peinture connu au chargement : le cadre s'élargit (ou s'affine) pour l'épouser ; au-delà,
          // l'image est recadrée sans déformation (portrait : on garde le haut, là où est le visage).
          const fit = (tex, aspect) => {
            const sx = Math.min(1.25, Math.max(.85, aspect / canvasAspect))
            frame.scale.x = baseScaleX * sx
            const shown = canvasAspect * sx
            if (aspect > shown) { const r = shown / aspect; tex.repeat.set(r, 1); tex.offset.set((1 - r) / 2, 0) }
            else { const r = aspect / shown; tex.repeat.set(1, r); tex.offset.set(0, (1 - r) * .2) }
            if (lockId.current === e.id) api.current.lock(e.id) // recadrer la caméra sur la nouvelle largeur
          }
          frame.traverse((o) => {
            if (!o.isMesh) return
            o.castShadow = false
            if (o.material?.name?.includes('canvas')) {
              // Toile « éclairée par le musée » : couleurs exactes de la peinture, sans reflet du ciel ni éblouissement
              // selon le mur où elle est accrochée.
              // Les peintures portent déjà le style de leur époque : le vieillissement sépia ne s'applique qu'aux illustrations.
              const sepia = e.image.endsWith('.svg') ? style.sepia : 0
              const map = paintingTexture(e.image, sepia, texLoader, fit)
              map.anisotropy = sharp // nettes même vues de biais, le long du couloir (idée d'Ismail L.)
              o.material = new MeshBasicMaterial({ map, toneMapped: false })
            } else {
              if (!frameMats.has(era)) {
                const m = o.material.clone()
                m.color.set(style.color); m.metalness = style.metalness; m.roughness = style.roughness
                frameMats.set(era, m)
              }
              o.material = frameMats.get(era)
            }
          })
          holder.add(frame)
          const p = plaque(e)
          p.position.set(0, -.28, .03)
          holder.add(p)
          if (expoIds.current.has(e.id)) {
            const r = ribbon()
            r.position.set(0, FRAME_H + .16, .03)
            holder.add(r)
          }
          holder.position.set(piece.x * .985, FRAME_Y, piece.z)
          holder.lookAt(0, FRAME_Y, piece.z) // face au couloir
          Object.assign(holder.userData, { exhibit: e, side: piece.side })
          frames.add(holder)
        })
        if (lockId.current) api.current.lock(lockId.current)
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
  }, [])

  const ids = layout.map((p) => p.exhibit.id).join(',')
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (layout.length) api.current.setLayout?.(layout) }, [ids])

  useEffect(() => {
    if (!guidance) { api.current.cancel?.(); guideRef.current = null; return }
    api.current.unlock?.()
    locked.current = false
    lockId.current = null
    setOpened(null)
    guideRef.current = guidance.id
    if (!api.current.guide?.(guidance.id)) openRef.current(guidance)
    return () => { api.current.cancel?.(); guideRef.current = null }
  }, [guidance, ids])

  // La frise suit le visiteur : le tableau le plus proche reste visible dans la bande (sans faire défiler la page).
  useEffect(() => {
    const bar = trail.current
    const cur = bar?.querySelector('[aria-current="true"]')
    if (!cur) return
    const [r, b] = [cur.getBoundingClientRect(), bar.getBoundingClientRect()]
    const left = bar.scrollLeft + (r.left - b.left) - bar.clientWidth / 2 + r.width / 2
    bar.scrollTo({ left, behavior: reducedMotion() ? 'auto' : 'smooth' })
  }, [here, opened])

  // Boutons tactiles : maintenir pour marcher ou tourner.
  const hold = (key, value) => ({
    onPointerDown: () => { api.current.cancel?.(); if (guideRef.current) { guideRef.current = null; guideEnd.current?.('cancelled') } input.current[key] = value },
    onPointerUp: () => { input.current[key] = 0 },
    onPointerLeave: () => { input.current[key] = 0 },
  })

  const current = opened?.exhibit ?? layout.find((p) => p.exhibit.id === here)?.exhibit ?? layout[0]?.exhibit
  const year = current?.year ?? 2006
  let lastDecade = null
  return (
    <div className={opened ? 'rotonde is-locked' : 'rotonde'}>
      <div ref={host} className="rotonde-stage" tabIndex={0} role="application"
        aria-label="Galerie du temps en 3D, de 2006 à 2046. Cliquez dans la scène puis marchez avec Z Q S D ou les flèches ; glissez pour regarder ; la frise du temps sous la scène mène directement à chaque tableau." />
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
      {expo.ids.length > 0 && (
        <aside className="expo-card" aria-labelledby="expo-title">
          <p className="expo-kicker type">Exposition éphémère · aujourd’hui seulement</p>
          <p id="expo-title" className="expo-title">« {expo.title} »</p>
          <p className="expo-text">{expo.ids.length} tableaux de la salle {ROOM_NAMES[expo.room]}, repérés par un ruban rouge. Demain, une autre salle.</p>
          <Link className="button" to={parcoursStepLink(expo.ids[0], expo.ids)}>Suivre l’exposition →</Link>
        </aside>
      )}
      <p className="rotonde-hint type" aria-hidden="true">Z Q S D ou flèches pour avancer dans le temps · clic sur un tableau pour le découvrir</p>
      <nav className="trail" aria-label="Frise du temps : aller directement à un tableau">
        <p className="trail-here type" aria-live="polite">
          <span>Vous êtes en</span>
          <strong>{year}</strong>
          <span>{eraOf(year).name}</span>
        </p>
        <ol ref={trail} className="trail-list">
          {layout.map(({ exhibit: e }) => {
            const decade = Math.floor(e.year / 10) * 10
            const showDecade = decade !== lastDecade
            lastDecade = decade
            const active = current?.id === e.id
            return (
              <li key={e.id} className={showDecade ? 'trail-item new-decade' : 'trail-item'} data-decade={showDecade ? `${decade}s` : undefined}>
                <button type="button" aria-current={active ? 'true' : undefined} onClick={() => travelTo(e)}
                  className={`${e.real ? 'is-real' : 'is-imagined'}${expoIds.current.has(e.id) ? ' is-ephemeral' : ''}`}
                  title={`${e.year} · ${e.title}${expoIds.current.has(e.id) ? ' · exposition éphémère du jour' : ''}`}>
                  <span className="trail-year">{e.year}</span>
                  <span className="trail-title">{e.title}</span>
                </button>
              </li>
            )
          })}
        </ol>
      </nav>
      {opened && <ExhibitPanel exhibit={opened.exhibit} countHit={opened.countHit} parcours={opened.parcours} onClose={closeExhibit} />}
    </div>
  )
}
