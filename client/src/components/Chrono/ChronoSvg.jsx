// Personnage original TryCatch, restauré par les découvertes du visiteur.
export default function ChronoSvg({ talking = false, level = 0, emotion = 'smile', ghost = false, retro = false, shades = false }) {
  const asleep = emotion === 'sleep'
  return <svg className={`chrono-svg emotion-${emotion} ${talking ? 'is-talking' : ''} ${ghost ? 'chrono-ghost' : ''} ${retro ? 'chrono-retro' : ''}`} viewBox="0 0 64 72" width="56" height="63" aria-hidden="true" focusable="false">
    {level >= 4 && <circle className="chrono-halo" cx="32" cy="36" r="30" fill="none" stroke="#087e8b" strokeWidth="2" strokeDasharray="4 3" />}
    <rect x="27" y="2" width="10" height="7" rx="2" fill="#b7841a" />
    <circle cx="32" cy="36" r="25" fill="#f5c542" stroke="#8c641b" strokeWidth="2" />
    <circle cx="32" cy="36" r="20" fill="#1d1b3a" />
    {level === 0 && <path d="m18 18 5 7-5 5" fill="none" stroke="#e9c78e" />}
    {asleep ? <path d="M21 33h8m6 0h8" stroke="#fff" strokeWidth="3" /> : <>
      <circle cx="25" cy="32" r={emotion === 'curious' ? 5 : 3.5} fill="#fff" />
      <circle cx="39" cy="32" r="3.5" fill="#fff" />
      <circle cx="26" cy="32" r="1.6" fill="#12112a" /><circle cx="40" cy="32" r="1.6" fill="#12112a" />
    </>}
    {emotion === 'mysterious' && <path d="M35 32h8" stroke="#ffd400" strokeWidth="3" />}
    {shades && <path d="M18 27h28l-3 10H33l-1-5-1 5H21Z" fill="#050505" stroke="#fff" />}
    <path className="chrono-mouth" d={asleep ? 'M29 44h6' : 'M25 43q7 8 14 0'} stroke="#ffd400" strokeWidth="3" fill="none" strokeLinecap="round" />
    {(level >= 1 || emotion === 'thinking') && <path className={emotion === 'thinking' ? 'chrono-hand' : ''} d="M32 17v8l5-3" fill="none" stroke="#ffd400" strokeWidth="2" />}
    {level >= 2 && <text x="32" y="58" textAnchor="middle" fontSize="6" fill="#fff">{level >= 3 ? '2046' : '2006'}</text>}
    {emotion === 'happy' && <text x="3" y="15" fontSize="14" fill="#8c641b">✦</text>}
    {asleep && <text x="44" y="12" fontSize="10" fill="#1d1b3a">Zzz</text>}
    {level === 5 && <path d="m20 8 4-6 8 5 8-5 4 6" fill="#f5c542" stroke="#8c641b" />}
  </svg>
}
