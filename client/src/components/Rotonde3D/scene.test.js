import { describe, it, expect } from 'vitest'
import { skyOf, piecesFor, SKIES, makeHall, makeGoldenBanana } from './scene.js'

const ex = (id, year, extra = {}) => ({ id, year, room: 'espace', secret: false, ...extra })

describe('rotonde 3D', () => {
  it('le ciel suit l’année', () => {
    expect(skyOf(2006).top).toBe(SKIES[0].top)
    expect(skyOf(2046).horizon).toBe(SKIES[4].horizon)
    expect(skyOf(2031).top).not.toBe(SKIES[2].top)
  })

  it('expose les pièces les plus proches de l’année choisie, sans les secrètes', () => {
    const list = [ex('a', 2007), ex('b', 2015), ex('c', 2031), ex('d', 2045), ex('s', 2046, { secret: true })]
    expect(piecesFor(list, 2044, 2).map((e) => e.id)).toEqual(['c', 'd'])
    expect(piecesFor(list, 2006, 2).map((e) => e.id)).toEqual(['a', 'b'])
    expect(piecesFor(list, 2046, 10).some((e) => e.secret)).toBe(false)
    expect(piecesFor(undefined, 2026)).toEqual([])
  })

  it('construit le décor sans WebGL', () => {
    const h = makeHall()
    let meshes = 0
    h.traverse((o) => { if (o.isMesh) meshes += o.isInstancedMesh ? o.count : 1 })
    expect(meshes).toBeGreaterThan(60) // 14 colonnes × 4 pièces + 34 marches + sol, socle…
    expect(() => h.userData.recolor(skyOf(2026))).not.toThrow()
    expect(makeGoldenBanana().children.length).toBeGreaterThanOrEqual(2)
  })

  it('2006 ressemble à une vieille photo, 2046 est lumineux', () => {
    expect(skyOf(2006).sepia).toBeGreaterThan(.4)
    expect(skyOf(2046).sepia).toBe(0)
    expect(skyOf(2046).exposure).toBeGreaterThan(skyOf(2006).exposure)
  })
})
