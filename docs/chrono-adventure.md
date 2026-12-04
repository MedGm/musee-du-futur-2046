# Chrono, la mémoire perdue de 2046

Chrono est une montre originale de TryCatch, créée en 2006 et retrouvée en 2046. Agent Banane reste le conservateur du musée. Une œuvre consultée dans chacune des cinq salles publiques restaure un souvenir de Chrono.

## Démonstration du défi CESI

1. Ouvrir Chrono en bas à gauche et lire son histoire.
2. Choisir « Guide-moi ». La caméra rejoint une œuvre et un repère doré indique sa position. Le fragment est acquis à l’ouverture de la fiche.
3. Revenir à Chrono pour voir sa transformation et sa mémoire restaurée. « Un indice » explique quelle salle explorer. « Accès direct » ouvre la fiche immédiatement.
4. Activer Clippy dans les réglages, puis « Chut, Chrono ». Le silence reste prioritaire et les questions volontaires fonctionnent.
5. Essayer « Masquer Chrono », puis « Retrouver Chrono » dans le pied de page. Échap réduit son panneau et rend le focus au bouton.
6. Explorer une œuvre dans chaque salle publique. La montre retrouve son cadran, ses aiguilles puis son halo. La carte finale indique les découvertes réelles et peut être téléchargée en PNG ou texte.

Le guidage s’arrête avec son bouton, Échap, une commande manuelle dans la galerie ou un changement de page. Sans WebGL et avec des animations réduites, l’accès est direct. Un parcours existant doit être quitté avant de lancer un autre guidage.

## Les cinq exigences

| Exigence | Fonctionnement |
|---|---|
| Originalité | Montre SVG dessinée pour le musée, récit lié aux collections et à Agent Banane |
| Contexte | Salle, découverte, inactivité, roulette, livre d’or, attente de réponse et mode Fantôme |
| Aide utile | Destination dans une salle manquante, guidage, indice et accès direct |
| Contrôle | Réduire, masquer, silence prioritaire, trois fréquences et Clippy facultatif |
| Accessibilité | Boutons natifs, focus restauré, progression textuelle, absence de son automatique et animations réduites |

Les cinq clics rapprochés sur le boîtier affichent temporairement un souvenir visuel de 2006. Le code Konami du casino ajoute des lunettes. Les réglages proposent aussi ces effets au clavier. « Quel âge as-tu ? » reçoit une réponse humoristique locale.

## Données et compatibilité

La progression est dérivée des œuvres déjà présentes dans `musee.tokens.earnedFrom`. Dépenser des jetons ne l’efface pas. Une œuvre répétée, inconnue ou secrète n’ajoute aucun fragment. Les visites libres et les anciennes collections sont reconnues.

La collection reste en mémoire tant que la sauvegarde du passeport n’est pas activée. Les réglages utilisent la clé existante `musee.chrono`, y compris les anciens réglages. Le mode Fantôme isole les changements et suspend les requêtes IA et les envois d’audience. La carte est produite localement, sans compte ni nouveau service.

Les nouvelles interactions de l’aventure utilisent les événements existants du musée et un contexte React pour le trajet. Elles ne changent aucune API publique ni table SQL.

## Vérification

Depuis `client`, exécuter `npm test`, `npm run lint` et `npm run build`.

Le scénario navigateur `tests/browser/chrono.cjs` utilise Chrome et `playwright-core`, avec Vite lancé sur le port 5175. Rendre ce paquet disponible via l’installation de l’environnement de test ou `NODE_PATH`, puis exécuter `node tests/browser/chrono.cjs` à la racine du dépôt. `CHRONO_TEST_URL` permet de choisir un autre serveur local et `CHRONO_ARTIFACTS` un dossier existant pour les captures. Par défaut, les captures vont dans le dossier temporaire du système.

Le test simule les réponses PHP à partir du contenu réel du dépôt. Il vérifie la quête mobile sans WebGL, les exports, les réglages, le clavier, le rechargement, le mode Fantôme et le guidage 3D animé avec annulation. Aucun message n’est publié sur le musée public.
