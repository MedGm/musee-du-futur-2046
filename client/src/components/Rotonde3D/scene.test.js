import { describe, it, expect } from 'vitest'
import { decadeMarkers, makeGallery } from './scene.js'
import { galleryLayout, galleryLength } from './gallery.js'

const ex = (id, year) => ({ id, year, room: 'espace' })

describe('galerie du temps : décor', () => {
  it('pose un repère au sol au début de chaque décennie exposée', () => {
    const layout = galleryLayout([ex('a', 2007), ex('b', 2012), ex('c', 2015), ex('d', 2031), ex('e', 2033)])
    const m = decadeMarkers(layout)
    expect(m.map((k) => k.year)).toEqual([2010, 2030]) // aucune pièce dans les années 2020 ni 2040
    expect(m[0].z).toBeGreaterThan(layout[1].z) // juste avant la première pièce de la décennie
    expect(m[0].z).toBeLessThan(layout[0].z)
    expect(decadeMarkers([])).toEqual([])
  })

  it('construit le couloir sans WebGL', () => {
    const layout = galleryLayout(Array.from({ length: 30 }, (_, i) => ex('p' + i, 2006 + i)))
    const g = makeGallery(galleryLength(layout.length), decadeMarkers(layout))
    let meshes = 0
    g.traverse((o) => { if (o.isMesh) meshes += o.isInstancedMesh ? o.count : 1 })
    expect(meshes).toBeGreaterThan(40) // sol, murs, pilastres, poutres de la verrière…
  })
})
