// v2.15.4 accessibility basics (Lighthouse/axe findings): landmark, heading order, names for buttons/dialogs/inputs, deferred script.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const MT={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.css':'text/css','.woff2':'font/woff2','.png':'image/png'};const U='https://padippu.test';
const AUDIT=()=>{const out=[];const vis=e=>!!(e.offsetWidth||e.offsetHeight||e.getClientRects().length);
 const nm=e=>(e.getAttribute('aria-label')||'').trim()||(e.getAttribute('aria-labelledby')&&(document.getElementById(e.getAttribute('aria-labelledby'))||{}).textContent||'').trim()||(e.textContent||'').trim()||(e.getAttribute('title')||'').trim();
 document.querySelectorAll('button').forEach(b=>{if(vis(b)&&!nm(b))out.push('button without name: '+b.outerHTML.slice(0,80))});
 document.querySelectorAll('[role=dialog],[role=alertdialog]').forEach(d=>{if(!nm(d)||(!d.getAttribute('aria-label')&&!d.getAttribute('aria-labelledby')))out.push('dialog without name: '+d.outerHTML.slice(0,80))});
 document.querySelectorAll('input:not([type=hidden]),select,textarea').forEach(i=>{if(!vis(i))return;const lab=i.id&&document.querySelector('label[for="'+i.id+'"]');if(!lab&&!i.closest('label')&&!i.getAttribute('aria-label')&&!i.getAttribute('aria-labelledby'))out.push('input without label: '+i.outerHTML.slice(0,80))});
 let last=0;document.querySelectorAll('main h1,main h2,main h3,main h4').forEach(h=>{if(!vis(h))return;const n=+h.tagName[1];if(last&&n>last+1)out.push('heading jumps h'+last+'→h'+n+': '+h.textContent.slice(0,40));last=n});
 return out};
(async()=>{const b=await chromium.launch();let fails=0;const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};
for(const lang of ['ta','en']){
const ctx=await b.newContext({viewport:{width:390,height:844},ignoreHTTPSErrors:true,serviceWorkers:'block'});
await ctx.route(U+'/**',r=>{let f=new URL(r.request().url()).pathname;if(f.endsWith('/'))f+='index.html';const fp=path.join(process.env.APP_DIR||process.cwd(),f);if(!fs.existsSync(fp))return r.fulfill({status:404,body:''});r.fulfill({status:200,contentType:MT[path.extname(fp)]||'application/octet-stream',body:fs.readFileSync(fp)})});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(U+'/');await p.waitForTimeout(800);
ok(await p.$eval('script[src="app.js"]',s=>s.defer),'app.js is deferred');
ok(!!(await p.$('main#app')),'#app is a <main> landmark');
await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForSelector('#ob .ob');
let a=await p.evaluate(AUDIT);ok(a.length===0,'onboarding: no issues '+JSON.stringify(a));
await p.evaluate(l=>{localStorage['padippu.v1']=JSON.stringify({settings:{name:'T',lang:l,ob:true,sm:'mute'},obAt:'2026-01-01T00:00'})},lang);
for(const h of ['today','test','plan','settings']){await p.goto(U+'/#'+h);await p.waitForTimeout(900);
 a=await p.evaluate(AUDIT);ok(a.length===0,`${lang} ${h}: no issues `+(a.length?JSON.stringify(a.slice(0,3)):''))}
ok(errs.length===0,'no page errors '+JSON.stringify(errs));await ctx.close()}
await b.close();console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
