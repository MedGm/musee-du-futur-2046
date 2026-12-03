// Avatar du croupier du Casino Chronos (personnage SVG original : nœud papillon, visière néon, jeton).
export default function CroupierAvatar({ size = 96 }) {
  return (
    <svg className="croupier-avatar" viewBox="0 0 96 96" width={size} height={size} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="cr-holo" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#22e4ff" /><stop offset=".5" stopColor="#8b5cff" /><stop offset="1" stopColor="#ff4fd8" />
        </linearGradient>
      </defs>
      <circle cx="48" cy="48" r="46" fill="#0b0a24" stroke="url(#cr-holo)" strokeWidth="3" />
      <rect x="28" y="14" width="40" height="14" rx="4" fill="#16143a" stroke="#ffd166" strokeWidth="2" />
      <rect x="22" y="26" width="52" height="5" rx="2.5" fill="#ffd166" />
      <ellipse cx="48" cy="50" rx="20" ry="18" fill="#2a2660" />
      <rect x="30" y="42" width="36" height="9" rx="4.5" fill="url(#cr-holo)" opacity=".9" />
      <path d="M38 60 q10 7 20 0" stroke="#7ff0ff" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M36 74 l12 6 l12 -6 l-12 -6 z" fill="#ff4fd8" />
      <circle cx="48" cy="74" r="3" fill="#ffd166" />
      <circle cx="78" cy="70" r="9" fill="#ffd166" stroke="#b8860b" strokeWidth="2" strokeDasharray="3 2" />
    </svg>
  )
}
