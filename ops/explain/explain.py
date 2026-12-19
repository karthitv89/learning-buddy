#!/usr/bin/env python3
"""Answer explanations for Study Buddy question banks (owner's design, 2026-12-19).

For each question: why the right answer is right (r) and one line per wrong option (w[i], '' at the answer).
GS questions also get English (re, we) because the GS bank is bilingual.

Two Gemini calls per batch:
  1. WRITE  – sees the question, options and the official answer; must not contradict it.
              If it thinks the official answer is wrong it returns a doubt instead of an explanation.
  2. CHECK  – a separate call reads question, options and the explanation, says which option is correct
              and whether every statement is factually right. Kept only if it agrees with the official answer
              and finds no error; everything else goes to ops/explain/flags_<bank>.json for the owner.

Output: questions/x/<bank>.json  {id: {r, w, re?, we?}}   (loaded by the app only when needed)
Usage:  python3 ops/explain/explain.py gs [--limit 400] [--batch 8] [--dry-run]
        banks: gs, tnpsc, 6 … 12, community.  Re-running continues where it stopped.
The Gemini key is injected by the environment's network proxy; GEMINI_API_KEY is only used if set.
"""
import json, os, re, sys, time, urllib.request, urllib.error

R = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(R))
API = 'https://generativelanguage.googleapis.com'
MODEL = os.environ.get('GEMINI_MODEL', 'gemini-3.5-flash-lite')
arg = lambda k, d: int(sys.argv[sys.argv.index(k) + 1]) if k in sys.argv else d
DRY = '--dry-run' in sys.argv
BANK = sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith('-') else 'gs'
LIMIT, BATCH = arg('--limit', 400), arg('--batch', 6)
SRC = os.path.join(ROOT, 'questions', f'{BANK}.json')
OUT = os.path.join(ROOT, 'questions', 'x', f'{BANK}.json')
FLAGS = os.path.join(R, f'flags_{BANK}.json')
BI = BANK == 'gs'                       # bilingual bank
calls = {'n': 0, 'err': []}


def kh():
    k = os.environ.get('GEMINI_API_KEY')
    return {'x-goog-api-key': k} if k else {}


def gem(prompt, temp=0.3, tries=5):
    body = {'contents': [{'parts': [{'text': prompt}]}],
            'generationConfig': {'temperature': temp, 'maxOutputTokens': 16384, 'responseMimeType': 'application/json'}}
    req = urllib.request.Request(f'{API}/v1beta/models/{MODEL}:generateContent', data=json.dumps(body).encode(),
                                 headers={'Content-Type': 'application/json', **kh()})
    for t in range(tries):
        try:
            calls['n'] += 1
            d = json.load(urllib.request.urlopen(req, timeout=300)); break
        except urllib.error.HTTPError as e:
            msg = e.read().decode('utf-8', 'ignore')[:160]
            if e.code in (429, 500, 502, 503, 504) and t < tries - 1:
                time.sleep(45 * (t + 1)); continue
            calls['err'].append(f'{e.code}: {msg}'); return None
        except (urllib.error.URLError, TimeoutError):
            time.sleep(20)
    else:
        return None
    time.sleep(4)
    try:
        txt = ''.join(x.get('text', '') for x in d['candidates'][0]['content']['parts'])
        return json.loads(txt)
    except Exception:
        return None


def item(q):
    x = {'id': q['id'], 'q': q['q'], 'o': q['o']}
    if BI and q.get('qe'):
        x['q_en'] = q['qe']
        x['o_en'] = q.get('oe') or q['o']
    return x


WRITE = '''You are a patient Tamil Nadu teacher preparing learners for TNPSC / school exams.
For each multiple-choice question below, the official correct option index is given as "a" (0-based).
Write a short explanation that helps a learner UNDERSTAND, in clear simple Tamil{en}:
- "r": why the correct option is right – 1 or 2 sentences, at most 220 characters. State the key fact, rule,
  date, author or working. For maths/aptitude give the short working, written with real symbols (², ³, √, π, ×, ÷), not ^2 or sqrt().
- "w": a list of 4 strings, one per option in order. "" for the correct option. For each wrong option one
  sentence (at most 120 characters) saying why it is wrong or what it really refers to.
{en_rule}Make it TEACH, not just restate the answer:
- order / chronology questions: give the year or date of each item;
- match questions: say what each item really matches;
- statement / assertion questions: say which statement is wrong and the correct fact;
- a wrong-option line must name the specific mistake in THAT option (e.g. "Panneerselvam's budgets came after
  2001, not before Nedunchezhiyan"); never write generic lines like "This is not the correct order/option".
- Names of schemes, laws, people and places: use the usual Tamil name; if there is none, keep the English name
  in English letters (e.g. "PM Surya Ghar Muft Bijli Yojana") – do not invent odd transliterations.
Rules: only facts you are sure of; no "the passage/text says"; do not repeat the whole question;
plain text, no markdown. Never contradict the official answer. If you are sure the official answer is wrong,
return {{"id": ..., "doubt": "<one line why>"}} for that question instead of an explanation.
Return a JSON list with one object per question, keeping "id".

QUESTIONS:
{qs}'''

