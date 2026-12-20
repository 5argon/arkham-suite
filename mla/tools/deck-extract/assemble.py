"""Turn one video's frames.json into two decks, then validate them.

usage: assemble.py <frames.json> <matches.json> <cards.json> <taboos.json> <xp limit> [--investigators A,B]
prints a report and writes decks.json beside frames.json.
"""
import sys, json, os, re, collections

frames_path, matches_path, cards_path, taboos_path, xp_limit = sys.argv[1:6]
xp_limit = int(xp_limit)
override = None
if '--investigators' in sys.argv:
    override = sys.argv[sys.argv.index('--investigators') + 1].split(',')

data = json.load(open(frames_path))
name = data['name']
match = json.load(open(matches_path))[name]
cards = {c['code']: c for c in json.load(open(cards_path))}
taboo = next(t for t in json.load(open(taboos_path)) if t['code'] == '010')
taboo_cards = {c['code']: c for c in (json.loads(taboo['cards']) if isinstance(taboo['cards'], str) else taboo['cards'])}

invs = override or [i for _, i in match['players'] if i] or match.get('known', [])
if len(invs) < 2:
    seen = collections.Counter(i['code'] for f in data['frames'] for i in f['investigators'])
    invs = [c for c, _ in seen.most_common(2)]


def req_codes(inv):
    """Signature codes for an investigator (first alternative of each card: requirement)."""
    out = []
    for part in cards[inv]['deck_requirements'].split(','):
        part = part.strip()
        if part.startswith('card:'):
            out.append(part[5:].split(':')[0])
    return out


def traits(c):
    return [t.strip().lower() for t in (c.get('traits') or '').split('.') if t.strip()]


def option_allows(opt, c):
    lvl = c.get('xp') or 0
    if 'level' in opt and not (opt['level']['min'] <= lvl <= opt['level']['max']):
        return False
    if 'faction' in opt:
        fs = [c.get('faction_code'), c.get('faction2_code'), c.get('faction3_code')]
        if not any(f in opt['faction'] for f in fs if f):
            return False
    if 'trait' in opt and not any(t in [x.lower() for x in opt['trait']] for t in traits(c)):
        return False
    if 'type' in opt and c['type_code'] not in opt['type']:
        return False
    if 'uses' in opt and 'charge' not in (c.get('text') or '').lower():
        return False
    if 'tag' in opt and 'uses' not in opt and not any(t in (c.get('tags') or '') for t in opt['tag']):
        return None  # cannot tell from stripped data (parley, etc.)
    return True


def legal(inv, code):
    c = cards[code]
    if c.get('restrictions'):
        return code in req_codes(inv) or c['restrictions'].startswith('faction:')
    if c.get('subtype_code') in ('basicweakness', 'weakness'):
        return True
    unsure = False
    for opt in cards[inv]['deck_options']:
        if opt.get('not'):
            continue
        a = option_allows(opt, c)
        if a:
            return 'limit' if opt.get('limit') else True
        if a is None:
            unsure = True
    return 'unsure' if unsure else False


PANEL_TOP = 55
# cards whose text changes deck size (from the tags package's card text)
DECK_SIZE_PLUS = {'07303': 5, '06167': 5, '12181': 5, '08031': 15, '09077': 10, '08046': -5}
VERSATILE = '06167'


def count_votes(c):
    """What one sighting says about the count. The stack height is reliable unless the stack is cut by
    the panel top; the badge templates can misread a renderer's slightly different badge, so a badge only
    adds to the stack's vote when it agrees, and decides alone only for cards at the top edge."""
    if c.get('count_how') == 'partial':
        return [(c['count'], 0.5)]
    badge, bscore, bmargin = c.get('badge') or [None, 0, 0]
    sure_badge = badge is not None and bscore >= 0.8 and bmargin >= 0.04
    at_top = c['box'][1] <= PANEL_TOP + 2
    if at_top:
        return [(badge, 1.0)] if sure_badge else []
    stack = c.get('stack') or 1
    return [(stack, 2.0 if sure_badge and badge == stack else 1.0)]


