import json, random, re, os, sys, importlib.util
D=os.path.dirname(os.path.abspath(__file__)); QD=os.path.join(D,'qs')
rnd=random.Random(11)
def load(n):
    sp=importlib.util.spec_from_file_location(n,os.path.join(QD,n+'.py')); m=importlib.util.module_from_spec(sp); sp.loader.exec_module(m); return m
TITLES={}
out=[]
def add(i,l,src,q,c,ws,e):
    opts=[c]+list(ws)
    out.append((i,l,src,q,opts,e))
iy=sorted(int(f[1:-3]) for f in os.listdir(QD) if re.fullmatch(r'i\d+\.py',f))
for n in iy:
    m=load('i%d'%n)
    TITLES[n]=getattr(m,'TITLE','')
    for t in m.Q:
        l,src,q,c,w1,w2,w3,e=t
        add(m.I,l,src,q,c,(w1,w2,w3),e)
# kural
K=load('kural')
ks=[k for k in K.K if k[0] in iy]
ads={}
for k in K.K: ads.setdefault(k[0],[]).append(k[1])
alladh=["அடக்கமுடைமை","ஒப்புரவறிதல்","புகழ்","தவம்","நிலையாமை","துறவு","அவா அறுத்தல்","வலியறிதல்","காலமறிதல்","பொச்சாவாமை","குறிப்பறிதல்","படைமாட்சி","பகைத்திறம் தெரிதல்","மருந்து","இரவச்சம்","அறிவுடைமை","கல்வி","நட்பு"]
words=set()
for k in K.K:
    for w in (k[2]+' '+k[3]).split(): words.add(w)
words=sorted(words)
for idx,(i,adh,a1,a2,mn) in enumerate(ks):
    full=a1+' '+a2
    # missing word in line 2
    toks=a2.split(); j=max(range(len(toks)),key=lambda x:len(toks[x]))
    ans=toks[j]; q=a1+' / '+' '.join(toks[:j]+['____']+toks[j+1:])
    pool=[w for w in words if w!=ans and abs(len(w)-len(ans))<=3 and w not in full.split()]
    add(i,"திருக்குறள்","kural","\""+q+"\" - விடுபட்ட சொல்",ans,rnd.sample(pool,3),"")
    # missing word in line 1
    toks=a1.split(); j=rnd.choice([x for x in range(len(toks)) if len(toks[x])>2])
    ans1=toks[j]; q=' '.join(toks[:j]+['____']+toks[j+1:])+' / '+a2
    pool=[w for w in words if w!=ans1 and abs(len(w)-len(ans1))<=3 and w not in full.split()]
    add(i,"திருக்குறள்","kural","\""+q+"\" - விடுபட்ட சொல்",ans1,rnd.sample(pool,3),"")
    # adhikaram
    wr=[a for a in alladh if a!=adh]
    add(i,"திருக்குறள்","kural","\""+full+"\" - இக்குறள் இடம்பெறும் அதிகாரம்",adh,rnd.sample(wr,3),"")
    # meaning
    others=[k[4] for k in K.K if k[4]!=mn]
    add(i,"திருக்குறள்","kural","\""+full+"\" - இக்குறளின் பொருள்",mn,rnd.sample(others,3),"")
anis=["உவமை அணி","உருவக அணி","வேற்றுமை அணி","பிறிது மொழிதல் அணி","சொல் பின்வரும் நிலையணி","சொற்பொருள் பின்வரும் நிலையணி","எடுத்துக்காட்டு உவமை அணி","ஏகதேச உருவக அணி"]
for kt,a in K.ANI:
    i=next(k[0] for k in K.K if (k[2]+' '+k[3]).split()[0]==kt.split()[0] and (k[2]+' '+k[3]).split()[-1]==kt.split()[-1])
    if i not in iy: continue
    add(i,"திருக்குறள்","kural","\""+kt+"\" - இக்குறளில் பயின்று வரும் அணி",a,rnd.sample([x for x in anis if x!=a],3),"")
# build
def norm(s): return re.sub(r'[\s\W_]+','',s)
seen=set(); Q=[]
for i,l,src,q,opts,e in out:
    key=norm(q)+'|'+norm(opts[0])
    if key in seen: continue
    seen.add(key)
    if len(set(opts))!=4: print('BAD opts',q,opts); continue
    c=opts[0]; o=opts[:]; rnd.shuffle(o)
    Q.append({"t":1,"i":i,"l":l,"src":src,"q":q,"o":o,"a":o.index(c),"e":e})
TT={1:"என்னுயிர் என்பேன்",2:"மாமழை போற்றுதும்",3:"பீடு பெற நில்",4:"கேடில் விழுச்செல்வம்",5:"நாளெல்லாம் வினைசெய்",6:"பல்கலை நிறுவு",7:"வையத் தலைமை கொள்",8:"யாரையும் மதித்து வாழ்"}
d={"s":11,"terms":{"1":{str(k):v for k,v in TT.items()}},"q":Q}
json.dump(d,open(os.path.join(D,'questions.json'),'w'),ensure_ascii=False,indent=0)
from collections import Counter
print(len(Q),Counter(x['i'] for x in Q),Counter(x['src'] for x in Q),Counter(x['a'] for x in Q))
