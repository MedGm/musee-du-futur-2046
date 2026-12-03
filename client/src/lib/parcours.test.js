import { describe, expect, it } from 'vitest'
import { getParcours, MAX_STEPS, parcoursLink } from './parcours.js'

const exhibits = [{ id: 'a' }, { id: 'b' }, { id: 'c', secret: true }]

describe('parcours guidé', () => {
  it('conserve l’ordre du lien et retrouve la fiche courante', () => {
    const link = parcoursLink('a', ['b', 'a'])
    expect(link).toBe('/fiche/a?parcours=b%2Ca')
    expect(getParcours(link.split('?')[1], exhibits, 'a')).toEqual({ steps: ['b', 'a'], index: 1 })
  })

  it('retire les doublons, les fiches inconnues et les fiches secrètes', () => {
    expect(getParcours('?parcours=b,c,a,b,inconnue', exhibits, 'b')).toEqual({ steps: ['b', 'a'], index: 0 })
  })

  it('reprend la navigation classique si la fiche courante ne fait pas partie du parcours', () => {
    expect(getParcours('?parcours=a,c', exhibits, 'c')).toBeNull()
    expect(getParcours('?parcours=b', exhibits, 'a')).toBeNull()
    expect(getParcours('', exhibits, 'a')).toBeNull()
  })

  it('accepte quarante étapes et écarte les liens trop longs', () => {
    const collection = Array.from({ length: MAX_STEPS + 1 }, (_, index) => ({ id: `fiche-${index}` }))
    const ids = collection.map((exhibit) => exhibit.id)
    expect(getParcours(`?parcours=${ids.slice(0, MAX_STEPS)}`, collection, ids[0])?.steps).toHaveLength(MAX_STEPS)
    expect(getParcours(`?parcours=${ids}`, collection, ids[0])).toBeNull()
  })
})
