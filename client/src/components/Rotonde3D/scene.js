// Rotonde du Musée du Futur : décor 3D surréaliste (colonnes, escalier, ciel, mer, statue dorée).
// Le ciel et la pierre suivent l'année de la machine temporelle ; les pièces exposées sont celles de l'époque.
import {
  BackSide, BoxGeometry, Color, CylinderGeometry, Group, Mesh, MeshToonMaterial, PlaneGeometry, ShaderMaterial,
  SphereGeometry, TorusGeometry,
} from 'three'
import { lerpColor, clampYear } from '../../lib/era.js'

/** Ambiance par époque : ciel (haut, horizon), pierre, or, mer. Interpolée année par année. */
export const SKIES = [
  { year: 2006, top: '#7a5a3a', horizon: '#e0a35a', stone: '#9c8466', trim: '#6e5232', sea: '#5b4a3a' },
  { year: 2016, top: '#6f8fb0', horizon: '#f3c98f', stone: '#cfc6b6', trim: '#a88a4a', sea: '#55708a' },
  { year: 2026, top: '#4f86c6', horizon: '#ffd39a', stone: '#e6dccb', trim: '#c9a24a', sea: '#3f6f9a' },
  { year: 2036, top: '#3c7fd8', horizon: '#d9f1ff', stone: '#eef3f6', trim: '#8fd0e8', sea: '#2f78b0' },
  { year: 2046, top: '#2f7cf0', horizon: '#fff1c4', stone: '#fbf6ea', trim: '#e3ac22', sea: '#2a86c8' },
]

export function skyOf(year) {
  const y = clampYear(year)
  const i = Math.min(SKIES.length - 2, Math.floor((y - 2006) / 10))
  const [a, b] = [SKIES[i], SKIES[i + 1]]
  const t = (y - a.year) / (b.year - a.year)
  const out = { year: y }
  for (const k of ['top', 'horizon', 'stone', 'trim', 'sea']) out[k] = lerpColor(a[k], b[k], t)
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

const toon = (c) => new MeshToonMaterial({ color: new Color(c) })

/** Ciel : dôme dégradé (haut → horizon). Les couleurs sont des uniforms : on les change sans reconstruire. */
export function makeSky() {
  const material = new ShaderMaterial({
    side: BackSide, depthWrite: false,
    uniforms: { top: { value: new Color() }, horizon: { value: new Color() } },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 horizon; varying vec3 vP; void main(){ float h = clamp(vP.y * 1.6, 0.0, 1.0); gl_FragColor = vec4(mix(horizon, top, pow(h, .7)), 1.0); }',
  })
  return new Mesh(new SphereGeometry(80, 32, 16), material)
}

/** La rotonde : sol de pierre, 12 colonnes, entablement circulaire, escalier en colimaçon, mer à l'horizon. */
export function makeRotunda() {
  const g = new Group()
  const stone = toon('#e6dccb')
  const trim = toon('#c9a24a')
  const sea = new Mesh(new PlaneGeometry(400, 400), toon('#3f6f9a'))
  sea.rotation.x = -Math.PI / 2
  sea.position.y = -1.2
  g.add(sea)
  const floor = new Mesh(new CylinderGeometry(8, 8.4, 1, 64), stone)
  floor.position.y = -.5
  floor.receiveShadow = true
  g.add(floor)
  const ring = new Mesh(new TorusGeometry(4.6, .08, 8, 64), trim)
  ring.rotation.x = Math.PI / 2
  ring.position.y = .02
  g.add(ring)
  const R = 7
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2
    const col = new Group()
    col.position.set(Math.cos(a) * R, 0, Math.sin(a) * R)
    const shaft = new Mesh(new CylinderGeometry(.32, .38, 6.6, 16), stone)
    shaft.position.y = 3.4
    shaft.castShadow = true
    const base = new Mesh(new BoxGeometry(1, .3, 1), trim)
    base.position.y = .15
    const cap = new Mesh(new BoxGeometry(1, .3, 1), trim)
    cap.position.y = 6.85
    col.add(shaft, base, cap)
    g.add(col)
  }
  const entab = new Mesh(new TorusGeometry(R, .45, 6, 64), stone)
  entab.rotation.x = Math.PI / 2
  entab.position.y = 7.25
  entab.scale.z = 1.4
  g.add(entab)
  // escalier en colimaçon qui monte vers le ciel (clin d'œil surréaliste)
  for (let i = 0; i < 26; i++) {
    const a = i * .32 + 1.2
    const step = new Mesh(new BoxGeometry(1.3, .14, .5), stone)
    step.position.set(Math.cos(a) * 5.6, .1 + i * .27, Math.sin(a) * 5.6)
    step.rotation.y = -a
    step.castShadow = true
    g.add(step)
  }
  g.userData.recolor = (sky) => {
    stone.color.set(sky.stone)
    trim.color.set(sky.trim)
    sea.material.color.set(sky.sea)
  }
  return g
}

/** Statue dorée géante au centre (le modèle d'Agent Banane, coulé dans l'or), sur un socle. */
export function makeStatue(bananaModel) {
  const g = new Group()
  const plinth = new Mesh(new CylinderGeometry(1.2, 1.4, 1.2, 24), toon('#e6dccb'))
  plinth.position.y = .6
  plinth.castShadow = true
  g.add(plinth)
  const gold = toon('#e3ac22')
  bananaModel.traverse((o) => { if (o.isMesh) o.material = gold })
  bananaModel.scale.setScalar(1.25)
  bananaModel.position.y = 1.2
  g.add(bananaModel)
  g.userData.plinth = plinth
  g.userData.gold = gold
  return g
}
