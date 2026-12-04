# Casino Chronos — Guide pour le jury CGI « All in sur l'expérience utilisateur »

**Équipe TryCatch** (UBO, Brest) — Nuit de l'Info 2026
**Site en ligne :** https://nuit-info.univ-brest.fr/~team4/ → **Casino** dans le menu (ou directement `#/casino`)
**Code :** https://github.com/MedGm/musee-du-futur-2046

## L'idée en une phrase

Notre projet est le **Musée du Futur 2006–2046** (sujet national) : une **galerie du temps en 3D** où l'on marche de 2006 à 2046, devant 30 tableaux peints dans le style de leur époque. Son conservateur est **Agent Banane**, l'intelligence artificielle générale de notre histoire (fiction) ; le jour, il commente chaque pièce, le soir, il tient le **Casino Chronos**. Au casino, on ne mise pas d'argent : **on mise sur le futur**. Les mécaniques de casino servent la mission du musée : apprendre à distinguer le réel de la fiction, récompenser l'exploration et transformer la visite en récit personnel.

## Comment l'utiliser (2 minutes)

Le casino est accessible depuis le menu **Casino** et le lien de l'accueil ; Chrono (la mascotte guide) y envoie les visiteurs.

1. **Entrez dans le musée** et ouvrez quelques tableaux : clic sur un tableau dans la galerie 3D, ou sur la **frise du temps** sous la galerie (ou le menu **Frise**). **Chaque pièce nouvelle rapporte 1 jeton** (« +1 jeton ! ») et devient une **carte** de votre collection.
2. Menu **Casino** :
   - **♠ Vrai ou Bluff ?** → « Distribuer une carte », choisissez une mise (1 à 3 jetons), puis « Je te crois » ou « Bluff ! ». L'année de l'invention reste cachée jusqu'à la mise : on juge sur la plausibilité, pas sur la date.
   - **♥ Main du Futur** → choisissez 5 cartes (ou « tirer 5 cartes au hasard »), « Abattre ma main », puis **« Écrire mon 2046 »** : l'IA rédige la Une de votre journal, téléchargeable en image.
   - **♦ Roulette du temps** → misez un jeton, la roue s'arrête sur une décennie et le croupier IA présente l'invention tirée.
3. Le solde de jetons est commun à tout le musée (pastille dorée en bas à droite).

## Les mécaniques casino retenues — et ce qu'elles apportent

| Mécanique | Détournement | Valeur pour l'utilisateur |
|---|---|---|
| **Bluff (poker)** | L'IA croupier (Agent Banane) affirme qu'une invention est réelle ou un « souvenir de 2046 », et bluffe parfois | **Esprit critique** : apprendre à repérer le vrai du faux (plausibilité, source vérifiable), au cœur d'un musée qui mélange faits et fictions |
| **Jetons** | Gagnés en visitant des fiches, jamais achetés | Récompensent l'**exploration** et l'apprentissage |
| **Cartes à collectionner + mains de poker** | Couleur = salle, rang = décennie ; *Quinte temporelle*, *Full*, *Brelan*… | Incite à explorer **toutes les salles et toutes les époques** ; la collection est le reflet de la visite |
| **Roulette + jackpot** | La roue s'arrête sur la décennie de l'invention tirée ; ★ ouvre le Salon VIP | **Découverte** de fiches qu'on n'aurait pas ouvertes |
| **Probabilités affichées** | Taux de bluff et chance de jackpot visibles | Transparence, aucune manipulation |

Aucun argent réel : rien n'est à vendre, les jetons ne s'achètent pas.

## Comment l'IA intervient (utile, pas décorative)

- **Modèle :** OpenAI (`gpt-4o-mini` par défaut, configurable ; Groq également supporté) via l'API *chat completions*, **appelée uniquement depuis notre serveur PHP** (`api/lib/llm.php`) — la clé n'est jamais envoyée au navigateur.
- **Vrai ou Bluff** (`api/bluff.php`) :
  - l'IA écrit la réplique du croupier qui défend son affirmation (vraie ou bluffée) ;
  - après la mise, l'IA **explique comment on aurait pu démasquer le bluff** et donne un indice réutilisable — c'est là que le jeu enseigne.
  - **Algorithme de bluff adaptatif** : 1 chance sur 3 de base, 1 sur 2 si le visiteur a gagné 3 fois de suite, 1 sur 4 après 3 défaites — la difficulté s'ajuste au joueur.
  - **Anti-triche** : la donne est **chiffrée (AES-256-GCM)** côté serveur ; la vérité n'est jamais lisible dans le navigateur avant la mise. Ni l'année ni l'identifiant de la fiche ne sont envoyés avant la mise, et l'IA a pour consigne de ne citer aucune date.
