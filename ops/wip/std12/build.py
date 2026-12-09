import json,random,re,glob,importlib.util,collections,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
random.seed(12)
terms={"1":{"1":"உயிரினும் ஓம்பப் படும்","2":"பெய்யெனப் பெய்யும் மழை","3":"சுற்றத்தார் கண்ணே உள","4":"செல்வத்துள் எல்லாம் தலை","5":"நாடென்ப நாட்டின் தலை","6":"சிறுகை அளாவிய கூழ்","7":"அருமை உடைய செயல்","8":"எல்லா உயிரும் தொழும்"}}
def norm(s): return re.sub(r'[\s\.,;:!?\'"‘’“”\-–—_()\[\]]+','',s)
out=[];seen=set();errs=0
for f in sorted(glob.glob('qs/*.py')):
    sp=importlib.util.spec_from_file_location('m',f);m=importlib.util.module_from_spec(sp);sp.loader.exec_module(m)
    for tup in m.Q:
        if len(tup)!=9: print('BAD',f,tup);errs+=1;continue
        i,l,src,q,c,w1,w2,w3,e=tup
        opts=[c,w1,w2,w3]
        if len(set(norm(o) for o in opts))!=4: print('DUPOPT',f,q,opts);errs+=1;continue
        k=norm(q)+'|'+norm(c)
        if k in seen: print('DUPQ',f,q);continue
        seen.add(k)
        random.shuffle(opts)
        out.append({"t":1,"i":i,"l":l,"src":src,"q":q,"o":opts,"a":opts.index(c),"e":e})
json.dump({"s":12,"terms":terms,"q":out},open('questions.json','w'),ensure_ascii=False,indent=0)
print(len(out),'errs',errs)
print(sorted(collections.Counter(x['i'] for x in out).items())); print(collections.Counter(x['src'] for x in out)); print(collections.Counter(x['a'] for x in out))
