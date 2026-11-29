"""Build the Ultimate Universe chapter files (data/c501.json to c504.json) from tools/ultimate_cbh.txt.

Source: Comic Book Herald, The New Marvel Ultimate Universe 2.0, "New Ultimate Universe Issue by Issue Reading Order"
https://www.comicbookherald.com/the-complete-marvel-reading-order-guide/ultimate-marvel-universe-reading-order/new-marvel-ultimate-universe-2/
(pulled Nov. 29, 2026). The dump keeps the site's titles and order exactly, one issue per line.
The four chapter breaks are Longbox's own (Kyle approved them Nov. 29, 2026).

Fixes to the site, flagged to Kyle on Nov. 29, 2026:
  - Ultimate Black Panther #12 is listed twice. The first listing (after The Ultimates #8) is dropped;
    the second sits right before #13, where it belongs.
  - "Ultimate Spider-Man Incursion #4" is missing its colon.

Arc cards are named for the collected edition each issue is in, from the trade order on the same page,
so a trade's issues share one rating even when the issue order splits them up.

Rows written (same shape as the Marvel chapters, plus an eighth field):
  ["a", series line, arc name, publication years, 0]
  ["n", note]
  ["i", number, title, "", "", character id, writer ids, null]
The eighth field is the issue's Marvel app id. It's null for now: Comic Book Herald links to Amazon, not the
app, so these issues have no Read button and no "No Marvel app link" tag until ids are filled in.

Usage: python3 tools/build_ultimate.py
"""
import json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, 'data')
SRC = os.path.join(ROOT, 'tools', 'ultimate_cbh.txt')
URL = 'https://www.comicbookherald.com/the-complete-marvel-reading-order-guide/ultimate-marvel-universe-reading-order/new-marvel-ultimate-universe-2/'

# Site title -> (title as Longbox shows it, lead for the character stats). Volume years only where the site gives them.
SERIES = {
    'Ultimate Invasion': ('Ultimate Invasion (2023)', 'Ultimate Invasion'),
    'Ultimate Universe': ('Ultimate Universe (2023)', 'Ultimate Universe'),
    'Ultimate Spider-Man': ('Ultimate Spider-Man (2024)', 'Spider-Man'),
    'Ultimate Black Panther': ('Ultimate Black Panther (2024)', 'Black Panther'),
    'Ultimate X-Men': ('Ultimate X-Men (2024)', 'X-Men'),
    'The Ultimates': ('Ultimates (2024)', 'Ultimates'),
    'Ultimate Wolverine': ('Ultimate Wolverine (2025)', 'Wolverine'),
    'Ultimate Hawkeye': ('Ultimate Hawkeye (2025)', 'Hawkeye'),
    'Ultimate Spider-Man: Incursion': ('Ultimate Spider-Man: Incursion (2025)', 'Ultimate Incursion'),
    'Ultimate Spider-Man Incursion': ('Ultimate Spider-Man: Incursion (2025)', 'Ultimate Incursion'),
    'Free Comic Book Day 2024: Ultimate Universe/Spider-Man': ('Free Comic Book Day 2024: Ultimate Universe/Spider-Man', 'Ultimate Universe'),
    'Free Comic Book Day 2025: Amazing Spider-Man / Ultimate Universe': ('Free Comic Book Day 2025: Amazing Spider-Man/Ultimate Universe', 'Ultimate Incursion'),
    'Ultimate Universe: One Year In': ('Ultimate Universe: One Year In (2024)', 'Ultimate Universe'),
    'Ultimate Universe: Two Years In': ('Ultimate Universe: Two Years In (2025)', 'Ultimate Universe'),
    'Ultimate Endgame': ('Ultimate Endgame', 'Ultimate Endgame'),
    'Ultimate Universe: Finale': ('Ultimate Universe: Finale (2026)', 'Ultimate Endgame'),
    'Ultimate Impact - Reborn': ('Ultimate Impact: Reborn', 'Ultimate Impact'),
}

