"""Matches the arc cards to the Continuity Guide as it stood on Dec. 21, 2026, after comparing every Marvel and DC page.
Run once, after tools/build_c126.py and tools/build_c127_129.py (Chapters 26 and 27 were rebuilt from fresh dumps).

What it does:
- Chapter 4: Civil War: Choosing Sides is #1, not #0. Annihilation starts in March 2006.
- Chapter 7: the Captain America: Reborn crossover ends with Who Will Wield the Shield, not the parody one-shot Who Won't.
- Chapters 11 and 15: the guide moved All-New Ultimates to the end of the Ultimate chapter and reads Miles Morales straight through.
- Chapter 15: each Battleworld series is its own guide entry, so the "Secret Wars crossover" title stays only on the event.
- Chapter 23: She-Hulk #1-5 is two entries, with Fantastic Four #37-39 between them.
- Chapter 24: Sabretooth & The Exiles #1-5 added at the end.
- Titles that differed only in capitals or punctuation inside one entry are made the same, so they stay on one card.
- recaps.json, recap_flagged.json and the events in meta.json follow their arcs and issues to the new positions. A recap that
  covered two different series under one shared title is divided between their cards."""
import json, os, re, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = lambda *a: os.path.join(ROOT, *a)
load = lambda p: json.load(open(p))
def save(p, d, indent=None): json.dump(d, open(p, 'w'), ensure_ascii=False, separators=None if indent else (',', ':'), indent=indent)
CH = load(P('data', 'chapters.json')); META = load(P('data', 'meta.json'))
SIDS = [c['id'] for c in CH if 100 <= c['id'] < 126 or c['id'] in (601, 700, 701, 702, 703)]
rows = {s: load(P('data', f'c{s}.json')) for s in SIDS}
old_key = {s: {id(r): i for i, r in enumerate([r for r in rows[s] if r[0] == 'a'])} for s in SIDS}
old_num = {s: {id(r): r[1] for r in rows[s] if r[0] == 'i'} for s in SIDS}

def head(s, label, nth=0): return [r for r in rows[s] if r[0] == 'a' and r[1] == label][nth]
def block(s, h):  # a header and everything under it, up to the next header
    i = next(k for k, r in enumerate(rows[s]) if r is h); j = i + 1
    while j < len(rows[s]) and rows[s][j][0] != 'a': j += 1
    return i, j

# Chapter 4
h = head(104, 'Civil War: Choosing Sides (2006) #0'); h[1] = 'Civil War: Choosing Sides (2006) #1'
i, j = block(104, h); rows[104][i + 1][2] = 'Civil War: Choosing Sides (2006) #1'
head(104, 'Annihilation Prologue (2006) #1')[3] = '15 Mar 2006 - 4 Apr 2007'
# Chapter 7. The writers on file belong to the parody issue, so the credit goes back to the nightly backfill.
h = head(107, "Captain America: Who Won't Wield the Shield (2010) #1"); h[1] = 'Captain America: Who Will Wield the Shield (2010) #1'; h[4] = 14364
i, j = block(107, h); rows[107][i + 1][2] = h[1]; rows[107][i + 1][6] = []
head(107, 'Agents of Atlas (2009) #10-11')[2] = ''  # the end of Turf Wars, not of the Dark Reign arc before it
# Chapters 11 and 15
a1, a2 = head(115, 'All-New Ultimates (2014) #1-3'), head(115, 'All-New Ultimates (2014) #4-12')
moved = []
for h in (a1, a2):
    i, j = block(115, h); moved += [r for r in rows[115][i + 1:j]]; del rows[115][i:j]
m1, m2 = head(115, 'Miles Morales: Ultimate Spider-Man (2014) #1-9'), head(115, 'Miles Morales: Ultimate Spider-Man (2014) #10-12')
m1[1] = 'Miles Morales: Ultimate Spider-Man (2014) #1-12'; rows[115].remove(m2)
rows[111] += [['a', 'All-New Ultimates (2014) #1-12', '', '9 Apr 2014 - 14 Jan 2015', 17821]] + moved
head(111, 'Survive! (2014) #1')[3] = ''  # part of the Cataclysm event, not an entry of its own
# Chapter 15: Battleworld
in_event = False
for r in rows[115]:
    if r[0] != 'a' or r[2] != 'Secret Wars crossover': continue
    if r[3]: in_event = r[1].startswith('Free Comic Book Day 2015')
    if not in_event: r[2] = ''
