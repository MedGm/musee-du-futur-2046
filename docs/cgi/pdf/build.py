"""Construit docs/cgi/guide-jury.pdf : Markdown → HTML stylé (polices du site) → Chrome headless."""
import re
import subprocess
import sys
from pathlib import Path

REPO = Path(sys.argv[1])
S = Path(sys.argv[2])
FONTS = REPO / 'client/node_modules/@fontsource'
md = (REPO / 'docs/cgi/guide-jury.md').read_text()

# Titre, équipe et liens passent dans le bandeau de couverture.
md = re.sub(r'\A# .*?\n\n(\*\*Équipe.*?\n)+\n', '', md, flags=re.S)
body = subprocess.run(['pandoc', '-f', 'gfm', '-t', 'html5'], input=md, capture_output=True, text=True, check=True).stdout


def fig(name, caption, cls=''):
    return f'<figure class="{cls}"><img src="{S / name}.png" alt=""><figcaption>{caption}</figcaption></figure>'


SHOTS_PLAY = (
    '<div class="shots"><div class="pair even">'
    + fig('bluff-deal', '♠ Vrai ou Bluff : Agent Banane, le croupier IA, affirme ; l’année reste cachée (« 20?? ») jusqu’à la mise.')
    + fig('bluff-result', 'Après la mise : vérité, gain en jetons et indice de l’IA pour démasquer le prochain bluff.')
    + '</div>'
    + '<div class="pair">'
    + fig('hand-album', '♥ Main du Futur : chaque fiche visitée est une carte (couleur = salle, rang = décennie, rareté).')
    + fig('newspaper', 'La Une du Chronos du 4 décembre 2046, écrite en direct par l’IA à partir de la main (export PNG).')
    + '</div></div>'
)
SHOTS_REFS = '<div class="shots two">' + fig('casino-hero', 'Le Casino Chronos et son croupier, Agent Banane (portrait généré par IA, personnage fictif).') + fig('404', 'Référence n° 1 : la page 404 « La banque a sauté ! ».') + '</div>'


SHOTS_GALLERY = '<div class="shots">' + fig('galerie', 'La galerie du temps (3D) : chaque tableau ouvert rapporte un jeton à miser au casino ; le panneau prend le style de son époque.', 'gallery') + '</div>'


def after_section(html, heading_start, block):
    """Insère block juste avant le <h2> qui suit la section dont le titre commence par heading_start."""
    i = html.index(heading_start)
    j = html.find('<h2', i + 1)
    return html[:j] + block + html[j:] if j != -1 else html + block


body = after_section(body, 'Comment l’utiliser', SHOTS_PLAY) if 'Comment l’utiliser' in body else after_section(body, "Comment l'utiliser", SHOTS_PLAY)
body = after_section(body, 'Références casino', SHOTS_REFS)
body = after_section(body, 'L’idée en une phrase', SHOTS_GALLERY) if 'L’idée en une phrase' in body else after_section(body, "L'idée en une phrase", SHOTS_GALLERY)

