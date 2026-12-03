export const KEYS = ['tokens', 'secret', 'chrono', 'bluff', 'sound', 'era', 'konami'].map((key) => 'musee.' + key)
const choice = 'musee.saveProgress'
const optional = new Set(['tokens', 'secret', 'bluff', 'konami'].map((key) => 'musee.' + key))
const memory = new Map()
const browser = {
  get(key) { try { return globalThis.localStorage.getItem(key) } catch { return null } },
  set(key, value) { try { globalThis.localStorage.setItem(key, value) } catch {} },
  remove(key) { try { globalThis.localStorage.removeItem(key) } catch {} },
}
export const savesProgress = () => browser.get(choice) === 'yes'
export const persistedData = () => Object.fromEntries([...KEYS, choice]
  .filter((key) => !optional.has(key) || savesProgress())
  .map((key) => [key, browser.get(key)]).filter(([, value]) => value !== null))
export function setProgressChoice(accepted) {
  browser.set(choice, accepted ? 'yes' : 'no')
  for (const key of optional) {
    if (accepted && memory.has(key) && memory.get(key) !== null) browser.set(key, memory.get(key))
    else browser.remove(key)
  }
}
export const privacyStorage = {
  getItem(key) {
    if (memory.has(key)) return memory.get(key)
    return !optional.has(key) || savesProgress() ? browser.get(key) : null
  },
  setItem(key, value) {
    memory.set(key, String(value))
    if (!optional.has(key) || savesProgress()) browser.set(key, value)
  },
  removeItem(key) {
    memory.delete(key)
    browser.remove(key)
  },
}
