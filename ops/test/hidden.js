// Questions marked h:1 (types TNPSC never asks) stay in the bank file but never appear in practice, tests or search.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const MT={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.css':'text/css','.woff2':'font/woff2','.png':'image/png'};const U='https://padippu.test';
const APP=process.env.APP_DIR||process.cwd();
const bank=JSON.parse(fs.readFileSync(path.join(APP,'questions/6.json'),'utf8'));
const keep=new Set(bank.q.slice(0,4).map(q=>q.id));bank.q.forEach(q=>{if(!keep.has(q.id))q.h=1});
const shown=new Set(bank.q.filter(q=>keep.has(q.id)).map(q=>q.q.trim()));
(async()=>{const b=await chromium.launch();let fails=0;const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};
const ctx=await b.newContext({viewport:{width:390,height:844},ignoreHTTPSErrors:true,serviceWorkers:'block'});
await ctx.route(U+'/**',r=>{let f=new URL(r.request().url()).pathname;if(f.endsWith('/'))f+='index.html';
 if(f==='/questions/6.json')return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(bank)});
 const fp=path.join(APP,f);if(!fs.existsSync(fp))return r.fulfill({status:404,body:''});r.fulfill({status:200,contentType:MT[path.extname(fp)]||'application/octet-stream',body:fs.readFileSync(fp)})});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{if(localStorage['padippu.v1'])return;localStorage['padippu.v1']=JSON.stringify({settings:{name:'T',lang:'ta',ob:true,sm:'mute',wS:'05:00',wE:'05:20',wEvery:60},sched:[],obAt:'2026-01-01T00:00',filt:{std:[6]}})});
const clean=()=>p.evaluate(()=>{const s=document.getElementById('sheet');if(s){s.classList.remove('on');s.innerHTML=''}});
await p.goto(U+'/#test');await p.waitForTimeout(1200);await clean();await p.click('#pr');await p.waitForSelector('.qs');
const seen=[];for(let i=0;i<8;i++){const t=(await p.textContent('.qs')).trim();seen.push(t);
 await p.click('.opt');await p.waitForSelector('.fb');const fin=await p.$('#fin');if(fin)break;await p.click('#nx');await p.waitForTimeout(150)}
ok(seen.length===4,`practice has only the 4 visible questions (${seen.length})`);
ok(seen.every(t=>shown.has(t)),'every question shown is a visible one');
ok(errs.length===0,'no page errors '+JSON.stringify(errs));
await b.close();console.log(fails?`FAILED ${fails}`:'ALL OK');process.exit(fails?1:0)})();