font = lambda fam, f, w, st='normal': f"@font-face{{font-family:'{fam}';src:url('{FONTS / f}') format('woff2');font-weight:{w};font-style:{st}}}"
css = '\n'.join([
    font('Fraunces', 'fraunces/files/fraunces-latin-900-normal.woff2', 900),
    font('Fraunces', 'fraunces/files/fraunces-latin-900-italic.woff2', 900, 'italic'),
    font('Fraunces', 'fraunces/files/fraunces-latin-800-normal.woff2', 800),
    font('Elite', 'special-elite/files/special-elite-latin-400-normal.woff2', 400),
    font('Pop', 'archivo-black/files/archivo-black-latin-400-normal.woff2', 400),
    font('Atkinson', 'atkinson-hyperlegible/files/atkinson-hyperlegible-latin-400-normal.woff2', 400),
    font('Atkinson', 'atkinson-hyperlegible/files/atkinson-hyperlegible-latin-700-normal.woff2', 700),
    font('Atkinson', 'atkinson-hyperlegible/files/atkinson-hyperlegible-latin-400-italic.woff2', 400, 'italic'),
]) + """
@page { size: A4; margin: 14mm 15mm 16mm; }
@page :first { margin-top: 0; }
* { -webkit-print-color-adjust: exact; print-color-adjust: exact; box-sizing: border-box; }
body { font-family: 'Atkinson', sans-serif; font-size: 10.3pt; line-height: 1.45; color: #1d1a16; margin: 0; }
.cover { position: relative; margin: 0 -15mm 7mm; padding: 12mm 15mm 8mm; color: #f3ecdc; background: #1f4d3a; border-bottom: 2.5mm solid #1d1a16; }
.kicker { font-family: 'Elite'; font-size: 8.5pt; letter-spacing: .18em; color: #ffd400; margin: 0 0 3mm; text-transform: uppercase; }
.cover h1 { font-family: 'Fraunces'; font-weight: 900; font-size: 32pt; margin: 0; line-height: 1.05; }
.cover h1 span { color: #ffd400; font-style: italic; }
.cover .sub { font-size: 12.5pt; margin: 3mm 0 5mm; }
.cover .meta { display: flex; gap: 8mm; font-size: 9pt; border-top: 1px solid rgba(243,236,220,.35); padding-top: 3.5mm; }
.cover .meta b { display: block; font-family: 'Elite'; font-size: 7.5pt; letter-spacing: .12em; color: #ffd400; text-transform: uppercase; margin-bottom: 1mm; }
.cover a { color: #fffaf0; text-decoration: underline; }
.cover .stamp { position: absolute; right: 15mm; top: 11mm; transform: rotate(-9deg); border: 1mm solid #ffd400; color: #ffd400; font-family: 'Elite'; font-size: 10pt; letter-spacing: .15em; padding: 1.5mm 3mm; }
h2 { font-family: 'Fraunces'; font-weight: 800; font-size: 15pt; color: #1d1a16; margin: 6mm 0 2.5mm; padding-bottom: 1.5mm;
  border-bottom: 2px solid #1d1a16; break-after: avoid; }
h3 { font-size: 11pt; break-after: avoid; }
p, li { orphans: 3; widows: 3; }
ul, ol { padding-left: 5.5mm; margin: 1.5mm 0; } li { margin: .8mm 0; }
code { font-family: 'DejaVu Sans Mono', monospace; font-size: 8.4pt; background: #f3ecdc; color: #1d1a16; padding: .2mm 1.2mm; border-radius: 1mm; }
a { color: #2b50ff; }
table { width: 100%; border-collapse: collapse; margin: 2.5mm 0; font-size: 9.3pt; break-inside: avoid; }
th { background: #1d1a16; color: #fffaf0; font-family: 'Elite'; font-size: 8pt; letter-spacing: .08em; text-align: left; padding: 2mm 2.5mm; }
td { padding: 2mm 2.5mm; border-bottom: 1px solid #c9bda4; vertical-align: top; }
tr:nth-child(even) td { background: #f3ecdc; }
strong { color: #1d1a16; }
.shots { margin: 3mm 0 1mm; }
figure { margin: 0 0 4mm; break-inside: avoid; text-align: center; }
figure img { width: 100%; border: .6mm solid #1d1a16; box-shadow: 1.2mm 1.2mm 0 #1d1a16; }
figure.narrow img { width: 41%; }
figure.gallery img { width: 52%; }
figcaption { font-family: 'Elite'; font-size: 8pt; color: #5a5246; margin-top: 2mm; }
.pair { display: grid; grid-template-columns: 1.45fr 1fr; gap: 5mm; align-items: start; break-inside: avoid; }
.pair.even { grid-template-columns: 1fr 1fr; }
.shots.two img { height: 46mm; object-fit: cover; object-position: top; }
.shots.two { display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; }
ol li::marker { font-family: 'Elite'; color: #b3261e; font-weight: 700; }
"""

html = f"""<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Casino Chronos — Guide pour le jury CGI</title><style>{css}</style></head><body>
<header class="cover">
  <p class="kicker">Nuit de l'Info 2026 · Défi CGI « All in sur l'expérience utilisateur »</p>
  <h1>Casino <span>Chronos</span></h1>
  <p class="sub">Guide pour le jury : on ne mise pas d'argent, on mise sur le futur. Croupier : Agent Banane.</p>
  <p class="stamp">GALERIE 2006–2046</p>
  <div class="meta">
    <div><b>Équipe</b>TryCatch, UBO Brest</div>
    <div><b>Site en ligne</b><a href="https://nuit-info.univ-brest.fr/~team4/#/casino">nuit-info.univ-brest.fr/~team4/#/casino</a></div>
    <div><b>Code</b><a href="https://github.com/MedGm/musee-du-futur-2046">github.com/MedGm/musee-du-futur-2046</a></div>
  </div>
</header>
{body}
</body></html>"""
(S / 'guide.html').write_text(html)
print('html ok')
