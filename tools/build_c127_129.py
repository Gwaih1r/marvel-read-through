"""Build Modern Chapters 27 to 29 (One World Under Doom, New Ultimate, Armageddon) and their events in data/meta.json.
Input: tools/cg_c127.txt, cg_c128.txt and cg_c129.txt, dumps of continuityguide.net/owud, /newultimate and /armageddon
taken Dec. 7, 2026 (Chapter 27 again on Dec. 21), while the guide still marked all three chapters "under construction". One line per element:
  #<entry> [EVENT <name> | CROSS <name>]  a guide entry (one card on the site); EVENT marks the site's event banners,
                                          CROSS its crossover banners (the name labels series lines with no arc title)
  d <dates>                 release dates for the entry
  t <title>                 arc title; applies to the series lines after it in the same entry
  n <note>                  guide note (an issue note when it follows a series line)
  l <viewer id> <series>    a series line and its Marvel Comics app viewer id (0: the guide has no link yet)
Same row format as tools/build_c126.py. Rerun it when the guide finishes these chapters, then diff against the
progress documents before pushing, since check marks are keyed by issue number.
Usage: python3 tools/build_c127_129.py"""
import glob, json, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
META = json.load(open(f'{ROOT}/data/meta.json')); CH = META['characters']
SIDS = (127, 128, 129)

# Guide errors fixed in the app (reported to Kyle Dec. 7, 2026)
FIX = {'Free Comic Book Day: 2024: Ultimate Universe/Spider-Man (2024)': 'Free Comic Book Day 2024: Ultimate Universe/Spider-Man (2024)',
       'Free Comic Book Day 2025 (Fantastic Four/Giant-Size X-Men)': 'Free Comic Book Day 2025 (Fantastic Four/Giant-Size X-Men) (2025)',
       'Punisher Vs. Spider-Man (2026)': 'Punisher vs. Spider-Man (2026)'}
DATEFIX = {'22 Jul 2026 - 1 Jan 1990': '22 Jul 2026'}  # Marc Spector: Moon Knight #6-10 ends before it starts
NOTES = {'Now read the X-Men part of this issue.': 'This time, read the X-Men story in this one.',
         'This takes place just after the Blood Hunt event, but is best read here among other arcs released at the same date.': "Happens right after Blood Hunt, but reads best here with the arcs that came out around it.",
         'Read only the final story of this issue.': 'Only read the last story in this one.'}

