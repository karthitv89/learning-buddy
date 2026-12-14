#!/usr/bin/env python3
"""First automatic sort of TNPSC past questions into our General Tamil topics.
Reads questions/tnpsc.json (never writes it). Writes:
  ops/syllabus/tnpsc_topics_draft.json  {question id: topic id}
  ops/syllabus/pyq_report.md            counts per topic, plus the unsorted ones
Usage: python3 ops/syllabus/classify.py            (wording rules -> draft)
       python3 ops/syllabus/classify.py <labels.json>  (report only, from finished labels)"""
import json, re, collections, os
R = os.path.dirname(os.path.abspath(__file__))
APP = os.path.dirname(os.path.dirname(R))
T = json.load(open(os.path.join(R, 'gt_topics.json')))
B = json.load(open(os.path.join(APP, 'questions', 'tnpsc.json')))
rules = [(t['id'], re.compile(t['re'], re.M), t.get('gram_only')) for t in T['topics'] if t['re'] != '___none___']
LIT = {'neethi': 'u7.aranool', 'kural': 'u7.kural', 'bharathi': 'u7.arignar', 'bdasan': 'u7.arignar',
       'scholars': 'u7.arignar'}
AUTHOR = re.compile(r'ஆசிரியர்|பாடியவர்|எழுதிய|இயற்றிய|நூல்|புலவர்|அழைக்கப்|சிறப்புப் ?பெயர்|பிறந்த|காப்பிய|புராண|இலக்கிய|கவிஞர்|யார்')

def sort(q):
    tp, text = q.get('tp', []), q['q']
    if 'gram' in tp or 'culture' in tp:
        for tid, rx, go in rules:
            if go and 'gram' not in tp: continue
            if rx.search(text):
                return tid
        if 'gram' in tp and not AUTHOR.search(text):
            return None                     # left for Monday's review
        for t in tp:
            if t in LIT: return LIT[t]
        if AUTHOR.search(text): return 'u7.ilakkiyam'
        return 'u0.panpadu'
    for t in tp:
        if t in LIT: return LIT[t]
    for tid, rx, go in rules:               # literature-tagged, but maybe a skill question
        if tid.startswith(('u1', 'u2', 'u5')) and rx.search(text):
            return tid
    return 'u7.ilakkiyam'

import sys
LAB = sys.argv[1] if len(sys.argv) > 1 else None   # report from a finished labels file, e.g. tnpsc_topics_gemini.json
out, left = {}, []
if LAB:
    got = json.load(open(LAB, encoding='utf-8'))
    for q in B['q']:
        (out.__setitem__(q['id'], got[q['id']]) if got.get(q['id']) else left.append(q))
else:
    for q in B['q']:
        s = sort(q)
        if s: out[q['id']] = s
        else: left.append(q)
    json.dump(out, open(os.path.join(R, 'tnpsc_topics_draft.json'), 'w'), ensure_ascii=False, indent=0, sort_keys=True)

year = lambda p: int(re.search(r'(20\d\d)', p).group(1))
byid = {q['id']: q for q in B['q']}
tot, new = collections.Counter(out.values()), collections.Counter(t for i, t in out.items() if year(byid[i]['p']) >= 2023)
papers = sorted({q['p'] for q in B['q']}, key=lambda p: (year(p), p))
newp = [p for p in papers if year(p) >= 2023]
L = ['# TNPSC General Tamil – past questions by topic' + (' (labels: ' + os.path.basename(LAB) + ')' if LAB else ' (first automatic sort)'), '',
     f'Papers: {len(papers)} ({", ".join(papers)}). Questions: {len(B["q"])}. Sorted: {len(out)}. Left for review: {len(left)}.', '',
     ('Labelled by Gemini (free tier) with our topic list; spot-checked, about 4 in 5 disagreements with the wording rules went Gemini\'s way.' if LAB else 'Sorted by question wording only, so expect some mistakes.'),
     f'"Since 2023" counts only the papers set on the new syllabus ({len(newp)} papers).', '']
for u in T['units']:
    ts = [t for t in T['topics'] if t['u'] == u['u']]
    n = sum(tot[t['id']] for t in ts)
    L += [f"## Unit {u['u'] or '–'}: {u['nm'][0]} ({u['nm'][1]})" + (f" – {u['q']} questions in the exam" if u['q'] else ''), '',
          '| Topic | All papers | Since 2023 |', '|---|---:|---:|']
    for t in sorted(ts, key=lambda t: -tot[t['id']]):
        L.append(f"| {t['nm'][0]} | {tot[t['id']]} | {new[t['id']]} |")
    L += [f'| **Total** | **{n}** | **{sum(new[t["id"]] for t in ts)}** |', '']
L += ['## Left for review', ''] + [f"- `{q['id']}` {q['q'][:90].replace(chr(10), ' ')}" for q in left]
open(os.path.join(R, 'pyq_report.md'), 'w').write('\n'.join(L) + '\n')
print('sorted', len(out), 'left', len(left))
for t, n in tot.most_common(): print(n, t)
