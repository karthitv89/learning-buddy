// TNPSC previous-year General Tamil: data integrity + By exam / By topic flows, best score, wrong-only reuse.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const MT={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.css':'text/css','.woff2':'font/woff2','.png':'image/png'};const U='https://padippu.test';
const DIR=process.env.APP_DIR||process.cwd(),TN=JSON.parse(fs.readFileSync(path.join(DIR,'questions/tnpsc.json'),'utf8'));
(async()=>{let fails=0;const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};
// ---- data
const ids=new Set(TN.q.map(q=>q.id));ok(ids.size===TN.q.length,`ids unique (${TN.q.length} questions)`);
ok(TN.q.every(q=>q.o.length===4&&new Set(q.o).size===4&&q.a>=0&&q.a<4&&q.q.trim()),'every question: 4 different options, answer index 0–3');
ok(TN.papers.every(p=>p.n===TN.q.filter(q=>q.p===p.id).length&&p.min>=60&&p.min<=90),'paper counts and minutes match');
ok(TN.papers.every(p=>p.key==='final'||p.key==='tentative'),'every paper says final or tentative key');ok(TN.papers.filter(p=>p.key==='tentative').map(p=>p.id).sort().join()==='g2-2025,g2-2026','only Group 2 2025 and 2026 are tentative');
ok(TN.q.every(q=>q.tp.length&&q.tp.every(t=>TN.topics.some(x=>x.id===t))),'every question has known topics');
ok(TN.topics.find(t=>t.id==='bharathi').n>=5&&TN.topics.find(t=>t.id==='bdasan').n>=5,'Bharathiyar and Bharathidasan topics have questions');
// ---- UI
const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:390,height:844},ignoreHTTPSErrors:true,serviceWorkers:'block'});
await ctx.route(U+'/**',r=>{let f=new URL(r.request().url()).pathname;if(f.endsWith('/'))f+='index.html';const fp=path.join(DIR,f);if(!fs.existsSync(fp))return r.fulfill({status:404,body:''});r.fulfill({status:200,contentType:MT[path.extname(fp)]||'application/octet-stream',body:fs.readFileSync(fp)})});
let p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{if(localStorage['padippu.v1'])return;localStorage['padippu.v1']=JSON.stringify({settings:{name:'T',lang:'ta',ob:true,sm:'mute',wS:'05:00',wE:'05:20',wEvery:60},sched:[],obAt:'2026-01-01T00:00',filt:{std:[6]}})});
const clean=()=>p.evaluate(()=>{const s=document.getElementById('sheet');if(s){s.classList.remove('on');s.innerHTML=''}});
const S=()=>p.evaluate(()=>JSON.parse(localStorage['padippu.v1']));
await p.goto(U+'/#test');await p.waitForTimeout(1200);await clean();
ok(!!await p.$('#tnGo'),'Test screen has the TNPSC tile');
await p.click('#tnGo');await p.waitForSelector('[data-tnp]');
ok((await p.$$('[data-tnp]')).length===TN.papers.length,`By exam lists ${TN.papers.length} papers`);{const f=await p.$$eval('[data-tnp]',a=>a.map(x=>[x.dataset.tnp,!!x.querySelector('.src.b')]));ok(f[0][0]==='g2-2026','newest paper (Group 2 2026) listed first');ok(f.every(([id,b])=>b===TN.papers.find(q=>q.id===id).key!=='final'),'tentative badge only on tentative papers')}
ok(await p.getAttribute('[data-tnv="ex"]','aria-pressed')==='true','By exam tab selected first');
// ---- exam: real order, timed, source label
await p.click('[data-tnp="g2-2022"]');await p.waitForSelector('.qs');
const P1=TN.q.filter(q=>q.p==='g2-2022').sort((a,b)=>a.n-b.n);
ok((await p.textContent('.qs')).trim()===P1[0].q,'exam starts at Q1 of the paper');
const lab=await p.textContent('.label');ok(/குரூப் 2 \/ 2A · 2022 · Q1/.test(lab)&&lab.includes('இறுதி விடை'),'source label: '+lab.trim());
const op=await p.$$eval('.opt span:nth-child(2)',e=>e.map(x=>x.textContent));ok(JSON.stringify(op)===JSON.stringify(P1[0].o),'options keep the paper’s A–D order');
const clk=await p.textContent('#clock');ok(/(89|90):/.test(clk),'timed like the real exam: '+clk.trim());
await p.click(`.opt[data-o="${P1[0].a}"]`);await p.click('#quit').then(async()=>{await p.waitForTimeout(150);const x=await p.$('#exSub');if(x)await x.click()});await p.waitForSelector('#again');
let st=await S();ok(st.tnb&&st.tnb['g2-2022']&&st.tnb['g2-2022'].s===1&&st.tnb['g2-2022'].n===100,'best score saved 1/100');
ok(!Object.keys(st.mst||{}).some(k=>k.startsWith('undefined')),'textbook mastery not touched');
ok(Object.keys(st.wrong).filter(k=>k.startsWith('tn-g2-2022-')).length===99,'unanswered exam questions go to wrong list');
await p.click('#again');await p.waitForSelector('[data-tnp]');
ok((await p.textContent('[data-tnp="g2-2022"]')).includes('1/100'),'paper row shows best score');
// ---- topic practice
await p.click('[data-tnv="tp"]');await p.waitForSelector('[data-tnt]');
const tb=await p.textContent('[data-tnt="bharathi"]');ok(tb.includes('பாரதியார்'),'By topic has Bharathiyar: '+tb.replace(/\s+/g,' ').trim());
await p.click('[data-tnt="bharathi"]');await p.waitForSelector('.qs');
const qt=(await p.textContent('.qs')).trim(),Q=TN.q.find(q=>q.q===qt);ok(Q&&Q.tp.includes('bharathi'),'topic quiz shows a Bharathiyar question');
await p.click(`.opt[data-o="${Q.a}"]`);ok(!!await p.$('.fb.ok'),'answer feedback shown right away');
await p.click('#quit').then(async()=>{await p.waitForTimeout(150);const x=await p.$('#exSub');if(x)await x.click()});await p.waitForSelector('#again');await p.click('#again');await p.waitForSelector('[data-tnt]');
await p.click('#tnBack');await p.waitForSelector('#tnGo');ok(true,'Back returns to the Test screen');
// ---- multi-line questions keep their lines
const ml=TN.q.find(q=>q.p==='g4-2025'&&q.q.includes('\n'));ok(!!ml,'paper has multi-line questions');
// ---- wrong-only picks up TNPSC questions
await clean();await p.click('#wr');await p.waitForSelector('.qs');
ok(/ · Q\d+/.test(await p.textContent('.label')),'wrong-only quiz includes TNPSC questions');
const cls=await p.getAttribute('.qs','class');ok(cls.includes('pl'),'TNPSC question text keeps line breaks');
await p.click('#quit').then(async()=>{await p.waitForTimeout(150);const x=await p.$('#exSub');if(x)await x.click()});await p.waitForTimeout(300);
// ---- English
await p.close();const p2=await ctx.newPage();p2.on('pageerror',e=>errs.push(e.message));await p2.goto(U+'/#plan');await p2.waitForTimeout(800);
await p2.evaluate(()=>{const s=JSON.parse(localStorage['padippu.v1']);s.settings.lang='en';localStorage['padippu.v1']=JSON.stringify(s)});await p2.close();
const p3=await ctx.newPage();p3.on('pageerror',e=>errs.push(e.message));p=p3;
await p.goto(U+'/#test');await p.waitForTimeout(1000);await clean();await p.click('#tnGo');await p.waitForSelector('[data-tnp]');
const e1=await p.textContent('[data-tnv="ex"]'),e2=await p.textContent('[data-tnp="g4-2025"]');ok(e1.includes('By exam')&&e2.includes('Group 4 · 2025'),'English labels: '+e1+' / '+e2.replace(/\s+/g,' '));
ok(errs.length===0,'no page errors '+JSON.stringify(errs));
await b.close();console.log(fails?`FAILED ${fails}`:'ALL OK');process.exit(fails?1:0)})();