# Lead character for series Longbox hasn't seen before: first matching rule wins
RULES = [
    (r'^Ultimate Endgame', 'Ultimate Endgame'), (r'^Ultimate Impact', 'Ultimate Impact'), (r'Ultimate Universe', 'Ultimate Universe'),
    (r'^One World Under Doom|^The Will of Doom|^G\.O\.D\.S\.: One World|^Doom Academy|^Doom.s Division|^Thunderbolts: Doomstrike', 'One World Under Doom'),
    (r'^Imperial \(|^Imperial War', 'Imperial War'), (r'^Imperial Guardians', 'Guardians of the Galaxy'), (r'Wiccan', 'Young Avengers'), (r'She-Hulk', 'She-Hulk'), (r'Hellhunters', 'Midnight Suns'), (r'Revelation|^Amazing X-Men|^Iron & Frost|^Longshots|^Binary|^Radioactive Spider|^Cloak or Dagger|^Unbreakable X|^Rogue Storm|^Sinister.s Six|^Laura Kinney: Sabretooth|^X-Vengers|^Undeadpool|^Expatriate|^Omega Kids|^The Last Wolverine', 'Age of Revelation'),
    (r'^Queen in Black', 'Queen in Black'), (r'^Avengers: Armageddon|^Armageddon\/', 'Armageddon'), (r'^Punisher Showdowns', 'Punisher'), (r'^DNX', 'DNX'), (r'Death Spiral', 'Spider-Man'),
    (r'2099', '2099'), (r'Spider-Gwen|Ghost-Spider', 'Spider-Gwen'), (r'Spider-Girl', 'Spider-Man'), (r'Spider-Woman', 'Spider-Woman'),
    (r'Mary Jane|Spider-Man|Spider-Society|Spidey|Spider-Noir|Spectacular Spider|Miles Morales', 'Spider-Man'),
    (r'Venom|Knull', 'Venom'), (r'Carnage', 'Carnage'), (r'Black Cat', 'Black Cat'),
    (r'Laura Kinney|X-23', 'X-23'), (r'Deadpool', 'Deadpool'), (r'Wolverine|Logan|Hellverine', 'Wolverine'),
    (r'Psylocke', 'Psylocke'), (r'Storm', 'Storm'), (r'Rogue', 'Rogue'), (r'Cyclops', 'Cyclops'), (r'Emma Frost', 'Emma Frost'),
    (r'Jean Grey|Phoenix', 'Jean Grey'), (r'Gambit', 'Gambit'), (r'Dazzler', 'Dazzler'), (r'Cable', 'Cable'),
    (r'X-Men|X-Force|X-Factor|X-Manhunt|NYX|Magik|Mystique|Sentinels|Bishop|Moonstar|Jubilee|X-Orcists|Apocalypse|House of M', 'X-Men'),
    (r'Captain America|Sam Wilson', 'Captain America'), (r'Captain Marvel', 'Captain Marvel'), (r'Captain Britain', 'Captain Britain'),
    (r'Iron Man', 'Iron Man'), (r'Ironheart', 'Ironheart'), (r'Thor|Volstagg', 'Thor'), (r'Hulk', 'Hulk'),
    (r'Black Panther', 'Black Panther'), (r'Doctor Strange|Sorcerer Supreme|Strange Tales', 'Doctor Strange'),
    (r'Fantastic Four|The Thing|Mr\. Fantastic', 'Fantastic Four'), (r'Daredevil', 'Daredevil'), (r'Punisher', 'Punisher'),
    (r'Moon Knight|Marc Spector', 'Moon Knight'), (r'Ghost Rider|Spirits of', 'Ghost Rider'), (r'Iron Fist|K.un-Lun', 'Iron Fist'),
    (r'Power Man', 'Luke Cage'), (r'Echo', 'Echo'), (r'White Tiger', "Marvel's Voices"), (r'Nova', 'Nova'), (r'Silver Surfer', 'Silver Surfer'),
    (r'Sentry', 'Sentry'), (r'Wonder Man', 'Avengers'), (r'Vision', 'Vision'), (r'Runaways', 'Runaways'),
    (r'Gwenpool', 'Gwenpool'), (r'Jeff', 'Deadpool'), (r'Rocket', 'Rocket Raccoon'), (r'Eternals', 'Eternals'), (r'Deathlok', 'Deathlok'),
    (r'Civil War', 'Civil War'), (r'Infinity Watch', 'Adam Warlock'), (r'TVA', 'Loki'), (r'Loki', 'Loki'), (r'Mephisto', 'Mephisto'),
    (r'Dormammu', 'Doctor Strange'), (r'Red Skull', 'Red Skull'), (r'Green Goblin', 'Spider-Man'), (r'Abomination', 'Hulk'),
    (r'Doom', 'Doctor Doom'), (r'Battleworld', 'Secret Wars: Battleworld'), (r'Zombies', 'Marvel Zombies'), (r'Werewolf|Crypt of Shadows', 'Werewolf by Night'),
    (r'Chasm', 'Spider-Man'), (r'Champions', 'Champions'), (r'Avengers|Pooluminati', 'Avengers'), (r'Women of Marvel|Pride|Voices', "Marvel's Voices"),
    (r'1776|Marvel Knights|All-On-One|Black, White & Blood|Winter Break|Marvel Gold|Marvel Dimensions|Meals to Astonish|Free Comic Book Day', 'Marvel'),
]
known = {}
for f in glob.glob(f'{ROOT}/data/c1*.json'):
    if int(re.search(r'c(\d+)\.json', f)[1]) in SIDS: continue
    for r in json.load(open(f)):
        if r[0] == 'i' and isinstance(r[5], int) and r[5] >= 0:
            s = re.sub(r'\s+#.*$', '', r[2]); known.setdefault(s, {}).setdefault(r[5], 0); known[s][r[5]] += 1
