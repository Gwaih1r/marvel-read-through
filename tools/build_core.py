"""Builds data/core.json: per Modern chapter, the header indices (0-based count of 'a' rows)
of arcs on the Core list. An arc is Core if any of its issues matches tools/core_spec.py."""
import json, re, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from core_spec import KEEP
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
out = {}; tot = 0
for ch in json.load(open(os.path.join(D, 'chapters.json'))):
    if not 100 <= ch['id'] < 200: continue
    ai = -1; cur = None; hits = []
    for r in json.load(open(os.path.join(D, f"c{ch['id']}.json"))):
        if r[0] == 'a': ai += 1; cur = ai
        elif r[0] == 'i' and cur is not None and keep(r[2]) and (not hits or hits[-1] != cur): hits.append(cur)
    out[str(ch['id'])] = hits; tot += len(hits)
json.dump(out, open(os.path.join(D, 'core.json'), 'w'), separators=(',', ':'))
print('core arcs', tot)
