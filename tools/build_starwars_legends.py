"""Build the Star Wars Legends chapter files (data/c401.json to c407.json) from tools/starwars_legends_cbro.txt.

Source: Comic Book Reading Orders, Star Wars (Dark Horse) Reading Order
https://comicbookreadingorders.com/other/star-wars-dark-horse-reading-order/ (pulled Nov. 29, 2026).
Each chapter is one of the site's seven era sections.

Marvel's original Star Wars series (1977-86, plus #108 from 2019), its three Annuals and the 1983 Return of the Jedi
adaptation aren't on that list. They're slotted in by Wookieepedia's Timeline of Legends media
(https://starwars.fandom.com/wiki/Timeline_of_Legends_media, pulled Nov. 29, 2026; tools/starwars_legends_wookieepedia.txt):
each Marvel issue goes right after the nearest Dark Horse comic that comes before it on that timeline.
Wookieepedia has no Marvel app ids for them, so they carry 0 (no link).

Dump format, one line each:
  S|section name
  N|note text
  I|title|kind|year|in-universe marker or note|Marvel app viewer id|g when a new block starts

Rows match the canon chapters (see tools/build_starwars.py):
  ["a", series line, arc name, publication years, viewer id of the first issue, galactic year]
  ["n", note]
  ["i", number, title, "", "", character id, writer ids, viewer id (0 = no Marvel app link)]

Usage: python3 tools/build_starwars_legends.py
"""
import json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, 'data')
SRC = os.path.join(ROOT, 'tools', 'starwars_legends_cbro.txt')
WOOK = os.path.join(ROOT, 'tools', 'starwars_legends_wookieepedia.txt')
# On-sale years from Wookieepedia's Star Wars (1977) page.
MARVEL_YEARS = {**{n: '1977' for n in range(1, 10)}, **{n: '1978' for n in range(10, 22)}, **{n: '1979' for n in range(22, 34)},
                **{n: '1980' for n in range(34, 46)}, **{n: '1981' for n in range(46, 58)}, **{n: '1982' for n in range(58, 70)},
                **{n: '1983' for n in range(70, 82)}, **{n: '1984' for n in range(82, 94)}, **{n: '1985' for n in range(94, 105)},
                **{n: '1986' for n in range(105, 108)}, 108: '2019'}
ANNUAL_YEARS = {1: '1979', 2: '1982', 3: '1983'}
MARVEL_NOTE = "Marvel's original Star Wars series (1977-86) starts here. Its issues are placed by Wookieepedia's Legends timeline, so they weave in and out of the Dark Horse books from here to the New Republic."


def norm(t):
    t = t.replace('\u2019', "'").lower()
    t = re.sub(r'\(\d{4}\)', ' ', t); t = re.sub(r'^star wars: ', '', t)
    t = re.sub(r'[:\u2014\u2013\-,.!?]', ' ', t); t = t.replace('#', ' ')
    return re.sub(r'\s+', ' ', t).strip()


def marvel_item(title):
    m = re.match(r'Star Wars \(1977\) (\d+)\b', title)
    if m: n = int(m[1]); return f'Star Wars (1977) #{n}', MARVEL_YEARS[n]
    m = re.match(r'Star Wars Annual \(1977\) (\d+)\b', title)
    if m: n = int(m[1]); return f'Star Wars Annual (1977) #{n}', ANNUAL_YEARS[n]
    m = re.match(r'Return of the Jedi (\d)\b', title)
    if m: return f'Return of the Jedi (1983) #{m[1]}', '1983' if m[1] == '1' else ''
    return None


# Wookieepedia names the site doesn't use.
ALIAS = {"the bounty hunters scoundrel's wages": 'the bounty hunters 2', 'the bounty hunters aurra sing': 'the bounty hunters 1',
         'the bounty hunters kenix kil': 'the bounty hunters 3'}


