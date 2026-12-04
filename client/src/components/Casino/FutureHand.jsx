import { isGhost, note } from '../../lib/visitPrivacy.js'
import { localNewspaper } from '../../lib/privateGames.js'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { getExhibits, writeFuture } from '../../api.js'
import { loadContent } from '../../hooks/useContent.js'
import { getTokens, isSecretUnlocked } from '../../lib/roulette.js'
import { toCard, HANDS, RANK_LABELS, SUIT_SYMBOLS } from '../../lib/cards.js'
import { play } from '../../lib/sound.js'
import { settleHand, previousHand } from '../../lib/casinoHands.js'
import Settlement from './Settlement.jsx'
import Newspaper from './Newspaper.jsx'

// Table « Main du Futur » : vos fiches visitées = vos cartes. Abattez 5 cartes (mise : 1 jeton),
// la combinaison rapporte des jetons, puis l'IA écrit la Une de votre 2046.
const ENTRY = 1

export default function FutureHand({ tokens }) {
  const [exhibits, setExhibits] = useState([])
  const [selected, setSelected] = useState([])
  const [shown, setShown] = useState(null) // { cards, hand }
  const [page, setPage] = useState(null)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    loadContent().then(async (d) => {
      let all = d.exhibits
      if (isSecretUnlocked()) {
        try { all = [...all, ...(await getExhibits({ room: 'secrete' })).exhibits] } catch { /* salon VIP indisponible */ }
      }
      setExhibits(all)
    }).catch(() => {})
  }, [])

  const visited = getTokens().earnedFrom
  const collection = useMemo(
    () => exhibits.filter((e) => visited.includes(e.id)).map(toCard).sort((a, b) => a.year - b.year),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [exhibits, tokens],
  )
  const missing = Math.max(0, 5 - collection.length)

  const toggle = (id) => {
    if (busy) return
    setShown(null); setPage(null)
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : s.length < 5 ? [...s, id] : s))
    play('card')
  }
  const drawRandom = () => {
    if (busy) return
    const pool = [...collection].sort(() => Math.random() - .5).slice(0, 5)
    setSelected(pool.map((c) => c.id)); setShown(null); setPage(null)
    play('card')
  }

  function showdown() {
    if (busy) return
    const cards = collection.filter((c) => selected.includes(c.id))
    const settled = settleHand(cards)
    if (!settled) return
    const { hand } = settled
    play(hand.payout >= 5 ? 'jackpot' : hand.payout > 0 ? 'win' : 'lose')
    setShown({ cards, ...settled })
    setPage(null)
    setMsg(settled.repeated ? 'Main déjà jouée pendant cette visite. Aucun jeton débité ou versé.' : hand.name)
  }

  async function write() {
    setBusy(true)
    try {
      if (isGhost()) {
        setPage(localNewspaper(shown.cards, shown.hand.name))
        note('offlineGame')
      } else setPage(await writeFuture(shown.cards.map((c) => c.id), shown.hand.name))
    } catch (e) { setMsg(e.message) } finally { setBusy(false) }
  }

  return (
    <section className="casino-table glass" aria-labelledby="hand-title">
      <header className="table-head">
        <h2 id="hand-title">♥ Main du Futur</h2>
        <p className="hint">Chaque fiche visitée devient une carte : la salle est la couleur, la décennie est le rang. Abattez 5 cartes (mise : {ENTRY} jeton), puis créez la Une de votre 2046. Chaque groupe de cinq cartes ne peut être misé qu’une fois par visite.</p>
      </header>

      <details className="hand-rules">
        <summary>Combinaisons et gains</summary>
        <table>
          <thead><tr><th scope="col">Combinaison</th><th scope="col">Condition</th><th scope="col">Versement (mise de 1 jeton déduite)</th></tr></thead>
          <tbody>{HANDS.map((h) => <tr key={h.name}><td>{h.name}</td><td>{h.desc}</td><td>{h.payout} jeton{h.payout > 1 ? 's' : ''}</td></tr>)}</tbody>
        </table>
      </details>

      {missing > 0 ? (
        <p>Votre collection compte {collection.length} carte{collection.length > 1 ? 's' : ''}. <Link to="/frise">Visitez encore {missing} fiche{missing > 1 ? 's' : ''}</Link> pour pouvoir jouer.</p>
      ) : (
        <>
          <p className="hint">Sélection : {selected.length} / 5 · <button type="button" className="linklike" onClick={drawRandom}>tirer 5 cartes au hasard</button></p>
          <ul className="card-album" aria-label="Votre collection de cartes">
            {collection.map((c) => (
              <li key={c.id}>
                <button type="button" className={`tcg-card suit-${c.suit} rarity-${c.rarity === 'légendaire' ? 'legend' : c.rarity}`}
                  aria-pressed={selected.includes(c.id)} onClick={() => toggle(c.id)}
                  aria-label={`${c.title}, ${c.year}, salle ${c.suit}, rareté ${c.rarity}`}>
                  <span className="tcg-top"><span>{RANK_LABELS[c.rank]}</span><span aria-hidden="true">{SUIT_SYMBOLS[c.suit]}</span></span>
                  <span className="tcg-title">{c.title}</span>
                  <span className="tcg-rarity">{c.rarity}</span>
                </button>
              </li>
            ))}
          </ul>
          <button type="button" className="button" disabled={selected.length !== 5 || (tokens < ENTRY && !previousHand(collection.filter(c => selected.includes(c.id))))} onClick={showdown}>
            {selected.length === 5 && previousHand(collection.filter(c => selected.includes(c.id))) ? 'Revoir cette main (sans mise)' : tokens < ENTRY ? 'Plus de jetons' : `Abattre ma main (${ENTRY} jeton)`}
          </button>
        </>
      )}

      <div aria-live="polite">
        {shown && (
          <div className={`hand-result ${shown.hand.payout > 0 ? 'is-win' : ''}`}>
            <p className="result-title">{msg}</p>
            {!shown.repeated && <Settlement stake={shown.stake} payout={shown.payout} balance={shown.balance} />}
            <button type="button" className="button" disabled={busy} onClick={write}>{busy ? 'Les rotatives tournent…' : '🗞️ Écrire mon 2046'}</button>
          </div>
        )}
        {page && shown && <Newspaper page={page} cards={shown.cards} combo={shown.hand.name} />}
      </div>
    </section>
  )
}
