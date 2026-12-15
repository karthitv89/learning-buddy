// v2.18 வட்டம் league: friend circles + mentor-group board, with an in-memory mock of the lb_* league functions
// (the real SQL rules were checked in the database itself). Phone A: mentor-group board, creates a circle, plays a round;
// phone B: opens the invite link, joins, reports a name, leaves.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const MT={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.css':'text/css','.woff2':'font/woff2','.png':'image/png'};const U='https://padippu.test',SB='https://gsszlmvuxmdpunyidgpk.supabase.co';
const ID={A:'0000000a-0000-4000-8000-00000000000a',B:'0000000b-0000-4000-8000-00000000000b',M:'0000000c-0000-4000-8000-00000000000c'},USERS={AT_A:ID.A,AT_B:ID.B,AT_M:ID.M};
const TNQ=JSON.parse(fs.readFileSync(path.join(process.env.APP_DIR||process.cwd(),'questions/tnpsc.json'),'utf8')).q;const byQ={};for(const q of TNQ)byQ[q.q.trim()]=q;
const DB={pub:{},circles:[],mem:[],lg:{},reports:[],puts:[],links:[{id:1,student_id:ID.A,mentor_id:ID.M,perm:'msg',student_name:'Karthi',mentor_name:'Sir',grp:'Batch 1',created_at:'2026-12-01'}]};let seq=1;
let fails=0;const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};
const WK=()=>{const d=new Date(Date.now()+5.5*36e5),t=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate())),n=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-n);const y=t.getUTCFullYear();return y+'-W'+String(Math.ceil(((t-Date.UTC(y,0,1))/864e5+1)/7)).padStart(2,'0')};
function boards(me){const w=WK(),row=(u,nm,seat)=>({seat,me:u===me,nm,p:(DB.lg[u+w]||{}).pulli||0,pp:0,st:(DB.lg[u+w]||{}).streak||0}),bs=[];
 for(const c of DB.circles)if(DB.mem.some(m=>m.c===c.id&&m.u===me))bs.push({k:'c'+c.id,id:c.id,name:c.name,code:c.code,own:c.owner===me,t:'c',mem:DB.mem.filter(m=>m.c===c.id).map((m,i)=>row(m.u,m.nick,i)).sort((a,b)=>b.p-a.p)});
 for(const l of DB.links)if([l.student_id,l.mentor_id].includes(me))bs.push({k:'m1',id:null,name:l.grp,code:null,own:l.mentor_id===me,t:'m',mem:DB.links.filter(x=>x.mentor_id===l.mentor_id&&x.grp===l.grp&&DB.lg[x.student_id+w]).map((x,i)=>row(x.student_id,x.student_name,i))});
 return {wk:w,boards:bs}}
