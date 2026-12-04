import { describe, expect, it } from 'vitest'
import { getParcours, guidedTour, guidedTourLink, MAX_STEPS, parcoursLink, parcoursStepLink } from './parcours.js'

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

describe('visite guidée du musée (sans assistant)', () => {
  const pool = [
    { id: 'n1', room: 'numerique', year: 2007, real: true }, { id: 'n2', room: 'numerique', year: 2036, real: false },
    { id: 's1', room: 'sante', year: 2012, real: true }, { id: 's2', room: 'sante', year: 2013, real: true },
    { id: 's3', room: 'sante', year: 2031, real: false }, { id: 'x', room: 'secrete', year: 2046, real: false, secret: true },
  ]

  it('prend une pièce réelle et un souvenir du futur par salle, dans l’ordre chronologique', () => {
    expect(guidedTour(pool)).toEqual(['n1', 's1', 's3', 'n2'])
  })

  it('exclut le Salon VIP et donne un lien vers la première étape', () => {
    const steps = guidedTour(pool)
    expect(steps).not.toContain('x')
    expect(guidedTourLink(pool)).toBe(parcoursLink('n1', steps))
    expect(guidedTourLink([])).toBeNull()
    expect(guidedTour(undefined)).toEqual([])
  })
})

describe('étapes de la visite dans la galerie', () => {
  it('reste sur l’accueil (pas de détour par #/fiche) et garde le parcours', () => {
    const link = parcoursStepLink('b', ['a', 'b'])
    expect(link.startsWith('/?')).toBe(true)
    const q = new URLSearchParams(link.slice(2))
    expect(q.get('piece')).toBe('b')
    expect(getParcours('?' + q, [{ id: 'a' }, { id: 'b' }], 'b')).toEqual({ steps: ['a', 'b'], index: 1 })
  })
})
