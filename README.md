# Musée du Futur 2006–2046 — TryCatch, Nuit de l'Info 2026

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

Demandez à votre assistant de préparer une visite du musée selon votre temps et vos envies. Ouvrez le lien **Démarrer ma visite** pour suivre les fiches dans l’ordre proposé. Le client MCP démarre le serveur localement. Le serveur interroge l’API du musée hébergée à l’UBO.

Le [guide MCP](mcp/README.md) fournit la configuration du client et la commande `npm run demo` pour vérifier une visite de neuf minutes.

## Déployer sur le serveur UBO

1. Sur le serveur : créer `~/config.php` (HORS `public_html`) à partir de `api/config.example.php`, identifiants dans `~/sqlinfo.txt`.
2. Importer `sql/schema.sql` via phpMyAdmin.
3. En local : `./deploy.sh <compte-equipe>`.

## Règles d'équipe

- Aucun appel à un tiers depuis le navigateur (pas de Google Fonts, CDN, YouTube, images distantes).
- Clé d'IA (OpenAI/Groq) uniquement dans la config serveur, jamais dans le JS ni dans git.
- Toute nouvelle donnée stockée / `localStorage` / service externe → prévenir C (documents légaux).
- Une branche par piste (`a-musee`, `b-chrono-mcp`, `c-conforme-roulette`, `d-data-detective`), merge dans `main` souvent.
