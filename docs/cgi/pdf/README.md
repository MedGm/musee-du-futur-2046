# Régénérer `docs/cgi/guide-jury.pdf`

Prérequis : Google Chrome, Node 22+, Python 3, pandoc, `client/node_modules` installé (polices).

```bash
OUT=$(mktemp -d)
node docs/cgi/pdf/shots.mjs "$OUT"          # captures du site en ligne (partie jouée en vrai, IA active)
python3 docs/cgi/pdf/build.py . "$OUT"      # guide-jury.md + captures -> $OUT/guide.html
google-chrome --headless=new --no-pdf-header-footer --virtual-time-budget=5000 \
  --print-to-pdf=docs/cgi/guide-jury.pdf "file://$OUT/guide.html"
```
