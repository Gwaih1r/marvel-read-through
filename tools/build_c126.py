"""Build Modern Chapter 26, Blood Hunt (data/c126.json), and its events in data/meta.json.
Input: tools/cg_c126.txt, a dump of continuityguide.net/bloodhunt taken Dec. 21, 2026, one line per element:
  #<entry> [EVENT <name>]   a guide entry (one card on the site); EVENT marks the site's event banners
  d <dates>                 release dates for the entry
  t <title>                 arc title; applies to the series lines after it in the same entry
  n <note>                  guide note
  l <viewer id> <series>    a series line and its Marvel Comics app viewer id
Event entries have no arc title on the site, so their series lines take the event's name.
Usage: python3 tools/build_c126.py"""
import json, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SID = 126
META = json.load(open(f'{ROOT}/data/meta.json')); CH = META['characters']

# Guide errors fixed in the app (reported to Kyle Nov. 29, 2026)
FIX = {'Marvel Unleashed': 'Marvel Unleashed (2023)', 'Giant-Size Spider-Gwen': 'Giant-Size Spider-Gwen (2024)',
       'Sensational She-Hulk': 'Sensational She-Hulk (2023)',
       'Free Comic Book Day: 2024: Ultimate Universe/Spider-Man (2024)': 'Free Comic Book Day 2024: Ultimate Universe/Spider-Man (2024)'}
