import { describe, it, expect } from 'vitest'
import { Group } from 'three'
import { modelKind, buildModel, MODEL_KINDS } from './models.js'

describe('vitrine 3D : un objet par fiche', () => {
  it('choisit un objet selon la salle', () => {
    expect(modelKind({ id: 'x', room: 'espace' })).toBe('rocket')
    expect(modelKind({ id: 'x', room: 'sante' })).toBe('dna')
    expect(modelKind({ id: 'x', room: 'climat' })).toBe('turbine')
    expect(modelKind({ id: 'x', room: 'numerique' })).toBe('phone')
    expect(modelKind({ id: 'x', room: 'societe' })).toBe('houses')
    expect(modelKind({ id: 'x', room: 'secrete' })).toBe('hourglass')
    expect(modelKind({ id: 'x', room: 'inconnue' })).toBe('hourglass')
  })

  it('donne leurs objets aux fiches de l’histoire', () => {
    expect(modelKind({ id: 'agent-banane-2033', room: 'numerique' })).toBe('banana')
    expect(modelKind({ id: 'telescope-face-cachee-2045', room: 'espace' })).toBe('moon')
    expect(modelKind({ id: 'agi-2032', room: 'numerique' })).toBe('cookie')
    expect(modelKind({ id: 'convention-2040', room: 'societe' })).toBe('document')
    expect(modelKind({ id: 'enquete-2046', room: 'societe' })).toBe('magnifier')
    expect(modelKind({ id: 'stage-eternel-2029', room: 'societe' })).toBe('badge')
  })

  it.each(MODEL_KINDS)('construit le modèle « %s » (sans WebGL)', (kind) => {
    const g = buildModel(kind, '#2b50ff')
    expect(g).toBeInstanceOf(Group)
    let meshes = 0
    g.traverse((o) => { if (o.isMesh) meshes++ })
    expect(meshes).toBeGreaterThan(1)
  })
})
