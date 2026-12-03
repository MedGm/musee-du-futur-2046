// Rotonde du Musée du Futur : architecture 3D en matières réalistes (marbre, métal, eau).
// La lumière vient d'un vrai ciel HDRI (Poly Haven, CC0) chargé à part ; ici, la géométrie et les matières.
// Le ton de la pierre, du métal et du brouillard suit l'année de la machine temporelle.
import {
  BoxGeometry, CanvasTexture, Color, CylinderGeometry, DoubleSide, Group, InstancedMesh, LatheGeometry, Mesh, MeshPhysicalMaterial,
  MeshBasicMaterial, MeshStandardMaterial, Object3D, PlaneGeometry, RepeatWrapping, RingGeometry, SRGBColorSpace, TorusGeometry, Vector2,
} from 'three'
import { lerpColor, clampYear } from '../../lib/era.js'

/** Ambiance par époque : pierre, métal, brouillard, exposition, filtre sépia (2006 = photo d'archive). */
export const SKIES = [
  { year: 2006, top: '#7a5a3a', horizon: '#c79a62', stone: '#cdb48c', trim: '#8a5a2b', sea: '#3d4a52', exposure: .62, sepia: .55 },
  { year: 2016, top: '#6f8fb0', horizon: '#e9c69a', stone: '#e3dccf', trim: '#a8823c', sea: '#2f5672', exposure: .8, sepia: .18 },
  { year: 2026, top: '#4f86c6', horizon: '#f6d3a2', stone: '#efe9df', trim: '#c9a24a', sea: '#24587e', exposure: .92, sepia: 0 },
  { year: 2036, top: '#3c7fd8', horizon: '#e2eef6', stone: '#f4f6f7', trim: '#b9c6cf', sea: '#1d5f8c', exposure: 1.0, sepia: 0 },
  { year: 2046, top: '#2f7cf0', horizon: '#fbe9c2', stone: '#fbf7ee', trim: '#e3ac22', sea: '#1c6aa0', exposure: 1.08, sepia: 0 },
]

export function skyOf(year) {
  const y = clampYear(year)
  const i = Math.min(SKIES.length - 2, Math.floor((y - 2006) / 10))
  const [a, b] = [SKIES[i], SKIES[i + 1]]
  const t = (y - a.year) / (b.year - a.year)
  const out = { year: y }
  for (const k of ['top', 'horizon', 'stone', 'trim', 'sea']) out[k] = lerpColor(a[k], b[k], t)
  for (const k of ['exposure', 'sepia']) out[k] = a[k] + (b[k] - a[k]) * t
  return out
}

/** Les pièces exposées dans la rotonde : les plus proches de l'année choisie (au plus `max`), triées par année. */
export function piecesFor(exhibits, year, max = 10) {
  const y = clampYear(year)
  return [...(exhibits ?? [])]
    .filter((e) => !e.secret)
    .sort((a, b) => Math.abs(a.year - y) - Math.abs(b.year - y) || a.year - b.year)
    .slice(0, max)
    .sort((a, b) => a.year - b.year)
}

/* ---------- Textures procédurales (navigateur uniquement) ---------- */
const hasDom = () => typeof document !== 'undefined'

/** Marbre : fond clair + veines sinueuses grises. */
function marbleTexture(repeat = 1) {
  if (!hasDom()) return null
  const c = document.createElement('canvas')
  c.width = c.height = 512
  const g = c.getContext('2d')
  g.fillStyle = '#f2efe9'
  g.fillRect(0, 0, 512, 512)
  for (let v = 0; v < 26; v++) {
    g.strokeStyle = `rgba(${90 + Math.random() * 40}, ${88 + Math.random() * 30}, ${85 + Math.random() * 30}, ${.05 + Math.random() * .18})`
    g.lineWidth = .5 + Math.random() * 2.2
    g.beginPath()
    let x = Math.random() * 512
    let y = 0
    g.moveTo(x, y)
    while (y < 512) { x += (Math.random() - .5) * 38; y += 10 + Math.random() * 18; g.lineTo(x, y) }
    g.stroke()
  }
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  t.wrapS = t.wrapT = RepeatWrapping
  t.repeat.set(repeat, repeat)
  return t
}