def deck_limit(code):
    c = cards[code]
    t = taboo_cards.get(code, {})
    return t.get('deck_limit') or c.get('deck_limit') or c.get('quantity') or 3


def accept(c):
    if c.get('count_how') == 'partial':
        return c['total'] >= 0.75
    return c['total'] >= 0.85 or (c['total'] >= 0.7 and c['margin'] >= 0.1)


# 1. assign frames to decks
#    a) certain: a signature card, the investigator card on screen, or cards only one investigator may take
#    b) a category total ("Asset 10") seen on only one deck's certain frames
#    c) the same cards at the same places as one deck's frames (a page only scrolls vertically)
#    d) the deck the commentator was last on
def tile_keys(f):
    return {(c['code'], round(c['box'][0] / 50)) for c in f['cards'] if accept(c)}


def header_keys(f):
    return {(h['label'], h['n']) for h in f.get('headers', [])}


decision = []
for f in data['frames']:
    codes = [c['code'] for c in f['cards'] if accept(c)]
    anchor = [i['code'] for i in f['investigators'] if i['code'] in invs]
    sig_owner = [inv for inv in invs for code in codes if code in req_codes(inv)]
    ok = [inv for inv in invs if all(legal(inv, code) for code in codes)] if codes else []
    if sig_owner:
        decision.append((sig_owner[0], 'signature'))
    elif anchor:
        decision.append((anchor[0], 'investigator'))
    elif codes and len(ok) == 1:
        decision.append((ok[0], 'legality'))
    elif not codes:
        decision.append((None, 'empty'))
    else:
        decision.append((None, 'open'))