# Chapter 22: the guide keeps Symbiote Spider-Man apart from the event it leads into
head(122, 'Symbiote Spider-Man: King in Black (2020) #1-5')[2] = ''
# Chapter 23
h = head(123, 'She-Hulk (2022) #1-5'); i, j = block(123, h); iss = rows[123][i + 1:j]; assert len(iss) == 5
f = head(123, 'Fantastic Four (2018) #37-39'); a, b = block(123, f); assert a == j
h[1], h[3] = 'She-Hulk (2022) #1-3', '19 Jan 2022 - 6 Apr 2022'
rows[123][i:b] = [h] + iss[:3] + rows[123][a:b] + [['a', 'She-Hulk (2022) #4-5', h[2], '29 Jun 2022 - 20 Jul 2022', 35750]] + iss[3:]
# Chapter 24
xmen = META['characters'].index('X-Men')
sab = next((r[5] for s in SIDS for r in rows[s] if r[0] == 'i' and r[2].startswith('Sabretooth (2022)')), xmen)
rows[124] += [['a', 'Sabretooth & The Exiles (2022) #1-5', '', '9 Nov 2022 - 29 Mar 2023', 34744]] + [['i', 0, f'Sabretooth & The Exiles (2022) #{n}', '', '', sab, []] for n in range(1, 6)]
# One spelling per title inside an entry
norm = lambda t: re.sub(r'[^a-z0-9]', '', t.lower())
for s in SIDS:
    last = None
    for r in rows[s]:
        if r[0] != 'a': continue
        if not r[3] and last and r[2] and r[2] != last and norm(r[2]) == norm(last): print('title', s, repr(r[2]), '->', repr(last)); r[2] = last
        if r[2] or r[3]: last = r[2]

# Renumber, then move everything that points at an issue number or an arc key
num, key = {}, {}
moved_num = {id(r): old_num[115][id(r)] for r in moved if r[0] == 'i'}
for s in SIDS:
    n = -1; k = 0
    for r in rows[s]:
        if r[0] == 'a':
            n += 1
            if id(r) in old_key[s]: key[(s, old_key[s][id(r)])] = n
        elif r[0] == 'i':
            k += 1
            if id(r) in old_num[s]: num[(s, old_num[s][id(r)])] = (s, k)
            elif id(r) in moved_num: num[(115, moved_num[id(r)])] = (s, k)
            r[1] = k
for e in META['events']:
    iss = {}
    for s, ns in e['issues'].items():
        for n in ns:
            t = num.get((int(s), n), (int(s), n)); iss.setdefault(str(t[0]), []).append(t[1])
    e['issues'] = {k: sorted(v) for k, v in iss.items()}; assert sum(map(len, iss.values())) == e['total'], e['name']
for s in SIDS: save(P('data', f'c{s}.json'), rows[s])
save(P('data', 'meta.json'), META)
JOIN = {114: ['Friend From Foe']}  # a two-part crossover that hands off from one book to the other
for c in CH:
    c.pop('split', None)
    if c['id'] in JOIN: c['join'] = JOIN[c['id']]
    c['total'] = sum(r[0] == 'i' for r in load(P('data', f"c{c['id']}.json")))
save(P('data', 'chapters.json'), CH)

def remap(path, indent=None):
    d = load(path)
    for s in list(d):
        if int(s) in SIDS: d[s] = {str(key.get((int(s), int(k)), int(k))): v for k, v in d[s].items()}
    return d
flags = remap(P('tools', 'recap_flagged.json')); save(P('tools', 'recap_flagged.json'), flags, 1)
rec = remap(P('data', 'recaps.json'))
def at(s, label, title, nth=0):
    hs = [r for r in rows[s] if r[0] == 'a']; return str([i for i, r in enumerate(hs) if r[1] == label and r[2] == title][nth])
