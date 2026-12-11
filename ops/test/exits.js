// Exits everywhere: phone Back never kills a running test or closes the app from a sub-screen; every pop-up has a visible ✕; result/mentor pages have a back button.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const MT={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.css':'text/css','.woff2':'font/woff2','.png':'image/png'};const U='https://padippu.test';
const DIR=process.env.APP_DIR||process.cwd(),OUT=process.env.SHOTS||'';
(async()=>{let fails=0;const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};
const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:OUT?2:1,ignoreHTTPSErrors:true,serviceWorkers:'block'});
await ctx.route(U+'/**',r=>{let f=new URL(r.request().url()).pathname;if(f.endsWith('/'))f+='index.html';const fp=path.join(DIR,f);if(!fs.existsSync(fp))return r.fulfill({status:404,body:''});r.fulfill({status:200,contentType:MT[path.extname(fp)]||'application/octet-stream',body:fs.readFileSync(fp)})});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{if(localStorage['padippu.v1'])return;localStorage['padippu.v1']=JSON.stringify({settings:{name:'T',lang:'ta',ob:true,sm:'mute',wS:'05:00',wE:'05:20',wEvery:60},sched:[],obAt:'2026-01-01T00:00',filt:{std:[6],n:10}})});
const sheetOn=()=>p.evaluate(()=>document.getElementById('sheet').classList.contains('on'));
const clean=async()=>{if(await sheetOn()){await p.evaluate(()=>{const s=document.getElementById('sheet');s.classList.remove('on');s.innerHTML=''})}};
const back=async()=>{await p.evaluate(()=>history.back());await p.waitForTimeout(350)};
await p.goto(U+'/#today');await p.waitForTimeout(1200);await clean();
await p.evaluate(()=>{location.hash='#test'});await p.waitForTimeout(400);await clean();
// sheet: ✕ and Back
await p.goto(U+'/#settings');await p.waitForTimeout(500);await clean();
await p.click('#hlGo');await p.waitForSelector('#hlTx');ok(!!await p.$('.panel .shx'),'pop-up has a visible ✕');
if(OUT)await p.screenshot({path:OUT+'ex-sheet.png'});
await p.click('.panel .shx');await p.waitForTimeout(200);ok(!await sheetOn(),'✕ closes the pop-up');
await p.click('#hlGo');await p.waitForSelector('#hlTx');await back();ok(!await sheetOn()&&(await p.evaluate(()=>location.hash))==='#settings','Back closes the pop-up and stays on the page');
// quiz: Back asks before leaving
await p.evaluate(()=>{location.hash='#test'});await p.waitForTimeout(400);await clean();
await p.click('#ex');await p.waitForSelector('.qs');await p.click('.opt[data-o="0"]');
await back();ok(!!await p.$('#exH')&&!!await p.$('.qs'),'Back during a test opens Keep going / Submit / Leave');
await back();ok(!await sheetOn()&&!!await p.$('.qs'),'Back again closes the question, test still running');
await back();await p.click('#exSub');await p.waitForSelector('#rsBack');ok(true,'Submit from the Back dialog shows result');
ok(!!await p.$('#rsBack'),'result has a back button at the top');
if(OUT)await p.screenshot({path:OUT+'ex-result.png'});
await back();ok(!await p.$('#rsBack')&&!!await p.$('#ex')&&(await p.evaluate(()=>location.hash))==='#test','Back from result → Test menu');
// quiz with nothing answered: Back leaves straight away
await p.click('#ex');await p.waitForSelector('.qs');await back();ok(!await p.$('.qs')&&!!await p.$('#ex'),'Back with nothing answered → Test menu');
// result button
await p.click('#ex');await p.waitForSelector('.qs');await p.click('.opt[data-o="0"]');await p.click('#quit');await p.click('#exSub');await p.waitForSelector('#rsBack');await p.click('#rsBack');await p.waitForTimeout(200);ok(!!await p.$('#ex'),'result ← Tests button works');
// TNPSC list
await p.click('#tnGo');await p.waitForSelector('[data-tnp]');await back();ok(!await p.$('[data-tnp]')&&!!await p.$('#tnGo'),'Back from TNPSC list → Test menu');
// Test menu itself: Back goes to the previous page (not trapped)
await back();ok((await p.evaluate(()=>location.hash))!=='#test','Back from the Test menu goes to the previous page');
// mentors page back button
await p.evaluate(()=>{location.hash='#mentors'});await p.waitForTimeout(400);await clean();ok(!!await p.$('#goBack'),'Mentors page has a back button');
await p.click('#goBack');await p.waitForTimeout(300);ok((await p.evaluate(()=>location.hash))==='#today','Mentors back → Today');
await p.evaluate(()=>{location.hash='#teach'});await p.waitForTimeout(400);await clean();ok(!!await p.$('#goBack'),'Teacher page has a back button');
// other sheets also get ✕
await p.evaluate(()=>{location.hash='#test'});await p.waitForTimeout(400);await clean();await p.click('#ex');await p.waitForSelector('.qs');await p.click('#mapGo');await p.waitForSelector('.mpg');ok(!!await p.$('.panel .shx'),'question map has ✕');
ok(errs.length===0,'no page errors '+JSON.stringify(errs));
await b.close();console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
