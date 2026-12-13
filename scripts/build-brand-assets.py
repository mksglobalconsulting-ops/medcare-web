#!/usr/bin/env python3
"""
Génère TOUS les visuels de Medcare à partir des fichiers du dossier branding/ :

  branding/logo-anime.gif          animation d'ouverture (logo qui pulse)
  branding/logo-transparent.png    logo complet (cœur + « Medcare »), fond transparent, haute définition
  branding/icone-app.png           emblème seul (cœur), fond transparent, 1024 px

Usage :  python3 scripts/build-brand-assets.py            (dépendance : pip install pillow numpy)

Produit :
  assets/splash/frame0..N.png + frames.js + meta.json   animation d'ouverture (images alignées, sans tremblement)
  assets/logo-full.png / logo-mark.png / brand.json     logos affichés dans l'application (+ proportions)
  assets/icon.png, adaptive-icon.png, splash.png        icône Android/iOS et fond du splash natif
  public/icon-192.png, icon-512.png, apple-touch-icon.png   icônes de la version web installable

Qualité : le GIF d'animation est petit (510 px). Un export en 2x ou 3x donnera une animation plus nette en plein écran.
"""
import json, os
import numpy as np
from PIL import Image, ImageSequence, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
B = lambda *p: os.path.join(ROOT, 'branding', *p)
A = lambda *p: os.path.join(ROOT, 'assets', *p)
os.makedirs(A('splash'), exist_ok=True)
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


# ------------------------------------------------------------------ 1. Animation d'ouverture
gif = Image.open(B('logo-anime.gif'))
frames = [f.convert('RGBA').copy() for f in ImageSequence.Iterator(gif)]
durs = [f.info.get('duration', 100) for f in ImageSequence.Iterator(gif)]
W, H = frames[0].size

# Alignement : l'export du GIF fait « trembler » le logo de quelques pixels d'une image à l'autre.
# Le mot « Medcare » ne bouge pas dans l'animation (seul le halo du cœur change) : on l'utilise comme repère.
def text_left(f):
    a = np.array(f)[:, :, 3] > THR
    ys, xs = np.where(a)
    top = ys.min() + int((ys.max() - ys.min()) * 0.78)      # bande basse = le mot
    band = a[top:, :]
    return np.where(band.any(axis=0))[0].min()

ref = text_left(frames[0])
aligned = []
for f in frames:
    dx = ref - text_left(f)
    canvas = Image.new('RGBA', f.size, (0, 0, 0, 0))
    canvas.paste(f, (dx, 0))
    aligned.append(canvas)

# Cadre commun à toutes les images, puis agrandissement
boxes = [bbox_alpha(f) for f in aligned]
x0 = min(b[0] for b in boxes); y0 = min(b[1] for b in boxes)
x1 = max(b[2] for b in boxes); y1 = max(b[3] for b in boxes)
pad = 14
box = (max(0, x0 - pad), max(0, y0 - pad), min(W, x1 + pad), min(H, y1 + pad))
cw, ch = box[2] - box[0], box[3] - box[1]
scale = SPLASH_WIDTH / cw
size = (SPLASH_WIDTH, round(ch * scale))

for i, f in enumerate(aligned):
    # À plat sur blanc (le fond du splash est blanc) : bords plus lisses qu'un détourage à 1 bit
    img = flatten(f).crop(box).convert('RGB').resize(size, Image.LANCZOS)
    img = img.filter(ImageFilter.UnsharpMask(radius=2, percent=70, threshold=2))   # compense l'agrandissement
    img.save(A('splash', f'frame{i}.png'), optimize=True)

for stale in os.listdir(A('splash')):
    if stale.startswith('frame') and stale.endswith('.png') and int(stale[5:-4]) >= len(aligned):
        os.remove(A('splash', stale))

with open(A('splash', 'frames.js'), 'w') as fh:
    fh.write("// Généré par scripts/build-brand-assets.py : ne pas modifier à la main.\nexport default [\n")
    for i in range(len(aligned)):
        fh.write(f"  require('./frame{i}.png'),\n")
    fh.write("];\n")
json.dump({'frames': len(aligned), 'frameMs': round(sum(durs) / len(durs)), 'ratio': size[0] / size[1]}, open(A('splash', 'meta.json'), 'w'))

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

print(f"OK : {len(aligned)} images d'animation {size}, {sum(durs)} ms, décalages corrigés ; logos et icônes régénérés.")
