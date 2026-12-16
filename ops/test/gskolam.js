// GS kolams (v2.26.0): the Play tab has a Tamil | General Studies switch; the GS board has one kolam per GS unit,
// rounds use GS questions (paper A–D order), pulli are shared with the Tamil board, and each board keeps its own levels.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const MT={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.css':'text/css','.woff2':'font/woff2','.png':'image/png'};const U='https://padippu.test';
const DIR=process.env.APP_DIR||process.cwd();
const GS=JSON.parse(fs.readFileSync(path.join(DIR,'questions/gs.json'),'utf8'));const byQ={};for(const q of GS.q){byQ[q.q.trim()]=q;if(q.qe)byQ[q.qe.trim()]=q}
(async()=>{let fails=0;const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};
const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},ignoreHTTPSErrors:true,serviceWorkers:'block'});
await ctx.route(U+'/**',r=>{let f=new URL(r.request().url()).pathname;if(f.endsWith('/'))f+='index.html';const fp=path.join(DIR,f);if(!fs.existsSync(fp))return r.fulfill({status:404,body:''});r.fulfill({status:200,contentType:MT[path.extname(fp)]||'application/octet-stream',body:fs.readFileSync(fp)})});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{if(localStorage['padippu.v1'])return;localStorage['padippu.v1']=JSON.stringify({settings:{name:'T',lang:'ta',ob:true,sm:'mute',wS:'05:00',wE:'05:20',wEvery:60},sched:[],obAt:'2026-01-01T00:00',filt:{std:[6]},qv:2,idv:3,game:{pts:0,lv:{},d:{},goal:60,snd:0}})});
const G=()=>p.evaluate(()=>JSON.parse(localStorage['padippu.v1']).game);
const clean=()=>p.evaluate(()=>{const s=document.getElementById('sheet');if(s){s.classList.remove('on');s.innerHTML=''}});
await p.goto(U+'/#play');await p.waitForSelector('.kol');await p.waitForTimeout(1200);await clean();
ok(await p.isVisible('[data-gmsb="g"]'),'Tamil | GS switch on the Play tab');
const tamilK=(await p.$$('.kol')).length;
await p.click('[data-gmsb="g"]');await p.waitForSelector('.kd[data-gm^="g1"]');
const units=GS.units.filter(u=>GS.gt.some(t=>t.u===u.id&&t.n>=15)).length;
ok((await p.$$('.kol')).length===units,'one GS kolam per unit ('+units+')');
const nx=await p.$eval('.kd.nx',e=>e.dataset.gm);ok(nx===GS.gt[0].id,'first GS topic marked "start here": '+nx);
ok((await G()).sb==='g','board choice saved');
const ov=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);ok(!ov,'no sideways scroll');
// a round, all right
await p.click('.kd.nx');await p.waitForSelector('.qs');ok(!!(await p.$('.gmq')),'GS round shows the pulli bar');
for(let k=0;k<12;k++){if(await p.$('.gmres'))break;const t=(await p.textContent('.qs')).trim(),q=byQ[t];if(!q){ok(false,'question not in gs.json: '+t.slice(0,40));break}
 ok(q.st===nx||k>0,k===0?'round questions come from that topic':'');
 const opts=await p.$$eval('[data-o]',e=>e.map(x=>x.querySelectorAll('span')[1].textContent));if(k===0)ok(JSON.stringify(opts)===JSON.stringify(q.o),'options in paper order');
 await p.click(`[data-o="${opts.indexOf(q.o[q.a])}"]`);await p.waitForSelector('.fb');const fin=await p.$('.fb #fin');await p.click(fin?'.fb #fin':'.fb #nx');await p.waitForTimeout(150)}
await p.waitForSelector('.gmres');const g=await G();
ok(g.lv[nx]===1,'GS topic reached level 1');ok(g.pts>=50,'pulli added to the shared total ('+g.pts+')');
await p.click('#gmBack');await p.waitForSelector('.kol');
ok(await p.$eval(`.kd[data-gm="${nx}"]`,e=>e.getAttribute('aria-label').includes('1/3')),'GS kolam shows the new line');
await p.click('[data-gmsb="t"]');await p.waitForSelector('.kd[data-gm^="u"]');ok((await p.$$('.kol')).length===tamilK,'back to the Tamil kolams');
ok(await p.$eval('.kd.nx',e=>/^u/.test(e.dataset.gm)),'Tamil board keeps its own "start here"');
ok(!errs.length,'no page errors '+JSON.stringify(errs));
await b.close();console.log(fails?`FAILED ${fails}`:'ALL OK');process.exit(fails?1:0)})();
