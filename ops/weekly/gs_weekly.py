#!/usr/bin/env python3
"""Weekly General Studies question job for Study Buddy (runs in the Claude cloud session every week; Gemini free tier).

Two parts:
 1. OFFICIAL  – reads the tnpsc.gov.in answer-keys page; any Group 1 / 2 / 4 preliminary paper whose FINAL key is out
                and that we do not have yet is added to ops/papers/new_papers.json and read with ops/papers/g4_gemini.py.
                Answers come only from the final key.
 2. PRACTICE  – Gemini (with Google Search) writes NEW questions in our own words, never copied:
                  tb  = facts from Tamil Nadu State Board textbooks, on the GS topics that have the fewest questions
                  ca  = current affairs of the last 7 days (India / Tamil Nadu), from official sources
                  web = facts that coaching sites show are often asked in TNPSC GS (facts only, own wording)
                Every question is checked by a SECOND, separate Gemini call that answers it without seeing our answer;
                kept only if both agree and it is sure. Duplicates (≥ 0.85 similar) of any GS question are dropped.
                Saved to ops/weekly/practice.json (ids gs-tb|ca|web-<yyww>-<n>, never renumbered).
Then ops/papers/import_gs.py rebuilds questions/gs.json. A short report goes to ops/weekly/last_run.json.

  python3 ops/weekly/gs_weekly.py                 # both parts
  python3 ops/weekly/gs_weekly.py --practice-only --tb 30 --ca 20 --web 20
  python3 ops/weekly/gs_weekly.py --official-only
  python3 ops/weekly/gs_weekly.py --dry-run       # shows what it would do, sends nothing to Gemini
Key: GEMINI_API_KEY env var on a laptop; in the Claude cloud the proxy adds it (send none)."""
import datetime, difflib, html, json, os, random, re, subprocess, sys, time, urllib.error, urllib.request

R = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(R))
PAP = os.path.join(ROOT, 'ops', 'papers')
PRACTICE, LAST = os.path.join(R, 'practice.json'), os.path.join(R, 'last_run.json')
NEWP = os.path.join(PAP, 'new_papers.json')
TNPSC = 'https://www.tnpsc.gov.in/'
API = 'https://generativelanguage.googleapis.com'
MODEL = os.environ.get('GEMINI_MODEL', 'gemini-3.5-flash-lite')
DRY = '--dry-run' in sys.argv
arg = lambda k, d: int(sys.argv[sys.argv.index(k) + 1]) if k in sys.argv else d
BATCH = 5
TOPICS = [t for t in json.load(open(os.path.join(ROOT, 'ops', 'syllabus', 'gs_topics.json'), encoding='utf-8'))['topics']
          if t['u'].startswith('gs.')]                     # aptitude is left to real papers
