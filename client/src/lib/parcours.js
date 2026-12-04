export const MAX_STEPS = 40
export const MINUTES_PER_STEP = 3

export function getParcours(search, exhibits, currentId) {
  const rawIds = new URLSearchParams(search).get('parcours')
  if (!rawIds || !exhibits) return null

  const ids = rawIds.split(',')
  if (ids.length > MAX_STEPS) return null

  const publicIds = new Set(exhibits.filter((exhibit) => !exhibit.secret).map((exhibit) => exhibit.id))
  const steps = [...new Set(ids.filter((id) => publicIds.has(id)))]
  const index = steps.indexOf(currentId)
  return index < 0 ? null : { steps, index }
}

export function parcoursLink(id, steps) {
  const search = new URLSearchParams({ parcours: steps.join(',') })
  return `/fiche/${encodeURIComponent(id)}?${search}`
}

/**
 * Étape suivante ou précédente depuis le hall : on reste sur la même page (la scène 3D n'est pas reconstruite)
 * et la caméra glisse jusqu'au tableau. À passer à <Link to=… state={STEP_STATE}> : le hall compte alors la visite,
 * comme le ferait la page #/fiche/… (statistiques, Top 5).
 */
export function hallStep(id, steps) {
  return `/?${new URLSearchParams({ piece: id, parcours: steps.join(',') })}`
}
export const STEP_STATE = { countHit: true }

/**
 * Visite guidée proposée à tous (sans assistant) : dans chaque salle, sa première pièce réelle et son dernier
 * souvenir du futur, le tout dans l'ordre chronologique — un aller simple de 2006 à 2046. Salon VIP exclu.
 */
export function guidedTour(exhibits) {
  const byRoom = new Map()
  for (const e of exhibits ?? []) {
    if (e.secret) continue
    const r = byRoom.get(e.room) ?? {}
    if (e.real && !r.real) r.real = e
    if (!e.real) r.future = e
    byRoom.set(e.room, r)
  }
  return [...byRoom.values()].flatMap((r) => [r.real, r.future].filter(Boolean))
    .sort((a, b) => a.year - b.year).map((e) => e.id).slice(0, MAX_STEPS)
}

export function guidedTourLink(exhibits) {
  const steps = guidedTour(exhibits)
  return steps.length ? parcoursLink(steps[0], steps) : null
}
