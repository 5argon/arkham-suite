"""Match card tiles from an arkham.build Scans view against the season's pool images.

arkham.build shows each scan squashed to a 63:88 card shape, bottom-aligned in its tile
(a second copy peeks above it when the deck has 2 or more).
"""
import cv2, numpy as np, os, subprocess, tempfile

CARD = 63 / 88
INSET = 4


def _ncc(a, b):
    a = a.astype(np.float32).ravel(); b = b.astype(np.float32).ravel()
    a -= a.mean(); b -= b.mean()
    d = np.sqrt((a * a).sum() * (b * b).sum())
    return float((a * b).sum() / d) if d > 0 else 0.0


def _where_they_differ(patch, ref_a, ref_b):
    """Mean distance of the tile to each reference, only where the two references differ
    (a text line, an extra icon, the level pips). Returns (to a, to b) or (None, None)."""
    g = lambda im: cv2.GaussianBlur(cv2.cvtColor(im, cv2.COLOR_BGR2GRAY), (3, 3), 0).astype(np.int16)
    p, a, b = g(patch), g(ref_a), g(ref_b)
    mask = (np.abs(a - b) > 45).astype(np.uint8)
    mask = cv2.dilate(mask, np.ones((3, 3), np.uint8))
    if mask.sum() < 40:
        return None, None
    m = mask.astype(bool)
    return float(np.abs(p - a)[m].mean()), float(np.abs(p - b)[m].mean())