# Collected editions from the site's trade order: (site series, first issue, last issue, arc name).
TRADES = [
    ('Ultimate Invasion', 1, 4, 'Ultimate Invasion'),
    ('Ultimate Universe', 1, 1, 'Fix the World'),
    ('The Ultimates', 1, 6, 'Fix the World'), ('The Ultimates', 7, 12, 'All Power to the People'),
    ('The Ultimates', 13, 18, 'Rescue Mission'), ('The Ultimates', 19, 24, 'Uprising'),
    ('Ultimate Universe: One Year In', 1, 1, 'All Power to the People'),
    ('Ultimate Hawkeye', 1, 1, 'Rescue Mission'),
    ('Ultimate Universe: Two Years In', 1, 1, 'Uprising'),
    ('Ultimate Spider-Man', 1, 6, 'Married with Children'), ('Ultimate Spider-Man', 7, 12, 'The Paper'),
    ('Ultimate Spider-Man', 13, 18, 'Family Business'), ('Ultimate Spider-Man', 19, 24, 'One Last Day'),
    ('Ultimate Black Panther', 1, 6, 'Peace and War'), ('Ultimate Black Panther', 7, 12, 'Gods and Kings'),
    ('Ultimate Black Panther', 13, 18, 'Darkness and Light'), ('Ultimate Black Panther', 19, 24, 'Destiny and Destruction'),
    ('Ultimate X-Men', 1, 6, 'Fears and Hates'), ('Ultimate X-Men', 7, 12, 'Children of the Atom'),
    ('Ultimate X-Men', 13, 18, 'The Realm of the Mind'), ('Ultimate X-Men', 19, 24, 'Children’s Whereabouts'),
    ('Ultimate Wolverine', 1, 6, 'The Winter Soldier'), ('Ultimate Wolverine', 7, 12, 'Logan'),
    ('Ultimate Wolverine', 13, 16, 'The Maker’s Mark'),
    ('Free Comic Book Day 2024: Ultimate Universe/Spider-Man', 1, 1, 'Free Comic Book Day 2024'),
    ('Free Comic Book Day 2025: Amazing Spider-Man / Ultimate Universe', 1, 1, 'Ultimate Incursion'),
    ('Ultimate Spider-Man: Incursion', 1, 5, 'Ultimate Incursion'), ('Ultimate Spider-Man Incursion', 1, 5, 'Ultimate Incursion'),
    ('Ultimate Endgame', 1, 5, 'Ultimate Endgame'),
    ('Ultimate Universe: Finale', 1, 1, 'Finale'),
    ('Ultimate Impact - Reborn', 1, 5, 'Ultimate Impact: Reborn'),
]

# Notes shown above an issue, in Longbox's words.
NOTES = {
    'Free Comic Book Day 2024: Ultimate Universe/Spider-Man #1': 'Only the Ultimates story by Deniz Camp and Juan Frigeri, the second of the three, is part of this order.',
    'Free Comic Book Day 2025: Amazing Spider-Man / Ultimate Universe #1': 'Read the Ultimate Universe story. It sets up Ultimate Spider-Man: Incursion.',
    'Ultimate Universe: Finale #1': 'Hold the Finale until Ultimate Endgame #5 is done.',
}

