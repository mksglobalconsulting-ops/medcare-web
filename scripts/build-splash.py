#!/usr/bin/env python3
"""
Prépare l'animation d'ouverture (format Lottie) : recadre le logo sur sa vraie zone, le CENTRE exactement
au milieu de la scène et le met à la bonne taille.

  Entrée  : branding/splash-lottie.json   (animation Lottie d'origine : un calque image avec le logo)
  Sortie  : assets/splash/splash.json     (animation corrigée, utilisée par l'application)

Usage :  python3 scripts/build-splash.py        (dépendances : pip install pillow numpy)

Pourquoi : dans le fichier d'origine, l'image du logo (2048 px) était plus large que la scène (1080 px), donc
coupée sur les côtés, et le logo n'était pas au milieu de son image (décalé de 112 px vers la droite).
Réglages : LOGO_WIDTH_FRACTION (part de la largeur de l'écran occupée par le logo) ci-dessous.
"""
import base64, io, json, os
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'branding', 'splash-lottie.json')
OUT = os.path.join(ROOT, 'assets', 'splash', 'splash.json')

LOGO_WIDTH_FRACTION = 0.80   # le logo occupe 80 % de la largeur de l'écran (marges de 10 % de chaque côté)
ASSET_WIDTH = 1100           # résolution du logo embarqué (suffit pour un écran de 1170 px de large)
PAD = 12                     # marge de sécurité autour du logo (px, à la résolution ci-dessus)
FADE_FRAMES, SCALE_FRAMES, START_SCALE = 28, 60, 0.94

d = json.load(open(SRC))
W, H, FR, OP = d['w'], d['h'], d['fr'], d['op']
raw = base64.b64decode(d['assets'][0]['p'].split(',', 1)[1])
im = Image.open(io.BytesIO(raw)).convert('RGB')

# 1. Fond blanc -> transparence (le rendu sur blanc reste identique, mais plus de rectangle blanc visible ailleurs)
a = np.asarray(im).astype(np.float64)
m = a.min(axis=2, keepdims=True)
alpha = np.clip((1 - m / 255.0) / (1 - 14 / 255.0), 0, 1)           # les aplats du logo deviennent pleinement opaques
color = np.clip((a - 255.0 * (1 - alpha)) / np.maximum(alpha, 1e-3), 0, 255)
rgba = np.dstack([color, alpha * 255]).astype(np.uint8)
img = Image.fromarray(rgba, 'RGBA')

# 2. Recadrage sur le logo réel (et non sur l'image entière), puis mise à la résolution voulue
x0, y0, x1, y1 = img.getchannel('A').point(lambda v: 255 if v > 12 else 0).getbbox()
img = img.crop((x0, y0, x1, y1))
ratio = (ASSET_WIDTH - 2 * PAD) / img.width
img = img.resize((ASSET_WIDTH - 2 * PAD, round(img.height * ratio)), Image.LANCZOS)
canvas = Image.new('RGBA', (ASSET_WIDTH, img.height + 2 * PAD), (0, 0, 0, 0))
canvas.alpha_composite(img, (PAD, PAD))
aw, ah = canvas.size
buf = io.BytesIO(); canvas.save(buf, 'PNG', optimize=True)

# 3. Échelle : le logo (sans les marges) occupe LOGO_WIDTH_FRACTION de la largeur de la scène
logo_px = aw - 2 * PAD
scale = 100.0 * (W * LOGO_WIDTH_FRACTION) / logo_px
s0 = scale * START_SCALE

out = {
    'v': '5.7.4', 'fr': FR, 'ip': 0, 'op': OP, 'w': W, 'h': H, 'nm': 'Medcare - ouverture', 'ddd': 0,
    'assets': [{'id': 'image_0', 'w': aw, 'h': ah, 'u': '', 'p': 'data:image/png;base64,' + base64.b64encode(buf.getvalue()).decode(), 'e': 1}],
    'layers': [{
        'ddd': 0, 'ind': 1, 'ty': 2, 'nm': 'Logo Medcare', 'refId': 'image_0', 'sr': 1, 'ao': 0, 'ip': 0, 'op': OP, 'st': 0, 'bm': 0,
        'ks': {
            'o': {'a': 1, 'k': [{'t': 0, 's': [0], 'i': {'x': [0.3], 'y': [1]}, 'o': {'x': [0.3], 'y': [0]}}, {'t': FADE_FRAMES, 's': [100]}]},
            'r': {'a': 0, 'k': 0},
            'p': {'a': 0, 'k': [W / 2, H / 2, 0]},                     # milieu exact de la scène
            'a': {'a': 0, 'k': [aw / 2, ah / 2, 0]},                   # point d'ancrage = milieu exact du logo
            's': {'a': 1, 'k': [
                {'t': 0, 's': [s0, s0, 100], 'i': {'x': [0.2, 0.2, 0.2], 'y': [1, 1, 1]}, 'o': {'x': [0.2, 0.2, 0.2], 'y': [0, 0, 0]}},
                {'t': SCALE_FRAMES, 's': [scale, scale, 100]},
            ]},
        },
    }],
    'markers': [],
}
os.makedirs(os.path.dirname(OUT), exist_ok=True)
json.dump(out, open(OUT, 'w'), separators=(',', ':'))
print(f"OK : {OUT} ({os.path.getsize(OUT)//1024} Ko) — logo {logo_px}px recadré, échelle {scale:.1f} %, centré en ({W//2}, {H//2}), occupe {LOGO_WIDTH_FRACTION:.0%} de la largeur")