def weave(lines):
    """Insert the Marvel issues into the site's list, following Wookieepedia's order.
    Anchors are Dark Horse issues in the same era section. The site and Wookieepedia don't always agree on
    the order of the Dark Horse books, so only the longest run of anchors that both put in the same order
    counts; each Marvel issue goes after the last of those that Wookieepedia lists before it."""
    sec_of, cur, key_at, sec_start = [], None, {}, {}
    for k, line in enumerate(lines):
        p = line.split('|')
        if p[0] == 'S': cur = SECTION[p[1]]; sec_start[cur] = k
        sec_of.append(cur)
        if p[0] == 'I': key_at.setdefault(norm(p[1]), k)
    WSEC = {'Rebe': 404, 'New ': 405}
    events = []  # (section, 'a', site index) or (section, 'm', item)
    for line in open(WOOK, encoding='utf-8'):
        era, _, title = line.rstrip('\n').split('|', 2)
        sec = WSEC.get(era)
        mi = marvel_item(title)
        if mi:
            assert sec, title; events.append((sec, 'm', mi)); continue
        clean = title.replace(' \u2020', '').replace(' \u2021', '')
        m = re.match(r'^(.+?\s\d+)\b', clean)  # keep "Series 12", drop Wookieepedia's notes after it
        nk = norm(m[1] if m else re.sub(r'\s(?:Comic adaptation|Partial adaptation|Set |Starts |Reprints|Abridged|Adapts|Framing|Frame |Occurs |One |Issues |Month |Several |The New Essential).*$', '', clean))
        nk = ALIAS.get(nk, nk)
        k = key_at.get(nk, key_at.get(nk + ' 1'))  # one-shots have no number on Wookieepedia
        if k is not None and sec and sec_of[k] == sec: events.append((sec, 'a', k))
    keep = set()
    for sec in set(e[0] for e in events):  # longest increasing run of anchors, per section
        A = [e[2] for e in events if e[0] == sec and e[1] == 'a']
        best, prev = [1] * len(A), [-1] * len(A)
        for i in range(len(A)):
            for j in range(i):
                if A[j] < A[i] and best[j] + 1 > best[i]: best[i], prev[i] = best[j] + 1, j
        i = max(range(len(A)), key=lambda x: best[x]) if A else -1
        while i >= 0: keep.add(A[i]); i = prev[i]
    after, anchor = {}, {}
    for sec, kind, v in events:
        if kind == 'a':
            if v in keep: anchor[sec] = v
        else: after.setdefault(anchor.get(sec, sec_start[sec]), []).append(v)
    out, first = [], True
    for k, line in enumerate(lines):
        out.append(line)
        for t, y in after.get(k, []):
            if first: out.append('N|' + MARVEL_NOTE); first = False
            out.append(f'I|{t}||{y}||0|g')
    print('woven in', sum(len(v) for v in after.values()), 'Marvel issues')
    return out

URL = 'https://comicbookreadingorders.com/other/star-wars-dark-horse-reading-order/'

# Darth Maul: Son of Dathomir is canon, and Longbox already has it in Star Wars Chapter 2 (Fall of the Jedi).
# It stays out of Legends so it only gets checked off once; a note marks the spot. (Kyle's app, Nov. 29, 2026.)
SKIP_SERIES = {'Darth Maul: Son of Dathomir'}
SKIP_NOTE = 'Darth Maul: Son of Dathomir #1-4 goes here. It is still canon, so Longbox keeps it in Star Wars Chapter 2: Fall of the Jedi.'
# A name slip on the site, fixed here: the series is Dark Times. Flagged to Kyle on Nov. 29, 2026.
FIX_SERIES = {'Dark Time: Blue Harvest': 'Dark Times: Blue Harvest'}

