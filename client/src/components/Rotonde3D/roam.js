// Promenade libre dans la rotonde : déplacement au sol, borné entre le socle central et la colonnade.
// outer : on s'arrête devant les tableaux (accrochés à 6,4 m du centre).
export const HALL = { inner: 2.6, outer: 5.6, eye: 1.65, speed: 2.6 }

/** Ramène un point du sol dans l'anneau praticable de la rotonde. */
export function clampToHall(p) {
  const d = Math.hypot(p.x, p.z)
  if (d === 0) return { x: 0, z: HALL.inner }
  if (d < HALL.inner) return { x: (p.x / d) * HALL.inner, z: (p.z / d) * HALL.inner }
  if (d > HALL.outer) return { x: (p.x / d) * HALL.outer, z: (p.z / d) * HALL.outer }
  return p
}

/**
 * Un pas de marche. yaw = direction du regard (0 = vers -z). input.forward / input.strafe ∈ [-1, 1].
 * dt en secondes. Retourne la nouvelle position au sol (bornée).
 */
export function stepPlayer(pos, yaw, input, dt) {
  const f = input.forward ?? 0
  const s = input.strafe ?? 0
  if (!f && !s) return pos
  const v = HALL.speed * dt
  const dx = (-Math.sin(yaw) * f + Math.cos(yaw) * s) * v
  const dz = (-Math.cos(yaw) * f - Math.sin(yaw) * s) * v
  return clampToHall({ x: pos.x + dx, z: pos.z + dz })
}

/**
 * Pose de caméra « verrouillée » face à un tableau accroché sur le cercle de la rotonde.
 * center : centre du tableau (avec son cartel), height : sa hauteur, fovDeg : champ vertical de la caméra,
 * fill : part de la hauteur d'écran qu'il doit occuper. La caméra se place côté centre de la rotonde, à hauteur du tableau.
 */
export function lockPose(center, height, fovDeg, fill = .8) {
  const d = (height / fill) / (2 * Math.tan((fovDeg * Math.PI) / 360))
  const r = Math.hypot(center.x, center.z) || 1
  return {
    pos: { x: center.x - (center.x / r) * d, y: center.y, z: center.z - (center.z / r) * d },
    look: { x: center.x, y: center.y, z: center.z },
    distance: d,
  }
}
