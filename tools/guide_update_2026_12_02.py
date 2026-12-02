"""Apply the Continuity Guide update of Dec. 2, 2026, checked against every Marvel chapter page on continuityguide.net
the same day (Kyle's screenshot of Tommy's post listed the headline changes; the "wrong dates" and "issues that popped
in twice" fixes weren't itemized, so each chapter page was compared with the app):

  Modern
  - Ch 5, World War Hulk: Amazing Spider-Man (1999) #546-548 leave the One More Day entry for a new "Brand New Day"
    entry, which opens with the new Free Comic Book Day 2007: Spider-Man (2007) #1
  - Ch 7, Dark Reign: Dark Reign: Fantastic Four #1-5 moves ahead of Mighty Avengers #24-26
  - Ch 13, Original Sin: All-New Invaders #6-15 removed; All-New X-Men #31 moves to Axis; Wolverine and the X-Men (2014)
    #1-6 moves in from Axis, after Iron Fist: The Living Weapon
  - Ch 14, Axis: Hulk (2014) #5-10 moves to after Thor (2014) #3-4; All-New X-Men #31 joins #32-37; Angela and
    S.H.I.E.L.D. (2014) get one card per Marvel app collection
  - Ch 15, Secret Wars: Captain America: White is now #0, #1-4 and #5 (the old #6 row didn't exist; the date note now
    mentions #0 came out in 2008, edited by hand after this ran)
  - Ch 22, King in Black: Empyre: X-Men #2 moves up to join #1
  - Ch 26, Blood Hunt: Uncanny X-Men (2024) #1-6 moves up to right after X-Men (2024) #1-7

  Pre-Modern
  - Ch 2, Kree/Skrull War: Avengers (1963) #62 and Daredevil (1964) #85 added
  - Ch 6, Secret Wars II: the doubled Avengers #250 and Doctor Strange #71-73 lose their first copies
  - Ch 8, Infinity Gauntlet: Avengers: Deathtrap - The Vault dated 23 Jul 1991 (the old "came out in 1993" note goes)
  - Ch 10, Age of Apocalypse: The Adventures of Cyclops and Phoenix is #1-4 (there's no #5)
  - Ch 12, Heroes Reborn: year typos in five date ranges fixed; Excalibur #122-123 and Iron Man (1998) #7 lose
    their doubled copies

Not applied: Maximum Security's doubled Generation X #55 (removing it renumbers issues Kyle has checked off there;
held for his call). The guide's new Iron Man (1998) #5-6 and #7 dates look wrong and are left as they were, flagged to Kyle.

Moving rows renumbers issues and arc headers, so recaps, flagged recaps, events and twins are carried along, the same
way as tools/guide_update_2026_12_01.py. Firestore had no progress documents for any chapter renumbered here.
Run once: python3 tools/guide_update_2026_12_02.py"""
import json, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = lambda *a: os.path.join(ROOT, *a)
load = lambda p: json.load(open(p))
CH = load(P('data', 'chapters.json'))
SPLIT = {c['id']: set(c.get('split', [])) for c in CH}
SIDS = (105, 107, 113, 114, 115, 122, 126, 202, 206, 208, 210, 212)
rows = {s: [list(r) for r in load(P('data', f'c{s}.json'))] for s in SIDS}


def keys(sid, rs):
    """Arc key of every header row (by id of the row), matching the app and tools/recap_todo.py."""
    out, first, ai, last, prev_name, split = {}, {}, -1, None, None, SPLIT.get(sid, set())
    for r in rs:
        if r[0] != 'a':
            continue
        ai += 1
        if last is not None and not r[2] and not r[3]:
            out[id(r)] = last; continue
        if r[2] in split:
            k = last if last is not None and prev_name == r[2] and not r[3] else ai
        else:
            k = first.setdefault(r[2], ai) if r[2] else ai
        out[id(r)] = k; last = k; prev_name = r[2]
    return out


old_keys = {s: keys(s, rows[s]) for s in SIDS}
old_num = {s: {id(r): r[1] for r in rows[s] if r[0] == 'i'} for s in SIDS}
row_sid = {id(r): s for s in SIDS for r in rows[s]}
_keep = [r for s in SIDS for r in rows[s]]  # hold the original rows so their ids are never reused


def hdr(rs, series, nth=0):
    hits = [k for k, r in enumerate(rs) if r[0] == 'a' and r[1] == series]
    return hits[nth]


