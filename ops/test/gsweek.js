// Weekly GS practice questions (ops/weekly/gs_weekly.py): "New this week" + "Current affairs" rows in the by-unit list,
// practice question meta (no paper), report works on them, and they count in their unit.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const MT={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.css':'text/css','.woff2':'font/woff2','.png':'image/png'};const U='https://padippu.test';const DIR=process.env.APP_DIR||process.cwd();
const GS=JSON.parse(fs.readFileSync(path.join(DIR,'questions/gs.json'),'utf8'));
const mk=(src,wk,n,u,st,extra={})=>({id:`gs-${src}-${wk}-${n}`,src,u,st,wk,q:`தமிழ் கேள்வி ${src} ${wk} ${n}`,o:['அ1','ஆ2','இ3','ஈ4'],a:2,qe:`English question ${src} ${wk} ${n}`,oe:['o1','o2','o3','o4'],fact:'f',url:'https://x',...extra});
const PX=[mk('tb','2698',1,'gs.u1','g1.phy'),mk('ca','2698',1,'gs.u5','g5.eco',{ca:1,cd:'2026-12-08'}),mk('tb','2699',1,'gs.u1','g1.phy'),mk('web','2699',1,'gs.u4','g4.con'),mk('ca','2699',1,'gs.u5','g5.eco',{ca:1,cd:'2026-12-15'})];
GS.q.push(...PX);GS.units.forEach(u=>u.n=GS.q.filter(q=>q.u===u.id).length);const body=JSON.stringify(GS);
(async()=>{const b=await chromium.launch();let fails=0;const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};
const ctx=await b.newContext({viewport:{width:390,height:844},ignoreHTTPSErrors:true,serviceWorkers:'block'});
await ctx.route(U+'/**',r=>{let f=new URL(r.request().url()).pathname;if(f.endsWith('/'))f+='index.html';if(f==='/questions/gs.json')return r.fulfill({status:200,contentType:'application/json',body});const fp=path.join(DIR,f);if(!fs.existsSync(fp))return r.fulfill({status:404,body:''});r.fulfill({status:200,contentType:MT[path.extname(fp)]||'application/octet-stream',body:fs.readFileSync(fp)})});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{if(localStorage['padippu.v1'])return;localStorage['padippu.v1']=JSON.stringify({qv:2,idv:3,settings:{name:'T',lang:'en',ob:true,sm:'mute',wS:'05:00',wE:'05:20',wEvery:60},sched:[],obAt:'2026-01-01T00:00',filt:{std:[6]}})});
const clean=()=>p.evaluate(()=>{const s=document.getElementById('sheet');if(s&&!s.querySelector('#rSend')){s.classList.remove('on');s.innerHTML=''}});
await p.goto(U+'/#test');await p.waitForTimeout(1500);await clean();await p.click('#gsGo');await p.waitForSelector('[data-gsp]');
ok(!(await p.textContent('.view')).includes('New this week'),'paper list has no practice rows');
await p.click('[data-gsv="u"]');await p.waitForSelector('[data-gsu]');
ok(await p.isVisible('[data-gsw="2699"]'),'"New this week" row for the latest week');
ok((await p.textContent('[data-gsw="2699"]')).includes('3 '),'it counts the 3 questions of week 2699');
const nCa=GS.q.filter(q=>q.src==='ca').length;ok((await p.textContent('[data-gsc="ca"]')).includes(nCa+' '),'current affairs row counts all weeks ('+nCa+')');
await p.click('[data-gsw="2699"]');await p.waitForSelector('.qs');
const seen=[];for(let i=0;i<3;i++){const t=(await p.textContent('.qs')).trim();seen.push(t);const meta=await p.textContent('.view');
 if(i===0)ok(meta.includes('Written by Study Buddy'),'meta says written by Study Buddy');
 await p.click('.opt[data-o="2"]');await p.waitForTimeout(150);ok(!!await p.$('.fb.ok'),'answer index kept ('+t.slice(0,30)+')');
 if(i===0){await p.click('[data-rep]');await p.waitForTimeout(250);ok(!!await p.$('#rSend'),'report sheet opens on a practice question');await p.evaluate(()=>{const s=document.getElementById('sheet');s.classList.remove('on');s.innerHTML=''})}
 const nx=await p.$('#nx');if(nx)await nx.click();await p.waitForTimeout(150)}
ok(seen.every(t=>/2699/.test(t))&&new Set(seen).size===3,'only this week\'s questions: '+seen.join(' | '));
ok(!errs.length,'no page errors '+errs.join(' | '));
await b.close();console.log(fails?`${fails} FAIL`:'ALL OK');process.exit(fails?1:0)})().catch(e=>{console.error(e);process.exit(1)});