EN = ' and in English'
EN_RULE = '- "re" and "we": the same explanation in English (same lengths).\n'

CHECK = '''You are checking explanations written for multiple-choice exam questions (Tamil Nadu, TNPSC / school).
For each item: read the question, the options and the explanation (r = why one option is right,
w = why each other option is wrong; w has "" at the position of option "a" ON PURPOSE – never complain about that).
Using your own knowledge:
- "solve": the 0-based index of the option YOU believe is correct.
- "facts_ok": true only if every statement in r and w is factually correct and r actually supports
  option "a"; false if anything is wrong, doubtful, or off the point.
- Also set facts_ok false if a wrong-option line says nothing at all beyond "this is wrong" (a short but specific reason is fine).
- "why": if facts_ok is false or solve != a, one short line saying what is wrong; else "".
Return a JSON list of {{"id", "solve", "facts_ok", "why"}}.

ITEMS:
{qs}'''


def ok_text(s, n):
    return isinstance(s, str) and 0 < len(s.strip()) <= n and '<' not in s and '**' not in s


def shape(e, a):
    w = e.get('w')
    if not (ok_text(e.get('r'), 300) and isinstance(w, list) and len(w) == 4):
        return None
    if any(i != a and not ok_text(w[i], 180) for i in range(4)):
        return None
    out = {'r': e['r'].strip(), 'w': ['' if i == a else w[i].strip() for i in range(4)]}
    if BI:
        we = e.get('we')
        if not (ok_text(e.get('re'), 320) and isinstance(we, list) and len(we) == 4) or \
                any(i != a and not ok_text(we[i], 200) for i in range(4)):
            return None
        out['re'] = e['re'].strip()
        out['we'] = ['' if i == a else we[i].strip() for i in range(4)]
    return out


def load(p, d):
    return json.load(open(p, encoding='utf-8')) if os.path.exists(p) else d


def save(p, d):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    tmp = p + '.tmp'
    json.dump(d, open(tmp, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'), sort_keys=True)
    os.replace(tmp, p)


def main():
    bank = json.load(open(SRC, encoding='utf-8'))['q']
    have, flags = load(OUT, {}), load(FLAGS, {})
    if '--retry' in sys.argv:                                   # give 'check' flags about form (not facts) another go
        for i in [i for i, v in flags.items() if v.get('by') == 'check' and re.search(r'empty|generic|specific', v.get('why', ''), re.I)]:
            del flags[i]
    todo = [q for q in bank if q['id'] not in have and q['id'] not in flags
            and isinstance(q.get('a'), int) and len(q.get('o', [])) == 4][:LIMIT]
    print(f'{BANK}: {len(bank)} questions, {len(have)} explained, {len(flags)} flagged, doing {len(todo)}', flush=True)
    added = 0
    for s in range(0, len(todo), BATCH):
        part = todo[s:s + BATCH]
        by = {q['id']: q for q in part}
        qs = json.dumps([{**item(q), 'a': q['a']} for q in part], ensure_ascii=False)
        res = gem(WRITE.format(en=EN if BI else '', en_rule=EN_RULE if BI else '', qs=qs))
        if not isinstance(res, list):
            print('  write failed', flush=True); continue
        cand = {}
        for e in res:
            if not isinstance(e, dict) or e.get('id') not in by:
                continue
            q = by[e['id']]
            if e.get('doubt'):
                flags[q['id']] = {'why': str(e['doubt'])[:300], 'by': 'write'}; continue
            sh = shape(e, q['a'])
            if sh:
                cand[q['id']] = sh
        if not cand:
            continue
        chk = gem(CHECK.format(qs=json.dumps([{**item(by[i]), 'a': by[i]['a'], 'r': c['r'], 'w': c['w']}
                                               for i, c in cand.items()], ensure_ascii=False)), temp=0)
        verdict = {c.get('id'): c for c in chk if isinstance(c, dict)} if isinstance(chk, list) else {}
        for i, c in cand.items():
            v = verdict.get(i)
            if not v:
                continue                                            # unchecked → try again next run
            if v.get('facts_ok') is True and v.get('solve') == by[i]['a']:
                have[i] = c; added += 1
            else:
                flags[i] = {'why': str(v.get('why') or '')[:300], 'solve': v.get('solve'), 'by': 'check'}
        if not DRY:
            save(OUT, have); save(FLAGS, flags)
            ix = os.path.join(ROOT, 'questions', 'index.json'); I = json.load(open(ix, encoding='utf-8'))
            if have and BANK not in I.setdefault('x', []):
                I['x'].append(BANK); json.dump(I, open(ix, 'w', encoding='utf-8'), ensure_ascii=False, indent=1); open(ix, 'a').write('\n')
        print(f'  {s + len(part)}/{len(todo)}  kept {added}  flagged {len(flags)}  calls {calls["n"]}', flush=True)
    print(f'done: +{added}, total {len(have)}/{len(bank)}, flagged {len(flags)}, calls {calls["n"]}'
          + (f', errors {calls["err"][-3:]}' if calls['err'] else ''))


if __name__ == '__main__':
    main()
