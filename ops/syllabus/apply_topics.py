#!/usr/bin/env python3
"""Put the topic labels into the app's question banks (Claude runs this after the owner uploads the label files).

  python3 ops/syllabus/apply_topics.py            # writes the banks
  python3 ops/syllabus/apply_topics.py --check    # only prints what would change

Inputs (whichever exist):
  ops/syllabus/gt_topics.json              the topic list (units + topics)
  ops/syllabus/tnpsc_topics2_gemini.json   TNPSC past questions: {id: [main] or [main, second]}  (else run 1: {id: main})
  ops/syllabus/school_topics2_gemini.json  Std 6-12 questions, same shape; "x" = only about the lesson (no topic)
Writes: questions/tnpsc.json  q.st (main), q.st2 (second, only when given), gt (topic list), gu (units)
        questions/<std>.json   q.st / q.st2 on visible questions that fit a topic
Ids, questions, answers and the order of everything are never changed; only st/st2 and the topic lists."""
import json, os, sys
R = os.path.dirname(os.path.abspath(__file__))
APP = os.path.dirname(os.path.dirname(R))
CHECK = '--check' in sys.argv
T = json.load(open(os.path.join(R, 'gt_topics.json'), encoding='utf-8'))
IDS = {t['id'] for t in T['topics']}


def load(*names):
    for n in names:
        p = os.path.join(R, n)
        if os.path.exists(p):
            d = json.load(open(p, encoding='utf-8'))
            return n, {k: ([v] if isinstance(v, str) else list(v)) for k, v in d.items()}
    return None, {}


def write(path, d):
    s = json.dumps(d, ensure_ascii=False, separators=(',', ':'))
    if not CHECK:
        open(path, 'w', encoding='utf-8').write(s)


def label(q, v):
    """set st/st2 on one question from [main, second?]; returns True if anything changed"""
    v = [t for t in v if t in IDS]
    old = (q.get('st'), q.get('st2'))
    q.pop('st', None); q.pop('st2', None)
    if v:
        q['st'] = v[0]
        if len(v) > 1 and v[1] != v[0]:
            q['st2'] = v[1]
    return old != (q.get('st'), q.get('st2'))


# TNPSC bank
src, lab = load('tnpsc_topics2_gemini.json', 'tnpsc_topics_gemini.json')
p = os.path.join(APP, 'questions', 'tnpsc.json')
B = json.load(open(p, encoding='utf-8'))
ch = sum(label(q, lab[q['id']]) for q in B['q'] if q['id'] in lab)
miss = [q['id'] for q in B['q'] if q['id'] not in lab]
B['gt'] = [{'id': t['id'], 'u': t['u'], 'nm': t['nm']} for t in T['topics']]
B['gu'] = [{'u': u['u'], 'nm': u['nm']} for u in T['units']]
write(p, B)
two = sum(1 for q in B['q'] if q.get('st2'))
u6 = sum(1 for q in B['q'] if 'u6.mozhi' in (q.get('st'), q.get('st2')))
print(f'tnpsc.json: labels from {src}; {ch} questions changed; {two} with a second topic; {u6} translation; '
      f'{len(miss)} without a label{" " + str(miss[:5]) if miss else ""}')

# school banks
src, lab = load('school_topics2_gemini.json', 'school_topics_gemini.json')
if lab:
    tot = ch = 0
    for std in range(6, 13):
        p = os.path.join(APP, 'questions', f'{std}.json')
        S = json.load(open(p, encoding='utf-8'))
        for q in S['q']:
            if q.get('h') or q['id'] not in lab:
                continue
            v = [t for t in lab[q['id']] if t != 'x']
            ch += label(q, v)
            tot += 1 if q.get('st') else 0
        write(p, S)
    print(f'school banks: labels from {src}; {tot} questions now have a topic; {ch} changed')
else:
    print('school banks: no label file yet (ops/syllabus/school_topics2_gemini.json)')
if CHECK:
    print('(--check: nothing written)')
