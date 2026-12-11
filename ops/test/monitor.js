// Monitoring: anonymous error logs, daily ping, help form, opt-out; support console (login, overview, issues, status, queue, device lookup).
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const MT={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.css':'text/css','.woff2':'font/woff2','.png':'image/png'};const U='https://padippu.test';
const DIR=process.env.APP_DIR||process.cwd(),SB='https://gsszlmvuxmdpunyidgpk.supabase.co',OUT=process.env.SHOTS||'';
(async()=>{let fails=0;const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};
const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:390,height:844},ignoreHTTPSErrors:true,serviceWorkers:'block'});
await ctx.route(U+'/**',r=>{let f=new URL(r.request().url()).pathname;if(f.endsWith('/'))f+='index.html';const fp=path.join(DIR,f);if(!fs.existsSync(fp))return r.fulfill({status:404,body:''});r.fulfill({status:200,contentType:MT[path.extname(fp)]||'application/octet-stream',body:fs.readFileSync(fp)})});
const LOG=[],PING=[],ADM=[];let admin=true;
await ctx.route(SB+'/**',async r=>{const u=new URL(r.request().url()),P=u.pathname;let a={};try{a=JSON.parse(r.request().postData()||'{}')}catch(e){}
 const J=(o,s=200)=>r.fulfill({status:s,contentType:'application/json',body:JSON.stringify(o)});
 if(P==='/rest/v1/rpc/lb_log'){LOG.push(...a.p);return J(a.p.length)}
 if(P==='/rest/v1/rpc/lb_ping_dev'){PING.push(a);return J(null)}
 if(P==='/auth/v1/otp')return J({});
 if(P==='/auth/v1/verify')return J({access_token:'AT',refresh_token:'RT',expires_in:3600,user:{email:'boss@x.in'}});
 if(P.startsWith('/rest/v1/rpc/lb_admin_')){ADM.push([P.slice(22),a]);if(!admin)return J({message:'not admin'},400);
  if(P.endsWith('overview'))return J({errors24:5,devErr24:2,userMsgs:1,openIssues:2,active1:7,active7:12,reports:3,uploads:0,days:[{d:'2026-12-09',act:3,err:0},{d:'2026-12-10',act:5,err:1},{d:'2026-12-11',act:7,err:4}],versions:[{v:'2.13.0',c:6},{v:'2.12.0',c:1}],browsers:[{b:'Chrome',c:6},{b:'Samsung',c:1}]});
  if(P.endsWith('issues'))return J([{fp:'eabc',lvl:'error',kind:'js',msg:'TypeError: x is undefined',hits:4,devs:2,first:'2026-12-10T10:00:00Z',last:'2026-12-11T01:00:00Z',vers:['2.13.0'],status:'new'},{fp:'u1',lvl:'user',kind:'help',msg:'Blank screen after test <b>',hits:1,devs:1,first:'2026-12-11T00:00:00Z',last:'2026-12-11T00:00:00Z',vers:['2.13.0'],status:'new'}]);
  if(P.endsWith('events'))return J([{id:1,at:'2026-12-11T01:00:00Z',lvl:'error',kind:'js',msg:'TypeError: x is undefined',stack:'at vQ (app.js:900:10)',view:'#test',app_v:'2.13.0',ua:'Chrome Android14 app',dev:'abcdefghjk',signed:false,n:2,crumbs:[[3,'view test'],[5,'tap ex']],ctx:{on:true}}]);
  if(P.endsWith('set'))return J(null);
  if(P.endsWith('queue'))return J({reports:[{id:9,qid:'6-1',kind:'repA',note:'answer wrong',status:'open',created_at:'2026-12-11T00:00:00Z'}],uploads:[]});
  if(P.endsWith('device'))return J({days:[{d:'2026-12-11',app_v:'2.13.0',ua:'Chrome',signed:false}],logs:[{at:'2026-12-11T01:00:00Z',lvl:'error',kind:'js',msg:'boom',view:'#test',app_v:'2.13.0',n:1}]})}
 return r.request().method()==='GET'?J([]):J(null,201)});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>{if(!/boom|kaboom/.test(e.message))errs.push(e.message)});
