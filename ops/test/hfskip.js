// Bug (users): skip a question in hands-free -> the next question was read together with the
// skipped question's remaining options ("A, B, C …"). Fake speech engine behaves like Chrome:
// cancel() ends the current utterance with an 'interrupted' error, so the old loop gets control back.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const MT={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.css':'text/css','.woff2':'font/woff2','.png':'image/png'};const U='https://padippu.test';
const MOCK=()=>{window.__log=[];
 const fake={speaking:false,pending:false,paused:false,getVoices:()=>[],cur:null,q:[],
  cancel(){const all=[this.cur,...this.q].filter(Boolean);this.cur=null;this.q=[];clearTimeout(this.t);all.forEach(u=>u.onerror&&u.onerror({error:'interrupted'}))},
  _next(){if(this.cur||!this.q.length)return;const u=this.cur=this.q.shift();window.__log.push(u.text);u.onstart&&u.onstart();
   this.t=setTimeout(()=>{if(this.cur!==u)return;this.cur=null;u.onend&&u.onend();this._next()},120)},
  speak(u){this.q.push(u);this._next()},resume(){},onvoiceschanged:null,addEventListener(){}};
 Object.defineProperty(window,'speechSynthesis',{value:fake,configurable:true});
 class SR{start(){}abort(){}stop(){}};window.SpeechRecognition=SR;window.webkitSpeechRecognition=SR};
(async()=>{const b=await chromium.launch();let fails=0;const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};
const ctx=await b.newContext({viewport:{width:390,height:844},ignoreHTTPSErrors:true,serviceWorkers:'block'});
await ctx.route(U+'/**',r=>{let f=new URL(r.request().url()).pathname;if(f.endsWith('/'))f+='index.html';const fp=path.join(process.env.APP_DIR||process.cwd(),f);if(!fs.existsSync(fp))return r.fulfill({status:404,body:''});r.fulfill({status:200,contentType:MT[path.extname(fp)]||'application/octet-stream',body:fs.readFileSync(fp)})});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(MOCK);
await p.addInitScript(()=>{if(localStorage['padippu.v1'])return;localStorage['padippu.v1']=JSON.stringify({settings:{name:'T',lang:'ta',ob:true,sm:'mute',wS:'05:00',wE:'05:20',wEvery:60},sched:[],obAt:'2026-01-01T00:00',filt:{std:[6]}})});
await p.goto(U+'/#test');await p.waitForTimeout(1500);
await p.evaluate(()=>{const s=document.getElementById('sheet');if(s&&!s.querySelector('#hfH')){s.classList.remove('on');s.innerHTML=''}});
const opts=()=>p.evaluate(()=>[...document.querySelectorAll('.opt span:nth-child(2)')].map(e=>e.textContent.trim()));
const qt=()=>p.evaluate(()=>(document.querySelector('.qs')||{}).textContent||'');
for(const mode of ['v','l']){
 await p.click('#hfGo');await p.waitForTimeout(200);await p.click(`[data-hfm="${mode}"]`);await p.click('[data-hfn="10"]');await p.click('#hfStart');
 // wait until the first option of question 1 is being read, then skip
 await p.waitForFunction(()=>window.__log.includes('அ.'),null,{timeout:15000});
 const q1=await qt(),o1=await opts();
 await p.evaluate(()=>{window.__mark=window.__log.length});await p.click('#hfSkip');
 await p.waitForFunction(()=>window.__log.slice(window.__mark).filter(t=>t==='ஈ.').length>=1,null,{timeout:15000});await p.waitForTimeout(800);
 const q2=await qt(),o2=await opts(),after=await p.evaluate(()=>window.__log.slice(window.__mark));
 ok(q2&&q2!==q1,`[${mode}] moved to the next question`);
 const leaked=o1.filter(o=>!o2.includes(o)&&after.includes(o));
 ok(leaked.length===0,`[${mode}] skipped question's options not read again (leaked: ${JSON.stringify(leaked)})`);
 ok(o2.every(o=>after.includes(o)),`[${mode}] next question's 4 options all read`);
 ok(after.filter(t=>t==='அ.').length===1,`[${mode}] letters read once, not twice (அ. x${after.filter(t=>t==='அ.').length})`);
 // same check for Repeat: the question restarts once, no doubled reading
 await p.evaluate(()=>{window.__mark=window.__log.length});await p.click('#hfRep');
 await p.waitForFunction(()=>window.__log.slice(window.__mark).includes('ஈ.'),null,{timeout:15000});await p.waitForTimeout(800);
 const rep=await p.evaluate(()=>window.__log.slice(window.__mark));
 ok(rep.filter(t=>t==='அ.').length===1,`[${mode}] Repeat reads the question once (அ. x${rep.filter(t=>t==='அ.').length})`);
 await p.click('#hfStop');await p.waitForTimeout(400);
 if(await p.$('#again'))await p.goto(U+'/#test');await p.waitForTimeout(800);
 await p.evaluate(()=>{const s=document.getElementById('sheet');if(s&&!s.querySelector('#hfH')){s.classList.remove('on');s.innerHTML=''}});}
ok(errs.length===0,'no page errors '+JSON.stringify(errs));
await b.close();console.log(fails?`FAILED ${fails}`:'ALL OK');process.exit(fails?1:0)})();
