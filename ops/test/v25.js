// v2.5 features: search, skip question kinds (Settings → Advanced), weekly summary, version line.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const MT={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.css':'text/css','.woff2':'font/woff2','.png':'image/png'};const U='https://padippu.test';
const SHOT='/tmp/padippu-shots';fs.mkdirSync(SHOT,{recursive:true});
(async()=>{const b=await chromium.launch();
for(const scheme of ['light','dark']){
const ctx=await b.newContext({viewport:{width:390,height:844},ignoreHTTPSErrors:true,serviceWorkers:'block',colorScheme:scheme});
await ctx.route(U+'/**',r=>{let f=new URL(r.request().url()).pathname;if(f.endsWith('/'))f+='index.html';const fp=path.join(process.env.APP_DIR||process.cwd(),f);if(!fs.existsSync(fp))return r.fulfill({status:404,body:''});r.fulfill({status:200,contentType:MT[path.extname(fp)]||'application/octet-stream',body:fs.readFileSync(fp)})});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.clock.setFixedTime(new Date('2026-12-13T19:00:00'));   // a Sunday evening
await p.addInitScript(()=>{if(localStorage['padippu.v1'])return;localStorage['padippu.v1']=JSON.stringify({settings:{name:'T',lang:'ta',ob:true,sm:'mute',wS:'05:00',wE:'05:20',wEvery:60},sched:[],obAt:'2026-01-01T00:00',
 hist:[{d:'2026-12-08',mode:'pr',s:16,n:20},{d:'2026-12-12',mode:'ex',s:30,n:50},{d:'2026-11-20',mode:'pr',s:1,n:99}],
 days:{'2026-12-08':{min:40,water:3,tests:1,done:[],snooze:0,al:[],mi:{'10|1|4':[9,10],'7|1|2':[2,10]}},'2026-12-12':{min:25,water:2,tests:1,done:[],snooze:0,al:[],mi:{'10|1|4':[5,6]}}}})});
const clr=()=>p.evaluate(()=>{const s=document.getElementById('sheet');if(s){s.classList.remove('on');s.innerHTML=''}});
const count=async()=>+(await p.textContent('#qn'));
await p.goto(U+'/#test');await p.waitForTimeout(1500);
await clr();await (async()=>{if(!(await p.$('[data-fstd]')))await p.click('#fltGo')})();await p.click('[data-fstd="all"]');await p.waitForTimeout(2500);const all=await count();
await clr();await (async()=>{if(!(await p.$('#qq')))await p.click('#srchGo')})();await p.fill('#qq','கம்பர');await p.waitForTimeout(1500);const sN=await count(),prev=await p.$$eval('.sq',a=>a.length);
const focused=await p.evaluate(()=>document.activeElement&&document.activeElement.id);
console.log(scheme,'| all',all,'| search கம்பர:',sN,'preview',prev,'focus kept',focused==='qq');
await p.screenshot({path:`${SHOT}/v25-search-${scheme}.png`});
await clr();await (async()=>{if(!(await p.$('#qq')))await p.click('#srchGo')})();await p.fill('#qq','zzzqqq');await p.waitForTimeout(1200);console.log(' no-match count',await count(),'msg',!!(await p.$('.srch')));
await clr();await (async()=>{if(!(await p.$('#qq')))await p.click('#srchGo')})();await p.fill('#qq','');await p.waitForTimeout(1200);console.log(' cleared count back',await count()===all);
await clr();await (async()=>{if(!(await p.$('[data-fstd]')))await p.click('#fltGo')})();await p.click('[data-fs="kural"]');await p.waitForTimeout(300);const k0=await count();
await p.goto(U+'/#settings');await p.waitForTimeout(500);
console.log(' version line:',await p.textContent('#verL'));
await clr();await p.click('.adv summary');await clr();await p.check('[data-skip="kAdh"]');await p.waitForTimeout(200);
await p.screenshot({path:`${SHOT}/v25-advanced-${scheme}.png`,fullPage:true});
await p.goto(U+'/#test');await p.waitForTimeout(1500);const k1=await count();
console.log(' kural before',k0,'after skipping adhikaram',k1,'| note:',(await p.textContent('.fsum .grow')).replace(/\s+/g,' ').slice(-40));
await clr();await p.click('#pr');await p.waitForTimeout(300);let adh=0;for(let i=0;i<40;i++){const t=await p.textContent('.qs');if(/அதிகார/.test(t))adh++;const o=await p.$('.opt');if(!o)break;await clr();await o.click();await p.waitForTimeout(40);const nx=await p.$('#nx');if(!nx)break;await clr();await nx.click();await p.waitForTimeout(40)}
console.log(' adhikaram questions seen in 40-question practice:',adh);
await clr();await p.click('#quit').then(async()=>{await p.waitForTimeout(150);const x=await p.$('#exSub');if(x)await x.click()}).catch(()=>{});await p.waitForTimeout(200);
const keep=await p.evaluate(()=>JSON.parse(localStorage['padippu.v1']).settings.skip);console.log(' saved skip:',keep);
await p.goto(U+'/#today');await p.waitForTimeout(800);
const wk=await p.$('.wk');console.log(' weekly card:',wk?(await wk.innerText()).replace(/\s+/g,' ').slice(0,200):'MISSING');
if(wk)await wk.screenshot({path:`${SHOT}/v25-weekly-${scheme}.png`});
await clr();await p.click('#wkX');await p.waitForTimeout(200);console.log(' weekly dismissed:',!(await p.$('.wk')));
console.log(' errors',errs);await ctx.close()}
await b.close()})();
