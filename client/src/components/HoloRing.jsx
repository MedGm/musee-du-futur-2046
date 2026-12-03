// Anneau holographique décoratif du hall (SVG pur, aucune ressource externe).
export default function HoloRing({ children }) {
  return (
    <div className="holo-ring">
      <svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="hr-g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#22e4ff" />
            <stop offset=".5" stopColor="#8b5cff" />
            <stop offset="1" stopColor="#ff4fd8" />
          </linearGradient>
          <radialGradient id="hr-core">
            <stop offset="0" stopColor="#22e4ff" stopOpacity=".35" />
            <stop offset="1" stopColor="#05040f" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="100" cy="100" r="70" fill="url(#hr-core)" />
        <g className="ring-a">
          <circle cx="100" cy="100" r="92" fill="none" stroke="url(#hr-g)" strokeWidth="1.5" strokeDasharray="4 6" />
          <circle cx="100" cy="8" r="3" fill="#22e4ff" />
        </g>
        <g className="ring-b">
          <circle cx="100" cy="100" r="78" fill="none" stroke="url(#hr-g)" strokeWidth="3" strokeDasharray="120 40 20 40" strokeLinecap="round" />
        </g>
        <g className="ring-c">
          <circle cx="100" cy="100" r="62" fill="none" stroke="#ff4fd8" strokeOpacity=".6" strokeWidth="1" />
          {Array.from({ length: 40 }, (_, i) => {
            const a = (i / 40) * Math.PI * 2
            const r1 = 56
            const r2 = i % 5 === 0 ? 48 : 52
            return <line key={i} x1={100 + r1 * Math.cos(a)} y1={100 + r1 * Math.sin(a)} x2={100 + r2 * Math.cos(a)} y2={100 + r2 * Math.sin(a)} stroke="#22e4ff" strokeOpacity=".7" strokeWidth="1" />
          })}
        </g>
      </svg>
      <div className="holo-ring-label">{children}</div>
    </div>
  )
}
