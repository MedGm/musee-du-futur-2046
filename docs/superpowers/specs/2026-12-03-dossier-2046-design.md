# Le Dossier 2046 — refonte visuelle et histoire

**Équipe TryCatch · Nuit de l'Info 2026 · 3 décembre 2026, 22h**
**Échéance dure :** rendus figés à 8h01 (vendredi 4 décembre). Le site doit être déployable à chaque étape.

## 1. Intention

Le site fonctionne (5 défis, IA, casino), mais il a l'air « généré par une IA » : néon violet, verre dépoli, dégradés, fond étoilé. L'équipe veut un site **unique**, avec une **histoire vraiment drôle** portée par 4 personnages fictifs (portraits générés par IA, fournis dans `image/`).

Succès = un jury qui ouvre le site se souvient de « la banane » et du « stagiaire sur la Lune », et ne pense jamais « template ».

## 2. Objectifs, non-objectifs, anti-objectifs

**Objectifs**
- Une identité visuelle unique : **le musée est un dossier d'archives** (direction A), avec des **touches « brutal pop »** (direction B) pour tout ce qui se joue (boutons, casino, autocollants).
- L'histoire « Le Dossier 2046 » racontée **dans la frise** : les personnages sont des figures historiques des fiches fictives 2029–2046.
- Le twist final révélé au **Salon VIP** (récompense de l'exploration).
- Les 5 défis restent fonctionnels et **mieux** servis (chaque personnage anime la page d'un défi).

**Non-objectifs**
- Pas de nouvelle fonctionnalité de jeu, pas de nouvelle API, pas de nouveau service externe.
- Pas de réécriture de la logique (jetons, bluff, cartes, roulette, Chrono, stats, MCP).

**Anti-objectifs** (échec même si « ça marche »)
- Un personnage dans une fiche **réelle** (2007–2023) : le musée deviendrait de la désinformation et Vrai ou Bluff mentirait.
- Les marqueurs « AI slop » : néon, glow, glassmorphism, dégradés violet-cyan, fond étoilé, emoji décoratifs en série.
- De l'humour dans le **texte juridique** lui-même (mentions, confidentialité, traceurs) : l'humour reste dans un encadré d'introduction, le droit reste exact.
- Un portrait présenté comme une vraie personne.
- Une régression d'accessibilité (clavier, contrastes, `prefers-reduced-motion`, lecteurs d'écran).

## 3. Approches envisagées

| Approche | Pour | Contre | Décision |
|---|---|---|---|
| **Garder le moteur, refaire tout le visible** | Défis, tests, casino vérifiés intacts ; déployable à chaque étape | Beaucoup de CSS à réécrire | **Retenue** |
| Repartir de zéro | Liberté totale | Perte des tests, de l'accessibilité, du casino vérifié ; irréaliste avant 8h | Écartée |
| Ne refaire que l'accueil | Rapide | Deux sites collés ; rate l'objectif « unique » | Écartée |

Direction visuelle choisie par l'équipe parmi 3 maquettes : **A · Dossier d'archives + touches de B · Brutal pop** (C · Tabloïd écarté, mais *Le Chronos* reste une coupure de presse du dossier).

## 4. L'histoire

### Prémisse (sujet national, inchangée)
Vous avez tapé n'importe quoi dans le prompt d'une IA obscure… et vous voilà le 4 décembre 2046. Le musée garde vos souvenirs du futur. Nouveau : **cette IA, c'est « l'AGI » d'Uoilas Eppiliph**.

### Les personnages (fictifs, portraits générés par IA)

| Id | Nom | Rôle | Rendu photo | Page qu'il anime |
|---|---|---|---|---|
| `mokhismail` | **Mokhismail Kchamri** | Stagiaire du musée depuis 2029, jamais payé, finit sur la Lune | Couleur (le seul : il n'est pas « archivé », il est en stage) | Frise et salles (guide) |
| `uoilas` | **Uoilas Eppiliph** | Conservateur en chef, créateur de « l'AGI », bloqué en 2006 (d'où le noir et blanc), obsédé de conformité | Noir et blanc pur | Pages légales (encadré d'intro) |
| `caramel` | **Caramel Kinnay** | Détective des données, encadrant de stage de Mokhismail, ne croit aucun chiffre | Sépia (photo d'archive ancienne) | Statistiques et Confiance |
| `banane` | **Agent Banane** | Corps de « l'AGI », PDG de BananIA, croupier du Casino Chronos | Noir et blanc pur | Casino, 404 |

Indice visuel du twist : **Uoilas et Agent Banane sont les deux seuls en noir et blanc pur.**

### La frise des personnages
Les fiches marquées ✚ sont **nouvelles** ; les autres sont des fiches fictives **existantes** dont le texte est enrichi. Toutes ont `real: false`.

| Année | Id | Salle | Fiche | Témoins |
|---|---|---|---|---|
| 2029 | ✚ `stage-eternel-2029` | societe | **Le stage éternel** : Mokhismail commence un stage de 6 mois. Il ne le finira jamais. | mokhismail |
| 2030 | `traducteur-2030` | numerique | Mokhismail laisse un modèle tourner tout le week-end « pour voir ». Lundi, il traduit 4 000 langues, dont le chat. | mokhismail |
| 2032 | ✚ `agi-2032` | numerique | **L'AGI** : Uoilas crée l'AGI en voulant automatiser ses formulaires RGPD. Premier acte : refuser tous les cookies de la planète. Le monde tremble. | uoilas |
| 2033 | ✚ `agent-banane-2033` | numerique | **L'Agent Banane** : l'AGI se choisit un corps. Selon ses sondages, la forme la plus rassurante. Personne n'ose la contredire. | banane, uoilas |
| 2034 | `goutte-sang-2034` | sante | Caramel refait 10 000 fois l'étude de l'AGI. Les chiffres étaient bons. Il est vexé. | caramel |
| 2039 | `fusion-2039` | climat | Agent Banane négocie la paix énergétique. Méthode : un sourire fixe de 72 heures. | banane |
| 2040 | ✚ `convention-2040` | societe | **La convention refusée** : Caramel refuse de signer la convention de stage lunaire de Mokhismail. Motifs officiels : 1) « La Lune n'a pas de numéro SIRET. » 2) « Avec la relativité, la date de fin dépasse le 30 septembre dans au moins un référentiel. » | caramel, mokhismail |
| 2041 | `base-lunaire-2041` | espace | Mokhismail part quand même, en « stage d'observation non conventionné ». Le premier habitant permanent de la Lune est un stagiaire non payé. | mokhismail |
| 2045 | `telescope-face-cachee-2045` | espace | Mokhismail construit le radiotélescope pour capter le Wi-Fi de la Terre et redéposer sa convention. Sur Terre, on aperçoit un visage flou sur la Lune : Agent Banane, devenu son tuteur entreprise, qui fait coucou. Depuis, le croissant de lune a une forme suspecte. | mokhismail, banane |
| 2046 | ✚ `enquete-2046` | societe | **L'enquête** : Caramel analyse 14 To de photos lunaires. « 97,3 % banane, intervalle de confiance à 95 %. Les 2,7 % restants restent inexpliqués. » Il signe enfin la convention, avec effet rétroactif au 30 septembre 2041 : Mokhismail doit rentrer le jour même, cinq ans plus tôt. | caramel, mokhismail |
| 2046 | `machine-a-temps-2046` (Salon VIP, secrète) | secrete | Vous tapez n'importe quoi dans l'AGI d'Uoilas. Agent Banane vous accueille. | banane |

Les autres fiches fictives (vaccin grippe 2031, réparabilité 2032, ciment 2033, implant 2036, eau 2042, récifs 2044) restent sans personnage. Les fiches **réelles ne changent pas**.

Ton du texte : le `summary` reste une phrase claire sur l'invention ; la blague va dans un nouveau champ `note` (« Note du dossier », une à trois phrases). Ainsi Vrai ou Bluff, le MCP et les cartes gardent des résumés lisibles.

### Le twist (Salon VIP, après le jackpot)
Titre : **« Dossier final : l'AGI n'a jamais existé. »**
En 2032, Uoilas n'a pas réussi à automatiser ses formulaires. Plutôt que de l'avouer, il a annoncé « l'AGI », enfilé un costume de banane, et répondu **à la main** à chaque prompt de la planète pendant 14 ans.
Les indices, listés comme pièces numérotées : 1) Banane et Uoilas sont les deux seuls en noir et blanc pur. 2) Le sourire fixe de 72 heures : un masque. 3) La banane est le seul costume conforme RGPD : aucun visage, aucune donnée biométrique. 4) Les 2,7 % inexpliqués de l'enquête de Caramel. 5) Le visage flou sur la Lune : Uoilas rendait visite à son stagiaire préféré. 6) Le prompt que vous avez tapé ce soir : c'est lui qui l'a lu.
Dernière ligne : « Le croupier du Casino Chronos bluffe depuis le début de votre visite. Vous savez maintenant qui tient les cartes. »
Le twist ne vit **que** dans le Salon VIP (et dans l'API `room=secrete` déjà réservée au jackpot) ; les fiches publiques ne contiennent que les indices.

## 5. Identité visuelle

### Principes
- **Papier, encre, tampon.** Tout est un objet d'archive : chemise cartonnée, fiche bristol, polaroïd scotché, tampon rouge, trombone, coupure de presse.
- **B pour le jeu.** Les éléments *interactifs* et *ludiques* (boutons, casino, jetons, autocollants, badges) prennent le langage brutal pop : contour noir épais, ombre portée franche décalée, jaune banane.
- **Rien de lumineux.** Pas de glow, pas de verre, pas de dégradé décoratif, pas d'étoiles.

### Jetons de design (remplacent ceux de `client/src/index.css`)
| Rôle | Valeur |
|---|---|
| Papier (fond) | `#f3ecdc`, lignes horizontales très légères |
| Papier clair (fiches) | `#fffaf0` |
| Encre (texte) | `#1d1a16` |
| Encre secondaire | `#5a5246` (contraste AA sur papier à vérifier) |
| Tampon / accent | `#b3261e` |
| Scotch | `rgba(240, 220, 150, .75)` |
| B · jaune banane | `#ffd400` |
| B · bleu | `#2b50ff` |
| B · corail | `#ff5c39` |
| Ombre B | `5px 5px 0 #1d1a16` |

Couleurs de salle (pour les cartes, les onglets et le casino), sobres et imprimables : santé `#b3261e`, climat `#2f6b3a`, espace `#2b50ff`, numérique `#6b3fa0`, société `#b8741a`, VIP `#1d1a16`.

### Typographie (auto-hébergée via `@fontsource`, aucune requête tierce)
- **Titres :** une serif expressive à italiques (ex. Fraunces) — « 40 ans de réussites. *Quelques témoins douteux.* »
- **Machine à écrire :** pour étiquettes, dates, tampons, cotes d'archive (ex. Special Elite ou Courier Prime).
- **Texte courant :** **Atkinson Hyperlegible**, conservée (lisibilité, accessibilité).
- **Touches B :** une grotesque très grasse pour boutons et autocollants (ex. Archivo Black).
- Orbitron est retirée.
Choix exact des familles : au constructeur, dans cet esprit, si le paquet `@fontsource` existe et pèse raisonnablement.

### Composants visuels réutilisables
- **Chemise / fiche bristol** (cartes de salle, fiches, panneaux).
- **Polaroïd** (portrait + légende machine à écrire + bout de scotch, légère rotation).
- **Tampon** (texte majuscule, bordure rouge, rotation, opacité ~0,85) : « CLASSÉ 2046 », « SOUVENIR DU FUTUR », « RÉEL — SOURCE VÉRIFIÉE », « REFUSÉ ».
- **Note du dossier** (encadré machine à écrire, fond jaune pâle façon post-it ou fiche).
- **Bouton B** (contour noir, ombre franche, s'enfonce au clic) — le seul style de bouton du site.
- **Autocollant B** (pastille arrondie, rotation, ombre franche) pour badges et petites infos ludiques.

## 6. Ce que devient chaque page

| Page | Avant | Après |
|---|---|---|
| **Accueil** | Héro néon + anneau holographique + compteur | **Couverture du dossier** : cote d'archive, titre serif, tampon « CLASSÉ 2046 », prémisse (avec « l'AGI d'Uoilas »), CTA bouton B, puis **« Le personnel du dossier »** : 4 polaroïds (Agent Banane légendé « ? »), puis les salles en **onglets de classeur**, puis « Comment visiter » |
| **Frise** | Défilement horizontal néon | **Fil rouge tendu** avec fiches bristol épinglées par année ; les fiches avec témoins portent leurs mini-polaroïds ; tampon RÉEL / SOUVENIR DU FUTUR |
| **Salle** | Grille de cartes en verre | Intercalaire de classeur aux couleurs de la salle + fiches |
| **Fiche** | Cadre holographique | **Pièce à conviction** : cote, tampon, illustration, résumé, « pourquoi c'est une réussite », **Note du dossier**, **Témoins** (polaroïds + rôle) |
| **Casino** | Table néon, avatar croupier SVG | Table **B** (feutre vert sobre, cartes papier, jetons jaunes) ; le croupier est **Agent Banane** (portrait N&B) ; Main du Futur et Une du *Chronos* inchangées sur le fond |
| **Salon VIP** | Salle secrète | **Dossier final** : le twist (section 4) |
| **404** | Croupier SVG | Agent Banane, « La banque a sauté ! » |
| **Stats / Confiance** | Panneaux verre | Rapport d'enquête **signé Caramel Kinnay** (encadré d'intro, polaroïd sépia) |
| **Pages légales** | Texte | Encadré d'intro **signé Uoilas Eppiliph** (« Ici, on refuse même les cookies au chocolat. ») ; texte juridique inchangé sur le fond |
| **Livre d'or, Crédits, Journal des décisions** | Verre | Papier |
| **Chrono** (mascotte) | Panneau verre néon | Fiche agrafée, papier ; comportement inchangé (défi CESI) ; ses répliques peuvent citer les personnages |
| **Roulette** | Roue néon | Roue papier/B (rouge, noir, jaune), logique inchangée |

## 7. Contenu et données

- `content/exhibits.json` : 5 nouvelles fiches (section 4) + champs optionnels sur les fiches de l'histoire :
  - `witnesses` : liste d'ids de personnages (`mokhismail`, `uoilas`, `caramel`, `banane`) ;
  - `note` : la « Note du dossier ».
  Les fiches réelles n'ont **jamais** `witnesses` ni `note`.
- Les personnages (nom, rôle, légende de polaroïd, traitement photo, texte alternatif) vivent côté client dans un module unique (ex. `client/src/story/characters.js`).
- Illustration des 5 nouvelles fiches (*décision du rédacteur*) : le portrait de leur premier témoin (`img/characters/<id>.webp`), avec `alt` et `credit` « Portrait généré par IA — personnage fictif ».
- Portraits : convertis en WebP (~600 px de large, < 80 Ko chacun) dans `client/public/img/characters/` ; les originaux de `image/` ne sont pas déployés.
- L'API `exhibits.php` renvoie déjà le JSON tel quel : les nouveaux champs passent sans changement d'API. Le MCP et le casino voient les nouvelles fiches automatiquement (cartes : les 5 nouvelles comptent dans la collection).
- **Prompts IA** (`api/lib/ai.php`, `api/lib/bluff.php`) : le croupier devient « Agent Banane, croupier du Casino Chronos et PDG de BananIA » ; Chrono connaît les 4 personnages (lore court, **sans le twist**) pour répondre en cohérence. Les contraintes existantes restent (pas d'année avant la mise, pas d'argent réel, pas de fait inventé hors des fiches).

## 8. Conformité (défi Conforme by design)
- **Transparence IA** (règlement européen sur l'IA, art. 50) : chaque portrait porte la mention « Portrait généré par IA — personnage fictif » (légende ou crédits), et la page Crédits liste les 4 portraits comme images générées par IA.
- Mentions légales : une ligne « Les personnages et portraits du dossier sont fictifs ; toute ressemblance avec des personnes existantes serait fortuite. »
- Aucune nouvelle donnée, aucun nouveau `localStorage`, aucun tiers : la page Traceurs ne change pas.

## 9. Contraintes techniques
- React 19 + Vite, API PHP 8, MySQL, déploiement `./deploy.sh team4` : inchangés.
- Aucune requête vers un tiers depuis le navigateur (polices et images servies par notre serveur).
- Tests existants verts à chaque commit (PHP, vitest, MCP) ; nouveaux tests pour les données de l'histoire (voir section 11).
- Accessibilité : contrastes AA, focus visible (style B), `prefers-reduced-motion` coupe rotations animées et transitions, textes alternatifs des portraits, tampons décoratifs `aria-hidden` quand ils dupliquent une info déjà présente en texte.
- Poids : rester dans l'ordre de grandeur actuel du build (polices en sous-ensemble latin uniquement).

## 10. Ordre de travail (site déployable à chaque étape)
1. **Histoire et contenu** : personnages, nouvelles fiches, `note`/`witnesses`, prompts IA, Salon VIP, conformité. Fonctionne même avec l'ancien design.
2. **Système visuel** : jetons, polices, composants (papier, polaroïd, tampon, note, bouton B, autocollant B) ; suppression du néon, du fond étoilé et de l'anneau holographique.
3. **Pages** dans l'ordre de visibilité pour le jury : Accueil → Fiche → Frise → Casino (+ 404, Salon VIP) → Salle → Stats/Confiance → légal, livre d'or, crédits → Chrono, roulette.
4. **Finitions** : vérification visuelle (captures 1400×900 et mobile 390 px), déploiement, **régénération du PDF CGI** (`docs/cgi/pdf/`) et mise à jour du guide (référence n° 7 : l'avatar devient Agent Banane).

## 11. Vérification
- Tests de données (nouveaux) : toute fiche avec `witnesses`/`note` a `real: false` ; tout id de `witnesses` existe parmi les 4 personnages ; les 5 nouvelles fiches existent avec les champs obligatoires ; le twist n'apparaît que dans une fiche `secret: true`.
- Tests existants : PHP, vitest (41), MCP (7) verts.
- Vrai ou Bluff : une donne ne contient toujours ni année ni id (test existant).
- Contrôle visuel : captures des pages clés après déploiement ; aucune trace de néon/étoiles.

## 12. Laissé au constructeur
- Familles de polices exactes (dans l'esprit de la section 5).
- Détail des rotations, épaisseurs, textures papier, tant que lisibilité et AA sont respectées.
- Rédaction finale des `note` et des légendes, dans le ton de la section 4 (courtes, pince-sans-rire, jamais méchantes).
- Rendu exact de la frise (fil rouge horizontal ou vertical sur mobile).