NOTES = {
    "The internal chronology doesn't make total sense.": "The internal chronology here doesn't fully hold together.",
    "Spider-Man's appearances in the various titles doesn't make much sense with the ASM through line.":
        "Spider-Man's appearances across these titles don't line up neatly with Amazing Spider-Man.",
    "Follows the previous arc pretty closely, but we jump in time.": "Picks up close to the previous arc, but with a jump in time.",
    "Skip Weapon X-Traction.": "Skip the Weapon X-Traction crossover.",
    "Only the first story.": "Only read the first story in this one.",
    "The Spider-Men story in Web of Spider-Man #1 doesn't fit here chronologically, so see that as a flashback.":
        "The Spider-Men story in Web of Spider-Man #1 doesn't fit here chronologically, so read it as a flashback.",
    "Read only the Blood Hunt part of this issue. You'll get back to the X-Men story in the next chapter.":
        "Only read the Blood Hunt part for now. The X-Men story comes up in the next chapter.",
}
# Series not seen in earlier chapters -> character bucket (tie-ins go to their hero, event books to the event)
CHAR = {
    'Deadpool & Wolverine: WWIII (2024)': 'Deadpool', 'Moon Knight: Fist of Khonshu (2024)': 'Moon Knight', 'Spider-Society (2024)': 'Spider-Man',
    'X-Men: From the Ashes Infinity Comic (2024)': 'X-Men',
    'Amazing Spider-Man Annual (2024)': 'Spider-Man', 'Amazing Spider-Man Family (2008)': 'Spider-Man',
    'Amazing Spider-Man: Blood Hunt (2024)': 'Spider-Man', 'Amazing Spider-Man: Gang War - First Strike (2023)': 'Gang War',
    'Annihilation 2099 (2024)': 'Spider-Man 2099', 'Avengers Annual (2024)': 'Avengers', 'Black Panther: Blood Hunt (2024)': 'Black Panther',
    'Black Widow & Hawkeye (2024)': 'Black Widow', 'Black Widow: Venomous (2024)': 'Black Widow', 'Blade (2023)': 'Blade',
    'Blood Hunt (2024)': 'Blood Hunt', 'Blood Hunters (2024)': 'Blood Hunt', 'Carnage (2023)': 'Carnage', 'Crypt of Shadows (2023)': 'Werewolf by Night',
    'Daredevil (2023)': 'Daredevil', 'Daredevil: Gang War (2023)': 'Daredevil', 'Daredevil: Woman Without Fear (2024)': 'Elektra',
    'Deadly Hands of Kung Fu: Gang War (2023)': 'Shang-Chi', 'Deadpool (2024)': 'Deadpool', 'Dracula: Blood Hunt (2024)': 'Dracula',
    'Edge of Spider-Verse (2024)': 'Spider-Man', 'Free Comic Book Day 2024: Blood Hunt/X-Men (2024)': 'Blood Hunt',
    'Free Comic Book Day 2024: Ultimate Universe/Spider-Man (2024)': 'Spider-Man', 'G.O.D.S. (2023)': 'G.O.D.S.',
    'Ghost Rider Annual (2023)': 'Ghost Rider', 'Ghost Rider: Final Vengeance (2024)': 'Ghost Rider', 'Giant-Size Daredevil (2024)': 'Daredevil',
    'Giant-Size Fantastic Four (2024)': 'Fantastic Four', 'Giant-Size Hulk (2024)': 'Hulk', 'Giant-Size Spider-Gwen (2024)': 'Spider-Gwen',
    'Giant-Size Spider-Man (2024)': 'Spider-Man', "Hallows' Eve: The Big Night (2023)": "Hallows' Eve", 'Hulk: Blood Hunt (2024)': 'Hulk',
    'Immortal Thor Annual (2024)': 'Thor', 'Incredible Hulk Annual (2024)': 'Hulk', 'Jackpot & Black Cat (2024)': 'Black Cat',
    'Jackpot (2024)': 'Spider-Man', 'Kid Venom (2024)': 'Venom', 'Kid Venom: Origins (2024)': 'Venom', 'Luke Cage: Gang War (2023)': 'Luke Cage',
    'Marvel Unleashed (2023)': 'Lockjaw', 'Midnight Sons: Blood Hunt (2024)': 'Midnight Suns', "Miguel O'Hara: Spider-Man 2099 (2024)": 'Spider-Man 2099',
    'Miles Morales: Spider-Man Annual (2024)': 'Spider-Man', 'Moon Knight Annual (2024)': 'Moon Knight', 'Ms. Marvel Annual (2024)': 'Ms. Marvel',
    'NYX (2024)': 'X-Men', 'Namor (2024)': 'Namor', 'Phoenix (2024)': 'Jean Grey', 'Punisher (2023)': 'Punisher', 'Roxxon Presents: Thor (2024)': 'Thor',
    'Scarlet Witch & Quicksilver (2024)': 'Scarlet Witch', 'Scarlet Witch (2024)': 'Scarlet Witch', 'Sensational She-Hulk (2023)': 'She-Hulk',
    'Spider-Boy Annual (2024)': 'Spider-Boy', 'Spider-Gwen: Smash (2023)': 'Spider-Gwen', 'Spider-Gwen: The Ghost-Spider (2024)': 'Spider-Gwen',
    'Spider-Man: Shadow of the Green Goblin (2024)': 'Spider-Man', 'Spider-Woman (2023)': 'Spider-Woman', 'Strange Academy: Blood Hunt (2024)': 'Strange Academy',
    'Superior Spider-Man (2023)': 'Spider-Man', 'Thanos Annual (2024)': 'Thanos', 'The Sentry (2023)': 'Sentry', 'The Spectacular Spider-Men (2024)': 'Spider-Man',
    'The Superior Spider-Man Returns (2023)': 'Spider-Man', 'Thunderbolts (2023)': 'Thunderbolts', 'Timeless (2023)': 'Kang', 'Uncanny X-Men (2024)': 'X-Men',
    'Union Jack the Ripper: Blood Hunt (2024)': 'Union Jack', 'Vengeance of the Moon Knight (2024)': 'Moon Knight', 'Venom War (2024)': 'Venom War',
    'Venom War: Carnage (2024)': 'Carnage', 'Venom War: Deadpool (2024)': 'Deadpool', 'Venom War: Fantastic Four (2024)': 'Fantastic Four',
    "Venom War: It's Jeff! (2024)": 'Venom War', 'Venom War: Lethal Protectors (2024)': 'Venom War', 'Venom War: Spider-Man (2024)': 'Spider-Man',
    'Venom War: Venomous (2024)': 'Venom War', 'Venom War: Wolverine (2024)': 'Wolverine', 'Venom War: Zombiotes (2024)': 'Venom War',
    'Venom: Separation Anxiety (2024)': 'Venom', 'Venomverse Reborn (2024)': 'Venom', 'Weapon X-Men (2024)': 'Wolverine',
    'Web of Spider-Man (2024)': 'Spider-Man', 'Werewolf by Night (2023)': 'Werewolf by Night', 'Werewolf by Night: Blood Hunt (2024)': 'Werewolf by Night',
    'White Widow (2023)': 'Black Widow', 'Wolverine Annual (2024)': 'Wolverine', 'Wolverine: Blood Hunt (2024)': 'Wolverine',
    "Women of Marvel (2024)": "Marvel's Voices", 'X-Force (2024)': 'X-Men', 'X-Men (2024)': 'X-Men', 'X-Men: Blood Hunt - Jubilee (2024)': 'X-Men',
    'X-Men: Blood Hunt - Laura Kinney the Wolverine (2024)': 'X-23', 'X-Men: Blood Hunt - Magik (2024)': 'X-Men', 'X-Men: Blood Hunt - Psylocke (2024)': 'Psylocke',
    'X-Men: Heir of Apocalypse (2024)': 'X-Men', 'X-Men: Wedding Special (2024)': 'X-Men',
}
# Characters already used by these series in earlier chapters
known = {}
import glob
for f in glob.glob(f'{ROOT}/data/c1*.json'):
    if f.endswith(f'c{SID}.json'): continue
    for r in json.load(open(f)):
        if r[0] == 'i' and isinstance(r[5], int) and r[5] >= 0:
            known.setdefault(re.sub(r'\s+#.*$', '', r[2]), {}).setdefault(r[5], 0); known[re.sub(r'\s+#.*$', '', r[2])][r[5]] += 1

