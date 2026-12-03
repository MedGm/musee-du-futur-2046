export interface Exhibit {
  id: string
  title: string
  year: number
  room: string
  real: boolean
  summary: string
  why: string
  secret: boolean
}

export const MINUTES_PER_EXHIBIT = 3

const ROOM_KEYWORDS: Record<string, string[]> = {
  sante: ['sante', 'santé', 'medecine', 'médecine', 'soin', 'vaccin', 'maladie'],
  climat: ['climat', 'energie', 'énergie', 'environnement', 'planete', 'planète', 'ecologie', 'écologie'],
  espace: ['espace', 'lune', 'mars', 'fusee', 'fusée', 'astronomie', 'cosmos', 'spatial'],
  numerique: ['numerique', 'numérique', 'ia', 'intelligence artificielle', 'informatique', 'tech', 'technologie'],
  societe: ['societe', 'société', 'solidarite', 'solidarité', 'social', 'education', 'éducation', 'eau'],
}

// Mots-clés courts (« ia ») : uniquement en mot entier, sinon « médiatique » tomberait dans Numérique.
function matches(interest: string, keyword: string): boolean {
  if (keyword.length <= 3) return interest.split(/[^a-zà-ÿ]+/).includes(keyword)
  return interest.includes(keyword) || (interest.length > 3 && keyword.includes(interest))
}

export function roomsForInterests(interests: string[]): string[] {
  const wanted = interests.map((i) => i.toLowerCase().trim()).filter(Boolean)
  return Object.entries(ROOM_KEYWORDS)
    .filter(([room, kws]) => wanted.some((w) => w === room || kws.some((k) => matches(w, k))))
    .map(([room]) => room)
}

/** Parcours chronologique qui tient dans le temps donné, centré sur les salles qui correspondent aux intérêts. */
export function planVisit(exhibits: Exhibit[], minutes: number, interests: string[]): Exhibit[] {
  const rooms = roomsForInterests(interests)
  const pool = exhibits.filter((e) => !e.secret && (rooms.length === 0 || rooms.includes(e.room)))
  const source = pool.length > 0 ? pool : exhibits.filter((e) => !e.secret)
  const count = Math.max(1, Math.floor(minutes / MINUTES_PER_EXHIBIT))
  if (source.length <= count) return [...source].sort((a, b) => a.year - b.year)
  // On répartit le choix sur toute la période plutôt que de prendre les premières années.
  const sorted = [...source].sort((a, b) => a.year - b.year)
  const step = sorted.length / count
  return Array.from({ length: count }, (_, i) => sorted[Math.floor(i * step)])
}
