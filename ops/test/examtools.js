// Exam tools: saved questions (star), question map, exit choice, result boxes + full review.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const MT={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.css':'text/css','.woff2':'font/woff2','.png':'image/png'};const U='https://padippu.test';
const DIR=process.env.APP_DIR||process.cwd(),TN=JSON.parse(fs.readFileSync(path.join(DIR,'questions/tnpsc.json'),'utf8'));

(async()=>{let fails=0;const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};
const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:390,height:844},ignoreHTTPSErrors:true,serviceWorkers:'block'});
await ctx.route(U+'/**',r=>{let f=new URL(r.request().url()).pathname;if(f.endsWith('/'))f+='index.html';const fp=path.join(DIR,f);if(!fs.existsSync(fp))return r.fulfill({status:404,body:''});r.fulfill({status:200,contentType:MT[path.extname(fp)]||'application/octet-stream',body:fs.readFileSync(fp)})});
let p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{if(localStorage['padippu.v1'])return;localStorage['padippu.v1']=JSON.stringify({settings:{name:'T',lang:'ta',ob:true,sm:'mute',wS:'05:00',wE:'05:20',wEvery:60},sched:[],obAt:'2026-01-01T00:00',filt:{std:[6],n:10}})});
const clean=()=>p.evaluate(()=>{const s=document.getElementById('sheet');if(s&&!s.querySelector('#exH,#mpH')){s.classList.remove('on');s.innerHTML=''}});
const S=()=>p.evaluate(()=>JSON.parse(localStorage['padippu.v1']));
const txt=s=>p.textContent(s).then(t=>t.replace(/\s+/g,' ').trim());
await p.goto(U+'/#test');await p.waitForTimeout(1200);await clean();
ok(await p.$eval('#bm',e=>e.disabled),'Saved tile shown, disabled while nothing is saved');
// ---- exam with 10 questions
await p.click('#ex');await p.waitForSelector('.qs');
const q1=(await p.textContent('.qs')).trim();
await p.click('#bmGo');await p.waitForTimeout(200);
ok(await p.getAttribute('#bmGo','aria-pressed')==='true','star marks question 1 as saved');
let bm=Object.keys((await S()).bm||{});ok(bm.length===1,'saved in st.bm: '+bm);
await p.click('.opt[data-o="0"]');await p.click('#nx');await p.click('#nx');await p.click('.opt[data-o="1"]');
// question map
ok(/2\/10/.test(await txt("#mapGo")),'map button counts answered: '+await txt('#mapGo'));
await p.click('#mapGo');await p.waitForSelector('.mpg');
ok((await p.$$('.mpg .mq')).length===10,'map shows 10 tiles');
ok((await p.$$('.mpg .mq.a')).length===2,'2 answered tiles');ok(!!await p.$('.mpg [data-qj="0"] i'),'saved tile has a star');
ok((await p.getAttribute('.mpg .mq.c','data-qj'))==='2','current question ringed');
ok(/8/.test(await txt('#mpH + p')),'teacher line counts 8 still open');
await p.click('[data-qj="0"]');await p.waitForTimeout(200);
ok((await p.textContent('.qs')).trim()===q1,'tap a tile jumps to that question');
// exit sheet: continue
await p.click('#quit');await p.waitForSelector('#exH');
ok(/2\/10/.test(await txt('.panel')),'exit sheet shows progress 2/10');
ok(!!await p.$('#exLeave')&&!!await p.$('#exSub'),'exit sheet offers submit and leave');
await p.click('.panel [data-close]');await p.waitForTimeout(200);ok(!!await p.$('.qs')&&!(await p.$('#exH')),'Continue returns to the quiz');
// leave without saving
const h0=(await S()).hist.length;
await p.click('#quit');await p.waitForSelector('#exLeave');await p.click('#exLeave');await p.waitForTimeout(300);
ok((await S()).hist.length===h0&&!await p.$('.qs'),'Leave without saving records nothing');
// new exam, submit now
await p.click('#ex');await p.waitForSelector('.qs');
const qq=await p.evaluate(()=>0);
for(let i=0;i<3;i++){await p.click('.opt[data-o="0"]');await p.click('#nx')}
await p.click('#quit');await p.waitForSelector('#exSub');await p.click('#exSub');await p.waitForSelector('.rsg');
ok((await S()).hist.length===h0+1,'Submit now records the attempt');
const n=+(await txt('.rs.ok b'))+ +(await txt('.rs.bad b'))+ +(await txt('.rs.sk b'));
ok(n===10&&(await txt('.rs.sk b'))==='7','result boxes: right+wrong+skipped = 10, skipped 7');
ok(/^\d\d:\d\d$/.test(await txt('.rs.tm b')),'time box: '+await txt('.rs.tm b'));
// review filters
const cnt=async k=>+(await txt(`[data-rvf="${k}"]`)).split('·').pop();
ok(await cnt('all')===10,'review: All = 10');
await p.click('[data-rvf="sk"]');ok((await p.$$('.rv')).length===7&&(await p.$$('.rv.sk')).length===7,'review: skipped filter shows 7');
await p.click('[data-rvf="all"]');ok((await p.$$('.rv')).length===10,'review: all shows 10');
ok((await p.$$('.rv .rvo.ok')).length===10,'every reviewed question shows its right answer');
await p.click('.rv [data-bm]');await p.waitForTimeout(150);await p.click('[data-rvf="bm"]');
ok((await p.$$('.rv')).length===await cnt('bm')&&await cnt('bm')>=1,'saved filter works; can star from review');
// saved list practice
await p.click('#again');await p.waitForTimeout(300);
const nb=Object.keys((await S()).bm).length;
ok(!(await p.$eval('#bm',e=>e.disabled))&&(await txt('#bm')).includes(String(nb)),'Saved tile shows count '+nb);
await p.click('#bm');await p.waitForSelector('.qs');
const lab=await txt('.chip');ok(lab.endsWith('/'+nb),'Saved practice has exactly the saved questions: '+lab);
// practice: no map
ok(!await p.$('#mapGo'),'no map in practice mode');
// nothing answered -> quit leaves straight away
await p.click('#quit');await p.waitForTimeout(200);ok(!await p.$('#exH')&&!await p.$('.qs'),'quit with nothing answered leaves without asking');
// English
await p.evaluate(()=>{const s=JSON.parse(localStorage['padippu.v1']);s.settings.lang='en';localStorage['padippu.v1']=JSON.stringify(s)});
await p.close();p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(U+'/#test');await p.waitForTimeout(1000);await clean();
ok((await txt('#bm')).includes('Saved questions'),'English Saved tile');
const sw=await p.evaluate(()=>document.documentElement.scrollWidth);ok(sw<=390,'no sideways scroll '+sw);
ok(errs.length===0,'no page errors '+JSON.stringify(errs));
await b.close();console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
