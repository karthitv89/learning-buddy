import json,random,re,glob,importlib.util,collections
random.seed(9)
TITLES={}
out=[];seen=set();BAL=[]
def norm(s): return re.sub(r'[\s\W_]+','',s)
def add(i,l,src,q,c,ws,e):
    opts=[c]+list(ws)
    assert len(set(o.strip() for o in opts))==4,(q,opts)
    k=norm(q)+'|'+norm(c)
    if k in seen: return
    seen.add(k)
    w=list(ws); random.shuffle(w)
    if not BAL:
        BAL.extend([0,1,2,3]); random.shuffle(BAL)
    pos=BAL.pop(); w.insert(pos,c)
    out.append({"t":1,"i":i,"l":l,"src":src,"q":q,"o":w,"a":pos,"e":e})
for f in sorted(glob.glob('qs/q*.py')):
    sp=importlib.util.spec_from_file_location('m',f);m=importlib.util.module_from_spec(sp);sp.loader.exec_module(m)
    TITLES[str(m.I)]=m.TITLE
    for (l,q,c,a,b,d,e) in m.Q: add(m.I,l,'lesson',q,c,(a,b,d),e)
    for (q,c,a,b,d,e) in getattr(m,'BB',[]): add(m.I,'புத்தக வினாக்கள்','bookback',q,c,(a,b,d),e)
    for (q,c,a,b,d,e) in getattr(m,'KQ',[]): add(m.I,'திருக்குறள்','kural',q,c,(a,b,d),e)
json.dump({"s":9,"terms":{"1":dict(sorted(TITLES.items(),key=lambda x:int(x[0])))},"q":out},open('questions.json','w'),ensure_ascii=False,indent=0)
print(len(out)); print(sorted(collections.Counter((x['i']) for x in out).items())); print(collections.Counter(x['src'] for x in out))
print(collections.Counter(x['a'] for x in out))
