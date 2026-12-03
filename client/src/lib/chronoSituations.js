// Chrono (défi « Faire revenir une mascotte d'antan ») : quand parler, et quoi dire.
// prefs = { muted, minimized, frequency: 'rare' | 'normal' | 'bavard', clippy }
// state = { seenRooms: [roomIds], said: [events déjà dits] }

const LINES = {
  'enter-room': (room) => `Bienvenue dans la salle ${ROOM_NAMES[room] || ''} ! Pose-moi une question sur ce que tu vois, je connais chaque fiche.`,
  idle: () => 'Tu hésites ? Essaie la roulette du temps en bas à droite : chaque fiche visitée te rapporte un jeton.',
  'timeline-end': () => "Tu es arrivé en 2046, là d'où je viens. Laisse un souvenir dans le livre d'or pour les visiteurs suivants !",
  'first-roulette': () => 'Première mise ! Le croupier présente l’invention tirée, et le jackpot ouvre la salle secrète.',
  guestbook: () => 'Ton message restera dans le musée. Évite d’y mettre des informations personnelles.',
}

const CLIPPY = [
  'Il semble que vous visitiez un musée ! Voulez-vous de l’aide pour visiter un musée ?',
  'Vous n’avez pas cliqué depuis 3 secondes. Tout va bien ? Voulez-vous que je lise la page à voix haute ?',
  'ASTUCE : saviez-vous que le futur arrive un jour à la fois ? Cliquez ici pour en savoir plus !',
  'Je vois que vous essayez de me fermer. Êtes-vous sûr ? Vraiment sûr ?',
]

export const ROOM_NAMES = {
  sante: 'Santé', climat: 'Climat & Énergie', espace: 'Espace', numerique: 'Numérique & IA', societe: 'Société & Solidarité', secrete: 'secrète',
}

export const DEFAULT_PREFS = { muted: false, minimized: false, frequency: 'normal', clippy: false }

export function nextChronoLine(event, prefs, state, room) {
  const p = { ...DEFAULT_PREFS, ...prefs }
  const s = { seenRooms: [], said: [], ...state }
  if (p.clippy) {
    return { text: CLIPPY[(s.said.length + event.length) % CLIPPY.length], kind: 'clippy' }
  }
  if (p.muted || !LINES[event]) return null
  if (p.frequency === 'rare') {
    if (event !== 'enter-room' || s.seenRooms.includes(room)) return null
  } else if (p.frequency === 'normal') {
    if (event === 'enter-room' ? s.seenRooms.includes(room) : s.said.includes(event)) return null
  }
  return { text: LINES[event](room), kind: event }
}
