// Build your test: mix lessons (any class/iyal), TNPSC syllabus topics and past papers, then start practice or exam at once.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const MT={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.css':'text/css','.woff2':'font/woff2','.png':'image/png'};const U='https://padippu.test';
(async()=>{const b=await chromium.launch();let fails=0;const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};
const ctx=await b.newContext({viewport:{width:390,height:844},ignoreHTTPSErrors:true,serviceWorkers:'block'});
await ctx.route(U+'/**',r=>{let f=new URL(r.request().url()).pathname;if(f.endsWith('/'))f+='index.html';const fp=path.join(process.env.APP_DIR||process.cwd(),f);if(!fs.existsSync(fp))return r.fulfill({status:404,body:''});r.fulfill({status:200,contentType:MT[path.extname(fp)]||'application/octet-stream',body:fs.readFileSync(fp)})});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{if(localStorage['padippu.v1'])return;localStorage['padippu.v1']=JSON.stringify({settings:{name:'T',lang:'ta',ob:true,sm:'mute',wS:'05:00',wE:'05:20',wEvery:60},sched:[],obAt:'2026-01-01T00:00'})});
const clean=()=>p.evaluate(()=>{const s=document.getElementById('sheet');if(s){s.classList.remove('on');s.innerHTML=''}});
const bar=()=>p.textContent('.gtbar');
await p.goto(U+'/#test');await p.waitForTimeout(1200);await clean();
await p.click('#gtGo');await p.waitForSelector('[data-gttab]');
ok(!(await p.$('.gtbar.on')),'start bar hidden until something is picked');
// lessons: 6th std, two iyals
await p.click('[data-gtstd="6"]');await p.waitForSelector('[data-gts^="c:6."]');
const ch=await p.$$eval('[data-gts^="c:6."]',e=>e.map(x=>x.dataset.gts));ok(ch.length>=6,'6th std iyals listed ('+ch.length+')');
await p.click(`[data-gts="${ch[0]}"]`);await p.click(`[data-gts="${ch[1]}"]`);await p.waitForTimeout(200);
ok(/2 /.test(await bar()),'two lessons picked: '+(await bar()).trim().slice(0,40));
// another class too
await p.click('[data-gtstd="7"]');await p.waitForSelector('[data-gts^="c:7."]');await p.click('[data-gts^="c:7."]');await p.waitForTimeout(200);
ok((await p.textContent('[data-gtstd="6"]')).includes('✓'),'class chip shows it has picks');
// topics + paper
await p.click('[data-gttab="t"]');await p.waitForSelector('[data-gts="u1.piri"]');await p.click('[data-gts="u1.piri"]');
await p.click('[data-gttab="p"]');await p.waitForSelector('[data-gts^="p:"]');await p.click('[data-gts^="p:"]');await p.waitForTimeout(300);
const t=await bar();const n=+(t.match(/(\d+) வினா/)||[])[1];ok(/5 /.test(t)&&n>100,'5 picked, mixed question count '+n);
const sv=await p.evaluate(()=>JSON.parse(localStorage['padippu.v1']).gtSel);ok(sv.length===5,'picks saved ('+sv.join(',')+')');
// practice mixes sources
await p.click('#gtPr');await p.waitForSelector('.qs');ok(true,'practice starts at once');
await p.click('#quit');await p.waitForTimeout(400);const lv=await p.$('#exLeave, [data-exit]');if(lv)await lv.click();await p.waitForTimeout(400);
await p.goto(U+'/#test');await p.waitForTimeout(800);await clean();await p.click('#gtGo');await p.waitForSelector('.gtbar.on');
ok(/5 /.test(await bar()),'picks still there after leaving');
await p.click('[data-gtq="clr"]');await p.waitForTimeout(200);ok(!(await p.$('.gtbar.on')),'clear removes all picks');
await p.click('[data-gttab="t"]');await p.click('[data-gtq="top"]');await p.waitForTimeout(200);ok(/6 /.test(await bar()),'"most asked" picks 6 topics in one tap');
const w=await p.evaluate(()=>document.documentElement.scrollWidth);ok(w<=390,'no sideways scroll ('+w+')');
await p.click('#gtEx');await p.waitForSelector('.qs');ok(!!(await p.$('#clock')),'exam starts with a timer');
ok(errs.length===0,'no page errors '+JSON.stringify(errs));
await b.close();console.log(fails?`FAILED ${fails}`:'ALL OK');process.exit(fails?1:0)})();
