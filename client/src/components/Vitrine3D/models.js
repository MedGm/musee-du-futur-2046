// Objets 3D des fiches, construits à partir de formes simples (aucun fichier 3D téléchargé).
// Style « illustration » : matériaux toon (aplats) + contours à l'encre, couleurs du Dossier 2046.
import {
  BoxGeometry, CatmullRomCurve3, Color, ConeGeometry, CylinderGeometry, DataTexture, EdgesGeometry, Group,
  LineBasicMaterial, LineSegments, Mesh, MeshToonMaterial, NearestFilter, RedFormat, SphereGeometry, TorusGeometry,
  TubeGeometry, Vector3,
} from 'three'

export const INK = '#1d1a16'
export const PAPER = '#fffaf0'
const BANANA = '#ffd400'
const STAMP = '#b3261e'
const GREY = '#c9c3b6'

const BY_ID = {
  'agent-banane-2033': 'banana',
  'telescope-face-cachee-2045': 'moon',
  'agi-2032': 'cookie',
  'convention-2040': 'document',
  'enquete-2046': 'magnifier',
  'stage-eternel-2029': 'badge',
}
const BY_ROOM = { espace: 'rocket', sante: 'dna', climat: 'turbine', numerique: 'phone', societe: 'houses', secrete: 'hourglass' }

export const MODEL_KINDS = ['rocket', 'dna', 'turbine', 'phone', 'houses', 'hourglass', 'banana', 'moon', 'cookie', 'document', 'magnifier', 'badge']

/** L'objet exposé dans la vitrine d'une fiche : objet de l'histoire si la fiche en a un, sinon celui de sa salle. */
export function modelKind(exhibit) {
  return BY_ID[exhibit?.id] ?? BY_ROOM[exhibit?.room] ?? 'hourglass'
}

/* ---------- Matériaux : 3 tons, comme une illustration imprimée ---------- */
let gradient = null
function toonGradient() {
  if (!gradient) {
    gradient = new DataTexture(new Uint8Array([90, 170, 255]), 3, 1, RedFormat)
    gradient.minFilter = gradient.magFilter = NearestFilter
    gradient.needsUpdate = true
  }
  return gradient
}
const inkLines = new LineBasicMaterial({ color: INK })
const mat = (color) => new MeshToonMaterial({ color: new Color(color), gradientMap: toonGradient() })

/** Une pièce : maillage toon + contour encre. */
function part(geometry, color, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, outline = true } = {}) {
  const mesh = new Mesh(geometry, mat(color))
  mesh.castShadow = true
  mesh.position.set(x, y, z)
  mesh.rotation.set(rx, ry, rz)
  if (outline) mesh.add(new LineSegments(new EdgesGeometry(geometry, 35), inkLines))
  return mesh
}

