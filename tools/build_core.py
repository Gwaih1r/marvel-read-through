"""Builds data/core.json: per Modern chapter, the header indices (0-based count of 'a' rows)
of lines on the Core list. A chapter checked by hand takes its list from tools/labels.py. In the rest,
a line is Core if any of its issues matches tools/core_spec.py. Also builds data/rated.json for the
checked chapters: "arcs" holds cards whose issues average high enough (by the card's first header),
"lines" the same for each guide line, which is what an event card shows on its issues."""
import json, re, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from core_spec import KEEP
import labels, contextlib, io
with contextlib.redirect_stdout(io.StringIO()):
    from recap_todo import arcs as cards
D = os.path.join(HERE, '..', 'data')
def num(x):
    try: return float(x)
    except: return None
def keep(title):
    m = re.match(r'(.*?) #(.*)', title)
    s, n = (m.group(1), m.group(2)) if m else (title, None)
    if s not in KEEP: return False
    rs = KEEP[s]
    if rs is None: return True
    v = num(n); return v is not None and any(lo <= v <= hi for lo, hi in rs)
out = {}; tot = 0; rated = {}
for ch in json.load(open(os.path.join(D, 'chapters.json'))):
    if not 100 <= ch['id'] < 200: continue
    ai = -1; cur = None; hits = []
    for r in json.load(open(os.path.join(D, f"c{ch['id']}.json"))):
        if r[0] == 'a': ai += 1; cur = ai
        elif r[0] == 'i' and cur is not None and keep(r[2]) and (not hits or hits[-1] != cur): hits.append(cur)
    if ch['id'] in labels.CORE:
        want = set(labels.CORE[ch['id']]); lines = []
        for r in json.load(open(os.path.join(D, f"c{ch['id']}.json"))):
            if r[0] == 'a': lines.append((r[1], []))
            elif r[0] == 'i': lines[-1][1].append(r[2])
        missing = want - {t for t, _ in lines}
        assert not missing, missing
        hits = [k for k, (t, _) in enumerate(lines) if t in want]
        sc, good = labels.SCORES[ch['id']], set(labels.ACCLAIMED.get(ch['id'], []))
        assert good <= {t for t, _ in lines}
        def score(x):
            m = re.match(r'(.*) #(\d+)$', x); v = sc.get(m[1], {}).get(int(m[2])) if m else None
            if v is None: print('no score', x)
            return v
        S = [[score(x) for x in iss] for _, iss in lines]
        ok = lambda v: None not in v and len(v) and sum(v) / len(v) >= labels.RATED_AT
        keys = sorted(cards(ch['id'])); arcs_ = []
        own = cards(ch['id'], heads=True)
        for k in keys:
            v = [x for h in own[k] for x in S[h]]
            if ok(v) or any(lines[h][0] in good for h in own[k]): arcs_.append(k)
        rated[str(ch['id'])] = {'arcs': arcs_, 'lines': [k for k, v in enumerate(S) if ok(v) or lines[k][0] in good]}
    out[str(ch['id'])] = hits; tot += len(hits)
json.dump(out, open(os.path.join(D, 'core.json'), 'w'), separators=(',', ':'))
json.dump(rated, open(os.path.join(D, 'rated.json'), 'w'), separators=(',', ':'))
print('core lines', tot)