# (id, number, name, publication years, first issue on the site, colors, summary)
CHAP = [
    (501, 1, 'Launch', '2023-2024', 'Ultimate Invasion #1', ['#0a1a2e', '#3fb6ff'],
     "The Maker has rebuilt a world so its heroes never happen, and Jonathan Hickman's Ultimate Invasion shows how he pulled it off. Then the line launches: a married Peter Parker finally becomes Spider-Man, Wakanda goes to war with Khonshu's empire, a new generation of mutants surfaces in Japan and the Ultimates set out to break the Maker's grip."),
    (502, 2, 'Year One', '2024-2025', 'Ultimate Universe: One Year In #1', ['#1f0d02', '#ff9a3c'],
     "The countdown to the Maker's return keeps running. Nick Fury takes stock of the Maker's Council while the launch books dig into their second arcs, and Ultimate Wolverine arrives as the Winter Soldier."),
    (503, 3, 'Incursion', '2025', 'Ultimate Spider-Man: Incursion #1', ['#1a0624', '#e05cff'],
     "Miles Morales crosses into this universe and the line has its first crossover. Ultimate Hawkeye gets a one-shot, and Two Years In brings back the Ultimate Guardians of the Galaxy."),
    (504, 4, 'Endgame', '2025-2026', 'Ultimate X-Men #22', ['#240406', '#ff3b3b'],
     "The launch books close out their runs and Ultimate Endgame pits the universe against the Maker. The Finale one-shots and Ultimate Impact: Reborn close the door on the line."),
]


def main():
    meta = json.load(open(os.path.join(DATA, 'meta.json')))
    chars = meta['characters']

    def cid(name):
        if name not in chars:
            chars.append(name)
        return chars.index(name)

    ents, seen = [], set()
    for line in open(SRC, encoding='utf-8'):
        t = line.strip()
        if not t:
            continue
        m = re.match(r'^(.*) #(\d+)$', t)
        site, num = m[1], int(m[2])
        if t in seen:  # the doubled Ultimate Black Panther #12: keep the later listing
            ents = [e for e in ents if e['site'] != t]
        seen.add(t)
        arc = next(a for s, lo, hi, a in TRADES if s == site and lo <= num <= hi)
        title, lead = SERIES[site]
        ents.append({'site': t, 'series': title, 'num': num, 't': f'{title} #{num}', 'arc': arc, 'lead': lead})
    assert len(ents) == 138, len(ents)

    starts = {c[4]: c for c in CHAP}
    chapters, cur = [], None
    for e in ents:
        if e['site'] in starts:
            cur = {'c': starts[e['site']], 'blocks': []}
            chapters.append(cur)
        b = cur['blocks'][-1] if cur['blocks'] else None
        note = NOTES.get(e['site'])
        if b and not note and b['series'] == e['series'] and b['arc'] == e['arc'] and b['iss'][-1]['num'] + 1 == e['num']:
            b['iss'].append(e)
        else:
            cur['blocks'].append({'series': e['series'], 'arc': e['arc'], 'iss': [e], 'note': note})
    assert len(chapters) == 4

    out_ch = []
    for ch in chapters:
        c, rows, n = ch['c'], [], 0
        for b in ch['blocks']:
            nums = [x['num'] for x in b['iss']]
            rows.append(['a', b['series'] + ' #' + (str(nums[0]) if len(nums) == 1 else f'{nums[0]}-{nums[-1]}'), b['arc'], '', 0])
            if b['note']:
                rows.append(['n', b['note']])
            for x in b['iss']:
                n += 1
                rows.append(['i', n, x['t'], '', '', cid(x['lead']), [], None])
        json.dump(rows, open(os.path.join(DATA, f'c{c[0]}.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
        out_ch.append({'id': c[0], 'num': c[1], 'name': c[2], 'years': c[3], 'summary': c[6], 'total': n,
                       'url': URL, 'colors': c[5], 'era': 'ult'})
        print(c[0], c[2], n, 'issues', len(ch['blocks']), 'cards')

    path = os.path.join(DATA, 'chapters.json')
    allc = [x for x in json.load(open(path)) if x.get('era') != 'ult']
    at = max(i for i, x in enumerate(allc) if not x.get('era')) + 1  # right after the Modern chapters
    allc[at:at] = out_ch
    json.dump(allc, open(path, 'w'), ensure_ascii=False, separators=(',', ':'))
    json.dump(meta, open(os.path.join(DATA, 'meta.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    print('characters now', len(chars))


main()