def put(s, label, title, text): rec[str(s)][at(s, label, title)] = text
put(105, 'Fantastic Four (1998) #547-550', 'Reconstruction', "The Fantastic Four rescue Sue from the Wizard's Frightful Four on Titan and then help Doctor Strange cut a cosmic infection out of Eternity.")
put(105, 'Captain Marvel (2007) #2-5', 'Reconstruction', 'The returned Mar-Vell learns he is a Skrull sleeper agent but chooses to protect Earth.')
put(106, 'Eternals (2008) #7-9', 'Manifest Destiny', 'Ikaris enlists the X-Men against Druig as the Horde arrives.')
put(106, 'Uncanny X-Men (1963) #500-503', 'Manifest Destiny', "After the X-Men move to San Francisco, Cyclops' team fights Magneto and Madelyne Pryor's Sisterhood.")
put(106, 'New Avengers (2004) #48', 'Dark Reign', 'Norman Osborn turns his Skrull-killing fame into power, replacing S.H.I.E.L.D. with H.A.M.M.E.R. and fielding villains disguised as heroes in his Dark Avengers, while he courts a secret Cabal of villains and the New Avengers try to bring him down.')
put(107, 'Agents of Atlas (2009) #1-5', 'Dark Reign', "Jimmy Woo's Agents of Atlas con Norman Osborn and battle the New Avengers.")
put(107, 'Agents of Atlas (2009) #6-9', 'Turf Wars', "After Namora settles her feud with her cousin Namor in Atlantis and the Agents of Atlas tangle with a rampaging Hulk, Jimmy Woo and M-11 fall into the clutches of Woo's ex-girlfriend Jade Claw, and the team goes to battle with her.")
put(107, 'War Machine (2009) #6-12', 'Dark Reign', "James Rhodes fights Norman Osborn's Iron Patriot before standing trial for war crimes.")
put(108, 'Avengers Prime (2010) #1-5', 'Siege Aftermath', 'Steve Rogers and Tony Stark make peace while fighting beside Thor against Hela across the Nine Realms.')
put(108, 'Thor (2007) #611-614', 'Siege Aftermath', "Thor battles the cursed Disir in Hel and learns Loki's soul is still out there.")
put(110, 'New Avengers (2010) #31-34', 'End Times', 'Daniel Drumm possesses heroes in a revenge attack that kills Victoria Hand before Doctor Strange beats him and is restored as Sorcerer Supreme.')
put(110, 'Avengers (2010) #31-34', 'End Times', 'The founding Avengers bring the Wasp back from the Microverse.')
put(111, 'Ultimate Comics Ultimates (2011) #13-14', 'Divided We Fall', 'As the United States splits apart, Captain America returns and reunites with Iron Man and Thor to stop Texas from launching a nuke.')
put(111, 'Ultimate Comics Spider-Man (2011) #13-14', 'Divided We Fall', 'Miles Morales crosses paths with Captain America as the United States splits apart.')
put(111, 'Ultimate Comics X-Men (2011) #14-15', 'Divided We Fall', "Kitty Pryde's mutants take in a refugee from the camps.")
put(113, 'Inhumanity (2013) #1-2', 'Inhumanity', 'A shattered Karnak warns Medusa and leaps to his death from Stark Tower.')
put(113, 'Avengers Assemble (2012) #21-25', 'Inhumanity', "Spider-Girl, Spider-Woman and Black Widow chase the stolen Terrigen cocoon of Spider-Girl's teacher into a fight with A.I.M.'s Kashmir Vennema and the twisted scientist June Covington.")
put(114, 'The Punisher (2014) #13-18', 'Last Days', 'The Punisher escapes the Howling Commandos, confronts the Pentagon official behind a gas attack and executes Hector Del Sol before Sammy, now calling herself Memento, stabs him.')
put(114, 'Black Widow (2014) #14-18', 'Last Days', "Black Widow works down a kill list to Chaos' leader, the Prophet.")
k = at(122, 'Symbiote Spider-Man: King in Black (2020) #1-5', '')
rec['122'][at(122, 'King in Black: Wiccan and Hulkling (2020) #1', 'King in Black')] = rec['122'].pop(k)  # this one describes the event
# The event card stops at Secret Wars #2, so the ending moves to the card with #7-9
put(115, 'Free Comic Book Day 2015 (Secret Wars) #1', 'Secret Wars crossover', 'When the last two universes collide, Doctor Doom saves the fragments as Battleworld and rules it as God Emperor.')
put(115, 'Secret Wars (2015) #7-9', '', "Survivors from the 616 and Ultimate Earths rise against God Emperor Doom, and the Molecule Man hands Doom's power to Reed Richards, who restores the multiverse.")
# Titles that are now one card carry one recap
for (s, old, new), text in {
    ('116', '77', '76'): "As the team uncovers the Someday Corporation's mutant stasis vaults and Psylocke quits over Magneto's secret dealings with Mystique and Fantomex, a revived and more powerful Elixir vows to raise all of Genosha's dead.",
    ('119', '91', '90'): 'Anti-mutant extremists plotting a new Legacy Virus abduct Colossus before his wedding, and after the X-Men rescue him Kitty Pryde calls it off at the altar and Rogue and Gambit marry instead.',
    ('119', '112', '111'): 'In a run of villain one-shots, Magneto finds a kindred spirit in a teenage waitress, a stranded Mojo plots a new show, the Juggernaut faces his younger self and Emma Frost topples Sebastian Shaw to rule the Hellfire Club.',
}.items(): rec[s].pop(old); rec[s][new] = text
save(P('data', 'recaps.json'), {k: dict(sorted(v.items(), key=lambda kv: int(kv[0]))) for k, v in rec.items()})

W = load(P('tools', 'writers.json'))
if 'Civil War: Choosing Sides (2006) #0' in W: W['Civil War: Choosing Sides (2006) #1'] = W.pop('Civil War: Choosing Sides (2006) #0')
json.dump(W, open(P('tools', 'writers.json'), 'w'), ensure_ascii=False, indent=1)
print({c['id']: c['total'] for c in CH if c['id'] in (104, 107, 111, 115, 123, 124, 126, 127)})
