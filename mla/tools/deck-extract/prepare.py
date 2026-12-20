"""Make the inputs the other scripts read, from the package's own data.

usage: prepare.py <season number> <work dir>

<work dir>/yt must hold the playlist's info JSON (yt-dlp --skip-download --write-info-json
-o "%(playlist_index)02d-%(id)s.%(ext)s" <playlist>). Writes:
  <work dir>/pool.json     pool card codes with name, level, class and type
  <work dir>/matches.json  video file name -> team, round, XP limit and who played which investigator
  <work dir>/ref/codes.txt the codes whose arkham.build images step 1 downloads
"""
import sys, os, json, glob

season, work = sys.argv[1], sys.argv[2]
here = os.path.dirname(os.path.abspath(__file__))
data = os.path.join(here, '..', '..', 'data')
cards_path = os.path.join(here, '..', '..', '..', 'starter', 'src', 'lib', 'data', 'cards.json')
cards = {c['code']: c for c in json.load(open(cards_path))}
pool = json.load(open(os.path.join(data, f'season-{season}-pool.json')))['cards']
results = json.load(open(os.path.join(data, f'season-{season}-results.json')))
xp_of = {m['id']: m['xp'] for m in json.load(open(os.path.join(data, f'season-{season}-db.json')))['matches']}

index = {}
for p in pool:
    c = cards[p['code']]
    index[p['code']] = dict(name=c['name'], xp=c.get('xp'), type=c['type_code'], sub=c.get('subtype_code'), q=p['quantity'],
                            faction=[f for f in (c.get('faction_code'), c.get('faction2_code'), c.get('faction3_code')) if f])
os.makedirs(os.path.join(work, 'ref'), exist_ok=True)
json.dump(index, open(os.path.join(work, 'pool.json'), 'w'), indent=0)
open(os.path.join(work, 'ref', 'codes.txt'), 'w').write('\n'.join(sorted(index)) + '\n')

by_video = {}
for r in results:
    v = by_video.setdefault(r['video'], dict(team=r['team'], matches=[], players=[[p['player'], p['investigator']] for p in r['players']]))
    v['matches'].append(r['match'])
matches = {}
for video, v in by_video.items():
    found = glob.glob(os.path.join(work, 'yt', f'*-{video}.info.json'))
    if not found:
        print('no info json for', video)
        continue
    name = os.path.basename(found[0])[:-len('.info.json')]
    rnd = v['matches'][0] if len(v['matches']) == 1 else 'finals'
    matches[name] = dict(team=v['team'], round=rnd, xp=max(xp_of[m] for m in v['matches']), players=v['players'])
json.dump(matches, open(os.path.join(work, 'matches.json'), 'w'), indent=1)
print(f'{len(index)} pool cards, {len(matches)} videos')
