"""List arcs that still need a recap.

Usage: python3 tools/recap_todo.py [chapter_id ...]
       python3 tools/recap_todo.py --flagged
  chapter_id is 201-215 (Pre-Modern Chapters 1-15, as many as exist) or 100 (Prologue)
  through 126 (Chapter 26). With no ids, prints a per-chapter count of arcs still to do
  and arcs flagged, in priority order: Modern first, then Pre-Modern 3 onward, then Pre-Modern 1
  and 2 last (Kyle hid the Pre-Modern era in the app on Nov. 29, 2026 and went back to Modern).
  --flagged lists every flagged arc, oldest and least-tried first.

Recaps live in data/recaps.json as {"<chapter_id>": {"<arc_key>": "One sentence."}}.
arc_key is the index of the FIRST arc header in that chapter file with the same arc
name (column 3 of an "a" row), counting "a" rows from 0. Arcs that share a name share
one key and one recap, unless the name is in the chapter's "split" list in chapters.json:
then each separate run of that name gets its own key, and a dated header starts a new run. Each line printed below is: arc_key | arc name | every series
range filed under that name | release dates.
"""
import json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
recaps = json.load(open(os.path.join(ROOT, 'data', 'recaps.json')))
# Arcs a run could not verify yet, kept for a deeper search later:
# {"<chapter_id>": {"<arc_key>": {"name": ..., "reason": ..., "tried": ["sources or queries"], "attempts": n, "last": "YYYY-MM-DD"}}}
# Flagged arcs are left out of the normal to-do list so first passes keep moving forward.
FLAG_PATH = os.path.join(ROOT, 'tools', 'recap_flagged.json')
skipped = json.load(open(FLAG_PATH)) if os.path.exists(FLAG_PATH) else {}
RETRY = False
if '--flagged' in sys.argv:
    rows = []
    for sid, arcs_ in skipped.items():
        for key, f in arcs_.items():
            if str(key) in recaps.get(sid, {}):
                continue
            f = f if isinstance(f, dict) else {'reason': f}
            rows.append((f.get('attempts', 1), f.get('last', ''), int(sid), int(key), f))
    rows.sort()
    print(f'{len(rows)} flagged arcs')
    for att, last, sid, key, f in rows:
        print(f"{sid} | {key} | {f.get('name', '')} | attempts {att} | last {last} | {f.get('reason', '')} | tried: {'; '.join(f.get('tried', []))}")
    sys.exit(0)


SPLIT = {c['id']: set(c.get('split', [])) for c in json.load(open(os.path.join(ROOT, 'data', 'chapters.json')))}


def arcs(sid):
    rows = json.load(open(os.path.join(ROOT, 'data', f'c{sid}.json')))
    split = SPLIT.get(sid, set())
    out, first, ai, last = {}, {}, -1, None
    for r in rows:
        if r[0] != 'a':
            continue
        ai += 1
        # Untitled, undated headers belong to the guide entry above them.
        if last is not None and not r[2] and not r[3]:
            out[last]['series'].append(r[1])
            continue
        name = r[2] or r[1]
        # Names in the chapter's "split" list share a key only within one unbroken run (same as the app).
        if r[2] in split:
            key = last if last is not None and out[last]['name'] == name and not r[3] else ai
        else:
            key = first.setdefault(name, ai) if r[2] else ai
        a = out.setdefault(key, {'name': name, 'series': [], 'dates': r[3]})
        a['series'].append(r[1])
        last = key
    return out


CH = json.load(open(os.path.join(ROOT, 'data', 'chapters.json')))
NAME = {c['id']: ('Pre-Modern Chapter %d: %s' % (c['num'], c['name'])) if c.get('era') == 'pre' else ('Chapter %d: %s' % (c['num'], c['name']) if c['num'] else c['name']) for c in CH}
# Kyle hid the Pre-Modern era on Nov. 29, 2026 and is back on Modern, so Modern comes first. Pre-Modern
# follows in case he brings it back, with 1 and 2 (Assemble, Kree/Skrull War, skipped Nov. 28) last.
LAST = [201, 202]
ids = [int(x) for x in sys.argv[1:]] or [c['id'] for c in CH if c.get('era') != 'pre'] + [c['id'] for c in CH if c.get('era') == 'pre' and c['id'] not in LAST] + [i for i in LAST if any(c['id'] == i for c in CH)]
for sid in ids:
    have = recaps.get(str(sid), {})
    skip = {} if RETRY else skipped.get(str(sid), {})
    todo = {k: v for k, v in arcs(sid).items() if str(k) not in have and str(k) not in skip}
    if len(sys.argv) == 1:
        print(f'{sid} ({NAME.get(sid, sid)}): {len(todo)} to do, {len(skip)} flagged, of {len(arcs(sid))}')
        continue
    print(f'== Chapter file c{sid}: {len(todo)} arcs need recaps')
    for k, v in todo.items():
        print(f"{k} | {v['name']} | {'; '.join(v['series'])} | {v['dates']}")
