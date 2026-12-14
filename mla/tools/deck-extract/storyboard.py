"""Download a video's sb0 storyboard and split it into timestamped 320x180 frames."""
import json, sys, os, subprocess, cv2, numpy as np

def fetch(info_path, out_dir):
    info = json.load(open(info_path))
    f = next(x for x in info['formats'] if x['format_id'] == 'sb0')
    os.makedirs(out_dir, exist_ok=True)
    rows, cols, fps = f['rows'], f['columns'], f['fps']
    step = 1 / fps
    frames = []
    t = 0.0
    for i, frag in enumerate(f['fragments']):
        p = os.path.join(out_dir, f'frag{i:03d}.jpg')
        if not os.path.exists(p):
            subprocess.run(["curl", "-sL", "-o", p, frag["url"]], check=True)
        sheet = cv2.imread(p)
        n = round(frag['duration'] * fps)
        h, w = sheet.shape[0] // rows, sheet.shape[1] // cols
        for k in range(min(n, rows * cols)):
            r, c = divmod(k, cols)
            frames.append((round(t, 1), sheet[r*h:(r+1)*h, c*w:(c+1)*w]))
            t += step
    return frames, info['duration']

SLATE = np.array([62, 49, 45], dtype=np.int16)
def slate_fraction(fr):
    h, w = fr.shape[:2]
    panel = fr[int(h*0.06):int(h*0.85), int(w*0.03):int(w*0.83)].astype(np.int16)
    d = np.abs(panel - SLATE).sum(axis=2)
    return float((d < 30).mean())

if __name__ == '__main__':
    frames, dur = fetch(sys.argv[1], sys.argv[2])
    for t, fr in frames:
        print(t, round(slate_fraction(fr), 2))
