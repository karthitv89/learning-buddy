#!/usr/bin/env python3
"""Read TNPSC Group 4 past papers (General Studies + Aptitude) with Google Gemini (free tier).
Runs on the owner's laptop, so Claude tokens are not spent on the bulk reading.

Setup (once): same key as ops/syllabus/label_gemini.py
  Windows PowerShell:  $env:GEMINI_API_KEY="your-key"     (never put the key in a file or chat)
Run from the repo folder:
  python ops/papers/g4_gemini.py --paper g4-2024     # trial: one paper
  python ops/papers/g4_gemini.py                     # all papers in g4_papers.json; resumes if stopped
  python ops/papers/g4_gemini.py --dry-run           # shows the prompts, sends nothing
Optional: GEMINI_MODEL (default gemini-3.5-flash-lite). If reading is poor, try a bigger free model.

What it does, per paper:
  1. downloads the question paper + FINAL answer key from tnpsc.gov.in into ops/papers/pdf/ (not committed)
  2. uploads them to Gemini (File API; files auto-delete after 48 h)
  3. reads the final key -> {question number: A/B/C/D or X}
  4. reads the questions in groups of 20: Tamil + English text, 4 options, syllabus unit, picture flag
Output: ops/papers/out/<paper>.json  -> upload these files to the Claude chat.
Answers come only from the final key; questions the key cancels are kept with answer X (dropped on import)."""
import json, os, sys, time, urllib.request, urllib.error

R = os.path.dirname(os.path.abspath(__file__))
PDF, OUT = os.path.join(R, 'pdf'), os.path.join(R, 'out')
CFGF = sys.argv[sys.argv.index('--cfg') + 1] if '--cfg' in sys.argv else os.path.join(R, 'g4_papers.json')
CFG = json.load(open(CFGF, encoding='utf-8'))
EXAM = CFG.get('exam', 'Group 4')
MODEL = os.environ.get('GEMINI_MODEL', 'gemini-3.5-flash-lite')
API = 'https://generativelanguage.googleapis.com'
CHUNK, PAUSE = 20, 15            # 20 questions per request; pause keeps us inside free-tier limits
DRY = '--dry-run' in sys.argv
UNITS = '\n'.join(f"{u['id']}: {u['nm'][1]}" for u in CFG['units'])

KEY_PROMPT = """This PDF is the FINAL answer key of a TNPSC (Tamil Nadu Public Service Commission) {exam} exam.
Give the correct answer for each question number from {a} to {b} of the paper that contains General Studies
(if the key lists several subjects/booklets, use the General Studies / General Tamil-with-GS paper, booklet/series A if there is a choice).
Answer letters are A, B, C or D. If the key marks a question as deleted/cancelled/"all answers", or gives
more than one answer, write "X". Reply JSON only: {{"<question number>": "<A|B|C|D|X>", ...}} for every number from {a} to {b}."""

Q_PROMPT = """This PDF is a TNPSC (Tamil Nadu Public Service Commission) {exam} question paper. Questions are printed in
English and Tamil. Read questions number {a} to {b} exactly as printed (General Studies or Aptitude; some booklets also have a
General Tamil or General English language part).
For each question return:
  "n": the printed question number,
  "en": the English question text, "ta": the Tamil question text (copy; do not translate; "" if not printed),
  "o": the four options in order (A)-(D), each as {{"en": ..., "ta": ...}} (leave out option (E) "Answer not known"),
  "fig": true if the question needs a picture, diagram, figure, map or table that cannot be written as text, else false,
  "u": one syllabus unit id from this list:
{units}
  Unit guidance: anything on Thirukkural / Thiruvalluvar, Tamil literature, Tamil Nadu history, Tamil social
  reformers and Tamil Nadu's role in the freedom struggle -> gs.u6 (not gs.u3); Tamil Nadu welfare schemes,
  economy and administration -> gs.u5; number series, puzzles, dice, blood relations, coding, analogies -> apt.u2;
  calculations (percentage, HCF/LCM, ratio, interest, area, volume, time and work, simplification) -> apt.u1.
  If the question is part of the General Tamil / General English LANGUAGE section (grammar, meanings, literature
  questions of the language paper), give "u": "lang" and leave "o" as [] — it will be skipped.
  "ca": true if it is a current-affairs question (an event, award, scheme or appointment of a particular year), else false.
Do NOT give the answer. Keep Tamil in Tamil script. Write maths with plain characters (x^2, sqrt(3), 3/4).
Reply JSON only: {{"q": [ ... ]}}"""


