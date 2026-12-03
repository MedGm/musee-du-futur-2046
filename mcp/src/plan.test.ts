import { describe, it, expect } from 'vitest'
import { planVisit, roomsForInterests, MINUTES_PER_EXHIBIT, type Exhibit } from './plan.js'

const ex = (id: string, room: string, year: number): Exhibit =>
  ({ id, room, year, title: id, summary: '', why: '', real: true, secret: false })
const all: Exhibit[] = [
  ex('a', 'espace', 2041), ex('b', 'espace', 2015), ex('c', 'espace', 2021), ex('d', 'espace', 2045),
  ex('e', 'sante', 2012), ex('f', 'climat', 2015), ex('g', 'numerique', 2007),
]
const isSorted = (xs: number[]) => xs.every((x, i) => i === 0 || xs[i - 1] <= x)

describe('planVisit', () => {
  it('fits the time budget (~3 min per exhibit)', () => {
    expect(MINUTES_PER_EXHIBIT).toBe(3)
    expect(planVisit(all, 9, ['espace']).length).toBe(3)
  })
  it('keeps only requested rooms when they have enough exhibits', () => {
    expect(planVisit(all, 60, ['espace']).every((e) => e.room === 'espace')).toBe(true)
  })
  it('is chronological', () => {
    expect(isSorted(planVisit(all, 60, []).map((e) => e.year))).toBe(true)
  })
  it('matches interests by room name keywords', () => {
    expect(planVisit(all, 60, ['santé']).every((e) => e.room === 'sante')).toBe(true)
  })
  it('at least one exhibit, even for tiny budgets', () => {
    expect(planVisit(all, 1, []).length).toBe(1)
  })
  it('short keyword ia does not match inside other words', () => {
    expect(roomsForInterests(['médiatique'])).toEqual([])
    expect(roomsForInterests(['IA'])).toEqual(['numerique'])
  })
  it('unknown interest falls back to whole museum', () => {
    expect(planVisit(all, 60, ['dinosaures']).length).toBe(all.length)
  })
})
