// v2.8 mentors, with an in-memory mock of Supabase that enforces who-can-see-what like the real RLS.
// Student S invites mentor M (msg) and V (view only); M sends text/reaction/target/homework/voice; S sees them on Today,
// does the homework, replies; M sees the summary, alerts, ranking, groups; S changes V's permission and removes M.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const MT={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.css':'text/css','.woff2':'font/woff2','.png':'image/png'};const U='https://padippu.test',SB='https://gsszlmvuxmdpunyidgpk.supabase.co';
const SHOT='/tmp/padippu-shots';fs.mkdirSync(SHOT,{recursive:true});
const ID={S:'0000000a-0000-4000-8000-00000000000a',M:'0000000b-0000-4000-8000-00000000000b',V:'0000000c-0000-4000-8000-00000000000c'},USERS={AT_S:ID.S,AT_M:ID.M,AT_V:ID.V},EMAIL={'s@x.in':'S','m@x.in':'M','v@x.in':'V'};
let DB,seq;const reset=()=>{DB={inv:[],links:[],msgs:[],sum:{},files:{}};seq=1};
const linked=(s,m,msg)=>DB.links.some(l=>l.student_id===s&&l.mentor_id===m&&(!msg||l.perm==='msg'));
const fails=[];const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails.push(m)};
(async()=>{const b=await chromium.launch();
for(const scheme of ['light','dark']){reset();
async function phone(who,init){const ctx=await b.newContext({viewport:{width:390,height:844},ignoreHTTPSErrors:true,serviceWorkers:'block',colorScheme:scheme,permissions:['microphone']});
 await ctx.route(U+'/**',r=>{let f=new URL(r.request().url()).pathname;if(f.endsWith('/'))f+='index.html';const fp=path.join(process.env.APP_DIR||process.cwd(),f);if(!fs.existsSync(fp))return r.fulfill({status:404,body:''});r.fulfill({status:200,contentType:MT[path.extname(fp)]||'application/octet-stream',body:fs.readFileSync(fp)})});
 await ctx.route(SB+'/**',async r=>{const q=r.request(),u=new URL(q.url()),m=q.method(),h=q.headers(),me=USERS[(h.authorization||'').replace('Bearer ','')]||null;
  const J=(o,st=200)=>r.fulfill({status:st,contentType:'application/json',headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'},body:o===undefined?'':JSON.stringify(o)});
  const P=u.pathname,body=()=>JSON.parse(q.postData()||'{}'),inList=k=>{const v=u.searchParams.get(k);const mm=v&&/^in\.\((.*)\)$/.exec(v);return mm?mm[1].split(','):null},eq=k=>{const v=u.searchParams.get(k);return v&&v.startsWith('eq.')?v.slice(3):null};
  if(m==='OPTIONS')return J({});
  if(P==='/auth/v1/otp')return J({});
  if(P==='/auth/v1/verify'){const w=EMAIL[body().email];return J({access_token:'AT_'+w,refresh_token:'RT',expires_in:3600,user:{id:ID[w],email:body().email}})}
  if(P==='/rest/v1/lb_progress')return m==='GET'?J([]):J([{updated_at:'x'}],201);
  if(P.startsWith('/rest/v1/lb_uploads')||P.startsWith('/rest/v1/lb_reports'))return J([]);
  if(!me)return J({message:'JWT required'},401);
  if(P==='/rest/v1/rpc/lb_invite'){const a=body(),c='K7M2Q9X'+String.fromCharCode(65+DB.inv.length);DB.inv.push({code:c,student_id:me,student_name:a.p_name,perm:a.p_perm,created_at:new Date().toISOString(),expires_at:'2099-01-01'});return J(c)}
  if(P==='/rest/v1/rpc/lb_join'){const a=body(),i=DB.inv.findIndex(x=>x.code===a.p_code);if(i<0)return J({message:'code not valid'},400);const inv=DB.inv.splice(i,1)[0];
   const l={id:seq++,student_id:inv.student_id,mentor_id:me,perm:inv.perm,student_name:inv.student_name,mentor_name:a.p_name,grp:null,created_at:new Date().toISOString()};DB.links.push(l);return J([{link_id:l.id,student_name:l.student_name,perm:l.perm}])}
  if(P==='/rest/v1/rpc/lb_set_perm'){const a=body(),l=DB.links.find(x=>x.id===a.p_link&&x.student_id===me);if(!l)return J({message:'not allowed'},403);l.perm=a.p_perm;return J(null)}
  if(P==='/rest/v1/rpc/lb_set_group'){const a=body(),l=DB.links.find(x=>x.id===a.p_link&&x.mentor_id===me);if(!l)return J({message:'not allowed'},403);l.grp=a.p_grp||null;return J(null)}
  if(P==='/rest/v1/rpc/lb_set_name'){DB.links.filter(l=>l.student_id===me).forEach(l=>l.student_name=body().p_name);return J(null)}
  if(P==='/rest/v1/lb_links'){if(m==='GET')return J(DB.links.filter(l=>[l.student_id,l.mentor_id].includes(me)));
   if(m==='DELETE'){const id=+eq('id');const i=DB.links.findIndex(l=>l.id===id&&[l.student_id,l.mentor_id].includes(me));if(i>=0){const l=DB.links.splice(i,1)[0];DB.msgs=DB.msgs.filter(x=>!(x.student_id===l.student_id&&x.mentor_id===l.mentor_id))}return J(undefined,204)}}
  if(P==='/rest/v1/lb_invites'){if(m==='GET')return J(DB.inv.filter(i=>i.student_id===me));if(m==='DELETE'){DB.inv=DB.inv.filter(i=>!(i.code===eq('code')&&i.student_id===me));return J(undefined,204)}}
  if(P==='/rest/v1/lb_summary'){if(m==='GET'){const ids=inList('user_id')||[];return J(ids.filter(id=>DB.sum[id]&&(id===me||linked(id,me))).map(id=>({user_id:id,...DB.sum[id]})))}
   const a=body();if(a.user_id!==me)return J({message:'rls'},403);DB.sum[me]={data:a.data,updated_at:new Date().toISOString()};return J(undefined,201)}
  if(P==='/rest/v1/lb_msgs'){if(m==='GET')return J(DB.msgs.filter(x=>[x.student_id,x.mentor_id].includes(me)&&linked(x.student_id,x.mentor_id)).sort((a,b)=>b.id-a.id));
   if(m==='POST'){const rows=[].concat(body());for(const x of rows){const okIns=x.from_mentor?(x.mentor_id===me&&linked(x.student_id,me,true)):(x.student_id===me&&['text','react'].includes(x.kind)&&linked(me,x.mentor_id));if(!okIns)return J({message:'new row violates row-level security policy'},403)}
    for(const x of rows)DB.msgs.push({...x,id:seq++,created_at:new Date().toISOString(),seen_at:null});return J(undefined,201)}
   if(m==='PATCH'){const ids=(inList('id')||[]).map(Number);for(const x of DB.msgs)if(ids.includes(x.id)&&((x.from_mentor&&x.student_id===me)||(!x.from_mentor&&x.mentor_id===me)))x.seen_at=body().seen_at;return J(undefined,204)}}
  if(P.startsWith('/storage/v1/object/lb-voice/')&&m==='POST'){const p=P.slice('/storage/v1/object/lb-voice/'.length),[a,s2]=p.split('/');if(a!==me||!linked(s2,me,true))return J({message:'rls'},403);DB.files[p]={type:h['content-type'],n:(q.postDataBuffer()||[]).length};return J({Key:p})}
  if(P.startsWith('/storage/v1/object/authenticated/lb-voice/')){const p=decodeURIComponent(P.slice('/storage/v1/object/authenticated/lb-voice/'.length)),[a,s2]=p.split('/');if(!DB.files[p]||!(a===me||(s2===me&&linked(me,a))))return J({message:'not found'},404);return r.fulfill({status:200,contentType:'audio/webm',body:Buffer.alloc(10)})}
  return J({message:'no mock for '+m+' '+P},404)});
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(([sb,init])=>{window.PADIPPU_CLOUD={url:sb,key:'k'};window.__notes=[];window.Notification=class{constructor(t,o){window.__notes.push(t+' | '+(o&&o.body))}static get permission(){return 'granted'}static requestPermission(){return Promise.resolve('granted')}};
  window.confirm=()=>true;HTMLMediaElement.prototype.play=function(){window.__played=(window.__played||0)+1;setTimeout(()=>this.onended&&this.onended(),10);return Promise.resolve()};
  // fake recorder: produces a 3 KB webm blob
  window.MediaRecorder=class{constructor(s,o){this.mimeType=(o&&o.mimeType)||'audio/webm';this.state='inactive'}static isTypeSupported(t){return t.startsWith('audio/webm')}start(){this.state='recording'}stop(){this.state='inactive';this.ondataavailable({data:new Blob([new Uint8Array(3000)],{type:'audio/webm'})});setTimeout(()=>this.onstop(),5)}};
  navigator.mediaDevices.getUserMedia=async()=>({getTracks:()=>[{stop(){}}]});
  if(!localStorage['padippu.v1'])localStorage['padippu.v1']=JSON.stringify(init)},[SB,init]);
 const clr=()=>p.evaluate(()=>{const s=document.getElementById('sheet');if(s&&s.querySelector('.alert,[role=alertdialog]')){s.classList.remove('on');s.innerHTML=''}});
 await p.goto(U+'/#settings');await p.waitForTimeout(900);await clr();
 await p.fill('#cEmail',who.toLowerCase()+'@x.in');await p.click('#cSend');await p.waitForTimeout(300);await p.fill('#cCode','123456');await p.click('#cVerify');await p.waitForTimeout(1200);
 return {p,ctx,errs,clr}}
const base=n=>({settings:{name:n,lang:'ta',ob:true,sm:'mute',wS:'05:00',wE:'05:20',wEvery:60},sched:[],obAt:'2026-01-01T00:00'});
const today=new Date().toISOString().slice(0,10);
const S=await phone('S',Object.assign(base('செல்வி'),{hist:[{d:today,mode:'pr',s:8,n:10}],days:{[today]:{min:25,water:0,tests:1,done:[],al:[],snooze:0,mi:{'7|1|2':[2,8]}}}}));
// 1) student creates invites
await S.p.goto(U+'/#mentors');await S.p.waitForTimeout(800);await S.clr();
ok(await S.p.$('#mInv'),'mentors page shows the invite button');
await S.p.click('#mInv');await S.p.waitForTimeout(600);const code1=DB.inv[0]&&DB.inv[0].code;ok(code1&&(await S.p.textContent('body')).includes(code1),'invite code shown: '+code1);
await S.p.screenshot({path:`${SHOT}/v28-invite-${scheme}.png`,fullPage:true});
await S.p.check('input[name=ip][value=view]');await S.p.click('#mInv');await S.p.waitForTimeout(600);const code2=DB.inv[1]&&DB.inv[1].code;ok(DB.inv[1]&&DB.inv[1].perm==='view','second invite is view-only');
// 2) mentor M joins through the link, V types the code
const M=await phone('M',base('ஆசிரியர் ராஜா'));
await M.p.goto(U+'/#join='+code1);await M.p.waitForTimeout(900);await M.clr();
ok((await M.p.evaluate(()=>location.hash))==='#teach'&&(await M.p.inputValue('#tCode'))===code1,'join link opens the mentor page with the code filled in');
await M.p.click('#tJoinB');await M.p.waitForTimeout(900);ok(DB.links.length===1&&DB.links[0].mentor_name==='ஆசிரியர் ராஜா','mentor joined');
const V=await phone('V',base('அப்பா'));await V.p.goto(U+'/#teach');await V.p.waitForTimeout(700);await V.clr();await V.p.fill('#tCode',code2.toLowerCase());await V.p.click('#tJoinB');await V.p.waitForTimeout(900);
ok(DB.links.length===2&&DB.links[1].perm==='view','view-only mentor joined');
await V.p.click('details.card summary');await V.p.fill('#tCode','ZZZZZZZZ');await V.p.click('#tJoinB');await V.p.waitForTimeout(500);ok(/சரியில்லை|not valid/.test(await V.p.textContent('.toast').catch(()=>'')),'bad code rejected');
// 3) student publishes a summary
await S.p.reload();await S.p.waitForTimeout(3500);
ok(DB.sum[ID.S]&&DB.sum[ID.S].data.name==='செல்வி'&&DB.sum[ID.S].data.wk.q===10,'student summary published (week questions '+(DB.sum[ID.S]&&DB.sum[ID.S].data.wk.q)+')');
ok(DB.sum[ID.S]&&!('settings' in DB.sum[ID.S].data)&&!('wrong' in DB.sum[ID.S].data),'summary carries no settings / answers');
// 4) mentor dashboard + sending
await M.p.goto(U+'/#teach');await M.p.waitForTimeout(1500);await M.clr();
ok((await M.p.textContent('body')).includes('செல்வி'),'mentor sees the student in the ranking');
await M.p.screenshot({path:`${SHOT}/v28-teach-${scheme}.png`,fullPage:true});
await M.p.click('[data-stu]');await M.p.waitForTimeout(400);
await M.p.fill('#tm_s','நல்லா படிக்கிறீங்க! இன்னும் கொஞ்சம்.');await M.p.click('[data-tsend=s]');await M.p.waitForTimeout(700);
await M.p.click('[data-treact=s][data-e="🔥"]');await M.p.waitForTimeout(600);
await M.p.click('#sheet summary:has-text("🎯")');await M.p.fill('#tq_s','30');await M.p.fill('#tmn_s','45');await M.p.click('[data-ttgt=s]');await M.p.waitForTimeout(600);
await M.p.click('#sheet summary:has-text("📝")');await M.p.fill('#tt_s','7ஆம் வகுப்பு திருப்புதல்');await M.p.click('[data-tstd=s][data-s="7"]');await M.p.fill('#tn_s','5');await M.p.click('[data-ttask=s]');await M.p.waitForTimeout(700);
await M.p.click('#trec_s');await M.p.waitForTimeout(300);await M.p.click('#trec_s');await M.p.waitForTimeout(900);
const kinds=DB.msgs.map(x=>x.kind).join(',');ok(kinds==='text,react,target,task,voice','mentor sent text, reaction, target, homework, voice ('+kinds+')');
const vf=Object.keys(DB.files)[0];ok(vf&&vf.startsWith(ID.M+'/'+ID.S+'/')&&DB.files[vf].type==='audio/webm','voice file stored under <mentor>/<student>/ as audio/webm');
await M.p.fill('#tg_s','காலை batch');await M.p.click('[data-tgsave]');await M.p.waitForTimeout(700);ok(DB.links[0].grp==='காலை batch','group saved');
await M.p.screenshot({path:`${SHOT}/v28-student-sheet-${scheme}.png`});
// view-only mentor cannot message
await V.p.goto(U+'/#teach');await V.p.waitForTimeout(1200);await V.clr();await V.p.click('[data-stu]');await V.p.waitForTimeout(400);
ok(!(await V.p.$('#tm_s'))&&(await V.p.textContent('#sheet')).includes('👁'),'view-only mentor has no message box');
// 5) student sees messages on Today, plays voice, does homework
await S.p.goto(U+'/#today');await S.p.reload();await S.p.waitForTimeout(3500);await S.clr();
const tt=await S.p.textContent('#app');ok(tt.includes('நல்லா படிக்கிறீங்க')&&tt.includes('🔥')&&tt.includes('30'),'Today shows mentor text, reaction and target');
await S.p.screenshot({path:`${SHOT}/v28-today-${scheme}.png`,fullPage:true});
await S.p.waitForTimeout(1800);ok(DB.msgs.filter(x=>x.seen_at).length>=2,'messages marked seen');
ok((await S.p.$$('[data-jok]')).length===2,'student is told about the 2 mentors who joined');
await S.p.click('[data-play]');await S.p.waitForTimeout(400);ok(await S.p.evaluate(()=>window.__played)===1,'voice message plays');
await S.p.goto(U+'/#settings');await S.p.waitForTimeout(500);await S.clr();
const [dl]=await Promise.all([S.p.waitForEvent('download'),S.p.click('#bkOut')]);const bk=JSON.parse(fs.readFileSync(await dl.path(),'utf8'));
ok(bk.data&&!bk.data.cloud&&!JSON.stringify(bk).includes('AT_S'),'backup file has no sign-in tokens');
await S.p.goto(U+'/#today');await S.p.waitForTimeout(500);await S.clr();
await S.p.click('[data-task]');await S.p.waitForTimeout(1500);
for(let i=0;i<5;i++){await S.clr();const o=await S.p.$('[data-o="0"]');if(!o)break;await o.click();await S.p.waitForTimeout(150);const nx=await S.p.$('#nx');if(nx)await nx.click();await S.p.waitForTimeout(150)}
const fin=await S.p.$('#fin');if(fin)await fin.click();await S.p.waitForTimeout(600);
const tk=await S.p.evaluate(()=>JSON.parse(localStorage['padippu.v1']).tasks);ok(tk&&Object.values(tk)[0]&&Object.values(tk)[0].n===5,'homework result saved '+JSON.stringify(tk));
await S.p.waitForTimeout(4500);const tid=DB.msgs.find(x=>x.kind==='task').id;ok(DB.sum[ID.S].data.tasks&&DB.sum[ID.S].data.tasks[tid],'homework result published to mentor');
// reply
await S.p.goto(U+'/#mentors');await S.p.waitForTimeout(900);const lid=DB.links[0].id;await S.p.fill('#sr_'+lid,'நன்றி சார்!');await S.p.click(`[data-sreply="${lid}"]`);await S.p.waitForTimeout(700);
await S.p.click(`[data-sreact="${ID.M}"][data-e="🙏"]`);await S.p.waitForTimeout(600);
ok(DB.msgs.some(x=>!x.from_mentor&&x.body.t==='நன்றி சார்!')&&DB.msgs.some(x=>!x.from_mentor&&x.body.e==='🙏'),'student replied with text and reaction');
await S.p.screenshot({path:`${SHOT}/v28-mentors-${scheme}.png`,fullPage:true});
// 6) mentor sees homework done + reply notification
await M.p.goto(U+'/#teach');await M.p.reload();await M.p.waitForTimeout(3500);await M.clr();
await M.p.click('[data-stu]');await M.p.waitForTimeout(400);const sh=await M.p.textContent('#sheet');ok(sh.includes('நன்றி சார்!')&&/✓/.test(sh),'mentor sees reply and homework done');
ok((await M.p.evaluate(()=>window.__notes.length))>=1,'mentor got a notification ('+await M.p.evaluate(()=>window.__notes.join(' / '))+')');
// 7) alerts: old summary + overdue homework
DB.sum[ID.S].updated_at=new Date(Date.now()-4*864e5).toISOString();DB.msgs.push({id:seq++,student_id:ID.S,mentor_id:ID.M,from_mentor:true,kind:'task',body:{title:'பழைய பாடம்',std:[6],n:5,sp:45,due:'2026-01-01'},created_at:new Date().toISOString(),seen_at:null});
await M.p.goto(U+'/#today');await M.p.reload();await M.p.waitForTimeout(3500);await M.clr();const mt=await M.p.textContent('#app');ok(/⚠/.test(mt),'Today shows the mentor card with alerts');
await M.p.goto(U+'/#teach');await M.p.waitForTimeout(800);const at=await M.p.textContent('#app');ok(at.includes('பழைய பாடம்')&&/4 நாளா|4 days/.test(at),'alerts list overdue homework and app not opened');
await M.p.screenshot({path:`${SHOT}/v28-alerts-${scheme}.png`,fullPage:true});
// security: hostile data written by the other side must never run as code
DB.sum[ID.S].data.wk.q='<img src=x onerror="window.__x=1">';DB.sum[ID.S].data.g={g:'A"><img src=x onerror=window.__x=1>'};DB.sum[ID.S].data.days[0].q='1"><img src=x onerror=window.__x=1>';DB.sum[ID.S].data.streak='<img src=x onerror=window.__x=1>';
DB.msgs.push({id:seq++,student_id:ID.S,mentor_id:ID.M,from_mentor:true,kind:'task',body:{title:'t',n:'<img src=x onerror="window.__x=1">',sp:'"><img src=x onerror=window.__x=1>',due:'x'},created_at:new Date().toISOString(),seen_at:null});
DB.msgs.push({id:seq++,student_id:ID.S,mentor_id:ID.M,from_mentor:true,kind:'target',body:{q:'<img src=x onerror=window.__x=1>',m:'"><svg onload=window.__x=1>'},created_at:new Date().toISOString(),seen_at:null});
DB.msgs.push({id:seq++,student_id:ID.S,mentor_id:ID.M,from_mentor:true,kind:'voice',body:{p:'../../lb-uploads/x.pdf',d:'<b>x</b>'},created_at:new Date().toISOString(),seen_at:null});
await M.p.goto(U+'/#teach');await M.p.reload();await M.p.waitForTimeout(3500);await M.clr();await M.p.click('[data-stu]');await M.p.waitForTimeout(600);
const sS=DB.sum[ID.S];await S.p.goto(U+'/#today');await S.p.reload();await S.p.waitForTimeout(3500);await S.clr();
ok(!(await M.p.evaluate(()=>window.__x))&&!(await S.p.evaluate(()=>window.__x)),'hostile summary / message data is not executed');
ok(!(await S.p.$('[data-play="../../lb-uploads/x.pdf"]')),'bad voice path is dropped');
// 8) student changes V to message permission, then removes M
await S.p.goto(U+'/#mentors');await S.p.waitForTimeout(900);await S.p.selectOption(`[data-perm="${DB.links[1].id}"]`,'msg');await S.p.waitForTimeout(600);ok(DB.links[1].perm==='msg','permission changed by the student');
await S.p.click(`[data-unlink="${DB.links[0].id}"]`);await S.p.waitForTimeout(900);ok(DB.links.length===1&&DB.links[0].mentor_id===ID.V,'student removed mentor M');
await M.p.goto(U+'/#today');await M.p.waitForTimeout(200);await M.p.reload();await M.p.waitForTimeout(3200);await M.p.goto(U+'/#teach');await M.p.waitForTimeout(600);await M.clr();
ok(!(await M.p.textContent('#app')).includes('செல்வி'),'removed mentor no longer sees the student');
console.log(scheme,'errors S',S.errs,'M',M.errs,'V',V.errs);if(S.errs.length+M.errs.length+V.errs.length)fails.push('page errors');
await S.ctx.close();await M.ctx.close();await V.ctx.close()}
await b.close();console.log(fails.length?'FAILED: '+fails.join(' | '):'ALL OK');process.exit(fails.length?1:0)})().catch(e=>{console.error(e);process.exit(1)});
