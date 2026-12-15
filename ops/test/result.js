// Result screen (v2.21): three-colour score ring + legend, right/wrong/skipped/time boxes right under the ring
// (before the teacher note), "Review" jumps to the full review, "Done" goes back to Tests.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const MT={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.css':'text/css','.woff2':'font/woff2','.png':'image/png'};const U='https://padippu.test';const DIR=process.env.APP_DIR||process.cwd();
(async()=>{let fails=0;const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};
const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},ignoreHTTPSErrors:true,serviceWorkers:'block'});
await ctx.route(U+'/**',r=>{let f=new URL(r.request().url()).pathname;if(f.endsWith('/'))f+='index.html';const fp=path.join(DIR,f);if(!fs.existsSync(fp))return r.fulfill({status:404,body:''});r.fulfill({status:200,contentType:MT[path.extname(fp)]||'application/octet-stream',body:fs.readFileSync(fp)})});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{if(localStorage['padippu.v1'])return;localStorage['padippu.v1']=JSON.stringify({settings:{name:'T',lang:'ta',ob:true,sm:'mute',wS:'05:00',wE:'05:20',wEvery:60},sched:[],obAt:'2026-01-01T00:00',filt:{std:[6],n:10}})});
await p.goto(U+'/#test');await p.waitForTimeout(1200);await p.evaluate(()=>{const s=document.getElementById('sheet');if(s){s.classList.remove('on');s.innerHTML=''}});
await p.click('#ex');await p.waitForSelector('.qs');for(let i=0;i<8;i++){await p.click('.opt[data-o="'+(i%4)+'"]');await p.click('#nx').catch(()=>{})}
await p.click('#quit');await p.waitForSelector('#exSub');await p.click('#exSub');await p.waitForSelector('.score');
const nums=await p.$$eval('.rsg .rs b',e=>e.slice(0,3).map(x=>+x.textContent));
ok(nums.length===3&&nums[0]+nums[1]+nums[2]===10&&nums[2]===2,'boxes: right/wrong/skipped add up to 10 (2 skipped): '+nums);
const arcs=await p.$$eval('.score .arc',e=>e.map(x=>x.getAttribute('stroke')));ok(arcs.length===[nums[0],nums[1],nums[2]].filter(Boolean).length&&arcs.includes('var(--mute)'),'ring has one coloured part per non-empty group: '+arcs);
ok((await p.$$('.rsleg span')).length===3,'legend under the ring');
const order=await p.evaluate(()=>{const a=document.querySelector('.rsg'),t=document.querySelector('.tch');return !!(a.compareDocumentPosition(t)&Node.DOCUMENT_POSITION_FOLLOWING)});ok(order,'boxes come before the teacher note');
const top=await p.$eval('.rsg',e=>e.getBoundingClientRect().bottom);ok(top<844,'boxes visible without scrolling ('+Math.round(top)+')');
const ov=await p.$$eval('#rsRev,#rsDone,#again',e=>e.filter(x=>x.scrollWidth>x.clientWidth+1||x.getBoundingClientRect().height>60).length);ok(!ov,'buttons fit on one line');
await p.click('#rsRev');await p.waitForTimeout(900);const y=await p.$eval('#rvw',e=>Math.round(e.getBoundingClientRect().top));ok(y>=0&&y<200,'Review scrolls to the full review ('+y+')');
const wk=await p.$('#rsWeak');ok(!!wk,'weak-topic practice offered after mistakes');
const wt=(await p.textContent('#rsWeak')).replace(/\s+/g,' ').trim();ok(/\d+/.test(wt)&&/வகுப்பு · இயல்/.test(wt),'button counts new questions and names the lessons: '+wt);
const asked=new Set(await p.$$eval('.rv .rvq',e=>e.map(x=>x.textContent.trim())));
await p.click('#rsDone');await p.waitForTimeout(300);ok(!(await p.$('.score'))&&!!(await p.$('#ex')),'Done returns to Tests');
await p.click('#ex');await p.waitForSelector('.qs');for(let i=0;i<10;i++){await p.click('.opt[data-o="'+(i%4)+'"]');await p.click('#nx').catch(()=>{})}
await p.click('#quit');await p.waitForSelector('#exSub');await p.click('#exSub');await p.waitForSelector('#rsWeak');
const asked2=new Set(await p.$$eval('.rv .rvq',e=>e.map(x=>x.textContent.trim())));
const wn=+((await p.textContent('#rsWeak')).match(/\d+/)||[0])[0];
await p.click('#rsWeak');await p.waitForSelector('.qs');const seen=[];
for(let i=0;i<wn;i++){seen.push((await p.textContent('.qs')).trim());await p.click('.opt[data-o="0"]');const f=await p.$('.fb #fin');await p.click(f?'.fb #fin':'.fb #nx');await p.waitForTimeout(80)}
await p.waitForSelector('.score');ok(seen.length===wn&&wn>=3&&wn<=10,'weak practice runs '+wn+' questions to the result page');
ok((await p.textContent('.view')).includes('தவறிய பகுதிகள்'),'result is titled “topics you missed”');
ok(seen.every(t=>!asked2.has(t)),'none of them were in the test just taken');
ok(!errs.length,'no page errors '+JSON.stringify(errs));
await b.close();console.log(fails?`FAILED ${fails}`:'ALL OK');process.exit(fails?1:0)})();
