import json,random,re,glob,importlib.util,collections
random.seed(10)
terms={"1":{"1":"அமுத ஊற்று","2":"உயிரின் ஓசை","3":"கூட்டாஞ்சோறு","4":"நான்காம் தமிழ்","5":"மணற்கேணி","6":"நிலா முற்றம்","7":"விதைநெல்","8":"பெருவழி","9":"அன்பின் மொழி"}}
def norm(s): return re.sub(r'[\s\.,;:!?\'"‘’“”\-–_()]+','',s)
out=[];seen=set();errs=0
for f in sorted(glob.glob('qs/*.py')):
    sp=importlib.util.spec_from_file_location('m',f);m=importlib.util.module_from_spec(sp);sp.loader.exec_module(m)
    for tup in m.Q:
        if len(tup)!=9: print('BAD',f,tup);errs+=1;continue
        i,l,src,q,c,w1,w2,w3,e=tup
        opts=[c,w1,w2,w3]
        if len(set(norm(o) for o in opts))!=4: print('DUPOPT',f,q,opts);errs+=1;continue
        k=norm(q)+'|'+norm(c)
        if k in seen: print('DUPQ',q);continue
        seen.add(k)
        random.shuffle(opts)
        out.append({"t":1,"i":i,"l":l,"src":src,"q":q,"o":opts,"a":opts.index(c),"e":e})
json.dump({"s":10,"terms":terms,"q":out},open('questions.json','w'),ensure_ascii=False,indent=0)
print(len(out),'errs',errs)
print(collections.Counter(x['i'] for x in out)); print(collections.Counter(x['src'] for x in out)); print(collections.Counter(x['a'] for x in out))