def cid(series):
    if series in known: return max(known[series], key=known[series].get)
    name = CHAR[series]
    if name not in CH: CH.append(name)
    return CH.index(name)

def fix(s): return s.replace('’', "'").replace('‘', "'").replace('“', '"').replace('”', '"')

entries = []
for line in open(f'{ROOT}/tools/cg_c126.txt').read().splitlines():
    if not line.strip(): continue
    if line.startswith('#'):
        ev = line.split(' EVENT ', 1)[1] if ' EVENT ' in line else ''
        entries.append({'event': ev, 'dates': '', 'items': []}); continue
    k, v = line[0], fix(line[2:])
    e = entries[-1]
    if k == 'd': e['dates'] = v
    else: e['items'].append((k, v))

rows, n, events = [], 0, {}
for e in entries:
    title, first, pending = e['event'], True, []
    for k, v in e['items']:
        if k == 't': title = v
        elif k == 'n':
            v = re.sub(r'^Note:\s*', '', v); v = NOTES.get(v, v)
            if first: pending.append(['n', v])
            else: rows.append(['n', v])
        elif k == 'l':
            vid, s = v.split(' ', 1)
            m = re.match(r'^(.*?)\s+#(\d+)(?:-(\d+))?$', s)
            series = FIX.get(m[1], m[1]); lo, hi = int(m[2]), int(m[3] or m[2])
            label = f'{series} #{lo}' + (f'-{hi}' if hi != lo else '')
            rows.append(['a', label, title, e['dates'] if first else '', int(vid)])
            if first: rows += pending; pending = []
            first = False
            c = cid(series)
            for x in range(lo, hi + 1):
                n += 1; rows.append(['i', n, f'{series} #{x}', '', '', c, []])
                if e['event']: events.setdefault(e['event'], []).append(n)

json.dump(rows, open(f'{ROOT}/data/c{SID}.json', 'w'), ensure_ascii=False, separators=(',', ':'))
evs = [x for x in META['events'] if str(SID) not in x['issues']]
at = next(i for i, x in enumerate(evs) if x['name'] == 'Fall of X') + 1
new = [{'name': k, 'issues': {str(SID): v}, 'total': len(v)} for k, v in events.items()]
META['events'] = evs[:at] + new + evs[at:]
json.dump(META, open(f'{ROOT}/data/meta.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print('issues', n, 'arcs', sum(1 for r in rows if r[0] == 'a'), 'events', {k: len(v) for k, v in events.items()})
