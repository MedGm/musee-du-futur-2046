# Musée du Futur 2006–2046 — TryCatch, Nuit de l'Info 2026

**Site en ligne : https://nuit-info.univ-brest.fr/~team4/** — équipe TryCatch (UBO, Brest), sujet national « Musée des réussites de l'Humanité 2006–2046 ».

## Où trouver chaque défi

| Défi | Dans le site | Documents |
|---|---|---|
| **All in sur l'expérience utilisateur** (CGI) | [Casino Chronos](https://nuit-info.univ-brest.fr/~team4/#/casino) : Vrai ou Bluff (croupier IA), Main du Futur (Une de journal écrite par l'IA), roulette, 10 références casino | [Guide du jury (PDF)](docs/cgi/guide-jury.pdf) · [source](docs/cgi/guide-jury.md) |
| **IA qu'à demander** (Cyberg) | Serveur MCP qui interroge le musée en ligne | [`mcp/README.md`](mcp/README.md) |
| **Data Detective** (BGH) | [Statistiques publiques](https://nuit-info.univ-brest.fr/~team4/#/stats) et [Confiance](https://nuit-info.univ-brest.fr/~team4/#/confiance) | `api/stats.php`, `client/src/lib/trust.js` |
| **Faire revenir une mascotte d'antan** (CESI) | Chrono, le guide en bas à gauche (mode Clippy dans ses réglages) | `client/src/components/Chrono/`, `client/src/lib/chronoSituations.js` |
| **Conforme by design** (IUT Bayonne) | [Mentions](https://nuit-info.univ-brest.fr/~team4/#/legal/mentions), [Confidentialité](https://nuit-info.univ-brest.fr/~team4/#/legal/confidentialite), [Traceurs](https://nuit-info.univ-brest.fr/~team4/#/legal/traceurs) — aucun cookie | [`docs/conforme/rendu.md`](docs/conforme/rendu.md) |

**Architecture :** front React 19 + Vite (`client/`), API PHP 8 sans framework (`api/`, une page par route, logique dans `api/lib/`), MySQL, IA OpenAI ou Groq appelée **uniquement côté serveur** (`api/lib/llm.php`) avec repli écrit à la main si elle ne répond pas.

Design : `docs/superpowers/specs/2026-12-03-musee-2046-design.md` — Plan : `docs/superpowers/plans/2026-12-03-musee-2046.md`
(contrats partagés : section « Shared Contracts » du plan).

## Lancer en local

```bash
# 1. Base MySQL (une seule fois)
#    root sans mot de passe :   sudo mysql -e "..."
#    root avec mot de passe :   mysql -u root -p -e "..."
#    sinon (Ubuntu) :           sudo mysql --defaults-file=/etc/mysql/debian.cnf -e "..."
sudo mysql --defaults-file=/etc/mysql/debian.cnf -e "CREATE DATABASE IF NOT EXISTS musee CHARACTER SET utf8mb4; CREATE USER IF NOT EXISTS 'musee'@'localhost' IDENTIFIED BY 'Musee#2046-Nuit'; GRANT ALL ON musee.* TO 'musee'@'localhost';"
mysql -u musee -p'Musee#2046-Nuit' musee < sql/schema.sql

# 2. Config locale (jamais commitée)
cp api/config.example.php api/config.local.php   # puis DB_PASS='Musee#2046-Nuit' et votre AI_API_KEY (OpenAI ou Groq)

# 3. API PHP (terminal 1, à la racine du repo)
php -S localhost:8000 -t .

# 4. Front (terminal 2)
cd client && npm install && npm run dev            # http://localhost:5173
```

## Tests

```bash
php tests/api/run.php          # logique PHP (ajouter vos tests dans tests/api/test_<nom>.php)
cd client && npm test          # vitest (fichiers *.test.js à côté du code)
```

## Défi Cyberg — Une visite personnalisée par IA

Demandez à votre assistant de préparer une visite du musée selon votre temps et vos envies. Ouvrez le lien **Démarrer ma visite** pour suivre les fiches dans l’ordre proposé, jouez à **Vrai ou Bluff ?** sur votre parcours et créez une Une fictive du **Chronos**. Le client peut démarrer le serveur en stdio, rejoindre le service Streamable HTTP local sur `/mcp`, ou se connecter sans rien installer au point d’accès en ligne, en HTTPS : `https://nuit-info.univ-brest.fr/~team4/api/mcp.php`. Le serveur interroge l’API du musée hébergée à l’UBO.

Le [guide MCP](mcp/README.md) fournit la configuration du client et les commandes `npm run demo` (stdio) et `npm run demo:http` (HTTP) pour vérifier une visite de neuf minutes.

## Déployer sur le serveur UBO

1. Sur le serveur : créer `~/config.php` (HORS `public_html`) à partir de `api/config.example.php`, identifiants dans `~/sqlinfo.txt`.
2. Importer `sql/schema.sql` via phpMyAdmin.
3. En local : `./deploy.sh <compte-equipe>`.

## Règles d'équipe

- Aucun appel à un tiers depuis le navigateur (pas de Google Fonts, CDN, YouTube, images distantes).
- Clé d'IA (OpenAI/Groq) uniquement dans la config serveur, jamais dans le JS ni dans git.
- Toute nouvelle donnée stockée / `localStorage` / service externe → prévenir C (documents légaux).
- Une branche par piste (`a-musee`, `b-chrono-mcp`, `c-conforme-roulette`, `d-data-detective`), merge dans `main` souvent.

## Chrono, la mémoire perdue de 2046

La mascotte retrouve cinq souvenirs en explorant les collections. Guidage dans la galerie, expressions, silence prioritaire et carte souvenir locale sont décrits dans le [guide du défi CESI](docs/chrono-adventure.md).
