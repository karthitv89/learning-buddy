#!/usr/bin/env python3
"""Find school-bank questions of types TNPSC does not ask (owner's rules, 2026-12-13):
 - "which number kural is this"           -> reason 'kn'
 - story content / character names       -> reason 'story'
   (but KEEP author / source-book / translation / other-works questions)
Dry run prints counts + samples; --apply sets "h":1 (hidden, never deleted) in questions/6..12.json.
Ids and everything else stay unchanged."""
import json, re, sys, random, os
APP = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
KN = re.compile(r'எத்தனையாவது|குறள் ?எண்|எண்ணுள்ள|எந்த எண்|எண் என்ன|எத்தனையாம்|அதிகாரத்தின் எத்தனை|குறள் வரிசை')
STORY = re.compile(r'கதையில்|கதையின்படி|கதையின் (முதன்மை|தலைவ|நாயக)|கதைசொல்லி|கதை ?மாந்தர்|பாத்திரம்|கதாபாத்திர')
KEEP = re.compile(r'ஆசிரியர்|எழுதியவர்|இயற்றியவர்|படைத்தவர்|எழுத்தாளர்|நூல்|தொகுப்பு|மொழிபெயர்|தழுவி|தழுவல்|சிறுகதை மன்னன்|புனைபெயர்|புனைப்பெயர்|சிறப்புப் ?பெயர்|பிரித்|சேர்த்|இலக்கண|எதிர்ச்|பொருள் தருக|பொருள்$|வகை|யாருடைய|வெளியான|இதழ்|தொகுத்து|புகழப்|அழைக்கப்|விளக்கியவர்|தொன்ம|பழங்குடி|எழுதிய|வைத்து')
def reason(q):
    t = q['q']
    if q.get('src') == 'kural' and KN.search(t): return 'kn'
    if STORY.search(t) and not KEEP.search(t): return 'story'
    return None
hits = []
for s in range(6, 13):
    for q in json.load(open(f'{APP}/questions/{s}.json', encoding='utf-8'))['q']:
        r = reason(q)
        if r: hits.append((s, r, q))
from collections import Counter
print(Counter((s, r) for s, r, _ in hits)); print('total', len(hits))
if '--apply' not in sys.argv:
    random.seed(int(sys.argv[1]) if len(sys.argv) > 1 else 1)
    for s, r, q in random.sample(hits, min(30, len(hits))):
        print(f"{r:5} {q['id']:9} {q['q'][:80]}")
    sys.exit()
ids = {q['id'] for _, _, q in hits}
for s in range(6, 13):
    p = f'{APP}/questions/{s}.json'; raw = open(p, encoding='utf-8').read(); d = json.loads(raw)
    before = [q['id'] for q in d['q']]; n = 0
    for q in d['q']:
        if q['id'] in ids and not q.get('h'): q['h'] = 1; n += 1
    assert [q['id'] for q in d['q']] == before
    compact = not raw.lstrip().startswith('{\n')
    open(p, 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, separators=(',', ':')) if compact else json.dumps(d, ensure_ascii=False, indent=1))
    print(s, 'hidden', n)
