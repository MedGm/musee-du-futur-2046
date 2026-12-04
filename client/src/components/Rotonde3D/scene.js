// Galerie du temps : architecture 3D fixe en matières réalistes (marbre, laiton), ouverte sur un ciel HDRI (Poly Haven, CC0).
// Le couloir va de l'entrée (2006, z = 0) au fond (2046, z = -length) ; les tableaux sont placés par gallery.js.
import {
  BoxGeometry, CanvasTexture, CylinderGeometry, Group, InstancedMesh, LatheGeometry, Mesh,
  MeshBasicMaterial, MeshStandardMaterial, Object3D, PlaneGeometry, RepeatWrapping, SRGBColorSpace, Vector2,
} from 'three'
import { GALLERY } from './gallery.js'

/** Repères de décennie au sol : juste avant la première pièce de chaque décennie exposée (2010, 2020, 2030, 2040). */
export function decadeMarkers(layout) {
  const out = []
  for (const decade of [2010, 2020, 2030, 2040]) {
    const first = layout.find((p) => p.exhibit.year >= decade && p.exhibit.year < decade + 10)
    if (first) out.push({ year: decade, z: first.z + .6 })
  }
  return out
}

/* ---------- Textures procédurales (navigateur uniquement) ---------- */
const hasDom = () => typeof document !== 'undefined'

