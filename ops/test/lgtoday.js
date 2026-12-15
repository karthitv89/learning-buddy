// v2.20 league on Today: one line per board (rank + gap), and the Sunday-evening "kolam festival" card.
// Boards come from the phone's cached league data (no network needed); the clock is set with Playwright.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const MT={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.css':'text/css','.woff2':'font/woff2','.png':'image/png'};const U='https://padippu.test',SB='https://gsszlmvuxmdpunyidgpk.supabase.co';
let fails=0;const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};
const LGc={on:true,at:9e15,sent:{},pub:{nm:21,num:333},
 pb:{wk:'x',band:0,pband:null,mem:[{me:false,nm:0,n:482,p:120,st:2,fl:false},{me:true,nm:21,n:333,p:95,st:3,fl:false},{me:false,nm:5,n:101,p:40,st:0,fl:false}]},
 b:{wk:'x',boards:[{k:'c1',id:1,name:'Group 4 – 2027',code:'K7M2QA',own:true,t:'c',mem:[{seat:0,me:true,nm:'Karthi',p:95,pp:0,st:3},{seat:1,me:false,nm:'Bala',p:60,pp:0,st:1}]}]}};
(async()=>{const b=await chromium.launch();
async function phone(t,lg,lang='ta'){const ctx=await b.newContext({viewport:{width:390,height:844},ignoreHTTPSErrors:true,serviceWorkers:'block'});
 await ctx.route(U+'/**',r=>{let f=new URL(r.request().url()).pathname;if(f.endsWith('/'))f+='index.html';const fp=path.join(process.env.APP_DIR||process.cwd(),f);if(!fs.existsSync(fp))return r.fulfill({status:404,body:''});r.fulfill({status:200,contentType:MT[path.extname(fp)]||'application/octet-stream',body:fs.readFileSync(fp)})});
 await ctx.route(SB+'/**',r=>r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*'},body:'[]'}));
 const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.clock.install({time:new Date(t)});
 await p.addInitScript(([sb,lg,lang])=>{window.PADIPPU_CLOUD={url:sb,key:'k'};if(localStorage['padippu.v1'])return;localStorage['padippu.v1']=JSON.stringify({settings:{name:'Karthi',lang,ob:true,sm:'mute',wS:'05:00',wE:'05:20',wEvery:60},sched:[],obAt:'2026-01-01T00:00',cloud:{uid:'0000000a-0000-4000-8000-00000000000a',at:'AT',rt:'RT',exp:Date.now()+36e5*24*30,email:'a@x.in'},game:{pts:200,lv:{},d:{},goal:60,snd:0},lg})},[SB,lg,lang]);
 await p.goto(U+'/#today');await p.waitForTimeout(1200);await p.evaluate(()=>{const s=document.getElementById('sheet');if(s){s.classList.remove('on');s.innerHTML=''}});return p}
// Thursday afternoon IST: one-line reminder
const A=await phone('2026-12-17T09:00:00Z',LGc,'en');await A.screenshot({path:'/tmp/claude-0/s/643846759898/scratchpad/td.png',fullPage:true});let t=await A.textContent('#lgSee');
ok(/Public league · #2 · 25 pulli behind Jasmine #482/.test(t.replace(/\s+/g,' ')),'Today line for the public group: '+t.replace(/\s+/g,' ').trim());
ok(/Group 4 – 2027 · You lead by 35 pulli/.test(t.replace(/\s+/g,' ')),'Today line for the circle (leading)');
ok(!(await A.$('.lgfest')),'no festival on a Thursday');
await A.click('#lgSee');await A.waitForSelector('.lgpub .lgl');ok((await A.evaluate(()=>location.hash))==='#play','tap opens Play → Circles');
// Sunday 19:00 IST: festival card (Tamil)
const S=await phone('2026-12-20T13:30:00Z',LGc);await S.waitForSelector('.lgfest');t=(await S.textContent('.lgfest')).replace(/\s+/g,' ');
ok(t.includes('கோலத் திருவிழா')&&t.includes('2வது இடம் / 3 பேர் · 95 புள்ளி')&&t.includes('🌸 முதல் மூவரில்'),'festival card: biggest board, rank 2 of 3, 95 pulli, top-3 flower note');
ok((await S.$$('.lgfest .lp.on')).length>0,'festival kolam drawn');
await S.waitForTimeout(1500);await (await S.$('.lgfest')).screenshot({path:'/tmp/claude-0/s/643846759898/scratchpad/fest.png'});
await S.click('#lgFestX');await S.waitForTimeout(200);ok(!(await S.$('.lgfest'))&&!!(await S.$('#lgSee')),'closing the festival leaves the one-line reminder');
await S.reload();await S.waitForTimeout(1000);ok(!(await S.$('.lgfest')),'festival stays closed for this week');const gc=await S.evaluate(()=>{const c=document.querySelector('#gmOpen .chip'),k=document.querySelector('#gmOpen').closest('.card');return Math.round(c.getBoundingClientRect().right-k.getBoundingClientRect().right)});ok(gc<=0,'Today game card button stays inside the card ('+gc+')');
// Sunday morning: no festival yet; not signed up for any league: no card
const M=await phone('2026-12-20T03:00:00Z',LGc);ok(!(await M.$('.lgfest'))&&!!(await M.$('#lgSee')),'Sunday morning: reminder only');
const N=await phone('2026-12-20T13:30:00Z',{on:false,b:null,at:0,sent:{}});ok(!(await N.$('#lgSee'))&&!(await N.$('.lgfest')),'not in any league: nothing on Today');
const w=await S.evaluate(()=>document.documentElement.scrollWidth);ok(w<=390,'no sideways scroll ('+w+')');
ok(![A,S,M,N].some(p=>p.errs.length),'no page errors '+JSON.stringify([A,S,M,N].map(p=>p.errs)));
await b.close();console.log(fails?`FAILED ${fails}`:'ALL OK');process.exit(fails?1:0)})();
