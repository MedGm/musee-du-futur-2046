import { describe, it, expect } from 'vitest'
import { nextChronoLine } from './chronoSituations.js'

describe('chrono situations', () => {
  const st = { seenRooms: [], said: [] }
  it('muted → null', () => {
    expect(nextChronoLine('enter-room', { muted: true, frequency: 'bavard' }, st, 'espace')).toBeNull()
  })
  it('rare: idle → null', () => {
    expect(nextChronoLine('idle', { frequency: 'rare' }, st)).toBeNull()
  })
  it('rare: first room visit → line', () => {
    expect(nextChronoLine('enter-room', { frequency: 'rare' }, { seenRooms: [], said: [] }, 'espace')).not.toBeNull()
  })
  it('rare: room already seen → null', () => {
    expect(nextChronoLine('enter-room', { frequency: 'rare' }, { seenRooms: ['espace'], said: [] }, 'espace')).toBeNull()
  })
  it('normal: each situation once', () => {
    expect(nextChronoLine('idle', { frequency: 'normal' }, { seenRooms: [], said: [] })).not.toBeNull()
    expect(nextChronoLine('idle', { frequency: 'normal' }, { seenRooms: [], said: ['idle'] })).toBeNull()
  })
  it('bavard: repeatable', () => {
    expect(nextChronoLine('idle', { frequency: 'bavard' }, { seenRooms: [], said: ['idle'] })).not.toBeNull()
  })
  it('silence takes priority over Clippy', () => {
    const l = nextChronoLine('idle', { frequency: 'rare', clippy: true, muted: true }, st)
    expect(l).toBeNull()
    expect(nextChronoLine('idle', { clippy: true }, st).kind).toBe('clippy')
  })
  it('three distinct situations exist', () => {
    const events = ['enter-room', 'idle', 'timeline-end', 'first-roulette', 'guestbook']
    const lines = events.map((e) => nextChronoLine(e, { frequency: 'bavard' }, { seenRooms: [], said: [] }, 'espace'))
    expect(lines.filter(Boolean).length).toBeGreaterThanOrEqual(3)
  })
})


describe('Chrono mène au casino', () => {
  it('idle et première roulette parlent du Casino Chronos', () => {
    expect(nextChronoLine('idle', {}, { seenRooms: [], said: [] }).text).toMatch(/Casino/)
    expect(nextChronoLine('first-roulette', {}, { seenRooms: [], said: [] }).text).toMatch(/Casino/)
    expect(nextChronoLine('idle', {}, { seenRooms: [], said: [] }).text).toMatch(/Agent Banane/)
  })
})

describe('Chrono ne masque pas le contenu', () => {
  it('démarre réduit par défaut (bulle courte à côté de l’icône)', async () => {
    const { DEFAULT_PREFS } = await import('./chronoSituations.js')
    expect(DEFAULT_PREFS.minimized).toBe(true)
  })
})

describe('Chrono aide en cas d’erreur ou de blocage', () => {
  const state = { seenRooms: [], said: ['lost', 'no-tokens', 'form-error'] }
  it('répond à une adresse inconnue, au manque de jetons et à un message refusé, même déjà dit et en mode rare', () => {
    for (const event of ['lost', 'no-tokens', 'form-error']) {
      expect(nextChronoLine(event, { frequency: 'rare' }, state)?.text, event).toBeTruthy()
    }
    expect(nextChronoLine('no-tokens', {}, state).text).toMatch(/Guide-moi/)
  })
  it('se tait quand on le lui demande', () => {
    expect(nextChronoLine('lost', { muted: true }, state)).toBeNull()
    expect(nextChronoLine('lost', { hidden: true }, state)).toBeNull()
  })
})