/** Marbre : fond clair + veines sinueuses grises. */
function marbleTexture(repeatX = 1, repeatY = repeatX) {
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
  t.repeat.set(repeatX, repeatY)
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

/** Fût cannelé : un cylindre dont le rayon creuse 20 cannelures. */
function flutedShaft(h, r) {
  const geo = new CylinderGeometry(r, r * 1.08, h, 48, 1, false)
  const p = geo.attributes.position
  const v = new Vector2()
  for (let i = 0; i < p.count; i++) {
    v.set(p.getX(i), p.getZ(i))
    const len = v.length()
    if (len < 1e-4) continue
    const a = Math.atan2(v.y, v.x)
    const k = 1 - .06 * Math.max(0, Math.cos(a * 20)) ** 4
    p.setX(i, v.x * k)
    p.setZ(i, v.y * k)
  }
  geo.computeVertexNormals()
  return geo
}

/** Base ou chapiteau tournés (profil de moulures). */
function moulding(scale = 1, flip = false) {
  const pts = [[0, 0], [.62, 0], [.62, .1], [.52, .14], [.56, .24], [.44, .3], [.4, .42], [0, .42]]
    .map(([x, y]) => new Vector2(x * scale, (flip ? .42 - y : y) * scale))
  if (flip) pts.reverse()
  return new LatheGeometry(pts, 32)
}

/** Plaque de décennie incrustée au sol (« 2010 »). */
function decadePlate(year) {
  if (!hasDom()) return new MeshBasicMaterial({ color: '#b89258' })
  const c = document.createElement('canvas')
  c.width = 512; c.height = 128
  const g = c.getContext('2d')
  g.fillStyle = '#2b241d'; g.fillRect(0, 0, 512, 128)
  g.strokeStyle = '#c9a24a'; g.lineWidth = 8; g.strokeRect(8, 8, 496, 112)
  g.fillStyle = '#e9c46a'; g.font = 'bold 76px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'
  g.fillText(`${year}s`, 256, 68)
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  return new MeshStandardMaterial({ map: t, roughness: .4, metalness: .3 })
}

/**
 * Le couloir : sol de marbre avec tapis central, deux murs à lambris, pilastres cannelés entre les tableaux,
 * corniche dorée, verrière ouverte sur le ciel (poutres), mur du fond avec socle pour le buste, repères de décennie.
 * Les éléments répétés sont instanciés (un appel de dessin par type) : fluide sur carte graphique intégrée.
 */
export function makeGallery(length, markers = []) {
  const g = new Group()
  const { wallX, spacing, start } = GALLERY
  const H = 5.4
  const zMid = (1.5 - length) / 2 // centre du couloir (de z = +1.5 à z = -length)
  const span = length + 1.5
  const marble = new MeshStandardMaterial({ color: '#efe9df', map: marbleTexture(1), roughness: .32, metalness: 0 })
  const floorMat = new MeshStandardMaterial({ color: '#ffffff', map: marbleTexture(2, span / 3.2), roughness: .2, metalness: 0 })
  const wallMat = new MeshStandardMaterial({ color: '#e8dccb', map: marbleTexture(span / 6, 1), roughness: .75, metalness: 0 })
  const panel = new MeshStandardMaterial({ color: '#5a3f2a', roughness: .55, metalness: 0 })
  const trim = new MeshStandardMaterial({ color: '#c9a24a', roughness: .28, metalness: 1 })
  const runner = new MeshStandardMaterial({ color: '#7d2a24', roughness: .9, metalness: 0 })

  const add = (geo, mat, x, y, z, ry = 0) => { const m = new Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; g.add(m); return m }

  // sol + tapis rouge central bordé de laiton
  add(new BoxGeometry(wallX * 2 + .4, .3, span), floorMat, 0, -.15, zMid)
  add(new BoxGeometry(1.6, .02, span - 1), runner, 0, .01, zMid)
  for (const x of [-.82, .82]) add(new BoxGeometry(.05, .025, span - 1), trim, x, .012, zMid)

  // murs, lambris, cimaise et corniche, des deux côtés
  for (const side of [-1, 1]) {
    add(new BoxGeometry(.2, H, span), wallMat, side * (wallX + .1), H / 2, zMid)
    add(new BoxGeometry(.06, .95, span), panel, side * (wallX - .03), .475, zMid)
    add(new BoxGeometry(.08, .05, span), trim, side * (wallX - .05), .97, zMid)
    add(new BoxGeometry(.5, .22, span), trim, side * (wallX - .1), H - .11, zMid)
    add(new BoxGeometry(1.4, .25, span), marble, side * (wallX - .55), H + .12, zMid) // bord de la verrière
  }
  // mur d'entrée (2006) et mur du fond (2046)
  add(new BoxGeometry(wallX * 2 + .4, H, .2), wallMat, 0, H / 2, 1.6)
  add(new BoxGeometry(wallX * 2 + .4, H, .2), wallMat, 0, H / 2, -length - .1)
  add(new BoxGeometry(wallX * 2 + .4, .22, .5), trim, 0, H - .11, -length + .1)

  // pilastres entre les tableaux (mur gauche : tableaux à z = -(start + k·spacing) ; mur droit : décalés d'un demi-pas)
  const dummy = new Object3D()
  const spots = []
  for (const side of [-1, 1]) {
    const first = side < 0 ? start - spacing / 2 : start
    for (let z = first; z < length - .6; z += spacing) spots.push([side * (wallX - .2), -z])
  }
  const instanced = (geo, mat, y) => {
    const m = new InstancedMesh(geo, mat, spots.length)
    spots.forEach(([x, z], i) => { dummy.position.set(x, y, z); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix) })
    g.add(m)
    return m
  }
  instanced(flutedShaft(H - .7, .2), marble, .3 + (H - .7) / 2)
  instanced(moulding(.42), trim, 0)
  instanced(moulding(.42, true), trim, H - .4 - .18)

  // poutres de la verrière (le ciel passe entre elles)
  const beams = []
  for (let z = -1; z > -length; z -= spacing * 1.5) beams.push(z)
  const beam = new InstancedMesh(new BoxGeometry(wallX * 2, .22, .24), trim, beams.length)
  beams.forEach((z, i) => { dummy.position.set(0, H + .3, z); dummy.updateMatrix(); beam.setMatrixAt(i, dummy.matrix) })
  g.add(beam)

  // ombres peintes sous les pilastres
  const shadows = new InstancedMesh(new PlaneGeometry(1.2, 1.2), new MeshBasicMaterial({ map: blobTexture(), transparent: true, depthWrite: false }), spots.length)
  spots.forEach(([x, z], i) => { dummy.position.set(x * .97, .015, z); dummy.rotation.set(-Math.PI / 2, 0, 0); dummy.updateMatrix(); shadows.setMatrixAt(i, dummy.matrix) })
  dummy.rotation.set(0, 0, 0)
  g.add(shadows)

  // socle du buste, au fond (2046)
  const plinth = add(new CylinderGeometry(.9, 1, 1.2, 48), marble, 0, .6, -length + 1.6)
  plinth.userData.plinth = true
  add(new CylinderGeometry(.93, .93, .06, 48), trim, 0, 1.2, -length + 1.6)
  const ps = blobShadow(2.8); ps.position.z = -length + 1.6; g.add(ps)

  // repères de décennie : bande de laiton en travers du couloir + plaque au sol
  for (const m of markers) {
    add(new BoxGeometry(wallX * 2 - .2, .02, .06), trim, 0, .014, m.z)
    const plate = add(new PlaneGeometry(1.4, .35), decadePlate(m.year), 0, .022, m.z + .35)
    plate.rotation.x = -Math.PI / 2
  }

  g.userData.bustSpot = { x: 0, y: 1.2, z: -length + 1.6 }
  g.userData.beams = beams // z des poutres : les lustres y sont accrochés
  g.userData.beamBottom = H + .3 - .11
  return g
}
