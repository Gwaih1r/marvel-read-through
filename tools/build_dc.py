"""Build the DC chapters from the Continuity Guide's DC pages.
Input: tools/dc_cogu_1.txt and tools/dc_cogu_2.txt, a dump of continuityguide.net/new52, /dc-prologue, /rebirth,
/darknights-metal and /heroesincrisis taken Dec. 6, 2026 (checked line for line against the live pages by hash).
The Absolute Universe guide is left out on purpose (Kyle's call, Dec. 6, 2026: it isn't fully updated).
One line per element:
  @@PAGE <slug>         a guide page
  x <text>              page heading (ignored)
  #                     a new guide entry (one card on the site)
  d <dates>             release dates for the entry
  t <title>             arc title; applies to the series lines after it in the same entry
  n <note>              guide note
  l <uuid> <series>     a series line and its DC Universe Infinite book id (dcuniverseinfinite.com/comics/book/--/<uuid>)
Output: data/c601.json (New 52 era) and data/c700.json to data/c703.json (Rebirth era: Prologue, Rebirth, Metal,
Heroes in Crisis), in the Marvel row format. Arc rows carry the DC book id as a string in place of the Marvel
viewer id. Also sets each chapter's total and split list in data/chapters.json and adds the DC events and
characters to data/meta.json.
Usage: python3 tools/build_dc.py"""
import json, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGES = {'new52': 601, 'dc-prologue': 700, 'rebirth': 701, 'darknights-metal': 702, 'heroesincrisis': 703}

