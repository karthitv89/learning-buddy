// v2.9 "Focus": Today leads with one task, Test leads with the modes (filters behind "Change", search behind 🔍),
// upload lives in Settings, and the quiz hides the tab bar.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const MT={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.css':'text/css','.woff2':'font/woff2','.png':'image/png'};const U='https://padippu.test';
const SHOT='/tmp/padippu-shots';fs.mkdirSync(SHOT,{recursive:true});
let fails=0;const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch();
for(const scheme of ['light','dark']){
const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,serviceWorkers:'block',colorScheme:scheme});
await ctx.route(U+'/**',r=>{let f=new URL(r.request().url()).pathname;if(f.endsWith('/'))f+='index.html';const fp=path.join(process.env.APP_DIR||process.cwd(),f);if(!fs.existsSync(fp))return r.fulfill({status:404,body:''});r.fulfill({status:200,contentType:MT[path.extname(fp)]||'application/octet-stream',body:fs.readFileSync(fp)})});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.clock.setFixedTime(new Date('2026-12-10T10:00:00+05:30'));
await p.addInitScript(()=>{if(localStorage['padippu.v1'])return;localStorage['padippu.v1']=JSON.stringify({settings:{name:'செல்வி',lang:'ta',ob:true,sm:'mute',wS:'09:00',wE:'09:20',wEvery:60},sched:[{id:'s1',t:'18:30',l:'தமிழ் இலக்கணம் படிப்பு'}],obAt:'2026-12-10T08:00',filt:{std:[6]},commitAt:'2026-12-09',pledge:'அரசு வேலை வாங்குவேன்'})});
const clr=()=>p.evaluate(()=>{const s=document.getElementById('sheet');if(s){s.classList.remove('on');s.innerHTML=''}});
await p.goto(U+'/#today');await p.waitForTimeout(1500);await clr();
const first=await p.$eval('.view .sec .card',e=>e.className);ok(/task/.test(first),'Today: first card is the one task ('+first+')');
ok(!!(await p.$('.card.task #sit')),'Today: with nothing due, the task is the 2-minute start');
ok((await p.$$('.view > .sec')).length<=7,'Today: short – at most 7 groups');
ok(!(await p.$('.card.task + .card[style*="border"]')),'Today: no alarm-coloured outlines');
await p.screenshot({path:`${SHOT}/v29-today-${scheme}.png`,fullPage:true});
await p.goto(U+'/#test');await p.waitForTimeout(900);await clr();
const ys=await p.evaluate(()=>({tiles:document.querySelector('.tiles').getBoundingClientRect().top,fsum:document.querySelector('.fsum').getBoundingClientRect().top}));
ok(ys.tiles<ys.fsum,'Test: study modes come before the filters');
ok(!(await p.$('[data-fstd]'))&&!(await p.$('#qq')),'Test: filters and search are folded away');
ok(!(await p.$('#upOpen')),'Test: upload card is not on the Test screen');
await p.screenshot({path:`${SHOT}/v29-test-${scheme}.png`,fullPage:true});
await p.click('#fltGo');await p.waitForTimeout(200);ok(!!(await p.$('[data-fstd]')),'Test: "Change" opens the filters');
await p.screenshot({path:`${SHOT}/v29-filters-${scheme}.png`,fullPage:true});
await p.click('#fltGo');await p.click('#srchGo');await p.waitForTimeout(200);ok(!!(await p.$('#qq')),'Test: 🔍 opens search');await p.click('#srchGo');
await p.click('#pr');await p.waitForTimeout(500);
ok(await p.$eval('#nav',e=>getComputedStyle(e).display==='none'),'Quiz: tab bar hidden (focus mode)');
await p.screenshot({path:`${SHOT}/v29-quiz-${scheme}.png`});
await p.click('#quit').then(async()=>{await p.waitForTimeout(150);const x=await p.$('#exSub');if(x)await x.click()}).catch(()=>{});await p.waitForTimeout(300);if(await p.$('#again'))await p.click('#again');
await p.goto(U+'/#settings');await p.waitForTimeout(500);await clr();ok(!!(await p.$('#upOpen')),'Settings: upload card is here');
ok(errs.length===0,'no page errors '+JSON.stringify(errs));await ctx.close()}
await b.close();console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