/* ---------- Les objets ---------- */
const BUILDERS = {
  rocket(c) {
    const g = new Group()
    g.add(part(new CylinderGeometry(.42, .5, 1.7, 24), PAPER, { y: 1.05 }))
    g.add(part(new ConeGeometry(.42, .8, 24), c, { y: 2.3 }))
    g.add(part(new TorusGeometry(.17, .05, 8, 24), INK, { y: 1.4, z: .44 }))
    g.add(part(new SphereGeometry(.14, 16, 12), c, { y: 1.4, z: .42, outline: false }))
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2
      g.add(part(new BoxGeometry(.06, .6, .5), c, { x: Math.sin(a) * .5, y: .45, z: Math.cos(a) * .5, ry: a }))
    }
    g.add(part(new ConeGeometry(.22, .35, 16), BANANA, { y: .05, rx: Math.PI }))
    return g
  },
  dna(c) {
    const g = new Group()
    const helix = new Group()
    for (let i = 0; i < 14; i++) {
      const y = .25 + i * .17
      const a = i * .55
      const p1 = new Vector3(Math.cos(a) * .55, y, Math.sin(a) * .55)
      const p2 = new Vector3(-p1.x, y, -p1.z)
      helix.add(part(new SphereGeometry(.11, 14, 10), c, { ...p1, outline: false }))
      helix.add(part(new SphereGeometry(.11, 14, 10), INK, { ...p2, outline: false }))
      helix.add(part(new CylinderGeometry(.03, .03, 1.1, 6), i % 2 ? BANANA : PAPER, { y, ry: -a, rz: Math.PI / 2, outline: false }))
    }
    g.add(helix)
    g.userData.tick = (t) => { helix.rotation.y = t * .6 }
    return g
  },
  turbine(c) {
    const g = new Group()
    g.add(part(new CylinderGeometry(.07, .14, 2.4, 12), PAPER, { y: 1.2 }))
    g.add(part(new BoxGeometry(.28, .22, .5), c, { y: 2.45 }))
    const rotor = new Group()
    rotor.position.set(0, 2.45, .3)
    for (let i = 0; i < 3; i++) {
      const blade = part(new BoxGeometry(.1, 1.1, .03), PAPER, { y: .55 })
      const arm = new Group(); arm.rotation.z = (i / 3) * Math.PI * 2; arm.add(blade); rotor.add(arm)
    }
    rotor.add(part(new SphereGeometry(.09, 12, 10), c, { outline: false }))
    g.add(rotor)
    g.userData.tick = (t) => { rotor.rotation.z = t * 1.4 }
    return g
  },
  phone(c) {
    const g = new Group()
    g.add(part(new BoxGeometry(1, 1.9, .14), INK, { y: 1.2 }))
    g.add(part(new BoxGeometry(.84, 1.55, .02), PAPER, { y: 1.25, z: .08, outline: false }))
    for (let i = 0; i < 3; i++) g.add(part(new BoxGeometry(.5 - i * .1, .06, .02), c, { x: -.08 + i * .05, y: 1.6 - i * .22, z: .1, outline: false }))
    g.add(part(new BoxGeometry(.7, .4, .06), c, { x: .7, y: 2.2, z: .1, rz: -.1 }))
    g.add(part(new SphereGeometry(.05, 10, 8), PAPER, { y: .38, z: .08, outline: false }))
    return g
  },
  houses(c) {
    const g = new Group()
    const house = (x, h, color, s = 1) => {
      g.add(part(new BoxGeometry(.6 * s, h, .6 * s), color, { x, y: h / 2 }))
      g.add(part(new ConeGeometry(.5 * s, .45 * s, 4), color === PAPER ? c : PAPER, { x, y: h + .22 * s, ry: Math.PI / 4 }))
      g.add(part(new BoxGeometry(.16 * s, .3, .02), INK, { x, y: .15, z: .31 * s, outline: false }))
    }
    house(-.75, .7, PAPER, .85)
    house(0, 1.05, c, 1.05)
    house(.75, .7, PAPER, .85)
    return g
  },
  hourglass() {
    const g = new Group()
    g.add(part(new CylinderGeometry(.7, .7, .1, 24), INK, { y: .05 }))
    g.add(part(new CylinderGeometry(.7, .7, .1, 24), INK, { y: 2.25 }))
    g.add(part(new ConeGeometry(.55, 1, 24, 1, true), PAPER, { y: .65, rx: Math.PI }))
    g.add(part(new ConeGeometry(.55, 1, 24, 1, true), PAPER, { y: 1.65 }))
    g.add(part(new ConeGeometry(.35, .35, 24), BANANA, { y: .28, outline: false }))
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2
      g.add(part(new CylinderGeometry(.04, .04, 2.1, 8), INK, { x: Math.sin(a) * .62, y: 1.15, z: Math.cos(a) * .62, outline: false }))
    }
    return g
  },
  banana() {
    const g = new Group()
    const curve = new CatmullRomCurve3([new Vector3(-.25, .35, 0), new Vector3(.05, 1.1, 0), new Vector3(.1, 1.9, 0), new Vector3(-.15, 2.55, 0), new Vector3(-.3, 2.75, 0)])
    const fruit = part(new TubeGeometry(curve, 40, .34, 16, false), BANANA)
    g.add(fruit)
    g.add(part(new SphereGeometry(.34, 16, 12), BANANA, { x: -.25, y: .35, outline: false }))
    g.add(part(new CylinderGeometry(.05, .08, .25, 8), '#6b4a12', { x: -.33, y: 2.85, rz: .6 }))
    // costume-cravate et sourire figé
    g.add(part(new CylinderGeometry(.42, .46, .55, 20), INK, { x: -.2, y: .3 }))
    g.add(part(new ConeGeometry(.1, .4, 4), STAMP, { x: -.12, y: .65, z: .4, rx: Math.PI }))
    g.add(part(new SphereGeometry(.07, 10, 8), PAPER, { x: -.05, y: 1.5, z: .3, outline: false }))
    g.add(part(new SphereGeometry(.07, 10, 8), PAPER, { x: .22, y: 1.5, z: .22, outline: false }))
    g.add(part(new TorusGeometry(.17, .025, 6, 20, Math.PI), INK, { x: .06, y: 1.27, z: .3, rz: Math.PI, outline: false }))
    return g
  },
  moon(c) {
    const g = new Group()
    const moon = part(new SphereGeometry(.95, 32, 24), GREY, { y: 1.35, outline: false })
    for (const [x, y, z, r] of [[.4, .3, .8, .18], [-.5, -.2, .75, .13], [.1, -.5, .8, .1], [-.2, .5, .85, .09]]) {
      moon.add(part(new CylinderGeometry(r, r * .8, .05, 16), '#a8a193', { x, y, z, rx: Math.PI / 2 - .4, outline: false }))
    }
    g.add(moon)
    // la banane qui « fait coucou » depuis le bord de la Lune
    const curve = new CatmullRomCurve3([new Vector3(.75, 1.9, 0), new Vector3(1.05, 2.35, .1), new Vector3(1.0, 2.8, .1)])
    g.add(part(new TubeGeometry(curve, 20, .14, 10, false), BANANA))
    g.add(part(new SphereGeometry(.045, 8, 6), INK, { x: 1.05, y: 2.45, z: .24, outline: false }))
    g.add(part(new SphereGeometry(.045, 8, 6), INK, { x: .94, y: 2.43, z: .24, outline: false }))
    g.add(part(new CylinderGeometry(.03, .03, .5, 6), c, { x: -1.15, y: .6, rz: .3 }))
    return g
  },
  cookie() {
    const g = new Group()
    const cookie = part(new CylinderGeometry(.8, .8, .2, 32), '#c68b4a', { y: 1.3, rx: Math.PI / 2 })
    for (const [x, y] of [[.3, .2], [-.25, .35], [-.35, -.25], [.2, -.35], [.05, .02]]) {
      cookie.add(part(new SphereGeometry(.08, 10, 8), '#3b2412', { x, y: .11, z: y, outline: false }))
    }
    g.add(cookie)
    g.add(part(new TorusGeometry(1, .08, 10, 48), STAMP, { y: 1.3, z: .15 }))
    g.add(part(new BoxGeometry(1.9, .14, .14), STAMP, { y: 1.3, z: .16, rz: -Math.PI / 4 }))
    return g
  },
  document() {
    const g = new Group()
    for (let i = 0; i < 4; i++) g.add(part(new BoxGeometry(1.2, .03, 1.6), PAPER, { y: .2 + i * .05, ry: (i - 1.5) * .08 }))
    for (let i = 0; i < 4; i++) g.add(part(new BoxGeometry(.8 - i * .12, .01, .06), GREY, { x: -.1, y: .4, z: -.5 + i * .2, outline: false }))
    const stamp = new Group()
    stamp.position.set(.3, .42, .35)
    stamp.add(part(new CylinderGeometry(.28, .28, .1, 24), STAMP))
    stamp.add(part(new CylinderGeometry(.08, .1, .5, 12), '#6b4a12', { y: .3 }))
    stamp.add(part(new SphereGeometry(.16, 12, 10), '#6b4a12', { y: .62 }))
    g.add(stamp)
    g.userData.tick = (t) => { stamp.position.y = .42 + Math.max(0, Math.sin(t * 2)) * .5 }
    return g
  },
  magnifier(c) {
    const g = new Group()
    const lens = new Group()
    lens.position.set(0, 1.5, 0)
    lens.add(part(new TorusGeometry(.6, .09, 12, 40), INK))
    const glass = part(new CylinderGeometry(.58, .58, .03, 32), '#cfe0ff', { rx: Math.PI / 2, outline: false })
    glass.material.transparent = true
    glass.material.opacity = .55
    lens.add(glass)
    lens.add(part(new CylinderGeometry(.08, .1, 1, 12), c, { x: .7, y: -.7, rz: Math.PI / 4 }))
    g.add(lens)
    g.add(part(new SphereGeometry(.25, 16, 12), BANANA, { x: -.1, y: 1.45, z: -.4, outline: false }))
    g.userData.tick = (t) => { lens.rotation.z = Math.sin(t) * .15 }
    return g
  },
  badge(c) {
    const g = new Group()
    g.add(part(new BoxGeometry(1.1, 1.5, .04), PAPER, { y: 1.2 }))
    g.add(part(new BoxGeometry(1.1, .35, .05), c, { y: 1.78 }))
    g.add(part(new BoxGeometry(.5, .55, .02), GREY, { y: 1.25, z: .03, outline: false }))
    g.add(part(new BoxGeometry(.7, .06, .02), INK, { y: .75, z: .03, outline: false }))
    g.add(part(new TorusGeometry(.12, .03, 8, 20), GREY, { y: 2.05 }))
    g.add(part(new CylinderGeometry(.015, .015, 1.4, 6), STAMP, { y: 2.75, outline: false }))
    return g
  },
}

/** Construit l'objet d'une vitrine (Group three.js). La couleur est celle de la salle. */
export function buildModel(kind, roomColor) {
  const build = BUILDERS[kind] ?? BUILDERS.hourglass
  const g = build(roomColor)
  g.name = kind
  return g
}
