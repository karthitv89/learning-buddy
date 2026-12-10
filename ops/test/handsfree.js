// v2.6 hands-free mode with a fake speech engine + fake microphone.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const MT={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.css':'text/css','.woff2':'font/woff2','.png':'image/png'};const U='https://padippu.test';
const SHOT='/tmp/padippu-shots';fs.mkdirSync(SHOT,{recursive:true});
const MOCK=()=>{window.__spoken=[];window.__said=[];
 const fake={speaking:false,pending:false,paused:false,getVoices:()=>[],cancel(){this._c=(this._c||0)+1},speak(u){const c=this._c;window.__spoken.push(u.text);(window.__spokenT=window.__spokenT||[]).push([performance.now(),u.text]);setTimeout(()=>{if(this._c===c&&u.onend)u.onend()},30)},onvoiceschanged:null,addEventListener(){} };
 Object.defineProperty(window,'speechSynthesis',{value:fake,configurable:true});
 class SR{constructor(){this.onresult=null;this.onerror=null;this.onend=null;this.dead=false}
  start(){const it=window.__said.shift();window.__heardLog=(window.__heardLog||[]).concat([it===undefined?'(empty)':it]);if(it==null)return;
   setTimeout(()=>{if(this.dead)return;if(it==='DENY')return this.onerror&&this.onerror({error:'not-allowed'});
    let t=it;if(it==='#ANS'){const n=x=>String(x).replace(/\s+/g,' ').trim(),qt=n(document.querySelector('.qs').textContent),opts=[...document.querySelectorAll('.opt span:nth-child(2)')].map(e=>n(e.textContent));const qs=(window.__bank||[]).filter(x=>n(x.q)===qt);const hit=qs.map(x=>n(x.o[x.a])).find(a=>opts.includes(a));t=hit||'';window.__ansT=t;window.__qt=qt;window.__opts=opts}
    const alt={transcript:t,confidence:.9},res=[alt];res.isFinal=true;this.onresult&&this.onresult({resultIndex:0,results:[res]})},60)}
  abort(){this.dead=true}stop(){this.dead=true}}
 window.SpeechRecognition=SR;window.webkitSpeechRecognition=SR};
