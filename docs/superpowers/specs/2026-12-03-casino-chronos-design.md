# Casino Chronos — Design (défi CGI « All in sur l'expérience utilisateur »)

## Intention

Gagner le défi CGI (500 / 200 / 100 €). Grille : pertinence, intégration, mécanique casino détournée, **IA utile (pas décorative)**, qualité d'expérience, qualité technique, +1 par référence casino supplémentaire, +1 démo en ligne.
Idée directrice : au Casino Chronos, **on ne mise pas d'argent, on mise sur le futur**. Le casino sert la mission du musée : apprendre à distinguer le réel de la fiction (esprit critique) et se construire sa propre vision de 2046.

## Choisi par l'équipe

Idées 1 (Vrai ou Bluff), 2 (Main du Futur) et 4 (pack de références casino). Écartés pour l'instant : roulette conseillère, souvenirs brouillés, interview d'inventeur, carte postale, saut temporel.

## Approche

Une seule voie sensée vu l'existant : nouvelle page `#/casino` dans l'appli React, mêmes jetons (`musee.tokens`), IA appelée côté serveur PHP via `llm_chat()` (OpenAI configuré), repli scripté si l'IA est indisponible. Alternatives écartées : jeu séparé (contraire au critère « intégration »), IA côté navigateur (clé exposée, contraire à Conforme by design).

## Fonctionnalités

### Page « Casino Chronos » (`#/casino`, lien dans la navigation)
Tapis vert néon, 3 tables : **Vrai ou Bluff**, **Main du Futur**, **Roulette du temps** (la roulette flottante existante reste disponible partout). Solde de jetons affiché. Explication courte de la valeur pour le visiteur en haut de page.

### 1. Vrai ou Bluff ? — l'IA bluffe contre le visiteur
- Le croupier IA présente une carte-invention (titre, année) et **affirme** « c'est arrivé » ou « c'est un souvenir de 2046 ».
- Il **bluffe** (affirme le contraire de la vérité) avec une probabilité qui **s'adapte** : 1/3 de base, 1/2 si le visiteur a gagné ses 3 dernières mains, 1/4 s'il a perdu ses 3 dernières.
- Le visiteur mise 1 à 3 jetons : « Je te crois » ou « Bluff ! ». Gain = mise × 2.
- Après la mise : révélation + **explication IA « comment repérer le vrai du faux »** (indices : date, plausibilité, source), lien vers la fiche.
- Anti-triche : le serveur renvoie la donne dans un jeton signé HMAC (fiche + bluff + expiration 10 min) ; la vérité n'est révélée qu'à la résolution. Secret HMAC : `APP_SECRET` dans la config serveur (repli : dérivé de la config existante).
- IA : génère la réplique du croupier (convaincante, taquine, sans mentir sur autre chose que le statut) et l'explication. Repli scripté sans IA.
- API : `POST api/bluff.php` `{action:'deal', streak}` → `{deal, exhibit:{id,title,year,room}, claim:'real'|'future', line, source}` ; `{action:'resolve', deal, guess:'believe'|'bluff'}` → `{bluffed, truth, win, explanation, source}`.

### 2. Main du Futur — cartes à collectionner + poker + l'IA écrit ton 2046
- **Collection** : chaque fiche visitée = une carte (couleur = salle, rang = décennie 2000/10/20/30/40, rareté : réel = commune, souvenir du futur = rare, salle VIP = légendaire). Album visible sur la page.
- **Main** : le visiteur choisit 5 cartes de sa collection (ou tire 5 au hasard). Il faut ≥ 5 cartes ; sinon message « visitez N fiches de plus ».
- **Combinaisons** (logique pure, testée) : Quinte temporelle (5 décennies distinctes consécutives), Carré (4 même salle), Full (3 + 2 même salle), Couleur (5 même salle), Brelan, Double paire, Paire, Carte haute. Gain en jetons selon la combinaison.
- **L'IA écrit ton 2046** : `POST api/future.php {exhibit_ids, combo}` → `{headline, subhead, body, quote}` ; affiché en **Une de journal « Le Chronos — 4 décembre 2046 »** construite à partir des 5 inventions de la main. Bouton **Télécharger** (image PNG générée côté navigateur, sans service tiers) + Imprimer.
- Valeur : récompense l'exploration (plus on visite, plus la main est forte) et transforme la visite en récit personnel.

### 4. Références casino supplémentaires (bonus, listées pour le jury)
1. Page 404 « La banque a sauté » (thème casino).
2. Code Konami (↑↑↓↓←→←→BA) → jackpot (+5 jetons, une fois par jour, pluie de jetons).
3. Mode « Tapis vert » (bouton dans l'en-tête) : visite aléatoire d'une fiche.
4. Sons de jetons (Web Audio synthétisé, **coupés par défaut**, interrupteur sur la page casino).
5. La salle secrète devient le « Salon VIP ».
6. Curseur en forme de jeton sur la page casino.
7. Avatar du croupier (personnage SVG maison).
8. Jetons dorés empilés animés dans le solde.

## Contraintes

- Aucun argent réel, mentionné sur la page.
- Accessibilité : tout au clavier, résultats en `aria-live`, animations coupées si `prefers-reduced-motion`, sons désactivés par défaut.
- Conforme by design : aucune donnée de jeu stockée côté serveur ; nouvelles clés `localStorage` (`musee.sound`, `musee.konami`, `musee.bluff`) **à ajouter à la page Traceurs** ; textes envoyés à l'IA = titres/années de fiches uniquement (aucune donnée perso).
- Rate-limit IA existant réutilisé.

## Livrable jury CGI

`docs/cgi/guide-jury.md` : où est la fonctionnalité et comment l'utiliser, mécaniques retenues et valeur, rôle de l'IA (OpenAI via serveur, modèle configuré, + algorithmes : bluff adaptatif, détection des combinaisons), liste numérotée des références casino, lien du site + lien Git. À envoyer à defiCGI.nuitdelinfo@gmail.com.

## Laissé au builder

Visuel exact des cartes et du journal, textes de repli, barème précis des gains, sons exacts.
