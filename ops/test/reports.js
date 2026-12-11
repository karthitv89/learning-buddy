// v2.7: question reports + question-bank uploads go to Supabase (mocked here). Checks: anonymous report, signed-in report,
// upload needs sign-in, file type/size checks, storage path under <uid>/, status refresh + notification, no GitHub links.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const MT={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.css':'text/css','.woff2':'font/woff2','.png':'image/png'};const U='https://padippu.test',SB='https://gsszlmvuxmdpunyidgpk.supabase.co';
const SHOT='/tmp/padippu-shots';fs.mkdirSync(SHOT,{recursive:true});
const REPS=[],UPS=[],OBJ=[];let id=0;
(async()=>{const b=await chromium.launch();
for(const scheme of ['light','dark']){REPS.length=0;UPS.length=0;OBJ.length=0;
const ctx=await b.newContext({viewport:{width:390,height:844},ignoreHTTPSErrors:true,serviceWorkers:'block',colorScheme:scheme});
await ctx.route(U+'/**',r=>{let f=new URL(r.request().url()).pathname;if(f.endsWith('/'))f+='index.html';const fp=path.join(process.env.APP_DIR||process.cwd(),f);if(!fs.existsSync(fp))return r.fulfill({status:404,body:''});r.fulfill({status:200,contentType:MT[path.extname(fp)]||'application/octet-stream',body:fs.readFileSync(fp)})});
let gh=0;await ctx.route('https://github.com/**',r=>{gh++;r.fulfill({status:200,body:''})});await ctx.route('https://api.github.com/**',r=>{gh++;r.fulfill({status:200,body:'[]'})});
await ctx.route(SB+'/**',async r=>{const q=r.request(),u=new URL(q.url()),m=q.method(),h=q.headers(),auth=h.authorization==='Bearer AT';
 const J=(o,st=200)=>r.fulfill({status:st,contentType:'application/json',headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'},body:JSON.stringify(o)});
 if(m==='OPTIONS')return J({});
 if(u.pathname==='/auth/v1/otp')return J({});
 if(u.pathname==='/auth/v1/verify')return J({access_token:'AT',refresh_token:'RT',expires_in:3600,user:{id:'u1',email:'a@b.c'}});
 if(u.pathname==='/rest/v1/lb_progress')return m==='GET'?J([]):J([{data:{},updated_at:'x'}],201);
 if(u.pathname==='/rest/v1/lb_reports'&&m==='POST'){const j=JSON.parse(q.postData());const row=Object.assign({id:++id,user_id:auth?'u1':null,status:'open',reply:null,created_at:new Date().toISOString()},j);REPS.push({row,auth,prefer:h.prefer});return h.prefer==='return=minimal'?r.fulfill({status:201,body:''}):J([row],201)}
 if(u.pathname==='/rest/v1/lb_reports'&&m==='GET')return J(auth?REPS.filter(x=>x.auth).map(x=>x.row):[]);
 if(u.pathname.startsWith('/storage/v1/object/lb-uploads/')){if(!auth)return J({message:'unauthorized'},401);OBJ.push({p:u.pathname.slice('/storage/v1/object/lb-uploads/'.length),type:h['content-type'],n:(q.postDataBuffer()||[]).length});return J({Key:'x'})}
 if(u.pathname==='/rest/v1/lb_uploads'&&m==='POST'){if(!auth)return J({message:'denied'},401);const j=JSON.parse(q.postData());const row=Object.assign({id:++id,status:'new',added:0,reply:null,created_at:new Date().toISOString()},j);UPS.push(row);return J([row],201)}
 if(u.pathname==='/rest/v1/lb_uploads'&&m==='GET')return J(auth?UPS:[]);
 return J({},404)});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(([sb])=>{window.PADIPPU_CLOUD={url:sb,key:'k'};window.__notes=[];window.Notification=class{constructor(t,o){window.__notes.push(t+' | '+(o&&o.body))}static get permission(){return 'granted'}static requestPermission(){return Promise.resolve('granted')}};
 if(!localStorage['padippu.v1'])localStorage['padippu.v1']=JSON.stringify({settings:{name:'T',lang:'ta',ob:true,sm:'mute',wS:'05:00',wE:'05:20',wEvery:60,gh:'olduser'},sched:[],obAt:'2026-01-01T00:00',ups:{'12':{n:12,k:'up',t:'old GitHub upload',s:'added',c:1,u:'https://github.com/x'}}})},[SB]);
const clr=()=>p.evaluate(()=>{const s=document.getElementById('sheet');if(s&&!s.querySelector('#rSend,#upGo,#upSignIn')){s.classList.remove('on');s.innerHTML=''}});
// 1) anonymous report
await p.goto(U+'/#test');await p.waitForTimeout(1500);await clr();await p.click('#pr');await p.waitForTimeout(400);await clr();await p.click('[data-o="0"]');await p.waitForTimeout(300);
await p.click('[data-rep]');await p.waitForTimeout(300);await p.check('input[value=repO]');await p.fill('#rN','இரண்டு சரி');await p.screenshot({path:`${SHOT}/v27-report-${scheme}.png`});
await p.click('#rSend');await p.waitForTimeout(600);
const r1=REPS[0];console.log(scheme,'| anon report:',r1&&JSON.stringify({qid:r1.row.qid,kind:r1.row.kind,note:r1.row.note,auth:r1.auth,prefer:r1.prefer}),'| toast',await p.textContent('.toast').catch(()=>''));await p.click('#quit').then(async()=>{await p.waitForTimeout(150);const x=await p.$('#exSub');if(x)await x.click()});await p.waitForTimeout(300);await p.click('#again');await p.waitForTimeout(300);
// 2) upload without sign-in → asks to sign in
await p.goto(U+'/#settings');await p.waitForTimeout(600);await clr();console.log(' github username field gone:',!(await p.$('#sGh')));
await p.goto(U+'/#settings');await p.waitForTimeout(600);await clr();
console.log(' old entry still listed:',(await p.textContent('body')).includes('old GitHub upload'));
await p.click('#upOpen');await p.waitForTimeout(300);console.log(' sign-in prompt:',!!(await p.$('#upSignIn')),'file input:',!!(await p.$('#upF')));
await p.click('#upSignIn');await p.waitForTimeout(400);console.log(' went to',await p.evaluate(()=>location.hash));
// sign in
await p.fill('#cEmail','a@b.c');await p.click('#cSend');await p.waitForTimeout(300);await p.fill('#cCode','123456');await p.click('#cVerify');await p.waitForTimeout(1200);
// 3) signed-in report
await p.goto(U+'/#test');await p.waitForTimeout(800);await clr();await p.click('#pr');await p.waitForTimeout(400);await clr();await p.click('[data-o="1"]');await p.waitForTimeout(300);await p.click('[data-rep]');await p.waitForTimeout(300);await p.click('#rSend');await p.waitForTimeout(600);
await p.click('#quit').then(async()=>{await p.waitForTimeout(150);const x=await p.$('#exSub');if(x)await x.click()});await p.waitForTimeout(300);await p.click('#again');await p.waitForTimeout(300);console.log(' signed report auth:',REPS[1]&&REPS[1].auth,REPS[1]&&REPS[1].prefer);
// 4) upload: bad file, then good files
await p.goto(U+'/#settings');await p.waitForTimeout(600);await clr();await p.click('#upOpen');await p.waitForTimeout(300);
await p.click('[data-ups="7"]');await p.fill('#upS','7ஆம் வகுப்பு அறிவியல்');await p.fill('#upN','பக்கம் 1-10');
await p.setInputFiles('#upF',[{name:'notes.txt',mimeType:'text/plain',buffer:Buffer.from('hi')}]);await p.click('#upGo');await p.waitForTimeout(300);console.log(' bad type toast:',await p.textContent('.toast').catch(()=>''),'| uploaded',OBJ.length);
await p.setInputFiles('#upF',[{name:'பாடம் 1 (scan).pdf',mimeType:'application/pdf',buffer:Buffer.from('%PDF-1.4 test')},{name:'page2.JPG',mimeType:'image/jpeg',buffer:Buffer.alloc(2048,1)}]);
console.log(' std chip still 7 and file kept:',await p.getAttribute('[data-ups="7"]','aria-pressed'));
await p.screenshot({path:`${SHOT}/v27-upload-${scheme}.png`});
await p.click('#upGo');await p.waitForTimeout(1200);
console.log(' objects:',OBJ.map(o=>o.p+' '+o.type+' '+o.n).join(' ; '));
console.log(' paths ok:',OBJ.every(o=>/^u1\/\d+-[0-9a-f]{12}-[A-Za-z0-9_-]+\.(pdf|jpg)$/.test(o.p)),'| row:',JSON.stringify(UPS[0]&&{std:UPS[0].std,subject:UPS[0].subject,note:UPS[0].note,files:UPS[0].files.length,app_v:UPS[0].app_v}));
// 5) admin updates status → refresh shows it and notifies
UPS[0].status='added';UPS[0].added=42;UPS[0].reply='42 புதிய கேள்விகள் சேர்க்கப்பட்டன';REPS[1].row.status='fixed';
await p.goto(U+'/#settings');await p.waitForTimeout(600);await clr();await p.click('#upRefresh');await p.waitForTimeout(800);
const rows=await p.$$eval('.uprow',a=>a.map(x=>x.textContent.replace(/\s+/g,' ').trim()));console.log(' rows:',rows.join(' || '));
console.log(' notifications:',await p.evaluate(()=>window.__notes.length));
await p.evaluate(()=>document.querySelector('#upRefresh').scrollIntoView());await p.screenshot({path:`${SHOT}/v27-status-${scheme}.png`});
console.log(' github requests:',gh,'| errors',errs);await ctx.close()}
await b.close()})().catch(e=>{console.error(e);process.exit(1)});
