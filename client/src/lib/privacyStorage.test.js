import { beforeEach, expect, it, vi } from 'vitest'

beforeEach(() => {
  vi.resetModules()
  const data = new Map()
  vi.stubGlobal('localStorage', {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
    removeItem: (key) => data.delete(key),
  })
})

it('keeps progress in memory until consent and clears persisted progress on refusal', async () => {
  const { privacyStorage, setProgressChoice, persistedData } = await import('./privacyStorage.js')
  localStorage.setItem('musee.tokens', 'legacy')
  expect(privacyStorage.getItem('musee.tokens')).toBeNull()
  privacyStorage.setItem('musee.tokens', 'current')
  expect(persistedData()).toEqual({})
  setProgressChoice(true)
  expect(persistedData()['musee.tokens']).toBe('current')
  setProgressChoice(false)
  expect(localStorage.getItem('musee.tokens')).toBeNull()
  expect(privacyStorage.getItem('musee.tokens')).toBe('current')
})
