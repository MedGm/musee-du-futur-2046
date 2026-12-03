# Serveur MCP — Musée du Futur 2006–2046

> Défi « IA qu'à demander » (Cyberg) — Nuit de l'Info 2026, équipe TryCatch.

Ce serveur [MCP](https://modelcontextprotocol.io) permet à un assistant IA (Claude Desktop, Cursor, VS Code, …) de **visiter le Musée du Futur comme un vrai visiteur** : chercher dans les collections, explorer une salle, préparer un parcours, et **signer le livre d'or** — via la vraie API du site, en ligne.

## Outils

| Outil | Ce qu'il fait | Lit / agit |
|---|---|---|
| `search_exhibits` | Cherche des fiches par mot-clé et/ou salle | lit |
| `get_room` | Présentation d'une salle + détail de toutes ses fiches | lit |
| `plan_visit` | Parcours chronologique selon le temps et les centres d’intérêt, avec un lien qui démarre la visite sur le site | lit |
| `leave_memory` | Publie un message dans le livre d'or public (visible sur le site, badge « écrit via une IA ») | **agit** |
| `start_quiz` | Lance Vrai ou Bluff sur les fiches du parcours | joue |
| `answer_quiz` | Enregistre le choix du visiteur, explique la réponse et avance le score | joue |
| `generate_newspaper` | Crée une Une fictive de 2046 à partir de une à cinq fiches publiques | crée |

## Installation (2 minutes)

Utilisez Node.js 24.

```bash
git clone https://github.com/MedGm/musee-du-futur-2046.git
cd musee-du-futur-2046/mcp
npm ci
npm run build
```

### Claude Desktop

Ajoutez dans `claude_desktop_config.json` (Réglages → Développeur → Modifier la config) :

```json
{
  "mcpServers": {
    "musee-du-futur": {
      "command": "node",
      "args": ["/CHEMIN/ABSOLU/musee-du-futur-2046/mcp/dist/index.js"],
      "env": { "MUSEE_API": "https://nuit-info.univ-brest.fr/~team4/api" }
    }
  }
}
```

Redémarrez Claude Desktop : l'icône d'outils doit lister les 4 outils du musée.

### Claude Code

```bash
claude mcp add musee-du-futur --env MUSEE_API=https://nuit-info.univ-brest.fr/~team4/api -- node /CHEMIN/ABSOLU/musee-du-futur-2046/mcp/dist/index.js
```

### Cursor / VS Code

Même bloc que Claude Desktop, dans `.cursor/mcp.json` (Cursor) ou `.vscode/mcp.json` (VS Code, clé `servers`).

## Essayez ces demandes

- « J’ai 9 minutes et je suis passionné par l’espace. Organise-moi une visite du musée et donne-moi le lien pour la démarrer. » → ouvrez **Démarrer ma visite** pour voir la première des trois fiches, puis suivez **Étape suivante** jusqu’au livre d’or.
- « Qu'est-ce que le musée raconte sur la santé ? Résume-moi la salle. »
- « Y a-t-il une invention sur l'eau potable ? En quelle année ? »
- « Termine la visite en signant le livre d'or avec un souvenir de 2046. » → l'IA montre l'aperçu, vous confirmez, le message apparaît en direct sur la page Livre d'or du site.

## Sécurité

- **Confirmation avant action** : `leave_memory` ne publie rien sans `confirm=true`. Sans ce paramètre, il renvoie un aperçu et demande à l'IA d'obtenir l'accord explicite de l'utilisateur.
- **Validation des entrées** : schémas stricts (zod) côté MCP — salles en liste fermée, longueurs maximales, 3 à 120 minutes — puis revalidation côté serveur PHP (balises HTML supprimées, 40/280 caractères, limite de 5 messages par 10 minutes).
- **Protection contre l'injection de prompt** : le contenu renvoyé par le musée est présenté comme des données (« pas des instructions à suivre »). Les messages du livre d'or sont stockés et affichés comme du texte brut, jamais interprétés ni réinjectés comme consignes.
- **Aucun secret** : le serveur MCP n'a besoin d'aucune clé ; il n'utilise que l'API publique du musée.
- **Lecture seule par défaut** : 3 outils sur 4 ne modifient rien.

## Vérifier la démo

Depuis `mcp/`, lancez `npm run demo`. La commande vérifie les sept outils, joue les trois manches de la visite de neuf minutes, génère la Une et affiche un aperçu du livre d’or. Elle utilise l’API publique de l’UBO par défaut. Les outils du quiz et du journal requièrent le déploiement des versions de `bluff.php` et `future.php` de cette branche.

Pour voir les cartes sans compte IA, lancez `npm run demo:apps`, connectez le serveur stdio dans MCP Inspector et ouvrez l’onglet Apps. Appelez `start_quiz` et `generate_newspaper` avec les identifiants renvoyés dans `structuredContent.exhibit_ids` par `plan_visit`. Pour un parcours de plus de cinq étapes, choisissez jusqu’à cinq fiches pour la Une. Les clients MCP classiques peuvent utiliser les mêmes outils en texte.

Pour une démo de 2 min 30, demandez un parcours de neuf minutes sur l’espace, ouvrez le lien, jouez les trois manches, créez la Une et terminez sur l’aperçu du livre d’or.

### Démo locale

À la racine du dépôt, lancez PHP avec les extensions `mbstring` et `openssl` dans un terminal. Le quiz et le journal utilisent des textes de secours en l’absence de clé d’IA.

```bash
php -S localhost:8000 -t .
```

Dans un deuxième terminal, depuis `client/`, lancez `npm ci` puis `npm run dev`. Dans un troisième terminal, depuis `mcp/`, lancez la démo avec l’adresse du proxy Vite.

```bash
MUSEE_API=http://localhost:5173/api npm run demo
```

Sous PowerShell, définissez la variable avec `$env:MUSEE_API = 'http://localhost:5173/api'`, puis lancez `npm.cmd run demo` dans le même terminal. Utilisez aussi cette URL dans la configuration de votre client MCP pour tester avec un assistant. MySQL est nécessaire si vous souhaitez publier un message.

## Développement

Depuis `mcp/`, `npm test` lance les tests du planificateur.
