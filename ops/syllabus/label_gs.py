#!/usr/bin/env python3
"""Label each past-paper GS question (Group 1, 2, 4) (questions/gs.json) with one topic of its own unit from ops/syllabus/gs_topics.json,
using Google Gemini (free tier). Runs in the Claude cloud (key = network secret) or on a laptop (GEMINI_API_KEY).
  python3 ops/syllabus/label_gs.py          # resumes if stopped
Output: ops/syllabus/gs_topics_gemini.json  {question id: topic id}; ops/papers/import_gs.py reads it."""
import json, os, sys, time, urllib.request, urllib.error
R = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(R))
OUT = os.path.join(R, 'gs_topics_gemini.json')
BATCH, PAUSE = 40, 7
MODEL = os.environ.get('GEMINI_MODEL', 'gemini-3.5-flash-lite')
T = json.load(open(os.path.join(R, 'gs_topics.json'), encoding='utf-8'))['topics']
GS = json.load(open(os.path.join(ROOT, 'questions', 'gs.json'), encoding='utf-8'))


def ask(unit, qs):
    ts = [t for t in T if t['u'] == unit]
    body = ('You sort TNPSC Group 4 exam questions into topics. Topics (id: name – what belongs there):\n' +
            '\n'.join(f"{t['id']}: {t['nm'][1]} – {t['hint']}" for t in ts) +
            '\nFor each question choose the ONE best topic id from this list. Reply JSON only: {"<question id>": "<topic id>", ...}\n\n' +
            '\n'.join(json.dumps({'id': q['id'], 'q': (q.get('qe') or q['q'])[:500],
                                  'options': q.get('oe') or q['o']}, ensure_ascii=False) for q in qs))
    key = os.environ.get('GEMINI_API_KEY')   # none in Claude cloud: the proxy adds the key
    req = urllib.request.Request(
        f'https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent',
        data=json.dumps({'contents': [{'parts': [{'text': body}]}],
                         'generationConfig': {'responseMimeType': 'application/json', 'temperature': 0}}).encode(),
        headers={'Content-Type': 'application/json', **({'x-goog-api-key': key} if key else {})})
    for attempt in range(6):
        try:
            with urllib.request.urlopen(req, timeout=120) as r:
                d = json.load(r)
            out = json.loads(d['candidates'][0]['content']['parts'][0]['text'])
            ok = {t['id'] for t in ts}
            return {k: v for k, v in out.items() if v in ok}
        except urllib.error.HTTPError as e:
            if e.code in (429, 500, 503):
                w = 30 * (attempt + 1); print(f'  busy ({e.code}), waiting {w}s'); time.sleep(w); continue
            sys.exit(f'Gemini error {e.code}: {e.read()[:300]!r}')
        except (KeyError, ValueError, urllib.error.URLError) as e:
            print('  bad reply, retrying', e); time.sleep(10)
    sys.exit('Gave up after 6 tries; run again later, it resumes.')


done = json.load(open(OUT, encoding='utf-8')) if os.path.exists(OUT) else {}
todo = [q for q in GS['q'] if q['id'] not in done and not q.get('st') and 'p' in q]   # practice questions carry their own topic
print(f'{len(done)} already labelled, {len(todo)} to go, model {MODEL}')
by = {}
for q in todo:
    by.setdefault(q['u'], []).append(q)
for unit, qs in by.items():
    for i in range(0, len(qs), BATCH):
        r = ask(unit, qs[i:i + BATCH]); done.update(r)
        json.dump(done, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
        print(f'  {unit} {i // BATCH + 1}: {len(r)}/{len(qs[i:i + BATCH])} labelled, total {len(done)}'); time.sleep(PAUSE)
miss = [q['id'] for q in GS['q'] if q['id'] not in done]
print(f'Done. {len(done)} labelled' + (f', {len(miss)} missing: run again.' if miss else '.'))