def block(rs, series, nth=0):
    """Index range of an arc header and everything under it up to the next header."""
    i = hdr(rs, series, nth)
    j = next((k for k in range(i + 1, len(rs)) if rs[k][0] == 'a'), len(rs))
    return i, j


def issue(name, char):
    return ['i', 0, name, '', '', char, []]


def after(rs, series, new):
    _, j = block(rs, series); rs[j:j] = new


# ---------------- Ch 5, World War Hulk
r5 = rows[105]
i, j = block(r5, 'Amazing Spider-Man (1999) #545-548')
asm = r5[i:j]
assert [x[2] for x in asm[1:]] == [f'Amazing Spider-Man (1999) #{n}' for n in range(545, 549)]
hdr545 = ['a', 'Amazing Spider-Man (1999) #545', asm[0][2], '', 8616]
hdr546 = ['a', 'Amazing Spider-Man (1999) #546-548', 'Brand New Day', '', 8618]
fcbd = ['a', 'Free Comic Book Day 2007: Spider-Man (2007) #1', 'Brand New Day', '5 May 2007 - 23 Jan 2008', 21489]
fnote = ['n', "Guide lists the start date as 9 Jan 2008. The Free Comic Book Day issue came out 5 May 2007."]
r5[i:j] = [hdr545, asm[1], fcbd, fnote, issue('Free Comic Book Day 2007: Spider-Man (2007) #1', asm[1][5]), hdr546] + asm[2:]
r5[hdr(r5, 'Amazing Spider-Man (1999) #544')][3] = '6 Sep 2007 - 28 Dec 2007'

# ---------------- Ch 7, Dark Reign
r7 = rows[107]
i, j = block(r7, 'Dark Reign: Fantastic Four (2009) #1-5'); ff = r7[i:j]; del r7[i:j]
i = hdr(r7, 'Mighty Avengers (2007) #24-26'); r7[i:i] = ff

# ---------------- Ch 13, Original Sin / Ch 14, Axis
r13, r14 = rows[113], rows[114]
for s in ('All-New Invaders (2014) #6-12', 'All-New Invaders (2014) #13-15'):
    i, j = block(r13, s); del r13[i:j]
i, j = block(r13, 'All-New X-Men (2012) #31'); anxm31 = r13[i + 1:j]; del r13[i:j]
assert [x[2] for x in anxm31 if x[0] == 'i'] == ['All-New X-Men (2012) #31']
anxm31 = [x for x in anxm31 if x[0] == 'i']

i, j = block(r14, 'Wolverine and the X-Men (2014) #1-6'); watxm = r14[i:j]; del r14[i:j]
watxm = [watxm[0], ['n', "Young Cyclops shouldn't be in #4 after The Trial of Jean Grey, but there's no better spot for this arc."]] + \
        [x for x in watxm[1:] if x[0] == 'i']
watxm[0][2], watxm[0][3] = 'Tomorrow Never Learns', '5 Mar 2014 - 23 Jul 2014'
after(r13, 'Iron Fist: The Living Weapon (2014) #1-12', watxm)

hulk = []
for s in ('Hulk (2014) #5-6', 'Hulk Annual (2014) #1', 'Hulk (2014) #7-10'):
    i, j = block(r14, s); hulk += r14[i:j]; del r14[i:j]
after(r14, 'Thor (2014) #3-4', hulk)

i, j = block(r14, 'All-New X-Men (2012) #32-37')
r14[i][1] = 'All-New X-Men (2012) #31-37'
k = next(k for k in range(i, j) if r14[k][0] == 'i')
r14[k:k] = anxm31
notes = [k for k in range(i, j) if r14[k][0] == 'n']
r14[notes[0]][1] = ("Guide lists the end date as 28 Feb 2015. Issue #37 came out 11 Mar 2015. #31 follows on from Uncanny "
                    "X-Men at the end of Original Sin, but a lot happens between that issue and this adventure.")


def split_card(rs, series, parts):
    """parts: [(series, viewer id, issue names)] replacing one header with one per Marvel app collection."""
    i, j = block(rs, series); body = rs[i + 1:j]; h = rs[i]; out = []
    by = {x[2]: x for x in body if x[0] == 'i'}; extra = [x for x in body if x[0] != 'i']
    for n, (s, vid, names) in enumerate(parts):
        out.append(['a', s, h[2], h[3] if n == 0 else '', vid])
        if n == 0: out += extra
        out += [by.pop(x) for x in names]
    assert not by
    rs[i:j] = out


