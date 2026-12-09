import json,random,re,sys,os,glob,importlib.util
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'qs'))
import lib
TERMS={"1":{"1":"அமுதத்தமிழ்","2":"அணிநிழல் காடு","3":"நாடு அதை நாடு"},
       "2":{"1":"அறிவியல் ஆக்கம்","2":"ஓதுவது ஒழியேல்","3":"கலை வண்ணம்"},
       "3":{"1":"நயத்தகு நாகரிகம்","2":"ஒப்புரவு ஒழுகு","3":"மானுடம் வெல்லும்"}}
for f in sorted(glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)),'qs','q_*.py'))):
    spec=importlib.util.spec_from_file_location(os.path.basename(f)[:-3],f); m=importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
rnd=random.Random(7)
def norm(s): return re.sub(r'[\s\W_]+','',s)
seen=set(); out=[]; bad=0; dup=0
for (t,i,l,src,q,a,w1,w2,w3,e) in lib.QS:
    opts=[x.strip() for x in (a,w1,w2,w3)]
    if len(set(opts))!=4 or any(not o for o in opts):
        print('BAD OPTS',q,opts); bad+=1; continue
    k=norm(q)+'|'+norm(a)
    if k in seen: dup+=1; continue
    seen.add(k)
    o=opts[:]; rnd.shuffle(o)
    out.append({"t":t,"i":i,"l":l,"src":src,"q":q.strip(),"o":o,"a":o.index(opts[0]),"e":e.strip()})
json.dump({"s":7,"terms":TERMS,"q":out},open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'questions.json'),'w'),ensure_ascii=False,indent=0)
from collections import Counter
print('total',len(out),'bad',bad,'dup',dup)
print(Counter((x['t'],x['i']) for x in out))
print(Counter(x['src'] for x in out))
print(Counter(x['a'] for x in out))
