import { Link } from 'react-router-dom'
import { LEGAL } from '../../legal.js'
import StaffBox from '../../components/Dossier/StaffBox.jsx'

// Mentions légales — loi n° 2004-575 du 21 juin 2004 (LCEN), article 6.
export default function Mentions() {
  return (
    <section className="legal">
      <h1>Mentions légales</h1>
      <p className="hint">Dernière mise à jour : {LEGAL.UPDATED}</p>
      <StaffBox who="walis" title="Le mot du conservateur — Walis Epilpsi">
        Voici qui édite et héberge le musée, et comment nous contacter.
      </StaffBox>

      <h2>Éditeur du site</h2>
      <p>
        Le site « {LEGAL.SITE_NAME} » ({LEGAL.SITE_URL}) est un projet étudiant non professionnel et non commercial,
        réalisé pendant la Nuit de l'Info 2026 par l'équipe {LEGAL.TEAM} : {LEGAL.MEMBERS},
        étudiants du département informatique de l'UBO (20 avenue Le Gorgeu, 29200 Brest).
      </p>
      <p>Contact : {LEGAL.CONTACT_EMAIL ? <a href={'mailto:' + LEGAL.CONTACT_EMAIL}>{LEGAL.CONTACT_EMAIL}</a> : 'adresse en cours de validation'}</p>

      <h2>Directeur de la publication</h2>
      <p>{LEGAL.DIRECTOR}</p>

      <h2>Hébergeur</h2>
      <p>{LEGAL.HOST}, {LEGAL.HOST_ADDRESS} — téléphone : {LEGAL.HOST_PHONE}. Serveur situé en France.</p>

      <h2>Contenus</h2>
      <p>
        Les fiches marquées « Réel » résument des faits publics. Les fiches marquées « Souvenir du futur » sont des fictions
        écrites par l'équipe : elles ne décrivent pas des événements réels. Les messages du livre d'or engagent leurs auteurs ;
        l'équipe peut retirer tout message illicite ou contraire au respect des personnes, sur simple signalement à l'adresse de contact.
      </p>
      <p>
        Les personnages du dossier (Abdoza Whis, Walis Epilpsi, Caramel Kinnay, Agent Banane) et leurs portraits sont fictifs ;
        les portraits ont été générés par une intelligence artificielle. Toute ressemblance avec des personnes existantes serait fortuite.
      </p>

      <h2>Propriété intellectuelle</h2>
      <p>Textes, illustrations et code : équipe {LEGAL.TEAM}, sauf mentions contraires listées sur la page <Link to="/credits">Crédits</Link>.</p>

      <h2>Données personnelles et traceurs</h2>
      <p>Voir la <Link to="/legal/confidentialite">politique de confidentialité</Link> et la page <Link to="/legal/traceurs">traceurs</Link>. Ce site ne dépose aucun cookie.</p>
    </section>
  )
}
