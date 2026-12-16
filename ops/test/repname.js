// v2.26.x: optional "your name" box on question reports (sent as nick, remembered), and reports now work on TNPSC and GS questions.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const MT={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.css':'text/css','.woff2':'font/woff2','.png':'image/png'};const U='https://padippu.test',SB='https://gsszlmvuxmdpunyidgpk.supabase.co';const DIR=process.env.APP_DIR||process.cwd();
const REPS=[];
(async()=>{const b=await chromium.launch();let fails=0;const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};
const ctx=await b.newContext({viewport:{width:390,height:844},ignoreHTTPSErrors:true,serviceWorkers:'block'});
await ctx.route(U+'/**',r=>{let f=new URL(r.request().url()).pathname;if(f.endsWith('/'))f+='index.html';const fp=path.join(DIR,f);if(!fs.existsSync(fp))return r.fulfill({status:404,body:''});r.fulfill({status:200,contentType:MT[path.extname(fp)]||'application/octet-stream',body:fs.readFileSync(fp)})});
await ctx.route(SB+'/**',async r=>{const q=r.request(),u=new URL(q.url()),m=q.method();
 const J=(o,st=200)=>r.fulfill({status:st,contentType:'application/json',headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'},body:JSON.stringify(o)});
 if(m==='OPTIONS')return J({});
 if(u.pathname==='/rest/v1/lb_reports'&&m==='POST'){REPS.push(JSON.parse(q.postData()));return r.fulfill({status:201,body:''})}
 return J([],200)});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(([sb])=>{window.PADIPPU_CLOUD={url:sb,key:'k'};if(localStorage['padippu.v1'])return;localStorage['padippu.v1']=JSON.stringify({qv:2,idv:3,settings:{name:'T',lang:'ta',ob:true,sm:'mute',wS:'05:00',wE:'05:20',wEvery:60},sched:[],obAt:'2026-01-01T00:00',filt:{std:[6]}})},[SB]);
const clean=()=>p.evaluate(()=>{const s=document.getElementById('sheet');if(s&&!s.querySelector('#rSend')){s.classList.remove('on');s.innerHTML=''}});
const quit=async()=>{await p.click('#quit');await p.waitForTimeout(150);const x=await p.$('#exSub');if(x)await x.click();await p.waitForTimeout(300)};
// 1) school question: name typed → nick sent and remembered
await p.goto(U+'/#test');await p.waitForTimeout(1500);await clean();await p.click('#pr');await p.waitForTimeout(400);await clean();await p.click('[data-o="0"]');await p.waitForTimeout(300);
await p.click('[data-rep]');await p.waitForSelector('#rNk');ok((await p.inputValue('#rNk'))==='','name box empty at first');
await p.fill('#rN','விடை தவறு');await p.fill('#rNk','  மலர்  ');await p.click('#rSend');await p.waitForTimeout(600);
ok(REPS.length===1&&REPS[0].nick==='மலர்'&&/^\d+-\d+$/.test(REPS[0].qid),'school report sends trimmed name: '+JSON.stringify(REPS[0]));
await quit();
// 2) GS question (unit practice): sheet opens, gs id sent, name pre-filled; cleared name → no nick key
await p.goto(U+'/#test');await p.waitForTimeout(800);await clean();await p.click('#gsGo');await p.waitForSelector('[data-gsv="u"]');await p.click('[data-gsv="u"]');await p.click('[data-gsu="gs.u4"]');await p.waitForSelector('.qs');
await p.click('.opt[data-o="0"]');await p.waitForTimeout(300);await p.click('[data-rep]');await p.waitForTimeout(300);
ok(!!await p.$('#rSend'),'report sheet opens on a GS question');ok((await p.inputValue('#rNk'))==='மலர்','name remembered');
await p.fill('#rNk','');await p.click('#rSend');await p.waitForTimeout(600);
ok(REPS.length===2&&/^gs-g4-\d{4}-\d+$/.test(REPS[1].qid)&&!('nick' in REPS[1]),'GS report sent without name: '+JSON.stringify(REPS[1]));
await quit();
// 3) TNPSC question (topic practice)
await p.goto(U+'/#test');await p.waitForTimeout(800);await clean();if(await p.$('#gsBack'))await p.click('#gsBack');await p.waitForTimeout(200);await p.click('#tnGo');await p.waitForSelector('[data-tnv="tp"]');await p.click('[data-tnv="tp"]');await p.click('[data-tnt="bharathi"]');await p.waitForSelector('.qs');
await p.click('.opt[data-o="0"]');await p.waitForTimeout(300);await p.click('[data-rep]');await p.waitForTimeout(300);
ok(!!await p.$('#rSend'),'report sheet opens on a TNPSC question');ok((await p.inputValue('#rNk'))==='','cleared name stays cleared');
await p.click('#rSend');await p.waitForTimeout(600);ok(REPS.length===3&&/^tn-g\d-\d{4}-\d+$/.test(REPS[2].qid),'TNPSC report sent: '+(REPS[2]&&REPS[2].qid));
const re=/^[0-9]{1,2}-[0-9]{1,5}$|^(tn|gs)-[a-z0-9]{1,6}-[0-9]{4}-[0-9]{1,4}$/;ok(REPS.every(x=>re.test(x.qid)),'all ids pass the database check');
ok(!errs.length,'no page errors '+errs.join(' | '));
await b.close();console.log(fails?`${fails} FAIL`:'ALL OK');process.exit(fails?1:0)})().catch(e=>{console.error(e);process.exit(1)});
