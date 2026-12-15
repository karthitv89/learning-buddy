#!/usr/bin/env python3
"""Label TNPSC General Tamil past questions with our topic list, using Google Gemini (free tier).
Runs on the owner's laptop, so Claude tokens are not spent on the bulk work.

Setup (once):
  1. Get a free API key at https://aistudio.google.com  (Get API key).
  2. Put it in an environment variable on YOUR machine only, never in a file or chat:
       Windows PowerShell:  $env:GEMINI_API_KEY="your-key"
       Mac/Linux:           export GEMINI_API_KEY="your-key"
Run from the repo folder:
  python ops/syllabus/label_gemini.py            # labels everything, resumes if stopped
  python ops/syllabus/label_gemini.py --dry-run  # shows the first prompt, sends nothing
Optional: set GEMINI_MODEL (default gemini-3.5-flash-lite; Google retires old names, its error message names the current one).
Output:
  ops/syllabus/tnpsc_topics2_gemini.json   {question id: topic id}
  ops/syllabus/label_compare.md           what changed since the first run (for review)
Only public exam questions are sent. Answers are never changed by this script."""
import json, os, sys, time, urllib.request, urllib.error
R = os.path.dirname(os.path.abspath(__file__))
APP = os.path.dirname(os.path.dirname(R))
OUT = os.path.join(R, 'tnpsc_topics2_gemini.json')   # v2: [main] or [main, second]; u6.mozhi added
BATCH, PAUSE = 40, 7          # free tier: a few requests per minute is safe
MODEL = os.environ.get('GEMINI_MODEL', 'gemini-3.5-flash-lite')

T = json.load(open(os.path.join(R, 'gt_topics.json'), encoding='utf-8'))
B = json.load(open(os.path.join(APP, 'questions', 'tnpsc.json'), encoding='utf-8'))
IDS = {t['id'] for t in T['topics']}
TOPICS = '\n'.join(f"{t['id']}: {t['nm'][0]} ({t['nm'][1]})" for t in T['topics'])
RULES = """You sort Tamil Nadu TNPSC Group 4 / Group 2 General Tamil exam questions into a fixed topic list.
Pick the ONE main topic id for each question, from this list only:
""" + TOPICS + """

Guidance:
- Unit 1–6 topics are language skills; choose them when the question tests the skill itself
  (splitting/joining words, errors, opposites, meanings, idioms, proverbs, similes, English-to-Tamil words...).
- u4.kalai = technical terms of a subject (science, law, history, medicine, administration...).
- u6.mozhi = simple translation: the Tamil for an everyday English word or sentence (pendrive, file, cheque,
  'Honesty is the best policy'), or the English for a Tamil word. Subject technical terms stay u4.kalai.
- u7.kural = Thirukkural; u7.aranool = ethics books listed; u7.arignar = questions about a Tamil scholar/poet's life,
  titles or service; u7.ilakkiyam = which book / which author / literature facts; u7.tonmai = antiquity of Tamil.
- u0.ilakkanam = grammar from the old syllabus (இலக்கணக் குறிப்பு, தொகை, அணி, யாப்பு, புணர்ச்சி, வேற்றுமை, பெயர்ச்சொல் வகை...).
- u0.panpadu = Tamil culture / general knowledge that fits nothing else.

Second topic: if a question CLEARLY tests two topics at once (e.g. a Thirukkural couplet AND the meaning of a word in it;
a poet AND the book he wrote; a proverb AND its meaning), also give the second topic. Most questions have only one: then omit it.
Reply with JSON only: {"<question id>": ["<main topic id>"] or ["<main topic id>", "<second topic id>"], ...} for every question given."""

def ask(qs):
    body = RULES + '\n\nQuestions:\n' + '\n'.join(
        json.dumps({'id': q['id'], 'q': q['q'], 'options': q['o']}, ensure_ascii=False) for q in qs)
    if '--dry-run' in sys.argv:
        print(body); sys.exit(0)
    key = os.environ.get('GEMINI_API_KEY')
    if not key:
        sys.exit('Set GEMINI_API_KEY first (see the top of this file).')
    req = urllib.request.Request(
        f'https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent',
        data=json.dumps({'contents': [{'parts': [{'text': body}]}],
                         'generationConfig': {'responseMimeType': 'application/json', 'temperature': 0}}).encode(),
        headers={'Content-Type': 'application/json', 'x-goog-api-key': key})
    for attempt in range(6):
        try:
            with urllib.request.urlopen(req, timeout=120) as r:
                d = json.load(r)
            return json.loads(d['candidates'][0]['content']['parts'][0]['text'])
        except urllib.error.HTTPError as e:
            if e.code in (429, 500, 503):
                w = 30 * (attempt + 1); print(f'  busy ({e.code}), waiting {w}s'); time.sleep(w); continue
            sys.exit(f'Gemini error {e.code}: {e.read()[:300]!r}')
        except (KeyError, ValueError, urllib.error.URLError) as e:
            print('  bad reply, retrying:', str(e)[:120]); time.sleep(10)
    sys.exit('Gave up after 6 tries; run again later, it resumes.')

done = json.load(open(OUT, encoding='utf-8')) if os.path.exists(OUT) else {}
todo = [q for q in B['q'] if not done.get(q['id'])]
print(f'{len(done)} already labelled, {len(todo)} to go, model {MODEL}')
for i in range(0, len(todo), BATCH):
    part = todo[i:i + BATCH]
    got = ask(part)
    ok = {}
    for k, v in got.items():
        v = [v] if isinstance(v, str) else v if isinstance(v, list) else []
        v = [t for t in v if t in IDS][:2]
        if len(v) == 2 and (v[0] == v[1] or 'x' in v): v = v[:1]
        if k in {q['id'] for q in part} and v: ok[k] = v
    done.update(ok)
    json.dump(done, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=0, sort_keys=True)
    print(f'  batch {i // BATCH + 1}: {len(ok)}/{len(part)} labelled, total {len(done)}')
    time.sleep(PAUSE)

first = json.load(open(os.path.join(R, 'tnpsc_topics_gemini.json'), encoding='utf-8'))   # the first run (one topic each)
byid = {q['id']: q for q in B['q']}
diff = [i for i in byid if (done.get(i) or ['–'])[0] != first.get(i)]
two = [i for i in byid if len(done.get(i) or []) == 2]
L = ['# Gemini run 2 vs run 1', '', f'Questions: {len(byid)}. Same main topic: {len(byid) - len(diff)}. Changed: {len(diff)}. With a second topic: {len(two)}.', '',
     '| id | run 1 | run 2 | question |', '|---|---|---|---|']
L += [f"| {i} | {first.get(i, '–')} | {' + '.join(done.get(i) or ['–'])} | {byid[i]['q'][:70].replace('|', '/').replace(chr(10), ' ')} |" for i in sorted(set(diff) | set(two))]
open(os.path.join(R, 'label_compare.md'), 'w', encoding='utf-8').write('\n'.join(L) + '\n')
print(f'Done. Changed {len(diff)}, second topic {len(two)}. Upload ops/syllabus/tnpsc_topics2_gemini.json to the Claude chat.')
