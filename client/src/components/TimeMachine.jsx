import { useEffect, useState } from 'react'
import { ERA_MAX, ERA_MIN, eraTokens, getEraYear, setEraYear } from '../lib/era.js'

// Machine temporelle : choisir une année fait évoluer tout le design du musée (de l'Antiquité du Web à l'Âge d'or).
export default function TimeMachine() {
  const [year, setYear] = useState(getEraYear)
  useEffect(() => {
    const onEra = (e) => setYear(e.detail.year)
    window.addEventListener('musee:era', onEra)
    return () => window.removeEventListener('musee:era', onEra)
  }, [])
  const t = eraTokens(year)
  return (
    <div className="time-machine">
      <label htmlFor="time-machine">
        <span>Machine temporelle</span>
        <strong>{year}</strong>
      </label>
      <input id="time-machine" type="range" min={ERA_MIN} max={ERA_MAX} step={1} value={year}
        aria-valuetext={`${year}, ${t.name}`} onChange={(e) => setEraYear(e.target.value)} />
      <span aria-live="polite">{t.name}</span>
    </div>
  )
}
