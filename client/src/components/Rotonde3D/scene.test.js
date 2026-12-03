import { describe, it, expect } from 'vitest'
import { skyOf, piecesFor, SKIES, makeRotunda, makeSky } from './scene.js'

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
    const r = makeRotunda()
    let meshes = 0
    r.traverse((o) => { if (o.isMesh) meshes++ })
    expect(meshes).toBeGreaterThan(40)
    expect(() => r.userData.recolor(skyOf(2026))).not.toThrow()
    expect(makeSky().material.uniforms.top).toBeDefined()
  })
})
