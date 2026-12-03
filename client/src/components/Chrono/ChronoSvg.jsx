// Chrono : un petit chronomètre-lune venu de 2046 (personnage original de l'équipe).
export default function ChronoSvg({ talking = false }) {
  return (
    <svg className={`chrono-svg ${talking ? 'is-talking' : ''}`} viewBox="0 0 64 64" width="48" height="48" aria-hidden="true" focusable="false">
      <rect x="27" y="2" width="10" height="7" rx="2" fill="#f5c542" />
      <circle cx="32" cy="36" r="25" fill="#f5c542" />
      <circle cx="32" cy="36" r="20" fill="#1d1b3a" />
      <circle cx="25" cy="32" r="3.5" fill="#f4f1ea" />
      <circle cx="39" cy="32" r="3.5" fill="#f4f1ea" />
      <circle cx="26" cy="32.5" r="1.6" fill="#12112a" />
      <circle cx="40" cy="32.5" r="1.6" fill="#12112a" />
      <path className="chrono-mouth" d="M25 43 q7 6 14 0" stroke="#ffd400" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M32 16 v6" stroke="#ffd400" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  )
}