# Guide errors fixed in the app (flagged to Kyle Dec. 6, 2026)
SERIES_FIX = {
    'Batman Annual (2011)': 'Batman Annual (2012)',  # the New 52 annual's volume is 2012 (its DC Universe Infinite book is batman-annual-2012-1)
    'Justice League International Annual (2011)': 'Justice League International Annual (2012)',  # same: justice-league-international-annual-2012-1
    'Hal Jordan & The Green Lantern Corps (2016)': 'Hal Jordan and the Green Lantern Corps (2016)',  # the guide spells it both ways
    'Hal Jordan & The Green Lantern Corps: Rebirth (2016)': 'Hal Jordan and the Green Lantern Corps: Rebirth (2016)',
    'Legion of Super-heroes (2011)': 'Legion of Super-Heroes (2011)',
    'Dial H For Hero (2019)': 'Dial H for Hero (2019)',
}
DATE_FIX = {  # New Super-Man #7-8 and Superman #14-16 came out in January and February 2017, not 2016
    ('rebirth', 'New Super-Man (2016) #7-8'): 'Jan 2017 - Feb 2017',
    ('rebirth', 'Superman (2016) #14-16'): 'Jan 2017 - Feb 2017',
}
NOTES = {
    'Claims it comes after new Super-Man #11 but is best read here': 'Claims it comes after New Super-Man #11, but it reads best here.',
    'The final scene does not occur until the next Flash arc': 'The final scene does not happen until the next Flash arc.',
}
# Reused titles that are one story across books, so they keep one rating: the Leviathan Rising special leads straight into Action Comics #1007
SAME_STORY = {'Leviathan Rising'}
# Guide entries with no arc title that are events: the cards take the event's name, and the issues count toward it
EVENTS = {
    ('new52', 'Batman (2011) #8'): 'Night of the Owls',
    ('rebirth', 'Justice League (2016) #12'): 'Justice League vs. Suicide Squad',
    ('rebirth', 'Batman (2016) #21'): 'The Button',
    ('rebirth', 'Titans (2016) #11'): 'The Lazarus Contract',
    ('darknights-metal', 'Dark Days: The Forge (2017) #1'): 'Dark Nights: Metal',
    ('heroesincrisis', 'Wonder Woman and Justice League Dark: The Witching Hour (2018) #1'): 'The Witching Hour',
    ('heroesincrisis', 'Heroes in Crisis (2018) #1'): 'Heroes in Crisis',
    ('heroesincrisis', 'Titans (2016) #27'): 'Drowned Earth',
    ('heroesincrisis', 'The Silencer (2018) #18'): 'Event Leviathan',
}
# Series -> lead character or team, for the most-read characters stats. Spin-offs fold into their hero.
CHAR = [
    (r'^(Action Comics|Superman|The Man of Steel)\b', 'Superman'), (r'^Superwoman\b', 'Superwoman'), (r'^New Super-Man\b', 'New Super-Man'),
    (r'^Supergirl\b', 'Supergirl'), (r'^Superboy\b', 'Superboy'), (r'^Super Sons\b', 'Super Sons'), (r'^Lois Lane\b', 'Lois Lane'),
    (r'^Batman: Prelude to the Wedding - Robin\b', 'Robin'), (r'^Batman: Prelude to the Wedding - Nightwing\b', 'Nightwing'),
    (r'^Batman: Prelude to the Wedding - Batgirl\b', 'Batgirl'), (r'^Batman: Prelude to the Wedding - Red Hood\b', 'Red Hood'),
    (r'^Batman: Prelude to the Wedding - Harley\b', 'Harley Quinn'),
    (r'^Batman: The (Red Death|Murder Machine|Dawnbreaker|Drowned|Merciless|Devastator)\b', 'Dark Nights: Metal'),
    (r'^(Dark Days|Dark Nights|Dark Knights Rising)\b', 'Dark Nights: Metal'),
    (r'^Batman and the Outsiders\b', 'Outsiders'), (r'^Batman and the Signal\b', 'The Signal'),
    (r'^(Batman|All-Star Batman|Detective Comics|The Batman Who Laughs)\b', 'Batman'),
    (r'^Batgirl and the Birds of Prey\b', 'Birds of Prey'), (r'^Birds of Prey\b', 'Birds of Prey'), (r'^Batgirl\b', 'Batgirl'),
    (r'^Batwoman\b', 'Batwoman'), (r'^Batwing\b', 'Batwing'), (r'^Nightwing\b', 'Nightwing'), (r'^Robin\b', 'Robin'),
    (r'^Red Hood\b', 'Red Hood'), (r'^Catwoman\b', 'Catwoman'), (r'^Penguin\b', 'Penguin'),
    (r'^Wonder Woman and Justice League Dark\b', 'Wonder Woman'), (r'^Wonder Woman\b', 'Wonder Woman'),
    (r'^(Aquaman|Mera)\b', 'Aquaman'), (r'^Justice League / Aquaman\b', 'Justice League'),
    (r'^(The Flash|Flash)\b', 'The Flash'), (r'^Green Arrow\b', 'Green Arrow'),
    (r'^Green Lantern Corps\b', 'Green Lantern Corps'), (r'^(Green Lantern|Green Lanterns|The Green Lantern|Hal Jordan and the Green Lantern Corps)\b', 'Green Lantern'),
    (r'^Red Lanterns\b', 'Red Lanterns'),
    (r'^Justice League Dark\b', 'Justice League Dark'), (r'^Justice League Odyssey\b', 'Justice League Odyssey'),
    (r'^Justice League International\b', 'Justice League International'), (r'^Justice League of America\b', 'Justice League of America'),
    (r'^(Justice League|JLA)\b', 'Justice League'),
    (r'^(Teen Titans|World\'s Finest: Teen Titans)\b', 'Teen Titans'), (r'^Titans\b', 'Titans'), (r'^Ravagers\b', 'Ravagers'),
    (r'^Young Justice\b', 'Young Justice'), (r'^Wonder Twins\b', 'Wonder Twins'),
    (r'^Suicide Squad\b', 'Suicide Squad'), (r'^Deathstroke\b', 'Deathstroke'),
    (r'^(Hawkman|The Savage Hawkman)\b', 'Hawkman'), (r'^Hawk and Dove\b', 'Hawk and Dove'),
    (r'^(Captain Atom|The Fall and Rise of Captain Atom)\b', 'Captain Atom'), (r'^The Fury of Firestorm\b', 'Firestorm'),
    (r'^(Legion Lost|Legion of Super-Heroes)\b', 'Legion of Super-Heroes'), (r'^(The Terrifics|Mister Terrific)\b', 'The Terrifics'),
    (r'^DC Universe Presents\b', 'DC Universe Presents'), (r'^(DC Universe: Rebirth|DC Nation)\b', 'DC Universe'),
    (r"^DC's Year of the Villain\b", 'Year of the Villain'), (r'^(Event Leviathan|Leviathan Dawn)\b', 'Leviathan'),
    (r'^Heroes in Crisis\b', 'Heroes in Crisis'), (r'^Doomsday Clock\b', 'Doomsday Clock'), (r'^Watchmen\b', 'Watchmen'),
    (r'^Trinity\b', 'Trinity'), (r'^All Star Western\b', 'Jonah Hex'), (r'^Animal Man\b', 'Animal Man'), (r'^Swamp Thing\b', 'Swamp Thing'),
    (r'^I, Vampire\b', 'I, Vampire'), (r'^Demon Knights\b', 'Demon Knights'), (r'^Frankenstein\b', 'Frankenstein'),
    (r'^O\.M\.A\.C\.', 'O.M.A.C.'), (r'^Men of War\b', 'Men of War'), (r'^Blackhawks\b', 'Blackhawks'), (r'^Blue Beetle\b', 'Blue Beetle'),
    (r'^Resurrection Man\b', 'Resurrection Man'), (r'^Static Shock\b', 'Static'), (r'^Stormwatch\b', 'Stormwatch'), (r'^Grifter\b', 'Grifter'),
    (r'^Voodoo\b', 'Voodoo'), (r'^Damage\b', 'Damage'), (r'^Sideways\b', 'Sideways'), (r'^The Silencer\b', 'The Silencer'),
    (r'^Naomi\b', 'Naomi'), (r'^Dial H for Hero\b', 'Dial H for Hero'),
]
META = json.load(open(f'{ROOT}/data/meta.json')); CH = META['characters']
def cid(series):
    for pat, name in CHAR:
        if re.search(pat, series):
            if name not in CH: CH.append(name)
            return CH.index(name)
    raise SystemExit('No character for ' + series)