class Matcher:
    def __init__(self, ref_dir, codes):
        self.src = {}
        for c in codes:
            im = cv2.imread(os.path.join(ref_dir, c + '.png'))
            if im is not None and im.shape[0] > im.shape[1]:  # portrait player cards only
                # cards show about 245 px wide: a 320 px source keeps detail and makes resizes cheap
                self.src[c] = cv2.resize(im, (320, round(im.shape[0] * 320 / im.shape[1])), interpolation=cv2.INTER_AREA)
        self.cache = {}

    def refs(self, fw, half=False):
        key = (fw, half)
        if key not in self.cache:
            fh = round(fw / CARD)
            if half:
                self.cache[key] = {c: cv2.resize(im, (fw // 2, fh // 2), interpolation=cv2.INTER_AREA) for c, im in self.src.items()}
            else:
                self.cache[key] = {c: cv2.resize(im, (fw, fh), interpolation=cv2.INTER_AREA) for c, im in self.src.items()}
        return self.cache[key]

    def face(self, img, t, fw):
        fh = round(fw / CARD)
        x0 = t['x'] + (t['w'] - fw) // 2
        y1 = t['y'] + t['h']
        y0 = max(t['y'], y1 - fh)
        return img[y0 + INSET:y1 - INSET, x0 + INSET:x0 + fw - INSET], fh - (y1 - y0)  # crop, rows missing on top

    def match(self, img, t, shortlist=8):
        fw0 = t['w'] - 2 if t['h'] / t['w'] > 1.42 else t['w'] - 1  # stacked tiles are a little wider
        fw0 -= fw0 % 2
        patch, _ = self.face(img, t, fw0)
        if patch.shape[0] < 0.55 * fw0 / CARD or patch.shape[1] < 100:
            return None
        ph = cv2.resize(patch, (patch.shape[1] // 2, patch.shape[0] // 2), interpolation=cv2.INTER_AREA)
        coarse = []
        for c, ref in self.refs(fw0 + 4, half=True).items():
            coarse.append((float(cv2.matchTemplate(ref, ph, cv2.TM_CCOEFF_NORMED).max()), c))
        coarse.sort(reverse=True)
        fine = []
        for _, c in coarse[:shortlist]:
            best = None
            for fw in (fw0 - 2, fw0, fw0 + 2):
                p, missing = self.face(img, t, fw)
                ref = self.refs(fw)[c]
                r = cv2.matchTemplate(ref, p, cv2.TM_CCOEFF_NORMED)
                _, s, _, (lx, ly) = cv2.minMaxLoc(r)
                if best is None or s > best[0]:
                    best = (s, fw, p, ref[ly:ly + p.shape[0], lx:lx + p.shape[1]], missing)
            s, fw, p, aligned, missing = best
            fh = round(fw / CARD)
            H, W = p.shape[:2]
            def region(x0, x1, y0, y1):
                a0, a1 = max(0, int(y0 * fh) - INSET - missing), min(H, int(y1 * fh) - INSET - missing)
                b0, b1 = max(0, int(x0 * fw) - INSET), min(W, int(x1 * fw) - INSET)
                if a1 - a0 < 0.6 * (int(y1 * fh) - int(y0 * fh)) or b1 - b0 < 8: return None  # mostly hidden
                return _ncc(p[a0:a1, b0:b1], aligned[a0:a1, b0:b1])
            fine.append(dict(code=c, score=s, pip=region(0.0, 0.24, 0.0, 0.30), title=region(0.2, 0.9, 0.0, 0.09),
                             text=region(0.05, 0.95, 0.55, 0.92), _p=p, _a=aligned))
        for f in fine:
            parts = [(0.4, f['score']), (0.2, f['pip']), (0.2, f['text']), (0.2, f['title'])]
            parts = [(wt, v) for wt, v in parts if v is not None]
            f['total'] = sum(wt * v for wt, v in parts) / sum(wt for wt, _ in parts)
        fine.sort(key=lambda f: -f['total'])
        if len(fine) > 1 and fine[0]['total'] - fine[1]['total'] < 0.05:
            a, b = fine[0], fine[1]
            if a['_a'].shape == b['_a'].shape == a['_p'].shape:
                da, db_ = _where_they_differ(a['_p'], a['_a'], b['_a'])
                if da is not None and db_ < da:
                    fine[0], fine[1] = b, a
                    fine[0]['total'], fine[1]['total'] = a['total'], b['total']
                fine[0]['tiebreak'] = True
        for f in fine:
            f.pop('_p', None); f.pop('_a', None)
        return fine


def read_count(img, t):
    """Read the 'N ×' badge at the bottom-left of a tile. Returns int or None."""
    x, y, w, h = t['x'], t['y'], t['w'], t['h']
    crop = img[y + h - int(w * 0.11):y + h - 2, x + 2:x + int(w * 0.18)]
    g = cv2.cvtColor(crop, cv2.COLOR_BGR2GRAY)
    g = cv2.resize(g, None, fx=5, fy=5, interpolation=cv2.INTER_CUBIC)
    _, b = cv2.threshold(g, 0, 255, cv2.THRESH_BINARY_INV + cv2.THRESH_OTSU)
    fd, path = tempfile.mkstemp(suffix='.png'); os.close(fd)
    cv2.imwrite(path, b)
    out = subprocess.run(['tesseract', path, '-', '--psm', '7', '-c', 'tessedit_char_whitelist=0123456789x'],
                         capture_output=True, text=True).stdout
    os.unlink(path)
    s = out.strip()
    return int(s[0]) if s and s[0] in '123' else None


_DIGITS = {}


def _digit_templates():
    if not _DIGITS:
        d = os.path.join(os.path.dirname(__file__), 'digits')
        for n in '123':
            _DIGITS[int(n)] = cv2.cvtColor(cv2.imread(os.path.join(d, n + '.png')), cv2.COLOR_BGR2GRAY)
    return _DIGITS


def count_from_badge(img, t):
    """Template-match the 'N ×' badge. Returns (count, score, margin)."""
    x, y, w, h = t['x'], t['y'], t['w'], t['h']
    region = cv2.cvtColor(img[y + h - 32:y + h, x - 2:x + 32], cv2.COLOR_BGR2GRAY)
    s = []
    for n, tpl in _digit_templates().items():
        if region.shape[0] < tpl.shape[0] or region.shape[1] < tpl.shape[1]:
            return None, 0.0, 0.0
        s.append((float(cv2.matchTemplate(region, tpl, cv2.TM_CCOEFF_NORMED).max()), n))
    s.sort(reverse=True)
    return s[0][1], round(s[0][0], 3), round(s[0][0] - s[1][0], 3)


def count_from_stack(t):
    face_h = t['w'] / CARD
    return 1 + max(0, round((t['h'] - face_h) / 16.5))


STACK = 16.5


def match_partial(m, img, t, panel_bottom=925, shortlist=6):
    """A card whose bottom is below the panel: compare what shows of its top with every reference,
    trying 1 to 3 stacked copies (each extra copy shows one more title bar above the front card).
    Returns (code, copies, score, margin) or None."""
    x, y, w = t['x'], t['y'], t['w']
    fw = w - 2 if w > 243 else w
    vis = panel_bottom - y
    if vis < 45:
        return None
    key = ('grey', fw)
    if key not in m.cache:
        m.cache[key] = {c: cv2.cvtColor(r, cv2.COLOR_BGR2GRAY) for c, r in m.refs(fw).items()}
    refs = m.cache[key]
    scored = []
    for n in (1, 2, 3):
        top = int(round(y + (n - 1) * STACK))
        h = panel_bottom - top - 3
        if h < 30:
            continue
        patch = cv2.cvtColor(img[top + 2:top + 2 + h, x + 4:x + fw - 4], cv2.COLOR_BGR2GRAY)
        for c, ref in refs.items():
            r = ref[0:h + 6, 0:fw]
            if r.shape[0] < patch.shape[0] or r.shape[1] < patch.shape[1]:
                continue
            s = float(cv2.matchTemplate(r, patch, cv2.TM_CCOEFF_NORMED).max())
            scored.append((s, c, n))
    if not scored:
        return None
    scored.sort(reverse=True)
    best = scored[0]
    other = next((s for s in scored[1:] if s[1] != best[1]), None)
    return best[1], best[2], best[0], best[0] - (other[0] if other else 0)
