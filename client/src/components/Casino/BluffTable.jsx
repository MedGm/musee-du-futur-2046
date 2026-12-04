import { isGhost, note } from '../../lib/visitPrivacy.js'
import { loadContent } from '../../hooks/useContent.js'
import { localDeal, resolveLocal } from '../../lib/privateGames.js'
import { privacyStorage } from '../../lib/privacyStorage.js'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { bluffDeal, bluffResolve } from '../../api.js'
import { getTokens, spendTokens, addTokens } from '../../lib/roulette.js'
import { play } from '../../lib/sound.js'

// Table « Vrai ou Bluff ? » : le croupier IA affirme qu'une invention est réelle ou un souvenir de 2046,
// et bluffe parfois (plus souvent quand vous gagnez). Mise 1 à 3 jetons, gain ×2.
// Série stockée dans localStorage['musee.bluff'] (déclaré dans Traceurs).
const STREAK_KEY = 'musee.bluff'
const getStreak = () => Number.parseInt(privacyStorage.getItem(STREAK_KEY) || '0', 10) || 0
const CLAIM_TEXT = { real: 'C’est arrivé pour de vrai.', future: 'C’est un souvenir de 2046.' }

export default function BluffTable({ tokens }) {
  const [round, setRound] = useState(null)
  const [bet, setBet] = useState(1)
  const [result, setResult] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [streak, setStreak] = useState(getStreak)

  async function deal() {
    setBusy(true); setError(''); setResult(null)
    try {
      if (isGhost()) {
        const { exhibits } = await loadContent()
        setRound(localDeal(exhibits, streak))
        note('offlineGame')
      } else setRound(await bluffDeal(streak))
      play('card')
    } catch (e) { setError(e.message) } finally { setBusy(false) }
  }

  async function answer(guess) {
    if (!round || !spendTokens(stake)) return
    play('chip')
    setBusy(true); setError('')
    try {
      const r = isGhost() ? resolveLocal(round.deal, guess) : await bluffResolve(round.deal, guess)
      if (r.win) addTokens(stake * 2)
      const next = r.win ? Math.max(1, streak + 1) : Math.min(-1, streak - 1)
      privacyStorage.setItem(STREAK_KEY, String(next))
      setStreak(next)
      setResult({ ...r, bet: stake })
      play(r.win ? 'win' : 'lose')
      setRound(null)
    } catch (e) {
      addTokens(stake) // donne invalide : mise rendue
      setError(e.message)
    } finally { setBusy(false) }
  }

  const balance = tokens ?? getTokens().count
  const stake = Math.max(1, Math.min(bet, balance))
  return (
    <section className="casino-table glass" aria-labelledby="bluff-title">
      <header className="table-head">
        <h2 id="bluff-title">♠ Vrai ou Bluff ?</h2>
        <p className="hint">Agent Banane affirme qu’une invention est réelle… ou un souvenir de 2046. Parfois il bluffe. Plus vous gagnez, plus il ment. L’année reste cachée jusqu’à votre mise : fiez-vous à votre jugement.</p>
      </header>

      {!round && (
        <button type="button" className="button" onClick={deal} disabled={busy}>
          {busy ? 'Agent Banane mélange…' : result ? 'Nouvelle donne' : 'Distribuer une carte'}
        </button>
      )}

      {round && (
        <div className="bluff-round">
          {/* Année cachée jusqu'à la mise : sinon la date suffirait à gagner. On juge sur la plausibilité. */}
          <article className="playing-card" aria-label={`Carte : ${round.exhibit.title}, année cachée`}>
            <span className="pc-corner" aria-hidden="true">20??</span>
            <strong>{round.exhibit.title}</strong>
            <span className="pc-corner pc-bottom">♠</span>
          </article>
          <blockquote className="croupier-line">
            <span className="croupier-claim">« {CLAIM_TEXT[round.claim]} »</span> {round.line}
          </blockquote>
          <fieldset className="bet">
            <legend>Votre mise</legend>
            {[1, 2, 3].map((n) => (
              <label key={n} className={`chip-choice ${stake === n ? 'is-on' : ''}`}>
                <input type="radio" name="bluff-bet" value={n} checked={stake === n} disabled={n > balance} onChange={() => setBet(n)} />
                {n} jeton{n > 1 ? 's' : ''}
              </label>
            ))}
          </fieldset>
          {balance < 1 && <p className="hint">Plus de jetons : <Link to="/frise">visitez des fiches</Link> pour en gagner.</p>}
          <div className="bluff-actions">
            <button type="button" className="button" disabled={busy || balance < 1} onClick={() => answer('believe')}>Je te crois</button>
            <button type="button" className="button button-ghost" disabled={busy || balance < 1} onClick={() => answer('bluff')}>Bluff !</button>
          </div>
        </div>
      )}

      <div aria-live="polite">
        {error && <p role="alert">{error}</p>}
        {result && (
          <div className={`bluff-result ${result.win ? 'is-win' : 'is-lose'}`}>
            <p className="result-title">{result.win ? `Gagné ! +${result.bet * 2} jetons` : `Perdu… −${result.bet} jeton${result.bet > 1 ? 's' : ''}`}</p>
            <p>{result.bluffed ? 'Agent Banane bluffait.' : 'Agent Banane disait vrai.'} « {result.exhibit.title} » ({result.exhibit.year}) est {result.truth === 'real' ? 'une réussite réelle' : 'un souvenir du futur (fiction)'}.</p>
            <p className="croupier-line">🍌 {result.explanation}</p>
            <Link to={`/fiche/${result.exhibit.id}`}>Voir la fiche</Link>
          </div>
        )}
      </div>
      <p className="hint streak">Série : {streak > 0 ? `${streak} victoire(s)` : streak < 0 ? `${-streak} défaite(s)` : '—'} · Taux de bluff actuel : {streak >= 3 ? '1 sur 2' : streak <= -3 ? '1 sur 4' : '1 sur 3'}</p>
    </section>
  )
}
