"""List arcs that still need a recap.

Usage: python3 tools/recap_todo.py [chapter_id ...]
       python3 tools/recap_todo.py --flagged
  chapter_id is 201-215 (Pre-Modern Chapters 1-15, as many as exist) or 100 (Prologue)
  through 126 (Chapter 26). With no ids, prints a per-chapter count of arcs still to do
  and arcs flagged, in priority order: Modern first, then Pre-Modern 3 onward, then Pre-Modern 1
  and 2 last (Kyle hid the Pre-Modern era in the app on Nov. 29, 2026 and went back to Modern).
  --flagged lists every flagged arc, oldest and least-tried first.

Recaps live in data/recaps.json as {"<chapter_id>": {"<arc_key>": "One sentence."}}.
arc_key is the index of the card's first arc header in that chapter file, counting "a" rows from 0.
A header with a release date is a new guide entry and starts a card; inside an entry each new arc
title starts one too. Cards with the same title AND the same series are one arc in parts and share
the first part's key. Cards that only share a title (Dark Reign, Last Days) each get their own key
and recap, and so does a tie-in that sits apart from its event (an event is a card with more than
three series). Chapters that don't come from the Continuity Guide (Star Wars, Absolute's Beyond the Guide) go by title
alone. A chapter's "join" list in chapters.json names the few titles kept on one card across
entries. This matches groups() in app.js. Each line printed below is: arc_key | arc name | every series
range filed under that name | release dates.
"""
import json, os, re, sys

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


CHS = {c['id']: c for c in json.load(open(os.path.join(ROOT, 'data', 'chapters.json')))}


def ser(t):
    return re.sub(r' Annual$', '', re.sub(r'\s*[(#].*$', '', t or '')).strip()


def arcs(sid, heads=False):  # heads=True: which guide lines (0-based) each card holds
    rows = json.load(open(os.path.join(ROOT, 'data', f'c{sid}.json')))
    ch = CHS.get(sid, {})
    guide, join = 'continuityguide.net' in ch.get('url', ''), set(ch.get('join', []))
    cards, ai = [], -1
    for r in rows:
        if r[0] != 'a':
            continue
        ai += 1
        nm = r[2]
        same = bool(cards) and cards[-1]['title'] == nm
        if cards and ((not nm or same) if not r[3] else bool(nm) and same and (not guide or nm in join)):
            cards[-1]['series'].append(r[1])
            cards[-1]['heads'].append(ai)
            continue
        cards.append({'key': ai, 'title': nm, 'name': nm or r[1], 'series': [r[1]], 'dates': r[3], 'heads': [ai]})
    out, seen = {}, {}
    for c in cards:
        mine = {ser(x) for x in c['series']}
        part = next((o for o in seen.get(c['title'], [])
                     if not guide or (len(mine) < 4 and o[2] < 4 and o[1] & mine)), None) if c['title'] else None
        if part:
            part[1].update(mine)
            out[part[0]]['series'] += c['series']
            out[part[0]]['heads'] += c['heads']
            continue
        seen.setdefault(c['title'], []).append((c['key'], mine, len(mine)))
        out[c['key']] = {'name': c['name'], 'series': c['series'], 'dates': c['dates'], 'heads': c['heads']}
    return {k: v['heads'] for k, v in out.items()} if heads else out


def main():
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


if __name__ == '__main__':
    main()
