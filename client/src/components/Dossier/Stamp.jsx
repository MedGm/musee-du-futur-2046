// Tampon d'archive (« CLASSÉ 2046 », « SOUVENIR DU FUTUR »…).
export default function Stamp({ children, tone = 'red', tilt = -6, className = '', ...rest }) {
  const toneClass = tone === 'red' ? '' : ` stamp-${tone}`
  return <span className={`stamp${toneClass} ${className}`} style={{ '--tilt': `${tilt}deg` }} {...rest}>{children}</span>
}