# Series from the retired Ultimate tab keep the leads they had there
ULT = {'Ultimate Spider-Man (2024)': 'Spider-Man', 'Ultimate Spider-Man: Incursion (2025)': 'Spider-Man', 'Ultimate Black Panther (2024)': 'Black Panther',
       'Ultimate X-Men (2024)': 'X-Men', 'Ultimates (2024)': 'Ultimates', 'Ultimate Wolverine (2025)': 'Wolverine', 'Ultimate Hawkeye (2025)': 'Hawkeye',
       'Ultimate Invasion (2023)': 'Ultimate Invasion'}

def cid(series):
    if series in known: return max(known[series], key=known[series].get)
    name = ULT.get(series) or next((c for p, c in RULES if re.search(p, series)), None)
    if not name: raise SystemExit(f'No lead character for {series}: add a rule')
    if name not in CH: CH.append(name)
    return CH.index(name)

def fix(s): return s.replace('’', "'").replace('‘', "'").replace('“', '"').replace('”', '"')

def build(sid):
    entries = []
    for line in open(f'{ROOT}/tools/cg_c{sid}.txt').read().splitlines():
        if not line.strip(): continue
        if line.startswith('#'):
            m = re.match(r'#\d+(?: (EVENT|CROSS) (.+))?$', line)
            entries.append({'kind': m[1], 'name': m[2] or '', 'dates': '', 'items': []}); continue
        k, v = line[0], fix(line[2:])
        if k == 'd': entries[-1]['dates'] = DATEFIX.get(v, v)
        else: entries[-1]['items'].append((k, v))
    rows, n, events = [], 0, {}
    for e in entries:
        title, first, pending = e['name'], True, []
        for k, v in e['items']:
            if k == 't': title = v
            elif k == 'n':
                v = re.sub(r'^Note:\s*', '', v); v = NOTES.get(v, v)
                (pending if first else rows).append(['n', v])
            elif k == 'l':
                vid, s = v.split(' ', 1)
                m = re.match(r'^(.*?)\s+#(\d+(?:\.[A-Z]+)?)(?:-(\d+))?$', s)
                series = FIX.get(m[1], m[1])
                nums = [m[2]] if not m[2].isdigit() else [str(x) for x in range(int(m[2]), int(m[3] or m[2]) + 1)]
                label = f'{series} #{nums[0]}' + (f'-{nums[-1]}' if len(nums) > 1 else '')
                rows.append(['a', label, title, e['dates'] if first else '', int(vid)])
                if first: rows += pending; pending = []
                first = False
                c = cid(series)
                for x in nums:
                    n += 1; rows.append(['i', n, f'{series} #{x}', '', '', c, []])
                    if e['kind'] == 'EVENT': events.setdefault(e['name'], []).append(n)
    json.dump(rows, open(f'{ROOT}/data/c{sid}.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    print(sid, 'issues', n, 'arcs', sum(1 for r in rows if r[0] == 'a'), 'events', {k: len(v) for k, v in events.items()})
    return events

new = []
for sid in SIDS:
    new += [{'name': k, 'issues': {str(sid): v}, 'total': len(v)} for k, v in build(sid).items()]
evs = [x for x in META['events'] if not any(str(s) in x['issues'] for s in SIDS)]
at = next(i for i, x in enumerate(evs) if x['name'] == 'Venom War') + 1
META['events'] = evs[:at] + new + evs[at:]
json.dump(META, open(f'{ROOT}/data/meta.json', 'w'), ensure_ascii=False, separators=(',', ':'))
