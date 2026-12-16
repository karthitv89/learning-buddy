// Unfinished test saved on every tap (v2.25.0): a refresh in the middle of a test asks "Continue?", and Continue brings back
// the same question with the answers kept; the exam clock pauses while closed; Discard and the 24-hour limit clear it;
// a finished test leaves nothing behind; signed-in users send it to the cloud backup every 10 answers.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const MT={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.css':'text/css','.woff2':'font/woff2','.png':'image/png'};const U='https://padippu.test',SB='https://gsszlmvuxmdpunyidgpk.supabase.co';
const DIR=process.env.APP_DIR||process.cwd();
(async()=>{let fails=0;const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};
const b=await chromium.launch();const posts=[];
const ctx=await b.newContext({viewport:{width:390,height:844},ignoreHTTPSErrors:true,serviceWorkers:'block'});
await ctx.route(U+'/**',r=>{let f=new URL(r.request().url()).pathname;if(f.endsWith('/'))f+='index.html';const fp=path.join(DIR,f);if(!fs.existsSync(fp))return r.fulfill({status:404,body:''});r.fulfill({status:200,contentType:MT[path.extname(fp)]||'application/octet-stream',body:fs.readFileSync(fp)})});
await ctx.route(SB+'/**',async r=>{const u=new URL(r.request().url()),m=r.request().method(),body=r.request().postData();const J=(o,st=200)=>r.fulfill({status:st,contentType:'application/json',headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'},body:JSON.stringify(o)});
 if(m==='OPTIONS')return J({});if(u.pathname==='/rest/v1/lb_progress'&&m==='GET')return J([]);
 if(u.pathname==='/rest/v1/lb_progress'&&m==='POST'){posts.push(JSON.parse(body).data);return J([{data:{},updated_at:'x'+posts.length}],201)}
 return J([])});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{if(localStorage['padippu.v1'])return;localStorage['padippu.v1']=JSON.stringify({settings:{name:'T',lang:'ta',ob:true,sm:'mute',wS:'05:00',wE:'05:20',wEvery:60},sched:[],obAt:'2026-01-01T00:00',filt:{std:[6],n:10},qv:2,idv:3})});
const S=()=>p.evaluate(()=>JSON.parse(localStorage['padippu.v1']));
const txt=s=>p.textContent(s).then(t=>t.replace(/\s+/g,' ').trim());
const clean=()=>p.evaluate(()=>{const s=document.getElementById('sheet');if(s&&!s.querySelector('#lvGo')){s.classList.remove('on');s.innerHTML=''}});
// ---- exam: answer 2, move to question 4, refresh
await p.goto(U+'/#test');await p.waitForTimeout(1200);await clean();
await p.click('#ex');await p.waitForSelector('.qs');
await p.click('.opt[data-o="0"]');await p.click('#nx');await p.click('.opt[data-o="2"]');await p.click('#nx');await p.click('#nx');
const q4=(await p.textContent('.qs')).trim(),clk0=await txt('#clock');
ok(!!(await S()).live,'saved on the phone while answering');
await p.reload();await p.waitForTimeout(1500);
ok(await p.isVisible('#lvGo'),'after a refresh: "Continue your test?" is asked');
ok(/2\/10/.test(await txt('#sheet')),'it says 2/10 answered: '+(await txt('#sheet')).slice(0,90));
await p.waitForTimeout(3000);   // time with the app "closed" (sheet open) must not count: clock pauses
await p.click('#lvGo');await p.waitForSelector('.qs');
ok((await p.textContent('.qs')).trim()===q4,'Continue: same question (4) on screen');
ok(/2\/10/.test(await txt('#mapGo')),'both answers kept: '+await txt('#mapGo'));
const sec=s=>{const m=/(\d+):(\d+)/.exec(s);return m?+m[1]*60+ +m[2]:-1},clk1=await txt('#clock');
ok(sec(clk0)-sec(clk1)<=2,'exam clock paused while closed ('+clk0+' → '+clk1+')');
// back button by mistake (hash change) then refresh still keeps it
await p.evaluate(()=>history.back());await p.waitForTimeout(400);await p.reload();await p.waitForTimeout(1500);
ok(await p.isVisible('#lvGo'),'back press + refresh: still offered');
// ---- discard
await p.click('#lvDrop');await p.waitForTimeout(300);
let s=await S();ok(!s.live&&s.liveEnd>0,'Discard removes it');
await p.reload();await p.waitForTimeout(1500);ok(!(await p.isVisible('#lvGo')),'not asked again after Discard');
// ---- 24 hours
await p.goto(U+'/#test');await p.waitForTimeout(800);await clean();await p.click('#pr');await p.waitForSelector('.qs');await p.click('.opt[data-o="1"]');
const p2=await ctx.newPage();await p.close();   // closing saves it once more (pagehide); then make that copy 25 h old before the app starts
await p2.addInitScript(()=>{if(sessionStorage.aged)return;sessionStorage.aged=1;const s=JSON.parse(localStorage['padippu.v1']);if(s.live){s.live.at=Date.now()-25*3600e3;localStorage['padippu.v1']=JSON.stringify(s)}});
await p2.goto(U+'/#test');await p2.waitForTimeout(1500);
ok(!(await p2.isVisible('#lvGo')),'older than 24 h: not offered');ok(!(await p2.evaluate(()=>JSON.parse(localStorage['padippu.v1']).live)),'…and removed');
// ---- finished test leaves nothing
await p2.evaluate(()=>{const s=document.getElementById('sheet');if(s){s.classList.remove('on');s.innerHTML=''}});
await p2.click('#ex');await p2.waitForSelector('.qs');for(let i=0;i<10;i++){await p2.click('.opt[data-o="0"]');if(i<9)await p2.click('#nx')}
await p2.click('#quit').catch(()=>{});const sub=await p2.$('#exSub');if(sub)await sub.click();else{const f=await p2.$('#fin');if(f)await f.click()}
await p2.waitForTimeout(800);ok(!(await p2.evaluate(()=>JSON.parse(localStorage['padippu.v1']).live)),'finished exam: nothing left to resume');
// ---- signed in: cloud copy every 10 answers
await p2.evaluate(()=>{const s=JSON.parse(localStorage['padippu.v1']);s.cloud={uid:'u1',at:'AT',rt:'RT',exp:Date.now()+3600e3,email:'t@x.in'};localStorage['padippu.v1']=JSON.stringify(s)});
await p2.addInitScript(sb=>{window.PADIPPU_CLOUD={url:sb,key:'k'}},SB);await p2.reload();await p2.waitForTimeout(3500);
await p2.evaluate(()=>{const s=document.getElementById('sheet');if(s){s.classList.remove('on');s.innerHTML=''}});const n0=posts.length;
await p2.click('#ex');await p2.waitForSelector('.qs');for(let i=0;i<10;i++){await p2.click('.opt[data-o="0"]');if(i<9)await p2.click('#nx')}
await p2.waitForTimeout(2500);const last=posts[posts.length-1];
ok(posts.length>n0&&last&&last.live&&last.live.qz.items.filter(x=>x.pick!=null).length===10,'signed in: sent to the cloud after 10 answers ('+(posts.length-n0)+' send)');
ok(!errs.length,'no page errors '+JSON.stringify(errs));
await b.close();console.log(fails?`FAILED ${fails}`:'ALL OK');process.exit(fails?1:0)})();
