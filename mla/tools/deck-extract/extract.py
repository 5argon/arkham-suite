"""Per video: download the showcase windows at 1080p, keep still and new frames, match every card tile.

usage: extract.py <name e.g. 01-GpVg5jab0ss> <windows.json> <pool.json> <ref dir> <out dir>
writes <out dir>/<name>/frames.json and the kept frames as PNG.
"""
import sys, os, json, glob, subprocess, cv2, numpy as np
sys.path.insert(0, os.path.dirname(__file__))
import tiles as T, match as M

name, windows_path, pool_path, ref_dir, out_root = sys.argv[1:6]
vid = name.split('-', 1)[1]
out = os.path.join(out_root, name)
os.makedirs(out, exist_ok=True)
pool = json.load(open(pool_path))
windows = json.load(open(windows_path))[name]['windows']

# 1. download each window at 1080p (sections only)
clips = []
for i, (a, b) in enumerate(windows):
    a0, b0 = max(0, int(a) - 12), int(b) + 14
    clip = os.path.join(out, f'w{i}.mp4')
    for attempt in range(4):
        if os.path.exists(clip):
            break
        r = subprocess.run(['yt-dlp', '--no-update', '-q', '-f', '399/137/bv*[height=1080]', '--download-sections', f'*{a0}-{b0}',
                            '-o', clip, f'https://youtu.be/{vid}'])
        if r.returncode != 0:
            for leftover in glob.glob(clip + '*'):
                os.remove(leftover)
    if not os.path.exists(clip):
        sys.exit(f'could not download {vid} {a0}-{b0}')
    clips.append((clip, a0))

# 2. frames at 1 fps; keep still + new
def thumb(im):
    return cv2.resize(cv2.cvtColor(im[55:925, 45:1600], cv2.COLOR_BGR2GRAY), (192, 108), interpolation=cv2.INTER_AREA).astype(np.int16)

kept = []
for ci, (clip, a0) in enumerate(clips):
    fdir = os.path.join(out, f'raw{ci}')
    if not os.path.isdir(fdir):
        tmp = fdir + '.tmp'
        if os.path.isdir(tmp):
            __import__('shutil').rmtree(tmp)
        os.makedirs(tmp)
        subprocess.run(['ffmpeg', '-v', 'error', '-i', clip, '-vf', 'fps=1', os.path.join(tmp, '%05d.png')], check=True)
        os.rename(tmp, fdir)
    paths = sorted(glob.glob(os.path.join(fdir, '*.png')))
    ths = [thumb(cv2.imread(p)) for p in paths]
    last = None
    for i, p in enumerate(paths):
        still = i + 1 < len(paths) and np.abs(ths[i] - ths[i + 1]).mean() < 4.0
        if not still:
            continue
        if last is not None and np.abs(ths[i] - last).mean() < 0.8:
            continue
        last = ths[i]
        kept.append(dict(t=a0 + i, path=p))

# 3. tiles, matches, counts; landscape tiles are investigator cards
m = M.Matcher(ref_dir, list(pool))
inv_codes = [c for c, v in pool.items() if v['type'] == 'investigator']
inv_src = {c: cv2.imread(os.path.join(ref_dir, c + '.png')) for c in inv_codes}

def match_investigator(img, t):
    crop = img[t['y'] + 4:t['y'] + t['h'] - 4, t['x'] + 4:t['x'] + t['w'] - 4]
    best = []
    for c, im in inv_src.items():
        if im is None or im.shape[1] < im.shape[0]:
            continue
        r = cv2.resize(im, (t['w'], t['h']), interpolation=cv2.INTER_AREA)
        best.append((float(cv2.matchTemplate(r, crop, cv2.TM_CCOEFF_NORMED).max()), c))
    best.sort(reverse=True)
    return best[:2]

