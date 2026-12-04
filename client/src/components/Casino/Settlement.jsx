export default function Settlement({ stake, payout, balance, refunded = false }) {
  const net = payout - stake
  return <dl className="casino-settlement">
    <div><dt>Mise</dt><dd>{stake} jeton(s)</dd></div>
    <div><dt>{refunded ? 'Mise remboursée' : 'Versement'}</dt><dd>{payout} jeton(s)</dd></div>
    <div><dt>Bilan net</dt><dd>{net > 0 ? '+' : ''}{net} jeton(s)</dd></div>
    <div><dt>Solde après la manche</dt><dd>{balance} jeton(s)</dd></div>
  </dl>
}
