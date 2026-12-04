// Chrono (défi « Faire revenir une mascotte d'antan ») : quand parler, et quoi dire.
// prefs = { muted, minimized, frequency: 'rare' | 'normal' | 'bavard', clippy }
// state = { seenRooms: [roomIds], said: [events déjà dits] }

const LINES = {
  'enter-room': (room) => `Bienvenue dans la salle ${ROOM_NAMES[room] || ''} ! Pose-moi une question sur ce que tu vois, je connais chaque fiche.`,
  idle: () => 'Tu hésites ? Chaque fiche visitée te rapporte un jeton : va les miser au Casino Chronos (menu Casino) et démasque les bluffs d’Agent Banane. Il jure qu’il ne triche jamais. Il sourit beaucoup en le disant.',
  'timeline-end': () => "Tu es arrivé en 2046, là d'où je viens. Laisse un souvenir dans le livre d'or pour les visiteurs suivants !",
  'first-roulette': () => 'Première mise ! Le jackpot ouvre le Salon VIP… et au Casino Chronos, deux autres tables t’attendent.',
  guestbook: () => 'Ton message restera dans le musée. Évite d’y mettre des informations personnelles.',
  // Erreurs et blocages : Chrono aide toujours (sauf s'il est muet ou masqué), même s'il l'a déjà dit.
  lost: () => 'Perdu dans le temps ? Cette adresse n’existe pas. « Retour au hall » te ramène à la galerie, ou dis-moi ce que tu cherches.',
  'no-tokens': () => 'Plus de jetons ? Chaque nouveau tableau ouvert dans la galerie t’en rapporte un. Clique sur moi puis « Guide-moi » : je t’emmène vers une œuvre.',
  'form-error': () => 'Oups, ton message n’est pas parti. Vérifie qu’il n’est pas vide et qu’il fait 280 caractères au plus, puis réessaie.',
}
const HELP = new Set(['lost', 'no-tokens', 'form-error'])

const CLIPPY = [
  'Il semble que vous visitiez un musée ! Voulez-vous de l’aide pour visiter un musée ?',
  'Vous n’avez pas cliqué depuis 3 secondes. Tout va bien ? Voulez-vous que je lise la page à voix haute ?',
  'ASTUCE : saviez-vous que le futur arrive un jour à la fois ? Cliquez ici pour en savoir plus !',
  'Je vois que vous essayez de me fermer. Êtes-vous sûr ? Vraiment sûr ?',
]

export const ROOM_NAMES = {
  sante: 'Santé', climat: 'Climat & Énergie', espace: 'Espace', numerique: 'Numérique & IA', societe: 'Société & Solidarité', secrete: 'VIP',
}

// Réduit par défaut : le panneau ouvert masquait les boutons des pages ; Chrono parle dans une bulle courte.
export const DEFAULT_PREFS = { muted: false, minimized: true, frequency: 'normal', clippy: false, hidden: false }

export function nextChronoLine(event, prefs, state, room) {
  const p = { ...DEFAULT_PREFS, ...prefs }
  const s = { seenRooms: [], said: [], ...state }
  if (p.muted || p.hidden) return null
  if (p.clippy) {
    return { text: CLIPPY[(s.said.length + event.length) % CLIPPY.length], kind: 'clippy' }
  }
  if (p.muted || !LINES[event]) return null
  if (HELP.has(event)) return { text: LINES[event](room), kind: event }
  if (p.frequency === 'rare') {
    if (event !== 'enter-room' || s.seenRooms.includes(room)) return null
  } else if (p.frequency === 'normal') {
    if (event === 'enter-room' ? s.seenRooms.includes(room) : s.said.includes(event)) return null
  }
  return { text: LINES[event](room), kind: event }
}
