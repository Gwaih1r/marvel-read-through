"""Build the Energon Universe and Massive-Verse, two single-chapter universes, from the Continuity Guide's pages.
Input: tools/cogu_indie.txt, a dump of window.CG_PAGE on continuityguide.net/energon-universe and /massive-verse taken
Dec. 22, 2026 (checked against the live pages by hash). One line per element:
  @@PAGE <slug>   a guide page          #   a new guide entry (one card on the site)
  s <name>        the entry's series    d   release dates for the entry
  t <title>       arc title             l   a series line; note, n (issue count) and url belong to the line above them
  ? issues <json> an entry that keeps its lines under another key (The Catalyst War)
  c <text>        the guide's collected-edition note, left out here; the ones that affect reading are in NOTES
Output: data/c901.json and data/c911.json, their totals in data/chapters.json and their lead characters in data/meta.json.
Check marks are keyed by issue number. When the guide adds entries at the end, rerun this from a fresh dump. If it adds or moves
anything earlier, carry the reads over first (tools/guide_update_2026_12_01.py is the pattern).
Usage: python3 tools/build_indie.py"""
import json, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
URL = 'https://www.continuityguide.net/'
CHAPTERS = {
    'energon-universe': {'id': 901, 'num': 1, 'name': 'Energon Universe', 'years': '2023-2027',
        'summary': "Void Rivals looks like a story about two enemy pilots stranded together, until it opens the door to a shared universe. Transformers and G.I. Joe start over from scratch here, so you don't need any history with either one.",
        'total': 0, 'url': URL + 'energon-universe', 'colors': ['#1c0a2e', '#ff4fc3'], 'era': 'en'},
    'massive-verse': {'id': 911, 'num': 1, 'name': 'Massive-Verse', 'years': '2014-2026',
        'summary': "Kyle Higgins' superhero universe, which grew out of Radiant Black. A struggling writer moves back in with his parents and finds a power that fell out of the sky, and a whole line of new heroes follows.",
        'total': 0, 'url': URL + 'massive-verse', 'colors': ['#0a0d1c', '#3ec7ff'], 'era': 'mv'},
}
# Notes that change how you read an issue, keyed by the series line they follow. Reworded from the guide.
NOTES = {
    'C.O.W.L. (2014) #1-6': "#6 is a comic from inside the story's world. It's optional and isn't in the trade.",
    'Shift (2023) #1': 'Only came out as a single issue.',
    'Radiant Black: The Story So Far (2025) #1': "Free to read on Image Comics' site.",
    'Rogue Sun: The Story So Far (2025) #1': "Free to read on Image Comics' site.",
}
# The guide lists the 2025 special twice: its first story here, the other two after Void Rivals #18. It's one comic, so it's one check mark.
TWICE = {'Energon Universe 2025 Special #1': ('Read only the first story for now. The other two come after Void Rivals #18.',
                                              'Go back to Energon Universe 2025 Special #1 here for its other two stories.')}
SPECIAL_CHAR = {'Rom Special': 'Rom', 'Inferno Girl Red: Book One': 'Inferno Girl Red', 'Inferno Girl Red: Book Two': 'Inferno Girl Red',
                'Radiant Black: The Story So Far': 'Radiant Black', 'Rogue Sun: The Story So Far': 'Rogue Sun'}

META = json.load(open(f'{ROOT}/data/meta.json')); CH = META['characters']
def cid(series):
    s = re.sub(r'\s*\(\d{4}\)$', '', series)
    name = 'Energon Universe' if s.startswith('Energon Universe') else SPECIAL_CHAR.get(s, s)
    if name not in CH: CH.append(name)
    return CH.index(name)

def numbers(lo, hi, n):
    """Issue numbers in a range. A count bigger than the whole numbers allow means the .5 issues are in it (Radiant Black #25-30.5)."""
    lo, hi = float(lo), float(hi or lo)
    step = .5 if n and n != hi - lo + 1 else 1
    out = [lo + step * i for i in range(int((hi - lo) / step) + 1)]
    if n and len(out) != n: raise SystemExit(f'{lo}-{hi} should hold {n} issues, not {len(out)}')
    return [f'{x:g}' for x in out]

pages, cur = {}, None
for line in open(f'{ROOT}/tools/cogu_indie.txt', encoding='utf-8').read().splitlines():
    if line.startswith('@@PAGE '): cur = pages.setdefault(line[7:], []); continue
    if line == '#': cur.append({'dates': '', 'lines': []}); title = ''; continue
    k, _, v = line.partition(' ')
    e = cur[-1]
    if k == 'd': e['dates'] = v
    elif k == 't': title = v
    elif k == 'l': e['lines'].append({'title': title, 'label': v}); title = ''
    elif k in ('n', 'url', 'note'): e['lines'][-1][k] = v
    elif k == '?': e['lines'] += json.loads(v.partition(' ')[2])
    elif k not in ('s', 'c'): raise SystemExit('Unknown line: ' + line)

chs = [c for c in json.load(open(f'{ROOT}/data/chapters.json')) if c['id'] not in {x['id'] for x in CHAPTERS.values()}]
for slug, ch in CHAPTERS.items():
    rows, n, seen = [], 0, set()
    for e in pages[slug]:
        first = True
        for l in e['lines']:
            label = l['label'].replace('’', "'")
            if label in TWICE and label in seen: rows.append(['n', TWICE[label][1]]); continue
            seen.add(label)
            m = re.match(r'^(.*?) #([\d.]+)(?:-([\d.]+))?$', label)
            rows.append(['a', label, l.get('title', '').replace('’', "'"), e['dates'] if first else '', l.get('url', '')]); first = False
            note = TWICE[label][0] if label in TWICE else NOTES.get(label, '')
            if note: rows.append(['n', note])
            c = cid(m[1])
            for x in numbers(m[2], m[3], int(l.get('n', 0))):
                n += 1; rows.append(['i', n, f'{m[1]} #{x}', '', '', c, []])
    titles = [r[2] for r in rows if r[0] == 'i']
    if len(titles) != len(set(titles)): raise SystemExit('An issue appears twice in ' + slug)
    ch['total'] = n; chs.append(ch)
    json.dump(rows, open(f"{ROOT}/data/c{ch['id']}.json", 'w'), ensure_ascii=False, separators=(',', ':'))
    print(ch['id'], ch['name'], n, 'issues,', len(pages[slug]), 'guide entries')
json.dump(chs, open(f'{ROOT}/data/chapters.json', 'w'), ensure_ascii=False, separators=(',', ':'))
json.dump(META, open(f'{ROOT}/data/meta.json', 'w'), ensure_ascii=False, separators=(',', ':'))
