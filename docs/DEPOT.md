# Dépôt des rendus — équipe TryCatch (Nuit de l'Info 2026)

Date limite : **vendredi 4 décembre 2026, 08h01**. Déposer sur nuitdelinfo.com (espace équipe), le **sujet national en premier**.

Liens communs :

- Site : https://nuit-info.univ-brest.fr/~team4/
- Code : https://github.com/MedGm/musee-du-futur-2046

## 1. Sujet national — « Musée des réussites de l'Humanité 2006–2046 »

**Titre :** Musée du Futur 2006–2046 — la galerie du temps

**Description (à coller) :**

> Une galerie du temps en 3D : on entre en 2006 et on remonte un couloir de marbre jusqu'en 2046, devant 30 tableaux peints dans le style de leur époque — 14 réussites réelles sourcées et 16 « souvenirs du futur » signalés comme fictions. Visites guidées (30 min pour tous, ou sur mesure via un assistant IA), cinq salles thématiques permanentes, une exposition éphémère différente chaque jour, un Salon VIP secret, une frise du temps, un livre d'or et Chrono, la mascotte guide. Son conservateur est Agent Banane, l'intelligence artificielle de notre histoire, qui commente chaque pièce le jour et tient le Casino Chronos le soir. Accessible au clavier et aux lecteurs d'écran, sans cookie ni traceur.

## 2. CGI — « All in sur l'expérience utilisateur »

- **Rendu :** e-mail à defiCGI.nuitdelinfo@gmail.com avec le guide PDF (brouillon prêt dans Gmail ; supprimer l'ancien brouillon).
- **Fichier :** [`docs/cgi/guide-jury.pdf`](cgi/guide-jury.pdf) (4 pages).
- **Lien direct :** https://nuit-info.univ-brest.fr/~team4/#/casino

> Au Casino Chronos, on ne mise pas d'argent : on mise sur le futur. Vrai ou Bluff (le croupier IA affirme, bluffe parfois, puis explique comment le démasquer), Main du Futur (les pièces visitées deviennent des cartes ; une main devient la Une d'un journal de 2046 écrite par l'IA), roulette du temps dont le jackpot ouvre le Salon VIP. Les jetons se gagnent en visitant la galerie. 10 références casino supplémentaires.

## 3. Conforme by design (IUT Bayonne)

- **Fichier à déposer :** [`docs/conforme/conformite-TryCatch.pdf`](conforme/conformite-TryCatch.pdf) (2 pages, max 4).
- **Vérification jury :** https://nuit-info.univ-brest.fr/~team4/#/stats → « Vérifier la mesure d'audience ».

> Aucun cookie ni ressource tierce ; mesure d'audience maison vérifiable en direct par le jury (statistiques publiques, visite témoin) ; registre des traitements, sous-traitant IA et transferts documentés ; page « Mes données » (journal, reçu, effacement, mode Fantôme) ; purge automatique des données expirées.

## 4. Data Detective (BGH)

- **Lien :** https://nuit-info.univ-brest.fr/~team4/#/stats → « Peut-on s'y fier ? » · journal : https://nuit-info.univ-brest.fr/~team4/#/confiance
- **Document :** [`docs/defis/data-detective.md`](defis/data-detective.md)

> Résultat contrôlé : le Top 5 des pièces les plus visitées. Le bouton « Peut-on s'y fier ? » ouvre une boîte de dialogue accessible : la règle de calcul, les données sources (tableau et JSON brut, sans identifiant de visiteur), trois incohérences à rejouer (doublon, donnée manquante, valeur incohérente) avec la détection sur les vraies données, la comparaison du classement initial et corrigé expliquée en clair (« passe de 5e à 2e »), puis la décision : accepter la correction ou la laisser à vérifier, avec un motif obligatoire choisi dans une liste. Chaque décision est validée par le serveur et tracée dans un journal public.

## 5. Faire revenir une mascotte d'antan (CESI)

- **Lien :** n'importe quelle page du site, Chrono en bas à gauche.

> Chrono, montre de 2006 retrouvée en 2046, a perdu cinq souvenirs, un par salle : « Guide-moi » emmène le visiteur jusqu'à une œuvre d'une salle qu'il n'a pas encore vue, avec indice ou accès direct, et la montre se transforme à chaque souvenir retrouvé (carte souvenir finale à télécharger). Il réagit à la visite (salle, tableau ouvert, roulette, livre d'or), répond aux questions grâce à l'IA, répond lui-même aux questions de confidentialité, et se règle : réduire, masquer, silence prioritaire, fréquence, « mode Clippy » volontairement insistant pour comparer. Accessible au clavier, sans son automatique, animations réduites respectées, aucune donnée stockée en plus.

## 6. IA qu'à demander (Cyberg)

- **Lien :** [`mcp/README.md`](../mcp/README.md) · en ligne : `https://nuit-info.univ-brest.fr/~team4/api/mcp.php`

> Serveur MCP du musée, 7 outils : chercher dans les collections, explorer une salle, planifier une visite (lien « Démarrer ma visite »), jouer à Vrai ou Bluff sur le parcours, écrire la Une du Chronos, et signer le livre d'or public (aperçu puis confirmation explicite). Trois accès : stdio, HTTP local, et un point d'accès permanent en HTTPS sans installation (Streamable HTTP, sans état). README avec configuration de Claude, VS Code et Cursor, sécurité et démo.

## Équipe

EL GORRIM Mohamed (chef d'équipe), ELAMRI Abderrafea, KCHIBAL Ismail, LYAMANI Ismail — Université de Bretagne Occidentale, Brest.
