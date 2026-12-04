import { describe, it, expect } from 'vitest'
import { GALLERY, galleryLayout, galleryLength, clampToGallery, stepPlayer, lockPose, yearAt, pieceAt } from './gallery.js'

const ex = [
  { id: 'c', year: 2030 }, { id: 'a', year: 2007 }, { id: 'b', year: 2012 }, { id: 'v', year: 2046, secret: true },
]

describe('galerie du temps : placement des tableaux', () => {
  it('accroche les pièces publiques par année, en alternant gauche et droite', () => {
    const l = galleryLayout(ex)
    expect(l.map((p) => p.exhibit.id)).toEqual(['a', 'b', 'c'])
    expect(l.map((p) => p.side)).toEqual([-1, 1, -1])
    expect(l.every((p, i) => i === 0 || p.z < l[i - 1].z)).toBe(true) // on avance vers -z = vers 2046
    expect(l.every((p) => Math.abs(p.x) === GALLERY.wallX)).toBe(true)
  })

  it('reste valide sans pièce ou avec une seule', () => {
    expect(galleryLayout([])).toEqual([])
    expect(galleryLayout(undefined)).toEqual([])
    const one = galleryLayout([{ id: 'x', year: 2020 }])
    expect(one).toHaveLength(1)
    expect(Number.isFinite(one[0].z)).toBe(true)
    expect(galleryLength(0)).toBeGreaterThan(0)
  })

  it('le couloir est plus long que la dernière pièce', () => {
    const l = galleryLayout(ex)
    expect(galleryLength(l.length)).toBeGreaterThan(-l.at(-1).z + 1)
  })
})

describe('galerie du temps : marche', () => {
  const len = galleryLength(10)
  it('avance vers -z quand on regarde droit devant', () => {
    const p = stepPlayer({ x: 0, z: 0 }, 0, { forward: 1 }, 1, len)
    expect(p.z).toBeLessThan(0)
    expect(Math.abs(p.x)).toBeLessThan(1e-9)
  })

  it('ne traverse ni les murs ni les deux bouts', () => {
    expect(clampToGallery({ x: 50, z: -3 }, len).x).toBeLessThan(GALLERY.wallX)
    expect(clampToGallery({ x: -50, z: -3 }, len).x).toBeGreaterThan(-GALLERY.wallX)
    expect(clampToGallery({ x: 0, z: 40 }, len).z).toBeLessThanOrEqual(1.5)
    expect(clampToGallery({ x: 0, z: -999 }, len).z).toBeGreaterThan(-len)
  })

  it('se cale face à un tableau, côté couloir', () => {
    const right = lockPose({ x: GALLERY.wallX, y: 1.4, z: -5 }, 1, 1.6, 62, .8)
    expect(right.pos.x).toBeLessThan(GALLERY.wallX)
    expect(right.pos.z).toBe(-5)
    const left = lockPose({ x: -GALLERY.wallX, y: 1.4, z: -5 }, -1, 1.6, 62, .8)
    expect(left.pos.x).toBeGreaterThan(-GALLERY.wallX)
  })

  it('dit en quelle année on se trouve', () => {
    const l = galleryLayout(ex)
    expect(yearAt(l[1].z + .2, l)).toBe(2012)
    expect(yearAt(5, l)).toBe(2007)
    expect(yearAt(0, [])).toBeNull()
    expect(pieceAt(l[2].z, l).exhibit.id).toBe('c')
  })
})
