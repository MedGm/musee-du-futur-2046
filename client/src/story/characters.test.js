import { describe, it, expect } from 'vitest'
import { CHARACTERS, witnessesOf, AI_PORTRAIT_NOTICE } from './characters.js'

describe('personnel du Dossier 2046', () => {
  it('compte 4 personnages', () => {
    expect(Object.keys(CHARACTERS).sort()).toEqual(['banane', 'caramel', 'mokhismail', 'uoilas'])
  })

  it('ignore les témoins inconnus', () => {
    const w = witnessesOf({ witnesses: ['banane', 'zzz'] })
    expect(w.map((c) => c.id)).toEqual(['banane'])
    expect(witnessesOf({})).toEqual([])
  })

  it('seuls Uoilas et Banane sont en noir et blanc pur (indice du twist)', () => {
    expect(CHARACTERS.uoilas.photo).toBe('bw')
    expect(CHARACTERS.banane.photo).toBe('bw')
    expect(CHARACTERS.mokhismail.photo).toBe('color')
    expect(CHARACTERS.caramel.photo).toBe('sepia')
  })

  it('signale chaque portrait comme généré par IA', () => {
    expect(AI_PORTRAIT_NOTICE).toBe('Portrait généré par IA — personnage fictif')
    Object.values(CHARACTERS).forEach((c) => expect(c.alt).toMatch(/généré par IA/))
  })
})