/** Sol : marbre avec cercles concentriques et rose des vents incrustés. */
function floorTexture() {
  if (!hasDom()) return null
  const c = document.createElement('canvas')
  c.width = c.height = 1024
  const g = c.getContext('2d')
  const m = marbleTexture()
  g.drawImage(m.image, 0, 0, 1024, 1024)
  g.translate(512, 512)
  for (const [r, w, col] of [[500, 18, '#b89258'], [430, 6, '#3a3027'], [300, 10, '#b89258'], [180, 5, '#3a3027'], [120, 14, '#b89258']]) {
    g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.stroke()
  }
  g.fillStyle = 'rgba(58, 48, 39, .55)'
  for (let i = 0; i < 16; i++) {
    g.rotate(Math.PI / 8)
    g.beginPath(); g.moveTo(0, -300); g.lineTo(14, -190); g.lineTo(-14, -190); g.closePath(); g.fill()
  }
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  return t
}

/** Ombre peinte au sol (dégradé radial) : remplace les ombres calculées, beaucoup trop coûteuses sur les petites cartes graphiques. */
let blobTex = null
function blobTexture() {
  if (!hasDom()) return null
  if (!blobTex) {
    const c = document.createElement('canvas')
    c.width = c.height = 128
    const g = c.getContext('2d')
    const r = g.createRadialGradient(64, 64, 4, 64, 64, 64)
    r.addColorStop(0, 'rgba(40, 30, 20, .55)')
    r.addColorStop(1, 'rgba(40, 30, 20, 0)')
    g.fillStyle = r
    g.fillRect(0, 0, 128, 128)
    blobTex = new CanvasTexture(c)
  }
  return blobTex
}
export function blobShadow(size) {
  const m = new Mesh(new PlaneGeometry(size, size), new MeshBasicMaterial({ map: blobTexture(), transparent: true, depthWrite: false }))
  m.rotation.x = -Math.PI / 2
  m.position.y = .012
  return m
}

/* ---------- Architecture ---------- */
export const COLUMN_RADIUS = 8.4

/** Fût cannelé : un cylindre dont le rayon creuse 20 cannelures. */
function flutedShaft(h = 7, r = .36) {
  const geo = new CylinderGeometry(r, r * 1.08, h, 60, 1, false)
  const p = geo.attributes.position
  const v = new Vector2()
  for (let i = 0; i < p.count; i++) {
    v.set(p.getX(i), p.getZ(i))
    const len = v.length()
    if (len < 1e-4) continue
    const a = Math.atan2(v.y, v.x)
    const k = 1 - .06 * Math.max(0, Math.cos(a * 20)) ** 4
    p.setX(i, (v.x / len) * len * k)
    p.setZ(i, (v.y / len) * len * k)
  }
  geo.computeVertexNormals()
  return geo
}

/** Base ou chapiteau tournés (profil de moulures). */
function moulding(flip = false) {
  const pts = [[0, 0], [.62, 0], [.62, .1], [.52, .14], [.56, .24], [.44, .3], [.4, .42], [0, .42]].map(([x, y]) => new Vector2(x, flip ? .42 - y : y))
  if (flip) pts.reverse()
  return new LatheGeometry(pts, 48)
}