def kh():
    # Laptop: GEMINI_API_KEY env var. Claude cloud: no env var; the key is a
    # network secret that the proxy adds as x-goog-api-key, so send none.
    k = os.environ.get('GEMINI_API_KEY')
    return {'x-goog-api-key': k} if k else {}


def call(req, tries=6):
    for t in range(tries):
        try:
            return urllib.request.urlopen(req, timeout=300)
        except urllib.error.HTTPError as e:
            msg = e.read().decode('utf-8', 'ignore')[:300]
            if e.code in (429, 500, 502, 503, 504) and t < tries - 1:
                w = 60 * (t + 1)
                print(f'  busy ({e.code}), waiting {w}s…'); time.sleep(w); continue
            sys.exit(f'Gemini error {e.code}: {msg}')
        except urllib.error.URLError as e:
            if t < tries - 1:
                print('  network problem, retrying…'); time.sleep(20); continue
            sys.exit(f'Network error: {e}')


def download(p):
    os.makedirs(PDF, exist_ok=True)
    out = {}
    for kind in ('paper', 'key'):
        f = os.path.join(PDF, f"{p['id']}_{kind}.pdf")
        if not os.path.exists(f) or os.path.getsize(f) < 10000:
            print(f'  downloading {kind}…')
            req = urllib.request.Request(CFG['base'] + p[kind], headers={'User-Agent': 'Mozilla/5.0'})
            with urllib.request.urlopen(req, timeout=300) as r:
                data = r.read()
            if not data.startswith(b'%PDF'):
                sys.exit(f"  {p['id']} {kind}: TNPSC did not send a PDF ({CFG['base'] + p[kind]})")
            open(f, 'wb').write(data)
        out[kind] = f
    return out


def upload(path, state, tag):
    """Upload to the Gemini File API (kept 48 h); reuse an earlier upload if it is still there."""
    old = state.get(tag)
    if old and time.time() - old['t'] < 40 * 3600:
        return old['uri']
    size = os.path.getsize(path)
    print(f'  uploading {os.path.basename(path)} ({size // 1048576} MB)…')
    req = urllib.request.Request(API + '/upload/v1beta/files', method='POST',
        data=json.dumps({'file': {'display_name': os.path.basename(path)}}).encode(),
        headers={**kh(), 'Content-Type': 'application/json',
                 'X-Goog-Upload-Protocol': 'resumable', 'X-Goog-Upload-Command': 'start',
                 'X-Goog-Upload-Header-Content-Length': str(size),
                 'X-Goog-Upload-Header-Content-Type': 'application/pdf'})
    url = call(req).headers['x-goog-upload-url']
    req = urllib.request.Request(url, method='POST', data=open(path, 'rb').read(),
        headers={'X-Goog-Upload-Offset': '0', 'X-Goog-Upload-Command': 'upload, finalize'})
    f = json.load(call(req))['file']
    for _ in range(60):                       # wait until Gemini has processed the PDF
        if f.get('state') == 'ACTIVE':
            break
        if f.get('state') == 'FAILED':
            sys.exit(f'  Gemini could not read {path}')
        time.sleep(5)
        f = json.load(call(urllib.request.Request(API + '/v1beta/' + f['name'], headers=kh())))
    state[tag] = {'uri': f['uri'], 't': time.time()}
    return f['uri']


def ask(uri, prompt):
    body = {'contents': [{'parts': [{'file_data': {'mime_type': 'application/pdf', 'file_uri': uri}}, {'text': prompt}]}],
            'generationConfig': {'responseMimeType': 'application/json', 'temperature': 0, 'maxOutputTokens': 32768}}
    req = urllib.request.Request(f'{API}/v1beta/models/{MODEL}:generateContent', data=json.dumps(body).encode(),
                                 headers={'Content-Type': 'application/json', **kh()})
    d = json.load(call(req))
    try:
        txt = ''.join(x.get('text', '') for x in d['candidates'][0]['content']['parts'])
        return json.loads(txt)
    except Exception:
        print('  Gemini reply was not usable JSON; will retry this group.')
        return None
    finally:
        time.sleep(PAUSE)


