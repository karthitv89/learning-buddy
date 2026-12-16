// Draw the Kolam game: goal pick, kolam units, 5-question rounds with redo, points/combo, levels, unlock, jump round, Today card.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const MT={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.css':'text/css','.woff2':'font/woff2','.png':'image/png'};const U='https://padippu.test';
(async()=>{const b=await chromium.launch();let fails=0;const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};
const ctx=await b.newContext({viewport:{width:390,height:844},ignoreHTTPSErrors:true,serviceWorkers:'block'});
await ctx.route(U+'/**',r=>{let f=new URL(r.request().url()).pathname;if(f.endsWith('/'))f+='index.html';const fp=path.join(process.env.APP_DIR||process.cwd(),f);if(!fs.existsSync(fp))return r.fulfill({status:404,body:''});r.fulfill({status:200,contentType:MT[path.extname(fp)]||'application/octet-stream',body:fs.readFileSync(fp)})});
const TNQ=JSON.parse(fs.readFileSync(path.join(process.env.APP_DIR||process.cwd(),'questions/tnpsc.json'),'utf8')).q;
const byQ={};for(const q of TNQ)byQ[q.q.trim()]=q;
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{if(localStorage['padippu.v1'])return;localStorage['padippu.v1']=JSON.stringify({settings:{name:'T',lang:'ta',ob:true,sm:'mute',wS:'05:00',wE:'05:20',wEvery:60},sched:[],obAt:'2026-01-01T00:00'})});
const clean=()=>p.evaluate(()=>{const s=document.getElementById('sheet');if(s){s.classList.remove('on');s.innerHTML=''}});
const G=()=>p.evaluate(()=>JSON.parse(localStorage['padippu.v1']).game);
// answer the current question right (true) or wrong (false), then go on
async function answer(right){const t=(await p.textContent('.qs')).trim(),q=byQ[t];if(!q)throw new Error('question not found: '+t.slice(0,40));
 const opts=await p.$$eval('[data-o]',e=>e.map(x=>x.querySelectorAll('span')[1].textContent));const good=opts.indexOf(q.o[q.a]);
 await p.click(`[data-o="${right?good:(good+1)%4}"]`);await p.waitForSelector('.fb');const fin=await p.$('.fb #fin');await p.click(fin?'.fb #fin':'.fb #nx');await p.waitForTimeout(120)}
async function round(plan){for(let k=0;;k++){if(await p.$('.gmres'))return;await answer(plan[k]!==false)}}
await p.goto(U+'/#play');await p.waitForSelector('.kol');await p.waitForTimeout(1200);await clean();   // the missed-report sheet opens ~0.9 s after start
ok((await p.$$('#nav a')).length===5&&/ஆட்டம்/.test(await p.textContent('#nav')),'5th tab "ஆட்டம்" in the tab bar');
ok(!!(await p.$('[data-gmg="60"]')),'first visit asks for a daily goal');
await p.click('[data-gmg="60"]');await p.waitForTimeout(200);ok((await G()).goal===60,'goal 60 saved');
const kols=await p.$$('.kol');ok(kols.length>=5,'one kolam per unit ('+kols.length+')');
const first=await p.$eval('.kd.nx',e=>e.dataset.gm);const lk=await p.$$('.kd.lk');ok(lk.length>5,'first topic marked "start here", later ones locked ('+lk.length+')');
ok(!!(await p.$('.sudar')),'Sudar lamp shown');
// round 1: all right
await p.click(`.kd.nx`);await p.waitForSelector('.qs');ok(!!(await p.$('.gmq')),'round shows the pulli bar');
ok(await p.$eval('#nav',e=>getComputedStyle(e).display==='none'),'tab bar hidden during a round');
await round([]);ok(/\+55/.test(await p.textContent('.gmbig')),'5/5 = 50 + combo 5 = +55: '+(await p.textContent('.gmbig')).trim());
ok(/1\/3/.test(await p.textContent('.gmres')),'level 1/3 drawn');ok(/🔓/.test(await p.textContent('.gmres')),'next topic opened');
let g=await G();ok(g.lv[first]===1&&g.pts===55,'saved: level 1, 55 pulli');
// round 2: first one wrong -> comes back at the end
await p.click('#gmAgain');await p.waitForSelector('.qs');await answer(false);
ok((await p.textContent('.qtop .chip')).includes('/6'),'wrong answer adds a redo question (x/6)');
for(let k=0;k<4;k++)await answer(true);ok(/🔁/.test(await p.textContent('.gmq')),'redo question is marked');
await answer(true);await p.waitForSelector('.gmres');ok(/\+50/.test(await p.textContent('.gmbig')),'4 right + combo + redo half points = +50');
g=await G();ok(g.lv[first]===2,'4/5 first try: level 2');
// back to the kolam, lines drawn
await p.click('#gmBack');await p.waitForSelector('.kol');ok((await p.$$('.kl.l1')).length>=1&&(await p.$$('.kl.l2')).length>=1,'kolam lines for levels 1 and 2 drawn');
// jump round on a locked topic
const lid=await p.$eval('.kd.lk',e=>e.dataset.gm);await p.click(`.kd.lk[data-gm="${lid}"]`);await p.waitForSelector('[data-gmj]');ok(true,'locked topic offers a jump round');
await p.click('[data-gmj]');await p.waitForSelector('.qs');await round([]);ok(/⚡/.test(await p.textContent('.gmres')),'jump passed');
g=await G();ok(g.lv[lid]===1,'jumped topic opened at level 1');ok(g.d[Object.keys(g.d)[0]]>=160,'today total '+JSON.stringify(g.d));
ok(/இலக்கு நிறைவு/.test(await p.textContent('.gmres'))||g.d[Object.keys(g.d)[0]]>=60,'daily goal reached');
// Today card
await p.click('#gmBack');await p.goto(U+'/#today');await p.waitForSelector('#gmOpen');ok(/\d+ \/ 60/.test(await p.textContent('#gmOpen')),'Today card shows today\'s pulli');
const w=await p.evaluate(()=>document.documentElement.scrollWidth);ok(w<=390,'no sideways scroll ('+w+')');
await p.click('#gmOpen');await p.waitForSelector('.kol');
await p.click('#gmSnd');ok((await G()).snd===0,'sound switch saved');
ok(errs.length===0,'no page errors '+JSON.stringify(errs));
await b.close();console.log(fails?`FAILED ${fails}`:'ALL OK');process.exit(fails?1:0)})();
