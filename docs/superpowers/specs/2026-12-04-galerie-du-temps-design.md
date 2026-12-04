# Galerie du temps — design

Date : 4 décembre 2026 · Équipe TryCatch · Rendu figé à 08h01.

## Intention

Le musée 3D actuel change de tableaux et de style à chaque année du curseur. Résultat : curseur instable, plateforme trop dense pour un premier visiteur. On inverse le principe : **le musée est fixe, chaque tableau porte son année** (son événement et le style de son époque). Voyager dans le temps = aller jusqu'au tableau.

## Objectifs

- Un premier visiteur comprend en 10 secondes quoi faire (entrer, marcher, cliquer un tableau, utiliser la frise).
- Plus aucun tremblement ni retour en arrière d'année.
- L'effet « époque » (2006 rouillé → 2046 verre et or) reste visible, mais localisé : cadre, cartel et image du tableau, panneau d'infos ouvert, cartes de la frise.
- Aucun défi abîmé (voir Contraintes).

## Non-objectifs

- Pas de nouvelle histoire : on attend la décision de l'équipe. Les fiches restent celles de `content/exhibits.json`.
- Pas de nouveau modèle 3D téléchargé : on réutilise les fichiers Poly Haven déjà hébergés.

## Anti-objectifs (échec même si « ça marche »)

- Une nouvelle donnée stockée dans le navigateur, ou un traceur.
- Un lien `#/fiche/…` cassé : vérification du jury Conforme, assistant MCP, visite guidée.
- Une baisse de fluidité sur carte graphique intégrée (environ 30 images/s aujourd'hui).
- Un contraste qui passe sous le niveau AA.

## Décisions (prises avec Mohamed)

- **Forme : galerie du temps.** Un long couloir où l'on avance de 2006 vers 2046. Tableaux des deux côtés, dans l'ordre chronologique, repères de décennie au sol.
- **Site fixe :** l'en-tête et les pages gardent le style « dossier 2026 ». Le curseur de l'en-tête disparaît.

## Conception (choix de Claude, à corriger si besoin)

1. **Galerie 3D** (remplace la rotonde).
   - Couloir de marbre d'environ 6 m de large.
   - Un tableau tous les 2,4 m sur chaque mur, en alternance gauche/droite par ordre d'année : les 30 pièces publiques. Le Salon VIP reste hors de la galerie.
   - Colonnes contre les murs (instanciées, comme aujourd'hui). Verrière ouverte sur le ciel HDRI. 3 lustres. Le buste au fond, dans la salle 2046.
   - La marche est bornée au rectangle du couloir. Le clic sur un tableau garde le comportement actuel : la caméra se cale face à lui et les infos s'ouvrent sur le côté.
2. **Tableau d'époque.** `eraOf(année)` règle :
   - la couleur et le métal du cadre : bronze terni (2006), doré classique (2016), or (2026), argent satiné (2036), or brillant (2046) ;
   - le cartel : police, couleurs et matière de l'époque ;
   - l'image : légère teinte sépia pour les années 2006 à 2015.
3. **Frise de voyage** (remplace la rangée de boutons sous la scène).
   - Une ligne 2006–2046 avec les décennies et un bouton par pièce.
   - Un clic fait glisser la caméra jusqu'au tableau et l'ouvre.
   - Un repère « Vous êtes en 20xx » suit la marche.
   - Tout se fait au clavier, et la liste reste lisible sans 3D.
4. **Thème local.** `eraScope(année)` renvoie les variables CSS et l'attribut `data-era`. Ils s'appliquent au panneau d'infos, à chaque carte de la frise et au labo confidentialité. Les règles CSS `[data-era='…'] .x` existantes fonctionnent telles quelles sur un élément.
5. **Accueil d'un premier visiteur.**
   - En entrant, une carte en 3 étapes (marcher, cliquer un tableau, frise du temps), avec un bouton « C'est parti ».
   - Rien n'est mémorisé : elle revient à chaque chargement, une seule fois.
   - L'accueil 2D est allégé : un seul bouton principal « Entrer dans le musée » ; visite guidée en second.
6. **Nettoyage.**
   - Suppression de `TimeMachine`, de `applyEra` au démarrage, de l'événement `musee:era` et de la clé `musee.era`.
   - Une ligne au démarrage efface l'ancienne clé `musee.era` chez les visiteurs déjà venus.

## Contraintes, défi par défi

- **Conforme :**
  - retrait de `musee.era` dans la page Traceurs, dans `KEYS` et dans le PDF ;
  - aucune nouvelle clé ;
  - aucune ressource tierce.
- **Mascotte :** Chrono continue de recevoir `musee:visit` à l'ouverture d'un tableau.
- **Data Detective et visite témoin :** `#/fiche/base-lunaire-2041` ouvre toujours le tableau, et la visite est comptée.
- **MCP et visite guidée :** `?parcours=` continue de fonctionner avec les boutons étape précédente / suivante.
- **CGI :** casino inchangé. Le guide PDF sera refait après l'histoire.
- **Accessibilité :**
  - « Passer la 3D » reste possible ;
  - la frise se parcourt au clavier ;
  - mouvements réduits : déplacement sans glissement ;
  - repli 2D si WebGL est absent.

## Laissé au constructeur

Dimensions exactes, intensité des lumières, emplacement des lustres, forme visuelle de la frise : à condition de rester fluide et lisible.
