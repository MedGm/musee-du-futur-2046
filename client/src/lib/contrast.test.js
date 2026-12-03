import { describe, it, expect } from 'vitest'
import { contrastRatio } from './contrast.js'

// Couleurs du Dossier 2046 : texte lisible (WCAG AA ≥ 4.5:1) sur chaque fond utilisé.
describe('contrastes du dossier', () => {
  it('calcule le ratio WCAG', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 0)
    expect(contrastRatio('#777777', '#777777')).toBeCloseTo(1, 5)
  })
  it.each([
    ['encre 2 sur papier', '#5a5246', '#f3ecdc'],
    ['encre sur jaune', '#1d1a16', '#ffd400'],
    ['tampon sur papier clair', '#b3261e', '#fffaf0'],
    ['blanc sur bleu', '#ffffff', '#2b50ff'],
    ['encre sur corail', '#1d1a16', '#ff5c39'],
    ['papier sur tapis', '#fffaf0', '#1f4d3a'],
  ])('%s ≥ 4.5', (_, fg, bg) => {
    expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(4.5)
  })
})
