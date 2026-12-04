export const MEMORY_ROOMS = ['sante', 'climat', 'espace', 'numerique', 'societe']
export const MEMORIES = [
  'Je suis né en 2006. Une petite montre avec de grandes questions.',
  'Ma première mission était simple, aider les humains à découvrir.',
  'Agent Banane m’a engagé. Il cherchait quelqu’un qui avait du temps.',
  'Un saut temporel a dispersé mes souvenirs dans les collections.',
  'Je me souviens ! Le futur se construit ensemble. Merci de m’avoir retrouvé.',
]
export function chronoProgress(exhibits = [], visited = []) {
  const ids = new Set(visited)
  const found = exhibits.filter(e => !e.secret && MEMORY_ROOMS.includes(e.room) && ids.has(e.id))
  const rooms = MEMORY_ROOMS.filter(id => found.some(e => e.room === id))
  const missing = MEMORY_ROOMS.filter(id => !rooms.includes(id))
  const target = exhibits.filter(e => !e.secret && e.room === missing[0]).sort((a,b) => a.year - b.year || a.id.localeCompare(b.id))[0] ?? null
  return { rooms, missing, level: rooms.length, count: new Set(found.map(e => e.id)).size, target }
}
