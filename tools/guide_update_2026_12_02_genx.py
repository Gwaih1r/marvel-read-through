"""Second part of the Dec. 2, 2026 guide sync, run after Kyle OK'd it: Pre-Modern 13, Maximum Security, drops the first of
its two Generation X (1994) #55 rows, as the guide did (#52-55 became #52-54; #55-56 stays). No arc headers come or go,
so arc keys and recaps don't move. Issue numbers after it drop by one, so events and twins are renumbered.
Kyle's Firestore marks for this chapter are all mirrors of Modern twins: the app refills the renumbered twins from the
Modern side, which leaves stale marks at the old numbers 136 and 381 (now Fantastic Four (1998) #19 and Iron Man (1998)
#26) for him to uncheck if he brings Pre-Modern back.
Run once: python3 tools/guide_update_2026_12_02_genx.py"""
import json, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = lambda *a: os.path.join(ROOT, *a)
SID = 213
rows = json.load(open(P('data', f'c{SID}.json')))
i = next(k for k, r in enumerate(rows) if r[0] == 'a' and r[1] == 'Generation X (1994) #52-55')
j = next(k for k in range(i + 1, len(rows)) if rows[k][0] == 'a')
assert rows[j - 1][2] == 'Generation X (1994) #55'
gone = rows[j - 1][1]
rows[i][1], rows[i][3] = 'Generation X (1994) #52-54', '31 Mar 1999 - 9 Jun 1999'
del rows[j - 1]
n = 0
for r in rows:
    if r[0] == 'i': n += 1; r[1] = n
json.dump(rows, open(P('data', f'c{SID}.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
f = lambda x: x - 1 if x > gone else x
ch = json.load(open(P('data', 'chapters.json')))
for c in ch:
    if c['id'] == SID: c['total'] = n
json.dump(ch, open(P('data', 'chapters.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
meta = json.load(open(P('data', 'meta.json')))
for e in meta['events']:
    if str(SID) in e['issues']:
        e['issues'][str(SID)] = [f(x) for x in e['issues'][str(SID)] if x != gone]
        e['total'] = sum(len(v) for v in e['issues'].values())
json.dump(meta, open(P('data', 'meta.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
tw = json.load(open(P('data', 'twins.json')))
if str(SID) in tw:
    assert str(gone) not in tw[str(SID)]
    tw[str(SID)] = {str(f(int(k))): v for k, v in tw[str(SID)].items()}
json.dump(tw, open(P('data', 'twins.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
print('removed issue', gone, 'total', n)
