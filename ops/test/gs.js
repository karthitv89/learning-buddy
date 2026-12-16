// Group 4 General Studies (v2.24.0): paper list + unit list, a paper starts as a timed exam in the paper's A–D order,
// the language button swaps Tamil/English text without moving the picked answer, and a missed GS question comes back in "Missed questions".
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const MT={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.css':'text/css','.woff2':'font/woff2','.png':'image/png'};const U='https://padippu.test';const DIR=process.env.APP_DIR||process.cwd();
const GS=JSON.parse(fs.readFileSync(path.join(DIR,'questions/gs.json'),'utf8'));
(async()=>{const b=await chromium.launch();let fails=0;const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};
const ctx=await b.newContext({viewport:{width:390,height:844},ignoreHTTPSErrors:true,serviceWorkers:'block'});
await ctx.route(U+'/**',r=>{let f=new URL(r.request().url()).pathname;if(f.endsWith('/'))f+='index.html';const fp=path.join(DIR,f);if(!fs.existsSync(fp))return r.fulfill({status:404,body:''});r.fulfill({status:200,contentType:MT[path.extname(fp)]||'application/octet-stream',body:fs.readFileSync(fp)})});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{if(localStorage['padippu.v1'])return;localStorage['padippu.v1']=JSON.stringify({settings:{name:'T',lang:'ta',ob:true,sm:'mute',wS:'05:00',wE:'05:20',wEvery:60},sched:[],obAt:'2026-01-01T00:00',filt:{std:[6]}})});
await p.goto(U+'/#test');await p.waitForTimeout(1500);await p.evaluate(()=>{const s=document.getElementById('sheet');if(s){s.classList.remove('on');s.innerHTML=''}});
ok(await p.isVisible('#gsGo'),'GS tile on the Test tab');
await p.click('#gsGo');await p.waitForSelector('[data-gsp]');
ok((await p.$$('[data-gsp]')).length===GS.papers.length,'all '+GS.papers.length+' papers listed');
const first=await p.textContent('[data-gsp]');ok(/2025/.test(first),'newest paper first: '+first.replace(/\s+/g,' ').trim().slice(0,60));
const ov=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);ok(!ov,'no sideways scroll');
await p.click('[data-gsv="u"]');await p.waitForSelector('[data-gsu]');
ok((await p.$$('[data-gsu]')).length===GS.units.filter(u=>u.n).length,'units listed');
// a whole paper: timed exam, paper order
const P=GS.papers.find(x=>x.id==='g4-2019');await p.click('[data-gsv="p"]');await p.click('[data-gsp="g4-2019"]');await p.waitForSelector('.qs');
const q1=GS.q.filter(q=>q.p==='g4-2019').sort((a,b)=>a.n-b.n)[0];
ok((await p.textContent('.qs')).trim()===q1.q.trim(),'paper starts with its first question, in Tamil');
const meta=await p.textContent('.label');ok(meta.includes('Q'+q1.n)&&meta.includes('2019'),'meta shows paper + number: '+meta.replace(/\s+/g,' ').trim().slice(0,80));
const opts=await p.$$eval('.opt span:nth-child(2)',a=>a.map(x=>x.textContent));ok(JSON.stringify(opts)===JSON.stringify(q1.o),'options in the paper\'s A–D order');
// language switch
const lq=GS.q.filter(q=>q.p==='g4-2019').sort((a,b)=>a.n-b.n).findIndex(q=>q.qe);
for(let i=0;i<lq;i++){await p.click('#next');await p.waitForTimeout(60)}
const Qx=GS.q.filter(q=>q.p==='g4-2019').sort((a,b)=>a.n-b.n)[lq];
await p.click('.opt[data-o="1"]');await p.waitForTimeout(100);
ok(await p.isVisible('#gsLang'),'language button shown');await p.click('#gsLang');await p.waitForTimeout(150);
ok((await p.textContent('.qs')).trim()===Qx.qe.trim(),'switched to English text');
ok(await p.$eval('.opt[data-o="1"]',e=>e.classList.contains('sel')),'picked answer stays on the same option');
await p.click('#gsLang');await p.waitForTimeout(150);ok((await p.textContent('.qs')).trim()===Qx.q.trim(),'back to Tamil');
// unit practice: answer wrong → the right one shows at its paper position
await p.reload();await p.waitForTimeout(1500);await p.evaluate(()=>{const s=document.getElementById('sheet');if(s){s.classList.remove('on');s.innerHTML=''}});
await p.click('#gsGo');await p.waitForSelector('[data-gsv="u"]');await p.click('[data-gsv="u"]');await p.click('[data-gsu="gs.u4"]');await p.waitForSelector('.qs');
const txt=(await p.textContent('.qs')).trim();const Q=GS.q.find(q=>(q.q.trim()===txt||(q.qe||'').trim()===txt)&&q.u==='gs.u4');ok(!!Q,'unit practice shows a Polity question');
const wrong=[0,1,2,3].find(j=>j!==Q.a);await p.click(`.opt[data-o="${wrong}"]`);await p.waitForTimeout(150);
ok(await p.$eval(`.opt[data-o="${Q.a}"]`,e=>e.classList.contains('ok')),'right answer shown in green at its paper position');
// a missed GS question (saved earlier) opens from "Missed questions" on the Test tab
const p2=await ctx.newPage();p2.on('pageerror',e=>errs.push(e.message));
await p2.addInitScript(id=>{localStorage['padippu.v1']=JSON.stringify({settings:{name:'T',lang:'ta',ob:true,sm:'mute',wS:'05:00',wE:'05:20',wEvery:60},sched:[],obAt:'2026-01-01T00:00',filt:{std:[6]},qv:2,idv:3,wrong:{[id]:1}})},Q.id);
await p2.goto(U+'/#test');await p2.waitForTimeout(1500);await p2.evaluate(()=>{const s=document.getElementById('sheet');if(s){s.classList.remove('on');s.innerHTML=''}});
await p.close();await p2.reload();await p2.waitForTimeout(1500);await p2.evaluate(()=>{const s=document.getElementById('sheet');if(s){s.classList.remove('on');s.innerHTML=''}});await p2.click('#wr');await p2.waitForSelector('.qs');
const wt=(await p2.textContent('.qs')).trim();ok(wt===Q.q.trim()||wt===(Q.qe||'').trim(),'Missed questions opens the GS question');
const wo=await p2.$$eval('.opt span:nth-child(2)',a=>a.map(x=>x.textContent));ok(JSON.stringify(wo)===JSON.stringify(Q.o)||JSON.stringify(wo)===JSON.stringify(Q.oe),'…in the paper order');
ok(!errs.length,'no page errors '+JSON.stringify(errs));
await b.close();console.log(fails?`FAILED ${fails}`:'ALL OK');process.exit(fails?1:0)})();
