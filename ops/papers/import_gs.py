#!/usr/bin/env python3
"""Build questions/gs.json (TNPSC Group 1, 2 and 4 General Studies + Aptitude, plus weekly practice questions) from the Gemini readings in ops/papers/out/.
Answers come only from the FINAL key in each reading. Dropped: key X (cancelled), picture questions (fig),
questions without 4 options. Current-affairs questions keep ca=1 (shown as "of that year").
Re-runnable: ids are gs-<paper>-<printed number>, so a re-run never renumbers.
  python3 ops/papers/import_gs.py [--check]"""
import json, os, re, sys
R = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(R))
CFGS = [json.load(open(os.path.join(R, f), encoding='utf-8')) for f in ('g4_papers.json', 'g12_papers.json', 'new_papers.json')
        if os.path.exists(os.path.join(R, f))]   # new_papers.json: added by the weekly job (ops/weekly/gs_weekly.py)
CFG = {'units': CFGS[0]['units'], 'papers': [p for c in CFGS for p in c['papers']]}
GNM = {'g1': ['குரூப் 1', 'Group 1'], 'g2': ['குரூப் 2 / 2A', 'Group 2 / 2A'], 'g4': ['குரூப் 4', 'Group 4']}
PRACTICE = os.path.join(ROOT, 'ops', 'weekly', 'practice.json')   # made-by-us practice questions (weekly job)
UNITS = {u['id'] for u in CFG['units']}
REASON = re.compile(r'\b(series|next (term|number)|missing (number|term)|coded?|coding|blood|relation|dice|analog|odd (one|man) out|'
                    r'direction|facing|arrange|puzzle|rank(ing)?|sequence|pattern|mirror|cube|clock|calendar|day of the week|statement)\b', re.I)
KURAL = re.compile(r'kural|thiruvalluvar|திருக்குறள்|திருவள்ளுவர்|குறள்', re.I)
clean = lambda s: re.sub(r'[ \t]+', ' ', (s or '').strip())
LAB = re.compile(r'^\(?([A-Da-d])\)\s*')
def opts(xs):
    # drop the paper's own '(A) '…'(D) ' prefix only when all four options carry it in order;
    # '(a) only', '(a) and (c)' or '(a) 1, (b) 4…' are the answer itself and stay whole
    xs = [clean(x) for x in xs]
    labs = [(LAB.match(x).group(1).upper() if LAB.match(x) else '') for x in xs]
    return [LAB.sub('', x) for x in xs] if labs == list('ABCD') else xs
MATCH = re.compile(r'match|பொருத்து', re.I)
def strip_opts(t):
    # the paper repeats the A–D choices inside a match question; the app shows them as buttons
    ls = t.split('\n'); i = len(ls)
    while i and re.match(r'^\(?[A-D]\)\s*\S', ls[i-1].strip()): i -= 1
    return '\n'.join(ls[:i]).strip() if len(ls) - i == 4 else t
has_list = lambda t: bool(re.search(r'(^|\s)1[\.\)]\s*\S', t) and re.search(r'(^|\s)2[\.\)]\s*\S', t))


