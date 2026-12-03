// Data Detective : peut-on faire confiance au « Top 5 des inventions les plus visitées » ?
// Même contrat que api/lib/stats.php top_exhibits().

export const TOP_SIZE = 5
export const RULE = 'Une visite = un visiteur sur une fiche, un jour donné. Recharger la page ne compte pas une deuxième fois.'

export const exhibitIdFromPath = (path) => {
  const m = /^#\/fiche\/([a-z0-9-]+)$/.exec(path)
  return m ? m[1] : null
}

export function computeTop(rows, { dedup }) {
  const counts = new Map()
  const seen = new Set()
  for (const r of rows) {
    const id = exhibitIdFromPath(r.path)
    if (!id) continue
    if (Number.isInteger(r.hits)) {
      counts.set(id, (counts.get(id) || 0) + (dedup ? r.views : r.hits))
      continue
    }
    if (dedup) {
      const key = `${r.visit_hash}|${r.path}|${r.day}`
      if (seen.has(key)) continue
      seen.add(key)
    }
    counts.set(id, (counts.get(id) || 0) + 1)
  }
  return [...counts.entries()]
    .map(([exhibit_id, views]) => ({ exhibit_id, views }))
    .sort((a, b) => b.views - a.views || a.exhibit_id.localeCompare(b.exhibit_id))
    .slice(0, TOP_SIZE)
}

export function findDuplicates(rows) {
  const groups = new Map()
  for (const r of rows) {
    if (!exhibitIdFromPath(r.path)) continue
    const key = `${r.visit_hash}|${r.path}|${r.day}`
    const g = groups.get(key) || { visit_hash: r.visit_hash, path: r.path, day: r.day, count: 0 }
    g.count++
    groups.set(key, g)
  }
  return [...groups.values()].filter((g) => g.count > 1).sort((a, b) => b.count - a.count)
}

export function diffRanking(before, after) {
  const ids = [...new Set([...before.map((x) => x.exhibit_id), ...after.map((x) => x.exhibit_id)])]
  return ids.map((id) => {
    const bi = before.findIndex((x) => x.exhibit_id === id)
    const ai = after.findIndex((x) => x.exhibit_id === id)
    return {
      exhibit_id: id,
      before_rank: bi === -1 ? null : bi + 1,
      after_rank: ai === -1 ? null : ai + 1,
      before_views: bi === -1 ? 0 : before[bi].views,
      after_views: ai === -1 ? 0 : after[ai].views,
    }
  })
}

// Lignes simulées (marquées) pour rejouer l'anomalie quand aucun doublon réel n'existe encore.
export function simulateReloads(rows, exhibitId, times = 3) {
  const day = new Date().toISOString().slice(0, 10)
  const fake = Array.from({ length: times }, (_, i) => ({
    id: `sim-${i}`, day, path: `#/fiche/${exhibitId}`, visit_hash: 'simulation', created_at: `${day} (simulé)`, simulated: true,
  }))
  return [...fake, ...rows]
}

export function simulateAggregateReloads(rows, exhibitId, day = new Date().toISOString().slice(0, 10)) {
  return [{ path: '#/fiche/' + exhibitId, day, hits: 4, views: 1, duplicates: 3, simulated: true }, ...rows]
}
