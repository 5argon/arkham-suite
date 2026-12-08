"""
Rasterizes the official campaign log PDFs into the sheets the log viewer draws on, and writes each
sheet's printed labels with their exact place and slant as anchors for marking fields.

Needs Python 3 with PyMuPDF and Pillow:

    python3 -m venv /tmp/pdfenv && /tmp/pdfenv/bin/pip install pymupdf pillow
    /tmp/pdfenv/bin/python life/scripts/campaign-log-sheets/rasterize.py --pdfs /tmp/campaign-log-pdfs

PDFs missing from --pdfs are downloaded there from sources.json. Writes
life/static/image/campaign-log/<sheet>.webp, a small copy for the button that opens the log in
life/static/image/campaign-log/thumb/<sheet>.webp, and anchors/<sheet>.json beside this script.

Every coordinate is in PDF points from the page's top-left, so a sheet's SVG viewBox is its page
size in points and the printed labels' font sizes carry over.
"""

import argparse
import json
import math
import os
import urllib.request

import pymupdf
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
LIFE = os.path.normpath(os.path.join(HERE, '..', '..'))
OUT_IMAGES = os.path.join(LIFE, 'static', 'image', 'campaign-log')
OUT_THUMBS = os.path.join(OUT_IMAGES, 'thumb')
OUT_ANCHORS = os.path.join(HERE, 'anchors')
THUMB_HEIGHT = 360


def anchors_of(page):
    spans = []
    for block in page.get_text('dict')['blocks']:
        for line in block.get('lines', []):
            dx, dy = line['dir']
            angle = round(math.degrees(math.atan2(dy, dx)), 1)
            for s in line['spans']:
                text = s['text'].strip()
                if not text:
                    continue
                x0, y0, x1, y1 = s['bbox']
                ox, oy = s['origin']
                spans.append({
                    'text': text,
                    'bbox': [round(x0, 1), round(y0, 1), round(x1, 1), round(y1, 1)],
                    'origin': [round(ox, 1), round(oy, 1)],
                    'angle': angle,
                    'size': round(s['size'], 1),
                    'font': s['font'],
                })
    return spans


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--pdfs', required=True, help='folder holding (or to receive) the PDFs')
    ap.add_argument('--dpi', type=int, default=200)
    ap.add_argument('--quality', type=int, default=75)
    args = ap.parse_args()

    os.makedirs(args.pdfs, exist_ok=True)
    os.makedirs(OUT_IMAGES, exist_ok=True)
    os.makedirs(OUT_THUMBS, exist_ok=True)
    os.makedirs(OUT_ANCHORS, exist_ok=True)
    sources = json.load(open(os.path.join(HERE, 'sources.json')))

    for src in sources:
        pdf_path = os.path.join(args.pdfs, src['pdf'] + '.pdf')
        if not os.path.exists(pdf_path):
            print('downloading', src['url'])
            urllib.request.urlretrieve(src['url'], pdf_path)
        doc = pymupdf.open(pdf_path)
        if doc.page_count != len(src['sheets']):
            raise SystemExit(f"{src['pdf']}: {doc.page_count} pages, sources.json names {len(src['sheets'])}")
        for page, sheet in zip(doc, src['sheets']):
            pix = page.get_pixmap(dpi=args.dpi)
            img = Image.frombytes('RGB', (pix.width, pix.height), pix.samples)
            webp = os.path.join(OUT_IMAGES, sheet + '.webp')
            img.save(webp, 'WEBP', quality=args.quality, method=6)
            thumb = img.resize((round(img.width * THUMB_HEIGHT / img.height), THUMB_HEIGHT), Image.LANCZOS)
            thumb.save(os.path.join(OUT_THUMBS, sheet + '.webp'), 'WEBP', quality=70, method=6)
            anchors = {
                'sheet': sheet,
                'size': [page.rect.width, page.rect.height],
                'image': [pix.width, pix.height],
                'spans': anchors_of(page),
            }
            with open(os.path.join(OUT_ANCHORS, sheet + '.json'), 'w') as f:
                json.dump(anchors, f, indent='\t', ensure_ascii=False)
                f.write('\n')
            print(f'{sheet}: {pix.width}x{pix.height}px, {os.path.getsize(webp) // 1024} KB, {len(anchors["spans"])} labels')


if __name__ == '__main__':
    main()
