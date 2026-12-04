import { describe, it, expect } from 'vitest'
import { chronoProgress, MEMORY_ROOMS } from './chronoProgress.js'
const exhibits = MEMORY_ROOMS.flatMap((room, i) => [
  { id: room + '-later', room, year: 2046 },
  { id: room, room, year: 2006 + i },
])
describe('Chrono restaure sa mémoire depuis la collection', () => {
  it('propose la première œuvre chronologique de la prochaine salle', () => {
    expect(chronoProgress(exhibits).target.id).toBe('sante')
    expect(chronoProgress(exhibits, ['sante']).target.id).toBe('climat')
  })
  it('progresse une fois par salle, indépendamment du nombre de jetons', () => {
    for (let i = 0; i <= 5; i++) {
      const p = chronoProgress(exhibits, MEMORY_ROOMS.slice(0, i))
      expect(p.level).toBe(i)
      expect(p.missing).toHaveLength(5 - i)
    }
    const p = chronoProgress(exhibits, ['sante', 'sante', 'sante-later', 'inconnu'])
    expect(p.level).toBe(1)
    expect(p.count).toBe(2)
  })
  it('ignore le VIP et les œuvres secrètes, même dans une salle publique', () => {
    expect(chronoProgress([...exhibits, { id: 'secret', room: 'climat', secret: true }], ['secret', 'vip']).level).toBe(0)
  })
  it('restaure toutes les salles et termine sans nouvelle destination', () => {
    expect(chronoProgress(exhibits, MEMORY_ROOMS)).toMatchObject({ level: 5, count: 5, missing: [], target: null })
    expect(chronoProgress()).toMatchObject({ level: 0, target: null })
  })
})