# (id, section on the site, colors, summary)
CHAP = [
 (401, 'Before the Republic', ['#2b1a3a', '#c9a0ff'],
  "Tens of thousands of years before the movies, the first Force users live on the planet Tython. Dawn of the Jedi follows the Je'daii order as an empire from beyond their system finds them."),
 (402, 'Old Republic', ['#3a1206', '#ff8a3d'],
  "Thousands of years before the Empire, the Jedi and the Sith fight the wars that shape everything after them. Tales of the Jedi opens the era, Knights of the Old Republic follows a Padawan on the run and Jedi vs. Sith closes it at the Battle of Ruusan."),
 (403, 'Rise of the Empire', ['#14223a', '#6fa8ff'],
  "The prequel years and the dark stretch after them. Dark Horse's Republic series runs alongside the movies and the Clone Wars, and Dark Times and Purge follow the Jedi who survived with Darth Vader on their trail."),
 (404, 'Rebellion', ['#3a0a0a', '#ff4d4d'],
  "The original trilogy years. Marvel's original Star Wars series runs through the whole stretch alongside Dark Horse's Empire and Rebellion, and Shadows of the Empire covers the year before Return of the Jedi."),
 (405, 'New Republic', ['#0f2a2a', '#4fd1c5'],
  "The war is won, but the Empire isn't finished. Grand Admiral Thrawn takes command of what's left of the Imperial fleet in the Thrawn Trilogy adaptations, and Dark Empire raises a threat even bigger than his."),
 (406, 'New Jedi Order', ['#1f2a0a', '#a3d14f'],
  "Twenty-five years after A New Hope, the Yuuzhan Vong invade from outside the galaxy and start the bloodiest war the heroes have ever fought."),
 (407, 'Legacy', ['#2a0a1a', '#ff5fa2'],
  "More than a century after the movies, a new Sith order has taken over the Empire. Cade Skywalker, a descendant of Luke, would rather be a bounty hunter than a Jedi."),
]
SECTION = {'Before the Republic': 401, 'Old Republic Era': 402, 'Rise of the Empire Era': 403, 'Rebellion Era': 404,
           'New Republic Era': 405, 'New Jedi Order Era': 406, 'Legacy Era': 407}

# Lead character, team or series family, for the character stats.
LEAD = {'Star Wars (1977)': 'Star Wars', 'Star Wars Annual (1977)': 'Star Wars', 'Return of the Jedi (1983)': 'Star Wars', 'Star Wars: Republic': 'Republic', 'Jedi: The Dark Side': 'Qui-Gon Jinn', 'Qui-Gon and Obi-Wan': 'Obi-Wan Kenobi',
        'Jedi Council': 'Mace Windu', 'Jango Fett': 'Jango Fett', 'Zam Wesell': 'Zam Wesell', 'Starfighter': 'Nym',
        'Blood Ties': 'Boba Fett', 'Jedi Quest': 'Anakin Skywalker', 'The Thrawn Trilogy': 'Thrawn', 'Dark Empire II': 'Dark Empire',
        'Crimson Empire II': 'Crimson Empire', 'Crimson Empire III': 'Crimson Empire', 'Star Wars: Union': 'Luke Skywalker',
        'Star Wars: Chewbacca': 'Chewbacca', 'Star Wars: Invasion': 'Invasion', 'Legacy Vol. 2': 'Cade Skywalker', 'Legacy': 'Cade Skywalker',
        'Knights of the Old Republic': 'Zayne Carrick', 'X-Wing': 'Rogue Squadron', 'Mara Jade': 'Mara Jade', 'Droids Special': 'Droids',
        'Jedi Academy': 'Luke Skywalker', 'Empire’s End': 'Dark Empire', 'Splinter of the Mind’s Eye': 'Luke Skywalker',
        'Vader’s Quest': 'Darth Vader', 'Shadows of the Empire': 'Shadows of the Empire', 'Darth Vader': 'Darth Vader',
        'Jedi vs. Sith': 'Jedi vs. Sith', 'Knight Errant': 'Kerra Holt', 'Lost Tribe of the Sith': 'Lost Tribe of the Sith',
        'The Star Wars': 'The Star Wars', 'Star Wars': 'Star Wars', 'Obsession': 'Obi-Wan Kenobi', 'General Grievous': 'General Grievous',
        'Purge': 'Purge', 'Dark Times': 'Dark Times', 'Agent of the Empire': 'Jahan Cross', 'River of Chaos': 'Leia Organa',
        'Rebel Heist': 'Rebel Heist', 'Shadow Stalker': 'Shadow Stalker', 'Tales from Mos Eisley': 'Tales from Mos Eisley'}


def lead(series):
    s = series
    if s in LEAD: return LEAD[s]
    if s.startswith('Darth Vader and'): return 'Darth Vader'
    head = s.split(':')[0]
    if head in LEAD: return LEAD[head]
    if s.startswith('Jedi: '): return s[6:]          # Jedi: Mace Windu -> Mace Windu
    if head == 'Star Wars Adventures': return 'Star Wars Adventures'
    if head.startswith('Droids'): return 'Droids'
    return re.sub(r'\s+(II|III|Vol\. \d+)$', '', head)


