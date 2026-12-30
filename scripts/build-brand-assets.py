#!/usr/bin/env python3
"""
Génère TOUS les visuels de Medcare à partir des fichiers du dossier branding/ :

  branding/logo-transparent.png    logo complet (cœur + « Medcare »), fond transparent, haute définition
  branding/icone-app.png           emblème seul (cœur), fond transparent, 1024 px

Usage :  python3 scripts/build-brand-assets.py            (dépendance : pip install pillow numpy)

Produit :
  assets/logo-full.png / logo-mark.png / brand.json     logos affichés dans l'application (+ proportions)
  assets/icon.png, adaptive-icon.png, splash.png        icône Android/iOS et fond du splash natif
  public/icon-192.png, icon-512.png, apple-touch-icon.png   icônes de la version web installable

L'animation d'ouverture (Lottie) se prépare avec un autre script : python3 scripts/build-splash.py
"""
import json, os
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
B = lambda *p: os.path.join(ROOT, 'branding', *p)
A = lambda *p: os.path.join(ROOT, 'assets', *p)
os.makedirs(os.path.join(ROOT, 'public'), exist_ok=True)

WHITE = (255, 255, 255, 255)
SPLASH_WIDTH = 1200      # largeur des images d'animation
THR = 40                 # seuil d'opacité pour mesurer le contenu


def bbox_alpha(im, thr=THR):
    return im.getchannel('A').point(lambda v: 255 if v > thr else 0).getbbox()


def flatten(im, bg=WHITE):
    base = Image.new('RGBA', im.size, bg)
    base.alpha_composite(im)
    return base


# ------------------------------------------------------------------ 2. Logos de l'application
full = Image.open(B('logo-transparent.png')).convert('RGBA')
full = full.crop(bbox_alpha(full, 20))
full = full.resize((1400, round(full.height * 1400 / full.width)), Image.LANCZOS)
full.save(A('logo-full.png'), optimize=True)

mark = Image.open(B('icone-app.png')).convert('RGBA')
mark = mark.crop(bbox_alpha(mark, 20))
mark = mark.resize((900, round(mark.height * 900 / mark.width)), Image.LANCZOS)
mark.save(A('logo-mark.png'), optimize=True)
json.dump({'full': full.width / full.height, 'mark': mark.width / mark.height}, open(A('brand.json'), 'w'))

# ------------------------------------------------------------------ 3. Icônes
def on_canvas(img, canvas, frac, bg):
    c = Image.new('RGBA', (canvas, canvas), bg)
    r = frac * canvas / max(img.width, img.height)
    t = img.resize((round(img.width * r), round(img.height * r)), Image.LANCZOS)
    c.alpha_composite(t, ((canvas - t.width) // 2, (canvas - t.height) // 2))
    return c

icon = on_canvas(mark, 1024, 0.76, WHITE).convert('RGB')           # iOS / général : sans transparence
icon.save(A('icon.png'))
on_canvas(mark, 1024, 0.58, (0, 0, 0, 0)).save(A('adaptive-icon.png'))   # Android : reste dans la zone sûre, fond blanc ajouté par app.json
Image.new('RGB', (1284, 2778), (255, 255, 255)).save(A('splash.png'))   # splash natif : blanc, l'animation prend le relais
for name, s in (('icon-192.png', 192), ('icon-512.png', 512), ('apple-touch-icon.png', 180)):
    icon.resize((s, s), Image.LANCZOS).save(os.path.join(ROOT, 'public', name), optimize=True)

print('OK : logos et icônes régénérés (logo-full, logo-mark, icon, adaptive-icon, splash natif, icônes web).')