A = "Angela: Asgard's Assassin (2014) #"
split_card(r14, A + '1-6', [(A + '1', 12191, [A + '1']), (A + '2', 12247, [A + '2']), (A + '3-6', 12188, [A + f'{n}' for n in range(3, 7)])])
S = 'S.H.I.E.L.D. (2014) #'
split_card(r14, S + '1-4', [(S + '1', 12212, [S + '1']), (S + '2', 12274, [S + '2']), (S + '3-4', 12209, [S + '3', S + '4'])])

# ---------------- Ch 15, Secret Wars: Captain America: White
r15 = rows[115]
W = 'Captain America: White (2015) #'
i, j = block(r15, W + '1-6')
body = r15[i + 1:j]; h = r15[i]
iss = {x[2]: x for x in body if x[0] == 'i'}
del iss[W + '6']
r15[i:j] = [['a', W + '0', h[2], h[3], 27248]] + [x for x in body if x[0] == 'n'] + [issue(W + '0', iss[W + '1'][5]),
            ['a', W + '1-4', h[2], '', 12712]] + [iss[W + f'{n}'] for n in range(1, 5)] + [['a', W + '5', h[2], '', 12975], iss[W + '5']]

# ---------------- Ch 22, King in Black: Empyre: X-Men
r22 = rows[122]
E = 'Empyre: X-Men (2020) #'
i, j = block(r22, E + '2-4')
x2 = r22[i + 1]; assert x2[2] == E + '2'
del r22[i + 1]; r22[i][1], r22[i][4] = E + '3-4', 32637
i, j = block(r22, E + '1'); r22[i][1] = E + '1-2'; r22[j:j] = [x2]

# ---------------- Ch 26, Blood Hunt
r26 = rows[126]
i, j = block(r26, 'Uncanny X-Men (2024) #1-6'); ux = r26[i:j]; del r26[i:j]
after(r26, 'X-Men (2024) #1-7', ux)

# ---------------- Pre-Modern 2, Kree/Skrull War
r202 = rows[202]
i, j = block(r202, 'Avengers (1963) #61'); r202[i][1] = 'Avengers (1963) #61-62'
r202[j:j] = [issue('Avengers (1963) #62', r202[j - 1][5])]
i, j = block(r202, 'Daredevil (1964) #82-84'); r202[i][1] = 'Daredevil (1964) #82-85'
r202[j:j] = [issue('Daredevil (1964) #85', r202[j - 1][5])]

# ---------------- Pre-Modern 6, Secret Wars II: first copies of the doubled entries go
r206 = rows[206]
i, j = block(r206, 'Avengers (1963) #250', 0); assert not r206[i][3]; del r206[i:j]
i, j = block(r206, 'Doctor Strange (1974) #71-73', 0); assert r206[i][3]; del r206[i:j]

# ---------------- Pre-Modern 8, Infinity Gauntlet
r208 = rows[208]
i, j = block(r208, 'Avengers: Deathtrap - The Vault (1991) #1')
r208[i][3] = '23 Jul 1991'
r208[i + 1:j] = [x for x in r208[i + 1:j] if not (x[0] == 'n' and '1993' in x[1])]

# ---------------- Pre-Modern 10, Age of Apocalypse
r210 = rows[210]
i, j = block(r210, 'The Adventures of Cyclops and Phoenix (1994) #1-5')
r210[i][1] = 'The Adventures of Cyclops and Phoenix (1994) #1-4'
assert r210[j - 1][2].endswith('#5'); del r210[j - 1]

# ---------------- Pre-Modern 12, Heroes Reborn
r212 = rows[212]
for s, d in (('Daredevil (1964) #361-362', '10 Dec 1996 - 2 Jan 1997'), ('Fantastic Four (1996) #7-10', '5 Mar 1997 - 10 Sep 1997'),
             ('Deadpool (1997) #12-15', '26 Nov 1997 - 25 Feb 1998'), ('X-Men (1991) #72', '17 Dec 1997 - 13 May 1998'),
             ('Captain America (1998) #9-13', '15 Jul 1998 - 18 Nov 1998')):
    r212[hdr(r212, s)][3] = d
