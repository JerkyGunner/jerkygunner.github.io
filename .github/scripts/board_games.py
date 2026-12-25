"""Fill in BoardGameGeek details for games added on the board games page.

Reads the newest games from the public list in Firestore. Any without an entry in
board-games/games.json is looked up by its BoardGameGeek id, or by name in
board-games/names.json, and its details and cover are saved for the page to show.
Also refreshes names.json (used for the page's suggestions) once a week.
"""
import csv, datetime, io, json, math, re, unicodedata, urllib.request
from pathlib import Path

DIR = Path(__file__).resolve().parents[2] / 'board-games'
FIRESTORE = 'https://firestore.googleapis.com/v1/projects/jg-tools-384cb/databases/(default)/documents'
RANKS = 'https://raw.githubusercontent.com/beefsack/bgg-ranking-historicals/master/{}.csv'
BGG = 'https://api.geekdo.com/api/{}?objectid={}&objecttype=thing'


def get(url, body=None):
    req = urllib.request.Request(url, data=body and json.dumps(body).encode(), headers={'User-Agent': 'board-game-shelf', 'Content-Type': 'application/json'})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read()


def norm(s):
    """Same rule as norm() in index.html: ignore case, accents, punctuation and a leading The."""
    s = unicodedata.normalize('NFD', s.lower()).replace('&', ' and ')
    s = ''.join(c for c in s if not unicodedata.combining(c))
    return re.sub(r'^the ', '', ' '.join(re.sub(r'[\W_]+', ' ', s).split()))


def load_names():
    """[id, name, year, popularity] per ranked game, sorted by id so weekly changes stay small."""
    path, today = DIR / 'names.json', datetime.date.today()
    old = json.loads(path.read_text()) if path.exists() else {'date': '2000-01-01', 'games': []}
    if (today - datetime.date.fromisoformat(old['date'])).days < 7:
        return old['games']
    for back in range(8):
        try:
            text = get(RANKS.format(today - datetime.timedelta(back))).decode()
        except OSError:
            continue
        games = sorted([int(r['ID']), r['Name'], int(r['Year'] or 0), round(math.log2(int(r['Users rated'] or 0) + 1))] for r in csv.DictReader(io.StringIO(text)))
        if len(games) < 10000:
            continue
        rows = ',\n'.join(json.dumps(g, ensure_ascii=False, separators=(',', ':')) for g in games)
        path.write_text('{"date":"%s","games":[\n%s\n]}\n' % (today, rows))
        return games
    print('::warning::Could not refresh the list of game names')
    return old['games']


def added_games():
    """The 20 newest games added on the page. Games from the first import have no `added`."""
    rows = json.loads(get(FIRESTORE + ':runQuery', {'structuredQuery': {
        'from': [{'collectionId': 'games'}], 'orderBy': [{'field': {'fieldPath': 'added'}, 'direction': 'DESCENDING'}], 'limit': 20}}))
    for r in rows:
        if 'document' in r:
            yield {k: next(iter(v.values())) for k, v in r['document'].get('fields', {}).items()}


def counts(votes, most):
    """Merge player counts into ranges: 2–4, 6. Votes for more than the box allows are dropped."""
    out = []
    for v in sorted((v for v in votes if v['max'] is not None or not most or v['min'] <= most), key=lambda v: v['min']):
        if out and out[-1][1] is not None and v['min'] == out[-1][1] + 1:
            out[-1][1] = v['max']
        else:
            out.append([v['min'], v['max']])
    return ', '.join(f'{a}+' if b is None else str(a) if a == b else f'{a}–{b}' for a, b in out)


def details(name, bgg):
    item = json.loads(get(BGG.format('geekitems', bgg)))['item']
    polls = json.loads(get(BGG.format('dynamicinfo', bgg)))['item'].get('polls') or {}
    votes, most = polls.get('userplayers') or {}, int(item['maxplayers'] or 0)
    lo, hi = int(item['minplaytime'] or 0), int(item['maxplaytime'] or 0)
    out = {'name': name, 'bgg': bgg}
    thumb = (item.get('images') or {}).get('previewthumb')
    if thumb:
        pic = get(thumb)
        cover = f'covers/{bgg}.' + ('png' if pic.startswith(b'\x89PNG') else 'jpg')
        (DIR / cover).write_bytes(pic)
        out['cover'] = cover
    return out | {
        'players': counts(votes.get('recommended') or [], most), 'best': counts(votes.get('best') or [], most),
        'votes': int(votes.get('totalvotes') or 0),
        'time': '' if not hi else f'{hi} min' if lo in (0, hi) else f'{lo}–{hi} min', 'timeMax': hi,
        'weight': round(float((polls.get('boardgameweight') or {}).get('averageweight') or 0), 2)}


def main():
    names, path = load_names(), DIR / 'games.json'
    have, new = json.loads(path.read_text()), []
    for g in added_games():
        name, bgg = g.get('name', ''), int(g.get('bgg') or 0)
        if g.get('removed') or g.get('base') or g.get('cover') or not name:
            continue
        if any(x['bgg'] == bgg if bgg else x['name'].lower() == name.lower() for x in have + new):
            continue
        if not bgg:
            same = [n for n in names if norm(n[1]) == norm(name)]
            if not same:
                print(f'::warning::No BoardGameGeek game is called {json.dumps(name)}')
                continue
            bgg = max(same, key=lambda n: n[3])[0]
        try:
            new.append(details(name, bgg))
            print('Added', new[-1])
        except (OSError, ValueError, KeyError, TypeError) as e:
            print(f'::warning::Could not get details for BoardGameGeek game {bgg}: {e!r}')
    if new:
        rows = sorted(have + new, key=lambda x: x['name'].lower())
        path.write_text('[\n' + ',\n'.join(json.dumps(x, ensure_ascii=False) for x in rows) + '\n]\n')


if __name__ == '__main__':
    main()
