// Attempt history: every test remembers how many times it was taken and each score (TNPSC papers/topics, filter exams), result shows change since last time.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const MT={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.css':'text/css','.woff2':'font/woff2','.png':'image/png'};const U='https://padippu.test';
const DIR=process.env.APP_DIR||process.cwd(),OUT=process.env.SHOTS||'';
(async()=>{let fails=0;const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};
const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:OUT?2:1,ignoreHTTPSErrors:true,serviceWorkers:'block'});
await ctx.route(U+'/**',r=>{let f=new URL(r.request().url()).pathname;if(f.endsWith('/'))f+='index.html';const fp=path.join(DIR,f);if(!fs.existsSync(fp))return r.fulfill({status:404,body:''});r.fulfill({status:200,contentType:MT[path.extname(fp)]||'application/octet-stream',body:fs.readFileSync(fp)})});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{if(localStorage['padippu.v1'])return;localStorage['padippu.v1']=JSON.stringify({settings:{name:'T',lang:'ta',ob:true,sm:'mute',wS:'05:00',wE:'05:20',wEvery:60},sched:[],obAt:'2026-01-01T00:00',filt:{std:[6],n:10},tnb:{'g4-2024':{s:40,n:93,d:'2026-12-01'}}})});
const clean=()=>p.evaluate(()=>{const s=document.getElementById('sheet');if(s&&!s.querySelector('#exH')){s.classList.remove('on');s.innerHTML=''}});
const S=()=>p.evaluate(()=>JSON.parse(localStorage['padippu.v1']));
const txt=s=>p.textContent(s).then(t=>t.replace(/\s+/g,' ').trim());
const submit=async()=>{await p.click('#quit');await p.waitForSelector('#exSub');await p.click('#exSub');await p.waitForSelector('#again')};
await p.goto(U+'/#test');await p.waitForTimeout(1200);await clean();
// filter exam twice: 0 right, then answers by data (all correct for first 3)
await p.click('#ex');await p.waitForSelector('.qs');await p.click('.opt[data-o="0"]');await submit();
let r=await txt('.atr');ok(r.includes('1வது முயற்சி'),'result: first attempt line: '+r.slice(0,60));
await p.click('#again');await p.waitForTimeout(300);
ok((await txt('.fsum')).includes('🔁 1 முறை'),'Test screen: this selection taken 1 time');
await p.click('#ex');await p.waitForSelector('.qs');
for(let i=0;i<5;i++){const a=await p.evaluate(()=>{const o=[...document.querySelectorAll('.opt')];return 0});await p.click('.opt[data-o="'+(i%4)+'"]');await p.click('#nx')}
await submit();r=await txt('.atr');ok(r.includes('2வது முயற்சி')&&/→/.test(r),'result: second attempt with last → now: '+r.slice(0,80));
const at=(await S()).att;const k=Object.keys(at).find(x=>x.startsWith('ex:f:6'));ok(k&&at[k].length===2&&at[k][1].t>=0,'stored 2 attempts under '+k);
await p.click('#again');await p.waitForTimeout(300);ok((await txt('.fsum')).includes('🔁 2 முறை'),'Test screen shows 2 times');
await p.click('.atf');await p.waitForSelector('#atH');ok((await p.$$('.atlst .row')).length===2,'history sheet lists both attempts');ok((await p.$$('.atc i')).length===2,'history chart has 2 bars');
if(OUT)await p.screenshot({path:OUT+'at-hist.png'});
await clean();
// TNPSC: old best shows as one attempt; take a paper twice
await p.click('#tnGo');await p.waitForSelector('[data-tnp]');
ok((await txt('.tnw:has([data-tnp="g4-2024"])')).includes('🔁 1 முறை')&&(await txt('.tnw:has([data-tnp="g4-2024"])')).includes('40/93'),'earlier best score counts as an attempt');
ok((await txt('.tnw:has([data-tnp="g4-2025"])')).includes('இன்னும் எழுதவில்லை'),'untaken paper says not taken yet');
for(let j=0;j<2;j++){await p.click('[data-tnp="g4-2025"]');await p.waitForSelector('.qs');for(let i=0;i<=j;i++){await p.click('.opt[data-o="0"]');await p.click('#nx')}await submit();await p.click('#again');await p.waitForTimeout(300);
 if(!await p.$('[data-tnp]')){await p.click('#tnGo');await p.waitForSelector('[data-tnp]')}}
const row=await txt('.tnw:has([data-tnp="g4-2025"])');ok(row.includes('🔁 2 முறை')&&row.includes('கடைசி'),'paper row: 2 times + last: '+row.slice(-60));
ok(!!await p.$('.tnw:has([data-tnp="g4-2025"]) .spk'),'paper row has a mini trend');
if(OUT)await p.screenshot({path:OUT+'at-tn.png'});
await p.click('.tnw:has([data-tnp="g4-2025"]) [data-att]');await p.waitForSelector('#atH');ok((await p.$$('.atlst .row')).length===2,'paper history: 2 rows');await clean();
await p.click('[data-tnv="tp"]');await p.click('[data-tnt="bharathi"]');await p.waitForSelector('.qs');await p.click('.opt[data-o="1"]');await p.click('#quit');await p.waitForTimeout(200);if(await p.$('#exSub'))await p.click('#exSub');await p.waitForTimeout(300);
ok(Object.keys((await S()).att).includes('tn:t:bharathi'),'topic practice recorded under its own key');
ok(errs.length===0,'no page errors '+JSON.stringify(errs));
await b.close();console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
