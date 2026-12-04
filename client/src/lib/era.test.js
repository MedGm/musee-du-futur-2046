import { describe, it, expect } from 'vitest'
import { ERAS, eraTokens, eraOf, clampYear, lerpColor, eraScope, frameStyle } from './era.js'
import { contrastRatio } from './contrast.js'

describe('machine temporelle : le design suit l’année', () => {
  it('a cinq époques, de 2006 à 2046', () => {
    expect(ERAS.map((e) => e.year)).toEqual([2006, 2016, 2026, 2036, 2046])
    expect(eraOf(2006).name).toBe('Antiquité du Web')
    expect(eraOf(2046).name).toBe('Âge d’or')
    expect([2010, 2011, 2021, 2030, 2031, 2041].map((y) => eraOf(y).year)).toEqual([2006, 2016, 2026, 2026, 2036, 2046])
  })

  it('borne l’année', () => {
    expect(clampYear(1990)).toBe(2006)
    expect(clampYear(2100)).toBe(2046)
    expect(clampYear('2031')).toBe(2031)
    expect(clampYear('n’importe quoi')).toBe(2026)
  })

  it('reprend exactement une époque à son année', () => {
    expect(eraTokens(2006).paper).toBe(ERAS[0].paper)
    expect(eraTokens(2046).ink).toBe(ERAS[4].ink)
  })

  it('change progressivement entre deux époques', () => {
    expect(lerpColor('#000000', '#ffffff', .5)).toBe('#808080')
    const mid = eraTokens(2011).paper
    expect(mid).not.toBe(ERAS[0].paper)
    expect(mid).not.toBe(ERAS[1].paper)
  })

  it('change de police à mi-chemin entre deux époques', () => {
    expect(eraTokens(2010).title).toBe(ERAS[0].title)
    expect(eraTokens(2012).title).toBe(ERAS[1].title)
  })

  it('reste lisible (AA) à chaque année de 2006 à 2046', () => {
    for (let y = 2006; y <= 2046; y++) {
      const t = eraTokens(y)
      expect(contrastRatio(t.ink, t.paper), `${y} encre/fond`).toBeGreaterThanOrEqual(4.5)
      expect(contrastRatio(t.ink, t.paper2), `${y} encre/surface`).toBeGreaterThanOrEqual(4.5)
      expect(contrastRatio(t.ink2, t.paper), `${y} encre2/fond`).toBeGreaterThanOrEqual(4.5)
      expect(contrastRatio(t.accent, t.paper2), `${y} accent/surface`).toBeGreaterThanOrEqual(4.5)
      expect(contrastRatio(t.link, t.paper), `${y} lien/fond`).toBeGreaterThanOrEqual(4.5)
      expect(contrastRatio(t.ink, t.button), `${y} encre/bouton`).toBeGreaterThanOrEqual(4.5)
    }
  })
})

describe('style d’époque appliqué à un seul élément (tableau, panneau, carte)', () => {
  it('donne l’attribut data-era et les variables CSS de l’année', () => {
    expect(eraScope(2006)['data-era']).toBe('2006')
    expect(eraScope(2031)['data-era']).toBe('2036')
    expect(eraScope(2046).style['--paper']).toBe(ERAS[4].paper)
    expect(eraScope(2046).style['--f-title']).toBe(ERAS[4].title)
  })

  it('vieillit les cadres anciens et fait briller les cadres futurs', () => {
    expect(frameStyle(2008).sepia).toBeGreaterThan(0)
    expect(frameStyle(2030).sepia).toBe(0)
    expect(frameStyle(2040).metalness).toBeGreaterThanOrEqual(.8)
    expect(frameStyle(2007).roughness).toBeGreaterThan(frameStyle(2045).roughness)
    expect(frameStyle(2020).color).toMatch(/^#[0-9a-f]{6}$/)
  })
})
