"""Find card tiles in an arkham.build Scans view frame."""
import cv2, numpy as np
BG = np.array([62, 49, 45], dtype=np.int16)  # BGR of arkham.build's panel
CARD_ASPECT = 750/1077

def find_tiles(img, panel=(45, 55, 1600, 925), min_w=120):
    x0, y0, x1, y1 = panel
    sub = img[y0:y1, x0:x1].astype(np.int16)
    diff = np.abs(sub - BG).sum(axis=2)
    mask = (diff > 40).astype(np.uint8) * 255
    mask = cv2.morphologyEx(mask, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    n, labels, stats, _ = cv2.connectedComponentsWithStats(mask)
    boxes = []
    for i in range(1, n):
        x, y, bw, bh, area = stats[i]
        at_bottom = y + bh >= (y1 - y0) - 1
        if bw < min_w or bh < (40 if at_bottom else min_w): continue
        boxes.append([int(x), int(y), int(bw), int(bh)])
    # cards in a row joined by something in the gap (the mouse pointer): split at the grid pitch
    singles = [b[2] for b in boxes if 0.6 < b[2] / b[3] < 0.75]
    card_w = int(np.median(singles)) if singles else 245
    face_h = card_w / (63 / 88)
    # cards in a column joined the same way: split at the emptiest row between two card faces
    tall = []
    for x, y, bw, bh in boxes:
        if bh > 1.6 * face_h:
            lo, hi = int(0.9 * face_h), bh - int(0.9 * face_h)
            if hi - lo < 4:
                tall.append([x, y, bw, bh])
                continue
            frac = (mask[y + lo:y + hi, x:x + bw] > 0).mean(axis=1)
            cut_at = lo + int(np.argmin(frac))
            for py, ph in ((y, cut_at), (y + cut_at + 1, bh - cut_at - 1)):
                # trim the piece to the rows that still have card in them (drops the pointer)
                rows = np.where((mask[py:py + ph, x:x + bw] > 0).mean(axis=1) > 0.15)[0]
                if len(rows):
                    tall.append([x, py + int(rows[0]), bw, int(rows[-1] - rows[0] + 1)])
        else:
            tall.append([x, y, bw, bh])
    boxes = tall
    pitch = card_w + 14
    split = []
    for x, y, bw, bh in boxes:
        k = round((bw + 14) / pitch)
        if k >= 2 and (bh > 1.2 * card_w or y + bh >= (y1 - y0) - 1) and abs(k * pitch - 14 - bw) < 0.15 * card_w:
            for j in range(k):
                sx = x + j * pitch
                col = mask[y:y + bh, sx:sx + card_w]
                rows = np.where(col.mean(axis=1) > 40)[0]
                if len(rows):
                    split.append([sx, y + int(rows[0]), card_w, int(rows[-1] - rows[0] + 1)])
        else:
            split.append([x, y, bw, bh])
    out = []
    for x, y, bw, bh in split:
        ratio = bw / bh
        top, bottom = y <= 1, y + bh >= (y1 - y0) - 1
        side = x <= 1 or x + bw >= (x1 - x0) - 1
        # a portrait card face is bottom-aligned: touching the top is fine when the whole face still fits
        face_fits = bh >= 0.6 * bw / (63 / 88)
        cut = bool(bottom or side or (top and not face_fits))
        out.append(dict(x=int(x + x0), y=int(y + y0), w=int(bw), h=int(bh), ratio=round(float(ratio), 3), cut=cut))
    return sorted(out, key=lambda t: (t['y'] // 40, t['x']))