await p.addInitScript(()=>{localStorage.setItem('padippu.logtest','1');if(localStorage['padippu.v1'])return;localStorage['padippu.v1']=JSON.stringify({settings:{name:'T',lang:'ta',ob:true,sm:'mute',wS:'05:00',wE:'05:20',wEvery:60},sched:[],obAt:'2026-01-01T00:00',filt:{std:[6]}})});
const clean=()=>p.evaluate(()=>{const s=document.getElementById('sheet');if(s&&!s.querySelector('#hlH,#exH')){s.classList.remove('on');s.innerHTML=''}});
await p.goto(U+'/#test');await p.waitForTimeout(1200);await clean();
await p.click('#ex');await p.waitForSelector('.qs');
await p.evaluate(()=>{setTimeout(()=>{throw new Error('boom 12')},0);setTimeout(()=>{throw new Error('boom 34')},10);Promise.reject(new Error('kaboom'))});
await p.waitForTimeout(7500);
const e1=LOG.filter(e=>e.kind==='js');ok(e1.length===1,'same error twice → sent once (numbers ignored in fingerprint): '+e1.length);
ok(e1[0]&&e1[0].n===2,'repeat counted n=2');
ok(e1[0]&&/^[a-z0-9]{10,24}$/.test(e1[0].dev)&&e1[0].app_v&&e1[0].ua&&e1[0].view==='#test','has device code, version, browser, view: '+JSON.stringify(e1[0]&&{d:e1[0].dev,v:e1[0].app_v,ua:e1[0].ua}));
ok(e1[0]&&e1[0].crumbs.some(c=>c[1]==='tap ex'),'last actions included (tap ex)');
ok(LOG.some(e=>e.kind==='promise'&&e.msg==='kaboom'),'unhandled promise errors captured');
ok(PING.length===1&&e1[0]&&PING[0].p_dev===e1[0].dev,'one daily ping with the device code');
ok(!JSON.stringify(LOG).includes('"T"'),'no name in logs');
// help form
await p.goto(U+'/#settings');await p.reload();await p.waitForTimeout(800);await clean();
const dv=(await p.textContent('#hlGo ~ p b')||'').trim();ok(e1[0]&&dv===e1[0].dev,'Settings shows the device code: '+dv);
await p.click('#hlGo');await p.waitForSelector('#hlTx');await p.fill('#hlTx','abc');await p.click('#hlSend');await p.waitForTimeout(300);
ok(!LOG.some(e=>e.lvl==='user'),'too short message not sent');
if(OUT)await p.screenshot({path:OUT+'help.png'});
await p.fill('#hlTx','After the test the screen is blank');await p.fill('#hlCt','me@x.in');await p.click('#hlSend');await p.waitForTimeout(800);
const u=LOG.find(e=>e.lvl==='user');ok(u&&u.msg.includes('blank')&&u.contact==='me@x.in'&&u.ctx&&u.ctx.lang==='ta','user message sent with contact + context');
// switch off
await clean();await p.click('#hlTog');await p.waitForTimeout(200);
const n0=LOG.length;await p.evaluate(()=>{setTimeout(()=>{throw new Error('boom new kind')},0)});await p.waitForTimeout(5000);
ok(LOG.length===n0,'error reports off → nothing sent');
ok(errs.length===0,'app: no unexpected page errors '+JSON.stringify(errs));
// ---- admin console
const a=await ctx.newPage();const aerr=[];a.on('pageerror',e=>aerr.push(e.message));
await a.setViewportSize({width:1280,height:900});await a.goto(U+'/admin.html');await a.waitForSelector('#em');
await a.fill('#em','boss@x.in');await a.click('#send');await a.waitForSelector('#code');await a.fill('#code','123456');await a.click('#verify');
await a.waitForSelector('.tile');ok((await a.$$('.tile')).length===8,'overview: 8 tiles');ok(!!await a.$('svg.chart rect'),'overview: chart drawn');
if(OUT)await a.screenshot({path:OUT+'adm-1.png'});
await a.click('[data-tab="issues"]');await a.waitForSelector('[data-fp="eabc"]');ok(!await a.$('[data-fp="u1"]'),'issues tab: errors only');
await a.click('[data-fp="eabc"]');await a.waitForSelector('.drawer pre');ok((await a.textContent('.drawer')).includes('tap ex'),'issue drawer: stack + last actions');
if(OUT)await a.screenshot({path:OUT+'adm-2.png'});
await a.selectOption('#sSt','fixed');await a.fill('#sFix','2.13.1');await a.click('[data-save]');await a.waitForTimeout(400);
const set=ADM.find(x=>x[0]==='set');ok(set&&set[1].p_status==='fixed'&&set[1].p_fixed_in==='2.13.1','status saved');
await a.click('[data-tab="help"]');await a.waitForSelector('[data-fp="u1"]');ok((await a.innerHTML('[data-fp="u1"]')).includes('&lt;b&gt;'),'user text escaped');
await a.click('[data-tab="queue"]');await a.waitForSelector('table');ok((await a.textContent('main')).includes('answer wrong'),'reports queue shown');
await a.click('[data-tab="dev"]');await a.fill('#dvQ','abcdefghjk');await a.click('#dvGo');await a.waitForTimeout(400);ok((await a.textContent('main')).includes('boom'),'device lookup');
admin=false;await a.goto(U+'/admin.html#over');await a.reload();await a.waitForTimeout(900);ok((await a.textContent('body')).includes('Not an admin'),'non-admin sees “Not an admin”');
ok(aerr.length===0,'admin: no page errors '+JSON.stringify(aerr));
await b.close();console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
