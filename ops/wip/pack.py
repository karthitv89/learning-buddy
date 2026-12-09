# Packs per-standard banks into padippu/questions/: <s>.json + community.json + index.json
# Usage (from the repo root): WIP=<dir with <std>/questions.json> python3 ops/wip/pack.py --with 11 12
import json,os,re,sys
R=os.path.join(os.environ.get('APP_DIR',os.getcwd()),'questions'); S=''+os.environ.get('WIP','/tmp/claude-0/s/643846759898/scratchpad/std')+''
T6={1:['தமிழ்த்தேன்','இயற்கை இன்பம்','எந்திர உலகம்'],2:['கண்ணெனத் தகும்','பாடறிந்து ஒழுகுதல்','கூடித் தொழில் செய்'],3:['புதுமைகள் செய்யும் தேசமிது','எல்லாரும் இன்புற','இன்னுயிர் காப்போம்']}
norm=lambda s:re.sub(r'[\s\W_]+','',s)
files=[]
def put(s,terms,qs,name):
    seen=set();out=[]
    for x in qs:
        k=norm(x['q'])+'|'+norm(x['o'][x['a']])
        if k in seen: continue
        seen.add(k)
        assert len(set(x['o']))==4 and 0<=x['a']<4,x
        out.append({'id':f'{s}-{len(out)}','t':x.get('t',1),'i':x.get('i',1),'l':x.get('l',''),'src':x['src'],'q':x['q'],'o':x['o'],'a':x['a'],'e':x.get('e','')}|({'by':x['by']} if x.get('by') else {}))
    json.dump({'s':s,'terms':terms,'q':out},open(f'{R}/{name}','w'),ensure_ascii=False,separators=(',',':'))
    files.append({'s':s,'file':name,'n':len(out)})
# 6th: keep ids stable as 6-<old id>
old=json.load(open(os.path.join(R,'..','questions.json')))['q'] if os.path.exists(os.path.join(R,'..','questions.json')) else None
if old:
    q6=[dict(x,id=f"6-{x['id']}") for x in old]
    json.dump({'s':6,'terms':{str(t):{str(i+1):n for i,n in enumerate(v)} for t,v in T6.items()},'q':q6},open(f'{R}/6.json','w'),ensure_ascii=False,separators=(',',':'))
files.append({'s':6,'file':'6.json','n':len(json.load(open(f'{R}/6.json'))['q'])})
for s in range(7,13):
    p=f'{S}/{s}/questions.json'
    if '--with' in sys.argv and str(s) in sys.argv and os.path.exists(p):
        d=json.load(open(p)); put(s,d.get('terms',{}),d['q'],f'{s}.json')
    elif os.path.exists(f'{R}/{s}.json'):
        files.append({'s':s,'file':f'{s}.json','n':len(json.load(open(f'{R}/{s}.json'))['q'])})
c=f'{R}/community.json'
if not os.path.exists(c): json.dump({'s':0,'terms':{},'q':[]},open(c,'w'))
files.append({'s':0,'file':'community.json','n':len(json.load(open(c))['q'])})
files.sort(key=lambda f:(f['s']==0,f['s']))
json.dump({'v':3,'files':files},open(f'{R}/index.json','w'),ensure_ascii=False,indent=1)
print(files)
