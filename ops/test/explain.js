// Answer explanations (questions/x/<bank>.json): after a practice answer the app shows why the right answer is right,
// plus the line for the option the learner picked when it was wrong; the result review shows the same.
// English text for GS in English mode; nothing breaks when a question has no explanation or the file is missing.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const MT={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.css':'text/css','.woff2':'font/woff2','.png':'image/png'};const U='https://padippu.test';const DIR=process.env.APP_DIR||process.cwd();
const GS=JSON.parse(fs.readFileSync(path.join(DIR,'questions/gs.json'),'utf8'));
const mk=n=>({id:`gs-tb-2697-${n}`,src:'tb',u:'gs.u1',st:'g1.phy',wk:'2697',q:`தமிழ் கேள்வி ${n}`,o:['அ1','ஆ2','இ3','ஈ4'],a:2,qe:`English question ${n}`,oe:['o1','o2','o3','o4']});
const PX=[mk(1),mk(2),mk(3)];GS.q.push(...PX);GS.units.forEach(u=>u.n=GS.q.filter(q=>q.u===u.id).length);const body=JSON.stringify(GS);
const X={'gs-tb-2697-1':{r:'சரி ஏன் ஒன்று',w:['முதல் தவறு ஒன்று','இரண்டாம் தவறு ஒன்று','','நான்காம் தவறு ஒன்று'],re:'RIGHT-ONE because',we:['WRONG-A one','WRONG-B one','','WRONG-D one']},
 'gs-tb-2697-2':{r:'சரி ஏன் இரண்டு',w:['x','y','','z'],re:'RIGHT-TWO because',we:['WRONG-A two','WRONG-B two','','WRONG-D two']}};   // no 3: no explanation
const run=async(b,{lang,xfile})=>{let fails=0;const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+`[${lang}${xfile?'':', no file'}] `+m);if(!c)fails++};
 const ctx=await b.newContext({viewport:{width:390,height:844},ignoreHTTPSErrors:true,serviceWorkers:'block'});let xHits=0;
 await ctx.route(U+'/**',r=>{let f=new URL(r.request().url()).pathname;if(f.endsWith('/'))f+='index.html';if(f==='/questions/gs.json')return r.fulfill({status:200,contentType:'application/json',body});
  if(f==='/questions/x/gs.json'){xHits++;return xfile?r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(X)}):r.fulfill({status:404,body:''})}
  const fp=path.join(DIR,f);if(!fs.existsSync(fp))return r.fulfill({status:404,body:''});r.fulfill({status:200,contentType:MT[path.extname(fp)]||'application/octet-stream',body:fs.readFileSync(fp)})});
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(l=>{if(localStorage['padippu.v1'])return;localStorage['padippu.v1']=JSON.stringify({qv:2,idv:3,settings:{name:'T',lang:l,ob:true,sm:'mute',wS:'05:00',wE:'05:20',wEvery:60},sched:[],obAt:'2026-01-01T00:00',filt:{std:[6]}})},lang);
 const clean=()=>p.evaluate(()=>{const s=document.getElementById('sheet');if(s&&!s.querySelector('#rSend')){s.classList.remove('on');s.innerHTML=''}});
 await p.goto(U+'/#test');await p.waitForTimeout(1500);await clean();await p.click('#gsGo');await p.waitForSelector('[data-gsp]');
 await p.click('[data-gsv="u"]');await p.waitForSelector('[data-gsu]');
 // the newest fixture week is the one the gsweek test does not use; open it through the unit list
 const wk=await p.$('[data-gsw="2697"]');if(!wk){ok(false,'week row missing');await ctx.close();return fails}
 await wk.click();await p.waitForSelector('.qs');ok(xHits===0||xHits===1,'explanation file fetched at most once so far ('+xHits+')');
 const en=lang==='en';
 for(let i=0;i<3;i++){const t=(await p.textContent('.qs')).trim(),n=+t.match(/(\d)\s*$/)[1];const wrong=i!==1;
  await p.click(`.opt[data-o="${wrong?0:2}"]`);await p.waitForTimeout(300);const fb=await p.textContent('.fb');
  if(process.env.SHOT&&n===1&&wrong)await p.screenshot({path:process.env.SHOT+lang+(xfile?'':'-nofile')+'.png'});
  if(n===3){ok(!fb.includes('💡'),'question without explanation shows no 💡 line')}
  else if(!xfile){ok(!fb.includes('💡'),'no file → no explanation, no error')}
  else{const tag=n===1?'ONE':'TWO',x=X['gs-tb-2697-'+n];
   ok(fb.includes(en?'RIGHT-'+tag:x.r),`q${n}: why-right shown in ${en?'English':'Tamil'}`);
   const wl=en?x.we[0]:x.w[0];
   if(wrong)ok(fb.includes(wl)&&fb.includes(en?'Your choice':'நீங்கள் தேர்ந்தது'),`q${n}: line for the picked wrong option`);
   else ok(!(await p.$('.fb .xw')),`q${n}: no wrong-option line when right`)}
  const nx=await p.$('#nx')||await p.$('#fin');if(nx)await nx.click();await p.waitForTimeout(300)}
 // result review
 const rv=await p.$('#rvw');if(rv){const all=await p.$('[data-rvf="all"]');if(all){await all.click();await p.waitForTimeout(200)}
  const txt=await p.textContent('#rvw');ok(xfile?txt.includes(en?'RIGHT-ONE':X['gs-tb-2697-1'].r):!txt.includes('💡'),'result review shows the explanation')}
 else ok(false,'result review not found');
 ok(xHits<=1,'explanation file fetched once ('+xHits+')');
 ok(!errs.length,'no page errors '+errs.join(' | '));await ctx.close();return fails};
(async()=>{const b=await chromium.launch();let f=0;
 f+=await run(b,{lang:'en',xfile:true});f+=await run(b,{lang:'ta',xfile:true});f+=await run(b,{lang:'en',xfile:false});
 await b.close();console.log(f?`${f} FAIL`:'ALL OK');process.exit(f?1:0)})().catch(e=>{console.error(e);process.exit(1)});
