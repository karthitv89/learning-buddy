import sys,json,random,re,importlib
sys.path.insert(0,'/tmp/claude-0/s/643846759898/scratchpad/std/8/qs')
import h
for n in range(1,10):
    try: importlib.import_module('q%d'%n)
    except ModuleNotFoundError as e:
        if 'q%d'%n in str(e): continue
        raise
terms={"1":{"1":"தமிழ் இன்பம்","2":"ஈடில்லா இயற்கை","3":"உடலை ஓம்புமின்"},
       "2":{"4":"கல்வி கரையில","5":"குழலினிது யாழினிது","6":"வையம்புகழ் வணிகம்"},
       "3":{"7":"பாருக்குள்ளே நல்ல நாடு","8":"அறத்தால் வருவதே இன்பம்","9":"குன்றென நிமிர்ந்துநில்"}}
def norm(s): return re.sub(r'[\s\.\,\?\!\-_\'"‘’“”:;()]+','',s)
random.seed(8)
out=[];seen=set();bad=[]
for t,i,l,src,qq,c,w1,w2,w3,e in h.QS:
    opts=[c,w1,w2,w3]
    if len(set(norm(o) for o in opts))!=4 or not all(o.strip() for o in opts): bad.append((qq,opts));continue
    key=norm(qq)+'|'+norm(c)
    if key in seen: continue
    seen.add(key)
    w=[w1,w2,w3];random.shuffle(w);a=random.randrange(4);w.insert(a,c)
    out.append({"t":t,"i":i,"l":l,"src":src,"q":qq,"o":w,"a":a,"e":e})
for x in bad: print('BAD',x)
json.dump({"s":8,"terms":terms,"q":out},open('/tmp/claude-0/s/643846759898/scratchpad/std/8/questions.json','w'),ensure_ascii=False,indent=0)
from collections import Counter
print(len(out),Counter((x['t'],x['i']) for x in out),Counter(x['src'] for x in out))
