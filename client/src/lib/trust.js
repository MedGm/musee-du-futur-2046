// Data Detective : peut-on faire confiance au « Top 5 des inventions les plus visitées » ?
// Données sources : GET api/stats.php?raw=exhibits, une ligne par fiche et par jour (7 derniers jours) :
// { day, path, hits (affichages, rechargements compris), views (visiteurs distincts), duplicates (= hits - views) }.
// Le Top 5 officiel (api/stats.php) applique déjà la règle ; ici on la rend vérifiable et on rejoue ce qui peut la tromper.

export const TOP_SIZE = 5
export const WINDOW_DAYS = 7
export const RULE = 'Visites uniques : un visiteur compte une fois par fiche et par jour (recharger la page ne compte pas), '
  + 'sur les 7 derniers jours ; les fiches sont triées par nombre de visites, puis par ordre alphabétique en cas d\'égalité.'

export const exhibitIdFromPath = (path) => {
  const m = /^#\/fiche\/([a-z0-9-]+)$/.exec(path ?? '')
  return m ? m[1] : null
}

const isoDay = (d) => d.toISOString().slice(0, 10)
const addDays = (day, n) => { const d = new Date(`${day}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return isoDay(d) }
export const today = () => isoDay(new Date())

/** Problèmes d'une ligne source : 'doublon', 'donnee-manquante', 'valeur-incoherente' (plusieurs possibles). */
export function rowIssues(row, known, day = today()) {
  const issues = []
  const id = exhibitIdFromPath(row.path)
  const counts = [row.hits, row.views]
  const bad = counts.some((n) => !Number.isInteger(n) || n < 0) || row.views > row.hits || !/^\d{4}-\d{2}-\d{2}$/.test(row.day ?? '') || row.day > day
  if (bad) issues.push('valeur-incoherente')
  if (!id || (known && !known.has(id))) issues.push('donnee-manquante')
  if (!bad && row.hits > row.views) issues.push('doublon')
  return issues
}

/** Anomalies présentes dans les lignes, par type : { doublon: [lignes], 'donnee-manquante': [...], 'valeur-incoherente': [...] }. */
export function detectAnomalies(rows, known, day = today()) {
  const out = { doublon: [], 'donnee-manquante': [], 'valeur-incoherente': [] }
  for (const r of rows) for (const k of rowIssues(r, known, day)) out[k].push(r)
  return out
}

/**
 * Classement.
 * fix=false : comptage naïf, chaque affichage compte, toutes les lignes sont prises telles quelles.
 * fix=true  : la règle — visiteurs distincts, lignes sans fiche connue ou incohérentes écartées.
 */
export function computeTop(rows, { fix, known = null, day = today() }) {
  const counts = new Map()
  for (const r of rows) {
    const id = exhibitIdFromPath(r.path) ?? '(sans identifiant)'
    if (fix) {
      const issues = rowIssues(r, known, day)
      if (issues.includes('donnee-manquante') || issues.includes('valeur-incoherente')) continue
    }
    const n = Number(fix ? r.views : r.hits) || 0
    counts.set(id, (counts.get(id) || 0) + n)
  }
  return [...counts.entries()]
    .map(([exhibit_id, views]) => ({ exhibit_id, views }))
    .sort((a, b) => b.views - a.views || a.exhibit_id.localeCompare(b.exhibit_id))
    .slice(0, TOP_SIZE)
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
      before_views: bi === -1 ? null : before[bi].views,
      after_views: ai === -1 ? null : after[ai].views,
    }
  })
}

/** Sens du changement d'une ligne de diffRanking : 'up', 'down', 'out', 'in', 'count' (même rang, autre total) ou 'same'. */
export function moveOf(d) {
  if (d.after_rank === null) return 'out'
  if (d.before_rank === null) return 'in'
  if (d.after_rank < d.before_rank) return 'up'
  if (d.after_rank > d.before_rank) return 'down'
  return d.before_views !== d.after_views ? 'count' : 'same'
}

const rank = (n) => (n === 1 ? '1re' : `${n}e`)
const visits = (n) => `${n} visite${Math.abs(n) > 1 ? 's' : ''}`

/** Ce qui change, en phrases (« La fiche X passe de 2e à 4e. »). */
export function describeChanges(diff, titleOf = (id) => id) {
  const out = []
  for (const d of diff) {
    const t = `« ${titleOf(d.exhibit_id)} »`
    const move = moveOf(d)
    if (move === 'out') out.push(`${t} sort du Top 5 (elle était ${rank(d.before_rank)}).`)
    else if (move === 'in') out.push(`${t} entre dans le Top 5, ${rank(d.after_rank)}.`)
    else if (move === 'up' || move === 'down') out.push(`La fiche ${t} passe de ${rank(d.before_rank)} à ${rank(d.after_rank)}.`)
    else if (move === 'count') out.push(`${t} reste ${rank(d.after_rank)}, mais passe de ${visits(d.before_views)} à ${visits(d.after_views)}.`)
  }
  return out
}

/**
 * Les 3 scénarios à rejouer. Chacun ajoute aux vraies lignes des lignes marquées « simulated » (jamais envoyées au serveur)
 * qui trompent le comptage naïf. target : fiche n°1 du Top officiel ; other : une fiche connue hors du Top.
 */
export const SCENARIOS = [
  {
    id: 'doublon',
    label: 'Doublon',
    explain: 'La même visite est comptée plusieurs fois : un visiteur a rechargé la fiche.',
    inject: (rows, { other, lead, day }) => [{ day, path: `#/fiche/${other}`, hits: lead + 3, views: 1, duplicates: lead + 2, simulated: true }, ...rows],
  },
  {
    id: 'donnee-manquante',
    label: 'Donnée manquante',
    explain: 'Des visites pointent vers une fiche sans identifiant ou retirée de la collection.',
    inject: (rows, { lead, day }) => [
      { day, path: '#/fiche/piece-retiree-2019', hits: lead + 2, views: lead + 2, duplicates: 0, simulated: true },
      { day, path: '#/fiche/', hits: 3, views: 3, duplicates: 0, simulated: true },
      ...rows,
    ],
  },
  {
    id: 'valeur-incoherente',
    label: 'Valeur incohérente',
    explain: 'Un compteur négatif ou une visite datée dans le futur.',
    inject: (rows, { target, other, lead, day }) => [
      { day: addDays(day, 30), path: `#/fiche/${other}`, hits: lead + 4, views: lead + 4, duplicates: 0, simulated: true },
      { day, path: `#/fiche/${target}`, hits: -lead - 1, views: -lead - 1, duplicates: 0, simulated: true },
      ...rows,
    ],
  },
]

/** Rejoue un scénario sur les vraies lignes (copie : les lignes réelles ne sont pas modifiées). */
export function replay(scenarioId, rows, { target, other, day = today() }) {
  const s = SCENARIOS.find((x) => x.id === scenarioId)
  if (!s) return rows
  const lead = Math.max(1, ...rows.map((r) => (Number.isInteger(r.hits) ? r.hits : 0)))
  return s.inject(rows, { target, other, lead, day })
}

/** Motifs proposés pour une décision (mêmes clés que api/lib/decisions.php). */
export const MOTIFS = [
  { id: 'regle', label: 'La correction applique la règle annoncée' },
  { id: 'source', label: 'Les données sources confirment l\'anomalie' },
  { id: 'impact', label: 'L\'anomalie change le classement' },
  { id: 'faible', label: 'Impact trop faible pour corriger' },
  { id: 'verifier', label: 'Il faut vérifier la source avant de corriger' },
  { id: 'autre', label: 'Autre (à préciser)' },
]
export const NOTE_MAX = 200