SURE = ('signature', 'investigator', 'legality')
for _ in range(4):
    heads = {inv: set() for inv in invs}
    sure = {inv: set() for inv in invs}
    for f, (deck, why) in zip(data['frames'], decision):
        if deck and why in SURE + ('header', 'overlap'):
            heads[deck] |= header_keys(f)
            sure[deck] |= tile_keys(f)
    # a total both decks show (both "Event 12") tells nothing
    shared = set.intersection(*heads.values()) if heads else set()
    changed = False
    for i, f in enumerate(data['frames']):
        deck, why = decision[i]
        if why in SURE or why == 'empty':
            continue
        hk = header_keys(f) - shared
        by_head = [inv for inv in invs if hk & heads[inv]]
        # the other deck showing a different number for the same category rules it out too
        if len(by_head) == 1:
            if (deck, why) != (by_head[0], 'header'):
                decision[i] = (by_head[0], 'header'); changed = True
            continue
        keys = tile_keys(f)
        overlap = {inv: len(keys & sure[inv]) for inv in invs}
        best = max(invs, key=lambda inv: overlap[inv])
        strong = overlap[best] >= max(2, (len(keys) + 1) // 2)
        if strong and all(overlap[best] > overlap[o] for o in invs if o != best):
            if (deck, why) != (best, 'overlap'):
                decision[i] = (best, 'overlap'); changed = True
    if not changed:
        break

assigned = []
current = None
for f, (deck, why) in zip(data['frames'], decision):
    if deck:
        current = deck
        assigned.append((f, deck, why))
    elif why == 'empty':
        assigned.append((f, None, 'empty'))
    else:
        assigned.append((f, current, 'anchor'))


# 2. merge cards per deck
decks = {inv: collections.defaultdict(list) for inv in invs}
headers = {inv: collections.defaultdict(collections.Counter) for inv in invs}
low = []
for f, deck, why in assigned:
    if deck is None:
        continue
    for c in f['cards']:
        if not accept(c):
            low.append((f['t'], c['name'], c['total']))
            continue
        decks[deck][c['code']].append((c, c['total'], f['t']))
    for h in f.get('headers', []):
        headers[deck][h['label']][h['n']] += 1

TYPE_LABEL = {'asset': 'Asset', 'event': 'Event', 'skill': 'Skill', 'treachery': 'Treachery', 'enemy': 'Enemy'}
result = {}
print(f'== {name} {match["team"]} {match["round"]} investigators={invs}')
for f, deck, why in assigned:
    pass
print('frames:', ' '.join(f"{f['t']}:{(cards[d]['name'].split()[0] if d else '-')}/{w[0]}" for f, d, w in assigned))
for inv in invs:
    slots, problems, notes = {}, [], []
    for code, obs in decks[inv].items():
        votes = collections.Counter()
        for c, _, _ in obs:
            for n, weight in count_votes(c):
                votes[n] += weight
        limit = deck_limit(code)
        votes = collections.Counter({n: w for n, w in votes.items() if 1 <= n <= limit}) or collections.Counter({1: 1})
        pick = votes.most_common()
        slots[code] = pick[0][0]
        if len(pick) > 1:
            notes.append(f'count vote {cards[code]["name"]}: {[(n, round(w, 1)) for n, w in pick]}')
    # validation
    sigs = req_codes(inv)
    for s in sigs:
        if s not in slots and cards[s].get('subtype_code') is None:
            problems.append(f'signature not seen: {cards[s]["name"]}')
    deck_cards = {k: v for k, v in slots.items() if cards[k].get('subtype_code') not in ('weakness', 'basicweakness')}
    # permanent cards do not count toward deck size
    size = sum(v for k, v in deck_cards.items() if k not in sigs and not cards[k].get('permanent'))
    by_type = collections.Counter()
    for k, v in slots.items():
        by_type[TYPE_LABEL.get(cards[k]['type_code'], cards[k]['type_code'])] += v
    for label, cnt in headers[inv].items():
        shown = cnt.most_common(1)[0][0]
        # the header reader sometimes drops a digit ("Event 14" as "Event 1"): any reading that agrees is enough
        if label in ('Asset', 'Event', 'Skill') and by_type.get(label, 0) not in cnt:
            problems.append(f'{label}: header says {shown}, found {by_type.get(label, 0)}')
    xp = 0
    myriad_seen = set()
    for k, v in deck_cards.items():
        c = cards[k]
        base = (c.get('xp') or 0) + (taboo_cards.get(k, {}).get('xp') or 0)
        exc = c.get('exceptional') or taboo_cards.get(k, {}).get('exceptional')
        if c.get('myriad'):
            key = (c['name'], c.get('xp'))
            if key in myriad_seen: continue
            myriad_seen.add(key); xp += base * (2 if exc else 1)
        else:
            xp += base * v * (2 if exc else 1)
    illegal = [k for k in deck_cards if not legal(inv, k)]
    # Versatile: one other level 0 card from any class
    if VERSATILE in slots:
        lvl0 = [k for k in illegal if not cards[k].get('xp')]
        if len(lvl0) >= 1 and sum(slots[k] for k in lvl0[:1]) <= 2:
            illegal = [k for k in illegal if k != lvl0[0]]
    illegal = [cards[k]['name'] + f' ({cards[k].get("xp")})' for k in illegal]
    want = 30 + sum(DECK_SIZE_PLUS.get(k, 0) for k in slots)
    if size != want:
        problems.append(f'deck size {size} (want {want})')
    if xp > xp_limit:
        problems.append(f'xp {xp} > {xp_limit}')
    if illegal:
        problems.append(f'not legal by options: {illegal}')
    ok = not problems
    print(f'-- {cards[inv]["name"]}: size={size} xp={xp}/{xp_limit} types={dict(by_type)} headers={ {k: dict(v) for k, v in headers[inv].items()} } {"OK" if ok else "CHECK"}')
    for p in problems:
        print('   !', p)
    for n in notes:
        print('   ~', n)
    for k in sorted(slots, key=lambda k: (cards[k]['type_code'], cards[k]['name'])):
        o = decks[inv][k]
        print(f'   {slots[k]}x {cards[k]["name"]} ({cards[k].get("xp")}) [{k}] seen={len(o)} min_score={min(x[1] for x in o):.3f}')
    result[inv] = dict(slots=slots, size=size, xp=xp, problems=problems, notes=notes, headers={k: dict(v) for k, v in headers[inv].items()})
if low:
    print('low-score tiles skipped:', low[:12])
json.dump(dict(name=name, investigators=invs, decks=result,
               assignment=[(f['t'], d, w) for f, d, w in assigned]),
          open(os.path.join(os.path.dirname(frames_path), 'decks.json'), 'w'), indent=1)
