"""Build the Star Wars chapter files (data/c301.json to c312.json) from tools/starwars_cbro.txt.

Source: Comic Book Reading Orders, Star Wars (Marvel) Reading Order
https://comicbookreadingorders.com/other/star-wars-marvel-reading-order/ (pulled Nov. 29, 2026).
The site gives one long list. The twelve chapter breaks are Longbox's own (Kyle approved them Nov. 29, 2026).

Dump format, one line each:
  N|note text
  I|title|kind (limited, oneshot or blank)|year|in-universe marker or note|Marvel app viewer id|g when a new block starts

Rows written:
  ["a", series line, arc name, publication years, viewer id of the first issue, galactic year]
  ["n", note]
  ["i", number, title, "", "", character id, writer ids, viewer id (0 = no Marvel app link)]
Galactic years are negative for BBY and positive for ABY.

Usage: python3 tools/build_starwars.py
"""
import json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, 'data')
SRC = os.path.join(ROOT, 'tools', 'starwars_cbro.txt')
URL = 'https://comicbookreadingorders.com/other/star-wars-marvel-reading-order/'

# Name slips on the site, fixed here. Darth Maul (2017) is one five-issue series, and the 2018 Annual #4
# belongs to the 2015 Star Wars series like Annuals #1 to #3. Flagged to Kyle on Nov. 29, 2026.
FIX = {'Darth Maul #5': 'Star Wars: Darth Maul #5', 'Star Wars Annual #4': 'Star Wars Vol. 2 Annual #4'}

# (id, number, name, galactic years, first issue title, colors, chapter start in galactic years, summary)
CHAP = [
 (301, 1, 'The High Republic', '382-232 BBY', 'The High Republic: The Blade #1', ['#7a5a12', '#f2c94c'], -382,
  "Centuries before the movies, the Jedi are at the height of their power and the Republic is pushing into the frontier. The Blade goes back to the era's early days, and then the Jedi of Starlight Beacon run into the Nihil, raiders who want the Outer Rim for themselves."),
 (302, 2, 'Fall of the Jedi', '42-20 BBY', 'Mace Windu Vol. 2 #1', ['#1d3a6b', '#5aa9ff'], -42,
  "The prequel era. Obi-Wan and Anakin start out as master and apprentice, Darth Maul works the edges of the galaxy and the Clone Wars drag the Jedi into a war they were never built to fight."),
 (303, 3, 'Reign of the Empire', '19-0 BBY', 'Darth Vader Vol. 2 #1', ['#2b2f36', '#9aa4b2'], -19,
  "The Republic is gone and Darth Vader is still finding out what the Emperor wants from him. Han and Lando scrape by on the edges of the Empire while the first sparks of the Rebellion catch, right up to the theft of the Death Star plans."),
 (304, 4, 'Vader Down', '0 ABY', 'Princess Leia #1', ['#5a0e12', '#e53935'], 0,
  "Picks up right after A New Hope. Luke and the Rebels take the fight to the Empire in the new Star Wars series while Darth Vader hunts the pilot who destroyed the Death Star, and the two books finally collide."),
 (305, 5, 'Screaming Citadel', '0-3 ABY', 'Doctor Aphra #1', ['#3b1450', '#c06bff'], 0,
  "Doctor Aphra gets her own book, and the rogue archaeologist pulls Luke into a trip to the Screaming Citadel. The rest of the chapter is mostly Aphra digging herself deeper."),
 (306, 6, 'Target Vader', '0-3 ABY', 'Star Wars Vol. 2 #38', ['#4a1a08', '#ff7a2b'], 0,
  "Kieron Gillen takes over Star Wars and walks the Rebellion toward The Empire Strikes Back. Beilert Valance goes after the biggest bounty in the galaxy, and Yoda gets a series of his own."),
 (307, 7, 'War of the Bounty Hunters', '3-4 ABY', 'Star Wars Vol. 3 #1', ['#3d2c0a', '#d8a33a'], 3,
  "Starts right after The Empire Strikes Back. The main books relaunch, and every hunter in the galaxy goes after Boba Fett and the frozen Han Solo he's carrying."),
 (308, 8, 'Crimson Reign', '3-4 ABY', 'Crimson Reign #1', ['#5c0a1e', '#ff3d6e'], 3,
  "Qi'ra steps out of the shadows, and Crimson Dawn puts its plan into motion. The fallout spreads to every book in the line."),
 (309, 9, 'Hidden Empire', '3-4 ABY', 'Hidden Empire #1', ['#1a1030', '#8f7bff'], 3,
  "The last part of Charles Soule's Qi'ra trilogy plays out alongside the main books as the Rebellion regroups."),
 (310, 10, 'Dark Droids', '3-4 ABY', 'Dark Droids #1', ['#0a2a1c', '#3ddc84'], 3,
  "Something is spreading through the galaxy's droids, and the line's next event pulls in every book. The chapter closes on Return of the Jedi with a run of one-shots set around the battle."),
 (311, 11, 'Shattered Empire', '4-11 ABY', 'Journey to Star Wars: The Force Awakens: Shattered Empire #1', ['#3a2a14', '#e0b26b'], 4,
  "The Emperor is dead, but the Empire isn't finished. Shattered Empire follows the Rebels in the days after Endor, the Battle of Jakku books fight it out to the end and The Mandalorian and Ahsoka fill in the years after."),
 (312, 12, 'Rise of Kylo Ren', '34-35 ABY', 'The Rise of Kylo Ren #1', ['#2a0606', '#ff2d2d'], 34,
  "The sequel era. Ben Solo becomes Kylo Ren, Poe Dameron flies for the Resistance and the movie adaptations carry the story through The Rise of Skywalker."),
]

