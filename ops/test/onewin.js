// One window rings: two windows of the app in the same browser never both ring; "Ring here" moves the reminders;
// data typed in one window reaches the other; installed app wins over a browser tab; a browser tab shows "open the installed app".
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const MT={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.css':'text/css','.woff2':'font/woff2','.png':'image/png'};const U='https://padippu.test';
const DIR=process.env.APP_DIR||process.cwd(),OUT=process.env.SHOTS||'';
(async()=>{let fails=0;const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};
const b=await chromium.launch();const errs=[];
async function mkCtx(){const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:OUT?2:1,ignoreHTTPSErrors:true,serviceWorkers:'block'});
 await ctx.route(U+'/**',r=>{let f=new URL(r.request().url()).pathname;if(f.endsWith('/'))f+='index.html';const fp=path.join(DIR,f);if(!fs.existsSync(fp))return r.fulfill({status:404,body:''});r.fulfill({status:200,contentType:MT[path.extname(fp)]||'application/octet-stream',body:fs.readFileSync(fp)})});
 await ctx.addInitScript(()=>{if(localStorage['padippu.v1'])return;const d=new Date(Date.now()-60e3),hm=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
  localStorage['padippu.v1']=JSON.stringify({settings:{name:'T',lang:'en',ob:true,sm:'mute',wS:hm,wE:hm,wEvery:60},sched:[],exams:[],obAt:'2026-01-01T00:00',filt:{std:[6],n:10}})});
 return ctx}
const open=async(ctx,sa)=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
 if(sa)await p.addInitScript(()=>{const m=window.matchMedia.bind(window);window.matchMedia=q=>/standalone/.test(q)?{matches:true,media:q,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}}:m(q)});
 await p.goto(U+'/#today');await p.waitForTimeout(900);return p};
const alerted=p=>p.$('#aDo').then(Boolean);
const bar=p=>p.$('.winb').then(Boolean);

// 1) two browser windows: the newest owns the reminders
const c1=await mkCtx();const A=await open(c1),B=await open(c1);
ok(await bar(A)&&!!await A.$('#winHere'),'older window shows "Ring here" bar');
ok(!await bar(B),'newest window owns the reminders (no bar)');
if(OUT)await A.screenshot({path:OUT+'ow-other.png'});
// data typed in one window reaches the other
await A.click('#w1');await B.waitForTimeout(600);
ok((await B.evaluate(()=>JSON.parse(localStorage['padippu.v1']).days))&&await B.$eval('.pills span:nth-child(3) b',e=>e.textContent)==='1','water +1 in one window shows in the other');
await B.click('#w1');await A.waitForTimeout(600);
ok(await A.$eval('.pills span:nth-child(3) b',e=>e.textContent)==='2','and back again (2), nothing lost');
// the water alert rings in ONE window only
await A.waitForTimeout(16500);
ok(await alerted(B),'owner window rings the water alert');
ok(!await alerted(A),'other window stays quiet (no double alert)');
// Ring here moves the reminders
await B.click('#aDo');await B.waitForTimeout(300);
await A.click('#winHere');await A.waitForTimeout(700);
ok(!await bar(A),'"Ring here" → this window owns reminders');
ok(await bar(B),'… and the other window now shows the bar');
// owner closes → the other takes over
await A.close();await B.waitForTimeout(300);await B.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));await B.waitForTimeout(500);
ok(!await bar(B),'owner window closed → remaining window takes over');
await c1.close();

// 2) installed app + browser tab
const c2=await mkCtx();const S=await open(c2,true);const T=await open(c2);
ok(!await bar(S),'installed app owns reminders');
ok(!!await T.$('#winX')&&await T.$eval('.winb',e=>/installed/.test(e.textContent)),'browser tab says "open the installed app"');
if(OUT)await T.screenshot({path:OUT+'ow-inst.png'});
await T.waitForTimeout(16500);
ok(await alerted(S)&&!await alerted(T),'alert only in the installed app');
await T.click('#winX');await T.waitForTimeout(200);ok(!await bar(T),'banner can be closed');
await c2.close();

// 3) browser tab after the app was used installed (app not open now): quiet until "Use here anyway"
const c3=await mkCtx();await c3.addInitScript(()=>{localStorage['padippu.inst']=String(Date.now()-3*864e5)});
const M=await open(c3);ok(!!await M.$('#winHere')&&!!await M.$('#winX'),'tab shows installed-app banner');
await M.waitForTimeout(16500);ok(!await alerted(M),'tab stays quiet');
await M.click('#winHere');await M.waitForTimeout(16000);ok(await alerted(M),'"Use here anyway" → reminders ring in the tab');
await M.evaluate(()=>{localStorage['padippu.inst']=String(Date.now()-15*864e5)});
await c3.close();
// 4) flag older than 14 days → normal browser use
const c4=await mkCtx();await c4.addInitScript(()=>{localStorage['padippu.inst']=String(Date.now()-15*864e5)});
const N=await open(c4);ok(!await bar(N),'install flag older than 14 days → no banner');await c4.close();

ok(errs.length===0,'no page errors '+JSON.stringify(errs));
await b.close();console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
