import { Link } from 'react-router-dom'
import { LEGAL } from '../../legal.js'
import StaffBox from '../../components/Dossier/StaffBox.jsx'

// Politique de confidentialité — RGPD art. 5, 6, 13, 25 et 30. Doit décrire EXACTEMENT ce que fait le code :
// api/hit.php, api/stats.php, api/guestbook.php, api/decisions.php, api/chrono.php, api/croupier.php, api/lib/visit.php.
// Toute évolution du code qui touche aux données doit être reportée ici (règle d'équipe).
export default function Confidentialite() {
  return (
    <section className="legal">
      <h1>Politique de confidentialité</h1>
      <StaffBox who="banane" title="Note du conservateur — Agent Banane">
        Vos données ? Le musée en garde le strict minimum, et les efface vite. Je les ai comptées : il y en a très peu. C'est voulu.
      </StaffBox>
      <p className="hint">Dernière mise à jour : {LEGAL.UPDATED}</p>

      <p className="lead">
        En bref : pas de cookie, pas de publicité, pas d'outil de suivi tiers, pas de compte. Le musée collecte le minimum
        pour fonctionner, et vous montre <Link to="/stats">publiquement</Link> ce qu'il mesure.
      </p>

      <h2>Responsable de traitement</h2>
      <p>Équipe {LEGAL.TEAM} ({LEGAL.MEMBERS}), contact : {LEGAL.CONTACT_EMAIL ? <a href={'mailto:' + LEGAL.CONTACT_EMAIL}>{LEGAL.CONTACT_EMAIL}</a> : 'une adresse de contact en cours de validation'}.</p>

      <h2>Ce que nous traitons, pourquoi, et combien de temps</h2>
      <table>
        <thead>
          <tr><th scope="col">Traitement</th><th scope="col">Données</th><th scope="col">Finalité</th><th scope="col">Base légale</th><th scope="col">Durée</th></tr>
        </thead>
        <tbody>
          <tr>
            <td>Mesure d'audience</td>
            <td>Page visitée, date et heure, identifiant de visite pseudonyme du jour (empreinte calculée à partir de l'adresse IP, du navigateur et d'un sel aléatoire renouvelé chaque jour). L'adresse IP n'est jamais enregistrée.</td>
            <td>Compter les visites et les fiches les plus vues (page <Link to="/stats">Statistiques</Link>)</td>
            <td>Intérêt légitime (art. 6.1.f RGPD)</td>
            <td>30 jours de consultation. La suppression physique intervient à la maintenance suivante.</td>
          </tr>
          <tr>
            <td>Livre d'or</td>
            <td>Nom ou pseudo (facultatif), message, date, origine web ou MCP</td>
            <td>Exposer les souvenirs des visiteurs</td>
            <td>Consentement (vous choisissez de publier, art. 6.1.a)</td>
            <td>12 mois de consultation, puis suppression à la maintenance suivante, ou jusqu'à votre demande de suppression</td>
          </tr>
          <tr>
            <td>Journal des décisions (Data Detective)</td>
            <td>Décision, motif saisi, classements avant/après, date</td>
            <td>Tracer les corrections du classement (page <Link to="/confiance">Journal</Link>)</td>
            <td>Intérêt légitime (art. 6.1.f)</td>
            <td>12 mois de consultation, puis suppression à la maintenance suivante</td>
          </tr>
          <tr>
            <td>Chrono et jeux assistés par IA</td>
            <td>Question de Chrono, salle ou fiche, contexte de la roulette, manche de Bluff ou fiches de la Main du futur</td>
            <td>Générer une réponse avec une IA</td>
            <td>Intérêt légitime (vous demandez la réponse, art. 6.1.f)</td>
            <td>Non conservé par le musée</td>
          </tr>
          <tr>
            <td>Protection contre les abus</td>
            <td>Compteur de requêtes lié à l'identifiant de visite du jour</td>
            <td>Limiter le spam et l'abus des services d'IA</td>
            <td>Intérêt légitime (art. 6.1.f)</td>
            <td>Fenêtre de 10 minutes au plus. Les fichiers expirés sont supprimés à la maintenance suivante.</td>
          </tr>
        </tbody>
      </table>

      <h2>Destinataires</h2>
      <ul>
        <li><strong>L'équipe {LEGAL.TEAM}</strong> et, pour l'évaluation du concours, les jurys de la Nuit de l'Info (statistiques et journal publics).</li>
        <li><strong>{LEGAL.HOST}</strong>, hébergeur, en France. Son serveur web tient des journaux techniques (adresse IP, date, page demandée, navigateur), renouvelés chaque jour et gardés 14 jours ; le musée ne les exploite pas.</li>
        <li>
          Les fonctions IA peuvent transmettre les données décrites ci-dessus depuis le serveur du musée.
          {' '}{LEGAL.AI_PROCESSOR ? [LEGAL.AI_PROCESSOR, LEGAL.AI_COUNTRY, LEGAL.AI_TRANSFER].filter(Boolean).join(' — ')
            : 'Le fournisseur actif et les garanties de transfert restent à confirmer.'}
          {' '}Évitez de saisir des informations personnelles.
        </li>
      </ul>
      <p>Aucune donnée n'est vendue, ni utilisée à des fins publicitaires.</p>

      <h2>Protection dès la conception (art. 25)</h2>
      <ul>
        <li>Aucun cookie, aucun identifiant stocké dans votre navigateur pour vous suivre.</li>
        <li>Aucune ressource tierce chargée par vos pages : police, images et scripts sont hébergés sur ce site.</li>
        <li>Le partage affiche un aperçu local avant de transmettre le lien public à LinkedIn, à Bluesky ou à Mastodon Share. Le QR code est généré dans votre navigateur.</li>
        <li>Les identifiants pseudonymes changent quotidiennement. Les statistiques publiques sont agrégées.</li>
      </ul>

      <h2>Mode Fantôme et assistant local</h2>
      <p>Après activation dans le passeport, cet onglet suspend les envois d’audience et les appels IA du musée. Les demandes de contenu, les publications volontaires et les journaux techniques de l’hébergeur restent possibles. Le journal et le reçu de visite restent en mémoire dans la page. Les réponses locales de Chrono utilisent des règles de reconnaissance de mots.</p>
      <p>La quête des cinq souvenirs de Chrono réutilise les fiches de votre collection. Sa progression reste en mémoire, sauf si vous activez la sauvegarde dans le passeport. La carte souvenir est créée et téléchargée dans votre navigateur, sans envoi à un service externe.</p>
      <h2>Assistant MCP</h2>
      <p>Un client MCP peut consulter les fiches et publier au livre d’or après confirmation. Le client utilisé par le visiteur traite aussi les échanges selon sa propre politique. La progression du quiz et le journal fictif restent liés à la session de l’assistant.</p>
      <p><Link to="/mes-donnees">Gérer les données enregistrées dans le navigateur</Link></p>
      <h2>Vos droits</h2>
      <p>
        Vous disposez des droits d'accès, de rectification, d'effacement, de limitation et d'opposition, et pouvez retirer
        votre consentement (par exemple, faire supprimer un message du livre d'or) en écrivant à{' '}
        {LEGAL.CONTACT_EMAIL ? <a href={'mailto:' + LEGAL.CONTACT_EMAIL}>{LEGAL.CONTACT_EMAIL}</a> : 'une adresse de contact en cours de validation'}. Les statistiques étant pseudonymes et quotidiennes,
        nous ne pouvons pas relier une visite passée à une personne. Vous pouvez aussi saisir la CNIL (cnil.fr).
      </p>
    </section>
  )
}
