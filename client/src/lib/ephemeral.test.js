import { describe, it, expect } from 'vitest'
import { ephemeralOf, EPHEMERAL_THEMES } from './ephemeral.js'

const ex = [
  { id: 'a', room: 'espace', year: 2015 }, { id: 'b', room: 'espace', year: 2007 }, { id: 'c', room: 'sante', year: 2012 },
  { id: 'd', room: 'climat', year: 2020 }, { id: 'e', room: 'numerique', year: 2030 }, { id: 'f', room: 'societe', year: 2040 },
  { id: 's', room: 'espace', year: 2046, secret: true },
]

describe('exposition éphémère du jour', () => {
  it('met une salle à l’honneur, ses pièces publiques par année', () => {
    const e = ephemeralOf(ex, new Date('2026-12-04T10:00:00'))
    expect(Object.keys(EPHEMERAL_THEMES)).toContain(e.room)
    expect(e.title).toBe(EPHEMERAL_THEMES[e.room])
    expect(e.ids.length).toBeGreaterThan(0)
    expect(e.ids).not.toContain('s')
    const years = e.ids.map((id) => ex.find((x) => x.id === id).year)
    expect(years).toEqual([...years].sort((x, y) => x - y))
  })

  it('reste la même toute la journée et change le lendemain', () => {
    const morning = ephemeralOf(ex, new Date('2026-12-04T00:30:00'))
    const evening = ephemeralOf(ex, new Date('2026-12-04T23:30:00'))
    const tomorrow = ephemeralOf(ex, new Date('2026-12-05T12:00:00'))
    expect(evening.room).toBe(morning.room)
    expect(tomorrow.room).not.toBe(morning.room)
  })

  it('fait le tour des cinq salles en cinq jours', () => {
    const rooms = new Set([0, 1, 2, 3, 4].map((d) => ephemeralOf(ex, new Date(2026, 11, 4 + d, 12)).room))
    expect(rooms.size).toBe(5)
  })

  it('reste vide sans contenu', () => {
    expect(ephemeralOf(undefined).ids).toEqual([])
  })
})
