"""Tells second volumes apart and points shared Marvel app links at the right comic (Dec. 21, 2026). Run once.

Several series relaunched within a year of their first volume, and the guide gives both volumes the same name and year:
Uncanny Avengers (2015) #1 is two different comics. The League of Comic Geeks sync matches by title, so the later volume
now carries its year range, the way Marvel's app and League of Comic Geeks both list it: Uncanny Avengers (2015-2017) #1.

The same mix-up put first-volume links on second-volume arcs. Every link below was checked against the comic's own page on
marvelcomicsapp.com (/issues/<viewer id>), by title, number and release date."""
import json, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = lambda s: os.path.join(ROOT, 'data', f'c{s}.json')
RANGE = {'Uncanny Avengers (2015)': 'Uncanny Avengers (2015-2017)', 'The Unbeatable Squirrel Girl (2015)': 'The Unbeatable Squirrel Girl (2015-2019)',
         'Unbeatable Squirrel Girl (2015)': 'The Unbeatable Squirrel Girl (2015-2019)', 'Silk (2015)': 'Silk (2015-2017)', 'Spider-Gwen (2015)': 'Spider-Gwen (2015-2018)',
         'Howard the Duck (2015)': 'Howard the Duck (2015-2016)', 'All-New Hawkeye (2015)': 'All-New Hawkeye (2015-2016)'}
FIRST = {(115, 'Silk (2015) #5-7')}  # still the first volume
ONLY = {(116, 'Old Man Logan (2015) #5-7'): 'Old Man Logan (2016)', (116, 'Old Man Logan (2015) #8-13'): 'Old Man Logan (2016)',  # the ongoing, not the Secret Wars mini
        (117, 'Monsters Unleashed (2017) #1-5'): 'Monsters Unleashed (2017-2018)', (118, 'Monsters Unleashed (2017) #6-8'): 'Monsters Unleashed (2017-2018)',
        (104, 'X-Men: Endangered Species (2007) #1-17'): 'X-Men: Endangered Species Back-Up Story (2007)'}  # 17 backup chapters, not the one-shot
LINK = {(101, 'Wolverine: Origin (2001) #1-6'): 9110, (104, 'X-Men: Endangered Species (2007) #1-17'): 36847, (115, 'Free Comic Book Day 2015 (Secret Wars) #1'): 12467,
        (115, 'Uncanny Avengers (2015) #1-4'): 27363, (115, 'Spider-Gwen (2015) #1-6'): 12822, (115, 'The Unbeatable Squirrel Girl (2015) #1-5'): 27435,
        (115, 'Howard the Duck (2015) #1-5'): 12928, (115, 'Silk (2015) #1-6'): 12950, (116, 'Uncanny Avengers (2015) #5-6'): 27368,
        (116, 'Unbeatable Squirrel Girl (2015) #6'): 27440, (116, 'Unbeatable Squirrel Girl (2015) #7-11'): 27441, (116, 'Old Man Logan (2015) #5-7'): 28072,
        (117, 'Monsters Unleashed (2017) #1'): 28889, (117, 'Monsters Unleashed (2017) #2'): 28884, (117, 'Monsters Unleashed (2017) #3'): 28890,
        (117, 'Monsters Unleashed (2017) #4-5'): 28895, (117, 'Immortal Iron Fists (2017) #1-6'): 29358, (127, 'Psylocke (2024) #6-10'): 24601}
W = json.load(open(os.path.join(ROOT, 'tools', 'writers.json'))); links = names = 0
for s in (101, 104, *range(115, 121), 127):
    rows = json.load(open(D(s))); new = None
    for r in rows:
        if r[0] == 'a':
            k = (s, r[1]); ser = r[1].rsplit(' #', 1)[0]
            new = ONLY.get(k) or (RANGE.get(ser) if s >= 115 and k not in FIRST else None)
            if k in LINK: r[4] = LINK.pop(k); links += 1
            if new: r[1] = r[1].replace(ser, new, 1)
        elif r[0] == 'i' and new:
            old = r[2]; r[2] = new + ' #' + old.rsplit(' #', 1)[1]; names += 1
            if s == 104 and old in W: W[r[2]] = dict(W[old]) if not old.endswith(' #1') else {'writers': '', 'status': 'Needs review', 'note': W['X-Men: Endangered Species (2007) #2']['note']}
            if s == 104 and old.endswith(' #1'): r[6] = []  # the credit on file is the one-shot's
    json.dump(rows, open(D(s), 'w'), ensure_ascii=False, separators=(',', ':'))
for n in range(2, 18): W.pop(f'X-Men: Endangered Species (2007) #{n}', None)
json.dump(W, open(os.path.join(ROOT, 'tools', 'writers.json'), 'w'), ensure_ascii=False, indent=1)
assert not LINK, LINK
print('links', links, 'issues renamed', names)