(async()=>{const b=await chromium.launch();let fails=0;const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};
for(const scheme of ['light','dark']){
const ctx=await b.newContext({viewport:{width:390,height:844},ignoreHTTPSErrors:true,serviceWorkers:'block',colorScheme:scheme});
await ctx.route(U+'/**',r=>{let f=new URL(r.request().url()).pathname;if(f.endsWith('/'))f+='index.html';const fp=path.join(process.env.APP_DIR||process.cwd(),f);if(!fs.existsSync(fp))return r.fulfill({status:404,body:''});r.fulfill({status:200,contentType:MT[path.extname(fp)]||'application/octet-stream',body:fs.readFileSync(fp)})});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(MOCK);
await p.addInitScript(()=>{if(localStorage['padippu.v1'])return;localStorage['padippu.v1']=JSON.stringify({settings:{name:'T',lang:'ta',ob:true,sm:'mute',wS:'05:00',wE:'05:20',wEvery:60},sched:[],obAt:'2026-01-01T00:00',filt:{std:[6]}})});
const clr=()=>p.evaluate(()=>{const s=document.getElementById('sheet');if(s&&!s.querySelector('#hfH')){s.classList.remove('on');s.innerHTML=''}});
// expose correct option for the "#ANS" fake utterance
await p.exposeFunction('noop',()=>{});
await p.goto(U+'/#test');await p.waitForTimeout(1500);await clr();
await p.click('#hfGo');await p.waitForTimeout(200);
ok(await p.$('#hfH'),'hands-free sheet opens');await p.screenshot({path:`${SHOT}/hf-sheet-${scheme}.png`});
await p.click('[data-hfm="v"]');await p.click('[data-hfs="10"]');await p.click('[data-hfn="10"]');
await p.evaluate(()=>{window.__said=['அ','இரண்டு','#ANS','repeat','D','அடுத்து',null,null,'option c','நிறுத்து']});
// mark correct option on each render so '#ANS' can find it
await p.evaluate(()=>{new MutationObserver(()=>{document.querySelectorAll('.opt').forEach(o=>{o.dataset.txt=o.querySelectorAll('span')[1]?.textContent||''})}).observe(document.getElementById('app'),{childList:true,subtree:true})});
await p.evaluate(async()=>{window.__bank=(await (await fetch('questions/6.json')).json()).q});
await p.click('#hfStart');await p.waitForTimeout(600);
ok(await p.$('.view.hf'),'hands-free screen shown');await p.screenshot({path:`${SHOT}/hf-run-${scheme}.png`});
// #ANS needs the correct answer: read it from app state through the spoken "தவறு. சரியான விடை" is not available, so peek via DOM after answer; instead set data-ok using the qz object is private -> use the first spoken question to find it in the bank
await p.evaluate(async()=>{const d=await (await fetch('questions/6.json')).json();window.__bank=d.q;
 new MutationObserver(()=>{const qs=document.querySelector('.qs');if(!qs)return;const q=window.__bank.find(x=>x.q===qs.textContent);if(!q)return;document.querySelectorAll('.opt').forEach(o=>{const t=o.querySelectorAll('span')[1]?.textContent;o.dataset.ok=t===q.o[q.a]?'1':'0'})}).observe(document.getElementById('app'),{childList:true,subtree:true})});
await p.waitForFunction(()=>!document.querySelector('.view.hf'),null,{timeout:180000});
const sp=await p.evaluate(()=>window.__spoken);
{const i=sp.findIndex(x=>x==='அ.');ok(i>0&&sp[i+2]==='ஆ.'&&sp[i+4]==='இ.'&&sp[i+6]==='ஈ.','question read, then each letter + option as separate pieces')}
ok(sp.filter(t=>/^சரி!|^தவறு/.test(t)).length>=4,'right/wrong feedback spoken ('+sp.filter(t=>/^சரி!|^தவறு/.test(t)).length+')');
ok(sp.some(t=>/^சரி!/.test(t)),'answer by saying the answer text was accepted as correct');
const res=await p.textContent('#app');ok(/\d+\s*\/\s*5|5/.test(res),'result screen after "நிறுத்து"');
const S=await p.evaluate(()=>JSON.parse(localStorage['padippu.v1']));const h=S.hist.slice(-1)[0];
ok(h&&h.mode==='hf'&&h.n===5,'history saved: mode hf, 5 answered (got '+JSON.stringify(h)+')');
ok(h&&Object.keys(S.srs||{}).length===(h.n-h.s)+2,'wrong + 2 skipped questions scheduled for revision ('+Object.keys(S.srs||{}).length+')');
await p.screenshot({path:`${SHOT}/hf-result-${scheme}.png`});
// listen-only mode
if(await p.$('#again'))await p.click('#again');await p.goto(U+'/#test');await p.waitForTimeout(800);await clr();await p.click('#hfGo');await p.click('[data-hfm="l"]');await p.click('#hfStart');
await p.waitForFunction(()=>window.__spoken.filter(t=>/^விடை: /.test(t)).length>=2,null,{timeout:30000});
ok(true,'listen-only reads question, waits, then reads "விடை: …"');
{const T=await p.evaluate(()=>window.__spokenT);const i=T.findIndex(x=>/^விடை: /.test(x[1]));ok(i>=0&&T[i+1]&&T[i+1][0]-T[i][0]>=1450,'1.5 s pause after the answer before the next question ('+(T[i+1]?Math.round(T[i+1][0]-T[i][0]):'?')+' ms)')}await p.click('#hfStop');await p.waitForTimeout(300);ok(!(await p.$('.view.hf')),'stop leaves hands-free');
// mic denied -> falls back to listen-only
await p.evaluate(()=>{window.__said=['DENY'];window.__spoken=[]});await clr();await p.click('#hfGo');await p.click('[data-hfm="v"]');await p.click('#hfStart');
await p.waitForFunction(()=>window.__spoken.some(t=>/^விடை: /.test(t)),null,{timeout:30000});ok(true,'mic denied -> continues as listen-only');
await p.click('#hfStop');await p.waitForTimeout(300);
ok(errs.length===0,'no page errors '+JSON.stringify(errs));await ctx.close()}
await b.close();console.log(fails?`FAILED ${fails}`:'ALL OK');process.exit(fails?1:0)})();