def good(q, a, b):
    try:
        if a <= int(q['n']) <= b and q.get('u') == 'lang':
            return True                    # language-section question: kept as a marker, skipped on import
        return (a <= int(q['n']) <= b and isinstance(q.get('o'), list) and len(q['o']) == 4
                and (q.get('en') or q.get('ta')) and q.get('u') in {u['id'] for u in CFG['units']})
    except Exception:
        return False


def run(p):
    a0, b0 = p['from'], p['to']
    if DRY:
        print(KEY_PROMPT.format(exam=EXAM, a=a0, b=b0)); print('-' * 60)
        print(Q_PROMPT.format(exam=EXAM, a=a0, b=min(a0 + CHUNK - 1, b0), units=UNITS)); return
    os.makedirs(OUT, exist_ok=True)
    of = os.path.join(OUT, p['id'] + '.json')
    res = json.load(open(of, encoding='utf-8')) if os.path.exists(of) else {'paper': p['id'], 'model': MODEL, 'key': {}, 'q': {}}
    state = res.setdefault('_files', {})
    save = lambda: json.dump(res, open(of, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    f = download(p)
    if any(str(n) not in res['key'] for n in range(a0, b0 + 1)):   # key missing or read for other question numbers
        print('  reading the final answer key…')
        k = ask(upload(f['key'], state, 'key'), KEY_PROMPT.format(exam=EXAM, a=a0, b=b0)) or {}
        if isinstance(k, list):        # sometimes a list: [{"n": 1, "a": "B"}, ...] or ["B", "C", ...] from a0
            k = {str(x.get('n') or x.get('q') or x.get('number')): x.get('a') or x.get('answer') or '' for x in k if isinstance(x, dict)} \
                if any(isinstance(x, dict) for x in k) else {str(a0 + i): v for i, v in enumerate(k)}
        res['key'] = {str(n): str(v).strip().upper()[:1] for n, v in k.items() if str(v).strip()}
        save()
    uri = upload(f['paper'], state, 'paper')
    for a in range(a0, b0 + 1, CHUNK):
        b = min(a + CHUNK - 1, b0)
        for attempt in range(6):          # a block that fails is asked again in smaller pieces: 20, 10, 5, 5…
            miss = [n for n in range(a, b + 1) if str(n) not in res['q']]
            if not miss:
                break
            miss = miss[:max(5, CHUNK >> attempt)]
            print(f'  questions {miss[0]}–{miss[-1]} ({len(miss)} to read)…')
            r = ask(uri, Q_PROMPT.format(exam=EXAM, a=miss[0], b=miss[-1], units=UNITS)) or {}
            items = r if isinstance(r, list) else (r.get('q') or r.get('questions') or []) if isinstance(r, dict) else []
            n0 = len(res['q'])
            for q in items:
                if isinstance(q, dict) and good(q, miss[0], miss[-1]):
                    res['q'][str(int(q['n']))] = q
            if len(res['q']) == n0:            # nothing usable: keep Gemini's reply so the reason can be seen
                bad = os.path.join(OUT, f"{p['id']}_raw_{miss[0]}.json")
                json.dump(r, open(bad, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
                why = 'empty reply' if not items else 'first item: ' + json.dumps(items[0], ensure_ascii=False)[:300]
                print(f'  nothing usable for {miss[0]}–{miss[-1]} ({why}); saved {bad}')
            save()
    miss = [n for n in range(a0, b0 + 1) if str(n) not in res['q']]
    nokey = [n for n in range(a0, b0 + 1) if res['key'].get(str(n)) not in ('A', 'B', 'C', 'D', 'X')]
    print(f"  done: {len(res['q'])} questions read" + (f'; could not read {miss}' if miss else '')
          + (f'; key missing for {nokey}' if nokey else ''))


if __name__ == '__main__':
    only = sys.argv[sys.argv.index('--paper') + 1] if '--paper' in sys.argv else None
    ps = [p for p in CFG['papers'] if (not only or p['id'] == only) and not p.get('skip')]
    if not ps:
        sys.exit('No such paper. Choose from: ' + ', '.join(p['id'] for p in CFG['papers']))
    for p in ps:
        print(p['id'])
        run(p)
    if not DRY:
        print('\nAll done. Upload the files in ops/papers/out/ to the Claude chat.')
