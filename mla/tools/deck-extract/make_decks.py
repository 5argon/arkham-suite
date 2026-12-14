"""Collect every video's decks.json into mla/data/season-1-decks.json.

usage: make_decks.py <ext dir> <matches.json> <windows.json> <season db json> <cards.json> <out> [review result json ...]

A review result (a person, or an agent looking at the frames) replaces a deck's slots:
[{"video", "investigator", "slots", "changes", "unresolved"}].
"""
import sys, json, os

ext, matches_path, windows_path, db_path, cards_path, out_path = sys.argv[1:7]
reviews = {}
for path in sys.argv[7:]:
    for r in json.load(open(path)):
        reviews[(r['video'], r['investigator'])] = r
matches = json.load(open(matches_path))
windows = json.load(open(windows_path))
db = json.load(open(db_path))
cards = {c['code']: c for c in json.load(open(cards_path))}
weak = {i['code']: i['basicWeakness'] for i in db['investigators']}
pool_path = db_path.replace('-db.json', '-pool.json')
pool_qty = {c['code']: c['quantity'] for c in json.load(open(pool_path))['cards']}
order = [m['id'] for m in db['matches']]


def basic_weakness(inv, match):
    return next(w['code'] for w in weak[inv] if 'matches' not in w or match in w['matches'])


def required(inv):
    out = []
    for part in cards[inv]['deck_requirements'].split(','):
        part = part.strip()
        if part.startswith('card:'):
            out.append(part[5:].split(':')[0])
    return out


decks = []
missing = []
for name, m in matches.items():
    path = os.path.join(ext, name, 'decks.json')
    if not os.path.exists(path):
        missing.append(name)
        continue
    found = json.load(open(path))
    match_ids = ['finals-1', 'finals-2'] if m['round'] == 'finals' else [m['round']]
    win = windows[name]['windows']
    for player, inv in m['players']:
        d = found['decks'].get(inv)
        if d is None:
            missing.append(f'{name} {inv}')
            continue
        review = reviews.get((name, inv))
        for match in match_ids:
            slots = dict(review['slots'] if review else d['slots'])
            for code in required(inv):
                slots.setdefault(code, pool_qty.get(code, 1))
            slots.setdefault(basic_weakness(inv, match), 1)
            # a basic weakness seen on screen that the rules do not give this investigator would be an error
            if review:
                problems = [review['unresolved']] if review.get('unresolved') else []
            else:
                problems = list(d['problems'])
            for code in list(slots):
                if cards[code].get('subtype_code') == 'basicweakness' and code != basic_weakness(inv, match):
                    problems.append(f'unexpected basic weakness {cards[code]["name"]}')
            decks.append(dict(
                match=match, team=m['team'], player=player, investigator=inv,
                slots=dict(sorted(slots.items())),
                source=dict(video=found.get('video') or name.split('-', 1)[1], **{'from': int(win[0][0]), 'to': int(win[-1][1])}),
                status='checked' if not problems else 'review',
                **({'problems': problems} if problems else {}),
                **({'corrected': review['changes']} if review and review.get('changes') else {}),
            ))
decks.sort(key=lambda d: (order.index(d['match']), d['team'], d['player']))
json.dump(decks, open(out_path, 'w'), indent=1, ensure_ascii=False)
print(len(decks), 'decks;', sum(d['status'] == 'checked' for d in decks), 'checked; missing:', missing)
for d in decks:
    if d['status'] != 'checked':
        print(' review', d['match'], d['team'], d['player'], cards[d['investigator']]['name'], d['problems'])
