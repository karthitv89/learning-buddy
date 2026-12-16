// Second topic labels (st2) + the Unit VI translation topic: a question with two topics counts under both in
// "Build your test" and is picked by either topic; a school question labelled with a topic joins that topic's test.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const MT={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.css':'text/css','.woff2':'font/woff2','.png':'image/png'};const U='https://padippu.test';const DIR=process.env.APP_DIR||process.cwd();
const TN=JSON.parse(fs.readFileSync(path.join(DIR,'questions/tnpsc.json'),'utf8'));
// fixture: 3 kural questions also get the second topic u6.mozhi; 2 more get u6.mozhi as main; one Std 6 question gets u6.mozhi
const clr=q=>{if(q.st==='u6.mozhi')q.st='u4.kalai';if(q.st2==='u6.mozhi')delete q.st2};TN.q.forEach(clr);   // real labels exist now: start from none
const kq=TN.q.filter(q=>q.st==='u7.kural'&&!q.st2).slice(0,3),oq=TN.q.filter(q=>q.st==='u4.kalai').slice(0,2);kq.forEach(q=>q.st2='u6.mozhi');oq.forEach(q=>q.st='u6.mozhi');
const S6=JSON.parse(fs.readFileSync(path.join(DIR,'questions/6.json'),'utf8'));S6.q.forEach(clr);const sq=S6.q.find(q=>!q.h);sq.st='u6.mozhi';
(async()=>{const b=await chromium.launch();let fails=0;const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};
const ctx=await b.newContext({viewport:{width:390,height:844},ignoreHTTPSErrors:true,serviceWorkers:'block'});
await ctx.route(U+'/**',r=>{let f=new URL(r.request().url()).pathname;if(f.endsWith('/'))f+='index.html';
 if(f.endsWith('/questions/tnpsc.json'))return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(TN)});
 if(f.endsWith('/questions/6.json'))return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(S6)});
 const fp=path.join(DIR,f);if(!fs.existsSync(fp))return r.fulfill({status:404,body:''});r.fulfill({status:200,contentType:MT[path.extname(fp)]||'application/octet-stream',body:fs.readFileSync(fp)})});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{if(localStorage['padippu.v1'])return;localStorage['padippu.v1']=JSON.stringify({settings:{name:'T',lang:'ta',ob:true,sm:'mute',wS:'05:00',wE:'05:20',wEvery:60},sched:[],obAt:'2026-01-01T00:00',filt:{std:[6]}})});
await p.goto(U+'/#test');await p.waitForTimeout(1500);await p.evaluate(()=>{const s=document.getElementById('sheet');if(s){s.classList.remove('on');s.innerHTML=''}});
await p.click('#gtGo');await p.waitForSelector('[data-gttab]');await p.click('[data-gttab="t"]');await p.waitForSelector('[data-gts="u6.mozhi"]');
const t6=(await p.textContent('[data-gts="u6.mozhi"]')).replace(/\s+/g,' ');ok(/மொழிபெயர்ப்பு/.test(t6)&&/\b5\b/.test(t6),'translation topic listed with 5 past questions (2 main + 3 second): '+t6.trim());
const nK=TN.q.filter(q=>q.st==='u7.kural'||q.st2==='u7.kural').length;const tk=(await p.textContent('[data-gts="u7.kural"]')).replace(/\s+/g,' ');ok(tk.includes(String(nK)),'Thirukkural still counts its '+nK+' (second label does not take them away)');
await p.click('[data-gts="u6.mozhi"]');await p.waitForTimeout(200);const bar=(await p.textContent('.gtbar')).replace(/\s+/g,' ');
ok(/\b6\b/.test(bar),'picking translation gives 6 questions (5 past + 1 school): '+bar.trim().slice(0,60));
ok(!errs.length,'no page errors '+JSON.stringify(errs));
await b.close();console.log(fails?`FAILED ${fails}`:'ALL OK');process.exit(fails?1:0)})();
