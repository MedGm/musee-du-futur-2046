import { changeMode, isGhost, note } from './visitPrivacy.js'

export const KEYS = ['tokens', 'secret', 'chrono', 'bluff', 'sound', 'era', 'konami'].map((key) => 'musee.' + key)
export const choice = 'musee.saveProgress'
const optional = new Set(['tokens', 'secret', 'bluff', 'konami'].map((key) => 'musee.' + key))
const memory = new Map()
const privateMemory = new Map()
const browser = {
  get(key) { try { return globalThis.localStorage.getItem(key) } catch { return null } },
  set(key, value) {
    try { globalThis.localStorage.setItem(key, value); return true } catch { return false }
  },
  remove(key) {
    try { globalThis.localStorage.removeItem(key); return true } catch { return false }
  },
}

export const savesProgress = () => browser.get(choice) === 'yes'
export const persistedData = () => Object.fromEntries([...KEYS, choice]
  .filter((key) => !optional.has(key) || savesProgress())
  .map((key) => [key, browser.get(key)]).filter(([, value]) => value !== null))

export function toggleGhost() {
  const enable = !isGhost()
  privateMemory.clear()
  if (enable) {
    for (const key of KEYS) privateMemory.set(key, privacyStorage.getItem(key))
  }
  changeMode(enable)
}

export function setProgressChoice(accepted) {
  if (isGhost()) return false
  const recorded = browser.set(choice, accepted ? 'yes' : 'no')
  let success = recorded
  for (const key of optional) {
    const value = memory.get(key)
    if (accepted && recorded) {
      if (value != null && !browser.set(key, value)) success = false
    } else if (!browser.remove(key)) success = false
  }
  if (recorded) note('saved')
  return success
}

export const privacyStorage = {
  getItem(key) {
    if (isGhost()) return privateMemory.get(key) ?? null
    if (memory.has(key)) return memory.get(key)
    return !optional.has(key) || savesProgress() ? browser.get(key) : null
  },
  setItem(key, value) {
    const target = isGhost() ? privateMemory : memory
    target.set(key, String(value))
    const persist = !isGhost() && (!optional.has(key) || savesProgress())
    note(persist && browser.set(key, value) ? 'saved' : 'temporary')
  },
  removeItem(key) {
    privateMemory.delete(key)
    memory.delete(key)
    if (key === choice) {
      for (const entry of optional) browser.remove(entry)
    }
    if (browser.remove(key)) note('removed')
  },
}