def gal(text):
    m = re.match(r'([\d,]+) (BBY|ABY)', text or '')
    return None if not m else (-int(m[1].replace(',', '')) if m[2] == 'BBY' else int(m[1].replace(',', '')))


def fmt_gal(a, b):
    f = lambda y: f'{abs(y):,} ' + ('BBY' if y < 0 else 'ABY')
    if a == b: return f(a)
    if (a < 0) == (b < 0) and a != 0 and b != 0: return f'{abs(a):,}-{abs(b):,} ' + ('BBY' if a < 0 else 'ABY')
    if a == 0: return f'0-{b:,} ABY'
    return f'{f(a)}-{f(b)}'


def series_of(t): return re.sub(r'\s+#\d+$', '', t)
def num_of(t): return int(re.search(r'#(\d+)$', t)[1])


def main():
    meta = json.load(open(os.path.join(DATA, 'meta.json')))
    chars = meta['characters']
    cid = lambda name: chars.index(name) if name in chars else (chars.append(name) or len(chars) - 1)

    secs, cur, pend, galnow = {}, None, [], None
    for line in weave(open(SRC, encoding='utf-8').read().rstrip('\n').split('\n')):
        p = line.split('|')
        if p[0] == 'S':
            cur = secs.setdefault(SECTION[p[1]], {'blocks': [], 'marks': []}); continue
        if p[0] == 'N':
            if cur is not None: pend.append(p[1])
            continue
        title = p[1]
        ser = FIX_SERIES.get(series_of(title), series_of(title)); title = ser + ' #' + str(num_of(title))
        mark, extra = p[4], ''
        if '. ' in mark: mark, extra = mark.split('. ', 1)
        g = gal(mark)
        if g is not None: galnow = g; cur['marks'].append(g)
        if ser in SKIP_SERIES:
            if num_of(title) == 1: pend.append(SKIP_NOTE)
            continue
        new = p[6] == 'g' or bool(pend) or not cur['blocks'] or cur['blocks'][-1]['series'] != ser
        if new:
            cur['blocks'].append({'series': ser, 'gal': galnow, 'iss': [], 'notes': pend}); pend = []
        cur['blocks'][-1]['iss'].append((title, p[3], int(p[5]) if p[5] else 0))

    out_ch = []
    for sid, name, colors, summ in CHAP:
        sec, rows, n, yprev = secs[sid], [], 0, ''
        for b in sec['blocks']:
            nums = [num_of(t) for t, _, _ in b['iss']]
            line = b['series'] + ' #' + (str(nums[0]) if len(nums) == 1 else f'{nums[0]}-{nums[-1]}')
            ys = sorted({y for _, y, _ in b['iss'] if y})
            years = ys[0] if len(ys) == 1 else f'{ys[0]} to {ys[-1]}' if ys else yprev
            yprev = years or yprev
            rows.append(['a', line, '', years, b['iss'][0][2], b['gal']])
            rows += [['n', x] for x in b['notes']]
            c = cid(lead(b['series']))
            for t, _, vid in b['iss']:
                n += 1; rows.append(['i', n, t, '', '', c, [], vid])
        mk = sec['marks']
        json.dump(rows, open(os.path.join(DATA, f'c{sid}.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
        out_ch.append({'id': sid, 'num': sid - 400, 'name': name, 'years': fmt_gal(min(mk), max(mk)), 'summary': summ, 'total': n,
                       'url': URL, 'colors': colors, 'era': 'swl'})
        print(sid, name, out_ch[-1]['years'], n, sum(1 for r in rows if r[0] == 'i' and not r[7]), 'without a link')

    path = os.path.join(DATA, 'chapters.json')
    allc = [x for x in json.load(open(path)) if x.get('era') != 'swl'] + out_ch
    json.dump(allc, open(path, 'w'), ensure_ascii=False, separators=(',', ':'))
    json.dump(meta, open(os.path.join(DATA, 'meta.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    print('characters now', len(chars), 'issues', sum(c['total'] for c in out_ch))


main()
