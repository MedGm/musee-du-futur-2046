#!/usr/bin/env python3
"""Branche les peintures générées dans la galerie.

Usage (depuis la racine du dépôt) :  python3 tools/peintures.py

Lit les images de image/peintures/ (et image/), nommées par l'id de la pièce (smartphone-2007.png) ou par
l'année quand une seule pièce porte cette année (2041.png). Pour chacune :
  - recadre au centre au format des cadres (5:3), redimensionne en 1200x720, enregistre en webp
    dans client/public/img/paintings/<id>.webp ;
  - met à jour content/exhibits.json (image, alt, crédit « Peinture générée par IA »), sans changer sa mise en forme.
Seuls les .webp sont à commiter : les originaux (PNG lourds) restent dans image/, qui n'est pas suivi par git.
"""
import json
import re
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
CONTENT = ROOT / 'content' / 'exhibits.json'
OUT = ROOT / 'client' / 'public' / 'img' / 'paintings'
SOURCES = [ROOT / 'image' / 'peintures', ROOT / 'image']
W, H = 1200, 720
CREDIT = 'Peinture générée par IA (GPT Image) pour le musée'


def crop_5_3(im):
    w, h = im.size
    if w / h > W / H:
        nw = round(h * W / H)
        x = (w - nw) // 2
        return im.crop((x, 0, x + nw, h))
    nh = round(w * H / W)
    y = (h - nh) // 2
    return im.crop((0, y, w, y + nh))


def main():
    text = CONTENT.read_text()
    data = json.loads(text)
    exhibits = data['exhibits'] if isinstance(data, dict) else data
    by_id = {e['id']: e for e in exhibits}
    by_year = {}
    for e in exhibits:
        if not e.get('secret'):
            by_year.setdefault(str(e['year']), []).append(e['id'])

    OUT.mkdir(parents=True, exist_ok=True)
    done = []
    for folder in SOURCES:
        if not folder.is_dir():
            continue
        for f in sorted(folder.iterdir()):
            if f.suffix.lower() not in ('.png', '.jpg', '.jpeg', '.webp'):
                continue
            stem = f.stem.strip().lower()
            if stem in by_id:
                eid = stem
            elif stem in by_year and len(by_year[stem]) == 1:
                eid = by_year[stem][0]
            else:
                if stem in by_year:
                    print(f'  ? {f.name} : plusieurs pièces en {stem} ({", ".join(by_year[stem])}) — renommez avec l\'id')
                continue
            if eid in done:
                continue
            im = crop_5_3(Image.open(f).convert('RGB')).resize((W, H), Image.LANCZOS)
            im.save(OUT / f'{eid}.webp', 'WEBP', quality=82, method=6)
            e = by_id[eid]
            rel = f'img/paintings/{eid}.webp'
            alt = f'Peinture générée par IA : {e["title"]}'
            # remplace les trois champs dans le bloc de la pièce, en gardant une pièce par bloc de lignes
            start = text.index('{ "id": "%s"' % eid)
            end = text.index('}', text.index('"credit"', start))
            block = text[start:end]
            block = re.sub(r'"image": "[^"]*"', f'"image": {json.dumps(rel)}', block, count=1)
            block = re.sub(r'"alt": "(?:[^"\\]|\\.)*"', f'"alt": {json.dumps(alt, ensure_ascii=False)}', block, count=1)
            block = re.sub(r'"credit": "(?:[^"\\]|\\.)*"', f'"credit": {json.dumps(CREDIT, ensure_ascii=False)}', block, count=1)
            text = text[:start] + block + text[end:]
            done.append(eid)
            print(f'  ✓ {f.name} → {rel}')
    json.loads(text)  # le fichier reste du JSON valide
    CONTENT.write_text(text)
    print(f'{len(done)} peinture(s) branchée(s).')
    return 0


if __name__ == '__main__':
    sys.exit(main())