# Crossovers that share one arc card and one rating, by first and last issue. Each matches the event's
# published reading order: Vader Down (2015-16), The Screaming Citadel (2017), War of the Bounty Hunters (2021).
EVENTS = [('Vader Down', 'Star Wars: Vader Down #1', 'Star Wars Vol. 2 #15'),
          ('The Screaming Citadel', 'Star Wars: The Screaming Citadel #1', 'Doctor Aphra #8'),
          ('War of the Bounty Hunters', 'War of the Bounty Hunters Alpha #1', 'War of the Bounty Hunters: Boushh #1')]

# Lead character or team for each series, for the character stats. Team books go under the team.
LEAD = [
 (r'^The High Republic', 'The High Republic'), (r'^The Acolyte', 'The Acolyte'), (r'Mace Windu', 'Mace Windu'),
 (r'Qui-Gon', 'Qui-Gon Jinn'), (r'^Jedi Knights', 'Jedi Knights'), (r'Darth Maul', 'Darth Maul'), (r'Jango Fett', 'Jango Fett'),
 (r'^Obi-Wan', 'Obi-Wan Kenobi'), (r'Age of Republic: Obi-Wan', 'Obi-Wan Kenobi'), (r'Count Dooku', 'Count Dooku'),
 (r'Anakin Skywalker', 'Anakin Skywalker'), (r'General Grievous', 'General Grievous'), (r'Padme', 'Padmé Amidala'),
 (r'^Legacy of Vader', 'Kylo Ren'), (r'Kylo Ren', 'Kylo Ren'), (r'^Target Vader', 'Bounty Hunters'),
 (r'Vader', 'Darth Vader'), (r'^Jedi Fallen Order', 'Jedi Fallen Order'), (r'^Beckett', 'Tobias Beckett'),
 (r'^Han Solo|^Solo:|Age of Rebellion: Han Solo', 'Han Solo'), (r'Lando', 'Lando Calrissian'), (r'^Inquisitors', 'Inquisitors'),
 (r'^Kanan', 'Kanan Jarrus'), (r'^Thrawn', 'Thrawn'), (r'Rogue One', 'Rogue One'), (r'Tarkin', 'Grand Moff Tarkin'),
 (r'Princess Leia', 'Leia Organa'), (r'^Chewbacca', 'Chewbacca'), (r'^Doctor Aphra', 'Doctor Aphra'),
 (r'Boba Fett|^War of the Bounty Hunters( Alpha)? #', 'Boba Fett'), (r'Jabba', 'Jabba the Hutt'),
 (r'^War of the Bounty Hunters:|^Bounty Hunters', 'Bounty Hunters'), (r'Luke Skywalker', 'Luke Skywalker'),
 (r'^Yoda', 'Yoda'), (r'^Crimson Reign|^Hidden Empire', "Qi'ra"), (r'^Sana Starros', 'Sana Starros'),
 (r'^Dark Droids', 'Dark Droids'), (r'^Tie Fighter', 'Shadow Wing'), (r'Shattered Empire', 'Shara Bey'),
 (r'^Return of the Jedi: Ewoks|^Ewoks', 'Ewoks'), (r'^Battle of Jakku', 'New Republic'), (r'^Mandalorian', 'The Mandalorian'),
 (r'^Ahsoka', 'Ahsoka Tano'), (r'Snoke', 'Snoke'), (r'Phasma', 'Captain Phasma'), (r'Poe Dameron', 'Poe Dameron'),
 (r'General Hux', 'General Hux'), (r'Rose Tico', 'Rose Tico'), (r'^C-3PO', 'C-3PO'), (r'Finn', 'Finn'),
 (r'Age of Resistance: Rey|The Force Awakens #|The Last Jedi|^The Rise of Skywalker', 'Rey'), (r'DJ', 'DJ'),
 (r'^Allegiance', 'The Resistance'),
 (r'^Star Wars Vol\.|^Star Wars: The Screaming Citadel|^Star Wars: The Storms of Crait', 'Star Wars'),
 (r'Special|^Revelations|^Life Day|^A New Legacy|^Star Wars: Empire Ascendant|^Return of the Jedi|^Galaxy|^Halcyon', 'Star Wars anthologies'),
]


