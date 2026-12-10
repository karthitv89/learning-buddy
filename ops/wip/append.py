# Append NEW questions to an existing questions/<std>.json WITHOUT renumbering existing ids
# (students' revision/wrong-answer history is keyed by id, so ids must never change).
# Usage: python3 ops/wip/append.py <std> <term> <iyal> <new_file.py> [--dry]
#   new_file.py holds Q=[(lesson, src, question, correct, wrong1, wrong2, wrong3, expl), ...]
import json,sys,re,random,difflib,importlib.util,os
s,t,i,f=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4];dry='--dry' in sys.argv
R=os.path.join(os.environ.get('APP_DIR',os.getcwd()),'questions');p=f'{R}/{s}.json'
d=json.load(open(p));norm=lambda x:re.sub(r'[\s\W_]+','',x)
sp=importlib.util.spec_from_file_location('m',f);m=importlib.util.module_from_spec(sp);sp.loader.exec_module(m)
have=[norm(x['q'])+'|'+norm(x['o'][x['a']]) for x in d['q']];hs=set(have)
nxt=max(int(x['id'].split('-')[1]) for x in d['q'])+1
random.seed(f'{s}-{t}-{i}');added=dup=bad=0;near=[]
for tup in m.Q:
    if len(tup)!=8: bad+=1;continue
    l,src,q,c,w1,w2,w3,e=[str(x).strip() for x in tup]
    opts=[c,w1,w2,w3]
    if len(set(norm(o) for o in opts))!=4 or src not in('lesson','bookback','kural') or not q: bad+=1;continue
    k=norm(q)+'|'+norm(c)
    if k in hs: dup+=1;continue
    same=[h for h in have if h.split('|')[1]==norm(c) and difflib.SequenceMatcher(None,h,k).ratio()>=0.85]
    if same: dup+=1;near.append(q);continue
    random.shuffle(opts);hs.add(k);have.append(k)
    d['q'].append({'id':f'{s}-{nxt}','t':t,'i':i,'l':l,'src':src,'q':q,'o':opts,'a':opts.index(c),'e':e});nxt+=1;added+=1
assert all(len(set(x['o']))==4 and 0<=x['a']<4 for x in d['q']) and len({x['id'] for x in d['q']})==len(d['q'])
if not dry: json.dump(d,open(p,'w'),ensure_ascii=False,separators=(',',':'))
ix=f'{R}/index.json';I=json.load(open(ix))
for fl in I['files']:
    if fl['s']==s: fl['n']=len(d['q'])
if not dry: json.dump(I,open(ix,'w'),ensure_ascii=False,indent=1)
print(f'std {s} t{t} i{i}: added {added}, duplicates skipped {dup}, invalid {bad}, total now {len(d["q"])}')
