import { describe, it, expect } from 'vitest'
import { CHARACTERS, witnessesOf, AI_PORTRAIT_NOTICE } from './characters.js'

describe('le personnage du musée', () => {
  it('ne garde qu’Agent Banane, l’AGI', () => {
    expect(Object.keys(CHARACTERS)).toEqual(['banane'])
    expect(CHARACTERS.banane.alt).toMatch(/généré par IA/)
    expect(AI_PORTRAIT_NOTICE).toMatch(/IA/)
  })

  it('ignore les témoins inconnus (anciens personnages)', () => {
    expect(witnessesOf({ witnesses: ['banane', 'walis'] }).map((c) => c.id)).toEqual(['banane'])
    expect(witnessesOf({})).toEqual([])
  })
})