def lead(title):
    for pat, name in LEAD:
        if re.search(pat, title):
            return name
    raise SystemExit('No lead for ' + title)


def gal(text):
    m = re.match(r'(\d+) (BBY|ABY)', text or '')
    return None if not m else (-int(m[1]) if m[2] == 'BBY' else int(m[1]))


def series_of(title):
    return re.sub(r'\s+#\d+$', '', title)


def num_of(title):
    return int(re.search(r'#(\d+)$', title)[1])


def main():
    meta = json.load(open(os.path.join(DATA, 'meta.json')))
    chars = meta['characters']

    def cid(name):
        if name not in chars:
            chars.append(name)
        return chars.index(name)

    # Read the dump into a flat list of entries.
    ents, pend = [], []
    for line in open(SRC, encoding='utf-8'):
        p = line.rstrip('\n').split('|')
        if p[0] == 'N':
            pend.append(p[1]); continue
        title = FIX.get(p[1], p[1])
        mark, extra = p[4], ''
        if '. ' in mark:
            mark, extra = mark.split('. ', 1)
        ents.append({'t': title, 'kind': p[2], 'y': p[3], 'g': gal(mark), 'vid': int(p[5]) if p[5] else 0,
                     'new': p[6] == 'g' or bool(pend), 'notes': pend + ([extra] if extra else [])})
        pend = []
    assert len(ents) == 807, len(ents)

    starts = {c[4]: c for c in CHAP}
    ev_of = {}
    for name, a, b in EVENTS:
        i = next(k for k, e in enumerate(ents) if e['t'] == a)
        j = next(k for k, e in enumerate(ents) if e['t'] == b)
        for k in range(i, j + 1):
            ev_of[k] = name

    chapters, cur, n, galnow, year_prev = [], None, 0, None, ''
    for k, e in enumerate(ents):
        if e['t'] in starts:
            c = starts[e['t']]
            cur = {'c': c, 'rows': [], 'blocks': []}; chapters.append(cur); n = 0
            galnow = c[6] if galnow is None or c[6] > galnow else galnow
            e = dict(e, new=True)
        if e['g'] is not None:
            galnow = e['g']
        ev = ev_of.get(k, '')
        new_block = e['new'] or not cur['blocks'] or series_of(e['t']) != cur['blocks'][-1]['series'] or ev != cur['blocks'][-1]['ev']
        if new_block:
            cur['blocks'].append({'series': series_of(e['t']), 'ev': ev, 'gal': galnow, 'iss': [], 'notes': e['notes']})
        n += 1
        y = e['y'] or year_prev
        year_prev = y
        cur['blocks'][-1]['iss'].append((n, e['t'], y, e['vid']))

    out_ch = []
    for ch in chapters:
        c, rows = ch['c'], []
        for b in ch['blocks']:
            nums = [num_of(t) for _, t, _, _ in b['iss']]
            line = b['series'] + ' #' + (str(nums[0]) if len(nums) == 1 else f'{nums[0]}-{nums[-1]}')
            ys = sorted({y for _, _, y, _ in b['iss'] if y})
            years = ys[0] if len(ys) == 1 else f'{ys[0]} to {ys[-1]}' if ys else ''
            rows.append(['a', line, b['ev'], years, b['iss'][0][3], b['gal']])
            for x in b['notes']:
                rows.append(['n', x])
            for nn, t, _, vid in b['iss']:
                rows.append(['i', nn, t, '', '', cid(lead(t)), [], vid])
        total = sum(1 for r in rows if r[0] == 'i')
        json.dump(rows, open(os.path.join(DATA, f'c{c[0]}.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
        out_ch.append({'id': c[0], 'num': c[1], 'name': c[2], 'years': c[3], 'summary': c[7], 'total': total,
                       'url': URL, 'colors': c[5], 'era': 'sw'})
        print(c[0], c[2], total, sum(1 for r in rows if r[0] == 'i' and not r[7]), 'without a link')

    path = os.path.join(DATA, 'chapters.json')
    allc = [x for x in json.load(open(path)) if x.get('era') != 'sw'] + out_ch
    json.dump(allc, open(path, 'w'), ensure_ascii=False, separators=(',', ':'))
    json.dump(meta, open(os.path.join(DATA, 'meta.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    print('characters now', len(chars))


main()
