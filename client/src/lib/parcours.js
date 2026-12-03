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
