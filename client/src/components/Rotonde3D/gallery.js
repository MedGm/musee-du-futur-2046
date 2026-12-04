// Galerie du temps : un couloir fixe où l'on avance de 2006 (entrée, z = 0) vers 2046 (fond, z négatif).
// Les tableaux sont accrochés par ordre d'année, en alternant mur gauche (x < 0) et mur droit (x > 0).
// Calculs purs (testés) : placement, marche bornée, pose de caméra face à un tableau, année où l'on se trouve.

export const GALLERY = { width: 6.4, spacing: 2.4, start: 3, eye: 1.65, speed: 2.8, wallX: 3.2, margin: .9 }

/** Pièces publiques triées par année (ordre stable), avec leur place au mur. */
export function galleryLayout(exhibits) {
  const list = (exhibits ?? []).filter((e) => !e.secret).map((e, k) => [e, k])
    .sort((a, b) => a[0].year - b[0].year || a[1] - b[1]).map(([e]) => e)
  const { start, spacing, wallX } = GALLERY
  return list.map((exhibit, i) => {
    const side = i % 2 ? 1 : -1
    return { exhibit, side, x: side * wallX, z: -(start + Math.floor(i / 2) * spacing + (i % 2) * spacing / 2) }
  })
}

/** Longueur du couloir (distance de l'entrée au mur du fond) pour n tableaux. */
export function galleryLength(n) {
  return GALLERY.start + Math.ceil(n / 2) * GALLERY.spacing + 3
}

/** Ramène un point du sol dans le couloir praticable (on s'arrête avant les murs et les deux bouts). */
export function clampToGallery(p, length) {
  const xMax = GALLERY.wallX - GALLERY.margin
  return {
    x: Math.max(-xMax, Math.min(xMax, p.x)),
    z: Math.max(-length + 1.2, Math.min(1.5, p.z)),
  }
}

/** Un pas de marche. yaw 0 = regard vers -z (vers 2046). input.forward / input.strafe ∈ [-1, 1], dt en secondes. */
export function stepPlayer(pos, yaw, input, dt, length) {
  const f = input.forward ?? 0
  const s = input.strafe ?? 0
  if (!f && !s) return pos
  const v = GALLERY.speed * dt
  const dx = (-Math.sin(yaw) * f + Math.cos(yaw) * s) * v
  const dz = (-Math.cos(yaw) * f - Math.sin(yaw) * s) * v
  return clampToGallery({ x: pos.x + dx, z: pos.z + dz }, length)
}

/**
 * Pose de caméra face à un tableau accroché au mur `side` (-1 gauche, 1 droit) : la caméra se place côté couloir,
 * à la distance où le tableau (hauteur `height`) occupe la part `fill` de l'écran.
 */
export function lockPose(center, side, height, fovDeg, fill = .8) {
  const d = (height / fill) / (2 * Math.tan((fovDeg * Math.PI) / 360))
  return {
    pos: { x: center.x - side * d, y: center.y, z: center.z },
    look: { x: center.x, y: center.y, z: center.z },
    distance: d,
  }
}

/** Point où s'arrêter pour regarder un tableau en marchant (au milieu du couloir, en face). */
export function viewSpot(piece, length) {
  return clampToGallery({ x: piece.x - piece.side * 1.9, z: piece.z }, length)
}

/** Tableau le plus proche de la position z du visiteur (null si aucune pièce). */
export function pieceAt(z, layout) {
  if (!layout?.length) return null
  let best = layout[0]
  for (const p of layout) if (Math.abs(p.z - z) < Math.abs(best.z - z)) best = p
  return best
}

/** Année du tableau le plus proche (null si aucune pièce). */
export function yearAt(z, layout) {
  return pieceAt(z, layout)?.exhibit.year ?? null
}