/** La rotonde : sol de marbre, 14 colonnes cannelées, entablement, escalier vers le ciel, mer à l'horizon. */
export function makeHall() {
  const g = new Group()
  const marble = new MeshStandardMaterial({ color: '#efe9df', map: marbleTexture(1), roughness: .32, metalness: 0 })
  const trim = new MeshStandardMaterial({ color: '#c9a24a', roughness: .28, metalness: 1 })
  const floorMat = new MeshStandardMaterial({ color: '#ffffff', map: floorTexture(), roughness: .22, metalness: 0 })
  const sea = new MeshPhysicalMaterial({ color: '#24587e', roughness: .08, metalness: 0, clearcoat: 1, clearcoatRoughness: .05 })

  const water = new Mesh(new RingGeometry(10, 300, 96, 1), sea)
  water.rotation.x = -Math.PI / 2
  water.position.y = -1.4
  g.add(water)
  const floor = new Mesh(new CylinderGeometry(10, 10, .3, 96), [marble, floorMat, marble])
  floor.position.y = -.15
  floor.receiveShadow = true
  g.add(floor)
  for (let i = 0; i < 3; i++) { // marches qui descendent vers la mer
    const step = new Mesh(new CylinderGeometry(10.4 + i * .5, 10.4 + i * .5, .34, 96), marble)
    step.position.y = -.47 - i * .34
    step.receiveShadow = true
    g.add(step)
  }

  // Colonnes : chaque pièce (fût, base, chapiteau, tailloir) est dessinée en un seul appel pour les 14 colonnes.
  const dummy = new Object3D()
  const instanced = (geo, mat, y, shadow) => {
    const m = new InstancedMesh(geo, mat, 14)
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2
      dummy.position.set(Math.cos(a) * COLUMN_RADIUS, y, Math.sin(a) * COLUMN_RADIUS)
      dummy.updateMatrix()
      m.setMatrixAt(i, dummy.matrix)
    }
    m.castShadow = shadow
    m.receiveShadow = true
    g.add(m)
  }
  instanced(flutedShaft(), marble, 3.92, true)
  const shadows = new InstancedMesh(new PlaneGeometry(2.4, 2.4), new MeshBasicMaterial({ map: blobTexture(), transparent: true, depthWrite: false }), 14)
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2
    dummy.position.set(Math.cos(a) * COLUMN_RADIUS + .5, .012, Math.sin(a) * COLUMN_RADIUS + .4)
    dummy.rotation.set(-Math.PI / 2, 0, 0)
    dummy.updateMatrix()
    shadows.setMatrixAt(i, dummy.matrix)
  }
  dummy.rotation.set(0, 0, 0)
  g.add(shadows)
  instanced(moulding(), trim, 0, false)
  instanced(moulding(true), trim, 7.42, false)
  instanced(new BoxGeometry(1.3, .18, 1.3), marble, 7.93, false)
  const entab = new Mesh(new CylinderGeometry(COLUMN_RADIUS + .9, COLUMN_RADIUS + .9, .9, 96, 1, true), marble)
  entab.position.y = 8.47
  entab.material.side = DoubleSide
  g.add(entab)
  const cornice = new Mesh(new TorusGeometry(COLUMN_RADIUS + .9, .16, 12, 96), trim)
  cornice.rotation.x = Math.PI / 2
  cornice.position.y = 8.95
  g.add(cornice)
  const frieze = new Mesh(new TorusGeometry(COLUMN_RADIUS + .9, .08, 8, 96), trim)
  frieze.rotation.x = Math.PI / 2
  frieze.position.y = 8.05
  g.add(frieze)

  // escalier en colimaçon qui monte vers le ciel (surréaliste, comme dans les pochettes) — un seul appel de dessin
  const steps = new InstancedMesh(new BoxGeometry(1.5, .16, .62), marble, 34)
  for (let i = 0; i < 34; i++) {
    const a = i * .23 + 2.4
    dummy.position.set(Math.cos(a) * 9.6, .2 + i * .3, Math.sin(a) * 9.6)
    dummy.rotation.set(0, -a, 0)
    dummy.updateMatrix()
    steps.setMatrixAt(i, dummy.matrix)
  }
  steps.castShadow = steps.receiveShadow = true
  g.add(steps)

  // socle central du buste
  const plinth = new Mesh(new CylinderGeometry(1.7, 1.9, 1.3, 64), marble)
  plinth.position.y = .65
  plinth.castShadow = plinth.receiveShadow = true
  g.add(plinth)
  const plinthRing = new Mesh(new TorusGeometry(1.72, .06, 8, 64), trim)
  plinthRing.rotation.x = Math.PI / 2
  plinthRing.position.y = 1.28
  g.add(plinthRing)
  const plinthShadow = blobShadow(5.4)
  g.add(plinthShadow)

  g.userData.materials = { marble, trim, sea }
  g.userData.recolor = (sky) => {
    marble.color.set(sky.stone)
    trim.color.set(sky.trim)
    sea.color.set(sky.sea)
  }
  return g
}

/** Petite statue dorée d'Agent Banane (métal or qui reflète le ciel). */
export function makeGoldenBanana() {
  const gold = new MeshStandardMaterial({ color: '#e8b33a', metalness: 1, roughness: .18 })
  const g = new Group()
  const profile = []
  for (let i = 0; i <= 24; i++) {
    const t = i / 24
    profile.push(new Vector2(.05 + Math.sin(t * Math.PI) * .32 + (t < .15 ? .08 : 0), t * 2.4))
  }
  const body = new Mesh(new LatheGeometry(profile, 40), gold)
  body.rotation.z = -.18
  body.castShadow = true
  const ped = new Mesh(new CylinderGeometry(.55, .65, .9, 40), new MeshStandardMaterial({ color: '#1d1a16', roughness: .4 }))
  ped.position.y = .45
  body.position.y = .9
  g.add(ped, body, blobShadow(1.8))
  return g
}

export { Color }
