#!/usr/bin/env python3
"""Weekly General Studies question job for Study Buddy (runs in the Claude cloud session every week; Gemini free tier).

Two parts:
 1. OFFICIAL  – reads the tnpsc.gov.in answer-keys page; any Group 1 / 2 / 4 preliminary paper whose FINAL key is out
                and that we do not have yet is added to ops/papers/new_papers.json and read with ops/papers/g4_gemini.py.
                Answers come only from the final key.
 2. PRACTICE  – the job fetches a source page and Gemini writes NEW questions from that text only, in our own words:
                  tb  = Tamil Nadu State Board textbook sections (brainkart.in), thinnest GS topics first
                  ca  = daily current-affairs posts of the last 8 days (athiyamanteam.com)
                  web = TNPSC study notes on coaching sites (athiyamanteam.com) – facts only, never their questions
                Each answer must come with a quote that is really in the page, and a SECOND Gemini call must answer it
                the same way from the page without seeing our answer, and be sure. Duplicates (≥ 0.85 similar) of any GS question are dropped.
                Saved to ops/weekly/practice.json (ids gs-tb|ca|web-<yyww>-<n>, never renumbered).
Then ops/papers/import_gs.py rebuilds questions/gs.json. A short report goes to ops/weekly/last_run.json.

  python3 ops/weekly/gs_weekly.py                 # both parts
  python3 ops/weekly/gs_weekly.py --practice-only --tb 30 --ca 20 --web 20
  python3 ops/weekly/gs_weekly.py --official-only
  python3 ops/weekly/gs_weekly.py --dry-run       # shows what it would do, sends nothing to Gemini
Key: GEMINI_API_KEY env var on a laptop; in the Claude cloud the proxy adds it (send none)."""
import datetime, difflib, html, json, os, random, re, subprocess, sys, time, urllib.error, urllib.parse, urllib.request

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


def resume():
    """finish any configured paper that is only partly read (the reader resumes and skips finished ones)"""
    for f in ('g12_papers.json', 'new_papers.json'):
        p = os.path.join(PAP, f)
        if os.path.exists(p) and not DRY:
            subprocess.run([sys.executable, os.path.join(PAP, 'g4_gemini.py'), '--cfg', p], capture_output=True, text=True, timeout=7200)


def official():
    resume()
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
        # whole booklet 1-200: the language part (if any) is marked u=lang by the reader and skipped
        found.append({'id': pid, 'date': dates[0].isoformat(),
                      'paper': pick[0].replace(' ', '%20'), 'key': fk[0].replace(' ', '%20'),
                      'from': 1, 'to': 200, 'syl': 'new'})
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
norm = lambda s: re.sub(r'[^\w\u0b80-\u0bff]+', ' ', (s or '').lower()).strip()   # keep Tamil vowel signs


def bank():
    gs = json.load(open(os.path.join(ROOT, 'questions', 'gs.json'), encoding='utf-8'))['q']
    px = json.load(open(PRACTICE, encoding='utf-8')) if os.path.exists(PRACTICE) else {'v': 1, 'q': []}
    return gs, px


def ans_text(q):
    o = q.get('oe') or q['o']
    return o[q['a']]


# Sources: the job fetches the page itself and Gemini may use ONLY that text (the free key has no Google Search).
BK = 'https://www.brainkart.in/'
UNIT_SUBJ = {'gs.u1': r'(?<!Social-)Science', 'gs.u2': r'Geography|Social-Science',
             'gs.u3': r'History|Social-Science', 'gs.u4': r'Political-Science|Social-Science',
             'gs.u5': r'Economics|Social-Science', 'gs.u6': r'History|Social-Science'}
AT = 'https://athiyamanteam.com/'


def text_of(url, cap=14000):
    h = get(url)
    h = re.sub(r'(?is)<(script|style|nav|header|footer|aside|form)\b.*?</\1>', ' ', h)
    m = re.search(r'(?is)<article\b.*?</article>', h) or re.search(r'(?is)<div[^>]+class="[^"]*(entry-content|content)[^"]*".*', h)
    t = html.unescape(re.sub(r'<[^>]+>', ' ', m.group(0) if m else h))
    return re.sub(r'\s+', ' ', t).strip()[:cap]


def tb_pages(unit, used):
    subj = []
    for std in ('6th', '7th', '8th', '9th', '10th', '11th', '12th'):
        try:
            subj += re.findall(r'href="(https://www\.brainkart\.in/subject/[^"]+)"', get(f'{BK}menu/{std}-standard/'))
        except Exception:
            pass
    # TNPSC GS is about school level: science only from Std 6–10; Std 11–12 only history, geography, economics, polity
    subj = sorted({u for u in subj if re.search(UNIT_SUBJ[unit], u) and not re.search(r'Tamil|English|Maths|Computer', u)
                   and not (re.search(r'1[12]th', u) and not re.search(r'History|Geography|Economics|Political', u))})
    random.shuffle(subj)
    for su in subj[:3]:
        try:
            arts = sorted(set(re.findall(r'href="(https://www\.brainkart\.in/article/[^"]+)"', get(su))) - used)
            # lesson text only: never their question sets (book-back, MCQ, Q&A, exercises)
            arts = [a for a in arts if not re.search(r'Question|Answer|MCQ|Exercise|Book-?Back|Choose|Fill|Match|Test|Quiz|Activit', a, re.I)]
        except Exception:
            continue
        random.shuffle(arts)
        yield from arts[:4]