def fix(s): return s.replace('’', "'").replace('‘', "'").replace('“', '"').replace('”', '"').replace('‑', '-').strip()

pages, cur = {}, None
for f in ('dc_cogu_1.txt', 'dc_cogu_2.txt'):
    for line in open(f'{ROOT}/tools/{f}', encoding='utf-8').read().splitlines():
        if line.startswith('@@PAGE '): cur = pages.setdefault(line[7:].strip(), [{'dates': '', 'items': []}]); continue
        if not line.strip() or line.startswith('x '): continue
        if line.strip() == '#': cur.append({'dates': '', 'items': []}); continue
        k, v = line[0], fix(line[2:])
        if k == 'd': cur[-1]['dates'] = v
        elif k == 'l':
            uid, _, s = v.partition(' ')
            if not s or s.startswith('Collectors:'): continue  # the site's Heroes in Crisis card wraps its collector note in a link
            cur[-1]['items'].append(('l', (uid, s)))
        else: cur[-1]['items'].append((k, v))

chs = json.load(open(f'{ROOT}/data/chapters.json')); byid = {c['id']: c for c in chs}
events, seen, report = {}, {}, []
for slug, sid in PAGES.items():
    rows, n, names = [], 0, {}
    for e in pages[slug]:
        if not e['items']: continue
        first_l = next(v for k, v in e['items'] if k == 'l')[1]
        ev = EVENTS.get((slug, first_l), '')
        dates = DATE_FIX.get((slug, first_l), e['dates']).replace('Aug. ', 'Aug ').replace('Sep. ', 'Sep ')
        title, first, pending = ev, True, []
        for k, v in e['items']:
            if k == 't': title = v
            elif k == 'n':
                v = NOTES.get(v, v)
                if not v.endswith(('.', '!', '?')): v += '.'
                (pending if first else rows).append(['n', v])
            elif k == 'l':
                uid, s = v
                m = re.match(r'^(.*?)\s+#?(\d+)(?:-(\d+))?$', s)
                series = SERIES_FIX.get(m[1], m[1]); lo, hi = int(m[2]), int(m[3] or m[2])
                label = f'{series} #{lo}' + (f'-{hi}' if hi != lo else '')
                rows.append(['a', label, title, dates if first else '', uid])
                if first: rows += pending; pending = []
                if first and title: names.setdefault(title, set()).add(re.sub(r'\s*\(\d{4}\)$', '', series))
                first = False
                c = cid(series)
                for x in range(lo, hi + 1):
                    n += 1; t = f'{series} #{x}'
                    if t in seen: report.append(f'{t} is in both {seen[t]} and {sid}')
                    seen[t] = sid
                    rows.append(['i', n, t, '', '', c, []])
                    if ev: events.setdefault(ev, {}).setdefault(str(sid), []).append(n)
        rows += pending
    json.dump(rows, open(f'{ROOT}/data/c{sid}.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    # Titles the guide reuses for different books in one chapter ("Rebirth", "Year One", "Legacy") each get their own card and rating.
    # A title that comes back for the same book ("I Am Bane", "Enemy of the People") stays one arc.
    split = sorted(t for t, ss in names.items() if len(ss) > 1 and t not in SAME_STORY)
    c = byid[sid]; c['total'] = n
    if split: c['split'] = split
    else: c.pop('split', None)
    print(sid, c['name'], 'issues', n, 'arcs', sum(1 for r in rows if r[0] == 'a'), 'split', split)

json.dump(chs, open(f'{ROOT}/data/chapters.json', 'w'), ensure_ascii=False, separators=(',', ':'))
META['events'] = [x for x in META['events'] if not any(k in x['issues'] for k in map(str, PAGES.values()))]
META['events'] += [{'name': k, 'issues': v, 'total': sum(len(x) for x in v.values())} for k, v in events.items()]
json.dump(META, open(f'{ROOT}/data/meta.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print('events', {k: sum(len(x) for x in v.values()) for k, v in events.items()})
print('\n'.join(report) or 'no issue appears twice')
