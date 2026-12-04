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

## En ligne, sans rien installer (HTTPS)

Le musée publie aussi ses outils sur un point d'accès MCP **permanent, en HTTPS**, hébergé avec le site à l'UBO :

```
https://nuit-info.univ-brest.fr/~team4/api/mcp.php
```

Transport *Streamable HTTP* de la spécification MCP (versions 2025-06-18, 2025-03-26 et 2024-11-05), en mode **sans état** : chaque message JSON-RPC envoyé en POST reçoit sa réponse JSON, sans session. Mêmes sept outils, implémentés en PHP (`api/lib/mcp.php`) au-dessus des mêmes fonctions que le site. L'état d'une partie de quiz voyage dans `quiz_state`, un jeton chiffré et signé (AES-256-GCM, 1 h) à repasser à `answer_quiz`. Pas de cartes interactives sur ce point d'accès : réponses texte et `structuredContent`.

VS Code (`.vscode/mcp.json`) :

```json
{
  "servers": {
    "musee-du-futur-en-ligne": { "type": "http", "url": "https://nuit-info.univ-brest.fr/~team4/api/mcp.php" }
  }
}
```

Claude Code : `claude mcp add --transport http musee-du-futur https://nuit-info.univ-brest.fr/~team4/api/mcp.php`. Claude (web ou bureau) : *Paramètres → Connecteurs → Ajouter un connecteur personnalisé*, avec la même URL.

Test rapide en ligne de commande :

```bash
curl -s https://nuit-info.univ-brest.fr/~team4/api/mcp.php -H 'Content-Type: application/json' -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"search_exhibits","arguments":{"query":"Lune"}}}'
```

Sécurité du point d'accès : POST uniquement (GET → 405), requêtes de navigateur acceptées seulement depuis le site du musée ou `localhost` (protection contre le rebond DNS), 120 requêtes par minute et par visiteur, corps de 64 Kio maximum, contenu du musée renvoyé comme données et jamais comme instructions, et livre d'or protégé par l'aperçu obligatoire avant `confirm=true` (5 messages par 10 minutes, mêmes règles que le site). Aucun jeton n'est exigé : tous les outils sont publics, comme le site.

## Installation (2 minutes)

Utilisez Node.js 24.

```bash
git clone https://github.com/MedGm/musee-du-futur-2046.git
cd musee-du-futur-2046/mcp
npm ci
npm run build
```

## Streamable HTTP

Avec Node.js 24, après la compilation, lancez depuis `mcp/` dans un premier terminal.

```bash
npm run start:http
```

Le service écoute sur `http://127.0.0.1:3001/mcp`. Dans un second terminal, lancez `npm run demo:http` depuis le même dossier. La démo utilise le client officiel, vérifie les sept outils et les deux cartes interactives, puis ferme sa session. Le livre d’or s’arrête à l’aperçu.

Dans un client compatible Streamable HTTP, indiquez l’URL ci-dessus. Exemple pour VS Code dans `.vscode/mcp.json`.

```json
{
  "servers": {
    "musee-du-futur": {
      "type": "http",
      "url": "http://127.0.0.1:3001/mcp"
    }
  }
}
```

### Hébergement HTTPS

Le script UBO déploie le site et son API PHP. Pour rendre le MCP accessible à distance, lancez un service Node.js 24 persistant depuis `mcp/`, avec `npm ci && npm run build` à la compilation, puis `npm run start:http` au démarrage. Configurez les variables suivantes côté serveur.

| Variable | Utilisation |
|---|---|
| `MUSEE_API` | API PHP du musée. Par défaut, https://nuit-info.univ-brest.fr/~team4/api |
| `PORT` | Port interne, 3001 par défaut |
| `MCP_HOST` | 127.0.0.1 par défaut. Utilisez 0.0.0.0 sur un réseau privé de conteneurs si nécessaire |
| `MCP_PUBLIC_ORIGIN` | Origine HTTPS publique exacte, sans chemin ni barre finale, par exemple https://mcp.example.org |
| `MCP_HTTP_TOKEN` | Jeton aléatoire privé de 32 caractères minimum pour l’exposition publique. À conserver dans les secrets du service et du client |

Placez le service derrière un proxy HTTPS qui conserve l’en-tête Host public, Authorization, Mcp-Session-Id et MCP-Protocol-Version. Transmettez POST, GET et DELETE sur `/mcp`, avec les flux SSE sans mise en tampon. Réservez le port interne au proxy. Le contrôle de disponibilité `GET /healthz` renvoie `{"status":"ok"}`.

Configurez le client avec l’URL publique terminée par `/mcp` et l’en-tête `Authorization: Bearer <jeton>`. Pour tester, définissez `MCP_URL` et `MCP_HTTP_TOKEN` dans l’environnement du terminal de démonstration, puis lancez `npm run demo:http`. Ce mode repose sur un jeton partagé et exige un client qui accepte les en-têtes personnalisés.

Chaque connexion utilise une session en mémoire. Gardez une seule instance ou activez l’affinité de session. Le serveur accepte 100 sessions simultanées et des requêtes JSON de 128 Kio maximum. Il nettoie chaque minute les sessions inactives depuis 30 minutes. Une partie de quiz expire après 10 minutes d’inactivité. Après redémarrage, reconnectez le client.

## Transport stdio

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

Redémarrez Claude Desktop. L'icône d'outils doit lister les sept outils du musée.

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
- Le serveur utilise l’API publique du musée. Le jeton HTTP protège le service distant et reste distinct de la configuration IA du site.
- Seul `leave_memory` peut publier du contenu dans le musée.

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

Depuis `mcp/`, `npm test` vérifie le planificateur, les quiz et la communication avec deux clients HTTP.
