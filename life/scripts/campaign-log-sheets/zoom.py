"""
Crops a region of a rasterized sheet and draws a grid in PDF points over it, to read slot positions.

    python3 zoom.py <sheet> <x0> <y0> <x1> <y1> <out.jpg> [px_per_pt=4]

Thin lines every 5 pt, red labelled lines every 20 pt. Needs Pillow (see rasterize.py).
"""

import json
import math
import os
import sys

from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
LIFE = os.path.normpath(os.path.join(HERE, '..', '..'))

sheet = sys.argv[1]
x0, y0, x1, y1 = map(float, sys.argv[2:6])
out = sys.argv[6]
ppt = float(sys.argv[7]) if len(sys.argv) > 7 else 4.0

w_pt = json.load(open(os.path.join(HERE, 'anchors', sheet + '.json')))['size'][0]
im = Image.open(os.path.join(LIFE, 'static', 'image', 'campaign-log', sheet + '.webp')).convert('RGB')
s = im.width / w_pt
crop = im.crop((int(x0 * s), int(y0 * s), int(x1 * s), int(y1 * s)))
crop = crop.resize((int((x1 - x0) * ppt), int((y1 - y0) * ppt)), Image.LANCZOS)
d = ImageDraw.Draw(crop, 'RGBA')
try:
    font = ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Bold.ttf', 12)
except OSError:
    font = ImageFont.load_default()


def label(xy, text):
    d.text(xy, text, fill=(220, 0, 0, 255), font=font, stroke_width=2, stroke_fill=(255, 255, 255, 255))


step = 5
for v in range(int(math.ceil(x0 / step) * step), int(x1) + 1, step):
    X = (v - x0) * ppt
    major = v % 20 == 0
    d.line([(X, 0), (X, crop.height)], fill=(255, 0, 0, 150) if major else (0, 120, 255, 70), width=1)
    if major:
        label((X + 2, 2), str(v))
for v in range(int(math.ceil(y0 / step) * step), int(y1) + 1, step):
    Y = (v - y0) * ppt
    major = v % 20 == 0
    d.line([(0, Y), (crop.width, Y)], fill=(255, 0, 0, 150) if major else (0, 120, 255, 70), width=1)
    if major:
        label((2, Y + 2), str(v))
crop.save(out, quality=85)
print(out, crop.size)