def main():
    papers, qs, drop = [], [], {'X': 0, 'fig': 0, 'bad': 0}
    for p in sorted(CFG['papers'], key=lambda p: p['date'], reverse=True):
        if p.get('skip'):
            continue                       # e.g. only the language booklet is published
        f = os.path.join(R, 'out', p['id'] + '.json')
        if not os.path.exists(f):
            print('missing', f); continue
        d = json.load(open(f, encoding='utf-8'))
        key, items = d['key'], d['q']
        items = items.values() if isinstance(items, dict) else items
        if len(items) < 0.9 * (p['to'] - p['from'] + 1):     # still being read: never show half a paper
            print('incomplete', p['id'], len(items)); continue
        n0 = len(qs)
        for x in sorted(items, key=lambda x: int(x['n'])):
            if x.get('u') == 'lang':
                continue                        # General Tamil / English part of a booklet
            k = key.get(str(x['n']), 'X')
            if k not in 'ABCD' or len(k) != 1:
                drop['X'] += 1; continue
            if x.get('fig'):
                drop['fig'] += 1; continue
            o = x.get('o') or []
            ta = opts([e.get('ta') or e.get('en') for e in o])
            en = opts([e.get('en') or e.get('ta') for e in o])
            qt, qe = clean(x.get('ta') or x.get('en')), clean(x.get('en') or x.get('ta'))
            if len(o) != 4 or not qt or not all(ta) or len(set(en)) < 4 and len(set(ta)) < 4:
                drop['bad'] += 1; continue
            if MATCH.search(qe + qt):   # match-the-list: the second list must have been read
                ht, he = has_list(qt), has_list(qe)
                if not (ht or he):
                    drop['bad'] += 1; continue
                if not he: qe = qt      # English reading lost list II: show the complete Tamil one
                if not ht: qt = qe
            qt, qe = strip_opts(qt), strip_opts(qe)
            u = x.get('u') if x.get('u') in UNITS else 'gs.u1'
            if u == 'apt.u1' and REASON.search(qe):
                u = 'apt.u2'
            if KURAL.search(qt + ' ' + qe) and u.startswith('gs.'):
                u = 'gs.u6'
            q = {'id': f"gs-{p['id']}-{x['n']}", 'p': p['id'], 'n': int(x['n']), 'u': u,
                 'q': qt, 'o': ta, 'a': 'ABCD'.index(k)}
            if qe != qt: q['qe'] = qe
            if en != ta: q['oe'] = en
            if x.get('ca'): q['ca'] = 1
            qs.append(q)
        y = int(p['date'][:4])
        papers.append({'id': p['id'], 'y': y, 'd': p['date'], 'nm': GNM.get(p['id'][:2], GNM['g4']), 'n': len(qs) - n0})
    # weekly practice questions: no paper; shown by unit / topic only (src: tb textbook, ca current affairs, web)
    px = json.load(open(PRACTICE, encoding='utf-8'))['q'] if os.path.exists(PRACTICE) else []
    qs += [{k: v for k, v in x.items() if k not in ('url', 'quote', 'fact')} for x in px if x.get('u') in UNITS]
    # topics (kolam dots in the game): Gemini labels from ops/syllabus/label_gs.py; a topic with fewer than 15
    # questions joins a neighbour in its unit so every question stays playable
    TP = json.load(open(os.path.join(ROOT, 'ops', 'syllabus', 'gs_topics.json'), encoding='utf-8'))['topics']
    LB = os.path.join(ROOT, 'ops', 'syllabus', 'gs_topics_gemini.json')
    lab = json.load(open(LB, encoding='utf-8')) if os.path.exists(LB) else {}
    MERGE = {'g2.ear': 'g2.ind', 'g5.ca': 'g5.eco', 'g6.kur': 'g6.cul'}
    RENAME = {'g2.ind': ['புவியியல்', 'Geography'], 'g5.eco': ['பொருளாதாரம், நடப்பு நிகழ்வுகள்', 'Economy & current affairs'],
              'g6.cul': ['திருக்குறள், தமிழ்ப் பண்பாடு', 'Thirukkural & Tamil culture']}
    tu = {t['id']: t['u'] for t in TP}
    for q in qs:
        t = q.get('st') or lab.get(q['id'])
        t = MERGE.get(t, t)
        if t and tu.get(t) == q['u']: q['st'] = t
    gt = [{'id': t['id'], 'u': t['u'], 'nm': RENAME.get(t['id'], t['nm']), 'n': sum(1 for q in qs if q.get('st') == t['id'])}
          for t in TP if t['id'] not in MERGE]
    print('topics:', ' '.join(f"{t['id']}={t['n']}" for t in gt), '| no topic:', sum(1 for q in qs if 'st' not in q))
    units = [dict(u, n=sum(1 for q in qs if q['u'] == u['id'])) for u in CFG['units']]
    out = {'v': 1, 'papers': papers, 'units': units, 'gt': gt, 'q': qs}
    print(f"{len(qs)} questions from {len(papers)} papers; dropped {drop}")
    print(' '.join(f"{u['id']}={u['n']}" for u in units))
    if '--check' not in sys.argv:
        with open(os.path.join(ROOT, 'questions', 'gs.json'), 'w', encoding='utf-8') as fh:
            fh.write(json.dumps(out, ensure_ascii=False, separators=(',', ':')))
        print('wrote questions/gs.json')


main()
