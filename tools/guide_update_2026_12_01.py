"""Apply the Continuity Guide update of Dec. 1, 2026 (the creator's "2026-11-31" post), checked against
continuityguide.net/dark-reign, /siege and /onslaught the same day:
  - Amazing Spider-Man (1999) #617-621 (The Gauntlet: Rhino and Mysterio) moves from the middle of Chapter 8, Siege,
    to the very end of Chapter 7, Dark Reign
  - Amazing Spider-Man (1999) #622-626 (The Gauntlet: Vulture and Morbius) moves to right after Stark Disassembled,
    ahead of the Siege event; #626 leaves the Juggernaut card, which becomes #627-629 with its own dates
  - Wolverine (1988) #101 joins the Wolverine #97-100 entry in Pre-Modern Chapter 11, Onslaught

Moving rows renumbers issues and arc headers, so everything keyed by them is carried along: recaps and flagged
recaps (arc keys), the events in data/meta.json (issue numbers) and the chapter totals. Progress needs no remap:
Firestore had no documents for c107, c108 or c211 when this ran. Writer credits ride along inside the issue rows.
Run once: python3 tools/guide_update_2026_12_01.py"""
import json, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = lambda *a: os.path.join(ROOT, *a)
load = lambda p: json.load(open(p))
CH = load(P('data', 'chapters.json'))
SPLIT = {c['id']: set(c.get('split', [])) for c in CH}
SIDS = (107, 108, 211)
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


def block(rs, header_series):
    """Index range of an arc header and everything under it up to the next header."""
    i = next(k for k, r in enumerate(rs) if r[0] == 'a' and r[1] == header_series)
    j = next((k for k in range(i + 1, len(rs)) if rs[k][0] == 'a'), len(rs))
    return i, j


# --- Siege: pull Rhino and Mysterio out, send it to the end of Dark Reign
s8 = rows[108]
i, j = block(s8, 'Amazing Spider-Man (1999) #617-621')
rhino = s8[i:j]; del s8[i:j]
assert [r[2] for r in rhino[1:]] == [f'Amazing Spider-Man (1999) #{n}' for n in range(617, 622)]
rows[107].extend(rhino)

# --- Siege: Vulture and Morbius becomes #622-626 and moves up after Stark Disassembled
i, j = block(s8, 'Amazing Spider-Man (1999) #622-625'); vult = s8[i:j]; del s8[i:j]
i, j = block(s8, 'Amazing Spider-Man (1999) #626-629'); jugg = s8[i:j]
assert jugg[1][2] == 'Amazing Spider-Man (1999) #626'
vult[0][1], vult[0][3] = 'Amazing Spider-Man (1999) #622-626', '24 Feb 2010 - 24 Mar 2010'
vult.append(jugg.pop(1))
jugg[0][1], jugg[0][3], jugg[0][4] = 'Amazing Spider-Man (1999) #627-629', '31 Mar 2010 - 28 Apr 2010', 8729
s8[i:j] = jugg
_, j = block(s8, 'Invincible Iron Man (2008) #20-24')  # Stark Disassembled, the chapter's first entry
s8[j:j] = vult

# --- Onslaught: Wolverine (1988) #101 joins the #97-100 entry
s11 = rows[211]
i, j = block(s11, 'Wolverine (1988) #97-100')
s11[i][3] = '30 Nov 1995 - 27 Mar 1996'
w100 = s11[j - 1]
assert w100[2] == 'Wolverine (1988) #100'
s11[j:j] = [['a', 'Wolverine (1988) #101', '', '', 19981], ['i', 0, 'Wolverine (1988) #101', '', '', w100[5], []]]

# --- renumber issues and build the maps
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

for s in SIDS:
    json.dump(rows[s], open(P('data', f'c{s}.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
for c in CH:
    if c['id'] in SIDS:
        c['total'] = sum(r[0] == 'i' for r in rows[c['id']])
        print(c['id'], c['name'], 'total', c['total'])
json.dump(CH, open(P('data', 'chapters.json'), 'w'), ensure_ascii=False, separators=(',', ':'))


def remap_arcs(path, compact):
    d = load(path); out = {k: v for k, v in d.items() if int(k) not in SIDS}
    for s in SIDS:
        for k, v in d.get(str(s), {}).items():
            ns, nk = key_map[s].get(int(k), (s, int(k)))
            out.setdefault(str(ns), {})[str(nk)] = v
    for s in SIDS:
        if str(s) in out:
            out[str(s)] = dict(sorted(out[str(s)].items(), key=lambda kv: int(kv[0])))
    out = {k: out[k] for k in sorted(out, key=int)}
    if compact: json.dump(out, open(path, 'w'), ensure_ascii=False, separators=(',', ':'))
    else: json.dump(out, open(path, 'w'), ensure_ascii=False, indent=1)


remap_arcs(P('data', 'recaps.json'), True)
remap_arcs(P('tools', 'recap_flagged.json'), False)

meta = load(P('data', 'meta.json'))
for e in meta['events']:
    iss = {}
    for s, ns in e['issues'].items():
        for n in ns:
            t = num_map[int(s)].get(n, (int(s), n)) if int(s) in SIDS else (int(s), n)
            iss.setdefault(str(t[0]), []).append(t[1])
    e['issues'] = {k: sorted(v) for k, v in iss.items()}
json.dump(meta, open(P('data', 'meta.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
print('arc keys moved:', {s: {k: v for k, v in m.items() if v != (s, k)} for s, m in key_map.items()})