- **Main du Futur** (`api/future.php`) : l'IA rédige la Une du « Chronos » du 4 décembre 2046 en reliant les 5 inventions de la main en un seul récit (réponse JSON validée et nettoyée côté serveur).
- **Roulette** (`api/croupier.php`) : l'IA présente l'invention tirée en faisant le lien avec les fiches déjà vues par le visiteur.
- **Aussi depuis un assistant IA :** le serveur MCP du musée (défi « IA qu'à demander ») propose Vrai ou Bluff sur un parcours de visite (`start_quiz` / `answer_quiz`) et la Une du Chronos (`generate_newspaper`), avec les mêmes règles et le même chiffrement des donnes. En ligne : `https://nuit-info.univ-brest.fr/~team4/api/mcp.php`.
- **Robustesse :** si l'IA est indisponible (quota, réseau), chaque appel a un **repli écrit à la main** : le jeu reste jouable.
- **Algorithmes classiques :** détection des combinaisons de poker (`client/src/lib/cards.js`), arrêt de la roue sur la bonne case (`client/src/lib/roulette.js`), tous couverts par des tests.

## Références casino supplémentaires (bonus)

1. **Page 404 « La banque a sauté ! »** — essayez https://nuit-info.univ-brest.fr/~team4/#/nimporte-quoi
2. **Code Konami** ↑ ↑ ↓ ↓ ← → ← → B A, sur n'importe quelle page → **JACKPOT** +5 jetons et pluie de jetons (une fois par jour).
3. **Mode aléatoire « Tapis vert »** dans l'en-tête : la maison vous envoie sur une fiche au hasard.
4. **Sons de casino** (jetons, gain, perte, jackpot) synthétisés en Web Audio — coupés par défaut, interrupteur « 🔈 Sons » sur la page Casino.
5. **Salon VIP** : la salle secrète du musée, ouverte uniquement par le jackpot ★ de la roulette ; elle contient la chute de l'histoire (pourquoi l'IA a vraiment ouvert ce musée).
6. **Curseur en forme de jeton** sur la page Casino.
7. **Agent Banane, le croupier** : l'IA conservateur du musée, qui bluffe le soir au casino (portrait généré par IA, signalé comme tel) — aussi sur la page 404.
8. **Pile de jetons animée** qui reflète le solde.
9. **Cartes à rareté** : commune (réel), rare (souvenir du futur, reflet holographique), légendaire (Salon VIP).
10. **Une de journal « Prix : 1 jeton »** et vocabulaire de croupier partout (« Faites vos jeux », « Rien ne va plus »).

## Qualité de l'expérience et accessibilité

- **Relevé clair après chaque manche** : mise, versement, bilan net et solde ; table des gains de la Main du Futur affichée ; une même main ne peut être misée qu'une fois par visite ; aucun jeton débité si le catalogue est indisponible.
- Tout est jouable **au clavier**, roulette comprise (Échap la ferme et rend le focus) et **sur mobile** ; résultats annoncés aux lecteurs d'écran (`aria-live`) ; cartes sélectionnables comme boutons (`aria-pressed`).
- Animations coupées si `prefers-reduced-motion` ; sons coupés par défaut.
- Mêmes jetons, même design et même navigation que le reste du musée : le casino **fait partie du projet**, il n'est pas posé à côté. Les jetons naissent dans la galerie, se misent au casino, et le jackpot rouvre une salle du musée.
- Accueil pensé pour un premier visiteur : un seul bouton principal, un guide en trois gestes à l'entrée de la galerie, une visite guidée de 30 minutes, et Chrono pour répondre aux questions.

## Lancer le projet

**Le plus simple : le site en ligne**, https://nuit-info.univ-brest.fr/~team4/#/casino (IA active).

En local (détails dans le `README.md` du dépôt) : PHP 8.2+, MySQL et Node 20+.

1. Créer la base `musee` et importer `sql/schema.sql`.
2. `cp api/config.example.php api/config.local.php`, puis renseigner l'accès MySQL et, en option, une clé OpenAI ou Groq. Sans clé, les replis écrits à la main s'affichent : tout reste jouable.
3. `php -S localhost:8000 -t .` à la racine, puis `cd client && npm install && npm run dev`.
4. Ouvrir http://localhost:5173/#/casino.

## Où lire le code

| Fonction | Fichiers |
|---|---|
| Page casino | `client/src/pages/Casino.jsx`, `client/src/components/Casino/` |
| Vrai ou Bluff | `api/bluff.php`, `api/lib/bluff.php` (tests : `tests/api/test_bluff.php`) |
| Main du Futur | `client/src/lib/cards.js` (tests : `cards.test.js`), `api/future.php`, `api/lib/future.php` |
| Jetons, roulette | `client/src/lib/roulette.js` (tests : `roulette.test.js`) |
| Konami, sons | `client/src/lib/konami.js`, `client/src/lib/sound.js` |
| Appel IA | `api/lib/llm.php` |
