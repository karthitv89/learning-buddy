// "Update now" in the middle of work: the unfinished exam (answers, question, time left), a game round and a running
// study timer must come back after the reload. The update bar's button is simulated (same id, same click handler).
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const MT={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.css':'text/css','.woff2':'font/woff2','.png':'image/png'};const U='https://padippu.test';
const DIR=process.env.APP_DIR||process.cwd();
const TNQ=JSON.parse(fs.readFileSync(path.join(DIR,'questions/tnpsc.json'),'utf8')).q;const byQ={};for(const q of TNQ)byQ[q.q.trim()]=q;
(async()=>{let fails=0;const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};
const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:390,height:844},ignoreHTTPSErrors:true,serviceWorkers:'block'});
await ctx.route(U+'/**',r=>{let f=new URL(r.request().url()).pathname;if(f.endsWith('/'))f+='index.html';const fp=path.join(DIR,f);if(!fs.existsSync(fp))return r.fulfill({status:404,body:''});r.fulfill({status:200,contentType:MT[path.extname(fp)]||'application/octet-stream',body:fs.readFileSync(fp)})});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{if(localStorage['padippu.v1'])return;localStorage['padippu.v1']=JSON.stringify({settings:{name:'T',lang:'ta',ob:true,sm:'mute',wS:'05:00',wE:'05:20',wEvery:60},sched:[],obAt:'2026-01-01T00:00',filt:{std:[6],n:10},game:{pts:0,lv:{},d:{},goal:60,snd:0}})});
const clean=()=>p.evaluate(()=>{const s=document.getElementById('sheet');if(s&&!s.querySelector('.focus')){s.classList.remove('on');s.innerHTML=''}});
const txt=s=>p.textContent(s).then(t=>t.replace(/\s+/g,' ').trim());
const update=async()=>{await p.evaluate(()=>{const x=document.createElement('button');x.id='updNow';document.body.append(x);x.click()});await p.waitForTimeout(1800);await clean()};
// ---- exam: answer 2 of 10, go to question 4, update
await p.goto(U+'/#test');await p.waitForTimeout(1200);await clean();
await p.click('#ex');await p.waitForSelector('.qs');
await p.click('.opt[data-o="0"]');await p.click('#nx');await p.click('.opt[data-o="2"]');await p.click('#nx');await p.click('#nx');
const q4=(await p.textContent('.qs')).trim(),clk0=await txt('#clock');await p.waitForTimeout(2000);
await update();
ok((await p.evaluate(()=>location.hash))==='#test'&&!!(await p.$('.qs')),'after update: still in the exam');
ok((await p.textContent('.qs')).trim()===q4,'same question (4) on screen');
ok(/2\/10/.test(await txt('#mapGo')),'2 answers kept: '+await txt('#mapGo'));
const clk1=await txt('#clock'),sec=s=>{const m=/(\d+):(\d+)/.exec(s);return m?+m[1]*60+ +m[2]:-1};
ok(sec(clk1)>0&&sec(clk1)<=sec(clk0)&&sec(clk0)-sec(clk1)<30,'exam time left carried over ('+clk0+' → '+clk1+')');
ok(await p.evaluate(()=>!localStorage['padippu.snap']),'snapshot used once and removed');
await p.click('#mapGo');await p.waitForSelector('.mpg');ok((await p.$$('.mpg .mq.a')).length===2,'question map shows the 2 answered');
await p.click('[data-qj="0"]');await p.waitForTimeout(200);
await p.click('#quit');await p.waitForSelector('#exSub');await p.click('#exSub');await p.waitForTimeout(600);
const h=await p.evaluate(()=>JSON.parse(localStorage['padippu.v1']).hist||[]);ok(h.length===1&&h[0].n===10,'exam submits normally after the update ('+JSON.stringify(h[0]&&{n:h[0].n,s:h[0].s})+')');
// ---- game round: 2 answered, update, finish
await p.goto(U+'/#play');await p.waitForTimeout(1000);await clean();await p.click('.kd.nx');await p.waitForSelector('.qs');
async function answer(){const t=(await p.textContent('.qs')).trim(),q=byQ[t];const opts=await p.$$eval('[data-o]',e=>e.map(x=>x.querySelectorAll('span')[1].textContent));
 await p.click(`[data-o="${opts.indexOf(q.o[q.a])}"]`);await p.waitForSelector('.fb');await p.click((await p.$('.fb #fin'))?'.fb #fin':'.fb #nx');await p.waitForTimeout(100)}
await answer();await answer();const g3=(await p.textContent('.qs')).trim();
await update();
ok((await p.evaluate(()=>location.hash))==='#play'&&(await p.textContent('.qs')).trim()===g3,'game round resumes at question 3');
await answer();await answer();await answer();await p.waitForSelector('.gmres');
ok((await p.evaluate(()=>JSON.parse(localStorage['padippu.v1']).game.pts))===55,'full round counted after the update (55 pulli)');
// ---- study timer
await p.click('#gmBack');await p.goto(U+'/#today');await p.waitForTimeout(800);await clean();
await p.evaluate(()=>{const x=document.createElement('button');x.id='sit';document.body.append(x);x.click()});await p.waitForSelector('#tArc');
await update();ok(!!(await p.$('.focus #tArc')),'study timer still running after the update');
ok(!errs.length,'no page errors '+JSON.stringify(errs));
await b.close();console.log(fails?`FAILED ${fails}`:'ALL OK');process.exit(fails?1:0)})();
