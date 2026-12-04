---
pagetitle: "Conforme by design — équipe TryCatch"
lang: fr
---

Site : <https://nuit-info.univ-brest.fr/~team4/> · Mentions légales : <https://nuit-info.univ-brest.fr/~team4/#/legal/mentions> · Politique de confidentialité : <https://nuit-info.univ-brest.fr/~team4/#/legal/confidentialite>

# Conforme by design — équipe TryCatch

Musée du Futur 2006–2046 · Nuit de l'Info 2026 · aussi : [Traceurs](https://nuit-info.univ-brest.fr/~team4/#/legal/traceurs) · [Mes données](https://nuit-info.univ-brest.fr/~team4/#/mes-donnees)

**Responsable du traitement :** équipe TryCatch (EL GORRIM Mohamed, directeur de la publication ; ELAMRI Abderrafea, KCHIBAL Ismail, LYAMANI Ismail). **Contact :** mohamedelgorrim.contact@gmail.com. **Hébergeur :** Université de Bretagne Occidentale, Brest (France).

## 1. Vérifier en deux minutes (sans compte)

1. Ouvrir les [statistiques publiques](https://nuit-info.univ-brest.fr/~team4/#/stats), noter le compteur de la **visite témoin**.
2. Cliquer « Vérifier la mesure d'audience » : la [pièce Base lunaire 2041](https://nuit-info.univ-brest.fr/~team4/#/fiche/base-lunaire-2041) s'ouvre dans la galerie 3D.
3. Revenir aux statistiques : le compteur a augmenté de 1. Chaque consultation compte (rechargements inclus) ; le compteur est collectif.
4. Activer le **mode Fantôme** dans [Mes données](https://nuit-info.univ-brest.fr/~team4/#/mes-donnees), refaire l'étape 2 : le compteur ne bouge plus.

L'API publique `api/stats.php` ne renvoie que des agrégats : `{ day, path, hits, views }` et le total de la visite témoin. Aucun identifiant, aucune adresse IP.

## 2. Registre des traitements

| Traitement | Données et finalité | Base légale, accès | Conservation |
|---|---|---|---|
| Mesure d'audience | Page, date et heure, pseudonyme **quotidien** (SHA-256 de l'IP et du navigateur avec un sel aléatoire détruit chaque jour ; l'IP n'est jamais stockée) pour compter vues et visiteurs | Intérêt légitime (art. 6.1.f). Équipe : mesures ; public : agrégats | 30 jours, puis purge automatique |
| Livre d'or (web et assistant MCP) | Pseudo facultatif, message, date, canal | Consentement : envoi volontaire sous la mention « Message public » ; via l'assistant, confirmation explicite. Public | 12 mois, ou retrait sur demande |
| Data Detective | Décision, motif, classement concerné, date | Intérêt légitime (traçabilité). Journal public | 12 mois |
| Fonctions IA (Chrono, croupier, Bluff, Une du futur) | Question tapée et contexte de jeu, envoyés par **notre serveur** (jamais par le navigateur) | Intérêt légitime ; sous-traitant OpenAI (voir § 3) | Aucune conservation par le musée. OpenAI : jusqu'à 30 jours (détection d'abus) |
| Anti-abus | Pseudonyme du jour et heures de requête, pour limiter le débit | Intérêt légitime. Accès technique | 1 à 10 minutes, puis suppression |
| Stockage du navigateur | Préférences demandées (époque, son, Chrono) ; progression du casino seulement après acceptation | Réglage demandé / consentement | Jusqu'à effacement (bouton dans « Mes données ») |
| Journaux de l'hébergeur | Format Apache « combined » : IP, date, URL, référent, navigateur | Sécurité, géré par l'UBO ; le musée ne les exploite pas | Rotation quotidienne, 14 jours (configuration du serveur vérifiée le 4/12) |

## 3. Sous-traitant IA et transfert

Fournisseur actif sur le serveur : **OpenAI**, API, modèle `gpt-4o-mini` (vérifié dans la configuration serveur le 4 décembre). Pour l'EEE, le contractant est OpenAI Ireland Ltd ; un traitement aux États-Unis est possible. Le transfert est encadré par les clauses contractuelles types de l'accord de traitement (DPA) d'OpenAI. Les données de l'API ne servent pas à l'entraînement par défaut.

Minimisation :

- la clé API reste sur le serveur ;
- seul le texte nécessaire est envoyé ;
- l'interface invite à ne pas saisir de données personnelles ;
- en mode Fantôme, aucun appel IA : Chrono et le casino répondent avec des règles locales ;
- les questions sur la confidentialité reçoivent une réponse locale, sans IA.

Si le fournisseur change, la page Confidentialité est mise à jour (règle d'équipe notée dans `api/lib/llm.php`).

## 4. Aucun traceur, aucun tiers au chargement

- **Aucun cookie.** Polices, images, modèles 3D et scripts sont hébergés sur le site.
- **Aucune requête vers un autre domaine** avant un clic de partage. Le « Labo confidentialité » le vérifie en direct dans la page « Mes données ».
- **Stockage du navigateur :** chaque clé est déclarée dans la page [Traceurs](https://nuit-info.univ-brest.fr/~team4/#/legal/traceurs). Clés `localStorage` : `musee.tokens`, `musee.secret`, `musee.chrono`, `musee.bluff`, `musee.sound`, `musee.konami`, et `musee.saveProgress` (votre choix d'activer ou non la sauvegarde). Clé de session : `musee.ghost`. Toutes passent par un module unique (`privacyStorage`) qui respecte le refus de sauvegarde.
- **Mesure d'audience maison**, sans stockage côté navigateur. La déduplication se fait sur le serveur avec le pseudonyme du jour.

## 5. Partage

Trois réseaux : **Mastodon** (via Mastodon Share), **Bluesky** et **LinkedIn**.

- Ce sont de simples liens : aucun bouton ni script du réseau n'est chargé avant le clic.
- Après confirmation, la destination reçoit seulement le lien public de la page, sans les paramètres du parcours.
- Le QR code de la page est généré localement.

## 6. Droits et protection dès la conception

La page **Mes données (passeport numérique)** :

- montre les 80 dernières opérations de l'onglet ;
- permet de télécharger un reçu de visite (fichier local) ;
- efface en un clic tout le stockage du musée ;
- active le mode Fantôme.

Les autres demandes (accès, rectification, effacement d'un message) passent par l'adresse de contact. Les statistiques étant pseudonymisées chaque jour, elles ne permettent pas de retrouver une personne.

La purge des données expirées tourne côté serveur (`api/lib/retention.php`) :

- elle est déclenchée par les requêtes vers les statistiques, le livre d'or et les décisions, au plus une fois toutes les 10 minutes ;
- elle peut aussi être lancée en ligne de commande avec `php api/purge.php`. Ce script est inaccessible depuis le web : la page renvoie 404.

## 7. Contrôles effectués avant dépôt (4 décembre 2026)

- API en ligne : `stats`, `exhibits`, `guestbook` et `decisions` répondent 200 ; `hit` répond 204 ; `purge.php` répond 404 depuis le web.
- Statistiques publiques : agrégats uniquement (§ 1).
- Mentions légales, Confidentialité et Traceurs comparées au code : mêmes clés, mêmes durées, même fournisseur IA, même contact.
- Mode Fantôme : aucun envoi de mesure, aucun appel IA.