def at_posts():
    """newest athiyamanteam posts from its newest sitemap(s) (WordPress/Yoast)"""
    try:
        maps = re.findall(r'https://athiyamanteam\.com/post-sitemap\d*\.xml', get(AT + 'sitemap_index.xml'))
    except Exception:
        return []
    locs = []
    for m in maps[-2:]:
        try:
            locs += re.findall(r'<loc>([^<]+)</loc>', get(m))
        except Exception:
            pass
    return locs


def ca_pages(used, days=8):
    today = datetime.date.today()
    for u in at_posts():
        m = re.search(r'/tnpsc-current-affairs-([a-z]+)-(\d{1,2})-(\d{4})', u)     # daily summary, never the "-quiz-" posts
        if not m or u in used:
            continue
        try:
            d = datetime.datetime.strptime(f'{m.group(1)} {m.group(2)} {m.group(3)}', '%B %d %Y').date()
        except ValueError:
            continue
        if 0 <= (today - d).days <= days:
            yield u


def web_pages(topic, used):
    notes = [u for u in at_posts() if '/tnpsc-daily-notes-' in u and u not in used]
    kws = [w.strip().lower() for w in topic['hint'].replace('/', ',').split(',') if len(w.strip()) > 3]
    hit = [u for u in notes if any(k.split()[0] in u.lower() for k in kws)]
    yield from hit[:3]


PROMPT = """You write practice questions for the TNPSC (Tamil Nadu Public Service Commission) Group 1/2/4 General Studies exam.
Use ONLY facts stated in the SOURCE TEXT below ({kind}). Do not add facts from memory.
- Write up to {n} NEW multiple-choice questions in YOUR OWN WORDS (never copy a question or quiz from the source).
- Ask what a TNPSC paper would ask: an important, specific fact (a name, date, place, number, first/largest, scheme,
  term and its meaning, function, cause/effect). Never vague questions about the text itself ("what is mentioned…").
- The question must make sense on its own and must NOT contain or hint at its answer.
- One option is correct; three are plausible but clearly wrong. Write numbers as digits.
- No 'all of the above' / 'none of the above'. No pictures. Plain text only. Skip trivia about the website itself.
- Tamil (natural exam Tamil) and English for the question and every option.
- "quote": the exact sentence (copied, in the source's language) from the SOURCE TEXT that proves the answer.
- "t": the best topic id from:
{topics}
Reply ONLY with a JSON array:
[{{"ta":"...","en":"...","o":[{{"ta":"...","en":"..."}},{{"ta":"...","en":"..."}},{{"ta":"...","en":"..."}},{{"ta":"...","en":"..."}}],"a":<0-3>,"t":"<topic id>","quote":"..."{ca}}}]
SOURCE TEXT:
{text}"""

VERIFY = """Using ONLY the SOURCE TEXT, answer each multiple-choice question: the index (0-3) of the correct option, and
"sure": true only if the text clearly supports exactly one option, and
"good": true only if the question is clear on its own (no "the text/passage"), does not give away its answer,
and tests an important fact worth asking in a TNPSC Group 1/2/4 General Studies paper (not trivia about one article).
Reply ONLY JSON: [{{"i":<question index>,"a":<0-3>,"sure":true|false,"good":true|false}}]
QUESTIONS:
{qs}
SOURCE TEXT:
{text}"""

KIND = {'tb': 'a Tamil Nadu State Board (Samacheer Kalvi) textbook section', 'ca': 'a daily current-affairs summary; ask about the events, with the year',
        'web': 'TNPSC study notes from a coaching website; use them only as facts, in your own words'}


def valid(x):
    try:
        o = x['o']
        ta, en = [str(e['ta']).strip() for e in o], [str(e['en']).strip() for e in o]
        return (len(o) == 4 and int(x['a']) in range(4) and len(set(ta)) == 4 and len(set(en)) == 4 and all(ta + en)
                and re.search('[\u0b80-\u0bff]', x['ta']) and 10 < len(x['en']) < 500 and len(x['ta']) < 700
                and not re.search(r'[<>]|all of the above|none of the above', ' '.join([x['en'], x['ta']] + en), re.I)
                and str(x.get('t')) in TU and len(str(x.get('quote', ''))) > 15)
    except Exception:
        return False