(async()=>{const b=await chromium.launch();
async function phone(who,hash){const ctx=await b.newContext({viewport:{width:390,height:844},ignoreHTTPSErrors:true,serviceWorkers:'block'});
 await ctx.route(U+'/**',r=>{let f=new URL(r.request().url()).pathname;if(f.endsWith('/'))f+='index.html';const fp=path.join(process.env.APP_DIR||process.cwd(),f);if(!fs.existsSync(fp))return r.fulfill({status:404,body:''});r.fulfill({status:200,contentType:MT[path.extname(fp)]||'application/octet-stream',body:fs.readFileSync(fp)})});
 await ctx.route(SB+'/**',async r=>{const q=r.request(),u=new URL(q.url()),m=q.method(),me=USERS[(q.headers().authorization||'').replace('Bearer ','')]||null,P=u.pathname,a=JSON.parse(q.postData()||'{}');
  const J=(o,s=200)=>r.fulfill({status:s,contentType:'application/json',headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*'},body:o===undefined?'':JSON.stringify(o)});
  if(m==='OPTIONS')return J({});if(!me)return J([]);
  if(P==='/rest/v1/lb_links')return J(DB.links.filter(l=>[l.student_id,l.mentor_id].includes(me)));
  if(P==='/rest/v1/rpc/lb_league_put'){DB.puts.push([me,a.p_wk,a.p_pulli]);DB.lg[me+a.p_wk]={pulli:Math.max((DB.lg[me+a.p_wk]||{}).pulli||0,Math.min(3000,a.p_pulli)),streak:a.p_streak};return J(null)}
  if(P==='/rest/v1/rpc/lb_pub_join'){if(!(a.p_nm>=0&&a.p_nm<=39))return J({message:'name needed'},400);const o=DB.pub[me];DB.pub[me]={nm:a.p_nm,num:o?o.num:482};return J({nm:a.p_nm,num:DB.pub[me].num})}
  if(P==='/rest/v1/rpc/lb_pub_leave'){delete DB.pub[me];return J(null)}
  if(P==='/rest/v1/rpc/lb_pub_board'){if(!DB.pub[me])return J(null);const w=WK();return J({wk:w,band:0,pband:null,mem:[{me:false,nm:21,num:333,p:120,st:4,fl:true},{me:true,nm:DB.pub[me].nm,num:DB.pub[me].num,p:(DB.lg[me+w]||{}).pulli||0,st:1,fl:false}]})}
  if(P==='/rest/v1/rpc/lb_boards')return J(boards(me));
  if(P==='/rest/v1/rpc/lb_circle_create'){if(DB.mem.filter(x=>x.u===me).length>=3)return J({message:'max 3 circles'},400);const c={id:seq++,code:'K7M2Q'+String.fromCharCode(64+seq),name:a.p_name,owner:me};DB.circles.push(c);DB.mem.push({c:c.id,u:me,nick:a.p_nick});return J({id:c.id,code:c.code})}
  if(P==='/rest/v1/rpc/lb_circle_join'){const c=DB.circles.find(x=>x.code===a.p_code);if(!c)return J({message:'no such circle'},400);if(!DB.mem.some(x=>x.c===c.id&&x.u===me))DB.mem.push({c:c.id,u:me,nick:a.p_nick});return J({id:c.id,name:c.name})}
  if(P==='/rest/v1/rpc/lb_circle_leave'){DB.mem=DB.mem.filter(x=>!(x.c===a.p_id&&x.u===me));return J(null)}
  if(P==='/rest/v1/rpc/lb_circle_nick'){DB.mem.filter(x=>x.c===a.p_id&&x.u===me).forEach(x=>x.nick=a.p_nick);return J(null)}
  if(P==='/rest/v1/rpc/lb_circle_report'){DB.reports.push([me,a.p_id,a.p_seat]);return J(null)}
  return J([])});
 const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));
 await p.addInitScript(([sb,who,uid])=>{window.PADIPPU_CLOUD={url:sb,key:'k'};if(localStorage['padippu.v1'])return;localStorage['padippu.v1']=JSON.stringify({settings:{name:who==='A'?'Karthi':'Bala',lang:'ta',ob:true,sm:'mute',wS:'05:00',wE:'05:20',wEvery:60},sched:[],obAt:'2026-01-01T00:00',cloud:{uid,at:'AT_'+who,rt:'RT',exp:Date.now()+36e5,email:who.toLowerCase()+'@x.in'},game:{pts:0,lv:{},d:{},goal:60,snd:0}})},[SB,who,ID[who]]);
 await p.goto(U+'/'+(hash||'#play'));await p.waitForTimeout(1500);await p.evaluate(()=>{const s=document.getElementById('sheet');if(s&&!s.querySelector('#lgGo')){s.classList.remove('on');s.innerHTML=''}});return p}
async function answer(p,right){const t=(await p.textContent('.qs')).trim(),q=byQ[t];const opts=await p.$$eval('[data-o]',e=>e.map(x=>x.querySelectorAll('span')[1].textContent));const g=opts.indexOf(q.o[q.a]);
 await p.click(`[data-o="${right?g:(g+1)%4}"]`);await p.waitForSelector('.fb');await p.click((await p.$('.fb #fin'))?'.fb #fin':'.fb #nx');await p.waitForTimeout(100)}
// phone A
const A=await phone('A');await A.click('[data-pltab="l"]');await A.waitForSelector('#lgMent');ok(true,'A: mentor-group board offered (student of a mentor)');
ok(!(await A.$('.lgb')),'A: not shown on any board before choosing to join');
await A.click('#lgMent');await A.waitForSelector('.lgb');ok(/Batch 1/.test(await A.textContent('.lgb')),'A: mentor group board appears after joining');
await A.click('#lgNew');await A.waitForSelector('#lgA');await A.fill('#lgA','Group 4 – 2027');await A.fill('#lgB','Karthi K');await A.click('#lgGo');
await A.waitForSelector('[data-lgsh]');const code=await A.$eval('[data-lgsh]',e=>e.dataset.lgsh);ok(/^[A-Z2-9]{6}$/.test(code),'A: circle created with code '+code);
ok((await A.$$('.lgb')).length===2,'A: two boards (mentor group + circle)');
await A.click('[data-pltab="k"]');await A.click('.kd.nx');await A.waitForSelector('.qs');for(let k=0;k<5;k++)await answer(A,true);await A.waitForSelector('.gmres');await A.waitForTimeout(1200);
ok(DB.puts.some(x=>x[0]===ID.A&&x[2]===55),'A: round pulli (55) sent to the league '+JSON.stringify(DB.puts));
await A.click('#gmBack');await A.click('[data-pltab="l"]');await A.waitForSelector('.lgb');await A.waitForTimeout(600);
ok(/55/.test(await A.textContent('.lgb .lgr.me')),'A: own row shows 55 on the board');
// phone B: invite link
const B=await phone('B','#lg='+code);await B.waitForSelector('#lgGo');ok((await B.inputValue('#lgA'))===code&&(await B.textContent('.view')).includes(code),'B: invite link shows a join card with the code');
await B.fill('#lgB','Bala');await B.click('#lgGo');await B.waitForSelector('.lgb');await B.waitForTimeout(400);
const rows=await B.$$eval('.lgb .lgr',e=>e.map(x=>x.textContent.replace(/\s+/g,' ').trim()));ok(rows.length===2&&/Karthi K.*55/.test(rows[0])&&/Bala/.test(rows[1]),'B: board lists A (55) first, then B: '+JSON.stringify(rows));
ok(!(await B.textContent('.lgb')).includes('@'),'no emails on the board');
await B.click('[data-lgrep]');await B.waitForSelector('[data-lgrep2]');await B.click('[data-lgrep2]');await B.waitForTimeout(400);ok(DB.reports.length===1&&DB.reports[0][0]===ID.B,'B: report name reaches the server');
await B.click('[data-lgout]');await B.waitForSelector('[data-lgbye]');await B.click('[data-lgbye]');await B.waitForTimeout(600);ok(!(await B.$('.lgb')),'B: left the circle, board gone');
ok(DB.mem.filter(m=>m.c===1).length===1,'server: only A left in the circle');
// public league (part B)
await A.waitForSelector('#lgPub');await A.click('#lgPub');await A.waitForSelector('[data-lgpn]');ok((await A.$$('[data-lgpn]')).length===40,'A: 40 flower/bird names to pick from');
await A.click('[data-lgpn="0"]');await A.waitForSelector('.lgpub .lgl');let pt=await A.textContent('.lgpub');
ok(DB.pub[ID.A]&&DB.pub[ID.A].nm===0&&pt.includes('மல்லிகை #482'),'A: joined the public league as மல்லிகை #482');
const pr=await A.$$eval('.lgpub .lgr',e=>e.map(x=>x.textContent.replace(/\s+/g,' ').trim()));ok(pr.length===2&&/குயில் #333 🌸/.test(pr[0])&&/மல்லிகை #482/.test(pr[1]),'A: group board with names + 🌸 for last week top 3: '+JSON.stringify(pr));
ok(!/Karthi/.test(pt)&&!pt.includes('@'),'public board shows no real name or email');
ok(!/🏅|🌱/.test(pt),'no best-week / move-up note yet');
await A.evaluate(()=>{const s=JSON.parse(localStorage['padippu.v1']);s.game.d['2026-11-02']=20;s.lg.at=0;localStorage['padippu.v1']=JSON.stringify(s)});DB.lg[ID.A+WK()].pulli=70;
await A.reload();await A.waitForTimeout(1200);await A.click('[data-pltab="l"]');await A.waitForSelector('.lgpub .lgl');await A.waitForTimeout(1500);pt=await A.textContent('.lgpub');
ok(pt.includes('🏅')&&pt.includes('🌱'),'best-week note (55 > 20) and quiet move-up note (70 ≥ 60) shown');
await A.click('#lgPub');await A.waitForSelector('[data-lgpn="21"]');await A.screenshot({path:'/tmp/claude-0/s/643846759898/scratchpad/pub3.png'});const ow=await A.evaluate(()=>[...document.querySelectorAll('.lgpick button')].filter(b=>b.scrollWidth>b.clientWidth+1).map(b=>b.textContent+b.scrollWidth+'/'+b.clientWidth).join());ok(!ow,'name picker: no name cut off ('+ow+')');await A.click('[data-lgpn="27"]');await A.waitForTimeout(500);ok(DB.pub[ID.A].nm===27&&(await A.textContent('.lgpub')).includes('மீன்கொத்தி #482'),'A: name changed, number kept');
await A.click('#lgPubOut');await A.waitForSelector('[data-lgpubbye]');await A.click('[data-lgpubbye]');await A.waitForTimeout(500);
ok(!DB.pub[ID.A]&&!(await A.$('.lgpub .lgl'))&&!!(await A.$('#lgPub')),'A: left the public league; join card is back, circles stay: '+(await A.$$('.lgb')).length);
const w=await A.evaluate(()=>document.documentElement.scrollWidth);ok(w<=390,'no sideways scroll ('+w+')');
await A.screenshot({path:'/tmp/claude-0/s/643846759898/scratchpad/lg.png',fullPage:true});
ok(!A.errs.length&&!B.errs.length,'no page errors '+JSON.stringify(A.errs.concat(B.errs)));
await b.close();console.log(fails?`FAILED ${fails}`:'ALL OK');process.exit(fails?1:0)})();
