"""Write a review sheet for one video: every kept frame (full path), what was read, and the current decks.

usage: review_sheet.py <ext dir> <video name> <out file>
"""
import sys, json, os

ext, name, out = sys.argv[1:4]
fr = json.load(open(os.path.join(ext, name, 'frames.json')))
dk = json.load(open(os.path.join(ext, name, 'decks.json')))
HERE = os.path.dirname(os.path.abspath(__file__))
cards = {c['code']: c for c in json.load(open(os.path.join(HERE, '..', '..', '..', 'starter', 'src', 'lib', 'data', 'cards.json')))}
assign = {t: (d, w) for t, d, w in dk['assignment']}
lines = [f'# {name}', '']
for inv, d in dk['decks'].items():
    lines.append(f'## Automated deck: {cards[inv]["name"]} ({inv}) size={d["size"]} xp={d["xp"]}')
    lines.append(f'headers seen (label: {{number: times}}): {d["headers"]}')
    for p in d['problems']:
        lines.append(f'PROBLEM: {p}')
    for code, n in sorted(d['slots'].items(), key=lambda kv: (cards[kv[0]]['type_code'], cards[kv[0]]['name'])):
        c = cards[code]
        lines.append(f'  {n}x {c["name"]} (level {c.get("xp")}, {c["type_code"]}) [{code}]')
    lines.append('')
lines.append('## Kept frames (1 per second, still and new). Path, time, assigned deck, headers, cards read')
for f in fr['frames']:
    d, w = assign.get(f['t'], (None, '-'))
    who = cards[d]['name'] if d else '-'
    heads = ', '.join(f"{h['label']} {h['n']}" for h in f.get('headers', []))
    lines.append(f"- {os.path.join(ext, name, f['file'])} t={f['t']}s deck={who} ({w}) headers=[{heads}]")
    for c in f['cards']:
        lines.append(f"    {c['name']} (L{c['xp']}) x{c['count']} score={c['total']} at x={c['box'][0]},y={c['box'][1]}")
open(out, 'w').write('\n'.join(lines) + '\n')
print(out)