MERGE = {'g2.ear': 'g2.ind', 'g5.ca': 'g5.eco', 'g6.kur': 'g6.cul'}
TU = {t['id']: t['u'] for t in TOPICS}
report = {'at': datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%d %H:%M UTC'), 'papers': [], 'practice': {}, 'dropped': {}, 'notes': []}


# ---------- Gemini ----------
def kh():
    k = os.environ.get('GEMINI_API_KEY')
    return {'x-goog-api-key': k} if k else {}


def gem(prompt, search=True, tries=5):
    body = {'contents': [{'parts': [{'text': prompt}]}], 'generationConfig': {'temperature': 0.4 if search else 0, 'maxOutputTokens': 16384}}
    if search:
        body['tools'] = [{'google_search': {}}]
    else:
        body['generationConfig']['responseMimeType'] = 'application/json'
    req = urllib.request.Request(f'{API}/v1beta/models/{MODEL}:generateContent', data=json.dumps(body).encode(),
                                 headers={'Content-Type': 'application/json', **kh()})
    for t in range(tries):
        try:
            d = json.load(urllib.request.urlopen(req, timeout=300)); break
        except urllib.error.HTTPError as e:
            msg = e.read().decode('utf-8', 'ignore')[:200]
            if e.code in (429, 500, 502, 503, 504) and t < tries - 1:
                time.sleep(60 * (t + 1)); continue
            report['notes'].append(f'Gemini error {e.code}: {msg}'); return None
        except urllib.error.URLError:
            time.sleep(20)
    else:
        return None
    time.sleep(8)
    try:
        txt = ''.join(x.get('text', '') for x in d['candidates'][0]['content']['parts'])
        m = re.search(r'```(?:json)?\s*(.*?)```', txt, re.S)
        return json.loads(m.group(1) if m else txt[txt.find('['):txt.rfind(']') + 1] if '[' in txt else txt)
    except Exception:
        return None


# ---------- 1. official papers ----------
def get(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    return urllib.request.urlopen(req, timeout=120).read().decode('utf-8', 'ignore')


def known_ids():
    ids = set()  # paper ids and final-key paths we already have
    for f in ('g4_papers.json', 'g12_papers.json', 'new_papers.json'):
        p = os.path.join(PAP, f)
        if os.path.exists(p):
            ids |= {v for x in json.load(open(p, encoding='utf-8'))['papers'] for v in (x['id'], x['key'].replace('%20', ' '))}
    return ids


def official():
    s = get(TNPSC + 'English/AnswerKeys.aspx')
    have, found = known_ids(), []
    for row in re.findall(r'<tr.*?</tr>', s, re.S):
        t = html.unescape(re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', row))).strip()
        if re.search(r'MWE|MAIN|GROUP[- ]?I-?[BC]\b|GROUP[- ]?III|INTERVIEW POSTS\) IN GROUP-II A|I-B|I-C', t, re.I) and not re.search(r'PRELIM', t, re.I):
            continue
        g = re.search(r'GROUP[- ]?(IV|II|I)\b', t, re.I)
        fk = re.findall(r'href="\.\./(Document/Answerkeyfinalresult/[^"]+\.pdf)"', row, re.I)
        ts = re.findall(r'Tentativesubjects\.aspx\?key=[0-9a-f-]+', row)
        dates = sorted(datetime.date(int(y), int(m), int(d)) for d, m, y in re.findall(r'(\d{2})/(\d{2})/(\d{4})', t)[1:])
        if not (g and fk and ts and dates):    # first date is the notification; the earliest later one is the exam
            continue
        grp = {'IV': 'g4', 'II': 'g2', 'I': 'g1'}[g.group(1).upper()]
        pid = f'{grp}-{dates[0].year}'
        if pid in have or fk[0].replace('%20', ' ') in have or pid in [x['id'] for x in found]:
            continue
        try:
            pdfs = re.findall(r'href="\.\./(Tentative/Document/[^"]+\.pdf)"', get(TNPSC + 'english/' + ts[0]), re.I)
        except Exception:
            continue
        pick = [p for p in pdfs if re.search(r'GT|TAMIL', p, re.I)] or [p for p in pdfs if re.search(r'GS|PRELIM|_P', p, re.I)]
        if not pick:
            continue
        gt = bool(re.search(r'GT|TAMIL', pick[0], re.I))
        found.append({'id': pid, 'date': dates[0].isoformat(),
                      'paper': pick[0].replace(' ', '%20'), 'key': fk[0].replace(' ', '%20'),
                      'from': 101 if gt and grp != 'g1' else 1, 'to': 200, 'syl': 'new'})
    if not found:
        report['notes'].append('No new TNPSC paper with a final key this week.'); return
    report['papers'] = [x['id'] for x in found]
    if DRY:
        print(json.dumps(found, indent=1)); return
    cfg = json.load(open(NEWP, encoding='utf-8')) if os.path.exists(NEWP) else {
        'note': 'Papers found by ops/weekly/gs_weekly.py (final key published). Answers only from the FINAL key.',
        'exam': 'Group 1 / 2 / 4 preliminary', 'base': TNPSC,
        'units': json.load(open(os.path.join(PAP, 'g4_papers.json'), encoding='utf-8'))['units'], 'papers': []}
    cfg['papers'] += found
    json.dump(cfg, open(NEWP, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    for x in found:
        r = subprocess.run([sys.executable, os.path.join(PAP, 'g4_gemini.py'), '--cfg', NEWP, '--paper', x['id']],
                           capture_output=True, text=True, timeout=7200)
        done = [l.strip() for l in r.stdout.splitlines() if 'done:' in l] or [(r.stdout + r.stderr).strip()[-200:]]
        report['notes'].append(f"{x['id']}: {done[-1][:200]}")


# ---------- 2. practice questions ----------
norm = lambda s: re.sub(r'\W+', ' ', (s or '').lower()).strip()


def bank():
    gs = json.load(open(os.path.join(ROOT, 'questions', 'gs.json'), encoding='utf-8'))['q']
    px = json.load(open(PRACTICE, encoding='utf-8')) if os.path.exists(PRACTICE) else {'v': 1, 'q': []}
    return gs, px


def ans_text(q):
    o = q.get('oe') or q['o']
    return o[q['a']]


PROMPT = """You write practice questions for the TNPSC (Tamil Nadu Public Service Commission) Group 1/2/4 General Studies exam.
{what}
Rules:
- Write {n} NEW multiple-choice questions in YOUR OWN WORDS. Never copy a question from any website, book or app.
- Each question tests one clear, checkable fact. One option is correct; the other three are plausible but clearly wrong.
- No 'all of the above' / 'none of the above'. No pictures. Plain text only.
- Give each question and option in Tamil (natural exam Tamil) and English.
- "src": the web page you used for the fact (official / textbook source preferred). "fact": the fact in one English sentence.
- "t": the topic id from this list that fits best:
{topics}
Reply ONLY with a JSON array:
[{{"ta":"...","en":"...","o":[{{"ta":"...","en":"..."}},{{"ta":"...","en":"..."}},{{"ta":"...","en":"..."}},{{"ta":"...","en":"..."}}],"a":<0-3>,"t":"<topic id>","fact":"...","src":"https://..."{ca}}}]"""

WHAT = {
    'tb': 'Use ONLY facts stated in the Tamil Nadu State Board school textbooks (Std 6–12, Samacheer Kalvi) for the topic "{nm}" ({hint}). Search tntextbooks / textbooksonline.tn.nic.in or other copies of those textbooks.',
    'ca': 'Current affairs: events from {d0} to {d1} in Tamil Nadu and India (government schemes, appointments, awards, sports, science, economy, reports, days). Use official sources (pib.gov.in, tn.gov.in, ministries) or major newspapers. Only events inside those dates.',
    'web': 'Look at which facts TNPSC coaching sites (e.g. winmeen.com, athiyamanteam.com) say are often asked for the topic "{nm}" ({hint}). Use those as a guide to WHICH facts matter, then check each fact in a textbook or official source and write your own question. Do not copy their questions or options.'}

VERIFY = """Answer these multiple-choice questions (TNPSC General Studies). For each, give the index (0-3) of the correct option and
whether you are sure (true only if the fact is certain and exactly one option is right).
Reply ONLY JSON: [{{"i":<question index>,"a":<0-3>,"sure":true|false}}]
{qs}"""


def valid(x):
    try:
        o = x['o']
        ta, en = [str(e['ta']).strip() for e in o], [str(e['en']).strip() for e in o]
        return (len(o) == 4 and int(x['a']) in range(4) and len(set(ta)) == 4 and len(set(en)) == 4 and all(ta + en)
                and re.search('[\u0b80-\u0bff]', x['ta']) and 10 < len(x['en']) < 500 and len(x['ta']) < 700
                and not re.search(r'[<>]|all of the above|none of the above', ' '.join([x['en'], x['ta']] + en), re.I)
                and str(x.get('t')) in TU)
    except Exception:
        return False


def practice(counts):
    gs, px = bank()
    seen = [norm((q.get('qe') or q['q']) + ' ' + ans_text(q)) for q in gs + px['q']]
    today = datetime.date.today()
    yy, ww, _ = today.isocalendar()
    tag = f'{yy % 100:02d}{ww:02d}'
    nxt = {m: 1 + max([int(q['id'].rsplit('-', 1)[1]) for q in px['q'] if q['id'].startswith(f'gs-{m}-{tag}-')] or [0]) for m in counts}
    have = {}
    for q in gs + px['q']:
        t = MERGE.get(q.get('st'), q.get('st'))
        if t: have[t] = have.get(t, 0) + 1
    order = sorted(TOPICS, key=lambda t: have.get(MERGE.get(t['id'], t['id']), 0))   # thinnest topics first
    tlist = '\n'.join(f"  {t['id']}: {t['nm'][1]} ({t['hint']})" for t in TOPICS)
    drop = report['dropped']
    for mode, want in counts.items():
        got, k, tries = 0, 0, 0
        while got < want and tries < want // BATCH * 3 + 3:
            tries += 1
            tp = order[k % len(order)]; k += 1
            what = WHAT[mode].format(nm=tp['nm'][1], hint=tp['hint'], d0=(today - datetime.timedelta(days=7)).isoformat(), d1=today.isoformat())
            p = PROMPT.format(what=what, n=BATCH, topics=tlist, ca=',"cd":"<YYYY-MM-DD of the event>"' if mode == 'ca' else '')
            if DRY:
                print(f'--- {mode} ---\n{p}\n'); break
            items = gem(p)
            if not isinstance(items, list):
                drop['no-reply'] = drop.get('no-reply', 0) + 1; continue
            items = [x for x in items if isinstance(x, dict)]
            ok = [x for x in items if valid(x)]
            drop['invalid'] = drop.get('invalid', 0) + len(items) - len(ok)
            if not ok:
                continue
            v = gem(VERIFY.format(qs='\n'.join(f"{i}. {x['en']}\n" + '\n'.join(f"   {j}) {e['en']}" for j, e in enumerate(x['o']))
                                              for i, x in enumerate(ok))), search=True) or []
            vv = {int(y['i']): y for y in v if isinstance(y, dict) and str(y.get('i', '')).isdigit()}
            for i, x in enumerate(ok):
                y = vv.get(i)
                if not y or int(y.get('a', -1)) != int(x['a']) or y.get('sure') is not True:
                    drop['check-failed'] = drop.get('check-failed', 0) + 1; continue
                key = norm(x['en'] + ' ' + x['o'][int(x['a'])]['en'])
                if any(difflib.SequenceMatcher(None, key, s).ratio() >= 0.85 for s in seen):
                    drop['duplicate'] = drop.get('duplicate', 0) + 1; continue
                perm = random.sample(range(4), 4)          # our own answer position
                o = [x['o'][j] for j in perm]
                t = MERGE.get(x['t'], x['t'])
                q = {'id': f'gs-{mode}-{tag}-{nxt[mode]}', 'src': mode, 'u': TU[x['t']], 'st': t,
                     'q': x['ta'].strip(), 'o': [e['ta'].strip() for e in o], 'a': perm.index(int(x['a'])),
                     'qe': x['en'].strip(), 'oe': [e['en'].strip() for e in o],
                     'fact': str(x.get('fact', ''))[:300], 'url': str(x.get('src', ''))[:300], 'wk': tag}
                if mode == 'ca':
                    q['ca'] = 1; q['cd'] = str(x.get('cd', ''))[:10]
                nxt[mode] += 1; got += 1
                px['q'].append(q); seen.append(key)
                if got >= want:
                    break
        report['practice'][mode] = got
    if not DRY:
        json.dump(px, open(PRACTICE, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)


if __name__ == '__main__':
    if '--practice-only' not in sys.argv:
        try:
            official()
        except Exception as e:
            report['notes'].append(f'official check failed: {e}')
    if '--official-only' not in sys.argv:
        practice({'tb': arg('--tb', 30), 'ca': arg('--ca', 20), 'web': arg('--web', 20)})
    if not DRY:
        r = subprocess.run([sys.executable, os.path.join(PAP, 'import_gs.py')], capture_output=True, text=True)
        report['import'] = r.stdout.strip().splitlines()[-4:]
        json.dump(report, open(LAST, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(json.dumps(report, ensure_ascii=False, indent=1))
