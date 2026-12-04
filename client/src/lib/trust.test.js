import { describe, it, expect } from 'vitest'
import {
  computeTop, detectAnomalies, diffRanking, describeChanges, moveOf, replay, rowIssues, SCENARIOS, MOTIFS, TOP_SIZE,
} from './trust.js'

const DAY = '2026-12-03'
const row = (id, hits, views = hits, day = DAY) => ({ day, path: `#/fiche/${id}`, hits, views, duplicates: hits - views })
const known = new Set(['a', 'b', 'c', 'd', 'e', 'f', 'g'])
const rows = [row('a', 9, 3), row('b', 5), row('c', 4), row('d', 2), row('e', 1)]
const opts = { known, day: DAY }

describe('Data Detective : règle et classement', () => {
  it('le comptage naïf compte chaque affichage, la règle compte les visiteurs', () => {
    expect(computeTop(rows, { fix: false, ...opts })[0]).toEqual({ exhibit_id: 'a', views: 9 })
    expect(computeTop(rows, { fix: true, ...opts }).map((x) => x.exhibit_id)).toEqual(['b', 'c', 'a', 'd', 'e'])
  })
  it('garde au plus 5 fiches, égalités par ordre alphabétique', () => {
    const many = ['g', 'f', 'e', 'd', 'c', 'b', 'a'].map((id) => row(id, 1))
    expect(computeTop(many, { fix: true, ...opts }).map((x) => x.exhibit_id)).toEqual(['a', 'b', 'c', 'd', 'e'])
    expect(computeTop(many, { fix: true, ...opts })).toHaveLength(TOP_SIZE)
  })
  it('additionne les jours d\'une même fiche', () => {
    expect(computeTop([row('a', 2), row('a', 3, 3, '2026-12-02')], { fix: true, ...opts })[0].views).toBe(5)
  })
})

describe('Data Detective : détection sur les vraies données', () => {
  it('repère chaque type d\'anomalie', () => {
    const found = detectAnomalies([row('a', 3, 1), row('zz', 2), row('b', -1), row('c', 1, 1, '2027-01-01'), { day: DAY, path: '#/fiche/', hits: 1, views: 1 }], known, DAY)
    expect(found.doublon.map((r) => r.path)).toEqual(['#/fiche/a'])
    expect(found['donnee-manquante'].map((r) => r.path)).toEqual(['#/fiche/zz', '#/fiche/'])
    expect(found['valeur-incoherente'].map((r) => r.path)).toEqual(['#/fiche/b', '#/fiche/c'])
  })
  it('des données propres ne signalent rien', () => {
    const found = detectAnomalies([row('a', 2), row('b', 1)], known, DAY)
    expect(Object.values(found).every((l) => l.length === 0)).toBe(true)
  })
  it('plus de visiteurs que d\'affichages est incohérent', () => {
    expect(rowIssues(row('a', 1, 2), known, DAY)).toContain('valeur-incoherente')
  })
})

describe('Data Detective : les 3 scénarios rejoués', () => {
  const ctx = { target: 'a', other: 'f', day: DAY }
  const run = (id) => {
    const data = replay(id, rows, ctx)
    return { data, before: computeTop(data, { fix: false, ...opts }), after: computeTop(data, { fix: true, ...opts }) }
  }

  it('il y a bien 3 scénarios, chacun expliqué en une ligne', () => {
    expect(SCENARIOS.map((s) => s.id)).toEqual(['doublon', 'donnee-manquante', 'valeur-incoherente'])
    for (const s of SCENARIOS) expect(s.explain.length).toBeGreaterThan(10)
  })

  it('doublon : la fiche rechargée prend la 1re place brute, puis sort une fois corrigée', () => {
    const { data, before, after } = run('doublon')
    expect(before[0].exhibit_id).toBe('f')
    expect(after.map((x) => x.exhibit_id)).not.toContain('f')
    expect(detectAnomalies(data, known, DAY).doublon.some((r) => r.simulated)).toBe(true)
  })

  it('donnée manquante : la fiche retirée et la ligne sans identifiant sont écartées', () => {
    const { before, after } = run('donnee-manquante')
    expect(before[0].exhibit_id).toBe('piece-retiree-2019')
    expect(after.map((x) => x.exhibit_id)).not.toContain('piece-retiree-2019')
    expect(after.map((x) => x.exhibit_id)).not.toContain('(sans identifiant)')
  })

  it('valeur incohérente : la visite du futur et le compteur négatif sont écartés', () => {
    const { before, after } = run('valeur-incoherente')
    expect(before[0].exhibit_id).toBe('f')
    expect(before.map((x) => x.exhibit_id)).not.toContain('a') // le compteur négatif fait tomber « a »
    expect(after).toEqual(computeTop(rows, { fix: true, ...opts }))
  })

  it('rejouer ne modifie pas les vraies lignes', () => {
    const copy = structuredClone(rows)
    for (const s of SCENARIOS) replay(s.id, rows, ctx)
    expect(rows).toEqual(copy)
  })
})

describe('Data Detective : comparaison avant / après', () => {
  const before = [{ exhibit_id: 'a', views: 9 }, { exhibit_id: 'b', views: 5 }, { exhibit_id: 'x', views: 4 }]
  const after = [{ exhibit_id: 'b', views: 5 }, { exhibit_id: 'a', views: 3 }, { exhibit_id: 'y', views: 2 }]
  const diff = diffRanking(before, after)

  it('donne les rangs avant et après', () => {
    expect(diff.find((d) => d.exhibit_id === 'a')).toMatchObject({ before_rank: 1, after_rank: 2, before_views: 9, after_views: 3 })
    expect(diff.find((d) => d.exhibit_id === 'x')).toMatchObject({ before_rank: 3, after_rank: null })
    expect(diff.find((d) => d.exhibit_id === 'y')).toMatchObject({ before_rank: null, after_rank: 3 })
  })
  it('classe chaque mouvement', () => {
    expect(diff.map(moveOf)).toEqual(['down', 'up', 'out', 'in'])
    expect(moveOf({ before_rank: 1, after_rank: 1, before_views: 4, after_views: 1 })).toBe('count')
    expect(moveOf({ before_rank: 1, after_rank: 1, before_views: 4, after_views: 4 })).toBe('same')
  })
  it('décrit les changements en clair', () => {
    const t = describeChanges(diff, (id) => id.toUpperCase())
    expect(t).toContain('La fiche « A » passe de 1re à 2e.')
    expect(t).toContain('« X » sort du Top 5 (elle était 3e).')
    expect(t).toContain('« Y » entre dans le Top 5, 3e.')
  })
  it('motifs : une liste fermée, dont « Autre »', () => {
    expect(MOTIFS.map((m) => m.id)).toContain('autre')
  })
})