def quoted(q, text):
    """the quote must really be in the page: ≥ 85 % of its words appear in the page, in a short stretch"""
    qn, t = norm(q), norm(text)
    if len(qn) < 15:
        return False
    if qn in t:
        return True
    w = [x for x in qn.split() if len(x) > 2]
    if len(w) < 3:
        return False
    L = len(qn)
    anchor = max(w, key=len)
    i = t.find(anchor)
    while i >= 0:                           # a stretch of the page around the quote's longest word holds ≥ 85 % of its words
        win = t[max(0, i - 2 * L):i + 2 * L]
        if sum(1 for x in w if x in win) >= 0.85 * len(w):
            return True
        i = t.find(anchor, i + 1)
    return False


def practice(counts):
    gs, px = bank()
    used = set(px.get('used', []))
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
        got, k = 0, 0
        pages = iter(())
        tries = 0
        while got < want and tries < want // BATCH * 3 + 4:
            url = next(pages, None)
            if url is None:
                tp = order[k % len(order)]; k += 1
                pages = iter(list(tb_pages(tp['u'], used) if mode == 'tb' else ca_pages(used) if mode == 'ca' else web_pages(tp, used)))
                url = next(pages, None)
                if url is None:
                    if mode == 'ca' or k > 2 * len(order): break
                    continue
            tries += 1
            used.add(url)
            try:
                text = text_of(url)
            except Exception:
                drop['page-failed'] = drop.get('page-failed', 0) + 1; continue
            if len(text) < 800:
                continue
            p = PROMPT.format(kind=KIND[mode], n=BATCH, topics=tlist, text=text, ca=',"cd":"<YYYY-MM-DD of the event>"' if mode == 'ca' else '')
            if DRY:
                print(f'--- {mode}: {url} ({len(text)} chars)'); got += BATCH; continue
            items = gem(p, search=False)
            if not isinstance(items, list):
                drop['no-reply'] = drop.get('no-reply', 0) + 1; continue
            items = [x for x in items if isinstance(x, dict)]
            ok = [x for x in items if valid(x)]
            drop['invalid'] = drop.get('invalid', 0) + len(items) - len(ok)
            ok2 = [x for x in ok if quoted(x['quote'], text)]
            drop['quote-not-in-page'] = drop.get('quote-not-in-page', 0) + len(ok) - len(ok2)
            if not ok2:
                continue
            v = gem(VERIFY.format(text=text, qs='\n'.join(f"{i}. {x['en']}\n" + '\n'.join(f"   {j}) {e['en']}" for j, e in enumerate(x['o']))
                                                         for i, x in enumerate(ok2))), search=False) or []
            vv = {int(y['i']): y for y in v if isinstance(y, dict) and str(y.get('i', '')).isdigit()}
            for i, x in enumerate(ok2):
                y = vv.get(i)
                if not y or int(y.get('a', -1)) != int(x['a']) or y.get('sure') is not True:
                    drop['check-failed'] = drop.get('check-failed', 0) + 1; continue
                ans = norm(x['o'][int(x['a'])]['en'])
                if y.get('good') is not True or (len(ans) > 3 and ans in norm(x['en'])) or re.search(r'\b(the|this|above) (text|passage|article|source)\b', x['en'], re.I):
                    drop['not-exam-worthy'] = drop.get('not-exam-worthy', 0) + 1; continue
                key = norm(x['en'] + ' ' + x['o'][int(x['a'])]['en'])
                if any(difflib.SequenceMatcher(None, key, s).ratio() >= 0.85 for s in seen):
                    drop['duplicate'] = drop.get('duplicate', 0) + 1; continue
                perm = random.sample(range(4), 4)          # our own answer position
                o = [x['o'][j] for j in perm]
                q = {'id': f'gs-{mode}-{tag}-{nxt[mode]}', 'src': mode, 'u': TU[x['t']], 'st': MERGE.get(x['t'], x['t']),
                     'q': x['ta'].strip(), 'o': [e['ta'].strip() for e in o], 'a': perm.index(int(x['a'])),
                     'qe': x['en'].strip(), 'oe': [e['en'].strip() for e in o],
                     'url': url, 'wk': tag}            # the quote was only for the check; not kept (public repo)
                if mode == 'ca':
                    q['ca'] = 1; q['cd'] = str(x.get('cd', ''))[:10]
                nxt[mode] += 1; got += 1
                px['q'].append(q); seen.append(key)
                if got >= want:
                    break
        report['practice'][mode] = got
    px['used'] = sorted(used)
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
        imp = lambda: subprocess.run([sys.executable, os.path.join(PAP, 'import_gs.py')], capture_output=True, text=True)
        imp()        # new paper questions -> gs.json, then give them topics (kolam dots) and import again
        subprocess.run([sys.executable, os.path.join(ROOT, 'ops', 'syllabus', 'label_gs.py')], capture_output=True, text=True, timeout=3600)
        r = imp()
        report['import'] = r.stdout.strip().splitlines()[-4:]
        json.dump(report, open(LAST, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(json.dumps(report, ensure_ascii=False, indent=1))
