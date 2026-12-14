"""Find each video's deck showcase from its storyboard.

usage: windows.py <info json dir> <storyboard dir> <out windows.json>
"""
import sys, glob, os, json
sys.path.insert(0, os.path.dirname(__file__))
import storyboard
out = {}
for info in sorted(glob.glob(sys.argv[1] + '/[0-9][0-9]-*.info.json')):
    if json.load(open(info)).get('_type') == 'playlist': continue
    name = os.path.basename(info).replace('.info.json', '')
    frames, dur = storyboard.fetch(info, os.path.join(sys.argv[2], name))
    hits = [t for t, fr in frames if storyboard.slate_fraction(fr) > 0.2]
    wins = []
    for t in hits:
        if wins and t - wins[-1][1] <= 40: wins[-1][1] = t
        else: wins.append([t, t])
    out[name] = dict(duration=dur, windows=wins)
    print(name, int(dur), [(int(a), int(b), int(b - a)) for a, b in wins], flush=True)
json.dump(out, open(sys.argv[3], 'w'), indent=1)
