import { useState } from 'react'
import { LEGAL } from '../../legal.js'
import StaffBox from '../../components/Dossier/StaffBox.jsx'

// Page traceurs — article 82 de la loi Informatique et Libertés.
// Liste exhaustive des clés localStorage utilisées par le code (grep "localStorage" client/src).
const KEYS = [
  { key: 'musee.tokens', what: 'Vos jetons de la roulette du temps et les fiches qui vous les ont rapportés', who: 'Roulette du temps' },
  { key: 'musee.secret', what: 'Le fait que vous avez gagné l’accès au Salon VIP', who: 'Roulette du temps' },
  { key: 'musee.chrono', what: 'Vos réglages de Chrono : réduit, muet, fréquence, mode Clippy', who: 'Chrono' },
  { key: 'musee.bluff', what: 'Votre série de victoires ou de défaites à « Vrai ou Bluff » (règle la fréquence des bluffs)', who: 'Casino Chronos' },
  { key: 'musee.sound', what: 'Votre choix d’activer les sons du casino (absent = sons coupés)', who: 'Casino Chronos' },
  { key: 'musee.era', what: 'L’année choisie sur la machine temporelle (elle règle le style du musée)', who: 'Machine temporelle' },
  { key: 'musee.konami', what: 'La date de votre dernier jackpot secret (une fois par jour)', who: 'Casino Chronos' },
]

export default function Traceurs() {
  const [done, setDone] = useState('')
  function clearAll() {
    KEYS.forEach((k) => localStorage.removeItem(k.key))
    setDone('Données locales effacées. Rechargez la page pour repartir de zéro.')
  }
  return (
    <section className="legal">
      <h1>Traceurs et stockage local</h1>
      <StaffBox who="walis" title="Le mot du conservateur — Walis Epilpsi">
        Aucun cookie. Ni tiers, ni maison, ni au chocolat. Juste quelques notes rangées dans votre navigateur, listées ci-dessous.
      </StaffBox>
      <p className="hint">Dernière mise à jour : {LEGAL.UPDATED}</p>
      <p className="lead">
        Ce site ne dépose <strong>aucun cookie</strong> et ne charge aucun service tiers. Il n'y a donc pas de bandeau de consentement :
        il n'y a rien à accepter ni à refuser.
      </p>

      <h2>Stockage local de votre navigateur</h2>
      <p>
        Ces informations sont gardées dans le stockage local de votre navigateur (<code>localStorage</code>), uniquement pour faire
        fonctionner des services que vous utilisez. Elles restent sur votre appareil : elles ne sont jamais envoyées au serveur.
        Elles relèvent de l'exemption de consentement de l'article 82 (strictement nécessaires à un service que vous demandez).
      </p>
      <table>
        <thead><tr><th scope="col">Clé</th><th scope="col">Contenu</th><th scope="col">Service</th><th scope="col">Durée</th></tr></thead>
        <tbody>
          {KEYS.map((k) => <tr key={k.key}><td><code>{k.key}</code></td><td>{k.what}</td><td>{k.who}</td><td>Jusqu'à ce que vous l'effaciez</td></tr>)}
        </tbody>
      </table>
      <p><button type="button" className="button button-ghost" onClick={clearAll}>Effacer ces données maintenant</button></p>
      <p role="status" className="hint">{done}</p>

      <h2>Mesure d'audience</h2>
      <p>
        La mesure d'audience se fait sur notre serveur, sans rien lire ni écrire sur votre appareil. Détails dans la{' '}
        <a href="#/legal/confidentialite">politique de confidentialité</a>.
      </p>
    </section>
  )
}
