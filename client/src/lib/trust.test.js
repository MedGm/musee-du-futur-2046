import { describe, it, expect } from 'vitest'
import { computeTop, simulateAggregateReloads, findDuplicates, diffRanking } from './trust.js'

describe('trust (Data Detective)', () => {
  const r = (h, p, d = '2026-12-03') => ({ visit_hash: h, path: p, day: d })
  const rows = [r('h1', '#/fiche/a'), r('h1', '#/fiche/a'), r('h1', '#/fiche/a'), r('h2', '#/fiche/b'), r('h3', '#/fiche/b')]
  it('raw counts reloads (same contract as PHP top_exhibits)', () => {
    expect(computeTop(rows, { dedup: false })[0]).toEqual({ exhibit_id: 'a', views: 3 })
  })
  it('dedup counts once', () => {
    expect(computeTop(rows, { dedup: true })[0]).toEqual({ exhibit_id: 'b', views: 2 })
  })
  it('finds duplicates', () => {
    expect(findDuplicates(rows)).toEqual([{ visit_hash: 'h1', path: '#/fiche/a', day: '2026-12-03', count: 3 }])
  })
  it('diff ranking', () => {
    const d = diffRanking(computeTop(rows, { dedup: false }), computeTop(rows, { dedup: true }))
    const a = d.find((x) => x.exhibit_id === 'a')
    expect(a).toMatchObject({ before_rank: 1, after_rank: 2, before_views: 3, after_views: 1 })
  })
  it('max 5', () => {
    const many = Array.from({ length: 8 }, (_, i) => r('h' + i, '#/fiche/x' + i))
    expect(computeTop(many, { dedup: true }).length).toBe(5)
  })
})

it('replays a duplicate without exposing or changing the aggregate source', () => {
  const rows = [{ day: '2026-12-03', path: '#/fiche/a', hits: 2, views: 1, duplicates: 1 }]
  const replay = simulateAggregateReloads(rows, 'a', '2026-12-03')
  expect(computeTop(replay, { dedup: false })[0].views).toBe(6)
  expect(computeTop(replay, { dedup: true })[0].views).toBe(2)
  expect(rows).toHaveLength(1)
})
