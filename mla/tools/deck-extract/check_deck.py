"""Check one deck: size, XP, category totals.

usage: check_deck.py <investigator code> <xp limit> '<json {"code": count, ...}>'
       (signature cards and weaknesses may be included or left out)
Card names: check_deck.py --find "<name>"   lists pool codes with that name and level.
"""
import sys, json, os, collections

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
cards = {c['code']: c for c in json.load(open(f'{REPO}/starter/src/lib/data/cards.json'))}
SEASON = os.environ.get('MLA_SEASON', '1')
pool = {c['code'] for c in json.load(open(f'{REPO}/mla/data/season-{SEASON}-pool.json'))['cards']}
taboo = next(t for t in json.load(open(f'{REPO}/starter/src/lib/data/taboos.json')) if t['code'] == '010')
tab = {c['code']: c for c in (json.loads(taboo['cards']) if isinstance(taboo['cards'], str) else taboo['cards'])}
DECK_SIZE_PLUS = {'07303': 5, '06167': 5}

if sys.argv[1] == '--find':
    q = sys.argv[2].lower()
    for c in sorted(pool):
        if q in cards[c]['name'].lower():
            print(c, cards[c]['name'], 'level', cards[c].get('xp'), cards[c]['type_code'], cards[c].get('faction_code'))
    sys.exit()

inv, limit, slots = sys.argv[1], int(sys.argv[2]), json.loads(sys.argv[3])
sigs = [p.strip()[5:].split(':')[0] for p in cards[inv]['deck_requirements'].split(',') if p.strip().startswith('card:')]
bad = [c for c in slots if c not in pool]
if bad:
    print('NOT IN POOL:', bad)
by_type = collections.Counter()
size = 0
xp = 0
myriad = set()
for code, n in slots.items():
    c = cards[code]
    by_type[c['type_code']] += n
    weak = c.get('subtype_code') in ('weakness', 'basicweakness')
    if not weak and code not in sigs and not c.get('permanent'):
        size += n
    if weak:
        continue
    base = (c.get('xp') or 0) + (tab.get(code, {}).get('xp') or 0)
    f = 2 if (c.get('exceptional') or tab.get(code, {}).get('exceptional')) else 1
    if c.get('myriad'):
        if (c['name'], c.get('xp')) in myriad:
            continue
        myriad.add((c['name'], c.get('xp')))
        xp += base * f
    else:
        xp += base * n * f
    if n > (tab.get(code, {}).get('deck_limit') or c.get('deck_limit') or 2):
        print(f'OVER DECK LIMIT: {c["name"]} x{n}')
want = 30 + sum(DECK_SIZE_PLUS.get(k, 0) for k in slots)
print(f'{cards[inv]["name"]}: size {size} (want {want}) xp {xp}/{limit} by type {dict(by_type)} (types count weaknesses and signatures, like the arkham.build headers)')
