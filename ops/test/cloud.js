// Cloud sync test with a mocked Supabase (auth + REST). Two "phones" share one account.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const MT={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.css':'text/css','.woff2':'font/woff2','.png':'image/png'};const U='https://padippu.test',SB='https://gsszlmvuxmdpunyidgpk.supabase.co';
let ROW=null,sent=[];
(async()=>{const b=await chromium.launch();
async function phone(init){const ctx=await b.newContext({viewport:{width:390,height:844},ignoreHTTPSErrors:true,serviceWorkers:'block'});
 await ctx.route(U+'/**',r=>{let f=new URL(r.request().url()).pathname;if(f.endsWith('/'))f+='index.html';const fp=path.join(process.env.APP_DIR||process.cwd(),f);if(!fs.existsSync(fp))return r.fulfill({status:404,body:''});r.fulfill({status:200,contentType:MT[path.extname(fp)]||'application/octet-stream',body:fs.readFileSync(fp)})});
 await ctx.route(SB+'/**',async r=>{const u=new URL(r.request().url()),m=r.request().method(),body=r.request().postData();const J=(o,st=200)=>r.fulfill({status:st,contentType:'application/json',headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'},body:JSON.stringify(o)});
  if(m==='OPTIONS')return J({});
  if(u.pathname==='/auth/v1/otp'){sent.push(JSON.parse(body).email);return J({})}
  if(u.pathname==='/auth/v1/verify'){const j=JSON.parse(body);if(j.token!=='123456')return J({msg:'Token has expired or is invalid'},403);return J({access_token:'AT',refresh_token:'RT',expires_in:3600,user:{id:'u1',email:j.email}})}
  if(u.pathname==='/rest/v1/lb_progress'&&m==='GET'){if(r.request().headers().authorization!=='Bearer AT')return J({message:'JWT'},401);return J(ROW?[ROW]:[])}
  if(u.pathname==='/rest/v1/lb_progress'&&m==='POST'){const j=JSON.parse(body);ROW={data:j.data,updated_at:new Date().toISOString()+Math.random()};return J([ROW],201)}
  return J({},404)});
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(([s,sb])=>{window.PADIPPU_CLOUD={url:sb,key:'k'};if(s&&!localStorage['padippu.v1'])localStorage['padippu.v1']=JSON.stringify(s)},[init,SB]);
 await p.goto(U+'/#settings');await p.waitForTimeout(1200);if(await p.$('#mOk'))await p.click('#mOk');return {p,ctx,errs}}
const today=new Date().toISOString().slice(0,10);
// Phone A: existing user with progress, not logged in
const A=await phone({settings:{name:'Selvi',lang:'ta',ob:true,sm:'mute'},obAt:'2026-01-01T00:00',days:{'2026-12-01':{min:50,water:5,tests:2,done:['a'],al:[],snooze:0}},hist:[{d:'2026-12-01',mode:'ex',s:15,n:20}],wrong:{'7-5':2},exams:[{id:'e1',name:'Morning',t:'07:00',days:[0,1,2,3,4,5,6],std:[7],n:20,sp:45,rem:10,on:true,at:'2026-12-01'}]});
await A.p.goto(U+'/#today');await A.p.waitForTimeout(500);console.log('nudge on today:',!!(await A.p.$('#cGo')));
await A.p.click('#cGo');await A.p.waitForTimeout(300);
await A.p.fill('#cEmail','selvi@example.com');await A.p.click('#cSend');await A.p.waitForTimeout(400);console.log('otp sent to',sent);
await A.p.fill('#cCode','000000');await A.p.click('#cVerify');await A.p.waitForTimeout(500);console.log('bad code toast:',await A.p.textContent('.toast').catch(()=>''));
await A.p.fill('#cCode','123456');await A.p.click('#cVerify');await A.p.waitForTimeout(1200);
console.log('A after login:',(await A.p.textContent('.card')).replace(/\s+/g,' ').slice(0,120));
console.log('server row has A history:',ROW&&ROW.data.hist.length,'wrong',JSON.stringify(ROW&&ROW.data.wrong),'cloud creds uploaded?',!!(ROW&&ROW.data.cloud));
// Phone B: new phone with different local progress, logs in with same email → merge
const B=await phone({settings:{name:'Selvi B',lang:'ta',ob:true,sm:'mute'},obAt:'2026-01-01T00:00',days:{'2026-12-02':{min:20,water:3,tests:1,done:[],al:[],snooze:0}},hist:[{d:'2026-12-02',mode:'pr',s:8,n:10}],wrong:{'9-1':1}});
await B.p.fill('#cEmail','selvi@example.com');await B.p.click('#cSend');await B.p.waitForTimeout(300);await B.p.fill('#cCode','123456');await B.p.click('#cVerify');await B.p.waitForTimeout(1500);
const bd=await B.p.evaluate(()=>JSON.parse(localStorage['padippu.v1']));
console.log('B merged: days',Object.keys(bd.days).sort().join(','),'hist',bd.hist.length,'wrong',JSON.stringify(bd.wrong),'exams',bd.exams.length,'name',bd.settings.name);
// A pulls B's merge on next sync
await A.p.click('#cSync');await A.p.waitForTimeout(1200);const ad=await A.p.evaluate(()=>JSON.parse(localStorage['padippu.v1']));
console.log('A after sync: days',Object.keys(ad.days).sort().join(','),'hist',ad.hist.length,'wrong',JSON.stringify(ad.wrong));
// change on A pushes automatically (debounced 8s)
await A.p.goto(U+'/#today');await A.p.waitForTimeout(400);if(await A.p.$('#mOk'))await A.p.click('#mOk');await A.p.click('#w1');await A.p.waitForTimeout(9500);console.log('auto-push water today:',ROW.data.days[Object.keys(ROW.data.days).sort().pop()].water);
await A.p.goto(U+'/#settings');await A.p.waitForTimeout(400);await A.p.screenshot({path:'/tmp/padippu-shots/cloud-on.png'});
console.log('errors A',A.errs,'B',B.errs);await b.close()})().catch(e=>{console.error(e);process.exit(1)});
