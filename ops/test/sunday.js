// ஞாயிறு சவால் (Sunday Challenge): opens Sunday 6 am–10 pm India time, same 50 questions for everyone,
// first try counts, opt-in "better than N%" only, kind messages, streak + record. Fake clock + fake Supabase ranking.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const MT={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.css':'text/css','.woff2':'font/woff2','.png':'image/png'};const U='https://padippu.test',SB='https://gsszlmvuxmdpunyidgpk.supabase.co';
const DIR=process.env.APP_DIR||process.cwd(),TN=JSON.parse(fs.readFileSync(path.join(DIR,'questions/tnpsc.json'),'utf8'));const byP={};TN.papers.forEach(p=>byP[p.id]=p);
function pick(wk){let h=2166136261;for(const c of wk)h=Math.imul(h^c.charCodeAt(0),16777619);
 const rnd=()=>{h=h+0x6D2B79F5|0;let t=h;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
 const a=TN.q.filter(q=>byP[q.p].key==='final').sort((x,y)=>x.id<y.id?-1:1);for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a.slice(0,50)}
let fails=0;const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};
const OTHERS={'2026-W50':[10,20,25,35,40],'2026-W51':[10,20,25,35,45]},DB={},CALLS=[];
(async()=>{const b=await chromium.launch();const errs=[];
async function phone(init){const ctx=await b.newContext({viewport:{width:390,height:844},ignoreHTTPSErrors:true,serviceWorkers:'block'});
 await ctx.route(U+'/**',r=>{let f=new URL(r.request().url()).pathname;if(f.endsWith('/'))f+='index.html';const fp=path.join(DIR,f);if(!fs.existsSync(fp))return r.fulfill({status:404,body:''});r.fulfill({status:200,contentType:MT[path.extname(fp)]||'application/octet-stream',body:fs.readFileSync(fp)})});
 await ctx.route(SB+'/**',async r=>{const q=r.request(),P=new URL(q.url()).pathname,m=q.method();const J=(o,s=200)=>r.fulfill({status:s,contentType:'application/json',headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'},body:o===undefined?'':JSON.stringify(o)});
  if(m==='OPTIONS')return J({});const a=JSON.parse(q.postData()||'{}');
  const stats=wk=>{const me=DB[wk],o=OTHERS[wk]||[],t=o.length+(me?1:0);return {mine:me?me.s:null,n:me?me.n:null,total:t,beat:t>=5&&me?Math.round(100*o.filter(x=>x<me.s).length/Math.max(t-1,1)):null}};
  if(P==='/rest/v1/rpc/lb_mock_submit'){CALLS.push(a);if(!DB[a.p_wk])DB[a.p_wk]={s:a.p_score,n:a.p_n};return J(stats(a.p_wk))}
  if(P==='/rest/v1/rpc/lb_mock_stats'){CALLS.push({stats:a.p_wk});return J(stats(a.p_wk))}
  return m==='GET'?J([]):J(undefined,201)});
 const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(init);return p}
const base=cloud=>`{settings:{name:'K',lang:'ta',ob:true,sm:'mute',wS:'05:00',wE:'05:20',wEvery:60},sched:[],obAt:'2026-01-01T00:00',filt:{std:[6]}${cloud?",cloud:{uid:'u1',at:'AT1',email:'k@x.in'}":''}}`;
const seed=c=>new Function(`if(!localStorage['padippu.v1'])localStorage['padippu.v1']=JSON.stringify(${base(c)})`);
const clean=p=>p.evaluate(()=>{const s=document.getElementById('sheet');if(s&&!s.querySelector('[data-mko]')){s.classList.remove('on');s.innerHTML=''}});
const at=async(p,iso,hash)=>{await p.clock.setFixedTime(new Date(iso));await p.goto(U+'/'+hash);await p.reload();await p.waitForTimeout(900);await clean(p)};
async function play(p,wk,right){const Q=pick(wk);for(let i=0;i<right;i++){await p.click(`.opt[data-o="${Q[i].a}"]`);await p.click('#nx')}await p.click('#quit').then(async()=>{await p.waitForTimeout(150);const x=await p.$('#exSub');if(x)await x.click()});await p.waitForSelector('#again')}
const txt=(p,s)=>p.textContent(s).then(t=>t.replace(/\s+/g,' ').trim());

// ---- A: opted-in, signed in
let p=await phone(seed(true));
await at(p,'2026-12-12T10:00:00Z','#today');ok(!await p.$('.mk'),'Saturday: no challenge card on Today');
await at(p,'2026-12-11T10:00:00Z','#test');ok(/ஞாயிறு காலை 6/.test(await txt(p,'.mk'))&&/நாள்/.test(await txt(p,'.mk')),'Friday: Test shows next challenge with countdown: '+await txt(p,'.mk .mkc'));
await at(p,'2026-12-13T05:00:00Z','#today');ok(!!await p.$('.mk.live'),'Sunday 10:30 IST: live card on Today');
await clean(p);await p.click('#mkGo');await p.waitForSelector('[data-mko]');ok((await txt(p,'.panel')).includes('பெயர் இல்லை'),'first time asks to join ranking, promises no names');
await p.click('[data-mko="1"]');await p.waitForSelector('.qs');
const Q50=pick('2026-W50');ok((await p.textContent('.qs')).trim()===Q50[0].q,'same first question as every other phone (seeded by week)');
ok(/·\s*1\/50/.test(await p.textContent('.label')),'50 questions');ok(/^\s*\S*\s*(44|45):/.test((await p.textContent('#clock')).trim().replace(/^\D+/,'')+'')||/(44|45):/.test(await p.textContent('#clock')),'45-minute clock');
await play(p,'2026-W50',30);await p.waitForTimeout(500);
const sub=CALLS.find(c=>c.p_wk);ok(sub&&sub.p_wk==='2026-W50'&&sub.p_score===30&&sub.p_n===50,'score sent once for week 2026-W50: '+JSON.stringify(sub));
let res=await txt(p,'.view');ok(res.includes('60% பேரை விட'),'result: better than 60% (beats 3 of 5)');ok(res.includes('முதல் சவால்'),'first-time message');ok(!/\d+\.\s/.test(''),'');
await clean(p);await p.click('#again');await at(p,'2026-12-13T07:00:00Z','#test');
res=await txt(p,'.mk');ok(res.includes('30/50')&&res.includes('60%'),'card keeps score + percent: '+res.slice(0,80));
await clean(p);await p.click('#mkGo');await p.waitForSelector('.qs');await p.click(`.opt[data-o="${(pick('2026-W50')[0].a+1)%4}"]`);await p.click('#quit').then(async()=>{await p.waitForTimeout(150);const x=await p.$('#exSub');if(x)await x.click()});await p.waitForTimeout(300);if(await p.$('#again'))await clean(p);await p.click('#again');
ok(CALLS.filter(c=>c.p_wk).length===1&&(await txt(p,'.mk')).includes('30/50'),'practice re-run does not change or resend the score');
await at(p,'2026-12-13T17:00:00Z','#test');ok(!!await p.$('.mk.done')&&!await p.$('.mk.live'),'Sunday 10:30 pm: closed, result still shown');
// next Sunday: improvement + record + streak
await at(p,'2026-12-20T03:00:00Z','#test');ok(!!await p.$('.mk.live'),'next Sunday open again');await clean(p);await p.click('#mkGo');await p.waitForSelector('.qs');
ok((await p.textContent('.qs')).trim()===pick('2026-W51')[0].q,'new week, new question set');
await play(p,'2026-W51',40);await p.waitForTimeout(500);res=await txt(p,'.view');
ok(res.includes('+10')&&res.includes('புதிய சாதனை'),'shows +10 from last week and a new record');
await clean(p);await p.click('#again');res=await txt(p,'.mk');ok(res.includes('2 ஞாயிறு தொடர்ந்து'),'streak: 2 Sundays in a row');
await p.close();

// ---- B: "just for me" – nothing sent; low score gets an encouraging line, no percent
const before=CALLS.length;p=await phone(seed(true));
await at(p,'2026-12-13T05:00:00Z','#test');await clean(p);await p.click('#mkGo');await p.waitForSelector('[data-mko]');await p.click('[data-mko="0"]');await p.waitForSelector('.qs');
await play(p,'2026-W50',8);await p.waitForTimeout(500);res=await txt(p,'.view');
ok(CALLS.length===before,'opted out: no score sent');ok(res.includes('உங்களுக்கு மட்டும்')&&!res.includes('% பேரை'),'opted out: "just for you", no percent');
ok(res.includes('+5'),'low score: next-week target, not a rank');
// turning ranking on later sends the score
await clean(p);await p.click('#again');await clean(p);await p.click('#mkOpt');await p.waitForSelector('[data-mko]');await p.click('[data-mko="1"]');await p.waitForTimeout(600);
ok(CALLS.slice(before).some(c=>c.p_wk==='2026-W50'&&c.p_score===8),'joining later sends this week’s score');
res=await txt(p,'.mk');ok(!res.includes('% பேரை'),'below half: percent hidden even when ranked');
await p.close();
// ---- C: English + layout
p=await phone(new Function(`localStorage['padippu.v1']=JSON.stringify(Object.assign(${base(false)},{settings:{name:'K',lang:'en',ob:true,sm:'mute',wS:'05:00',wE:'05:20',wEvery:60}}))`));
await at(p,'2026-12-13T05:00:00Z','#test');ok((await txt(p,'.mk')).includes('Sunday Challenge')&&(await txt(p,'.mk')).includes('Open now'),'English card');
const w=await p.evaluate(()=>document.documentElement.scrollWidth);ok(w<=390,'no sideways scroll ('+w+')');
ok(errs.length===0,'no page errors '+JSON.stringify(errs));
await b.close();console.log(fails?`FAILED ${fails}`:'ALL OK');process.exit(fails?1:0)})();
