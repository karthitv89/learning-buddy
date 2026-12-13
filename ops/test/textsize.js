// Text size (users: question text too small). Settings has 3 sizes; quiz has a quick "அ+" button; choice is saved.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const MT={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.css':'text/css','.woff2':'font/woff2','.png':'image/png'};const U='https://padippu.test';
(async()=>{const b=await chromium.launch();let fails=0;const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};
const ctx=await b.newContext({viewport:{width:390,height:844},ignoreHTTPSErrors:true,serviceWorkers:'block'});
await ctx.route(U+'/**',r=>{let f=new URL(r.request().url()).pathname;if(f.endsWith('/'))f+='index.html';const fp=path.join(process.env.APP_DIR||process.cwd(),f);if(!fs.existsSync(fp))return r.fulfill({status:404,body:''});r.fulfill({status:200,contentType:MT[path.extname(fp)]||'application/octet-stream',body:fs.readFileSync(fp)})});
let p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{if(localStorage['padippu.v1'])return;localStorage['padippu.v1']=JSON.stringify({settings:{name:'T',lang:'ta',ob:true,sm:'mute',wS:'05:00',wE:'05:20',wEvery:60},sched:[],obAt:'2026-01-01T00:00',filt:{std:[6]}})});
const clean=()=>p.evaluate(()=>{const s=document.getElementById('sheet');if(s){s.classList.remove('on');s.innerHTML=''}});
const fsz=sel=>p.$eval(sel,e=>parseFloat(getComputedStyle(e).fontSize));
await p.goto(U+'/#settings');await p.waitForTimeout(1200);await clean();
ok(await p.getAttribute('[data-ts="s"]','aria-pressed')==='true','default is Normal');
const d0=await fsz('.tsd');
await p.click('[data-ts="l"]');await p.waitForTimeout(200);const d2=await fsz('.tsd');
ok(Math.abs(d2/d0-1.3)<0.02,`Extra large preview is 1.3× (${d0}→${d2})`);
await p.click('[data-ts="xs"]');await p.waitForTimeout(200);{const d3=await fsz('.tsd');ok(Math.abs(d3/d0-0.8)<0.02,`Smallest preview is 0.8× (${d0}→${d3})`)}
{const w=await p.evaluate(()=>document.documentElement.scrollWidth);ok(w<=390,'five size buttons fit (width '+w+')')}
await p.click('[data-ts="s"]');
// quiz: sizes before / after quick button
await p.goto(U+'/#test');await p.waitForTimeout(1000);await clean();await p.click('#pr');await p.waitForSelector('.qs');
const q0=await fsz('.qs'),o0=await fsz('.opt');
await p.click('#tsGo');await p.waitForTimeout(200);
const q1=await fsz('.qs'),o1=await fsz('.opt');ok(Math.abs(q1/q0-1.15)<0.02&&Math.abs(o1/o0-1.15)<0.02,`quick button → Large (q ${q0}→${q1}, opt ${o0}→${o1})`);
ok((await p.textContent('#tsGo')).includes('+'),'button shows the current size');
const qtxt=await p.textContent('.qs');ok(qtxt.length>0,'still on the same question');
await p.click('#tsGo');await p.click('#tsGo');await p.click('#tsGo');await p.waitForTimeout(200);{const qs=await fsz('.qs');ok(Math.abs(qs/q0-0.9)<0.02,`cycles on to Small (q ${q0}→${qs})`)}
ok((await p.textContent('#tsGo')).includes('−'),'button shows a smaller size');
await p.click('#tsGo');await p.waitForTimeout(200);ok(Math.abs(await fsz('.qs')-q0)<0.5,'next tap cycles back to Normal');
await p.click('#tsGo');await p.click('#tsGo');
const opt=await p.$('.opt');await opt.click();await p.waitForSelector('.fb');ok(await fsz('.fb p')>=16*1.29,'answer explanation follows the size');
const w=await p.evaluate(()=>document.documentElement.scrollWidth);ok(w<=390,'no sideways scroll at Extra large (width '+w+')');
const st=await p.evaluate(()=>JSON.parse(localStorage['padippu.v1']).settings.ts);ok(st==='l','choice saved ('+st+')');
await p.reload();await p.waitForTimeout(1000);ok((await p.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--ts').trim()))==='1.3','size kept after reopening');
ok(errs.length===0,'no page errors '+JSON.stringify(errs));
await b.close();console.log(fails?`FAILED ${fails}`:'ALL OK');process.exit(fails?1:0)})();
