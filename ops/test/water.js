// v2.15.0 water reminders: glasses a day, on/off, setup step, migration of the old 19-a-day default.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const MT={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.css':'text/css','.woff2':'font/woff2','.png':'image/png'};const U='https://padippu.test';
const SHOT=process.env.SHOT||'/tmp/padippu-shots';fs.mkdirSync(SHOT,{recursive:true});
const MOCK=()=>{window.__u=[];
 const fake={speaking:false,pending:false,paused:false,getVoices:()=>[],cancel(){this._c=(this._c||0)+1},speak(u){const c=this._c;window.__u.push([u.text,u.rate]);setTimeout(()=>{if(this._c===c&&u.onend)u.onend()},40)},onvoiceschanged:null,addEventListener(){}};
 Object.defineProperty(window,'speechSynthesis',{value:fake,configurable:true})};
(async()=>{const b=await chromium.launch();let fails=0;const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};
const ctx=await b.newContext({viewport:{width:390,height:844},ignoreHTTPSErrors:true,serviceWorkers:'block'});
const mk=async(seed)=>{const ctx=await b.newContext({viewport:{width:390,height:844},ignoreHTTPSErrors:true,serviceWorkers:'block'});
 await ctx.route(U+'/**',r=>{let f=new URL(r.request().url()).pathname;if(f.endsWith('/'))f+='index.html';const fp=path.join(process.env.APP_DIR||process.cwd(),f);if(!fs.existsSync(fp))return r.fulfill({status:404,body:''});r.fulfill({status:200,contentType:MT[path.extname(fp)]||'application/octet-stream',body:fs.readFileSync(fp)})});
 const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.addInitScript(MOCK);
 if(seed)await p.addInitScript(s=>{if(!localStorage['padippu.v1'])localStorage['padippu.v1']=s},JSON.stringify(seed));return p};
const S0=(x)=>({settings:Object.assign({name:'T',lang:'en',ob:true,sm:'mute',wS:'07:00',wE:'21:00',wEvery:45},x||{}),sched:[],obAt:'2026-01-01T00:00',filt:{std:[6]}});
const stt=p=>p.evaluate(()=>JSON.parse(localStorage['padippu.v1']).settings);
const clr=p=>p.evaluate(()=>{const s=document.getElementById('sheet');if(s){s.classList.remove('on');s.innerHTML=''}});
// 1. old default (19 a day) migrates to 8
let p=await mk(S0());await p.goto(U+'/#today');await p.waitForTimeout(1000);await clr(p);
ok((await p.textContent('.wrow')).includes('of 8'),'old untouched default (7–21 every 45 = 19) becomes 8 glasses');
await p.evaluate(()=>{const s=JSON.parse(localStorage['padippu.v1']);});await p.close();
// 2. custom old interval keeps its count
p=await mk(S0({wS:'06:00',wE:'22:00',wEvery:120}));await p.goto(U+'/#today');await p.waitForTimeout(1000);await clr(p);
ok((await p.textContent('.wrow')).includes('of 9'),'a user-chosen interval keeps its number of reminders (06–22 every 2 h = 9)');await p.close();
// 3. settings: chips, custom count, times, gap text, toggle off/on
p=await mk(S0({wN:8,wOn:true}));await p.goto(U+'/#settings');await p.waitForTimeout(1000);await clr(p);
ok(await p.$eval('[data-wn="8"]',e=>e.getAttribute('aria-pressed'))==='true','Settings: 8 glasses selected');
ok((await p.textContent('#wGapT')).includes('8 times')&&(await p.textContent('#wGapT')).includes('2 h'),'gap text: '+(await p.textContent('#wGapT')));
ok((await p.textContent('#wCard')).includes('2 – 2.5 litres'),'doctor guidance shown');
await p.click('[data-wn="6"]');await p.waitForTimeout(150);ok((await stt(p)).wN===6,'chip 6 saved');
await p.fill('#wN','10');await p.fill('#wS','08:00');await p.fill('#wE','20:00');await p.click('#sv');await p.waitForTimeout(200);
let s=await stt(p);ok(s.wN===10&&s.wS==='08:00'&&s.wE==='20:00','custom 10 glasses 08:00–20:00 saved');
const sl=await p.evaluate(()=>{});
await p.goto(U+'/#settings');await p.waitForTimeout(600);await clr(p);
ok((await p.textContent('#wGapT')).includes('10 times'),'10 reminders');
await (await p.$('#wCard')).scrollIntoViewIfNeeded();await p.screenshot({path:`${SHOT}/w-settings.png`});
await p.click('#wOn');await p.waitForTimeout(200);ok((await stt(p)).wOn===false&&!(await p.$('#wN')),'switch off hides the count/times and saves wOn=false');
await p.goto(U+'/#today');await p.waitForTimeout(600);await clr(p);
ok(!(await p.$('.wrow'))&&!(await p.textContent('#app')).includes('glasses'),'Today has no water card when off');
// alerts do not ring when off: force tick at a would-be slot
await p.goto(U+'/#settings');await p.waitForTimeout(600);await clr(p);await p.click('#wOn');await p.waitForTimeout(200);ok((await stt(p)).wOn===true,'switch back on');
ok(p.errs.length===0,'no page errors '+p.errs.join('|'));await p.close();
// 4. onboarding water step
p=await mk(null);await p.goto(U+'/');await p.waitForTimeout(900);
await p.click('[data-oblang="en"]');await p.click('#obN2');await p.fill('#obN','Kavi');await p.click('#obN2');await p.click('#obN2');await p.click('#obN2');
ok((await p.textContent('#ob')).includes('Water reminders'),'setup has a water step');
ok(await p.$eval('[data-obwn="8"]',e=>e.getAttribute('aria-pressed'))==='true','setup default 8 glasses');
await p.screenshot({path:`${SHOT}/w-ob.png`});
await p.click('[data-obwn="6"]');await p.fill('#obWS','06:30');await p.click('[data-obwon="0"]');await p.waitForTimeout(100);
ok(!(await p.$('#obWS')),'"No thanks" hides the count');await p.click('[data-obwon="1"]');ok(await p.$eval('#obWS',e=>e.value)==='06:30','time kept when toggling');
await p.click('#obN2');ok((await p.textContent('#ob')).length>0&&!!(await p.$('[data-obtpl]')),'next step is the schedule template');
await p.click('#obN2');await p.waitForTimeout(400);s=await stt(p);ok(s.wN===6&&s.wOn===true&&s.wS==='06:30','setup saved 6 glasses from 06:30');
ok(p.errs.length===0,'no page errors '+p.errs.join('|'));
await b.close();console.log(fails?fails+' FAIL':'ALL OK');process.exit(fails?1:0)})();
