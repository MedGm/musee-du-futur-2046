#!/usr/bin/env bash
# Déploie sur le serveur UBO : ./deploy.sh <compte-equipe>   (ex: ./deploy.sh team12)
# Copie client/dist + api/ + content/ dans ~/public_html. Ne copie JAMAIS de config.
set -euo pipefail
USER_UBO="${1:?usage: ./deploy.sh <compte-equipe>}"
HOST="nuit-info-int.univ-brest.fr"
cd "$(dirname "$0")"

(cd client && npm run build)

rsync -av --delete \
  --exclude 'config.local.php' --exclude 'config.php' \
  client/dist/ api content \
  "$USER_UBO@$HOST:~/public_html/"

echo "OK -> https://nuit-info.univ-brest.fr/~$USER_UBO/"