i, j = block(r212, 'Excalibur (1988) #122-125')
r212[i][1], r212[i][3], r212[i][4] = 'Excalibur (1988) #124-125', '29 Jul 1998 - 26 Aug 1998', 4224
r212[i + 1:j] = [x for x in r212[i + 1:j] if x[2] not in ('Excalibur (1988) #122', 'Excalibur (1988) #123')]
i, j = block(r212, 'Iron Man (1998) #5-7')
r212[i][1] = 'Iron Man (1998) #5-6'
assert r212[j - 1][2] == 'Iron Man (1998) #7'; del r212[j - 1]

# ---------------- renumber issues and build the maps
num_map = {s: {} for s in SIDS}   # (old sid, old n) -> (new sid, new n)
for s in SIDS:
    n = 0
    for r in rows[s]:
        if r[0] == 'i':
            n += 1
            if id(r) in row_sid:
                num_map[row_sid[id(r)]][old_num[row_sid[id(r)]][id(r)]] = (s, n)
            r[1] = n
new_keys = {s: keys(s, rows[s]) for s in SIDS}
key_map = {s: {} for s in SIDS}   # old key -> (new sid, new key)
for s in SIDS:
    for r in rows[s]:
        if r[0] == 'a' and id(r) in row_sid:
            o = row_sid[id(r)]
            key_map[o].setdefault(old_keys[o][id(r)], (s, new_keys[s][id(r)]))
gone = {s: set(old_keys[s].values()) - set(key_map[s]) for s in SIDS}

for s in SIDS:
    json.dump(rows[s], open(P('data', f'c{s}.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
for c in CH:
    if c['id'] in SIDS:
        t = sum(r[0] == 'i' for r in rows[c['id']])
        if t != c['total']: print(c['id'], c['name'], 'total', c['total'], '->', t)
        c['total'] = t
json.dump(CH, open(P('data', 'chapters.json'), 'w'), ensure_ascii=False, separators=(',', ':'))


def remap_arcs(path, compact):
    d = load(path); out = {k: v for k, v in d.items() if int(k) not in SIDS}
    for s in SIDS:
        for k, v in d.get(str(s), {}).items():
            if int(k) in gone[s]:
                print('dropped', path.split('/')[-1], s, k); continue
            ns, nk = key_map[s].get(int(k), (s, int(k)))
            out.setdefault(str(ns), {}).setdefault(str(nk), v)
    for s in list(out):
        out[s] = dict(sorted(out[s].items(), key=lambda kv: int(kv[0])))
    out = {k: out[k] for k in sorted(out, key=int)}
    if compact: json.dump(out, open(path, 'w'), ensure_ascii=False, separators=(',', ':'))
    else: json.dump(out, open(path, 'w'), ensure_ascii=False, indent=1)


remap_arcs(P('data', 'recaps.json'), True)
remap_arcs(P('tools', 'recap_flagged.json'), False)

# events: an issue keeps its event only if it stays in the same chapter (moved issues left their crossover)
meta = load(P('data', 'meta.json'))
for e in meta['events']:
    iss = {}
    for s, ns in e['issues'].items():
        for n in ns:
            if int(s) in SIDS:
                t = num_map[int(s)].get(n)
                if not t or t[0] != int(s):
                    print('event', e['name'], 'drops', s, n); continue
            else:
                t = (int(s), n)
            iss.setdefault(str(t[0]), []).append(t[1])
    e['issues'] = {k: sorted(v) for k, v in iss.items()}
    e['total'] = sum(len(v) for v in iss.values())
json.dump(meta, open(P('data', 'meta.json'), 'w'), ensure_ascii=False, separators=(',', ':'))

# twins: Pre-Modern side -> Modern side
tw = load(P('data', 'twins.json')); out = {}
for s, m in tw.items():
    for n, (os_, on) in m.items():
        a = num_map[int(s)].get(int(n), (int(s), int(n))) if int(s) in SIDS else (int(s), int(n))
        b = num_map[os_].get(on, (os_, on)) if os_ in SIDS else (os_, on)
        out.setdefault(str(a[0]), {})[str(a[1])] = [b[0], b[1]]
json.dump(out, open(P('data', 'twins.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
print('arc keys moved:', {s: len({k: v for k, v in m.items() if v != (s, k)}) for s, m in key_map.items()})
