import { Link } from 'react-router-dom'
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
  { key: 'musee.saveProgress', what: 'Votre acceptation ou votre refus de sauvegarder la progression', who: 'Passeport numérique' },
  { key: 'musee.konami', what: 'La date de votre dernier jackpot secret (une fois par jour)', who: 'Casino Chronos' },
]

export default function Traceurs() {
  return (
    <section className="legal">
      <h1>Traceurs et stockage local</h1>
      <StaffBox who="walis" title="Le mot du conservateur — Walis Epilpsi">
        Aucun cookie. Ni tiers, ni maison, ni au chocolat. Juste quelques notes rangées dans votre navigateur, listées ci-dessous.
      </StaffBox>
      <p className="hint">Dernière mise à jour : {LEGAL.UPDATED}</p>
      <p className="lead">
        Ce site ne dépose aucun cookie. La sauvegarde de la progression est facultative.
      </p>

      <h2>Stockage local de votre navigateur</h2>
      <p>
        Les réglages de Chrono, l’époque et le son servent à mémoriser les réglages demandés. La série de victoires ou de défaites de Bluff est envoyée au serveur au lancement d’une manche. Le musée enregistre votre choix de sauvegarde dans musee.saveProgress.
      </p>
      <table>
        <thead><tr><th scope="col">Clé</th><th scope="col">Contenu</th><th scope="col">Service</th><th scope="col">Durée</th></tr></thead>
        <tbody>
          {KEYS.map((k) => <tr key={k.key}><td><code>{k.key}</code></td><td>{k.what}</td><td>{k.who}</td><td>Jusqu'à ce que vous l'effaciez</td></tr>)}
        </tbody>
      </table>
      <p><Link to="/mes-donnees">Gérer et effacer mes données locales</Link></p>

      <h2>Mode Fantôme et journal de visite</h2>
      <p>À votre demande, <code>musee.ghost</code> conserve le choix du mode dans le stockage de session de cet onglet.
        En mode Fantôme, les nouvelles préférences et les gains restent en mémoire jusqu’à la sortie du mode ou au rechargement.
        Le journal du passeport retient les 80 dernières opérations et les compteurs de la visite en mémoire, jusqu’à leur effacement ou au rechargement.</p>
      <h2>Mesure d’audience</h2>
      <p>
        Le compteur du serveur ne dépose aucun identifiant sur votre appareil. Le mode Fantôme suspend les envois de mesure dans cet onglet. Détails dans la{' '}
        <a href="#/legal/confidentialite">politique de confidentialité</a>.
      </p>
    </section>
  )
}