HEADER = __import__('re').compile(r'(Asset|Event|Skill|Treachery|Enemy|Weakness|Signature|Investigator|Story|Location)s?\s+(\d{1,2})\b')
def read_headers(img, boxes):
    strip = img[55:925, 45:420].copy()
    for (x, y, w, h) in boxes:
        strip[max(0, y - 55):max(0, y - 55 + h), max(0, x - 45):max(0, x - 45 + w)] = (62, 49, 45)
    g = cv2.cvtColor(strip, cv2.COLOR_BGR2GRAY)
    g = cv2.resize(g, None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC)
    fd, path = __import__('tempfile').mkstemp(suffix='.png'); os.close(fd)
    cv2.imwrite(path, 255 - g)
    txt = subprocess.run(['tesseract', path, '-', '--psm', '6'], capture_output=True, text=True).stdout
    os.unlink(path)
    return [dict(label=a, n=int(b)) for a, b in HEADER.findall(txt)]

cache = []  # (small grey crop, result) so a tile seen again is not matched again
def cached_match(img, t):
    x, y, w, h = t['x'], t['y'], t['w'], t['h']
    small = cv2.resize(cv2.cvtColor(img[y:y + h, x:x + w], cv2.COLOR_BGR2GRAY), (24, 36), interpolation=cv2.INTER_AREA).astype(np.int16)
    for s, (hh, res) in cache:
        if abs(hh - h) <= 3 and np.abs(s - small).mean() < 4:
            return res
    res = m.match(img, t)
    cache.append((small, (h, res)))
    return res

partial_cache = []
def cached_partial(img, t):
    x, y, w, h = t['x'], t['y'], t['w'], t['h']
    small = cv2.resize(cv2.cvtColor(img[y:y + h, x:x + w], cv2.COLOR_BGR2GRAY), (48, max(4, h // 4)), interpolation=cv2.INTER_AREA).astype(np.int16)
    for s, (hh, res) in partial_cache:
        if hh == h and np.abs(s - small).mean() < 4:
            return res
    res = M.match_partial(m, img, t)
    partial_cache.append((small, (h, res)))
    return res

frames = []
for k in kept:
    img = cv2.imread(k['path'])
    rec = dict(t=k['t'], file=os.path.relpath(k['path'], out), cards=[], investigators=[])
    for t in T.find_tiles(img):
        ratio = t['w'] / t['h']
        if 1.3 < ratio < 1.5 and t['w'] > 200 and not t['cut']:
            inv = match_investigator(img, t)
            if inv and inv[0][0] > 0.75 and (len(inv) < 2 or inv[0][0] - inv[1][0] > 0.1):
                rec['investigators'].append(dict(code=inv[0][1], score=round(inv[0][0], 3), box=t))
            continue
        if t['cut'] and t['y'] + t['h'] >= 923 and 200 < t['w'] < 290:
            r = cached_partial(img, t)
            if r and r[2] >= 0.7:
                code, n, sc, mg = r
                rec['cards'].append(dict(code=code, name=pool[code]['name'], xp=pool[code]['xp'], total=round(sc, 3),
                                         margin=round(mg, 3), runner_up=None, count=n, count_how='partial',
                                         badge=[None, 0, 0], stack=n, box=[t['x'], t['y'], t['w'], t['h']]))
            continue
        if t['cut'] or not (0.6 < ratio < 0.75) or t['w'] < 150:
            continue
        res = cached_match(img, t)
        if not res:
            continue
        best = res[0]
        second = next((r for r in res[1:] if r['code'] != best['code']), None)
        badge, bscore, bmargin = M.count_from_badge(img, t)
        stack = M.count_from_stack(t)
        if badge is not None and bscore >= 0.8 and bmargin >= 0.04:
            count, how = badge, 'badge'
        elif t['y'] > 60:
            count, how = stack, 'stack'
        else:
            count, how = badge, 'weak-badge'
        rec['cards'].append(dict(code=best['code'], name=pool[best['code']]['name'], xp=pool[best['code']]['xp'],
                                 total=round(best['total'], 3), margin=round(best['total'] - (second['total'] if second else 0), 3),
                                 runner_up=second['code'] if second else None, count=count, count_how=how,
                                 badge=[badge, bscore, bmargin], stack=stack, box=[t['x'], t['y'], t['w'], t['h']]))
    rec['headers'] = read_headers(img, [c['box'] for c in rec['cards']])
    frames.append(rec)
    print(name, k['t'], len(rec['cards']), [i['code'] for i in rec['investigators']], rec['headers'], flush=True)

json.dump(dict(name=name, video=vid, windows=windows, frames=frames), open(os.path.join(out, 'frames.json'), 'w'), indent=1)
