/* கல்வியே துணை · Study Buddy — offline-first PWA. All data stays on this phone (localStorage key padippu.v1). */
'use strict';
(()=>{
/* ---------- Storage (same key as the first version, so saved data keeps working) ---------- */
const KEY='padippu.v1',QV=2,REPO='karthitv89/learning-buddy',APPV='2.42.0';
/* ---------- Health logs: anonymous error reports so problems can be found and fixed (no names, no answers, no study data) ---------- */
const HL={url:'https://gsszlmvuxmdpunyidgpk.supabase.co',key:'sb_publishable_64vuQTrtyEbzrjPMH5PYnw_NFJtLM8Y',q:[],seen:{},cr:[]};
const DEV=(()=>{try{let d=localStorage.getItem('padippu.dev');if(!/^[a-z0-9]{10,24}$/.test(d||'')){d=Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>'abcdefghijkmnpqrstuvwxyz23456789'[b%32]).join('');localStorage.setItem('padippu.dev',d)}return d}catch(e){return 'nostorage00'}})();
const crumb=t=>{HL.cr.push([Math.round(performance.now()/1e3),String(t).slice(0,60)]);if(HL.cr.length>25)HL.cr.shift()};
const uaS=()=>{const u=navigator.userAgent,b=/SamsungBrowser/.test(u)?'Samsung':/EdgA?\//.test(u)?'Edge':/Firefox\//.test(u)?'Firefox':/CriOS|Chrome\//.test(u)?'Chrome':/Safari\//.test(u)?'Safari':'Other',a=/Android ([\d.]+)/.exec(u),i=/OS (\d+)[_.]/.exec(u);
 let m='web';try{if(matchMedia('(display-mode: standalone)').matches)m='app'}catch(e){}return `${b} ${a?'Android'+a[1]:i?'iOS'+i[1]:/Windows/.test(u)?'Windows':/Mac OS/.test(u)?'Mac':/Linux/.test(u)?'Linux':'other'} ${m}`.slice(0,80)};
const fpOf=t=>{t=t.replace(/\d+/g,'#').replace(/https?:\/\/[^\s)]+?\/(?=[^/\s)]*(\s|\)|:|$))/g,'');let h=5381;for(const c of t)h=Math.imul(h,33)^c.charCodeAt(0);return 'e'+(h>>>0).toString(36)};
const hlLive=()=>!/\.test$/.test(location.hostname)||localStorage.getItem('padippu.logtest')==='1';   // tests never write to the real log
const hlOff=()=>{try{return JSON.parse(localStorage.getItem('padippu.v1')||'{}').settings.noLog===true}catch(e){return false}};
function logIt(lvl,kind,msg,stack,ctx,contact){try{
 if(lvl!=='user'&&hlOff())return;msg=String(msg||'?').slice(0,600);stack=stack?String(stack).slice(0,3000):null;
 const fp=lvl==='user'?'u'+Date.now().toString(36)+DEV.slice(0,4):fpOf(kind+':'+msg+'|'+(stack||'').split('\n').slice(0,3).join('|'));
 const old=HL.q.find(e=>e.fp===fp);if(old){old.n=Math.min(1000,old.n+1);return}if(HL.seen[fp]&&lvl!=='user')return;HL.seen[fp]=1;
 HL.q.push({lvl,kind,msg,stack,fp,n:1,dev:DEV,app_v:APPV,ua:uaS(),view:(location.hash||'#today').slice(0,40),crumbs:HL.cr.slice(-(lvl==='user'?25:15)),ctx:Object.assign({on:navigator.onLine,t:new Date().toISOString().slice(0,16)},ctx||{}),contact:contact||undefined});
 if(HL.q.length>30)HL.q.shift();try{localStorage.setItem('padippu.logq',JSON.stringify(HL.q))}catch(e){}
 clearTimeout(HL.tm);HL.tm=setTimeout(hlFlush,lvl==='user'?0:4000)}catch(e){}}
try{HL.q=JSON.parse(localStorage.getItem('padippu.logq')||'[]').slice(-30)}catch(e){HL.q=[]}
async function hlFlush(){if(!HL.q.length||!navigator.onLine||HL.busy||!hlLive())return;HL.busy=1;const b=HL.q.slice(0,20);
 try{const r=await fetch(HL.url+'/rest/v1/rpc/lb_log',{method:'POST',keepalive:true,headers:{apikey:HL.key,'Content-Type':'application/json'},body:JSON.stringify({p:b})});
  if(r.ok){HL.q=HL.q.slice(b.length);localStorage.setItem('padippu.logq',JSON.stringify(HL.q))}}catch(e){}HL.busy=0}
async function hlPing(){try{const d=new Date(Date.now()+5.5*3600e3).toISOString().slice(0,10);if(localStorage.getItem('padippu.pd')===d||!navigator.onLine||hlOff()||!hlLive())return;
 const r=await fetch(HL.url+'/rest/v1/rpc/lb_ping_dev',{method:'POST',headers:{apikey:HL.key,'Content-Type':'application/json'},body:JSON.stringify({p_dev:DEV,p_v:APPV,p_ua:uaS()})});if(r.ok)localStorage.setItem('padippu.pd',d)}catch(e){}}
addEventListener('error',e=>{if(e.target&&e.target!==window&&e.target.tagName){const t=e.target;return logIt('warn','res',`${t.tagName} failed: ${(t.src||t.href||'').replace(/^https?:\/\/[^/]+/,'').slice(0,200)}`)}
 logIt('error','js',e.message,e.error&&e.error.stack,{at:(e.filename||'').replace(/^https?:\/\/[^/]+/,'')+':'+e.lineno+':'+e.colno})},true);
addEventListener('unhandledrejection',e=>{const r=e.reason;if(r&&r.name==='AbortError')return;logIt('error','promise',r&&r.message||String(r),r&&r.stack)});
addEventListener('online',()=>hlFlush());document.addEventListener('visibilitychange',()=>{if(document.hidden)hlFlush()});
setTimeout(()=>{hlFlush();hlPing();stFlush();stView()},6000);
/* owner 2026-12-30: anonymous learning counts for the admin page (no names, no sign-in id; off with settings.noLog) */
const ST={q:[],busy:0,tm:0};try{ST.q=JSON.parse(localStorage.getItem('padippu.stq')||'[]').slice(-400)}catch(e){ST.q=[]}
function stPush(...es){try{if(hlOff())return;ST.q.push(...es);if(ST.q.length>400)ST.q.splice(0,ST.q.length-400);localStorage.setItem('padippu.stq',JSON.stringify(ST.q));clearTimeout(ST.tm);ST.tm=setTimeout(stFlush,5000)}catch(e){}}
async function stFlush(){if(!ST.q.length||!navigator.onLine||ST.busy||!hlLive()||hlOff())return;ST.busy=1;const b=ST.q.slice(0,80);
 try{const r=await fetch(HL.url+'/rest/v1/rpc/lb_stat',{method:'POST',keepalive:true,headers:{apikey:HL.key,'Content-Type':'application/json'},body:JSON.stringify({p_dev:DEV,p:b})});
  if(r.ok){ST.q=ST.q.slice(b.length);localStorage.setItem('padippu.stq',JSON.stringify(ST.q));if(ST.q.length)ST.tm=setTimeout(stFlush,4000)}}catch(e){}ST.busy=0}
const stBank=id=>{const p=String(id).split('-')[0];return /^\d+$/.test(p)?'tamil':p==='tn'?'tnpsc':p};
function stQuiz(z,fin){try{if(!z||z.stSent)return;const ans=z.items.filter(x=>x.pick!=null);if(!fin&&!ans.length)return;z.stSent=1;
 const es=ans.filter(x=>!x.rd).slice(0,60).map(x=>({e:'a',q:x.q.id,j:x.opts[x.pick].j??x.q.o.indexOf(x.opts[x.pick].t),ok:!!x.opts[x.pick].c}));
 if(fin&&z.mode==='ex')for(const x of z.items)if(x.pick==null&&es.length<70)es.push({e:'a',q:x.q.id,j:-1,ok:false});
 const c={};for(const x of z.items){const b=stBank(x.q.id);c[b]=(c[b]||0)+1}const bk=Object.keys(c).sort((a,b)=>c[b]-c[a])[0];
 es.push({e:'t',k:(z.mk?'mk':z.gm?'gm':z.mode||'x').slice(0,10),f:!!fin,a:ans.length,i:Math.max(0,z.i|0)});if(bk)es.push({e:'v',k:('bank-'+bk).slice(0,24)});stPush(...es)}catch(e){}}
function stView(){try{const v=(location.hash||'#today').slice(1).split(/[/?&=]/)[0].toLowerCase().replace(/[^a-z0-9_-]/g,'').slice(0,18)||'today',d=new Date(Date.now()+5.5*3600e3).toISOString().slice(0,10),s=JSON.parse(localStorage.getItem('padippu.stv')||'{}');
 if(s.d!==d){s.d=d;s.v={}}if(s.v[v])return;s.v[v]=1;localStorage.setItem('padippu.stv',JSON.stringify(s));stPush({e:'v',k:'page-'+v})}catch(e){}}
addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')stFlush()});
const DEF={settings:{name:'',goal:60,wS:'07:00',wE:'21:00',wEvery:45,exam:'TNPSC Group 4',examDate:'',sound:true,sm:'',lang:'',ob:false,tpl:'home',gh:'',mot:{}},
 sched:null,days:{},commitAt:'',pledge:'',hist:[],wrong:{},first:'',qv:0,filt:{},exams:[],ups:{},seenV:''};
let st;try{st=Object.assign({},DEF,JSON.parse(localStorage.getItem(KEY)||'{}'));st.settings=Object.assign({},DEF.settings,st.settings)}catch(e){st=JSON.parse(JSON.stringify(DEF))}
if(!st.settings.sm)st.settings.sm=st.settings.sound===false?'mute':'voice';
if(st.qv!==QV){st.wrong={};st.qv=QV}   // question ids changed with the new 1000+ bank
if(!st.filt)st.filt={};
st.exams=st.exams||[];st.ups=st.ups||{};
{const S=st.settings;if(S.wN==null){const old=S.wS==='07:00'&&S.wE==='21:00'&&(+S.wEvery||45)===45;S.wN=old?8:Math.max(1,Math.min(20,oldSlots(S).length))}if(S.wOn==null)S.wOn=true}   // v2.15: glasses a day instead of 'every N minutes' (old default rang 19 times)
st.settings.mot=Object.assign({tone:'kind',rate:true,badge:true,pen:true,share:false,buddy:''},st.settings.mot||{});
const MOT=()=>st.settings.mot;
if(st.idv!==3){const mig=o=>{const r={};for(const k in o||{})r[/^\d+$/.test(k)?'6-'+k:k]=o[k];return r};st.wrong=mig(st.wrong);st.reps=mig(st.reps);st.idv=3}   // ids are now "<standard>-<n>"
const EN=()=>st.settings.lang==='en';
const TS={xs:.7,ss:.8,s:.9,m:1,l:1.15},TSO=['xs','ss','s','m','l'],tsK=()=>TS[st.settings.ts]?st.settings.ts:'s',tsApply=()=>document.documentElement.style.setProperty('--ts',TS[tsK()]);
const pad=n=>String(n).padStart(2,'0');
const dk=(d=new Date())=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const hm=(d=new Date())=>pad(d.getHours())+':'+pad(d.getMinutes());
const toM=t=>{const[a,b]=String(t).split(':').map(Number);return a*60+b};
const fromM=m=>{m=((m%1440)+1440)%1440;return pad(Math.floor(m/60))+':'+pad(m%60)};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mtfP=s=>{s=String(s);if(!/பொருத்து|match/i.test(s))return null;const re=/(^|[\s:|–—-])(?:\(?([a-eA-E]|iv|v|i{1,3})\)|([அஆஇஈஉ])\)|([1-5])\.(?=\s))/g,m=[];let x;
 while((x=re.exec(s)))m.push({i:x.index+x[1].length,e:re.lastIndex,k:x[2]||x[3]||x[4],r:!!x[4]});
 const L=[],R=[];m.forEach((t,j)=>{const v=s.slice(t.e,j+1<m.length?m[j+1].i:s.length).replace(/[\s|–—-]+$/,'').trim();(t.r?R:L).push([t.k,v])});
 while(L.length&&!L[L.length-1][1])L.pop();
 if(L.length<3||R.length<L.length||R.length>L.length+1||[...L,...R].some(a=>!a[1])||R.some((a,i)=>+a[0]!==i+1))return null;
 const hl=s.slice(0,m[0].i).trim().split('\n');let hd=null;if(hl.length>1&&hl[hl.length-1].includes('|'))hd=hl.pop().split('|').map(t=>t.trim());
 else{const z=L[L.length-1],k=z[1].indexOf('\n');if(k>0&&hl.length>1&&!/\n/.test(L[0][1])){hd=[hl.pop().trim(),z[1].slice(k+1).trim()];z[1]=z[1].slice(0,k).trim()}}
 return {head:hl.join('\n').trim(),hd,L,R}};
const qH=(q,c)=>{const m=mtfP(q.q);if(!m)return `<p class="${c}${q.p?' pl':''}">${esc(q.q)}</p>`;const lb=k=>/^[a-z]|^i|^v/i.test(k)?`(${k})`:k+')',n=Math.max(m.L.length,m.R.length);
 return `${m.head?`<p class="${c} pl mtq">${esc(m.head)}</p>`:''}<div class="mtf" role="table">${m.hd?`<div class="mh" role="row"><span role="columnheader">${esc(m.hd[0])}</span><span role="columnheader">${esc(m.hd[1]||'')}</span></div>`:''}${Array.from({length:n},(_,i)=>{const l=m.L[i],r=m.R[i];return `<div role="row"><span role="cell">${l?`<b>${esc(lb(l[0]))}</b> ${esc(l[1])}`:''}</span><span role="cell">${r?`<b>${r[0]}.</b> ${esc(r[1])}`:''}</span></div>`}).join('')}</div>`};
const day=(k=dk())=>st.days[k]||(st.days[k]={min:0,water:0,tests:0,done:[],snooze:0,al:[]});
const $=id=>document.getElementById(id);
let snapT=0;
const saveLocal=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
const save=()=>{st.mtime=Date.now();saveLocal();clearTimeout(snapT);snapT=setTimeout(snap,800);if(typeof syncSoon==='function')syncSoon()};
if(!st.first)st.first=dk();

/* ---------- Schedule templates (user picks one, then edits times freely) ---------- */
const TPL={
 home:{ta:[['05:30','எழுந்து 1 டம்ளர் தண்ணி'],['08:00','வீட்டு வேலை முடிவு – 2 நிமிஷம் உட்காரு'],['08:10','படிப்பு அமர்வு 1 – புதிய பாடம்'],['11:00','குழந்தையை பள்ளியிலிருந்து கூட்டி வர'],['14:30','படிப்பு அமர்வு 2 – பயிற்சி test'],['21:00','இன்றைய மறுபார்வை – தவறியவை']],
  en:[['05:30','Wake up – 1 glass of water'],['08:00','Housework done – sit for 2 minutes'],['08:10','Study session 1 – new lesson'],['11:00','Pick up child from school'],['14:30','Study session 2 – practice test'],['21:00','Evening review – wrong answers']]},
 work:{ta:[['05:30','எழுந்து 1 டம்ளர் தண்ணி'],['05:45','படிப்பு அமர்வு 1 – புதிய பாடம்'],['08:30','வேலைக்குப் புறப்பாடு'],['13:15','மதிய இடைவேளை – 10 கேள்வி test'],['19:30','படிப்பு அமர்வு 2 – மறுபார்வை'],['21:30','தவறிய கேள்விகள் மட்டும்']],
  en:[['05:30','Wake up – 1 glass of water'],['05:45','Study session 1 – new lesson'],['08:30','Leave for work'],['13:15','Lunch break – 10-question test'],['19:30','Study session 2 – revision'],['21:30','Wrong answers only']]},
 full:{ta:[['05:30','எழுந்து 1 டம்ளர் தண்ணி'],['06:00','படிப்பு அமர்வு 1 – புதிய பாடம்'],['09:30','படிப்பு அமர்வு 2 – இலக்கணம்'],['12:00','பயிற்சி test'],['15:00','படிப்பு அமர்வு 3 – திருக்குறள்'],['18:00','மாதிரி தேர்வு – 50 கேள்வி'],['21:00','இன்றைய மறுபார்வை – தவறியவை']],
  en:[['05:30','Wake up – 1 glass of water'],['06:00','Study session 1 – new lesson'],['09:30','Study session 2 – grammar'],['12:00','Practice test'],['15:00','Study session 3 – Thirukkural'],['18:00','Mock exam – 50 questions'],['21:00','Evening review – wrong answers']]}};
const mkSched=k=>TPL[k][EN()?'en':'ta'].map((r,i)=>({id:k+i,t:r[0],l:r[1]}));
if(!st.sched)st.sched=mkSched('home');
const lbl=x=>{const m=/^(d|home|work|full)(\d+)$/.exec(String(x.id));if(m){const T=TPL[m[1]==='d'?'home':m[1]],i=+m[2];if(T.ta[i]&&(x.l===T.ta[i][1]||x.l===T.en[i][1]))return T[EN()?'en':'ta'][i][1]}return x.l};
const isStudy=s=>/படிப்பு|உட்கா|மறுபார்வை|test|தேர்வு|கேள்வி|study|sit|review|exam|question|wrong|தவறிய/i.test(lbl(s));

/* ---------- Words ---------- */
const W={
 app:['கல்வியே துணை','Study Buddy'],hello:['வணக்கம், ','Hello, '],
 exSet:['🎯 தேர்வு நாளைச் சேர்க்க','🎯 Add your exam date'],
 exLeft:['இன்னும் {n} நாள்','{n} days left'],exTom:['நாளை தேர்வு!','Exam tomorrow!'],exToday:['இன்று தேர்வு! வாழ்த்துகள் 🌟','Exam today! All the best 🌟'],exPast:['தேர்வு முடிந்தது. அடுத்த தேர்வு நாளை அமைக்கலாம்.','The exam is over. You can set your next exam date.'],
 exFar:['நிதானமாக, ஆனால் தினமும் கொஞ்சம். ஒவ்வொரு நாளும் சேரும்.','Calm and steady: a little every day adds up.'],exMid:['வாரம் ஒரு மாதிரித் தேர்வு எழுதுங்கள்; தவறியவற்றைத் திருப்புங்கள்.','One mock test a week, and revise what you missed.'],
 exNear:['இப்போ புதியது வேண்டாம்: மாதிரித் தேர்வு + திருப்புதல் மட்டும்.','No new topics now: mock tests and revision only.'],exWk:['இந்த வாரம்: {n} வினாக்கள்','This week: {n} questions'],
 nav:[['இன்று','தேர்வு','ஆட்டம்','திட்டம்','அமைப்பு'],['Today','Test','Play','Schedule','Settings']],
 teacher:['டீச்சர்','Teacher'],strict:['(கண்டிப்பா)','(strict)'],
 sit:['உட்காரு – 2 நிமிஷம் மட்டும்','Sit down – just 2 minutes'],
 mins:['நிமிடம்','minutes'],glasses:['டம்ளர்','glasses'],streak:['நாள் தொடர்ச்சி','day streak'],
 drank:['💧 தண்ணி குடிச்சேன் +1','💧 I drank water +1'],toTest:['தேர்வு எழுது →','Take a test →'],
 next:['அடுத்தது','Up next'],dayDone:['இன்றைய அட்டவணை முடிஞ்சது.','Today\'s schedule is done.'],
 openNote:['App திறந்திருக்கும்போது மட்டும் இங்கே சத்தம் வரும். Phone மூடியிருந்தாலும் நினைவூட்ட, அமைப்பு-ல “Phone-ல reminder ஆன் பண்ணு”.','The app can only ring while it is open. For reminders when it is closed, go to Settings → “Turn on phone reminders”.'],
 recommitT:['ஒரு வாரம் ஆச்சு – மறுபடியும் உறுதிமொழி','One week done – renew your promise'],firstT:['முதல் உறுதிமொழி','Your first promise'],
 recommitP:['முதல் வாரம் எல்லாருக்கும் உற்சாகம் இருக்கும். இரண்டாவது வாரம் தான் உண்மையான சோதனை. Alarm-ஐ off பண்ணிட்டு விட்டுடாதீங்க.','Everyone is excited in week one. Week two is the real test. Don\'t switch the alarms off and drift away.'],
 firstP:['ஏன் படிக்கிறீங்கன்னு ஒரு வரில எழுதுங்க. சோம்பல் வரும்போது இத படிப்பீங்க.','Write in one line why you are studying. You will read it when laziness comes.'],
 lastPledge:['போன தடவை எழுதியது:','Last time you wrote:'],pledgePh:['எ.கா.: அரசு வேலை வாங்கி என் குடும்பத்துக்கு நிம்மதி தருவேன்','e.g. I will get a government job and give my family security'],
 commit:['உறுதி செய்கிறேன்','I promise'],committed:['உறுதிமொழி பதிவு. 7 நாள் கழித்து மறுபடி கேட்பேன்.','Promise saved. I will ask again in 7 days.'],
 niceWater:['நல்லது! 💧 ','Good! 💧 '],
 testTitle:['தமிழ் – இயல் 1','Tamil – Unit 1'],testSub:['6ஆம் வகுப்பு (சமச்சீர்) · {n} கேள்விகள் · TNPSC மாதிரி','6th std (Samacheer) · {n} questions · TNPSC style'],
 section:['பகுதி','Section'],all:['எல்லாம்','All'],practice:['பயிற்சி (உடனே விடை)','Practice (instant answers)'],exam:['Exam – 20 கேள்வி, 15 நிமிடம்','Exam – 20 questions, 15 min'],
 wrongOnly:['தவறியவை மட்டும்','Wrong ones only'],recent:['சமீபத்திய மதிப்பெண்கள்','Recent scores'],pr:['பயிற்சி','Practice'],
 qNote:['கேள்விகள் 6ஆம் வகுப்பு தமிழ் பாடநூல் இயல் 1-ஐ அடிப்படையாகக் கொண்டவை. சந்தேகம் இருந்தால் பாடநூலுடன் சரிபார்க்கவும்.','Questions are based on the 6th std Tamil textbook, Unit 1, and stay in Tamil because this is the Tamil paper. If in doubt, check the textbook.'],
 right:['✔ சரி!','✔ Correct!'],correctIs:['✘ சரியான விடை: ','✘ Correct answer: '],prev:['← முந்தைய','← Back'],nx:['அடுத்து →','Next →'],fin:['முடி','Finish'],quit:['விடு','Quit'],
 r90:['அருமை! இந்த இயல் உங்க கைல இருக்கு. நாளைக்கு அடுத்த பகுதி.','Excellent! You own this unit. Next part tomorrow.'],
 r70:['நல்ல முயற்சி. தவறியவைய இன்னொரு தடவை பாருங்க – 90 தாண்டிடலாம்.','Good effort. Review the wrong ones once more – you can cross 90.'],
 rLow:['பயப்பட வேண்டாம். இது பயிற்சிதான். பாடத்த ஒரு தடவை வாசிச்சிட்டு மறுபடி எழுதுங்க.','Don\'t worry, this is practice. Read the lesson once and try again.'],
 wrongs:['தவறியவை','Missed questions'],you:['நீங்க','you'],noAns:['விடை இல்லை','no answer'],none:['ஒன்றுமில்லை! 🎉','None! 🎉'],again:['மறுபடி','Again'],
 planT:['இன்றைய அட்டவணை','Today\'s schedule'],planSub:['டிக் போட்டா முடிஞ்சதா கணக்கு. நேரத்தையும் வேலையையும் மாத்தலாம்.','Tick to mark done. Add or remove tasks any time.'],
 addT:['புதிய வேலை சேர்','Add a task'],addPh:['எ.கா.: குழந்தையை கூட்டி வர','e.g. Pick up child'],add:['சேர்','Add'],needBoth:['நேரமும் வேலையும் எழுதுங்க','Enter a time and a task'],
 added:['சேர்த்தாச்சு. Phone reminder-க்கு அமைப்பில் மறுபடி calendar கோப்பு எடுங்க.','Added. Download the calendar file again in Settings to update phone reminders.'],
 remT:['📲 Phone-ல reminder ஆன் பண்ணு','📲 Turn on phone reminders'],
 remP:['App மூடியிருந்தாலும் phone அலர்ட் அடிக்க, உங்க phone calendar-ல சேர்க்கணும். உங்க அமைப்புகளை வச்சு உருவாகும்: தண்ணி ({w} தடவை), அட்டவணை ({s}), ஞாயிறு உறுதிமொழி.','To get alerts even when the app is closed, add them to your phone calendar. Built from your own settings: water ({w} times), schedule ({s}), Sunday promise check.'],
 ics:['Calendar கோப்பு பதிவிறக்கு (.ics)','Download calendar file (.ics)'],icsNote:['பதிவிறக்கிய கோப்பைத் திறந்தால் phone calendar-ல எல்லாம் ஒரே தடவையில் சேரும்.','Open the downloaded file and your phone calendar adds everything at once.'],
 icsNo:['இந்த பார்வையில் கோப்பு பதிவிறக்கம் இல்லை – கீழே உள்ள Google Calendar இணைப்புகளைப் பயன்படுத்துங்க.','Downloads are not available here – use the Google Calendar links below.'],
 gcal:['அல்லது Google Calendar-ல ஒவ்வொன்றாகச் சேர்','Or add them one by one to Google Calendar'],addLink:['சேர் →','Add →'],
 me:['என்னைப் பற்றி','About me'],name:['பெயர்','Name'],goal:['தினசரி படிப்பு இலக்கு (நிமிடம்)','Daily study goal (minutes)'],examL:['தேர்வு','Exam'],examD:['தேர்வு தேதி (தெரிந்தால்)','Exam date (if known)'],
 waterT:['தண்ணி நினைவூட்டல்','Water reminders'],wOnL:['தண்ணி நினைவூட்டல் வேணும்','Remind me to drink water'],wNL:['ஒரு நாளைக்கு எத்தனை டம்ளர்?','Glasses a day'],wGap:['{n} தடவை · ஒவ்வொரு {g}க்கு ஒருமுறை','{n} times · about every {g}'],wOffP:['தண்ணி நினைவூட்டல் நிறுத்தப்பட்டுள்ளது. வேணும்னா மேலே ஆன் பண்ணுங்க.','Water reminders are off. Switch them on above any time.'],wDoc:['🩺 பொதுவாக மருத்துவர்கள் சொல்வது: பெரியவர்களுக்கு ஒரு நாளைக்கு சுமார் 8 டம்ளர் (2 – 2.5 லிட்டர்) போதும். வெயில், கடின வேலை, உடற்பயிற்சி இருந்தா கொஞ்சம் அதிகம். சிறுநீரகம், இதயம் தொடர்பான நோய் இருந்தா உங்க மருத்துவர் சொல்லும் அளவைப் பின்பற்றுங்க.','🩺 The usual advice: about 8 glasses (2 – 2.5 litres) a day is enough for most adults; a little more in hot weather, hard work or exercise. If you have kidney or heart problems, follow the amount your doctor gives you.'],obWaterT:['💧 தண்ணி நினைவூட்டல்','💧 Water reminders'],obWaterP:['படிக்கும்போது தண்ணி குடிக்க மறந்துடுவோம். எத்தனை தடவை நினைவூட்டணும்?','It is easy to forget water while studying. How often should I remind you?'],wYes:['வேணும்','Yes, remind me'],wNo:['வேண்டாம்','No thanks'],from:['தொடக்கம்','From'],to:['முடிவு','To'],every:['இடைவெளி (நிமிடம்)','Every (minutes)'],
 sound:['App திறந்திருக்கும்போது சத்தம் + அலர்ட்','Sound + alert while the app is open'],save:['சேமி','Save'],saved:['சேமிச்சாச்சு','Saved'],
 icsOk:['கோப்பைத் திறந்து “Add/சேர்” அழுத்துங்க','Open the file and tap “Add”'],icsFail:['பதிவிறக்கம் நடக்கல – கீழே உள்ள Google Calendar இணைப்புகளைப் பயன்படுத்துங்க','Download did not happen – use the Google Calendar links below'],
 waterAl:['தண்ணி குடிங்க 💧','Drink water 💧'],waterBody:['ஒரு டம்ளர். இப்போவே.','One glass. Right now.'],timeUp:['நேரம் ஆச்சு: ','It\'s time: '],
 drankBtn:['குடிச்சிட்டேன் +1','Done +1'],startBtn:['சரி, ஆரம்பிக்கிறேன்','OK, starting'],later:['5 நிமிஷம் கழித்து','In 5 minutes'],says:['டீச்சர் சொல்றாங்க','Teacher says'],
 later1:['சரி, 5 நிமிஷம். ஆனா நான் திரும்ப வருவேன்.','Fine, 5 minutes. But I will be back.'],
 later3:['மூணாவது தடவை தள்ளிப் போடுறீங்க. 5 நிமிஷம் தான் – அப்புறம் தப்பிக்க முடியாது!','Third time you are pushing it. 5 minutes only – then no escape!'],
 sat:['உட்கார்ந்தாச்சு! 👏','You sat down! 👏'],focusT:['படிப்பு நேரம்','Study time'],brkT:['சின்ன ஓய்வு','Short break'],
 warmL:['2 நிமிஷம் மட்டும். புத்தகத்த திறந்து முதல் பக்கத்த படிங்க.','Just 2 minutes. Open the book and read the first page.'],
 focusL:['கவனம் – 25 நிமிஷம். Phone-ஐ கவிழ்த்து வைங்க.','Focus – 25 minutes. Turn your phone face down.'],brkL:['ஓய்வு – எழுந்து நடங்க, தண்ணி குடிங்க.','Break – stand up, walk, drink water.'],
 stop:['நிறுத்து','Stop'],seeT:['பாத்தீங்களா? உட்கார்ந்துட்டீங்க!','See? You sat down!'],seeP:['இப்போ ஓட்டம் வந்துடுச்சு. இன்னும் 25 நிமிஷம் போலாமா?','Now you have momentum. Shall we go 25 more minutes?'],
 go:['போலாம்!','Let\'s go!'],enough:['இன்னைக்கு இது போதும்','That\'s enough today'],
 early:['பாதியில நிறுத்திட்டீங்க. அடுத்த தடவை 25-ம் முடிச்சிடுவோம்.','You stopped halfway. Next time we finish all 25.']
};
Object.assign(W,{
 goalRing:['இன்றைய இலக்கு','Today\'s goal'],waterT2:['தண்ணி','Water'],ofGl:['{a} / {b} டம்ளர்','{a} of {b} glasses'],
 minsOf:['{a} / {b} நிமிடம்','{a} of {b} min'],streakN:['{n} நாள் தொடர்ச்சி','{n}-day streak'],testsN:['{n} test இன்று','{n} tests today'],
 sitSub:['சோம்பலை வெல்ல ஒரே வழி','The one trick that beats laziness'],
 modes:['தேர்வு முறை','Choose a mode'],prD:['ஒவ்வொரு கேள்விக்கும் உடனே விடை + விளக்கம்','Instant answer and explanation each time'],
 exD:['TNPSC மாதிரி – நேரம், கடைசியில் மார்க்','TNPSC style – timed, score at the end'],wrD:['முன்பு தவறிய கேள்விகள் மட்டும்','Only questions you got wrong before'],
 noWrong:['இன்னும் தவறியவை இல்லை','Nothing wrong yet'],cont:['தொடர் →','Continue →'],
 dateFmt:['ta-IN','en-IN'],prefs:['விருப்பங்கள்','Preferences'],
 testTitle:['TNPSC தேர்வுப் பயிற்சி','TNPSC exam practice'],
 mkT:['ஞாயிறு சவால்','Sunday Challenge'],close:['மூடு','Close'],
 winOther:['🔕 Reminder வேற ஒரு window-ல அடிக்குது. இங்கே சத்தம் வராது.','🔕 Reminders ring in another window of this app. This one stays quiet.'],winHere:['இங்கே அடிக்கட்டும்','Ring here'],
 instUse:['📲 App-ஐ install பண்ணிட்டீங்க! Home screen-ல இருக்கிற App-ஐ திறங்க – reminder அங்கே தான் அடிக்கும்.','📲 You installed the app! Open it from your home screen – reminders ring there, not in this tab.'],instHere:['இங்கேயே பயன்படுத்து','Use here anyway'],toTests:['தேர்வுகள்','Tests'],
 atN:['🔁 {n} முறை','🔁 {n}×'],atLast:['கடைசி','last'],atBest:['சிறந்தது','best'],atNone:['இன்னும் எழுதவில்லை','Not taken yet'],atHist:['📊 முயற்சிகள்','📊 Attempts'],
 atThis:['இந்தத் தேர்வு','This test'],atNo:['{n}வது முயற்சி','Attempt {n}'],atUp:['கடந்த முறையை விட +{d} 🚀 மீண்டும் மீண்டும் எழுதுவதுதான் மனதில் பதியும் வழி!','+{d} since last time 🚀 Repeating is how it sticks!'],
 atSame:['கடந்த முறை போலவே – அடுத்த முறை ஒரு படி மேலே!','Same as last time – one step higher next time!'],atDown:['இந்த முறை {d} குறைவு – பரவாயில்லை, தவறியவற்றைப் பார்த்துவிட்டு மீண்டும்!','{d} lower this time – fine, review the misses and go again!'],
 atFirst:['முதல் முயற்சி! இதே தேர்வை மீண்டும் எழுதி முன்னேற்றத்தைப் பாருங்கள்.','First attempt! Take it again later and watch yourself improve.'],atTrend:['முன்னேற்றம்','Progress'],
 hlT:['உதவி & பிரச்சனைகள்','Help & problems'],hlP:['ஏதாவது சரியாக வேலை செய்யவில்லையா? சொல்லுங்கள் – நாங்கள் சரி செய்கிறோம்.','Something not working? Tell us – we will fix it.'],hlBtn:['பிரச்சனையைச் சொல்லுங்கள்','Report a problem'],
 hlLog:['பிழை அறிக்கைகளை அனுப்பு','Send error reports'],hlLogD:['பெயர், பதில்கள் எதுவும் இல்லை – பிழை விவரம் மட்டும்','No name or answers – only what went wrong'],hlDev:['உங்கள் சாதனக் குறியீடு','Your device code'],
 hlSh:['🛟 என்ன நடந்தது?','🛟 What happened?'],hlPh:['உதா: “தேர்வு முடிந்ததும் திரை வெறுமையாக உள்ளது”','e.g. “After the test the screen goes blank”'],hlC:['தொடர்புக்கு (விருப்பம்) – மின்னஞ்சல் / போன்','Contact (optional) – email / phone'],
 hlSendB:['அனுப்பு','Send'],hlOk:['நன்றி! உங்கள் செய்தி கிடைத்தது. சரிசெய்ததும் புதிய பதிப்பில் வரும் 🙏','Thanks! We got it. The fix will come in an update 🙏'],hlNo:['இன்னும் கொஞ்சம் விவரம் எழுதுங்கள்','Please write a little more'],hlOff:['இணையம் இல்லை – இணைந்ததும் தானாக அனுப்பப்படும்','Offline – it will be sent when you are back online'],
 bmAdd:['⭐ சேமித்தேன் – “சேமித்தவை”யில் மீண்டும் பார்க்கலாம்','⭐ Saved – find it again in “Saved”'],bmDel:['சேமிப்பிலிருந்து நீக்கினேன்','Removed from Saved'],bmBtn:['இந்த வினாவைச் சேமி','Save this question'],
 bmT:['⭐ சேமித்தவை','⭐ Saved questions'],bmD:['நீங்கள் குறித்து வைத்த கடினமான வினாக்கள்','The tricky ones you starred'],bmNone:['வினாவில் ☆ தட்டி சேமிக்கலாம்','Tap ☆ on any question to keep it'],
 mapBtn:['வினா வரைபடம்','Question map'],mapT:['🧭 வினா வரைபடம்','🧭 Question map'],mapDone:['பதில்','Answered'],mapLeft:['விடுபட்டது','Not yet'],mapNow:['இப்போது','Now'],
 mapGo:['விடுபட்ட {n} வினாக்களுக்கும் ஒரு வாய்ப்பு கொடுங்கள் – ஒவ்வொன்றும் ஒரு மதிப்பெண்!','{n} still open – each one is a mark waiting for you!'],mapAll:['எல்லாவற்றுக்கும் பதில் அளித்துவிட்டீர்கள் 🎯 ஒருமுறை சரிபார்த்து சமர்ப்பியுங்கள்.','All answered 🎯 Take one look back, then submit.'],
 exT:['பாதியில் நிற்கலாமா?','Stop halfway?'],exP:['{a}/{n} முடிந்தது · {l} மீதம்','{a}/{n} done · {l} left'],exGo:['▶ தொடர்ந்து எழுதுகிறேன்','▶ Keep going'],exSub:['✅ இப்போதே சமர்ப்பி','✅ Submit now'],
 exSubD:['விடுபட்டவை தவறாகக் கணக்கிடப்படும்','Unanswered ones count as wrong'],exLeave:['🚪 சேமிக்காமல் வெளியேறு','🚪 Leave without saving'],exLeaveD:['இந்த முயற்சி எங்கும் பதிவாகாது','This attempt won’t be recorded'],
 exTeach:['இன்னும் கொஞ்சம் தான்! முடித்தால் எங்கே தவறுகிறீர்கள் என்று தெரியும் 💪','Almost there! Finishing shows you exactly where to improve 💪'],exMk:['ஞாயிறு சவாலில் முதல் முயற்சி மட்டுமே கணக்கு – பாதியில் விட்டால் இப்போதைய பதில்களுடன் சமர்ப்பிக்கப்படும்.','In the Sunday Challenge only the first try counts – leaving submits your answers so far.'],
 rsRev:['மறுபார்வை','Review'],rsWeak:['தவறிய பகுதிகளில் {n} புதிய கேள்வி','{n} new questions on the topics you missed'],rsWeakT:['தவறிய பகுதிகள்','Topics you missed'],wkLes:['{s}ஆம் வகுப்பு · இயல் {i}','Std {s} · Lesson {i}'],rsDone:['முடிந்தது','Done'],
 rsOk:['சரி','Right'],rsBad:['தவறு','Wrong'],rsSkip:['விடுபட்டது','Skipped'],rsTime:['நேரம்','Time'],
 rvAll:['எல்லாம்','All'],rvwT:['🔍 முழு மறுபார்வை','🔍 Full review'],rvEmpty:['இந்தப் பிரிவில் எதுவும் இல்லை 🎉','Nothing here 🎉'],rvYou:['உங்கள் பதில்','Your answer'],mkOpenT:['🔔 இப்போது திறந்துள்ளது!','🔔 Open now!'],mkOpenD:['எல்லோருக்கும் அதே 50 வினாக்கள் · 45 நிமி · இரவு 10 மணி வரை','Same 50 questions for everyone · 45 min · until 10 pm'],
 mkGo:['சவாலை ஏற்கிறேன் ⚔️','I accept the challenge ⚔️'],mkNextT:['அடுத்த சவால்: ஞாயிறு காலை 6 மணி','Next challenge: Sunday 6 am'],mkIn:['இன்னும் {t}','in {t}'],mkDH:['{d} நாள் {h} மணி','{d}d {h}h'],mkHM:['{h} மணி {m} நிமி','{h}h {m}m'],
 mkMine:['இந்த வாரம் உங்கள் மதிப்பெண்','Your score this week'],mkBeat:['இந்த வாரம் {b}% பேரை விட அதிகம் 🎯','Better than {b}% of players this week 🎯'],mkUp:['கடந்த வாரத்தை விட +{d} 👏','+{d} from last week 👏'],
 mkSame:['கடந்த வாரம் போலவே – நிலையாக இருக்கீங்க','Same as last week – steady'],mkTough:['இந்த வாரம் கடினம் – பரவாயில்லை. தவறியதைப் பார்த்தால் அடுத்த வாரம் மேலே!','A tough week – that’s okay. Review the misses and climb next week!'],
 mkLow:['ஒவ்வொரு ஞாயிறும் ஒரு படி மேலே. அடுத்த வாரம் இலக்கு: +5','Every Sunday is one step up. Next week’s target: +5'],mkFirst:['முதல் சவால் முடிந்தது! இதுதான் உங்கள் தொடக்கப் புள்ளி.','First challenge done! This is your starting point.'],
 mkPlayers:['{t} பேர் கலந்துகொண்டனர்','{t} players so far'],mkFew:['இன்னும் சிலர் எழுதியதும் ஒப்பீடு தெரியும்','Comparison shows once a few more have played'],mkSolo:['தரவரிசை இல்லாமல் – உங்களுக்கு மட்டும்','No ranking – just for you'],mkCloud:['☁️ Cloud-ல் உள்நுழைந்தால் மற்றவர்களுடன் ஒப்பிடலாம்','☁️ Sign in to Cloud to compare with others'],
 mkRow:['🔥 {k} ஞாயிறு தொடர்ந்து','🔥 {k} Sundays in a row'],mkPB:['🏅 புதிய சாதனை!','🏅 New record!'],mkAgain:['மீண்டும் பயிற்சி (மதிப்பெண் மாறாது)','Practise again (score stays)'],mkLast:['கடந்த சவால்','Last challenge'],
 mkOptT:['தரவரிசையில் சேரலாமா?','Join the weekly ranking?'],mkOptP:['உங்கள் மதிப்பெண் மட்டும் பகிரப்படும் – பெயர் இல்லை, பட்டியல் இல்லை. “நீங்கள் 62% பேரை விட அதிகம்” என்பது போல மட்டும் தெரியும். முதல் முயற்சி மட்டுமே கணக்கில்.','Only your score is shared – no name, no list. You just see something like “better than 62% of players”. Only your first try counts.'],
 mkOptY:['சேர்கிறேன் 🙌','Join 🙌'],mkOptN:['எனக்கு மட்டும்','Just for me'],mkRank:['தரவரிசை','Ranking'],mkOn:['ஆன்','on'],mkOff:['ஆஃப்','off'],
 tnT:['TNPSC முந்தைய வினாக்கள்','TNPSC previous papers'],xbT:['கூடுதல் தமிழ் நூல்கள்','Extra Tamil books'],xbD:['பொதுத் தமிழ் · 3 நூல்கள் · நூல் → பகுதி','General Tamil · 3 books · book → part'],xbP:['TNPSC பொதுத் தமிழுக்கு உதவும் கூடுதல் நூல்களிலிருந்து, பாடத்திட்டத்துக்கு ஏற்ப, முந்தைய வினாக்களின் பாணியில் எங்கள் சொந்த வினாக்கள். இதே வினாக்கள் பொதுத் தமிழ்த் தலைப்புகளிலும் வரும்.','Our own questions from extra books that help with TNPSC General Tamil, following the syllabus and the style of past papers. The same questions also appear under the General Tamil topics.'],xbAll:['எல்லா வினாக்களும்','All questions'],xbCh:['{n} பகுதிகள்','{n} parts'],xbPill:['கூடுதல் நூல்','Extra book'],xbSrc:['ஒவ்வொரு வினாவும் நூலின் வரியுடன் சரிபார்க்கப்பட்டு, வேறொரு AI-ஆல் மீண்டும் சோதிக்கப்பட்டது. சந்தேகம் இருந்தால் பிழை என்று தெரிவியுங்கள்.','Each question was checked against a line of the book and checked again by a second AI. If something looks wrong, report it.'],tnD:['பொதுத் தமிழ் · 2022–2025 · அதிகாரப்பூர்வ விடைகள்','General Tamil · 2022–2025 · official keys'],
 tnP:['உண்மையான TNPSC தேர்வுகளில் கேட்ட பொதுத் தமிழ் வினாக்கள். விடைகள் TNPSC இறுதி விடைக்குறிப்பிலிருந்து.','General Tamil questions from real TNPSC exams. Answers come from TNPSC’s final answer keys.'],
 tnByEx:['தேர்வு வாரியாக','By exam'],tnByTp:['தலைப்பு வாரியாக','By topic'],
 gtT:['உங்கள் தேர்வை உருவாக்குங்கள்','Build your test'],gtD:['பாடங்கள், TNPSC தலைப்புகள், முந்தைய தாள்கள் – எதை வேண்டுமானாலும் சேர்த்துத் தொடங்குங்கள்','Mix lessons, TNPSC topics and past papers, then start'],
 gtP:['வேண்டியவற்றைத் தொட்டுத் தேர்வு செய்யுங்கள். மூன்று பகுதிகளிலிருந்தும் சேர்க்கலாம்.','Tap what you want. You can mix from all three tabs.'],gtTc:['📚 பாடங்கள்','📚 Lessons'],gtTt:['🎯 தலைப்புகள்','🎯 Topics'],gtTp:['📜 தாள்கள்','📜 Papers'],
 gtH:['தலைப்புகளைத் தொட்டுத் தேர்வு செய்யுங்கள், பிறகு தொடங்குங்கள். 🔥 = முந்தைய தேர்வுகளில் வந்த எண்ணிக்கை.','Tap topics to pick them, then start. 🔥 = times asked in past papers.'],
 gtTop:['🔥 அதிகம் கேட்கப்பட்டவை','🔥 Most asked'],gtAll:['அனைத்தும்','All'],gtClr:['நீக்கு','Clear'],gtSel:['{t} தேர்வு · {n} வினா','{t} picked · {n} questions'],
 gtPr:['பயிற்சி','Practice'],gtEx:['தேர்வு · {n} வினா','Exam · {n} Q'],gtOld:['2023-க்கு முந்தைய பாடத்திட்டம்: பழைய தாள்களில் மட்டும்.','Old syllabus: only in papers before 2023.'],
 gtNone:['முதலில் ஒரு தலைப்பைத் தேர்வு செய்யுங்கள்','Pick a topic first'],gtName:['என் தேர்வு · {n} பகுதிகள்','My test · {n} parts'],tnExH:['உண்மைத் தேர்வு போல – அதே வரிசை, அதே நேரம், கடைசியில் மார்க்.','Like the real exam – same order, same pace, score at the end.'],tnTpH:['ஒவ்வொரு வினாவுக்கும் உடனே விடை காட்டும்.','Shows the answer after each question.'],
 tnSrc:['ஒன்றுக்கு மேற்பட்ட விடை ஏற்கப்பட்ட வினாக்கள் சேர்க்கப்படவில்லை. மூலம்: tnpsc.gov.in','Questions with more than one accepted answer are left out. Source: tnpsc.gov.in'],tnFin:['இறுதி விடை','Final key'],pyqL:['🎯 முந்தைய ஆண்டு வினா','🎯 Previous year question'],tnTen:['தற்காலிக விடை','Tentative key'],
 gsT:['TNPSC பொது அறிவு','TNPSC General Studies'],gsD:['குரூப் 1, 2, 4 · 2016–2025 · ஒவ்வொரு வாரமும் புதியவை','Group 1, 2, 4 · 2016–2025 · new every week'],
 gsP:['TNPSC குரூப் 1, 2, 4 தேர்வுகளின் பொது அறிவு, திறனறிவு வினாக்கள் (விடைகள் TNPSC இறுதி விடைக்குறிப்பிலிருந்து மட்டும்), கூடவே பாடநூல், நடப்பு நிகழ்வுகளிலிருந்து ஒவ்வொரு வாரமும் புதிய பயிற்சி வினாக்கள்.','General Studies and aptitude questions from TNPSC Group 1, 2 and 4 exams (answers only from TNPSC final keys), plus new practice questions every week from textbooks and current affairs.'],
ssT:['பாடநூல்கள்','School books'],ssTa:['தமிழ் · 6–12ஆம் வகுப்பு','Tamil · Std 6–12'],ssTaH:['தமிழ் பாடநூல் கேள்விகள் கீழே: வகுப்பு, இயல் தேர்ந்தெடுங்கள்','Tamil textbook questions are below: pick the Std and Iyal'],ssD:['{s} · {n} கேள்விகள் · தமிழ் + English','{s} · {n} questions · Tamil + English'],ssSS:['சமூக அறிவியல்','Social Science'],ssBooks:['{n} பாடநூல்கள்','{n} books'],
 ssP:['பாடநூல் பாடம் வாரியாக. இதே கேள்விகள் "TNPSC பொது அறிவு → தலைப்பு வாரியாக" பகுதியிலும் வரும்.','Lesson by lesson from the textbook. The same questions also appear in "TNPSC General Studies → By topic".'],
 ssStd:['{n}ஆம் வகுப்பு','Std {n}'],ssBB:['பாடநூல் பயிற்சி','Book exercise'],ssSoon:['விரைவில் வரும்.','Coming soon.'],
 ssSrc:['கேள்விகள் தமிழ்நாடு அரசுப் பாடநூலின் வரிகளிலிருந்து; ஒவ்வொன்றும் இரண்டு முறை சரிபார்க்கப்பட்டது.','Questions come from lines of the Tamil Nadu government textbook; each was checked twice.'],
 gsByP:['தேர்வுத்தாள் வாரியாக','By paper'],gsByU:['அலகு வாரியாக','By unit'],gsByT:['தலைப்பு வாரியாக','By topic'],gsTH:['சிறு தலைப்புகள் (எ.கா. நாடாளுமன்றம், சதவீதம்) – எல்லா ஆண்டு வினாக்களும். பயிற்சி அல்லது நேரத்துடன் தேர்வு.','Small topics (e.g. Parliament, Percentage) across all years – practise or take a timed exam.'],
 gsPx:['Study Buddy எழுதியது','Written by Study Buddy'],gsTb:['📘 பாடநூல் அடிப்படை','📘 From textbooks'],gsWeb:['🔎 அடிக்கடி கேட்கப்படுவது','🔎 Often asked'],gsCaN:['📰 நடப்பு நிகழ்வு','📰 Current affairs'],gsWk:['🆕 இந்த வாரப் புதிய கேள்விகள்','🆕 New this week'],gsCaAll:['📰 நடப்பு நிகழ்வுகள் (அனைத்தும்)','📰 Current affairs (all)'],caT:['நடப்பு நிகழ்வுகள்','Current affairs'],caD:['தினமும் புதிய கேள்விகள் · வாரத் தேர்வு','New questions daily · weekly test'],caP:['ஒவ்வொரு நாளின் முக்கியச் செய்திகளிலிருந்து கேள்விகள். ஒவ்வொரு உண்மையும் இரண்டு ஆதாரங்களில் சரிபார்க்கப்பட்டது.','Questions from each day\'s important news. Every fact is checked in two sources.'],caDay:['📅 {d} கேள்விகள்','📅 Questions of {d}'],caWk:['📝 இந்த வாரத் தேர்வு','📝 This week\'s test'],caWkD:['கடந்த 7 நாள் · {n} கேள்விகள் · {m} நிமிடம்','Last 7 days · {n} questions · {m} min'],caMo:['மாதத் தொகுப்பு','Monthly packs'],caTop:['தலைப்பு வாரியாக','By topic'],caAsOf:['{d} நிலவரப்படி','As of {d}'],caSrcL:['ஆதாரம்','Source'],caNone:['நடப்பு நிகழ்வுக் கேள்விகள் விரைவில் வரும்.','Current-affairs questions are coming soon.'],caH:['கேள்விகள் அந்த நாளின் நிலவரப்படி. பின்னர் மாறியிருக்கலாம்.','Questions are as of that day; things may have changed since.'],
 gsPH:['முழுத் தாள் – நேரத்துடன், உண்மையான தேர்வு போல.','A whole paper, timed like the real exam.'],gsUH:['ஒரு அலகின் எல்லா ஆண்டு வினாக்களும் – பயிற்சி அல்லது நேரத்துடன் தேர்வு.','One unit across all years – practise or take a timed exam.'],
 gsSrc:['ரத்து செய்யப்பட்ட, படம் தேவைப்படும் வினாக்கள் சேர்க்கப்படவில்லை. நடப்பு நிகழ்வு வினாக்கள் அந்த ஆண்டுக்கானவை.','Cancelled questions and ones that need a picture are left out. Current-affairs questions are as of that year.'],
 gsCa:['{y} நடப்பு நிகழ்வு','{y} current affairs'],gsToEn:['See in English','See in English'],gsToTa:['தமிழில் பார்','தமிழில் பார்'],
 tnBest:['சிறந்தது','Best'],tnMin:['நிமி','min'],tnPB:['🏅 உங்கள் புதிய சிறந்த மதிப்பெண்!','🏅 New personal best!'],
 testHero:['தமிழ் · பொது அறிவு · பழைய வினாத்தாள்கள் · பாடநூல்கள்','Tamil · GS · Past papers · School books'],qCount:['{n} கேள்விகள்','{n} questions'],
 doneN:['{a} / {b} முடிந்தது','{a} of {b} done'],
 qNote:['கேள்விகள்: தமிழ்நாடு 6 முதல் 12ஆம் வகுப்பு வரை தமிழ் பாடநூல்கள். ஆதாரம்: பாடநூல் புத்தக வினாக்கள், பாடப் பகுதி, திருக்குறள் – brainkart.in-ல் உள்ள பாடநூல் உரையிலிருந்து எடுக்கப்பட்டவை. சந்தேகம் இருந்தால் பாடநூலுடன் சரிபார்க்கவும்.','Questions: Tamil Nadu Std 6–12 Tamil textbooks, kept in Tamil because this is the Tamil paper. Sources: textbook book-back questions, lesson text and Thirukkural, taken from the textbook text on brainkart.in. If in doubt, check the textbook.'],
 term:['பருவம்','Term'],iyal:['இயல்','Unit'],lesson:['பாடம்','Lesson'],source:['ஆதாரம்','Source'],
 srcB:['புத்தக வினா','Book-back'],srcL:['பாடம்','Lesson'],srcK:['திருக்குறள்','Kural'],
 speed:['ஒரு கேள்விக்கு நேரம் (குறைச்சா வேகம் கூடும்)','Time per question (less = faster)'],spN:['சாதாரணம்','normal'],spF:['மின்னல்','lightning'],exN:['Exam – {n} கேள்வி, {m} நிமிடம்','Exam – {n} questions, {m} min'],size:['Exam அளவு','Exam size'],
 noQ:['இந்த தேர்வில் கேள்விகள் இல்லை – வேறு பகுதியைத் தேர்ந்தெடுங்க','No questions in this selection – pick another'],
 loadingQ:['கேள்விகள் ஏற்றுகிறது…','Loading questions…'],loading:['ஏற்றுகிறது…','Loading…'],xErr:['இந்தப் பகுதியை ஏற்ற முடியவில்லை. Internet இணைப்பைப் பார்த்து மீண்டும் முயலுங்கள்.','Could not load this part. Check the internet and try again.'],
 // onboarding
 obHi:['வணக்கம்! 🙏','Welcome! 🙏'],obLang:['உங்களுக்கு எந்த மொழி வசதி?','Which language suits you?'],
 obNameT:['உங்களை எப்படி கூப்பிடணும்?','What should I call you?'],obNameP:['உங்க பெயர் அல்லது செல்லப் பெயர். டீச்சர் இந்தப் பெயரை வச்சுதான் கூப்பிடுவாங்க – பாராட்டவும், திட்டவும்!','Your name or a pet name. The teacher will use it – to praise you, and to scold you!'],
 obNamePh:['எ.கா.: கார்த்தி, செல்லம்','e.g. Karthi, Chellam'],
 obGoalT:['தினமும் எவ்வளவு நேரம் படிக்கணும்?','How long will you study every day?'],obGoalP:['சின்னதா ஆரம்பிங்க. தினமும் செய்றது தான் முக்கியம்.','Start small. Doing it every day is what matters.'],
 obExamT:['எந்தத் தேர்வுக்குப் படிக்கிறீங்க?','Which exam are you preparing for?'],obExamP:['தேதி தெரிஞ்சா போடுங்க – டீச்சர் தினமும் எத்தனை நாள் இருக்குன்னு சொல்லுவாங்க. (விருப்பப்பட்டா)','Add the date if you know it – the teacher will count down the days. (Optional)'],
 obOther:['வேறு','Other'],obDateL:['தேர்வு தேதி (விருப்பப்பட்டா)','Exam date (optional)'],
 obRemT:['நினைவூட்டல் எப்படி வேணும்?','How should I remind you?'],obRemP:['App திறந்திருக்கும்போது டீச்சர் சத்தமா பேசுவாங்க. Notification-ஐ அனுமதிங்க.','While the app is open the teacher speaks out loud. Allow notifications too.'],
 obTplT:['உங்க நாள் எப்படி இருக்கும்?','What does your day look like?'],obTplP:['ஒரு மாதிரியைத் தேர்ந்தெடுங்க. நேரத்தை அப்புறம் ஒரு தொடுதலில் மாத்திக்கலாம்.','Pick a template. You can change any time with one tap later.'],
 next2:['அடுத்து','Next'],back:['← பின்','← Back'],start:['ஆரம்பிக்கலாம்!','Let\'s start!'],skip:['பிறகு','Later'],
 needName:['ஒரு பெயர் போடுங்க','Please enter a name'],
 termsL:['விதிமுறைகள் & தனியுரிமை','Terms & Privacy'],obTerms:['தொடர்வதன் மூலம் இவற்றை ஏற்கிறீர்கள்:','By continuing you accept the'],
 allowN:['🔔 Notification அனுமதி','🔔 Allow notifications'],allowedN:['✔ Notification அனுமதிச்சாச்சு','✔ Notifications allowed'],deniedN:['Notification தடுக்கப்பட்டுள்ளது – phone settings-ல் அனுமதிக்கலாம்','Notifications are blocked – you can allow them in phone settings'],
 greet:['வணக்கம் {n}! நான் உங்க டீச்சர். இனிமே தினமும் உங்க கூடவே இருப்பேன். சோம்பேறித்தனம் பண்ணா திட்டுவேன்!','Hello {n}! I am your teacher. From now on I will be with you every day. If you get lazy, I will scold you!'],
 tplHome:['வீட்டில் இருப்பவர்','At home'],tplHomeD:['வீட்டு வேலை + குழந்தை பள்ளி','Housework + school pick-up'],
 tplWork:['வேலைக்குச் செல்பவர்','Working'],tplWorkD:['காலை + மாலை படிப்பு','Morning + evening study'],
 tplFull:['முழு நேரப் படிப்பு','Full-time study'],tplFullD:['நாள் முழுக்க 3 அமர்வு + மாதிரி தேர்வு','3 sessions + a mock exam'],
 // sound modes
 tsT:['எழுத்து அளவு','Text size'],tsP:['கேள்வி, விடைகள், செயலியின் எழுத்துகள் இந்த அளவில் தெரியும்.','Questions, answers and app text show at this size.'],tsXS:['மிகச் சிறிது','Smallest'],tsSS:['சிறிது','Small'],tsS:['இயல்பு','Normal'],tsM:['பெரிது','Large'],tsL:['மிகப் பெரிது','Extra large'],tsDemo:['பாரதியார் பிறந்த ஊர் எது?','Where was Bharathiyar born?'],tsBtn:['எழுத்து அளவை மாற்று','Change text size'],
 smT:['ஒலி','Sound'],smVoice:['🔊 குரல்','🔊 Voice'],smVoiceD:['டீச்சர் பேசுவாங்க','Teacher speaks'],smBeep:['🔔 சத்தம்','🔔 Beep'],smBeepD:['பீப் மட்டும்','Beep only'],
 smMute:['🔕 மௌனம்','🔕 Mute'],smMuteD:['Notification மட்டும்','Notifications only'],
 testVoice:['🔊 குரலைச் சோதி','🔊 Test the voice'],noVoice:['இந்த phone-ல தமிழ் குரல் இல்லை – ஆங்கிலத்தில் பேசுவேன். Google TTS-ல தமிழ் சேர்க்கலாம்.','No Tamil voice on this phone – I will speak English. You can add Tamil in Google Text-to-speech.'],
 // schedule editing
 editT:['நேரம் / வேலை மாற்று','Change time / task'],taskL:['வேலை','Task'],del:['நீக்கு','Delete'],delAsk:['நீக்கிட்டேன்','Deleted'],
 shiftT:['முழு நாளையும் நகர்த்து','Shift the whole day'],tplBtn:['மாதிரி அட்டவணை','Templates'],tplAsk:['இந்த மாதிரியை வச்சா இப்போ உள்ள அட்டவணை மாறிடும். சரியா?','This replaces your current schedule. OK?'],
 tplDone:['அட்டவணை மாறியாச்சு. தேவையான நேரத்தைத் தொட்டு மாத்துங்க.','Schedule changed. Tap any time to adjust it.'],
 tapHint:['நேரத்தைத் தொட்டா மாத்தலாம்','Tap a time to change it'],shifted:['எல்லா நேரமும் {m} நிமிடம் நகர்ந்தது','All times moved by {m} min'],
 hr:['மணி','hr'],
 // nagging / missed
 missT:['நீங்க தவறவிட்டவை','What you missed'],missWater:['{n} தடவை தண்ணி குடிக்கல 💧','Missed water {n} times 💧'],missTask:['முடிக்கல: {t}','Not done: {t}'],
 sayWater:['{n} தண்ணி குடிக்கல! இப்போவே ஒரு டம்ளர் தண்ணி குடிங்க.','{n} you did not drink water! Drink one glass right now.'],
 sayTask:['{n} {t} – நேரம் ஆச்சு! இன்னும் முடிக்கல. இப்போவே ஆரம்பிங்க.','{n} it is time for {t}! You have not done it. Start now.'],
 sayMissW:['{n} தடவை தண்ணி குடிக்கல.','you skipped water {n} times.'],sayMissT:['{n} வேலை முடிக்கல: {t}.','{n} tasks not done: {t}.'],
 sayAgain:['{n} இன்னும் செய்யலையா? நான் மறுபடி சொல்றேன்!','{n} still not done? I am telling you again!'],
 okGotIt:['சரி, இப்போ செய்றேன்','OK, doing it now'],
 // install
 instT:['📲 Phone-ல app-ஆ install பண்ணு','📲 Install as a phone app'],instP:['Home screen-ல icon வரும், internet இல்லாமலும் வேலை செய்யும்.','You get a home-screen icon and it works without internet.'],
 instBtn:['Install','Install'],instIos:['iPhone: கீழே Share ⬆️ → “Add to Home Screen”.','iPhone: tap Share ⬆️ → “Add to Home Screen”.'],
 instAnd:['Install பட்டன் வரலைன்னா: Chrome மெனு ⋮ → “Add to Home screen / Install app”.','No button? Chrome menu ⋮ → “Add to Home screen / Install app”.'],
 instDone:['✔ App install ஆகியிருக்கு','✔ App is installed'],
 // reminders (honest about what a web app can do when closed)
 remT:['📲 App மூடியிருந்தாலும் நினைவூட்ட','📲 Reminders when the app is closed'],
 remSub:['Phone calendar அலர்ட் – app மூடியிருந்தாலும், screen lock-ல இருந்தாலும் அடிக்கும்','Phone calendar alarms ring even when the app is closed and the screen is locked'],
 remP:['உங்க அமைப்புகளை வச்சு உருவாகும்: தண்ணி ({w} தடவை), அட்டவணை ({s}), ஞாயிறு உறுதிமொழி. கோப்பைத் திறந்து “சேர் / Add” அழுத்துங்க.','Built from your settings: water ({w} times), schedule ({s}), Sunday promise check. Open the file and tap “Add”.'],
 ics:['Calendar கோப்பு பதிவிறக்கு (.ics)','Download calendar file (.ics)'],icsOk:['கோப்பு பதிவிறக்கம் ஆச்சு – அதைத் திறந்து “சேர் / Add” அழுத்துங்க','Downloaded – open it and tap “Add”'],
 honest:['உண்மை: Phone switch off ஆனா எந்த app-உம் பேசாது. App மூடியிருக்கும்போது குரல் வராது – calendar அலர்ட் & notification தான் வரும். App-ஐ திறந்ததும் டீச்சர் நீங்க தவறவிட்டதைச் சத்தமா சொல்லுவாங்க.','Honest note: no app can talk when the phone is switched off. When this app is closed it cannot speak – calendar alarms and notifications still ring. The moment you open the app, the teacher reads out loud everything you missed.'],
 rerun:['வரவேற்புத் திரையை மறுபடி காட்டு','Show the welcome screens again'],
 nagL:['செய்யலைன்னா மறுபடி சொல்லு (நிமிடம்)','Repeat if not done (minutes)'],
 offline:['Internet இல்லாமலும் வேலை செய்யும் ✔','Works offline ✔'],
 rep:['⚠ பிழை சொல்லு','⚠ Report a mistake'],gq:['🔎 Google-ல் தேடு','🔎 Search Google'],xYour:['நீங்கள் தேர்ந்தது','Your choice'],xWhy:['ஏன்?','Why?'],repT:['இந்தக் கேள்வியில் என்ன பிழை?','What is wrong with this question?'],
 repA:['விடை தவறு','The answer is wrong'],repQ:['கேள்வி தவறு / புரியல','The question is wrong / unclear'],repO:['விருப்பங்களில் பிழை (2 சரி / எழுத்துப் பிழை)','Problem in the options (two correct / typo)'],
 repNote:['சரியானது என்ன? (விருப்பப்பட்டா)','What is correct? (optional)'],repWhy:['என்ன பிரச்சனை? (ஒன்றோ பலவோ தட்டுங்க)','What\'s wrong? (tap one or more)'],repAns:['சரியான விடை என் கருத்தில்:','I think the right answer is:'],
 rwBook:['பாடநூலில் வேற மாதிரி இருக்கு','The textbook says otherwise'],rwTwo:['இரண்டு விடைகள் சரி','Two answers are right'],rwWords:['சொற்கள் புரியல','The words are confusing'],rwSpell:['எழுத்துப் பிழை','Spelling mistake'],rwOld:['தகவல் பழையது','The fact is out of date'],rwBookNo:['என் பாடநூலில் இல்லை','Not in my textbook'],rwMiss:['சரியான விடை விருப்பங்களில் இல்லை','The right answer is missing'],rwSame:['விருப்பங்கள் ஒரே மாதிரி','Options repeat'],repNotePh:['எ.கா.: பாடநூல் பக்கம் 12-ல் விடை “…”','e.g. Textbook page 12 says “…”'],
 repSend:['அனுப்பு','Send report'],repNick:['உங்கள் பெயர் (விருப்பப்பட்டா)','Your name (optional)'],repNickPh:['admin நன்றி சொல்ல உதவும்','So the admin can thank you'],repHow:['Report நேரடியா admin-க்குப் போகும் (எந்தக் கணக்கும் தேவையில்ல). சரிபார்த்து, அடுத்த update-ல் திருத்தப்படும்.','Your report goes straight to the admin (no account needed). It is checked and fixed in a coming update.'],
 repThx:['நன்றி! உங்க report பதிவாச்சு.','Thanks! Your report is recorded.'],repDone:['✔ ஏற்கனவே report செய்தீங்க','✔ Already reported'],
 repCopy:['Internet இல்லையா? இந்த விவரத்தை நகலெடுத்து admin-க்கு அனுப்புங்க.','Offline? Copy these details and send them to the admin.'],copy:['நகலெடு','Copy'],copied:['நகலெடுத்தாச்சு','Copied']
});
Object.assign(W,{
 std:['வகுப்பு','Standard'],stdMulti:['பல தேர்வு செய்யலாம்','pick one or more'],fltMultiCh:['இந்த வகுப்புகளில் இருந்து குறிப்பிட்ட இயல்களை மட்டும் சேர்த்துத் தேர்வு அமைக்க → உங்கள் தேர்வை உருவாக்குங்கள்','To mix chosen chapters (இயல்) from these books → Build your test'],community:['பயனர் கேள்விகள்','Community'],srcU:['பயனர்','User'],
 allStd:['எல்லா வகுப்புகளும்','All standards'],daily:['தினமும்','Daily'],weekdays:['வார நாட்கள்','Weekdays'],
 missedTag:['தவறவிட்டது','missed'],todayTag:['இன்று','today'],notToday:['இன்று இல்லை','not today'],offTag:['நிறுத்தப்பட்டது','paused'],penTag:['தண்டனை +50%','penalty +50%'],
 xT:['தினசரி தேர்வுகள்','Daily exams'],xNone:['இன்னும் தேர்வு அமைக்கல. நேரம், வகுப்பு, கேள்வி எண்ணிக்கை – நீங்களே முடிவு பண்ணுங்க.','No exams yet. You choose the time, standards and number of questions.'],
 exAdd:['தேர்வு அமை','Set up an exam'],gtTg:['பொது அறிவு','GS'],gtTs:['சமூக அறிவியல்','Social Sci.'],gtRep:['📅 தினமும்','📅 Daily'],gtNext:['அடுத்து: நேரம், நாட்கள் →','Next: time & days →'],gtForX:['தினசரித் தேர்வில் எவை வர வேண்டும்? தொட்டுத் தேர்வு செய்யுங்கள்.','What should the daily exam cover? Tap to pick.'],gtPapers:['வினாத்தாள்கள்','Papers'],gtTopics:['தலைப்புகள்','Topics'],xWhat:['என்ன பயிற்சி','What to practise'],xChange:['மாற்று','Change'],xQs:['{n} கேள்விகளிலிருந்து','from {n} questions'],exEdit:['தேர்வை மாற்று','Edit exam'],exDefName:['தினசரி தேர்வு','Daily exam'],exName:['பெயர்','Name'],exTime:['நேரம்','Time'],
 exDays:['எந்த நாட்கள்','Which days'],exCount:['கேள்விகளின் எண்ணிக்கை','Number of questions'],exRem:['முன்னாடியே நினைவூட்டு','Remind me before'],off:['வேண்டாம்','Off'],
 exSum:['{n} கேள்வி · {m} நிமிடம்','{n} questions · {m} min'],cancel:['ரத்து','Cancel'],pause:['இடைநிறுத்து','Pause this exam'],resume:['மறுபடி தொடங்கு','Resume this exam'],
 needDay:['ஒரு நாளாவது தேர்வு செய்யுங்க','Pick at least one day'],exSaved:['தேர்வு அமைக்கப்பட்டது – நேரத்துக்கு நினைவூட்டுவேன் ✔','Exam saved – I will remind you on time ✔'],
 xSetT:['தினசரி தேர்வு அமைக்கவும்','Set up a daily exam'],xSetP:['நேரம் வந்தா நினைவூட்டுவேன், தவறவிட்டா திட்டுவேன்!','I will remind you – and scold you if you skip it!'],
 rcT:['தேர்வு அறிக்கை அட்டை','Exam report card'],rcSub:['கடந்த 7 நாள் · தவறவிட்டது = 0','Last 7 days · missed = 0'],
 exStreak:['நாள் தொடர்ந்து எல்லா தேர்வும்','days in a row, every exam'],nextBadge:['அடுத்த பதக்கம் {n} நாளில்','next badge in {n} days'],
 shareBtn:['படிப்புத் துணைக்கு அனுப்பு (WhatsApp)','Send to my study partner (WhatsApp)'],
 penLine:['தண்டனை: நாளைக்கு தேர்வுல 50% கூடுதல் கேள்விகள்.','Penalty: tomorrow\'s exam has 50% more questions.'],
 exNowT:['தேர்வு நேரம்! ✍','Exam time! ✍'],exPreT:['{m} நிமிடத்தில் தேர்வு','Exam in {m} min'],
 sayEx:['{n} இப்போ {x} தேர்வு நேரம். {q} கேள்வி. இப்போவே ஆரம்பிங்க!','{n} it is time for your {x} exam. {q} questions. Start now!'],
 sayExPre:['{n} இன்னும் {m} நிமிடத்தில் {x} தேர்வு. தயாரா இருங்க.','{n} your {x} exam starts in {m} minutes. Get ready.'],
 missEx:['{t} தேர்வு எழுதல','Exam not taken: {t}'],
 motT:['ஊக்கம் (Motivation)','Motivation'],motP:['தேர்வை தவறவிட்டா ஆசிரியர் எப்படி நடந்துக்கணும்? உங்களுக்கு வேலை செய்யறதை தேர்வு செய்யுங்க.','How should the teacher react when you skip an exam? Pick what works for you.'],
 toneKind:['அன்பா','Kind'],toneKindD:['மென்மையா ஊக்குவிக்கும்','gentle push'],toneStrict:['கண்டிப்பா','Strict'],toneStrictD:['நேரடியா சொல்லும்','straight talk'],toneHarsh:['ரொம்ப கண்டிப்பா','Very strict'],toneHarshD:['நல்லா திட்டும் + F','scolds + F grade'],
 motRate:['மதிப்பீடு அட்டை (A+ … F, நட்சத்திரம்)','Report card (A+ … F, stars)'],motBadge:['தொடர் நாட்கள் + பதக்கங்கள்','Streak + badges'],
 motPen:['தண்டனை: தவறவிட்டா மறுநாள் +50% கேள்வி','Penalty: miss one → +50% questions next day'],motShare:['படிப்புத் துணைக்கு அறிக்கை அனுப்பு (WhatsApp)','Report to a study partner (WhatsApp)'],
 buddyL:['துணையின் WhatsApp எண் (விருப்பம்)','Partner\'s WhatsApp number (optional)'],buddyPh:['919876543210','919876543210'],
 upMine:['என் uploads / reports','My uploads / reports'],
 upT:['உங்க கேள்வி வங்கி / புத்தகம் அனுப்புங்க','Send your question bank / book'],upP:['PDF அல்லது புகைப்படம் அனுப்புங்க. Claude அதைப் படித்து, ஏற்கனவே இல்லாத கேள்விகளை மட்டும் எல்லாருக்கும் சேர்க்கும். நிலையை இங்கே பார்க்கலாம்.','Send a PDF or photos. Claude reads them, adds only new (non-duplicate) questions for everyone, and you can see the status here.'],
 upBtn:['கேள்விகள் / புத்தகம் upload செய்','Upload questions / a book'],other:['மற்றவை','Other'],refresh:['புதுப்பி','Refresh'],
 ups_wait:['காத்திருக்கு','waiting'],ups_proc:['படிக்கிறது','processing'],ups_added:['சேர்க்கப்பட்டது','added'],ups_help:['உதவி தேவை','needs your help'],ups_rej:['சேர்க்கல','not added'],ups_closed:['முடிந்தது','closed'],
 upNeedIn:['Upload செய்ய முதலில் Settings-ல் ☁️ Cloud backup-ல் sign in செய்யுங்க (உங்க கோப்புகள் உங்களுக்கும் admin-க்கும் மட்டும் தெரியும்).','To upload, first sign in to ☁️ Cloud backup in Settings (so your files are seen only by you and the admin).'],upFiles:['கோப்புகள் (PDF / படம், 10 வரை, ஒவ்வொன்றும் 15 MB வரை)','Files (PDF / photo, up to 10, 15 MB each)'],upBad:['PDF, JPG, PNG, WEBP மட்டும் – 15 MB-க்குள்','Only PDF, JPG, PNG, WEBP – under 15 MB'],upNeedF:['குறைந்தது ஒரு கோப்பு தேர்ந்தெடுங்க','Choose at least one file'],upSending:['அனுப்புகிறது… {i}/{n}','Uploading… {i}/{n}'],upFail:['அனுப்ப முடியல:','Upload failed:'],ups_fixed:['திருத்தப்பட்டது','fixed'],
 upSub:['பாடம் / புத்தகம்','Subject / book'],upSubPh:['எ.கா.: 7ஆம் வகுப்பு அறிவியல், TNPSC நடப்பு நிகழ்வுகள்','e.g. 7th Science, TNPSC current affairs'],
 upNote:['குறிப்பு (விருப்பம்)','Note (optional)'],upNotePh:['எ.கா.: பக்கம் 20–45 மட்டும்','e.g. only pages 20–45'],
 upSteps:[['பாடம் / புத்தகம் பெயர் போட்டு, PDF / புகைப்படங்களைத் தேர்ந்தெடுங்க.','“அனுப்பு” அழுத்துங்க.','தினமும் இரவு Claude படித்து, புதிய கேள்விகளைச் சேர்க்கும். நிலை இங்கே தெரியும்.'],['Enter the subject / book name and choose the PDF / photos.','Tap “Upload”.','Every night Claude reads them and adds the new questions. The status shows here.']],
 upPrivT:['கவனிக்க:','Please note:'],upPriv:['கோப்புகள் தனிப்பட்டவை – நீங்களும் admin-உம் மட்டுமே பார்க்க முடியும். ஆனாலும் தனிப்பட்ட விவரங்கள் (பெயர், phone, முகவரி, ID) உள்ள பக்கங்களை அனுப்பாதீங்க – பாடநூல் / குறிப்புகள் மட்டும்.','Files are private – only you and the admin can see them. Still, do not send pages with personal details (name, phone, address, IDs) – only textbooks / notes.'],
 upGo:['அனுப்பு','Upload'],upNeedSub:['பாடம் / புத்தகம் பெயர் போடுங்க','Enter the subject / book name'],upThx:['அனுப்பியாச்சு ✔ இன்று இரவு Claude படிக்கும்.','Uploaded ✔ Claude reads it tonight.'],
 upNotT:['{t} – நிலை: {s}','{t} – status: {s}'],
 bkT:['காப்புப் பிரதி (Backup)','Backup'],bkP:['உங்க முன்னேற்றம் இந்த phone-ல மட்டும் இருக்கு. Phone மாத்தினா / browser data அழிச்சா போயிடும் – வாரம் ஒரு தடவை backup எடுத்து Drive / WhatsApp-ல சேமிங்க.','Your progress lives only on this phone. A new phone or cleared browser data loses it – save a backup weekly to Drive / WhatsApp.'],
 bkOut:['Backup எடு','Save backup'],bkIn:['Restore','Restore'],bkLast:['கடைசி backup: {d}','Last backup: {d}'],bkDone:['Backup கோப்பு சேமிக்கப்பட்டது ✔','Backup file saved ✔'],bkAsk:['இந்த backup-ஆல இப்போ இருக்குற data மாற்றப்படும். சரியா?','This replaces the data on this phone with the backup. Continue?'],bkBad:['இது சரியான backup கோப்பு இல்ல','Not a valid backup file'],
 rvT:['மறுபார்வை (இன்று)','Revision due today'],rvD:['தவறியவை 1, 3, 7, 21 நாள் கழிச்சு திரும்ப வரும் – நினைவுல நிக்கும்','Wrong answers return after 1, 3, 7, 21 days – so they stick'],rvNone:['இன்னைக்கு மறுபார்வை இல்லை','Nothing due today'],rvNext:['அடுத்த மறுபார்வை: {d}','Next revision: {d}'],
 rvToday:['இன்று {n} கேள்வி மறுபார்வைக்கு','{n} questions due for revision today'],rvWhy:['தவறிய கேள்விகள் சரியான இடைவெளியில் திரும்ப வருது – 5 நிமிஷம் போதும்','Missed questions come back at the right time – 5 minutes is enough'],
 mstT:['வலிமை (Mastery)','Mastery'],weak:['பலவீனம்','weakest'],mstHint:['சரி ÷ எழுதியவை. ஒரு வரிசையைத் தொட்டா அந்தப் பகுதியை மட்டும் பயிற்சி செய்யலாம்.','Right ÷ answered. Tap a row to practise just that part.'],
 shareAppT:['நண்பர்களுக்கு அனுப்புங்க','Share with friends'],shareAppP:['WhatsApp-ல link + install செய்யும் முறை','Link + install steps on WhatsApp'],
 shareAppText:['📚 கல்வியே துணை – TNPSC தமிழ் (6–12ஆம் வகுப்பு) {n} கேள்விகள், தினசரி தேர்வு, நினைவூட்டல். இலவசம், internet இல்லாமலும் வேலை செய்யும்.\n👉 {u}\nAndroid: Chrome-ல் திறந்து “Install” அழுத்துங்க.\niPhone: Safari-ல் திறந்து Share → “Add to Home Screen”.','📚 Study Buddy – TNPSC Tamil (Std 6–12): {n} questions, daily exams, reminders. Free, works offline.\n👉 {u}\nAndroid: open in Chrome and tap “Install”.\niPhone: open in Safari → Share → “Add to Home Screen”.'],
 updT:['புதிய பதிப்பு வந்திருக்கு','A new version is available'],updBtn:['இப்போ update','Update now'],updBody:['App-ஐ திறந்து “Update” அழுத்துங்க.','Open the app and tap “Update”.'],
});
Object.assign(W,{
 cloudT:['Cloud backup','Cloud backup'],cloudOnTag:['இயக்கத்தில்','on'],cloudLast:['கடைசி sync: {t}','Last synced: {t}'],cloudNever:['இன்னும் sync ஆகல','not synced yet'],
 cloudSync:['இப்போ sync','Sync now'],cloudLogout:['வெளியேறு','Log out'],cloudExp:['உள்நுழைவு காலாவதியானது. மீண்டும் உள்நுழையுங்கள் – இந்தக் கருவியிலுள்ள உங்கள் தரவு பாதுகாப்பாக உள்ளது.','Your sign-in has expired. Please sign in again – your data on this device is safe.'],cloudOk:['Sync ஆச்சு ✔','Synced ✔'],cloudOut:['வெளியேறியாச்சு. Data இந்த phone-லயும் இருக்கு.','Logged out. Your data is still on this phone.'],
 cloudP:['உங்க email கொடுங்க – 6 இலக்க code வரும். அதுக்கப்புறம் உங்க முன்னேற்றம் தானா cloud-ல சேமிக்கப்படும். Phone மாத்தினாலும், தொலைஞ்சாலும் அதே email-ல login பண்ணா எல்லாம் திரும்ப வரும்.','Enter your email – you get a 6-digit code. After that your progress is saved to the cloud automatically. New or lost phone? Log in with the same email and everything comes back.'],
 cloudSend:['Code அனுப்பு','Send code'],cloudSent:['{e}-க்கு code அனுப்பியாச்சு. Email-ல பாருங்க (Spam-லயும்).','Code sent to {e}. Check your email (and Spam).'],cloudVerify:['சரிபார்','Verify'],
 cloudBadEmail:['சரியான email போடுங்க','Enter a valid email'],cloudBadCode:['6 இலக்க code போடுங்க','Enter the 6-digit code'],cloudFail:['முடியல:','Failed:'],
 cloudDone:['Cloud backup இயக்கப்பட்டது ✔ இனி data தொலையாது.','Cloud backup is on ✔ Your data is safe now.'],
 cloudNudgeT:['உங்க முன்னேற்றத்தை பாதுகாங்க','Protect your progress'],cloudNudgeP:['Phone மாறினா / தொலைஞ்சா data போயிடும். 1 நிமிஷத்துல cloud backup ஆன் பண்ணுங்க.','A new or lost phone means lost progress. Turn on cloud backup in 1 minute.'],cloudTurnOn:['ஆன் பண்ணு','Turn on'],
});
const L=(k,v)=>{let s=W[k][EN()?1:0];if(v)for(const x in v)s=s.split('{'+x+'}').join(v[x]);return s};
const nmc=()=>st.settings.name?st.settings.name+',':'';   // "Name," prefix for teacher lines

/* ---------- Question bank ---------- */
const IYAL={1:[['தமிழ்த்தேன்','Tamil Honey'],['இயற்கை இன்பம்','Joy of Nature'],['எந்திர உலகம்','World of Machines']],
 2:[['கண்ணெனத் தகும்','Learning is the Eye'],['பாடறிந்து ஒழுகுதல்','Good Conduct'],['கூடித் தொழில் செய்','Work Together']],
 3:[['புதுமைகள் செய்யும் தேசமிது','Land of New Things'],['எல்லாரும் இன்புற','Joy for All'],['இன்னுயிர் காப்போம்','Protect Life']]};
const iyalName=(s,t,i)=>s===6&&EN()&&IYAL[t]&&IYAL[t][i-1]?IYAL[t][i-1][1]:((META[s]&&META[s].terms[t]&&META[s].terms[t][i])||'#'+i);
const SRC={bookback:['srcB','b'],lesson:['srcL',''],kural:['srcK','k'],user:['srcU','u']};
let Q=null,META={},IX=null;const LOADING={};
/* Question files come from the database (Supabase lb_qget), one file at a time, not from the public repo
   (owner 2027-01-01: stop other apps copying our questions). The phone keeps each file it used in its own cache
   (padippu-q), keyed by the file's version, so practice works offline and only changed files download again.
   If the database cannot be reached and no copy is kept, the old static file is tried (while it still exists). */
const QC='padippu-q';let QVS=null;
const qVers=()=>QVS||(QVS=fetch(HL.url+'/rest/v1/rpc/lb_qvers',{method:'POST',headers:{apikey:HL.key,'Content-Type':'application/json'},body:'{}'}).then(r=>r.ok?r.json():null).catch(()=>null));
async function qf(name){
 const c=self.caches?await caches.open(QC).catch(()=>null):null,v=(await qVers()||{})[name],key='q/'+name+'?v='+(v||'');
 if(c&&v){const hit=await c.match(key);if(hit)return hit}
 const r=await fetch(HL.url+'/rest/v1/rpc/lb_qget',{method:'POST',headers:{apikey:HL.key,'Content-Type':'application/json'},body:JSON.stringify({p_name:name})}).catch(()=>null);
 if(r&&r.ok){if(c&&v){for(const k of await c.keys())if(new URL(k.url).pathname.endsWith('/q/'+name))c.delete(k);c.put(key,r.clone())}return r}
 if(c){const old=(await c.keys()).find(k=>new URL(k.url).pathname.endsWith('/q/'+name));if(old)return c.match(old)}
 return fetch('questions/'+name)}
/* questions/index.json lists one file per standard (6–12) + community.json (questions users sent in).
   Files load only when needed (the standards picked in a filter, an exam, revision), so the app opens fast. */
const stdOfId=id=>+String(id).split('-')[0];
const idxP=qf('index.json').then(r=>r.json()).then(ix=>{IX=ix;Q=[];if((location.hash||'').startsWith('#test'))render();return ix}).catch(()=>{IX={files:[]};Q=[]});
const allStds=()=>IX?IX.files.filter(f=>f.n).map(f=>f.s):[];
const isLoaded=a=>IX&&(a&&a.length?a:allStds()).every(s=>META[s]||!(IX.files.find(f=>f.s===s)||{}).n);
function ensureStds(list){return idxP.then(()=>Promise.all((list&&list.length?list:allStds()).map(s=>{if(META[s])return null;const f=IX.files.find(x=>x.s===s);if(!f||!f.n)return null;
 return LOADING[s]||(LOADING[s]=qf(f.file).then(r=>r.json()).then(d=>{d.q=d.q.filter(q=>!q.h);/* h:1 = not asked by TNPSC: kept in the file, never shown */d.q.forEach(q=>q.s=d.s);META[d.s]=d;Q=[].concat(...Object.keys(META).sort((a,b)=>a-b).map(k=>META[k].q))}).catch(()=>{delete LOADING[s]}))})))}
const totalQ=()=>IX?IX.files.reduce((a,f)=>a+f.n,0):0;
const allQ=()=>IX?totalQ()+[...(IX.ss||[]),...(IX.bk||[])].reduce((a,e)=>a+(e.n||0),0)+(IX.pp?(IX.pp.tnpsc||0)+(IX.pp.gs||0):2803)+(IX.ca||0):0;
const haveStds=()=>allStds().sort((a,b)=>(a===0)-(b===0)||a-b);
const stdName=s=>s?(EN()?'Std '+s:s+'ஆம் வகுப்பு'):L('community');
const stdShort=s=>s?String(s):L('community');
const termsOf=s=>META[s]?Object.keys(META[s].terms||{}).map(Number).sort():[];
const iyalsOf=(s,t)=>META[s]&&META[s].terms[t]?Object.keys(META[s].terms[t]).map(Number).sort((a,b)=>a-b):[];

/* ---------- Icons ---------- */
const IP={star:'<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',send:'<path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/>',up:'<path d="M12 19V5"/><path d="m5 12 7-7 7 7"/><path d="M4 21h16"/>',home:'<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
 quiz:'<path d="m9 11 3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
 cal:'<rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/>',
 set:'<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
 drop:'<path d="M12 2.7s6 6.3 6 11.3a6 6 0 0 1-12 0c0-5 6-11.3 6-11.3z"/>',
 flame:'<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.4-.5-2-1-3-1.1-2.1-.2-4 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.2.4-2.3 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',play:'<path d="M7 4.5v15l12-7.5z"/>',
 bell:'<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0"/>',
 check:'<path d="M20 6 9 17l-5-5"/>',x:'<path d="M18 6 6 18M6 6l12 12"/>',right:'<path d="M5 12h14M12 5l7 7-7 7"/>',left:'<path d="M19 12H5M12 19l-7-7 7-7"/>',
 dl:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',plus:'<path d="M12 5v14M5 12h14"/>',
 book:'<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V2H6.5A2.5 2.5 0 0 0 4 4.5zM20 17v5H6.5A2.5 2.5 0 0 1 4 19.5"/>',
 timer:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/>',redo:'<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
 undo:'<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
 phone:'<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>',
 home2:'<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/>',
 brief:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
 grad:'<path d="M2 9 12 4l10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/>',
 vol:'<path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>'};
const ic=(n,s=22,w=2)=>`<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IP[n]}</svg>`;
const KOLAM=(()=>{let d='';for(let x=0;x<4;x++)for(let y=0;y<4;y++)d+=`<circle cx="${30+x*40}" cy="${30+y*40}" r="3.2" fill="#fff"/>`;
 let l='';for(let x=0;x<3;x++)for(let y=0;y<3;y++)l+=`<rect x="${36+x*40}" y="${36+y*40}" width="28" height="28" rx="14" transform="rotate(45 ${50+x*40} ${50+y*40})"/>`;
 return `<svg class="kolam" viewBox="0 0 180 180" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width="2.4">${l}<circle cx="90" cy="90" r="74"/></g>${d}</svg>`})();

/* ---------- Tracking ---------- */
const studied=k=>{const d=st.days[k];return d&&(d.min>=10||d.tests>0)};
function pastDays(n){const out=[];const d=new Date();for(let i=1;i<=n;i++){const x=new Date(d);x.setDate(d.getDate()-i);const k=dk(x);if(k<st.first)break;out.push(k)}return out}
function streak(){let s=studied(dk())?1:0,last=-99;const ks=pastDays(365);for(let i=0;i<ks.length;i++){if(studied(ks[i]))s++;else if(s>0&&i-last>=7&&i+1<ks.length&&studied(ks[i+1]))last=i;else break}return s}   // one missed day in 7 is forgiven (streak freeze)
function missRun(){let m=0;for(const k of pastDays(60)){if(studied(k))break;m++}return m}
function missTotal(n){return pastDays(n).filter(k=>!studied(k)).length}
function oldSlots(s){const a=toMm(s.wS||'07:00'),c=toMm(s.wE||'21:00'),o=[];for(let m=a;m<=c;m+=Math.max(15,+s.wEvery||45))o.push(m);return o}
function toMm(t){const[h,m]=String(t).split(':').map(Number);return h*60+(m||0)}
const WN=()=>Math.max(1,Math.min(20,+st.settings.wN||8));
function wSlotsOf(on,n,wS,wE){if(!on)return[];const a=toMm(wS||'07:00'),c=toMm(wE||'21:00');if(n<=1||c<=a)return[fromM(a)];const g=(c-a)/(n-1),o=[];for(let i=0;i<n;i++)o.push(fromM(Math.round((a+g*i)/5)*5));return[...new Set(o)]}
function waterSlots(){const s=st.settings;return wSlotsOf(s.wOn!==false,WN(),s.wS,s.wE)}
const gapTxt=sl=>{if(sl.length<2)return'';const g=toMm(sl[1])-toMm(sl[0]),h=Math.floor(g/60),m=g%60;return EN()?(h?h+' h ':'')+(m?m+' min':''):(h?h+' மணி ':'')+(m?m+' நிமிடம்':'')};
function daysLeft(){if(!st.settings.examDate)return null;const t=new Date(st.settings.examDate+'T00:00');return Math.ceil((t-new Date())/864e5)}
const needCommit=()=>!st.commitAt||(new Date()-new Date(st.commitAt+'T00:00'))/864e5>=7;
const sortedSched=()=>st.sched.slice().sort((a,b)=>a.t<b.t?-1:1);

/* ---------- Teacher: strict from the first missed day ---------- */
function teacher(){
 const en=EN(),nm=st.settings.name?st.settings.name+', ':'',m=missRun(),s=streak(),g=+st.settings.goal||60,t=day(),dl=daysLeft(),ex=st.settings.exam;
 const exam=dl!=null&&dl>0?(en?` Only ${dl} days left for ${ex}.`:` ${ex} தேர்வுக்கு இன்னும் ${dl} நாள் தான் இருக்கு.`):'';
 const hrs=x=>Math.round(x*g/60*10)/10,cap=x=>x.charAt(0).toUpperCase()+x.slice(1);
 if(t.snooze>=3)return{strict:1,l:en?[cap(`${nm}you have pushed it ${t.snooze} times today.`),`“Later” is not a time. Open the book now – 2 minutes, that is all.${exam}`]:[`${nm}இன்னைக்கு ${t.snooze} தடவை ‘அப்புறம்’னு தள்ளிப் போட்டாச்சு.`,`‘அப்புறம்’ங்கிறது ஒரு நேரம் இல்ல. இப்போவே 2 நிமிஷம் மட்டும் – புத்தகத்த திறந்து வைங்க.${exam}`]};
 {const mx=[...missedEx(dk()),...missedEx(yday())];if(mx.length){const sc=scold([...new Set(mx.map(x=>x.name))]);return{strict:MOT().tone!=='kind',l:[en?sc[1]:sc[0]].concat(exam?[exam.trim()]:[])}}}
 if(m>=2)return{strict:1,l:en?[`${nm}${m} days in a row with no study. This is how exams are lost.`,`That is ${hrs(m)} hours gone – enough to finish a whole unit. Now you must work harder just to get back to where you were.`,`In a government exam one mark puts a thousand people ahead of you. No excuses today. Press the button below – right now.${exam}`]:[`${nm}${m} நாள் தொடர்ந்து படிக்கல. இப்படித்தான் தேர்வு கை நழுவிப் போகும்.`,`${hrs(m)} மணி நேரம் போச்சு – ஒரு முழு இயலை முடிக்க அது போதும். இப்போ பழைய இடத்துக்கு வரவே இன்னும் அதிகம் உழைக்கணும்.`,`அரசு வேலைத் தேர்வுல ஒரு மார்க்ல ஆயிரம் பேர் முன்னாடி போயிடுவாங்க. இன்னைக்கு எந்த சாக்கும் வேண்டாம். கீழ இருக்குற பட்டனை இப்போவே அழுத்துங்க.${exam}`]};
 if(m===1){const w=missTotal(7);return{strict:1,l:en?[cap(`${nm}yesterday you did not study. I noticed.`),`One skipped day becomes two, and two becomes a habit. ${hrs(1)} ${hrs(1)===1?'hour is':'hours are'} already lost${w>1?` – and that is ${w} missed days this week`:''}. Today you make it up: sit now, and do ${g+15} minutes, not ${g}.${exam}`]:[`${nm}நேத்து படிக்கல. நான் கவனிச்சேன்.`,`ஒரு நாள் விட்டா ரெண்டு நாள் ஆகும், ரெண்டு நாள் பழக்கம் ஆயிடும். ஏற்கனவே ${hrs(1)} மணி நேரம் போச்சு${w>1?` – இந்த வாரம் மட்டும் ${w} நாள் விட்டாச்சு`:''}. இன்னைக்கு ஈடுகட்டணும்: இப்போவே உட்காருங்க, ${g} இல்ல, ${g+15} நிமிஷம்.${exam}`]}}
 if(s>=7)return{l:en?[`${nm}${s} days in a row! This is the real secret of success.`,`Don't break the chain today.${exam}`]:[`${nm}${s} நாள் தொடர்ச்சியா படிச்சிருக்கீங்க! இதுதான் வெற்றியோட ரகசியம்.`,`இன்னைக்கும் இந்த சங்கிலிய உடைக்காதீங்க.${exam}`]};
 if(s>=2)return{l:en?[`${nm}${s}-day streak – going well!`,`Only ${Math.max(0,g-t.min)} minutes left for today.${exam}`]:[`${nm}${s} நாள் தொடர்ச்சி – நல்லா போகுது!`,`இன்னைக்கு ${Math.max(0,g-t.min)} நிமிஷம் தான் பாக்கி.${exam}`]};
 return{l:en?[cap(`${nm}welcome! No big target today.`),`Sit for 2 minutes and open the book. Sitting down is the hard part – you will handle the rest.${exam}`]:[`${nm}வணக்கம்! இன்னைக்கு பெரிய இலக்கு வேண்டாம்.`,`2 நிமிஷம் உட்கார்ந்து புத்தகத்த திறங்க. உட்கார்றது தான் கஷ்டம் – மீதியெல்லாம் நீங்க பாத்துக்குவீங்க.${exam}`]};
}

/* ---------- Sound, voice, notifications ---------- */
const SM=()=>st.settings.sm;   // 'voice' | 'beep' | 'mute'
let ac=null,pendingSay=null;
const unlock=()=>{try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume()}catch(e){}if(pendingSay){const p=pendingSay;pendingSay=null;say(p[0],p[1],true)}};
document.addEventListener('pointerdown',unlock,{passive:true});
function beep(){if(SM()==='mute'||!ac)return;try{[0,.35,.7].forEach(t=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=880;g.gain.setValueAtTime(.0001,ac.currentTime+t);g.gain.exponentialRampToValueAtTime(.35,ac.currentTime+t+.02);g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+t+.28);o.connect(g).connect(ac.destination);o.start(ac.currentTime+t);o.stop(ac.currentTime+t+.3)})}catch(e){}try{navigator.vibrate&&navigator.vibrate([300,150,300,150,300])}catch(e){}}
const synth=window.speechSynthesis;
function voiceFor(lang){if(!synth)return null;const v=synth.getVoices();return v.find(x=>x.lang&&x.lang.replace('_','-').toLowerCase().startsWith(lang))||null}
/* Speak out loud in the user's language; falls back to English if the phone has no Tamil voice. */
function say(ta,en,force){
 if(!synth||(SM()!=='voice'&&!force))return false;
 let text=EN()?en:ta,lang=EN()?'en':'ta',v=voiceFor(lang);
 if(!v&&lang==='ta'&&synth.getVoices().length){text=en;lang='en';v=voiceFor('en')}
 try{synth.cancel();const u=new SpeechSynthesisUtterance(text);u.lang=lang==='ta'?'ta-IN':'en-IN';if(v)u.voice=v;u.volume=1;u.rate=lang==='ta'?.95:1;u.pitch=1;
  u.onerror=e=>{if(e.error==='not-allowed')pendingSay=[ta,en]};synth.speak(u)}catch(e){pendingSay=[ta,en]}
 return true}
if(synth)synth.onvoiceschanged=()=>{};
async function notify(title,body,tag){
 if(!winOwn())return;   // one window rings, the others stay quiet
 if(qz&&!qz.done&&/^m[tj]/.test(tag||'')){(notify.q=notify.q||[]).push([title,body,tag]);return}
 try{if(!('Notification' in window)||Notification.permission!=='granted')return;
  const o={body,tag:tag||'padippu',renotify:true,icon:'icons/icon-192.png',badge:'icons/badge-96.png',vibrate:SM()==='mute'?[]:[300,150,300],data:{url:'./'}};
  const reg=navigator.serviceWorker&&await navigator.serviceWorker.getRegistration();
  if(reg)await reg.showNotification(title,o);else new Notification(title,o)}catch(e){}}

/* ---------- Alerts (while the app is open or alive in the background) ---------- */
let snoozeQ=[],openAlert=null;
const sheet=h=>{$('sheet').innerHTML=h;$('sheet').classList.add('on');const pn=$('sheet').querySelector('.panel .in');if(pn&&$('sheet').querySelector('.scrim[data-close]')&&!pn.querySelector('.shx'))pn.insertAdjacentHTML('afterbegin',`<button class="shx" data-close="1" aria-label="${esc(L('close'))}">${ic('x',18)}</button>`);navGuard()};
/* Phone/browser Back: while something is open (sheet, test, result, TNPSC list) Back first closes/leaves that, never the app or a running test. */
const isDeep=()=>$('sheet').classList.contains('on')||!!qz||!!tnv;
function navGuard(){navGuard.href=location.href;try{const pd=history.state&&history.state.pd;if(isDeep()&&!pd)history.pushState({pd:1},'');}catch(e){}}
addEventListener('popstate',e=>{if(e.state&&e.state.pd)return;if(location.href!==navGuard.href)return;   // address changed = page navigation (hashchange handles it), not Back over our own step
 if($('sheet').classList.contains('on')){if(!openAlert||$('sheet').querySelector('.scrim[data-close]'))unsheet();else unsheet()}
 else if(qz&&!qz.done&&(qz.mode==='hf'||qz.mode==='hl')){hfEnd()}
 else if(qz&&!qz.done){if(qz.items.some(x=>x.pick!=null)||qz.mk)exitSheet();else{qz=null}}
 else if(qz&&qz.done){qz=null}
 else if(tnv){tnv=null}
 else if(gsv){gsv=null}
 else return;
 crumb('back');if(!$('sheet').classList.contains('on')||qz&&!qz.done)render();navGuard()});
const unsheet=()=>{$('sheet').classList.remove('on');$('sheet').innerHTML='';openAlert=null;navGuard()};
function alertSheet(a){ // a={title,body,kind,ta,en}
 if(qz&&!qz.done){alertSheet.q=a;return}   // never over a running quiz – shown when it ends
 const t=day();openAlert=Object.assign({},a,{last:Date.now(),n:1});
 beep();say(a.ta,a.en);notify(a.title,a.body,a.kind);
 sheet(`<div class="scrim"></div><div class="panel" role="alertdialog" aria-modal="true" aria-labelledby="alT"><div class="in"><div class="grab"></div>
 <div class="tch${t.snooze>=2?' strict':''}"><div class="av">${EN()?'T':'ஆ'}</div><div><div class="who">${L('says')}</div><div class="bub"><h2 id="alT">${esc(a.title)}</h2><p class="mute" style="margin-top:6px">${esc(a.body)}</p></div></div></div>
 <div class="two" style="margin-top:18px"><button class="ghost" id="aLater">${ic('clock',18)} ${L('later')}</button><button class="pri" id="aDo">${ic(a.kind==='water'?'drop':'check',18)} ${a.kind==='water'?L('drankBtn'):L('startBtn')}</button></div>
 <p class="mute" id="aMsg" style="text-align:center;margin-top:12px"></p></div></div>`);
 $('aDo').onclick=()=>{const t=day();if(a.kind==='exam'){if(synth)synth.cancel();return startExam(a.xid)}if(a.kind==='water'){t.water++;save()}else if(a.id&&!t.done.includes(a.id)&&a.kind!=='study'){t.done.push(a.id);save()}unsheet();if(synth)synth.cancel();if(a.kind==='study')startSit();else render()};
 $('aLater').onclick=()=>{const t=day();t.snooze++;save();$('aMsg').textContent=t.snooze>=3?L('later3'):L('later1');if(synth)synth.cancel();const x=openAlert;setTimeout(()=>{unsheet();render()},1800);snoozeQ.push({at:Date.now()+5*60e3,a:x})};
}
function tick(){
 if(tm||!winOwn())return;const now=toM(hm()),t=day();
 // re-nag an alert nobody answered
 if(openAlert&&Date.now()-openAlert.last>=5*60e3){openAlert.last=Date.now();openAlert.n++;beep();const nm=nmc();say(L('sayAgain',{n:nm})+' '+openAlert.ta,openAlert.en+' '+W.sayAgain[1].replace('{n}',nm),false);notify(openAlert.title,openAlert.body,openAlert.kind);return}
 if(openAlert||$('sheet').classList.contains('on'))return;
 for(const x of st.exams){if(exStat(x)!=='wait'&&exStat(x)!=='miss')continue;const m=toM(x.t),nm=nmc(),q=exN(x);
  const fire=(key,at,a)=>{if(at<=now&&now-at<=10&&!t.al.includes(key)){t.al.push(key);save();alertSheet(Object.assign({xid:x.id,kind:'exam'},a));return true}return false};
  if(x.rem&&fire('xp'+x.id+x.t,m-x.rem,{title:(nm?nm+' ':'')+L('exPreT',{m:x.rem}),body:x.name+' · '+q+' Q · '+x.t,ta:W.sayExPre[0].replace('{n}',nm).replace('{m}',x.rem).replace('{x}',x.name),en:W.sayExPre[1].replace('{n}',nm).replace('{m}',x.rem).replace('{x}',x.name)}))return;
  if(fire('x'+x.id+x.t,m,{title:(nm?nm+' ':'')+L('exNowT'),body:x.name+' · '+q+' Q · '+exMinX(x)+' min',ta:W.sayEx[0].replace('{n}',nm).replace('{x}',x.name).replace('{q}',q),en:W.sayEx[1].replace('{n}',nm).replace('{x}',x.name).replace('{q}',q)}))return;
  {const sc=scold([x.name]);if(fire('xl'+x.id+x.t,m+GRACE,{title:L('missEx',{t:x.t+' '+x.name}),body:EN()?sc[1]:sc[0],ta:sc[0],en:sc[1]}))return}}
 for(const s of sortedSched()){const m=toM(s.t),key='s'+s.id+s.t;if(m<=now&&now-m<=10&&!t.al.includes(key)&&!t.done.includes(s.id)){t.al.push(key);save();const l=lbl(s),nm=nmc();
  alertSheet({id:s.id,title:(nm?nm+' ':'')+l,body:L('timeUp')+s.t,kind:isStudy(s)?'study':'task',ta:W.sayTask[0].replace('{n}',nm).replace('{t}',l),en:W.sayTask[1].replace('{n}',nm).replace('{t}',l)});return}}
 for(const w of waterSlots()){const m=toM(w),key='w'+w;if(m<=now&&now-m<=10&&!t.al.includes(key)){t.al.push(key);save();const nm=nmc();
  alertSheet({title:(nm?nm+' ':'')+L('waterAl'),body:L('waterBody'),kind:'water',ta:W.sayWater[0].replace('{n}',nm),en:W.sayWater[1].replace('{n}',nm)});return}}
 const i=snoozeQ.findIndex(x=>x.at<=Date.now());if(i>=0){const x=snoozeQ.splice(i,1)[0];alertSheet(x.a)}
}
setInterval(tick,15000);
/* ---------- One window rings ----------
 Same browser, several windows/tabs (or the installed app + a browser tab): only ONE owns the reminders,
 so water/exam alerts never come twice. The installed app wins; otherwise the newest window. Others stay
 quiet with a "Ring here" bar. A browser tab, while the app was used installed in the last 14 days, shows
 "open the installed app" and stays quiet unless the student taps "Use here anyway".
 Data typed in one window is merged into the others (storage event), so nothing is lost between them. */
const OWN='padippu.owner',INST='padippu.inst',isSA=()=>{try{return matchMedia('(display-mode: standalone)').matches||navigator.standalone===true}catch(e){return false}};
const WIN={id:Math.random().toString(36).slice(2,10),sa:isSA(),f:false};
const ownRec=()=>{try{return JSON.parse(localStorage.getItem(OWN)||'null')}catch(e){return null}};
const instRecent=()=>{const v=+localStorage.getItem(INST)||0;return !!v&&Date.now()-v<14*864e5};
const winOwn=()=>{if(winMuted())return false;const o=ownRec();return !o||o.id===WIN.id};
const winMuted=()=>!WIN.sa&&!WIN.f&&instRecent();   // browser tab while the installed app is in use
function winClaim(){try{localStorage.setItem(OWN,JSON.stringify({id:WIN.id,sa:WIN.sa,f:WIN.f,at:Date.now()}))}catch(e){}}
function winBeat(boot){if(WIN.sa)try{localStorage.setItem(INST,String(Date.now()))}catch(e){}
 const o=ownRec(),stale=!o||Date.now()-(o.at||0)>90e3;   // hidden tabs tick slowly – be patient
 if(o&&o.id===WIN.id)return winClaim();
 if(WIN.f||(stale||boot&&!o.sa||WIN.sa&&!o.sa&&!o.f)&&!winMuted())winClaim()}
winBeat(true);setInterval(()=>winBeat(),15e3);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)winBeat()});
addEventListener('pagehide',()=>{const o=ownRec();if(o&&o.id===WIN.id)try{localStorage.removeItem(OWN)}catch(e){}});
function winBar(){if(qz&&!qz.done)return '';
 if(winMuted()&&!sessionStorage.getItem('padippu.instX'))return `<div class="card winb"><p>${L('instUse')}</p><div class="two"><button class="ghost sm" id="winX">${ic('x',16)} ${L('close')}</button><button class="sm" id="winHere">${L('instHere')}</button></div></div>`;
 if(!winOwn()&&!winMuted())return `<div class="card winb"><p>${L('winOther')}</p><button class="sm" id="winHere">${ic('bell',16)} ${L('winHere')}</button></div>`;
 return ''}
const winKey=()=>(winOwn()?'o':'n')+(winMuted()?'m':'')+(sessionStorage.getItem('padippu.instX')?'x':'');
const calm=()=>!(qz&&!qz.done)&&!$('sheet').classList.contains('on')&&!(document.activeElement&&/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName));
addEventListener('storage',e=>{
 if(e.key===OWN){const o=ownRec();if(o&&o.id!==WIN.id)WIN.f=false;if(render.wk!==winKey()&&calm())render();return}
 if(e.key===KEY&&e.newValue){try{const o=JSON.parse(e.newValue),c=st.cloud;st=mergeData(st,o);
   if(o.cloud&&(o.cloud.exp||0)>((c&&c.exp)||0))st.cloud=o.cloud;   // the other window refreshed the login
   if(calm())render()}catch(_){}}});
/* What did you miss while the app was closed? Read it out loud on open. */
function missed(){const t=day(),now=toM(hm()),from=st.obAt&&st.obAt.slice(0,10)===dk()?toM(st.obAt.slice(11,16)):-1;   // don't blame slots before the app was set up
 const passed=waterSlots().filter(w=>toM(w)<now-10&&toM(w)>from).length;
 const w=Math.max(0,passed-t.water),tasks=sortedSched().filter(s=>toM(s.t)<now-10&&toM(s.t)>from&&!t.done.includes(s.id));return{w,tasks,x:missedEx(dk()).filter(x=>toM(x.t)>from)}}
function missedReport(force){
 if(!st.settings.ob||tm||qz&&!qz.done||!winOwn())return;const t=day();if(!force&&t.rep&&Date.now()-t.rep<45*60e3)return;
 const m=missed();if(!m.w&&!m.tasks.length&&!m.x.length)return;t.rep=Date.now();save();
 const nm=nmc(),tl=m.tasks.map(lbl),tsTa=tl.slice(0,3).join(', '),tsEn=tsTa;
 const sx=m.x.length?scold(m.x.map(x=>x.name)):['',''];
 const ta=[sx[0],nm&&!sx[0]?nm:'',m.w?W.sayMissW[0].replace('{n}',m.w):'',m.tasks.length?W.sayMissT[0].replace('{n}',m.tasks.length).replace('{t}',tsTa):'','இப்போவே ஆரம்பிங்க!'].filter(Boolean).join(' ');
 const en=[sx[1],nm&&!sx[1]?nm:'',m.w?W.sayMissW[1].replace('{n}',m.w):'',m.tasks.length?W.sayMissT[1].replace('{n}',m.tasks.length).replace('{t}',tsEn):'','Start right now!'].filter(Boolean).join(' ');
 beep();say(ta,en);
 sheet(`<div class="scrim"></div><div class="panel" role="alertdialog" aria-modal="true" aria-label="${esc(L('missT'))}"><div class="in"><div class="grab"></div>
 <div class="tch strict"><div class="av">${EN()?'T':'ஆ'}</div><div><div class="who">${L('missT')}</div><div class="bub missed"><ul style="margin:0;padding-left:18px">
 ${m.x.map(x=>`<li><b>${L('missEx',{t:esc(x.t+' · '+x.name)})}</b></li>`).join('')}${m.w?`<li>${L('missWater',{n:m.w})}</li>`:''}${m.tasks.map(s=>`<li>${L('missTask',{t:esc(s.t+' · '+lbl(s))})}</li>`).join('')}</ul></div></div></div>
 <div class="two" style="margin-top:18px">${m.w?`<button id="mW">${ic('drop',18)} ${L('drankBtn')}</button>`:'<span></span>'}<button class="pri" id="mOk">${ic('check',18)} ${L('okGotIt')}</button></div>${m.x.length?`<button class="pri" data-xgo="${m.x[0].id}" style="width:100%;margin-top:10px;background:var(--acc)">${ic('play',18)} ${L('startBtn')} – ${esc(m.x[0].name)}</button>`:''}</div></div>`);
 $('mOk').onclick=()=>{if(synth)synth.cancel();unsheet();render()};
 if($('mW'))$('mW').onclick=()=>{t.water++;save();if(synth)synth.cancel();unsheet();render();toast(L('niceWater')+t.water+' / '+waterSlots().length)};
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden){render();setTimeout(()=>missedReport(),600);setTimeout(()=>syncNow(),1500);setTimeout(()=>mtLoad(),2500)}else if(C().dirty)syncNow()});
addEventListener('online',()=>syncNow());

/* ---------- Sit + focus timer ---------- */
let tm=null;
function startSit(){tm={phase:'warm',len:120,end:Date.now()+120e3,seg:Date.now()};drawTimer(true)}
function credit(){if(tm&&tm.phase!=='brk'){const m=Math.floor((Date.now()-tm.seg)/60000);if(m>0){day().min+=m;save()}}}
function closeT(){unsheet();render()}
function drawTimer(first){
 if(!tm)return;const left=Math.max(0,tm.end-Date.now()),p=1-left/(tm.len*1000),mm=pad(Math.floor(left/60000)),ss=pad(Math.floor(left/1000)%60),C=2*Math.PI*120;
 if(first||!$('tArc')){sheet(`<div class="focus" role="dialog" aria-modal="true"><div>
  <p class="mute" style="color:rgb(255 255 255/.75)" id="tPh"></p>
  <svg class="big" viewBox="0 0 280 280"><circle cx="140" cy="140" r="120" fill="none" stroke="rgb(255 255 255/.16)" stroke-width="14"/><circle id="tArc" class="arc" cx="140" cy="140" r="120" fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C}" transform="rotate(-90 140 140)"/><text id="tTx" x="140" y="158" text-anchor="middle" font-family="Catamaran" font-weight="800" font-size="58" fill="#fff"></text></svg>
  <h2 id="tH"></h2><p id="tL" style="margin:8px 0 26px;opacity:.85"></p>
  <button class="ghostw" id="tStop">${ic('x',18)} ${L('stop')}</button></div></div>`);
  $('tStop').onclick=()=>{const l=tm?tm.end-Date.now():0;credit();const early=tm&&tm.phase==='focus'&&l>60e3;tm=null;closeT();if(early)toast(L('early'))};}
 $('tArc').style.strokeDashoffset=C*(1-p);$('tTx').textContent=mm+':'+ss;
 $('tH').textContent=L({warm:'sat',focus:'focusT',brk:'brkT'}[tm.phase]);$('tL').textContent=L({warm:'warmL',focus:'focusL',brk:'brkL'}[tm.phase]);
 $('tPh').textContent=tm.phase==='brk'?'':L('minsOf',{a:day().min,b:st.settings.goal});
 if(left<=0){credit();beep();
  if(tm.phase==='warm'){tm=null;const nm=nmc();say(`${nm} பாத்தீங்களா? உட்கார்ந்துட்டீங்க! இன்னும் 25 நிமிஷம் போலாமா?`,`${nm} see? You sat down! Shall we do 25 more minutes?`);
   sheet(`<div class="focus" role="dialog" aria-modal="true"><div><svg class="big" style="width:120px" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${IP.check}</svg><h1>${L('seeT')}</h1><p style="margin:10px 0 26px;opacity:.85">${L('seeP')}</p>
   <div class="two"><button class="ghostw" id="no">${L('enough')}</button><button class="wbtn" id="go">${ic('play',18)} ${L('go')}</button></div></div></div>`);
   $('go').onclick=()=>{tm={phase:'focus',len:1500,end:Date.now()+1500e3,seg:Date.now()};drawTimer(true)};$('no').onclick=closeT;return}
  if(tm.phase==='focus')say('25 நிமிஷம் முடிஞ்சது! சூப்பர். 5 நிமிஷம் ஓய்வு – தண்ணி குடிங்க.','25 minutes done! Great. Take 5 minutes – drink water.');else say('ஓய்வு முடிஞ்சது. மறுபடி உட்காருங்க!','Break over. Sit down again!');
  tm=tm.phase==='focus'?{phase:'brk',len:300,end:Date.now()+300e3,seg:Date.now()}:{phase:'focus',len:1500,end:Date.now()+1500e3,seg:Date.now()};
 }
}
setInterval(()=>{if(tm)drawTimer()},1000);
function toast(m){document.querySelector('.toast')?.remove();const d=document.createElement('div');d.className='toast';d.setAttribute('role','status');d.textContent=m;document.body.append(d);setTimeout(()=>d.remove(),3600)}

/* ---------- Install (PWA) ---------- */
let deferred=null;
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent);
addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;render()});
addEventListener('appinstalled',()=>{deferred=null;toast(L('instDone'));render()});
function installCard(compact){
 if(standalone())return compact?'':`<div class="card"><p>${L('instDone')}</p><p class="mute sm" style="margin-top:4px">${L('offline')}</p></div>`;
 return `<div class="card"><div class="inst"><span class="mi" style="width:44px;height:44px;border-radius:14px;display:grid;place-items:center;background:var(--brandSoft);color:var(--brand);flex:none">${ic('phone')}</span><div style="flex:1"><h3>${L('instT')}</h3><p class="mute sm">${L('instP')}</p></div></div>
 ${deferred?`<button class="pri" id="inst" style="width:100%;margin-top:12px">${ic('dl',18)} ${L('instBtn')}</button>`:`<p class="mute sm" style="margin-top:10px">${isIOS?L('instIos'):L('instAnd')}</p>`}</div>`}

/* ---------- Shared bits ---------- */
const top=()=>`<div class="top"><div class="brand"><img class="logo" src="icons/logo-68.png" alt="" width="34" height="34">${L('app')}</div>
 <div class="seg" role="group" aria-label="Language"><button id="lTa" aria-pressed="${!EN()}">தமிழ்</button><button id="lEn" aria-pressed="${EN()}">EN</button></div></div>`;
function teacherCard(){const T=teacher();return `<div class="card tch${T.strict?' strict':''}"><div class="av">${EN()?'T':'ஆ'}</div><div><div class="who">${L('teacher')}${T.strict?`<span class="tag">${L('strict').replace(/[()]/g,'')}</span>`:''}<button class="ib ghost" id="sayT" aria-label="${esc(L('testVoice'))}" style="margin-left:auto;width:34px;height:34px;min-height:34px">${ic('vol',18)}</button></div><div class="bub">${T.l.map(x=>`<p>${esc(x)}</p>`).join('')}</div></div></div>`}

/* ---------- Today ---------- */
/* ---- v2.5: search, skip question kinds (Settings → Advanced), weekly summary ---- */
Object.assign(W,{
 srchT:['கேள்வி தேடல்','Search questions'],srchPh:['சொல்லைத் தட்டச்சு செய்க (எ.கா. கம்பர்)','Type a word (e.g. கம்பர்)'],srchN:['{n} கேள்விகள் பொருந்துகின்றன','{n} questions match'],srchNone:['பொருந்தும் கேள்வி இல்லை','No matching questions'],
 advT:['மேம்பட்ட அமைப்புகள்','Advanced settings'],skipT:['பயிற்சியில் தவிர்க்க வேண்டிய கேள்வி வகைகள்','Question types to skip in practice'],skipP:['தேர்ந்தெடுத்த வகைகள் பயிற்சி, தேர்வுகளில் வராது. மறுபார்வை, தவறியவை பாதிக்காது.','Ticked types will not appear in practice or exams. Revision and wrong-answer practice are not affected.'],
 skipOn:['{n} வகை தவிர்க்கப்படுகிறது','{n} question type(s) skipped'],skipCh:['மாற்று','Change'],
 sk_kAdh:['திருக்குறள் – எந்த அதிகாரம்?','Thirukkural – which adhikaram?'],sk_kFill:['திருக்குறள் – விடுபட்ட சொல் / நிறைவு செய்க','Thirukkural – fill in the missing word'],sk_kMean:['திருக்குறள் – பொருள் / அணி','Thirukkural – meaning / figure of speech'],
 sk_author:['ஆசிரியர் / இயற்றியவர் யார்?','Who wrote it? (author)'],sk_year:['ஆண்டு / காலம்','Years and dates'],sk_gram:['பிரித்தல், சேர்த்தல், இலக்கணக் குறிப்பு','Split / join words, grammar notes'],sk_match:['பொருத்துக / வரிசைப்படுத்துக','Match / put in order'],
 wkT:['இந்த வாரச் சுருக்கம்','This week at a glance'],wkQ:['கேள்விகள்','Questions'],wkAcc:['சரியானவை','Accuracy'],wkMin:['படித்த நிமிடம்','Study minutes'],wkEx:['தேர்வுகள்','Exams'],wkDays:['படித்த நாட்கள்','Days studied'],
 wkBest:['சிறந்த இயல்','Strongest iyal'],wkWeak:['கவனம் தேவை','Needs work'],wkNone:['இந்த வாரம் பயிற்சி இல்லை. நாளை முதல் தொடங்குங்கள்!','No practice this week. Start again tomorrow!'],
 wkShare:['பகிர்','Share'],wkTxt:['📊 {nm}என் வாரச் சுருக்கம் – கல்வியே துணை\n{q} கேள்விகள் · {a}% சரி · {m} நிமிடம் · {d}/7 நாட்கள்','📊 {nm}my week on Study Buddy\n{q} questions · {a}% correct · {m} minutes · {d}/7 days'],
 verL:['பதிப்பு','Version']
});
const KINDS=[
 ['kAdh',q=>q.src==='kural'&&/அதிகார/.test(q.q)],
 ['kFill',q=>q.src==='kural'&&!/அதிகார/.test(q.q)&&/____|நிறைவு|விடுபட்ட|கோடிட்ட/.test(q.q)],
 ['kMean',q=>q.src==='kural'&&!/அதிகார/.test(q.q)&&/பொருள்|அணி/.test(q.q)],
 ['author',q=>/ஆசிரியர்|இயற்றியவர்|எழுதியவர்|பாடியவர்|படைத்தவர்|போற்றியவர்/.test(q.q)],
 ['year',q=>/ஆண்டு/.test(q.q)],
 ['gram',q=>/பிரித்|பிரிக்க|சேர்த்|இலக்கணக் குறிப்பு|பகுபத|உறுப்பிலக்கண|புணர்ச்சி/.test(q.q)],
 ['match',q=>/பொருத்து|பொருந்தா|சரியான இணை|வரிசைப்படுத்/.test(q.q)]];
const SK=()=>Array.isArray(st.settings.skip)?st.settings.skip:(st.settings.skip=[]);
const kindOk=q=>{const s=SK();return !s.length||!KINDS.some(([k,f])=>s.includes(k)&&f(q))};
const norm=s=>String(s).toLowerCase().replace(/[\s‌‍.,;:!?'"‘’“”()\-–—_/]+/g,' ').trim();
const qText=q=>q._t||(q._t=norm([q.q,q.o[q.a],q.l,q.e||''].join(' ')));
const srchOk=q=>!F.qq||qText(q).includes(norm(F.qq));
function skipCard(){const s=SK();return `<details class="card adv"${s.length?' open':''}><summary style="display:flex;justify-content:space-between;align-items:center;cursor:pointer;font-weight:600">${L('advT')} ${ic('right',16)}</summary>
 <p class="label" style="margin:14px 0 4px">${L('skipT')}</p><p class="mute sm" style="margin-bottom:8px">${L('skipP')}</p>
 <div class="stack" style="gap:2px">${KINDS.map(([k])=>`<label class="tog"><input type="checkbox" data-skip="${k}" ${s.includes(k)?'checked':''}><span>${L('sk_'+k)}</span></label>`).join('')}</div></details>`}
function srchBox(){const has=!!F.qq,m=has&&Q?pool():[];
 return `<div><p class="label">${L('srchT')}</p><input id="qq" type="search" value="${esc(F.qq||'')}" placeholder="${esc(L('srchPh'))}" enterkeyhint="search" autocomplete="off" aria-label="${esc(L('srchT'))}">
 ${has?`<div class="srch">${m.length?`<p class="mute sm" style="margin:8px 4px">${L('srchN',{n:m.length})}</p>${m.slice(0,4).map(q=>`<div class="sq"><p>${esc(q.q)}</p><small>✔ ${esc(ans(q))} · ${esc(stdShort(q.s))}${q.s?' · '+L('iyal')+' '+q.i:''}</small></div>`).join('')}`:`<p class="mute sm" style="margin:8px 4px">${L('srchNone')}</p>`}</div>`:''}</div>`}
/* Weekly summary: shown on Sunday (this week) and Monday (last week) until dismissed. */
function wkEnd(){const d=new Date();if(d.getDay()===1)d.setDate(d.getDate()-1);return d.getDay()===0?dk(d):null}
function wkStats(end){const e=kDate(end),ks=[];for(let i=6;i>=0;i--){const d=new Date(e);d.setDate(d.getDate()-i);ks.push(dk(d))}
 const set=new Set(ks),h=st.hist.filter(x=>set.has(x.d)),q=h.reduce((a,x)=>a+x.n,0),s=h.reduce((a,x)=>a+x.s,0);
 let min=0,days=0,xk=0,xm=0;const mi={};for(const k of ks){const d=st.days[k];if(d){min+=d.min||0;if(studied(k))days++;for(const j in d.mi||{}){const m=mi[j]||(mi[j]=[0,0]);m[0]+=d.mi[j][0];m[1]+=d.mi[j][1]}}
  for(const[,stt]of exDay(k)){if(stt==='done')xk++;else if(stt==='miss')xm++}}
 const r=Object.entries(mi).filter(([,m])=>m[1]>=5).map(([k,m])=>({k,p:Math.round(m[0]/m[1]*100)})).sort((a,b)=>b.p-a.p);
 return{q,a:q?Math.round(s/q*100):0,min,days,xk,xm,best:r[0],weak:r.length>1?r[r.length-1]:null}}
const miName=k=>{const[s,t,i]=k.split('|').map(Number);return stdShort(s)+(termsOf(s).length>1?'.'+t:'')+' · '+L('iyal')+' '+i+(META[s]?' · '+iyalName(s,t,i):'')};
function wkCard(){const end=wkEnd();if(!end||st.wkSeen===end)return '';const w=wkStats(end);
 const tile=(v,l)=>`<div class="wt"><b>${v}</b><span>${l}</span></div>`;
 return `<div class="card wk"><div class="row" style="justify-content:space-between"><p class="label" style="margin:0">📊 ${L('wkT')}</p><button class="ghost" id="wkX" aria-label="close" style="min-height:32px;padding:0 6px">${ic('x',18)}</button></div>
 ${w.q||w.min?`<div class="wts">${tile(w.q,L('wkQ'))}${tile(w.a+'%',L('wkAcc'))}${tile(w.min,L('wkMin'))}${tile(w.days+'/7',L('wkDays'))}${w.xk+w.xm?tile(w.xk+'/'+(w.xk+w.xm),L('wkEx')):''}</div>
 ${w.best?`<p class="sm" style="margin-top:10px">💪 ${L('wkBest')}: <b>${esc(miName(w.best.k))}</b> (${w.best.p}%)</p>`:''}${w.weak?`<p class="sm">🎯 ${L('wkWeak')}: <b>${esc(miName(w.weak.k))}</b> (${w.weak.p}%)</p>`:''}
 <button id="wkSh" style="width:100%;margin-top:10px">${ic('send',18)} ${L('wkShare')}</button>`:`<p class="mute" style="margin-top:8px">${L('wkNone')}</p>`}</div>`}
function wkShare(){const w=wkStats(wkEnd()||dk()),t=L('wkTxt',{nm:nmc()?nmc()+' ':'',q:w.q,a:w.a,m:w.min,d:w.days})+'\nhttps://karthitv89.github.io/learning-buddy/';
 if(navigator.share)navigator.share({text:t}).catch(()=>{});else window.open('https://wa.me/?text='+encodeURIComponent(t),'_blank')}
/* ---- v2.6 Hands-free: reads questions aloud; voice-answer mode listens for the answer, listen-only mode reads the answer. ---- */
Object.assign(W,{
 hfT:['கை இல்லா பயிற்சி','Hands-free practice'],hfD:['சமைக்கும்போதும் வேலை செய்யும்போதும் – கேள்வியைக் கேட்டு, குரலால் பதில் சொல்லுங்கள்','While cooking or working – listen and answer by voice'],
 hfMode:['முறை','Mode'],hfVoice:['🎙️ குரல் பதில்','🎙️ Answer by voice'],hfVoiceD:['"அ", "ஒன்று" அல்லது விடையையே சொல்லுங்கள்','Say "A", "one" or the answer itself'],
 hfListen:['🎧 கேட்க மட்டும்','🎧 Listen only'],hfListenD:['கேள்வி, பிறகு விடை – பேசத் தேவையில்லை','Question, then the answer – no speaking needed'],
 hfSecs:['பதில் சொல்ல நேரம்','Time to answer'],hfRate:['வாசிப்பு வேகம்','Reading speed'],hfRateS:['கை இல்லா பயிற்சி – வாசிப்பு வேகம்','Hands-free practice – reading speed'],hfExp:['விளக்கத்தையும் படி','Also read the explanation'],hfN:['கேள்விகள்','Questions'],
 hfStart:['தொடங்கு','Start'],hfNoMic:['இந்த உலாவியில் குரல் அறிதல் இல்லை. Android-இல் Chrome பயன்படுத்துங்கள் – அல்லது "கேட்க மட்டும்" முறை.','Voice answers need Chrome on Android. You can still use "Listen only".'],
 hfNoTts:['இந்தப் போனில் வாசிக்கும் குரல் இல்லை','This phone has no text-to-speech voice'],
 hfTips:['குறிப்பு: இணையம் தேவை · ஆப் திறந்தே இருக்கட்டும் · கட்டளைகள்: "மீண்டும்", "அடுத்து", "நிறுத்து"','Tips: needs internet · keep the app open · commands: "repeat", "next", "stop"'],
 hfSpeak:['வாசிக்கிறேன்…','Reading…'],hfHear:['கேட்கிறேன்… {s} வி','Listening… {s}s'],hfThink:['யோசியுங்கள்…','Think…'],hfHeard:['கேட்டது: {t}','Heard: {t}'],
 hfRep:['மீண்டும்','Repeat'],hfSkip:['அடுத்து','Skip'],hfStop:['நிறுத்து','Stop'],hfPause:['இடைநிறுத்து','Pause'],hfResume:['தொடர்','Resume'],
 hfDone:['கை இல்லா பயிற்சி முடிந்தது','Hands-free session finished'],hfNet:['இணையம் இல்லை – குரலில் விடை சொல்ல இணையம் தேவை. "கேட்க மட்டும்" முறைக்கு மாறுகிறேன்','No internet – voice answers need it. Switching to "Listen only"'],hfMicErr:['மைக் அனுமதி இல்லை – "கேட்க மட்டும்" முறைக்கு மாறுகிறேன்','No microphone permission – switching to "Listen only"']
});
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
const HF=()=>st.hf||(st.hf={m:SR?'v':'l',s:15,x:true,n:20,r:1});
const RATES=[.5,.75,1,1.25,1.5,1.75,2],hfR=()=>{const r=+HF().r;return RATES.includes(r)?r:1},rLbl=r=>r+'x';
let hf=null;   // running session state
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&hf)hfWake()});
/* Exam countdown on Today: uses the exam name and date the student already gave (welcome screen / Settings). */
function examCard(){const n=daysLeft(),row=t=>`<div class="card" style="padding:4px 12px"><button class="trow" id="exAdd"><span>${t}</span>${ic('right',16)}</button></div>`;
 if(n==null)return row(L('exSet'));const nm=esc(st.settings.exam||'');
 if(n<0)return row(`🎯 ${nm?nm+' · ':''}${L('exPast')}`);
 const wk=st.hist.filter(h=>h.d>dk(new Date(Date.now()-7*864e5))).reduce((a,h)=>a+(h.n||0),0);
 return `<div class="card" id="exCard">${nm?`<p class="label" style="margin:0 0 2px">🎯 ${nm}</p>`:''}<h2 class="h3">${n===0?L('exToday'):n===1?L('exTom'):L('exLeft',{n})}</h2>${n?`<p class="mute sm">${n>90?L('exFar'):n>30?L('exMid'):L('exNear')}</p>`:''}${(()=>{const b=70,pc=Math.min(100,Math.round(wk/b*100));return `<div class="tgt" style="margin-top:8px"><div class="row" style="justify-content:space-between"><b class="sm">${L('wkT',{a:wk,b})}</b><b class="sm">${pc}%</b></div><div class="bar"><i style="width:${pc}%"></i></div></div>`})()}</div>`}
function vToday(){
 const t=day(),g=+st.settings.goal||60,ws=waterSlots(),p=Math.min(1,t.min/g),C=2*Math.PI*30;
 const date=new Date().toLocaleDateString(L('dateFmt'),{weekday:'long',day:'numeric',month:'long'});
 return `${top()}<div class="view">
 <section class="hero td">${KOLAM}<div class="tdh"><div><p class="date">${esc(date)}</p><h1>${st.settings.name?L('hello')+esc(st.settings.name):L('app')}</h1></div>
  <svg class="ring" viewBox="0 0 76 76" role="img" aria-label="${L('goalRing')} ${Math.round(p*100)}%"><circle cx="38" cy="38" r="30" fill="none" stroke="rgb(255 255 255/.2)" stroke-width="7"/><circle class="arc" cx="38" cy="38" r="30" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-p)}" transform="rotate(-90 38 38)"/><text x="38" y="40" text-anchor="middle" font-family="Catamaran" font-weight="800" font-size="20" fill="#fff">${t.min}</text><text x="38" y="53" text-anchor="middle" font-family="Inter" font-size="9" fill="rgb(255 255 255/.8)">/ ${g} min</text></svg></div>
  <div class="pills"><span>${ic('flame',16)}<b>${streak()}</b> ${L('pDays')}</span><span>${ic('quiz',16)}<b>${t.tests}</b> ${L('pTests')}</span>${ws.length?`<span>${ic('drop',16)}<b>${t.water}</b>/${ws.length}</span>`:''}</div></section>
 <div class="sec stack">
 ${taskCard()}
 ${examCard()}
 ${gmCard()}
 ${lgToday()}
 ${mkCard(1)}
 ${mtToday()}
 </div>
 ${planSec()}
 <div class="sec stack">${teacherCard()}</div>
 ${setupCard()}
 ${ws.length?`<div class="sec"><div class="card wrow"><span class="wi">${ic('drop',20)}</span><span class="grow"><b>${L('waterT2')}</b> <span class="mute sm">${L('ofGl',{a:t.water,b:ws.length})}</span></span><button id="w1" aria-label="${esc(L('drank'))}">${ic('plus',18)} 1</button></div></div>`:''}
 </div>`;
}
const qkPool=async()=>{const g=exG();if(!g.size){await ensureStds(F.std);return {p:pool(),src:L('qkTa')}}
 await Promise.all([loadTN(),loadGS()]);const m=x=>{const r=String(x.id).match(/^g(\d)/);return r&&g.has(r[1])},sel=TN.papers.filter(m).map(x=>'p:'+x.id).concat(GS.papers.filter(m).map(x=>'gp:'+x.id));
 return {p:gtQs(sel),src:L('qkFrom',{x:[...g].map(n=>'Group '+n).join(', ')})}};
async function quick(n){const {p:all}=await qkPool();const p=shuffle(all).slice(0,n);if(!p.length)return toast(L('noQ'));if(p.some(q=>isGS(q.id)))gsApply();
 qz=mkQz('pr',p,F.sp);qz.items.forEach(x=>{if(x.q.p||isGS(x.q.id))x.opts=x.q.o.map((t,j)=>({t,c:j===x.q.a}))});qz.xname=L('qkNm');qz.again={k:'qk',n};if(location.hash!=='#test')location.hash='#test';else render();scrollTo(0,0)}
const qkSrc=()=>{const g=exG();return g.size?L('qkFrom',{x:[...g].map(n=>'Group '+n).join(', ')}):L('qkTa')};
/* The one thing to do now: mentor homework, else revision due, else the 2-minute start. */
function taskCard(){const me=meId(),hw=cloudOn()&&me&&asStudent().length?MT().msgs.filter(x=>x.from_mentor&&x.student_id===me&&x.kind==='task'&&!(st.tasks||{})[x.id]):[],dn=dueIds().length;
 const from=x=>{const l=MT().links.find(l=>l.student_id===x.student_id&&l.mentor_id===x.mentor_id);return l?linkName(l):''};
 const tg=cloudOn()&&me?MT().msgs.find(x=>x.from_mentor&&x.student_id===me&&x.kind==='target'):null;
 let head,main,more=[];
 if(hw.length){const x=hw[0],b=x.body||{},late=b.due&&b.due<dk();head=`📝 ${L('tdHw')}${from(x)?' · '+esc(from(x)):''}`;
  main=`<h2 class="h3">${esc(b.title||L('mTask'))}</h2><p class="mute sm">${L('mTaskL',{n:b.n||0,s:b.sp||0})}${b.due?' · '+L('mDue',{d:fmtD(b.due)}):''}${late?` · <span class="bad">${L('mLate')}</span>`:''}</p>
  <button class="pri bigb" data-task="${x.id}">${ic('play',20)} ${L('mStart')}</button>`;
  for(const y of hw.slice(1,3))more.push(`<button class="trow" data-task="${y.id}"><span>📝 ${esc((y.body||{}).title||L('mTask'))}</span>${ic('right',16)}</button>`);
  if(dn)more.push(`<button class="trow" id="rvGo"><span>${ic('cal',16)} ${L('tdRvP',{n:dn})}</span>${ic('right',16)}</button>`)}
 else if(dn){head=`${ic('cal',14)} ${L('tdRv')}`;main=`<h2 class="h3">${L('tdRvP',{n:dn})}</h2><p class="mute sm">${L('rvWhy')}</p><button class="pri bigb" id="rvGo">${ic('play',20)} ${L('tdStart')}</button>`}
 else{head=`⏱ ${L('tdTask')}`;main=`<h2 class="h3">${L('qkT',{n:10,m:5})}</h2><p class="mute sm">${esc(qkSrc())}</p><button class="pri bigb" data-qk="10">${ic('play',20)} ${L('tdStart')}</button>`}
 if(!hw.length&&!dn)more.push(`<button class="trow" data-qk="5"><span>${L('qkLow')}</span>${ic('right',16)}</button>`);
 more.push(`<button class="trow" id="sit"><span>⏱ ${L('sit')}</span>${ic('right',16)}</button>`);
 const tgt=tg?(()=>{const t=day(),q=st.hist.filter(h=>h.d===dk()).reduce((a,h)=>a+h.n,0),b=tg.body||{},pc=Math.min(100,Math.round(((b.q?q/b.q:1)+(b.m?t.min/b.m:1))*50));
  return `<div class="tgt"><div class="row" style="justify-content:space-between"><span class="sm"><b>🎯 ${L('mTgt')}</b> ${L('mTgtL',{q:b.q||0,m:b.m||0})}</span><b class="sm">${pc}%</b></div><div class="bar"><i style="width:${pc}%"></i></div><span class="mbt">${L('mTgtNow',{q,m:t.min})}</span></div>`})():'';
 return `<div class="card task"><p class="tk">${head}</p>${main}${tgt}${more.length?`<div class="tmore">${more.join('')}</div>`:''}</div>`}
/* Today's plan: weekly summary, daily exams, next item, missed items – one group. */
function planSec(){const t=day(),now=hm(),next=sortedSched().find(s=>s.t>=now&&!t.done.includes(s.id)),m=missed(),fresh=!st.obAt||st.obAt.slice(0,10)>addDays(dk(),-3),has=!fresh&&(m.w||m.tasks.length||m.x.length);   // new users: no 'missed' list in the first 3 days
 const rows=[];
 if(next)rows.push(`<div class="prow"><span class="tbox">${next.t}</span><span class="grow"><b>${esc(lbl(next))}</b><br><span class="mute sm">${L('next')}</span></span></div>`);
 else rows.push(`<div class="prow"><span class="tbox">✓</span><span class="grow mute">${L('dayDone')}</span></div>`);
 if(has)rows.push(`<button class="prow miss" id="showMiss"><span class="tbox">!</span><span class="grow"><b>${L('missT')}</b><br><span class="sm">${[...m.x.map(x=>esc(x.t+' '+x.name)),m.w?L('missWater',{n:m.w}):'',m.tasks.length?esc(m.tasks.map(lbl).slice(0,2).join(', '))+(m.tasks.length>2?' …':''):''].filter(Boolean).join(' · ')}</span></span>${ic('right',16)}</button>`);
 return `<div class="sec"><h2 class="gh">${L('tdPlan')}</h2><div class="stack">${wkCard()}${st.exams.length?rcCard():''}<div class="card plan">${rows.join('')}</div></div></div>`}
/* Everything that only needs doing once (or weekly), in one card that disappears when done. */
function setupCard(){const it=[],perm='Notification' in window?Notification.permission:'denied';
 const row=(icn,title,sub,btn,done)=>({done,h:`<div class="srow${done?' done':''}"><span class="si">${done?ic('check',18):ic(icn,18)}</span><span class="grow"><b>${title}</b>${sub?`<br><span class="mute sm">${sub}</span>`:''}</span>${done?'':btn}</div>`});
 if(cloudOn()&&st.cloudNo!==dk())it.push(row('up','☁️ '+L('cloudNudgeT'),L('cloudNudgeP'),`<span class="sb wide"><button class="ghost sm" id="cLater">${L('later')}</button><button class="pri sm" id="cGo">${L('cloudTurnOn')}</button></span>`,!!C().uid));
 it.push(row('flame',L(st.commitAt?'recommitT':'firstT'),st.pledge&&!needCommit()?'“'+esc(st.pledge)+'”':'',`<button class="pri sm" id="plOpen">${L('suWrite')}</button>`,!needCommit()));
 it.push(row('timer',L('xSetT'),'',`<button class="sm" id="xAdd" aria-label="${esc(L('exAdd'))}">${ic('plus',16)}</button>`,!!st.exams.length));
 if(perm!=='denied'||!standalone())it.push(row('bell',L('suNotif'),L('suNotifP'),`<button class="sm" id="nPerm">${L('suAllow')}</button>`,perm==='granted'||perm==='denied'));
 it.push(row('phone',L('instT'),deferred?'':(isIOS?L('instIos'):L('instAnd')),deferred?`<button class="sm" id="inst" aria-label="${esc(L('instBtn'))}">${ic('dl',16)}</button>`:'',standalone()));
 const done=it.filter(x=>x.done).length;if(done===it.length)return '';
 return `<div class="sec"><div class="card setup"><div class="row" style="justify-content:space-between"><h2 class="gh" style="margin:0">${L('tdSetup',{a:done,b:it.length})}</h2><span class="sbar"><i style="width:${Math.round(done/it.length*100)}%"></i></span></div>
 <div class="stack" style="gap:2px;margin-top:8px">${it.filter(x=>!x.done).slice(0,suAll?99:1).map(x=>x.h).join('')}</div>${!suAll&&it.length-done>1?`<button class="ghost" id="suAll" style="min-height:34px;padding:0;font-size:14px">${L('suMore',{n:it.length-done-1})} ↓</button>`:''}</div></div>`}
let suAll=false;
function pledgeSheet(){sheet(`<div class="scrim" data-close="1"></div><div class="panel" role="dialog" aria-modal="true"><div class="in"><div class="grab"></div><h3>${L(st.commitAt?'recommitT':'firstT')}</h3><p class="mute" style="margin:6px 0 12px">${L(st.commitAt?'recommitP':'firstP')}</p>
 <input id="pl" placeholder="${esc(L('pledgePh'))}" value="${esc(st.pledge)}"><button class="pri" id="plOk" style="width:100%;margin-top:10px">${ic('check',18)} ${L('commit')}</button></div></div>`)}
function commitCard(){return `<div class="card" style="border-color:var(--acc)"><p class="label" style="margin:0 0 6px;color:var(--acc)">${L(st.commitAt?'recommitT':'firstT')}</p><p>${L(st.commitAt?'recommitP':'firstP')}</p>
 ${st.pledge?`<p class="mute" style="margin-top:8px">${L('lastPledge')} “${esc(st.pledge)}”</p>`:''}
 <input id="pl" style="margin-top:12px" placeholder="${esc(L('pledgePh'))}" value="${esc(st.pledge)}"><button class="pri" id="plOk" style="width:100%;margin-top:10px">${ic('check',18)} ${L('commit')}</button></div>`}

/* ---------- Test ---------- */
let qz=null;
const F=st.filt;F.t=F.t||0;F.i=F.i||0;F.l=F.l||'';F.s=F.s||'';F.n=F.n||20;F.sp=F.sp||45;F.std=Array.isArray(F.std)?F.std:[];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const inStd=(q,a)=>!a||!a.length||a.includes(q.s);
const one=()=>F.std.length===1?F.std[0]:null;
const tSel=()=>{const s1=one();if(s1==null)return 0;const ts=termsOf(s1);return ts.length===1?ts[0]:F.t};
const pool=()=>{const s1=one(),t=tSel();return (Q||[]).filter(q=>inStd(q,F.std)&&(s1==null||((!t||q.t===t)&&(!F.i||q.i===F.i)&&(!F.l||q.l===F.l)))&&(!F.s||q.src===F.s)&&kindOk(q)&&srchOk(q))};
/* ---------- Book covers: one cover per class, drawn here (owner request; own design in the textbooks' colours, no emblem) ---------- */
const CVP={6:['#0f9d8a','#065f55','#ffd166'],7:['#7b3fe4','#3f1d8f','#ffcf5c'],8:['#f26b1d','#a33a06','#fff1c1'],9:['#2f62e8','#16338f','#ffd84d'],10:['#e23d4b','#8c1622','#ffe08a'],11:['#2e9e48','#14562a','#ffe39a'],12:['#9c2a6b','#561038','#ffd27a'],0:['#5b6478','#2b3142','#ffd166']};
function cover(sd,w=54){const c=CVP[sd]||CVP[0],h=Math.round(w*1.36),id='cv'+sd+'_'+w,m=[
 // motifs: kolam dots, lamp, palm leaf, sun, lotus, temple tower, quill
 `<g fill="${c[2]}" opacity=".9">${[0,1,2].map(r=>[0,1,2].map(k=>`<circle cx="${26+k*12}" cy="${86+r*12}" r="2.2"/>`).join('')).join('')}</g><path d="M26 86q6-6 12 0t12 0M26 98q6 6 12 0t12 0" stroke="${c[2]}" fill="none" stroke-width="1.6" opacity=".8"/>`,
 `<path d="M38 80c-5 6-5 11 0 14 5-3 5-8 0-14z" fill="${c[2]}"/><path d="M30 96h16l-3 6H33zM36 102h4v10h-4zM29 112h18v4H29z" fill="#fff" opacity=".9"/>`,
 `<g transform="rotate(-18 38 98)"><rect x="18" y="92" width="40" height="11" rx="5.5" fill="${c[2]}"/><path d="M23 97.5h30" stroke="${c[1]}" stroke-width="1.2" stroke-dasharray="3 2"/></g><circle cx="22" cy="104" r="2" fill="#fff"/>`,
 `<circle cx="38" cy="100" r="9" fill="${c[2]}"/>${[0,45,90,135,180,225,270,315].map(a=>`<path d="M38 100l0-16" stroke="${c[2]}" stroke-width="2" stroke-linecap="round" transform="rotate(${a} 38 100)" opacity=".7"/>`).join('')}`,
 `<path d="M38 88c-6 7-6 14 0 20 6-6 6-13 0-20zM38 108c-9-2-15-8-15-15 8 1 13 6 15 15zM38 108c9-2 15-8 15-15-8 1-13 6-15 15z" fill="${c[2]}"/><path d="M24 112h28" stroke="#fff" stroke-width="2" opacity=".6"/>`,
 `<path d="M28 116V102l4-3v-5l3-2v-5l3-3 3 3v5l3 2v5l4 3v14z" fill="${c[2]}"/><path d="M35 116v-6a3 3 0 0 1 6 0v6" fill="${c[1]}"/>`,
 `<path d="M48 82c-14 6-20 18-21 30l4-1c1-10 6-20 17-29z" fill="${c[2]}"/><path d="M27 112l-3 5" stroke="#fff" stroke-width="2"/><path d="M22 117h20" stroke="#fff" stroke-width="1.4" opacity=".7"/>`][((sd||13)-6)%7];
 return `<svg class="cov" width="${w}" height="${h}" viewBox="0 0 76 104" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient></defs>
 <rect width="76" height="104" rx="5" fill="url(#${id})"/><rect width="6" height="104" fill="#000" opacity=".18"/><rect x="6" width="1.2" height="104" fill="#fff" opacity=".25"/>
 <text x="41" y="22" text-anchor="middle" font-family="Catamaran,sans-serif" font-weight="800" font-size="17" fill="#fff">தமிழ்</text>
 <rect x="22" y="28" width="38" height="1.4" rx=".7" fill="${c[2]}"/>
 <text x="41" y="62" text-anchor="middle" font-family="Catamaran,sans-serif" font-weight="800" font-size="${sd?30:22}" fill="${c[2]}">${sd||'★'}</text>
 <text x="41" y="74" text-anchor="middle" font-family="Catamaran,sans-serif" font-weight="700" font-size="7.5" fill="#fff" opacity=".9">${sd?'வகுப்பு':'பயனர்'}</text>
 <g transform="translate(19 37) scale(.58)">${m}</g></svg>`}
const shelf=(sds,max=4)=>sds.length?`<span class="shelf">${sds.slice(0,max).map(x=>cover(x,26)).join('')}${sds.length>max?`<b>+${sds.length-max}</b>`:''}</span>`:'';
const stdChips=(attr,cur)=>`<div class="books">${`<button class="bk all" data-${attr}="all" aria-pressed="${!cur.length}"><span class="stk">${[12,9,6].map(x=>cover(x,40)).join('')}</span><span>${L('all')}</span></button>`}${haveStds().map(s=>`<button class="bk" data-${attr}="${s}" aria-pressed="${cur.includes(s)}">${cover(s,54)}<span>${esc(s?stdShort(s):L('community'))}</span></button>`).join('')}</div>`;
const SPD=[45,30,20,10],exMin=n=>Math.max(1,Math.ceil(n*F.sp/60));
const chip=(attr,val,cur,label)=>`<button data-${attr}="${esc(val)}" aria-pressed="${String(cur)===String(val)}">${esc(label)}</button>`;
let fOpen=false,sOpen=false;
function vTest(){
 if(qz)return qz.done?vResult():(qz.mode==='hf'||qz.mode==='hl')?vHF():vQ();
 if(tnv)return vTN();
 if(gsv)return vGS();
 if(!IX)return `${top()}<div class="view"><p class="mute">${L('loadingQ')}</p></div>`;
 const ready=isLoaded(F.std);if(!ready)ensureStds(F.std).then(()=>{if((location.hash||'')==='#test'&&!qz)render()});
 const wc=Object.keys(st.wrong).length,dn=dueIds().length,last=st.hist.slice(-6).reverse(),n=ready?pool().length:'…';
 const s1=one(),ts=s1!=null?termsOf(s1):[],t1=tSel();
 const lessons=s1!=null&&t1&&F.i?[...new Set(Q.filter(q=>q.s===s1&&q.t===t1&&q.i===F.i).map(q=>q.l))]:[];
 const sum=[F.std.length?F.std.map(s=>s?stdShort(s):L('community')).join(', '):L('all')+' '+L('std'),s1!=null&&t1&&ts.length>1?L('term')+' '+t1:'',s1!=null&&t1&&F.i?L('iyal')+' '+F.i:'',F.l||'',F.s?L(SRC[F.s][0]):''].filter(Boolean).join(' · ');
 const tile=(id,icn,cls,title,sub,on)=>`<button class="tile${cls?' '+cls:''}" id="${id}" ${on?'':'disabled'}><span class="mi">${ic(icn)}</span><b>${title}</b><small>${sub}</small></button>`;
 return `${top()}<div class="view">
 <section class="hero tst">${KOLAM}<p class="date">${L('testHero')}</p><h1>${L('testTitle')}</h1><p style="opacity:.85">${L('qCount',{n:allQ().toLocaleString('en-IN')})}</p></section>
 <div class="sec"><div class="card task"><p class="tk">✨ ${L('fyT')}</p>${dn?`<h2 class="h3">${L('tdRvP',{n:dn})}</h2><p class="mute sm">${L('rvWhy')}</p><button class="pri bigb" id="fyRv">${ic('play',20)} ${L('tdStart')}</button>`:`<h2 class="h3">${L('qkT',{n:10,m:5})}</h2><p class="mute sm">${esc(qkSrc())}</p><button class="pri bigb" data-qk="10">${ic('play',20)} ${L('tdStart')}</button>`}<div class="tmore"><button class="trow" data-qk="5"><span>${L('qkLow')}</span>${ic('right',16)}</button></div></div></div>
 <div class="sec"><h2 class="gh">${L('secFast')}</h2><div class="tiles">
  ${tile('pr','book','',L('practice'),L('prD'),n)}
  ${tile('ex','timer','e',L('exN',{n:Math.min(F.n,n||0),m:exMin(F.n)}),L('exD'),n)}
  ${tile('hfGo','vol','',`🎧 ${L('hfT')}`,L('hfD'),n)}
 </div></div>
 <div class="sec"><h2 class="gh">${L('secPick')}</h2><div class="tiles">
  ${tile('gtGo','quiz','',`🎯 ${L('gtT')}`,L('gtD'),1)}
  ${tile('tnGo','book','',`📜 ${L('tnT')}`,L('tnD'),1)}
  ${tile('xbGo','book','',`📚 ${L('xbT')}`,L('xbD'),1)}
  ${tile('caGo','cal','',`📰 ${L('caT')}`,L('caD'),1)}
  ${tile('gsGo','quiz','',`🏛️ ${L('gsT')}`,L('gsD'),1)}
  ${IX&&IX.ss&&(IX.ss.length||(IX.bk||[]).length)?tile('ssGo','book','',`📘 ${L('ssT')}`,L('ssD',{s:L('ssBooks',{n:IX.ss.length+(IX.bk||[]).length}),n:[...IX.ss,...(IX.bk||[])].reduce((a,e)=>a+e.n,0)}),1):''}
 </div></div>
 <div class="sec"><h2 class="gh">${L('secRev')}</h2><div class="tiles">
  ${tile('rv','cal','',L('rvT')+(dn?' · '+dn:''),dn?L('rvD'):srsNext()?L('rvNext',{d:esc(srsNext())}):L('rvNone'),dn)}
  ${tile('wr','redo','w',L('wrongOnly')+(wc?' · '+wc:''),wc?L('wrD'):L('noWrong'),wc)}
  ${(()=>{const bn=Object.keys(BM()).length;return tile('bm','star','s',L('bmT')+(bn?' · '+bn:''),bn?L('bmD'):L('bmNone'),bn)})()}
 </div></div>
 <div class="sec">${mkCard()}</div>
 <div class="sec"><div class="card fsum">
  <div class="row" style="flex-wrap:nowrap">${fOpen?'':shelf(F.std.length?F.std.slice().sort((x,y)=>x-y):[])}<span class="grow"><span class="label" style="margin:0">${L('fltT')}</span><br><b>${esc(sum)}</b> <span class="mute sm">· <b id="qn">${n}</b> ${L('qCount',{n:''}).trim()}</span>${SK().length?`<br><span class="mute sm">${L('skipOn',{n:SK().length})} · <a href="#settings">${L('skipCh')}</a></span>`:''}${(()=>{const k='ex:'+fKey(),k2='pr:'+fKey(),a=attOf(k).length?k:attOf(k2).length?k2:'';return a?`<br><button class="ghost atf" data-att="${esc(a)}" data-attn="${esc(L('atThis')+' · '+sum)}">${attLine(a,1)}</button>`:''})()}</span>
  <button class="ib" id="srchGo" aria-label="${esc(L('srchT'))}" aria-pressed="${!!(sOpen||F.qq)}">${ic('search',20)}</button><button id="fltGo" class="${fOpen?'pri':''}" style="flex:none">${fOpen?L('fltDone'):L('fltCh')}</button></div>
  ${sOpen||F.qq?`<div class="filt" style="margin-top:12px">${srchBox()}</div>`:''}
  ${fOpen?`<div class="filt" style="margin-top:14px">
  <div><p class="label">${L('std')} <span class="mute" style="text-transform:none;letter-spacing:0">· ${L('stdMulti')}</span></p>${stdChips('fstd',F.std)}${F.std.length>1?`<button class="ghost" id="gtGo" style="min-height:36px;padding:0;margin-top:6px;text-align:left">🎯 ${L('fltMultiCh')}</button>`:''}</div>
  ${s1!=null&&ts.length>1?`<div><p class="label">${L('term')}</p><div class="chips">${chip('ft',0,F.t,L('all'))}${ts.map(t=>chip('ft',t,F.t,L('term')+' '+t)).join('')}</div></div>`:''}
  ${s1!=null&&t1?`<div><p class="label">${L('iyal')}</p><div class="chips">${chip('fi',0,F.i,L('all'))}${iyalsOf(s1,t1).map(i=>chip('fi',i,F.i,(()=>{const c=['ex','pr'].reduce((m,md)=>m+(ATT()[md+':f:'+s1+'.'+t1+'.'+i]||[]).length,0);return c?'🔁'+c+' · ':''})()+i+' · '+iyalName(s1,t1,i))).join('')}</div></div>`:''}
  ${lessons.length?`<div><p class="label">${L('lesson')}</p><div class="chips">${chip('fl','',F.l,L('all'))}${lessons.map(l=>chip('fl',l,F.l,l)).join('')}</div></div>`:''}
  <div><p class="label">${L('source')}</p><div class="chips">${chip('fs','',F.s,L('all'))}${Object.keys(SRC).map(k=>chip('fs',k,F.s,L(SRC[k][0]))).join('')}</div></div>
  <div><p class="label">${L('exOpt')} · ${L('size')}</p><div class="chips">${[20,50,75,100].map(k=>chip('fn',k,F.n,k+' Q · '+exMin(k)+' min')).join('')}</div></div>
  <div><p class="label">${L('speed')}</p><div class="chips">${SPD.map(k=>chip('fsp',k,F.sp,k+'s'+(k===45?' · '+L('spN'):k===10?' · '+L('spF'):''))).join('')}</div></div>
  </div>`:''}
 </div></div>
 ${exList()}
 ${mastery()}
 ${last.length?`<div class="sec"><h2 class="gh">${L('recent')}</h2><div class="card stack">${last.map(h=>{const p=Math.round(h.s/h.n*100);return `<div><div class="row" style="justify-content:space-between"><span class="sm mute">${esc(h.d)} · ${h.mode==='ex'?'Exam':h.mode==='mk'?'🏆 '+L('mkT'):L('pr')}</span><b>${h.s}/${h.n}</b></div><div class="bar" style="margin-top:6px"><i style="width:${p}%;background:${p>=70?'var(--ok)':'var(--acc)'}"></i></div></div>`}).join('')}</div></div>`:''}
 <p class="mute sm sec" style="padding:0 4px">${L('qNote')}</p></div>`;
}
const mkQz=(mode,p,sp)=>({mode,t0:Date.now(),fk:fKey(),items:p.map(q=>({q,opts:shuffle(q.o.map((t,j)=>({t,c:j===q.a,j}))),pick:null})),i:0,done:false,end:mode==='ex'?Date.now()+Math.max(1,Math.ceil(p.length*sp/60))*60e3:0});
const BM=()=>st.bm||(st.bm={});
/* ---------- Attempt history per test: how many times, every score (owner request: repetition is how it sticks) ---------- */
const ATT=()=>st.att||(st.att={});
const fKey=()=>'f:'+(F.std.length?F.std.slice().sort((a,b)=>a-b).join('+'):'all')+'.'+(F.t||0)+'.'+(F.i||0)+(F.l?'.'+F.l:'')+(F.s?'.'+F.s:'')+(F.qq?'.q':'');
function attKey(z){if(z.mk)return 'mk';if(z.tn)return 'tn:'+z.tn;if(z.xid)return 'x:'+z.xid;if(z.mode==='bm'||z.mode==='wr'||z.mode==='rv')return z.mode;if(z.mode==='ex'||z.mode==='pr')return z.mode+':'+(z.fk||fKey());return ''}
const attOf=k=>{const a=ATT()[k]||[];if(!a.length&&k.startsWith('tn:')){const b=TB()[k.slice(3)];if(b)return [{d:b.d,s:b.s,n:b.n}]}return a};
function attLine(k,small){const a=attOf(k);if(!a.length)return small?'':`<span class="mute">${L('atNone')}</span>`;const l=a[a.length-1],b=a.reduce((m,x)=>x.s/x.n>m.s/m.n?x:m,a[0]);
 const sp=a.slice(-8).map(x=>`<i style="height:${Math.max(12,Math.round(x.s/x.n*100))}%" class="${x===l?'l':''}"></i>`).join('');
 return `<span class="atl"><b>${L('atN',{n:a.length})}</b> · ${L('atLast')} <b>${l.s}/${l.n}</b>${a.length>1?` · ${L('atBest')} <b>${b.s}/${b.n}</b>`:''}</span>${a.length>1?`<span class="spk" aria-hidden="true">${sp}</span>`:''}`}
function attSheet(k,title){const a=attOf(k).slice().reverse(),b=Math.max(...a.map(x=>x.s/x.n));
 sheet(`<div class="scrim" data-close="1"></div><div class="panel" role="dialog" aria-modal="true" aria-labelledby="atH"><div class="in"><div class="grab"></div><h3 id="atH">${L('atHist')}</h3><p class="mute sm" style="margin:4px 0 12px">${esc(title||'')}</p>
 ${a.length>1?`<div class="atc">${a.slice(0,20).reverse().map(x=>`<i style="height:${Math.max(6,Math.round(x.s/x.n*100))}%" title="${esc(x.d)} ${x.s}/${x.n}" class="${x.s/x.n===b?'b':''}"></i>`).join('')}</div><p class="mute sm" style="text-align:center;margin:4px 0 10px">${L('atTrend')} →</p>`:''}
 <div class="atlst">${a.map((x,j)=>`<div class="row"><span class="atn">#${a.length-j}</span><span class="grow"><b>${x.s}/${x.n}</b> <span class="mute sm">· ${Math.round(x.s/x.n*100)}%${x.t?` · ${Math.floor(x.t/60)}:${pad(x.t%60)}`:''}</span></span><span class="mute sm">${esc(x.d)}${x.at?' '+esc(x.at):''}</span>${x.s/x.n===b?' 🏆':''}</div>`).join('')}</div></div></div>`)}
function bmToggle(id){if(BM()[id]){delete BM()[id];toast(L('bmDel'))}else{BM()[id]=Date.now();toast(L('bmAdd'))}save()}
async function startQuiz(mode){const ids=mode==='wr'?Object.keys(st.wrong):mode==='rv'?dueIds():mode==='bm'?Object.keys(BM()):null,tnI=ids&&ids.some(i=>i.startsWith('tn-')),gsI=ids&&ids.some(isGS);
 await Promise.all([ensureStds(ids?[...new Set(ids.filter(i=>!i.startsWith('tn-')&&!isGS(i)).map(stdOfId))]:F.std),tnI?loadTN():null,gsI?loadGS():null]);const src=(Q||[]).concat(tnI&&TN?TN.q:[],gsI&&GS?GS.q:[]);
 const due=mode==='rv'?new Set(ids):null;let p=mode==='wr'?src.filter(q=>st.wrong[q.id]):mode==='bm'?src.filter(q=>BM()[q.id]):due?src.filter(q=>due.has(q.id)):pool();
 p=shuffle(p);if(mode==='ex')p=p.slice(0,F.n);if(mode==='pr')p=p.slice(0,20);if(!p.length)return toast(L('noQ'));
 qz=mkQz(mode,p,F.sp);qz.items.forEach(x=>{if(isGS(x.q.id))x.opts=x.q.o.map((t,j)=>({t,c:j===x.q.a}))});if(mode==='pr')qz.again={k:'m',m:'pr'};render()}
/* ---------- TNPSC previous-year General Tamil (answers only from TNPSC's official keys) ---------- */
let TN=null,TNP=null,tnv=null;const TB=()=>st.tnb||(st.tnb={});
const loadTN=()=>TNP||(TNP=Promise.all([qf('tnpsc.json').then(r=>r.json()),qf('xt.json').then(r=>r.ok?r.json():null).catch(()=>null)]).then(([d,x])=>{d.byP={};d.papers.forEach(p=>d.byP[p.id]=p);xbAdd(d,x);TN=d;return d}).catch(()=>{TNP=null}));
/* v2.41: கூடுதல் தமிழ் நூல்கள் / Extra Tamil books (owner 2027-01-02). questions/xt.json holds our own questions from
   three extra books; they join TN.q (ids tn-xt-…, so review, wrong-only and bookmarks work) with topic ids xt:<book>
   and xt:<book>:<chapter> for the shelf (hidden from the past-paper topic list). Questions with a syllabus topic (st)
   also count in the General Tamil topics; old-style grammar has none, so it stays on the shelf only. */
function xbAdd(d,x){d.xb=[];if(!x||!x.books)return;d.xb=x.books;d.q.push(...x.q);
 for(const b of x.books){d.topics.push({id:'xt:'+b.id,nm:b.nm,n:b.n,xb:1});for(const c of b.ch)d.topics.push({id:c.id,nm:[b.nm[0]+' · '+c.nm[0],b.nm[1]+' · '+c.nm[1]],n:c.n,xb:1})}}
const xbMeta=q=>{const b=(TN.xb||[]).find(x=>x.id===q.xb),c=b&&b.ch.find(x=>q.tp.includes(x.id)),en=EN()?1:0;return `${esc(b?b.nm[en]:'')}${c?' · '+esc(c.nm[en]):''}<span class="src b">${L('xbPill')}</span>`};
const tnNm=p=>p.nm[EN()?1:0]+' · '+p.y,tnD=d=>d.split('-').reverse().join('-');
const pyqPill=()=>`<span class="src y">${L('pyqL')}</span><br>`;
const tnMeta=q=>{const p=TN.byP[q.p],f=p.key==='final';return `${pyqPill()}${esc(tnNm(p))} · Q${q.n}<span class="src ${f?'k':'b'}">${L(f?'tnFin':'tnTen')}</span>`};
/* Build your own test: tick lessons (any class, any iyal), syllabus topics and past papers – all mixed – then start once. */
let gtX=false;   // true while the builder picks what a daily exam covers (xe.sel)
const GTS=()=>gtX&&xe?(xe.sel||(xe.sel=[])):st.gtSel||(st.gtSel=[]),setGT=v=>{if(gtX&&xe)xe.sel=v;else st.gtSel=v};let gtTab='c',gtStd=0;
// a question's topics: main (st) and, when it clearly tests two, a second one (st2) – it counts and appears under both
const qSt=q=>q.st?(q.st2?[q.st,q.st2]:[q.st]):[];
const gtCnt=()=>{const c={};if(TN)for(const q of TN.q)for(const t of qSt(q))c[t]=(c[t]||0)+1;return c};
const GTK=/^(p|c|gp|gf|ss):/,gtNeedGS=sel=>sel.some(k=>/^(gp|gf|ss):/.test(k)),gtLoad=sel=>Promise.all([loadTN(),ensureStds(gtStds(sel)),gtNeedGS(sel)?loadGS():null]);
function gtQs(sel){const out=new Map(),tp=new Set(sel.filter(k=>!GTK.test(k))),pp=new Set(sel.filter(k=>k.startsWith('p:')).map(k=>k.slice(2))),cc=new Set(sel.filter(k=>k.startsWith('c:')).map(k=>k.slice(2)));
 if(TN)for(const q of TN.q)if(qSt(q).some(t=>tp.has(t))||pp.has(q.p))out.set(q.id,q);
 if(tp.size)for(const q of Q||[])if(!q.h&&qSt(q).some(t=>tp.has(t)))out.set(q.id,q);   // school questions labelled with the topic
 if(cc.size)for(const q of Q||[])if(cc.has(q.s+'.'+q.t+'.'+q.i))out.set(q.id,q);
 const gp=new Set(sel.filter(k=>k.startsWith('gp:')).map(k=>k.slice(3))),gf=new Set(sel.filter(k=>k.startsWith('gf:')).map(k=>k.slice(3))),ss=new Set(sel.filter(k=>k.startsWith('ss:')).map(k=>k.slice(3)));
 if(GS&&(gp.size||gf.size||ss.size))for(const q of GS.q){const S=isSS(q.id);if(!S&&gp.has(q.p)||gf.has(q.ft)&&GS.byF[q.ft]||S&&ss.has(q.bk+':'+q.l))out.set(q.id,q)}
 return [...out.values()]}
// a short name for a choice: one item by its own name, else "My test · n parts"
function gtNm(sel){const en=EN()?1:0;const cs=gtStds(sel);if(sel.length>1&&cs.length&&sel.every(k=>k.startsWith('c:')))return cs.sort((a,b)=>a-b).map(n=>L('ssStd',{n})).join(', ');if(sel.length!==1)return L('gtName',{n:sel.length});const k=sel[0];let m;
 if(TN&&(m=TN.gt.find(t=>t.id===k)))return m.nm[en];
 if(k.startsWith('p:')&&TN&&(m=TN.papers.find(p=>p.id===k.slice(2))))return tnNm(m);
 if(k.startsWith('gp:')&&GS&&(m=GS.byP[k.slice(3)]))return gsNm(m)+' · GS';
 if(k.startsWith('gf:')&&GS&&(m=GS.byF[k.slice(3)]))return m.nm[en];
 if(k.startsWith('ss:')&&GS&&(m=GS.byL[k.slice(3)]))return bkNm(k.split(':')[1])+' · '+m.nm[en];
 if(k.startsWith('c:')){const [a,t,i]=k.slice(2).split('.');return stdShort(+a)+' · '+L('iyal')+' '+i}
 return L('gtName',{n:1})}
const gtStds=sel=>[...new Set(sel.filter(k=>k.startsWith('c:')).map(k=>+k.slice(2).split('.')[0]))];
function vGT(){const sel=GTS(),cnt=gtCnt(),on=k=>sel.includes(k),en=EN()?1:0;
 const tog=(k,label,n,sub)=>`<button class="gtt" data-gts="${esc(k)}" aria-pressed="${on(k)}"><span class="gtc" aria-hidden="true">${on(k)?'✓':''}</span><span class="grow">${label}${sub?`<br><small class="mute">${sub}</small>`:''}</span><span class="gtn">${n}</span></button>`;
 let body='';
 if(gtTab==='t'){const top=TN.gt.filter(t=>t.u>0&&t.u<7).sort((a,b)=>cnt[b.id]-cnt[a.id]).slice(0,6).map(t=>t.id);
  body=`<p class="mute sm" style="margin:0 4px 10px">${L('gtH')}</p><div class="chips wrap" style="margin-bottom:10px"><button data-gtq="top" aria-pressed="${top.every(on)}">${L('gtTop')}</button></div>`+
  TN.gu.filter(u=>u.u).concat(TN.gu.filter(u=>!u.u)).map(u=>{const ts=TN.gt.filter(t=>t.u===u.u&&cnt[t.id]).sort((a,b)=>cnt[b.id]-cnt[a.id]);if(!ts.length)return '';const all=ts.every(t=>on(t.id));
   return `<div class="card gtu"><div class="row" style="justify-content:space-between;gap:8px"><h2 class="h3" style="margin:0">${u.u?(en?'Unit ':'அலகு ')+u.u+' · ':''}${esc(u.nm[en])}</h2><button class="ghost gta" data-gtu="${u.u}">${all?L('gtClr'):L('gtAll')}</button></div>${u.u?'':`<p class="mute sm" style="margin:2px 0 0">${L('gtOld')}</p>`}<div class="gtl">${ts.map(t=>tog(t.id,esc(t.nm[en]),'🔥 '+cnt[t.id])).join('')}</div></div>`}).join('')}
 else if(gtTab==='g'||gtTab==='s'){if(!GS){loadGS().then(()=>{if(tnv==='b')render()});body=`<p class="mute">${L('loadingQ')}</p>`}
  else if(gtTab==='g')body=`<div class="card gtu"><h2 class="h3" style="margin:0">${L('gtPapers')}</h2><div class="gtl">${exFirst(GS.papers).map(p=>tog('gp:'+p.id,esc(gsNm(p)),L('qCount',{n:p.n}),tnD(p.d))).join('')}</div></div>`+
   GS.units.filter(u=>(GS.ft||[]).some(t=>t.u===u.id&&t.n)).map(u=>`<div class="card gtu"><h2 class="h3" style="margin:0">${esc(u.nm[en])}</h2><div class="gtl">${GS.ft.filter(t=>t.u===u.id&&t.n).map(t=>tog('gf:'+t.id,esc(t.nm[en]),t.n)).join('')}</div></div>`).join('')
  else body=(GS.ss||[]).map(b=>(b.subj||[]).map(x=>{const ls=b.lessons.filter(l=>l.s===x.id&&l.n);return ls.length?`<div class="card gtu"><h2 class="h3" style="margin:0">${esc(bkNm(bkId(b)))} · ${esc(x.nm[en])}</h2><div class="gtl">${ls.map(l=>tog('ss:'+bkId(b)+':'+l.id,`${l.no}. ${esc(l.nm[en])}`,l.n+' Q')).join('')}</div></div>`:''}).join('')).join('')}
 else if(gtTab==='p'){body=`<div class="card"><div class="gtl" style="margin:0">${exFirst(TN.papers.slice().sort((a,b)=>b.d.localeCompare(a.d))).map(p=>tog('p:'+p.id,esc(tnNm(p)),L('qCount',{n:p.n}),tnD(p.d))).join('')}</div></div>`}
 else{const std=gtStd||(F.std[0])||6;
  if(!META[std]){ensureStds([std]).then(()=>{if(tnv==='b')render()});}
  body=`<div class="chips wrap" style="margin-bottom:10px">${allStds().map(x=>`<button data-gtstd="${x}" aria-pressed="${x===std}">${x}${EN()?'th':'ஆம்'}${sel.some(k=>k.startsWith('c:'+x+'.'))?' ✓':''}</button>`).join('')}</div>`+
  (META[std]?termsOf(std).map(t=>{const ks=iyalsOf(std,t).map(i=>'c:'+std+'.'+t+'.'+i),all=ks.every(on);return `<div class="card gtu"><div class="row" style="justify-content:space-between;gap:8px"><h2 class="h3" style="margin:0">${termsOf(std).length>1?L('term')+' '+t:stdShort(std)}</h2><button class="ghost gta" data-gtc="${std}.${t}">${all?L('gtClr'):L('gtAll')}</button></div><div class="gtl">${iyalsOf(std,t).map(i=>{const k='c:'+std+'.'+t+'.'+i,n=META[std].q.filter(q=>q.t===t&&q.i===i).length;return tog(k,`${L('iyal')} ${i} · ${esc(iyalName(std,t,i))}`,n+' Q')}).join('')}</div></div>`}).join(''):`<p class="mute">${L('loadingQ')}</p>`)}
 const n=gtQs(sel).length,exn=Math.min(F.n||20,n),missing=gtStds(sel).some(x=>!META[x])||gtNeedGS(sel)&&!GS;
 if(missing)gtLoad(sel).then(()=>{if(tnv==='b')render()});
 return `<div class="seg" role="group" style="margin-bottom:12px">${[['c','gtTc'],['t','gtTt'],['p','gtTp'],['g','gtTg']].concat(IX&&IX.ss&&IX.ss.length?[['s','gtTs']]:[]).map(([k,l])=>`<button data-gttab="${k}" aria-pressed="${gtTab===k}">${L(l)}</button>`).join('')}</div>
 <div class="stack">${body}</div>
 <div class="gtbar${sel.length?' on':''}"><div class="row" style="justify-content:space-between"><b class="sm">${L('gtSel',{t:sel.length,n:missing?'…':n})}</b><button class="ghost gta" data-gtq="clr">✕ ${L('gtClr')}</button></div><div class="row" style="gap:8px">${gtX?`<button id="gtNext" class="pri grow">${L('gtNext')}</button>`:`<button id="gtPr" class="grow">${L('gtPr')}</button><button id="gtEx" class="pri grow">${L('gtEx',{n:exn})}</button><button id="gtRep" class="grow">${L('gtRep')}</button>`}</div></div>`}
function vTN(){
 if(!TN){loadTN().then(()=>{if(tnv&&!qz)render()});return `${top()}<div class="view"><p class="mute">${L('loadingQ')}</p></div>`}
 if(tnv==='xb')return vXB();
 if(tnv==='b')return `${top()}<div class="view"><button class="ghost" id="tnBack" style="min-height:40px;padding:0;margin-bottom:4px">${L('back')}</button><h1 style="margin:2px 0 6px">${gtX?'📅 '+L(xe&&!xe._new?'exEdit':'exAdd'):'🎯 '+L('gtT')}</h1><p class="mute" style="margin-bottom:14px">${gtX?L('gtForX'):L('gtP')}</p>${vGT()}</div>`;
 const ex=tnv!=='tp',bs=k=>{const b=TB()[k];return b?` · ${L('tnBest')} <b>${b.s}/${b.n}</b>`:''};
 const row=(attr,id,title,sub,tag,k)=>`<div class="card tnr tnw"><button class="tnm" data-${attr}="${id}"><span class="grow"><b>${title}</b>${tag||''}<br><span class="mute sm">${sub}</span><br><span class="sm">${attLine(k)}</span></span>${ic('right',18)}</button>${attOf(k).length?`<button class="ghost atb" data-att="${esc(k)}" data-attn="${esc(title)}" aria-label="${esc(L('atHist'))}">📊</button>`:''}</div>`;
 const rows=ex?exFirst(TN.papers.slice().sort((a,b)=>b.d.localeCompare(a.d))).map(p=>row('tnp',p.id,esc(tnNm(p)),`${tnD(p.d)} · ${L('qCount',{n:p.n})} · ${p.min} ${L('tnMin')}`,p.key==='final'?'':` <span class="src b">${L('tnTen')}</span>`,'tn:'+p.id))
  :TN.topics.filter(t=>t.n&&!t.xb).map(t=>row('tnt',t.id,esc(t.nm[EN()?1:0]),L('qCount',{n:t.n}),'','tn:t:'+t.id));
 return `${top()}<div class="view"><button class="ghost" id="tnBack" style="min-height:40px;padding:0;margin-bottom:4px">${L('back')}</button>
 <h1 style="margin:2px 0 6px">📜 ${L('tnT')}</h1><p class="mute" style="margin-bottom:14px">${L('tnP')}</p>
 <div class="seg" role="group" style="margin-bottom:10px"><button data-tnv="ex" aria-pressed="${ex}">${L('tnByEx')}</button><button data-tnv="tp" aria-pressed="${!ex}">${L('tnByTp')}</button></div>
 <p class="mute sm" style="margin:0 4px 12px">${ex?L('tnExH'):L('tnTpH')}</p>
 ${ex?'':`<button class="card" data-tnv="tpb" style="width:100%;text-align:left;margin-bottom:12px;display:block"><b>🎯 ${L('gtT')}</b><br><span class="mute sm">${L('gtD')}</span></button>`}
 <div class="stack">${rows.join('')}</div>
 <p class="mute sm sec" style="padding:0 4px">${L('tnSrc')}</p></div>`}
function vXB(){const en=EN()?1:0,B=TN.xb||[];
 const row=(id,title,sub)=>`<div class="card tnr tnw"><button class="tnm" data-tnt="${id}"><span class="grow"><b>${title}</b><br><span class="mute sm">${sub}</span><br><span class="sm">${attLine('tn:t:'+id)}</span></span>${ic('right',18)}</button>${attOf('tn:t:'+id).length?`<button class="ghost atb" data-att="${esc('tn:t:'+id)}" data-attn="${esc(title)}" aria-label="${esc(L('atHist'))}">📊</button>`:''}</div>`;
 return `${top()}<div class="view"><button class="ghost" id="tnBack" style="min-height:40px;padding:0;margin-bottom:4px">${L('back')}</button>
 <h1 style="margin:2px 0 6px">📚 ${L('xbT')}</h1><p class="mute" style="margin-bottom:14px">${L('xbP')}</p>
 ${B.length?B.map(b=>`<h2 class="gh" style="margin-top:18px">${esc(b.nm[en])}</h2><p class="mute sm" style="margin:-4px 4px 10px">${esc(b.by[en])}</p><div class="stack">
 ${row('xt:'+b.id,L('xbAll'),L('qCount',{n:b.n})+' · '+L('xbCh',{n:b.ch.length}))}
 ${b.ch.map(c=>row(c.id,`${c.no}. ${esc(c.nm[en])}`,L('qCount',{n:c.n}))).join('')}</div>`).join(''):`<p class="mute">${L('loadingQ')}</p>`}
 <p class="mute sm sec" style="padding:0 4px">${L('xbSrc')}</p></div>`}
async function gtStart(mode){const sel=GTS();await gtLoad(sel);let p=shuffle(gtQs(sel));if(p.some(q=>isGS(q.id)))gsApply();if(!sel.length||!p.length)return toast(L('gtNone'));
 p=mode==='ex'?p.slice(0,Math.min(F.n||20,p.length)):p.slice(0,20);
 qz=mkQz(mode,p,F.sp);qz.items.forEach(x=>{if(x.q.p||isGS(x.q.id))x.opts=x.q.o.map((t,j)=>({t,c:j===x.q.a}))});   // TNPSC / GS: keep the paper's A–D order
 qz.fk='b:'+sel.slice().sort().join('+');qz.xname=gtNm(sel);if(mode==='pr')qz.again={k:'gt'};render();scrollTo(0,0)}
// ---- கோலம் வரைவோம் / Draw the Kolam (game, v2.17.0) – design: ops/game/DESIGN.md
Object.assign(W,{
 gmTab:['விளையாடு','Play'],gmSbT:['🪷 தமிழ்','🪷 Tamil'],gmSbG:['🏛️ பொது அறிவு','🏛️ General Studies'],gmSbL:['எந்தக் கோலம்','Which kolams'],gmT:['கோலம் வரைவோம்','Draw the Kolam'],
 gmSub:['ஒவ்வொரு சுற்றும் உங்கள் கோலத்தில் ஒரு கோடு.','Every round draws a line in your kolam.'],
 gmPts:['புள்ளி','pulli'],gmToday:['இன்று {a} / {g} புள்ளி','Today {a} / {g} pulli'],gmTot:['மொத்தம் {n} புள்ளி','{n} pulli in all'],
 gmGoalQ:['தினமும் எத்தனை புள்ளி இலக்கு?','How many pulli a day?'],gmGoalH:['பிறகு எப்போது வேண்டுமானாலும் மாற்றலாம்.','You can change it any time.'],
 gmG30:['எளிது','Easy'],gmG60:['வழக்கம்','Regular'],gmG120:['தீவிரம்','Serious'],gmG200:['முழு வேகம்','Intense'],
 gmGoalCh:['இலக்கு: {g}','Goal: {g}'],gmSndOn:['🔊 ஒலி','🔊 Sound'],gmSndOff:['🔇 ஒலி இல்லை','🔇 Sound off'],
 gmUnitDone:['கோலம் நிறைவு!','Kolam complete!'],gmUnitN:['{a}/{n} தலைப்புகள்','{a}/{n} topics'],
 gmLocked:['இந்தத் தலைப்பு இன்னும் திறக்கவில்லை','This topic is not open yet'],
 gmJumpH:['முந்தைய தலைப்பில் ஒரு சுற்றை முடித்தால் இது திறக்கும். அல்லது இப்போதே தாண்டும் சுற்று: 5-ல் 4 முதல் முயற்சியில் சரி என்றால் உடனே திறக்கும்.','It opens when you pass a round of the topic before it. Or try a jump round now: 4 of 5 right on the first try opens it straight away.'],
 gmJump:['⚡ தாண்டும் சுற்று','⚡ Jump round'],gmPlay:['விளையாடு','Play'],gmNow:['இங்கே தொடங்கு','Start here'],
 gmRedo:['🔁 மீண்டும் ஒரு முறை','🔁 One more try'],gmCombo:['🔥 தொடர் வெற்றி! +5','🔥 Combo! +5'],
 gmRound:['சுற்று முடிந்தது','Round complete'],gmFirst:['முதல் முயற்சியில் {s}/{n} சரி','{s}/{n} right on the first try'],
 gmUp:['புதிய கோடு வரைந்தீர்கள்! நிலை {l}/3','You drew a new line! Level {l}/3'],gmMast:['இந்தத் தலைப்பு முழுமை ✓','Topic mastered ✓'],
 gmPassNo:['கோடு வரைய 5-ல் 3 முதல் முயற்சியில் சரி வேண்டும். இன்னொரு சுற்று?','3 of 5 right on the first try draws a line. One more round?'],
 gmJumpOk:['⚡ தாண்டிவிட்டீர்கள்! தலைப்பு திறந்தது','⚡ Jumped! Topic opened'],gmJumpNo:['தாண்டுவதற்கு 4 வேண்டும். பரவாயில்லை, பயிற்சி ஆனது!','A jump needs 4. No problem, that was good practice!'],
 gmNext:['🔓 திறந்தது: {t}','🔓 Opened: {t}'],gmGoalHit:['🎉 இன்றைய இலக்கு நிறைவு!','🎉 Daily goal reached!'],
 gmAgain:['இன்னொரு சுற்று','Another round'],gmBack:['கோலத்துக்குத் திரும்பு','Back to the kolam'],
 gmCard:['கோலம் வரைவோம்','Draw the Kolam'],gmCardGo:['தொடருங்கள்','Continue'],
 gmFew:['மேலும் தலைப்புகள் வினாக்கள் சேர்ந்ததும் தோன்றும்.','More topics appear as questions are added.'],
 gmHow:['எப்படி விளையாடுவது?','How to play'],
 gmHowT:['ஒரு சுற்று = 5 வினா. தவறியவை சுற்றின் கடைசியில் மீண்டும் வரும். முதல் முயற்சியில் சரி = 10 புள்ளி, மறுமுயற்சியில் = 5, தொடர்ந்து 3 சரி = +5. 5-ல் 3 முதல் முயற்சியில் சரி என்றால் அந்தப் புள்ளியைச் சுற்றி ஒரு கோடு வரையும் (3 கோடுகள் = முழுமை). ஒரு தலைப்பில் கோடு வந்ததும் அடுத்தது திறக்கும்.','A round is 5 questions; wrong ones come back at the end. First-try right = 10 pulli, on a retry = 5, 3 in a row = +5. 3 of 5 right on the first try draws a line around that dot (3 lines = mastered). A line on one topic opens the next.'],
 sudar:['சுடர் சொல்கிறது','Sudar says'],
 sd0:['வாங்க! இன்று முதல் கோடு போடலாமா?','Welcome! Shall we draw today\'s first line?'],
 sd1:['சுடர் எரியத் தொடங்கியது. இன்னும் கொஞ்சம்!','The flame is lit. A little more!'],
 sd2:['பாதி வழி வந்துவிட்டீர்கள். அருமை!','Halfway there. Lovely!'],
 sd3:['இலக்கு நிறைவு! சுடர் ஒளிர்கிறது ✨','Goal done! The flame is glowing ✨'],
 sdR1:['முதல் முயற்சியிலேயே நிறைய சரி. சூப்பர்!','So many right on the first try. Super!'],
 sdR2:['தவறியதை மீண்டும் சரி செய்தீர்கள். அதுதான் கற்றல்!','You fixed your mistakes. That is learning!'],
 sdR3:['ஒவ்வொரு சுற்றும் நினைவை வலுவாக்கும். தொடருங்கள்!','Every round makes memory stronger. Keep going!']});
const GM=()=>st.game||(st.game={pts:0,lv:{},d:{},goal:0,snd:1});
const GMN=5,GMMIN=15,GMGOALS=[30,60,120,200];
const gmToday=()=>GM().d[dk()]||0;
function gmPool(){const c={};const add=q=>{if(!q.h&&!q.xb)for(const t of qSt(q))(c[t]=c[t]||[]).push(q)};if(TN)TN.q.forEach(add);(Q||[]).forEach(add);return c}
const gmSb=id=>/^u\d/.test(String(id))?'t':'g',gmB=()=>GM().sb==='g'?'g':'t';
function gmUnitsG(){if(!GS||!GS.gt)return [];const c={};for(const q of GS.q)if(q.st&&!isSS(q.id))(c[q.st]=c[q.st]||[]).push(q);   // owner: Social Science only on its shelf + GS topics, not in the game
 return GS.units.map(u=>({u:u.id,nm:u.nm,ts:GS.gt.filter(t=>t.u===u.id&&(c[t.id]||[]).length>=GMMIN).map(t=>({...t,qs:c[t.id]}))})).filter(u=>u.ts.length)}
function gmUnits(sb=gmB()){if(sb==='g')return gmUnitsG();if(!TN||!TN.gt)return [];const c=gmPool(),ord=u=>u===0?99:u;
 return TN.gu.slice().sort((a,b)=>ord(a.u)-ord(b.u)).map(u=>({u:u.u,nm:u.nm,ts:TN.gt.filter(t=>t.u===u.u&&(c[t.id]||[]).length>=GMMIN).map(t=>({...t,qs:c[t.id]}))})).filter(u=>u.ts.length)}
const gmSeq=(sb=gmB())=>gmUnits(sb).flatMap(u=>u.ts);
let gac=null;
function gmSnd(k){if(!GM().snd)return;try{gac=gac||ac||new (window.AudioContext||window.webkitAudioContext)();gac.resume&&gac.resume();
 const notes=k==='ok'?[[660,0],[880,.09]]:k==='bad'?[[220,0]]:k==='combo'?[[660,0],[880,.07],[1100,.14]]:[[523,0],[659,.12],[784,.24],[1046,.36]];
 for(const [f,t] of notes){const o=gac.createOscillator(),g=gac.createGain(),s=gac.currentTime+t;o.type=k==='bad'?'triangle':'sine';o.frequency.value=f;g.gain.setValueAtTime(.0001,s);g.gain.exponentialRampToValueAtTime(k==='bad'?.12:.18,s+.02);g.gain.exponentialRampToValueAtTime(.0001,s+(k==='bad'?.35:.25));o.connect(g).connect(gac.destination);o.start(s);o.stop(s+.4)}}catch(e){}}
// Sudar: a kuthu-vilakku whose flame glows with the day's progress (0..1)
let sdN=0;function sudar(p,sz=64){p=Math.max(0,Math.min(1,p));const gid='sdg'+(++sdN);const fh=14+p*12,gl=.15+p*.55;
 return `<svg class="sudar" width="${sz}" height="${sz*1.35}" viewBox="0 0 60 81" aria-hidden="true"><defs><radialGradient id="${gid}"><stop offset="0" stop-color="#ffd76a" stop-opacity="${gl}"/><stop offset="1" stop-color="#ffd76a" stop-opacity="0"/></radialGradient></defs>
 <circle cx="30" cy="${30-fh/2}" r="${16+p*10}" fill="url(#${gid})"/>
 <path class="fl" d="M30 ${34-fh} C${36+p*2} ${30-fh/2} 36 31 30 35 C24 31 ${24-p*2} ${30-fh/2} 30 ${34-fh}Z" fill="#ff9f1c"/><path d="M30 ${36-fh*.6} C33 31 33 32 30 35 C27 32 27 31 30 ${36-fh*.6}Z" fill="#fff3b0"/>
 <ellipse cx="30" cy="37" rx="15" ry="3.5" fill="#d4a017"/><path d="M15 37 Q30 46 45 37" fill="#b8860b"/>
 <rect x="27.5" y="42" width="5" height="22" rx="2" fill="#c9971c"/><circle cx="30" cy="52" r="3.5" fill="#d4a017"/>
 <path d="M17 76 Q30 62 43 76Z" fill="#b8860b"/><rect x="14" y="75" width="32" height="4" rx="2" fill="#c9971c"/></svg>`}
let plTab='k';
function gmQBar(it){return `<div class="gmq"><span>🪔 <b>${qz.g.pts}</b> ${L('gmPts')}</span>${it.rd?`<span class="gmrd">${L('gmRedo')}</span>`:''}${qz.g.combo>=2?`<span>🔥 ${qz.g.combo}</span>`:''}${it.pick!=null&&it.gp?`<span class="gmplus">+${it.gp}${it.cb?' · '+L('gmCombo').replace(' +5',''):''}</span>`:''}</div>`}
function gmDone(){const G=GM(),g=qz.g,id=qz.gm,seq=gmSeq(gmSb(qz.gm)),n0=qz.items.filter(x=>!x.rd).length,lv0=G.lv[id]||0,pass=g.first>=Math.ceil(n0*.6);
 if(qz.jump){if(g.first>=Math.min(4,n0))G.lv[id]=Math.max(lv0,1)}else if(pass&&lv0<3)G.lv[id]=lv0+1;
 const lv=G.lv[id]||0,up=lv>lv0,k=dk(),b=G.d[k]||0;G.pts+=g.pts;G.d[k]=b+g.pts;const ks=Object.keys(G.d).sort();if(ks.length>60)ks.slice(0,ks.length-60).forEach(x=>delete G.d[x]);
 let next='',unit=false;if(up&&lv0===0){const i=seq.findIndex(t=>t.id===id),nx=seq[i+1];if(nx&&!(G.lv[nx.id]>=1))next=nx.nm[EN()?1:0];const u=gmUnits(gmSb(id)).find(u=>u.ts.some(t=>t.id===id));unit=!!u&&u.ts.every(t=>(G.lv[t.id]||0)>=1)}
 if(up)G.anim={id,lv};if(LG().on)setTimeout(()=>lgSync(true),400);qz.gx={pts:g.pts,first:g.first,n0,pass,up,lv,next,unit,jump:qz.jump,goal:!!G.goal&&b<G.goal&&b+g.pts>=G.goal};save();gmSnd('fin')}
function gmCard(){const G=GM();if(!G.goal&&!G.pts)return `<div class="card" style="padding:10px 12px"><button class="trow" id="gmOpen" style="align-items:center"><span class="row" style="gap:10px;flex-wrap:nowrap;min-width:0;flex:1"><span style="font-size:26px;flex:none">🪔</span><span style="min-width:0"><b>${L('gmCard')}</b><br><span class="mute sm">${L('gmSub')}</span></span></span>${ic('right',16)}</button></div>`;
 const g=G.goal||60,a=gmToday();return `<div class="card" style="padding:10px 12px"><button class="trow" id="gmOpen" style="align-items:center"><span class="row" style="gap:10px;flex-wrap:nowrap;min-width:0;flex:1">${sudar(a/g,30)}<span style="min-width:0"><b>${L('gmCard')}</b><br><span class="mute sm">${L('gmToday',{a,g})}</span></span></span><span class="chip" style="flex:none">${a>=g?'✨':L('gmCardGo')}</span></button></div>`}
// ---- வட்டம் league, part A: friend circles + mentor-group boards (v2.18.0) – design: ops/game/DESIGN.md
Object.assign(W,{
 lgT:['வட்டம் – நண்பர்களுடன்','Circles – with friends'],
 lgP:['நண்பர்கள் அல்லது வழிகாட்டி குழுவுடன் வாரப் புள்ளிகள். ஒவ்வொரு திங்களும் புதிய தொடக்கம்.','Weekly pulli with friends or your mentor group. A fresh start every Monday.'],
 lgSign:['சேர, மின்னஞ்சல் மூலம் ஒருமுறை உள்நுழையுங்கள் (காப்புப் பிரதிக்கும் இதுவே).','To join, sign in once with email (the same as backup).'],
 lgNew:['＋ புதிய வட்டம்','＋ New circle'],lgJoin:['குறியீட்டால் சேர்','Join with a code'],
 lgName:['வட்டத்தின் பெயர்','Circle name'],lgNick:['வட்டத்தில் உங்கள் பெயர்','Your name in the circle'],
 lgNickH:['மற்றவர்கள் இந்தப் பெயர், வாரப் புள்ளி, தொடர் நாள் மட்டுமே பார்ப்பார்கள். மின்னஞ்சல் தெரியாது.','Others see only this name, your weekly pulli and streak. Never your email.'],
 lgCode:['6 எழுத்துக் குறியீடு','6-letter code'],lgCreate:['உருவாக்கு','Create'],lgJoinB:['சேர்','Join'],
 lgShare:['📤 அழைப்பு','📤 Invite'],lgShareT:['என் படிப்பு வட்டத்தில் சேருங்கள்: {n}. குறியீடு {c}','Join my study circle: {n}. Code {c}'],
 lgRen:['✏️ என் பெயர்','✏️ My name'],lgLeave:['வெளியேறு','Leave'],lgLeaveQ:['“{n}” வட்டத்திலிருந்து வெளியேறவா?','Leave “{n}”?'],
 lgLeaveP:['உங்கள் புள்ளிகள் உங்களிடமே இருக்கும். குறியீடு இருந்தால் மீண்டும் சேரலாம்.','Your pulli stay with you. You can rejoin with the code.'],
 lgMent:['வழிகாட்டி குழு','Mentor group'],lgCirc:['வட்டம்','Circle'],
 lgTot:['இந்த வாரம் அனைவரும் சேர்ந்து {n} புள்ளி','Together this week: {n} pulli'],
 lgFest:['கடந்த வாரக் கோலத் திருவிழா: {n} புள்ளி','Last week\'s kolam festival: {n} pulli'],
 lgFlower:['🌸 கடந்த வாரத்தின் முதல் மூவர்','🌸 last week\'s top three'],
 lgYou:['நீங்கள்','you'],lgRep:['பெயரைப் புகார் செய்','Report name'],lgRepQ:['“{n}” என்ற பெயர் பொருத்தமற்றதா? இரண்டு பேர் புகார் செய்தால் பெயர் மாறும்.','Is the name “{n}” not okay? Two reports change it.'],
 lgRepOk:['நன்றி. புகார் பதிவானது.','Thanks. Report noted.'],
 lgMentOn:['உங்கள் வழிகாட்டி குழுவுக்கு வாரப் பலகை உள்ளது.','Your mentor group has a weekly board.'],lgMentGo:['பலகையில் சேர்','Join the board'],
 lgEmpty:['இன்னும் வட்டம் இல்லை. ஒன்றை உருவாக்கி நண்பர்களை அழையுங்கள்!','No circle yet. Create one and invite friends!'],
 lgMax:['அதிகபட்சம் 3 வட்டங்கள்','At most 3 circles'],lgBad:['குறியீடு சரியில்லை','That code is not valid'],lgFull:['இந்த வட்டம் நிரம்பிவிட்டது (50)','This circle is full (50)'],
 lgMany:['அதிக முயற்சிகள். சிறிது நேரம் கழித்து முயலுங்கள்.','Too many tries. Try again later.'],lgNeed:['பெயர் வேண்டும்','A name is needed'],
 lgOff:['இணையம் இல்லை – பிறகு புதுப்பிக்கும்','Offline – will update later'],lgWk:['இந்த வாரம்','This week'],
 lgLink:['இணைப்பு மூலம் வந்தீர்கள்: வட்டக் குறியீடு {c}','You came from an invite: circle code {c}'],
 lgPubT:['🌏 பொது லீக்','🌏 Public league'],
 lgPubP:['உங்களைப் போல் படிக்கும் 20 பேருடன் ஒரு வாரக் குழு. மலர் அல்லது பறவைப் பெயர் மட்டுமே தெரியும்; உங்கள் பெயர், மின்னஞ்சல் தெரியாது.','A weekly group of 20 learners at your pace. Only a flower or bird name shows – never your name or email.'],
 lgPubGo:['பொது லீக்கில் சேர்','Join the public league'],lgPubPick:['உங்கள் லீக் பெயரைத் தேர்ந்தெடுங்கள்','Pick your league name'],
 lgPubPickP:['எண் தானாக வரும் (எ.கா. மல்லிகை #482). பிறகு மாற்றலாம்.','A number is added for you (e.g. Jasmine #482). You can change it later.'],
 lgPubMe:['நீங்கள்: {n}','You are {n}'],lgPubGrp:['இந்த வாரக் குழு','This week\'s group'],
 lgPubRen:['✏️ பெயர் மாற்று','✏️ Change name'],lgPubLeaveQ:['பொது லீக்கிலிருந்து வெளியேறவா?','Leave the public league?'],
 lgPubLeaveP:['உங்கள் வட்டங்களும் புள்ளிகளும் அப்படியே இருக்கும். எப்போது வேண்டுமானாலும் மீண்டும் சேரலாம்.','Your circles and pulli stay. You can join again any time.'],
 lgBest:['🏅 இதுவே உங்கள் சிறந்த வாரம்!','🏅 Your best week ever!'],
 lgUpNext:['🌱 இப்படியே தொடர்ந்தால், அடுத்த வாரம் வேகமாகப் படிப்பவர்களின் குழுவில் இருக்கலாம்.','🌱 Keep this up and next week you may join a faster group.'],
 lgUpNow:['🌱 இந்த வாரம் நீங்கள் வேகமான குழுவில் இருக்கிறீர்கள்!','🌱 This week you are in a faster group!'],
 lvT:['உங்கள் தேர்வு பாதியில் நிற்கிறது','You have an unfinished test'],lvP:['{a}/{n} பதில் அளித்தீர்கள்','{a}/{n} answered'],lvLeft:[' · {m} நிமிடம் மீதம்',' · {m} min left'],
 lvGo:['தொடர்ந்து எழுது','Continue'],lvDrop:['வேண்டாம், நீக்கு','No, discard it'],
 resumed:['✔ புதிய பதிப்பு. நீங்கள் விட்ட இடத்திலிருந்து தொடருங்கள்.','✔ Updated. Carry on where you left off.'],
 lgTd:['🌸 வட்டம்','🌸 Circles'],lgLead:['முதலிடம்! {n} புள்ளி முன்னிலை','You lead by {n} pulli'],lgLead0:['முதலிடம்! தொடருங்கள்','You lead! Keep going'],
 lgBehind:['{r}வது இடம் · {nm} – {n} புள்ளி முன்னால்','#{r} · {n} pulli behind {nm}'],lgLevel:['{r}வது இடம் · {nm}-உடன் சமம்','#{r} · level with {nm}'],
 lgFestT:['🎉 இன்று கோலத் திருவிழா','🎉 Kolam festival tonight'],lgFestP:['இந்த வாரம் நீங்கள் எல்லோரும் சேர்ந்து வரைந்த கோலம் இது.','This is the kolam you all drew together this week.'],
 lgFestMe:['நீங்கள்: {r}வது இடம் / {n} பேர் · {p} புள்ளி','You: #{r} of {n} · {p} pulli'],lgFestFl:['🌸 முதல் மூவரில்! அடுத்த வாரம் உங்கள் பெயருடன் 🌸 இருக்கும்.','🌸 Top three! Next week your name wears a 🌸.'],
 lgFestTry:['அடுத்த வாரம் திங்கள் புதிய தொடக்கம். ஒவ்வொரு புள்ளியும் கோலத்தில் ஒரு கோடு.','A fresh start on Monday. Every pulli is a line in the kolam.'],
 lgSee:['பலகையைப் பார்','See the board'],
 lgPubNew:['ஒவ்வொரு திங்களும் புதிய குழு, கடந்த வாரப் புள்ளிகளைப் பொறுத்து.','New groups every Monday, by last week\'s pulli.']});
// public-league names: flowers and birds of Tamil land (index = server nm 0..39; never free text)
const LGN=[['மல்லிகை','Jasmine'],['தாமரை','Lotus'],['ரோஜா','Rose'],['முல்லை','Mullai'],['குறிஞ்சி','Kurinji'],['செம்பருத்தி','Hibiscus'],['சாமந்தி','Chrysanthemum'],['அல்லி','Water lily'],['கனகாம்பரம்','Kanakambaram'],['பவளமல்லி','Night jasmine'],
 ['சூரியகாந்தி','Sunflower'],['நெய்தல்','Neythal'],['வேங்கை','Vengai'],['காந்தள்','Glory lily'],['கொன்றை','Konrai'],['மருதம்','Marutham'],['செண்பகம்','Champak'],['தும்பை','Thumbai'],['வாகை','Vaagai'],['பிச்சி','Pichi'],
 ['மயில்','Peacock'],['குயில்','Koel'],['கிளி','Parrot'],['மைனா','Myna'],['புறா','Dove'],['அன்னம்','Swan'],['கழுகு','Eagle'],['மீன்கொத்தி','Kingfisher'],['கொக்கு','Heron'],['சிட்டுக்குருவி','Sparrow'],
 ['மரங்கொத்தி','Woodpecker'],['வானம்பாடி','Skylark'],['கரிச்சான்','Drongo'],['வல்லூறு','Shikra'],['நாரை','Stork'],['பருந்து','Kite'],['பனங்காடை','Indian roller'],['உழவாரன்','Swift'],['செம்போத்து','Coucal'],['காடை','Quail']];
const lgNm=(i,n)=>(LGN[i]||LGN[0])[EN()?1:0]+' #'+n,LGB=[60,200,500,1000];
const LG=()=>st.lg||(st.lg={on:false,b:null,at:0,sent:{}});
const lgReady=()=>cloudOn()&&!!meId();
const wkOfDay=k=>mkWk(new Date(k+'T12:00:00Z'));
function lgPts(wk){const d=GM().d;let s=0;for(const k in d)if(wkOfDay(k)===wk)s+=d[k];return s}
const lgPrevWk=()=>mkWk(new Date(istNow().getTime()-7*864e5));
let lgBusy=false;
async function lgSync(force){if(!lgReady()||lgBusy)return;const g=LG();if(!force&&Date.now()-(g.at||0)<60e3)return;lgBusy=true;
 try{if(g.on){const sk=streak();for(const wk of [lgPrevWk(),mkWk()]){const p=Math.min(3000,lgPts(wk));if(wk!==mkWk()&&!p)continue;if(g.sent[wk]===p&&wk!==mkWk())continue;await rpc('lb_league_put',{p_wk:wk,p_pulli:p,p_streak:sk});g.sent[wk]=p}
   for(const k of Object.keys(g.sent))if(k<lgPrevWk())delete g.sent[k]}
  if(g.pub){const pj=await rpc('lb_pub_board',{});if(pj&&typeof pj==='object')g.pb=lgPubClean(pj);else{g.pub=null;g.pb=null}}
  const j=await rpc('lb_boards',{});g.b=lgClean(j);g.at=Date.now();g.err='';save()}catch(e){g.err=String(e.message||e).slice(0,80);g.at=Date.now()}
 lgBusy=false;if(['play','today'].includes(render.lv)&&!(qz&&qz.gm))render()}
function lgClean(j){j=j&&typeof j==='object'?j:{};const bs=Array.isArray(j.boards)?j.boards:[];
 return {wk:str(j.wk,10),boards:bs.slice(0,12).map(b=>({k:str(b.k,40),id:b.id==null?null:num(b.id,0,9e15),name:str(b.name,40),code:/^[A-HJ-NP-Z2-9]{6}$/.test(b.code||'')?b.code:'',own:b.own===true,t:b.t==='m'?'m':'c',
  mem:(Array.isArray(b.mem)?b.mem:[]).slice(0,60).map(m=>({seat:num(m.seat,0,999),me:m.me===true,nm:str(m.nm,24)||'—',p:num(m.p,0,3000),pp:num(m.pp,0,3000),st:num(m.st,0,3650)}))}))}}
function lgPubClean(j){return {wk:str(j.wk,10),band:num(j.band,0,4),pband:j.pband==null?null:num(j.pband,0,4),mem:(Array.isArray(j.mem)?j.mem:[]).slice(0,20).map(m=>({me:m.me===true,nm:num(m.nm,0,39),n:num(m.num,100,999),p:num(m.p,0,3000),st:num(m.st,0,3650),fl:m.fl===true}))}}
// the circle's shared festival kolam: 8 petals, drawn as the circle's week total grows (150 pulli per member = full)
function lgKolam(total,members,sz=86){const full=150*Math.max(1,members),k=Math.max(0,Math.min(8,Math.floor(total/full*8)));let s='';
 for(let i=0;i<8;i++){const a=i*Math.PI/4,x=50+24*Math.cos(a),y=50+24*Math.sin(a),on=i<k;s+=`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="13" ry="7" transform="rotate(${i*45} ${x.toFixed(1)} ${y.toFixed(1)})" class="lp${on?' on':''}"/>`}
 for(let i=0;i<8;i++){const a=i*Math.PI/4+Math.PI/8;s+=`<circle cx="${(50+42*Math.cos(a)).toFixed(1)}" cy="${(50+42*Math.sin(a)).toFixed(1)}" r="2" class="kp"/>`}
 return `<svg class="lgk" width="${sz}" height="${sz}" viewBox="0 0 100 100" role="img" aria-label="${k}/8">${s}<circle cx="50" cy="50" r="${k>=8?9:6}" class="lc${k>=8?' on':''}"/></svg>`}
// Today: one line per board (rank + gap to the next person), and on Sunday evening the kolam festival card
function lgMine(){const g=LG(),out=[];if(g.pub&&g.pb&&g.pb.mem.length)out.push({name:L('lgPubT'),mem:g.pb.mem.map(m=>({me:m.me,nm:lgNm(m.nm,m.n),p:m.p}))});
 for(const b of ((g.b&&g.b.boards)||[]))if(b.t==='c'||g.on)if(b.mem.some(m=>m.me))out.push({name:b.name,mem:b.mem.map(m=>({me:m.me,nm:m.nm,p:m.p}))});
 return out.map(b=>{const m=b.mem.slice().sort((x,y)=>y.p-x.p),i=m.findIndex(x=>x.me);return {...b,mem:m,r:i+1,me:m[i]}})}
function lgLine(b){const me=b.me,m=b.mem;if(b.r===1){const gap=m.length>1?me.p-m[1].p:0;return gap>0?L('lgLead',{n:gap}):L('lgLead0')}
 const up=m[b.r-2],gap=up.p-me.p;return gap>0?L('lgBehind',{r:b.r,n:gap,nm:esc(up.nm)}):L('lgLevel',{r:b.r,nm:esc(up.nm)})}
const lgFestOn=()=>{const t=istNow();return t.getUTCDay()===0&&t.getUTCHours()>=18&&LG().fest!==mkWk()};
function lgToday(){if(!lgReady())return '';const g=LG();if(!g.on&&!g.pub)return '';lgSync();const bs=lgMine();if(!bs.length)return '';
 if(lgFestOn()){setTimeout(()=>lgToday.an=1,2000);const b=bs.slice().sort((x,y)=>y.mem.length-x.mem.length)[0],tot=b.mem.reduce((a,m)=>a+m.p,0);
  return `<div class="card lgfest" role="region" aria-label="${esc(L('lgFestT'))}"><button class="ghost lgx" id="lgFestX" aria-label="${esc(L('back'))}" style="float:right">✕</button><h3 style="margin:0 0 4px">${L('lgFestT')}</h3><p class="mute sm" style="margin:0">${L('lgFestP')}</p>
  <div class="lgfk${lgToday.an?'':' an'}">${lgKolam(tot,b.mem.length,150)}</div><p style="text-align:center;margin:0"><b>${esc(b.name)}</b> · ${L('lgTot',{n:tot})}</p>
  <p style="text-align:center;margin:6px 0 0">${L('lgFestMe',{r:b.r,n:b.mem.length,p:b.me.p})}</p><p class="lgnote" style="text-align:center">${b.r<=3&&b.me.p>0?L('lgFestFl'):L('lgFestTry')}</p>
  <button class="pri" id="lgSee" style="width:100%;margin-top:10px">${L('lgSee')}</button></div>`}
 return `<div class="card" style="padding:4px 12px"><button class="trow" id="lgSee"><span class="lgtd">${bs.slice(0,2).map(b=>`<span><b>${esc(b.name)}</b> · ${lgLine(b)}</span>`).join('')}</span>${ic('right',16)}</button></div>`}
// invite links: …/#lg=CODE opens Play with the join form ready
function lgHash(){const m=/^#lg=([A-Za-z2-9]{6})$/.exec(location.hash||'');if(!m)return false;LG().code=m[1].toUpperCase();save();plTab='l';location.replace('#play');return true}
async function tnStart(kind,id,o){await loadTN();if(!TN)return toast(L('noQ'));let p,name,mode,min=0;o=o||{};
 if(kind==='p'){p=TN.q.filter(q=>q.p===id).sort((a,b)=>a.n-b.n);mode='ex';name=tnNm(TN.byP[id]);min=TN.byP[id].min}
 else{const t=TN.topics.find(x=>x.id===id);p=shuffle(TN.q.filter(q=>q.tp.includes(id)));mode='pr';name=t?t.nm[EN()?1:0]:''}
 if(!p.length)return toast(L('noQ'));
 const sz=szCut(p,o,kind,min);p=sz.p;if(sz.mode)mode=sz.mode;if(sz.min)min=sz.min;
 qz=mkQz(mode,p,F.sp);qz.items.forEach(x=>x.opts=x.q.o.map((t,j)=>({t,c:j===x.q.a})));   // keep the paper's own A–D order
 if(mode==='ex')qz.end=Date.now()+min*60e3;
 qz.xname=name+sz.nm;qz.tn=(kind==='p'?id:'t:'+id)+sz.k;render();scrollTo(0,0)}
/* ---------- v2.31: pick a size before a past paper or topic (users: "300 questions at once is too much").
   A paper splits in order into parts (Q1–50, Q51–100 …), each with its own scores; a topic gives a random timed set.
   Full paper / practice-all stay first, so the old way is one tap away. Time is the paper's own pace. */
let szAt=null;const SZP=[100,50,25],SZT=[25,50,75,100];
function szCut(p,o,kind,min){const n=p.length;
 if(o.a!=null&&kind==='p'&&(o.a>0||o.b<n)){const part=p.slice(o.a,o.b);return {p:part,min:Math.max(1,Math.round((min||gsMin(n))*part.length/n)),k:'#'+(o.a+1)+'-'+o.b,nm:' · '+L('szPartS',{a:o.a+1,b:o.b})}}
 if(o.x&&kind!=='p'){const q=p.slice(0,o.x);return {p:q,mode:'ex',min:szMin(q.length),k:':x'+q.length,nm:' · '+L('szExS',{n:q.length})}}
 return {p,k:'',nm:''}}
const szMin=n=>Math.max(1,Math.round(n*.9));   // ~54 s a question, the TNPSC pace
function szSheet(src,kind,id,size){const D=src==='tn'?TN:GS;if(!D)return;szAt=[src,kind,id];
 const all=src==='tn'?(kind==='p'?D.q.filter(q=>q.p===id):D.q.filter(q=>q.tp.includes(id))):(kind==='p'?D.q.filter(q=>q.p===id):kind==='f'?D.q.filter(q=>q.ft===id):kind==='s'?D.q.filter(q=>q.bk+':'+q.l===id):D.q.filter(q=>q.u===id)),n=all.length;
 const go=(a,label,sub,k)=>`<button class="card tnm szb" data-szgo="${a}" style="width:100%;text-align:left;display:flex;align-items:center;gap:8px;margin:0 0 8px"><span class="grow"><b>${label}</b><br><span class="mute sm">${sub}</span>${k?`<br><span class="sm">${attLine(k,1)}</span>`:''}</span>${ic('right',18)}</button>`;
 const base=src==='tn'?(kind==='p'?id:'t:'+id):'gs:'+(kind==='p'?'':kind==='f'?'f:':kind==='s'?'s:':'u:')+id,title=src==='tn'?(kind==='p'?tnNm(D.byP[id]):(D.topics.find(t=>t.id===id)||{nm:['','']}).nm[EN()?1:0]):(kind==='p'?gsNm(D.byP[id]):((kind==='f'?D.byF:kind==='s'?D.byL:D.byU)[id]||{nm:['','']}).nm[EN()?1:0]);
 let h='';
 if(kind==='p'){const min=src==='tn'?D.byP[id].min:gsMin(n),sizes=SZP.filter(x=>x<n),s=size!=null?size:(n>100?50:0);
  h+=`<div class="chips" style="margin-bottom:12px">${[0,...sizes].map(x=>`<button class="chip" data-szs="${x}" aria-pressed="${x===s}">${x?L('szPer',{n:x}):L('szFull')}</button>`).join('')}</div>`;
  if(!s)h+=go(`0|${n}`,L('szFullT'),`${L('qCount',{n})} · ${min} ${L('tnMin')}`,'tn:'+base);
  else for(let a=0;a<n;a+=s){const b=Math.min(n,a+s);h+=go(`${a}|${b}`,L('szPartT',{k:a/s+1,a:a+1,b}),`${L('qCount',{n:b-a})} · ${Math.max(1,Math.round(min*(b-a)/n))} ${L('tnMin')}`,'tn:'+base+'#'+(a+1)+'-'+b)}}
 else{h+=go('pr',L('szPrAll'),L('qCount',{n})+' · '+L('szPrD'),'tn:'+base);
  for(const x of SZT.filter(x=>x<n).concat(n<=100?[n]:[]))h+=go('x'+x,L('szExT',{n:x}),`${szMin(x)} ${L('tnMin')} · ${L('szExD')}`,'tn:'+base+':x'+x)}
 sheet(`<div class="scrim" data-close="1"></div><div class="panel" role="dialog" aria-modal="true" aria-labelledby="szH"><div class="in" style="max-height:86vh;overflow:auto"><div class="grab"></div><h3 id="szH">${esc(title)}</h3><p class="mute sm" style="margin:4px 0 12px">${L(kind==='p'?'szPH':'szTH',{n})}</p>${h}</div></div>`)}
function szGo(v){const [src,kind,id]=szAt||[];unsheet();if(!src)return;const o=v==='pr'?{}:v[0]==='x'?{x:+v.slice(1)}:(()=>{const[a,b]=v.split('|').map(Number);return {a,b}})();
 return src==='tn'?tnStart(kind,id,o):gsStart(kind,id,o)}
Object.assign(W,{szFull:['முழுத் தாள்','Full paper'],szPer:['{n} கேள்விகளாக','{n} at a time'],szFullT:['முழுத் தாள் எழுது','Take the full paper'],
 szPartT:['பகுதி {k} · கேள்வி {a}–{b}','Part {k} · Q{a}–{b}'],szPartS:['கே. {a}–{b}','Q{a}–{b}'],
 szPrAll:['எல்லாம் பயிற்சி','Practise all'],szPrD:['ஒவ்வொன்றுக்கும் உடனே விடை','answer shown after each'],
 szExT:['தேர்வு · {n} கேள்விகள்','Exam · {n} questions'],szExD:['விடைகள் கடைசியில்','answers at the end'],szExS:['{n} கேள்வித் தேர்வு','{n}-question exam'],
 szPH:['{n} கேள்விகள். ஒரே மூச்சில் எழுதலாம், அல்லது சிறு பகுதிகளாகப் பிரிக்கலாம் – ஒவ்வொரு பகுதிக்கும் தனி மதிப்பெண்.','{n} questions. Take it in one go, or split it into parts – each part keeps its own scores.'],
 szTH:['{n} கேள்விகள். பயிற்சி செய்யலாம், அல்லது நேரத்துடன் ஒரு தேர்வு எழுதலாம்.','{n} questions. Practise them, or take a timed exam.']});
/* ---------- Group 4 General Studies + Aptitude (v2.24.0): past papers, answers only from TNPSC final keys, Tamil + English.
   Built by ops/papers/import_gs.py. Options always keep the paper's A–D order, so switching language never moves an answer. */
let GS=null,GSP=null,gsv=null;
/* ---------- answer explanations (questions/x/<bank>.json, loaded only when a quiz needs them) ---------- */
const XD={},XQ={},xBank=id=>{id=String(id);return /^gs-/.test(id)?'gs':/^(ss|b[a-z]{2})\d+-/.test(id)?id.split('-')[0]:/^tn-/.test(id)?'tnpsc':id.split('-')[0]==='0'?'community':id.split('-')[0]};
function xNeed(q){const b=xBank(q.id);if(XQ[b]||!(IX&&(IX.x||[]).includes(b)))return;XQ[b]=qf('x/'+b+'.json').then(r=>r.ok?r.json():{}).catch(()=>({})).then(d=>{XD[b]=d||{};if(document.querySelector('.fb,#rvw'))render()})}
function explH(q,it,cls){const x=(XD[xBank(q.id)]||{})[q.id];xNeed(q);
 if(!x)return q.e?`<p class="${cls}">💡 ${esc(q.e)}</p>`:'';
 const en=isGS(q.id)?gsEn()&&x.re:EN()&&x.re,r=en?x.re:x.r,w=(en?x.we:x.w)||[],o=it.pick!=null&&it.opts[it.pick];
 const j=o&&!o.c?[q.o,q.oe||[],q.ot||[]].map(a=>(a||[]).indexOf(o.t)).find(v=>v>=0):-1,wl=j!=null&&j>=0&&w[j];
 return `<p class="${cls} xr">💡 ${esc(r)}</p>${wl?`<p class="${cls} xw">✘ <b>${esc(L('xYour'))}:</b> ${esc(wl)}</p>`:''}`}
const exG=()=>{const e=String(st.settings.exam||'');const g=new Set((e.match(/(?:group|குரூப்|grp)\s*[-–]?\s*(?:\d[a-z]?(?:\s*[,/&]\s*|\s+and\s+)?)+/gi)||[]).join(' ').match(/\d/g)||[]);return g.size>=3?new Set():g},exFirst=a=>{const g=exG();if(!g.size)return a;const m=p=>{const x=String(p.id).match(/^g(\d)/);return x&&g.has(x[1])?0:1};return a.map((p,i)=>[p,i]).sort((x,y)=>m(x[0])-m(y[0])||x[1]-y[1]).map(x=>x[0])};
const isSS=id=>/^(ss|b[a-z]{2})\d+-/.test(String(id)),bkId=b=>b.bid||String(b.std),bkNm=id=>{const b=((GS&&GS.ss)||[]).find(x=>bkId(x)===String(id));return b&&b.nm?b.nm[EN()?1:0]+' · '+L('ssStd',{n:b.std}):L('ssSS')+' · '+L('ssStd',{n:b?b.std:id})},isGS=id=>String(id).startsWith('gs-')||isSS(id),gsEn=()=>st.gsEn!=null?st.gsEn:EN(),gsMin=n=>Math.round(n*.9);
const gsApply=()=>{if(!GS)return;const e=gsEn();for(const q of GS.q){q.q=e&&q.qe?q.qe:q.qt;q.o=e&&q.oe?q.oe:q.ot}};
const CAU={'Tamil Nadu':'gs.u6','Polity':'gs.u4','Economy':'gs.u5','Environment':'gs.u2','Geography':'gs.u2','Science':'gs.u1','History':'gs.u3'};
const loadGS=()=>GSP||(GSP=Promise.all([qf('gs.json').then(r=>r.json()),idxP,qf('ca.json').then(r=>r.ok?r.json():null).catch(()=>null)]).then(([d,ix,ca])=>Promise.all([...((ix&&ix.ss)||[]),...((ix&&ix.bk)||[])].map(e=>qf((e.id||'ss'+e.std)+'.json').then(r=>r.json()).catch(()=>null))).then(ss=>{
 d.byP={};d.papers.forEach(p=>d.byP[p.id]=p);d.byU={};d.units.forEach(u=>d.byU[u.id]=u);d.byF={};(d.ft||[]).forEach(t=>d.byF[t.id]=t);
 /* Social Science (Std 6–10 books): own shelf, and the same questions under the matching GS topics */
 d.ss=[];d.byL={};for(const b of ss){if(!b||!Array.isArray(b.q))continue;d.ss.push(b);const bid=bkId(b);for(const l of b.lessons||[])d.byL[bid+':'+l.id]=Object.assign(l,{std:b.std,bk:bid});for(const q of b.q){q.std=b.std;q.bk=bid;d.q.push(q)}}
 if(d.ss.length)for(const t of d.ft||[])t.n=d.q.filter(q=>q.ft===t.id).length;
 /* current affairs (questions/ca.json): own page; after 6 months a question also joins its GS unit */
 d.ca=[];if(ca&&Array.isArray(ca.q)){const old=new Date(Date.now()-183*864e5).toISOString().slice(0,10);for(const q of ca.q){q.src='ca';q.cd=q.d;q.cu=CAU[q.sec]||'gs.u5';if(q.d<old)q.u=q.cu;d.ca.push(q);d.q.push(q)}}
 d.q.forEach(q=>{q.qt=q.q;q.ot=q.o});GS=d;gsApply();return d})).catch(()=>{GSP=null}));
const gsNm=p=>p.nm[EN()?1:0]+' · '+p.y;
const gsMeta=q=>{if(q.l){const l=GS.byL[q.bk+':'+q.l]||{nm:['',''],no:''},sb=((GS.ss.find(b=>bkId(b)===q.bk)||{}).subj||[]).find(x=>x.id===l.s);return `${esc(bkNm(q.bk))} · ${esc(sb?sb.nm[EN()?1:0]:'')} · ${l.no}. ${esc(l.nm[EN()?1:0])}${q.k==='bb'?`<span class="src k">${L('ssBB')}</span>`:''}`}const p=GS.byP[q.p],u=GS.byU[q.u];if(!p&&q.sl)return `${L('gsCaN')} · ${esc(L('caAsOf',{d:tnD(q.d)}))} · ${esc(q.sec||'')} · <a href="${esc(q.sl)}" target="_blank" rel="noopener">${L('caSrcL')}</a><span class="src b">${L('gsPx')}</span>`;if(!p)return `${L(q.src==='ca'?'gsCaN':q.src==='tb'?'gsTb':'gsWeb')}${q.cd?' · '+esc(q.cd):''}${u?' · '+esc(u.nm[EN()?1:0]):''}<span class="src b">${L('gsPx')}</span>`;return `${pyqPill()}${esc(gsNm(p))} · Q${q.n}${u?' · '+esc(u.nm[EN()?1:0]):''}${q.ca?` <span class="src b">${L('gsCa',{y:p.y})}</span>`:''}<span class="src k">${L('tnFin')}</span>`};
function gsSwap(){st.gsEn=!gsEn();save();gsApply();if(qz)qz.items.forEach(x=>{if(isGS(x.q.id))x.opts=x.q.o.map((t,j)=>({t,c:j===x.q.a}))});render()}
function vGS(){
 if(!GS){loadGS().then(()=>{if(gsv&&!qz)render()});return `${top()}<div class="view"><p class="mute">${L('loadingQ')}</p></div>`}
 if(gsv==='s')return vSS();if(gsv==='ca')return vCA();
 const en=EN()?1:0,byP=gsv==='p'||!gsv,byT=gsv==='t'&&GS.ft&&GS.ft.length;
 const row=(attr,id,title,sub,k)=>`<div class="card tnr tnw"><button class="tnm" data-${attr}="${id}"><span class="grow"><b>${title}</b><br><span class="mute sm">${sub}</span><br><span class="sm">${attLine(k)}</span></span>${ic('right',18)}</button>${attOf(k).length?`<button class="ghost atb" data-att="${esc(k)}" data-attn="${esc(title)}" aria-label="${esc(L('atHist'))}">📊</button>`:''}</div>`;
 const rows=byT?GS.units.filter(u=>GS.ft.some(t=>t.u===u.id)).map(u=>`<h2 class="gh" style="margin:14px 4px 6px">${esc(u.nm[en])}</h2>`+GS.ft.filter(t=>t.u===u.id).map(t=>row('gsf',t.id,esc(t.nm[en]),L('qCount',{n:t.n}),'tn:gs:f:'+t.id)).join(''))
  :byP?exFirst(GS.papers).map(p=>row('gsp',p.id,esc(gsNm(p)),`${tnD(p.d)} · ${L('qCount',{n:p.n})} · ${gsMin(p.n)} ${L('tnMin')}`,'tn:gs:'+p.id))
  :(()=>{const wk=GS.q.reduce((m,q)=>q.wk&&q.wk>m?q.wk:m,''),nw=wk?GS.q.filter(q=>q.wk===wk).length:0,nc=GS.q.filter(q=>q.src==='ca').length;
   return [...(nw?[row('gsw',wk,L('gsWk'),`${L('qCount',{n:nw})} · ${L('gsPx')}`,'tn:gs:w:'+wk)]:[]),...(nc?[row('gsc','ca',L('gsCaAll'),L('qCount',{n:nc}),'tn:gs:ca')]:[]),
    ...GS.units.filter(u=>u.n).map(u=>row('gsu',u.id,esc(u.nm[en]),L('qCount',{n:u.n}),'tn:gs:u:'+u.id))]})();
 return `${top()}<div class="view"><button class="ghost" id="gsBack" style="min-height:40px;padding:0;margin-bottom:4px">${L('back')}</button>
 <h1 style="margin:2px 0 6px">🏛️ ${L('gsT')}</h1><p class="mute" style="margin-bottom:14px">${L('gsP')}</p>
 <div class="seg" role="group" style="margin-bottom:10px"><button data-gsv="p" aria-pressed="${byP}">${L('gsByP')}</button>${GS.ft&&GS.ft.length?`<button data-gsv="t" aria-pressed="${!!byT}">${L('gsByT')}</button>`:''}<button data-gsv="u" aria-pressed="${!byP&&!byT}">${L('gsByU')}</button></div>
 <p class="mute sm" style="margin:0 4px 12px">${byP?L('gsPH'):byT?L('gsTH'):L('gsUH')}</p>
 <div class="stack">${rows.join('')}</div>
 <p class="mute sm sec" style="padding:0 4px">${L('gsSrc')}</p></div>`}
const caDays=()=>[...new Set(GS.ca.map(q=>q.d))].sort().reverse();
const caWk=()=>{const ds=caDays().slice(0,7);return GS.ca.filter(q=>ds.includes(q.d))};
function vCA(){const en=EN()?1:0,C=GS.ca,ds=caDays();
 const row=(k,title,sub,att)=>`<div class="card tnr tnw"><button class="tnm" data-gsk="${esc(k)}"><span class="grow"><b>${title}</b><br><span class="mute sm">${sub}</span><br><span class="sm">${attLine(att)}</span></span>${ic('right',18)}</button>${attOf(att).length?`<button class="ghost atb" data-att="${esc(att)}" data-attn="${esc(title)}" aria-label="${esc(L('atHist'))}">📊</button>`:''}</div>`;
 const head=`${top()}<div class="view"><button class="ghost" id="gsBack" style="min-height:40px;padding:0;margin-bottom:4px">${L('back')}</button><h1 style="margin:2px 0 6px">📰 ${L('caT')}</h1><p class="mute" style="margin-bottom:12px">${L('caP')}</p>`;
 if(!C.length)return head+`<p class="mute">${L('caNone')}</p></div>`;
 const mons=[...new Set(ds.map(d=>d.slice(0,7)))],secs=[...new Set(C.map(q=>q.sec).filter(Boolean))].sort(),wn=Math.min(50,caWk().length);
 const mNm=m=>new Date(m+'-15').toLocaleDateString(en?'en-IN':'ta-IN',{month:'long',year:'numeric'});
 return head+`<div class="stack">${ds.slice(0,3).concat(ds.slice(3).filter(d=>attOf('tn:ca:d:'+d).length)).map(d=>row('d:'+d,L('caDay',{d:esc(tnD(d))}),L('qCount',{n:C.filter(q=>q.d===d).length}),'tn:ca:d:'+d)).join('')}
 ${row('w',L('caWk'),L('caWkD',{n:wn,m:gsMin(wn)}),'tn:ca:w:'+ds[0])}</div>
 <h2 class="gh" style="margin:16px 4px 6px">${L('caMo')}</h2><div class="stack">${mons.map(m=>row('m:'+m,esc(mNm(m)),L('qCount',{n:C.filter(q=>q.d.startsWith(m)).length}),'tn:ca:m:'+m)).join('')}</div>
 <h2 class="gh" style="margin:16px 4px 6px">${L('caTop')}</h2><div class="chips" style="flex-wrap:wrap">${secs.map(x=>`<button class="chip" data-gsk="t:${esc(x)}">${esc(x)} · ${C.filter(q=>q.sec===x).length}</button>`).join('')}</div>
 <p class="mute sm sec" style="padding:0 4px">${L('caH')}</p></div>`}
let ssStd=null,ssSub=null;
function vSS(){const en=EN()?1:0,B=GS.ss;if(!B.length)return `${top()}<div class="view"><button class="ghost" id="gsBack" style="min-height:40px;padding:0;margin-bottom:4px">${L('back')}</button><h1>📘 ${L('ssT')}</h1><p class="mute">${L('ssSoon')}</p></div>`;
 const b=B.find(x=>bkId(x)===ssStd)||B[0];ssStd=bkId(b);const subs=(b.subj||[]).filter(x=>b.lessons.some(l=>l.s===x.id&&l.n));if(!subs.some(x=>x.id===ssSub))ssSub=(subs[0]||{}).id;
 const row=l=>{const k='tn:gs:s:'+ssStd+':'+l.id;return `<div class="card tnr tnw"><button class="tnm" data-gss="${esc(ssStd)}:${esc(l.id)}"><span class="grow"><b>${l.no}. ${esc(l.nm[en])}</b><br><span class="mute sm">${L('qCount',{n:l.n})}</span><br><span class="sm">${attLine(k)}</span></span>${ic('right',18)}</button>${attOf(k).length?`<button class="ghost atb" data-att="${esc(k)}" data-attn="${esc(l.nm[en])}" aria-label="${esc(L('atHist'))}">📊</button>`:''}</div>`};
 return `${top()}<div class="view"><button class="ghost" id="gsBack" style="min-height:40px;padding:0;margin-bottom:4px">${L('back')}</button>
 <h1 style="margin:2px 0 6px">📘 ${L('ssT')}</h1><p class="mute" style="margin-bottom:12px">${L('ssP')}</p>
 ${B.length>1?`<div class="chips" style="margin-bottom:10px;flex-wrap:wrap"><button class="chip" id="ssTa" aria-pressed="false">📖 ${L('ssTa')}</button>${B.map(x=>`<button class="chip" data-ssd="${esc(bkId(x))}" aria-pressed="${bkId(x)===ssStd}">${esc(bkNm(bkId(x)))}</button>`).join('')}</div>`:`<div class="chips" style="margin-bottom:10px"><button class="chip" id="ssTa" aria-pressed="false">📖 ${L('ssTa')}</button></div><p class="label" style="margin-left:0">${esc(bkNm(ssStd))}</p>`}
 <div class="seg" role="group" style="margin-bottom:12px">${subs.map(x=>`<button data-ssb="${esc(x.id)}" aria-pressed="${x.id===ssSub}">${esc(x.nm[en])}</button>`).join('')}</div>
 <div class="stack">${b.lessons.filter(l=>l.s===ssSub&&l.n).map(row).join('')}</div>
 <p class="mute sm sec" style="padding:0 4px">${L('ssSrc')}</p></div>`}
async function gsStart(kind,id,o){await loadGS();if(!GS)return toast(L('noQ'));let p,mode,name;o=o||{};
 if(kind==='p'){p=GS.q.filter(q=>q.p===id).sort((a,b)=>a.n-b.n);mode='ex';name=gsNm(GS.byP[id])+' · GS'}
 else if(kind==='w'){p=shuffle(GS.q.filter(q=>q.wk===id));mode='pr';name=L('gsWk')}
 else if(kind==='c'){p=shuffle(GS.q.filter(q=>q.src==='ca'));mode='pr';name=L('gsCaAll')}
 else if(kind==='k'){const [t,v]=[id.slice(0,1),id.slice(2)];p=t==='w'?shuffle(caWk()).slice(0,50):shuffle(GS.ca.filter(q=>t==='d'?q.d===v:t==='m'?q.d.startsWith(v):q.sec===v));mode=t==='w'?'ex':'pr';name=L('caT')+' · '+(t==='w'?L('caWk'):t==='d'?tnD(v):v)}
 else if(kind==='f'){p=shuffle(GS.q.filter(q=>q.ft===id));mode='pr';name=GS.byF[id]?GS.byF[id].nm[EN()?1:0]:''}
 else if(kind==='s'){const [sd,l]=id.split(':');p=shuffle(GS.q.filter(q=>q.bk===sd&&q.l===l));mode='pr';const ln=GS.byL[id];name=ln?bkNm(sd)+' · '+ln.nm[EN()?1:0]:''}
 else{p=shuffle(GS.q.filter(q=>q.u===id));mode='pr';name=GS.byU[id]?GS.byU[id].nm[EN()?1:0]:''}
 if(!p.length)return toast(L('noQ'));
 const sz=kind==='p'||kind==='u'||kind==='f'||kind==='s'?szCut(p,o,kind,gsMin(p.length)):{p,k:'',nm:''};p=sz.p;if(sz.mode)mode=sz.mode;
 qz=mkQz(mode,p,F.sp);qz.items.forEach(x=>x.opts=x.q.o.map((t,j)=>({t,c:j===x.q.a})));
 if(mode==='ex')qz.end=Date.now()+(sz.min||gsMin(p.length))*60e3;
 qz.xname=name+sz.nm;qz.tn=(kind==='k'?'ca:'+(id==='w'?'w:'+caDays()[0]:id):kind==='p'?'gs:'+id:kind==='w'?'gs:w:'+id:kind==='c'?'gs:ca':kind==='f'?'gs:f:'+id:'gs:u:'+id)+sz.k;render();scrollTo(0,0)}
/* ---------- ஞாயிறு சவால் (Sunday Challenge): the same 50 TNPSC questions for everyone, Sunday 6 am–10 pm India time.
   Only the first try counts; ranking is opt-in and shows only "better than N%" – never names or a list. ---------- */
const MK=()=>st.mk||(st.mk={opt:null,r:{}});
const istNow=()=>new Date(Date.now()+5.5*3600e3);   // read with UTC getters = India time
const mkWk=(d=istNow())=>{const t=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate())),n=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-n);const y=t.getUTCFullYear();return y+'-W'+pad(Math.ceil(((t-Date.UTC(y,0,1))/864e5+1)/7))};
const mkOpen=(d=istNow())=>d.getUTCDay()===0&&d.getUTCHours()>=6&&d.getUTCHours()<22;
function mkWait(){const d=istNow(),t=new Date(d);t.setUTCHours(6,0,0,0);let a=(7-d.getUTCDay())%7;if(!a&&d.getUTCHours()>=6)a=7;t.setUTCDate(t.getUTCDate()+a);
 const m=Math.max(1,Math.round((t-d)/6e4)),dd=Math.floor(m/1440),h=Math.floor(m%1440/60);return dd?L('mkDH',{d:dd,h}):L('mkHM',{h,m:m%60})}
function mkPick(wk){let h=2166136261;for(const c of wk)h=Math.imul(h^c.charCodeAt(0),16777619);
 const rnd=()=>{h=h+0x6D2B79F5|0;let t=h;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
 const a=TN.q.filter(q=>TN.byP[q.p]&&TN.byP[q.p].key==='final').sort((x,y)=>x.id<y.id?-1:1);for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a.slice(0,50)}
const mkPrev=wk=>{const k=Object.keys(MK().r).filter(x=>x<wk).sort().pop();return k?MK().r[k]:null};
function mkRow(){let k=0;const d=istNow();if(!MK().r[mkWk(d)])d.setUTCDate(d.getUTCDate()-7);for(;k<60&&MK().r[mkWk(d)];k++)d.setUTCDate(d.getUTCDate()-7);return k}
const mkCan=()=>MK().opt&&cloudOn()&&meId();
function mkLines(wk){const r=MK().r[wk];if(!r)return [];const pv=mkPrev(wk),p=r.s/r.n,out=[];
 if(pv){const dl=Math.round((p-pv.s/pv.n)*r.n);out.push(dl>0?L('mkUp',{d:dl}):dl===0?L('mkSame'):L('mkTough'))}else out.push(L('mkFirst'));
 if(!MK().opt)out.push(L('mkSolo'));else if(!cloudOn()||!meId())out.push(L('mkCloud'));
 else if(r.beat!=null&&p>=.5)out.push(L('mkBeat',{b:r.beat}));else if(r.beat==null&&r.total!=null)out.push(L('mkFew'));
 if(p<.5&&!(pv&&p>pv.s/pv.n))out.push(L('mkLow'));
 if(r.total)out.push(L('mkPlayers',{t:r.total}));return out}
function mkSync(wk,force){const r=MK().r[wk];if(!r||!mkCan()||wk!==mkWk())return;
 if(r.pend){if(!mkOpen())return;r.pend=0;rpc('lb_mock_submit',{p_wk:wk,p_score:r.s,p_n:r.n,p_secs:r.secs||0}).then(j=>{Object.assign(r,{beat:j.beat,total:j.total,ft:Date.now()});save();render()}).catch(()=>{r.pend=1;save()});return}
 if(!force&&Date.now()-(r.ft||0)<6e5)return;r.ft=Date.now();rpc('lb_mock_stats',{p_wk:wk}).then(j=>{if(j&&j.mine!=null){r.beat=j.beat;r.total=j.total;save();render()}}).catch(()=>{})}
function mkCard(home){const wk=mkWk(),r=MK().r[wk],open=mkOpen(),k=mkRow();
 if(home&&!open&&!r)return '';if(r)mkSync(wk);
 const rank=`<button class="ghost mkr" id="mkOpt">${L('mkRank')}: ${MK().opt?L('mkOn'):L('mkOff')}</button>`;
 const head=`<div class="mkh"><span class="mkt">🏆 ${L('mkT')}</span>${k>=2?`<span class="mkk">${L('mkRow',{k})}</span>`:''}</div>`;
 if(r)return `<div class="card mk done">${head}<p class="mute sm" style="margin-top:6px">${L('mkMine')}</p><p class="mks">${r.s}<small>/${r.n}</small></p>${mkLines(wk).map(x=>`<p class="mkl">${esc(x)}</p>`).join('')}
  <div class="row" style="margin-top:10px;justify-content:space-between">${open?`<button id="mkGo" data-mkp="1" style="flex:1">${L('mkAgain')}</button>`:''}${rank}</div></div>`;
 if(open)return `<div class="card mk live">${head}<p class="mko">${L('mkOpenT')}</p><p class="sm" style="opacity:.9">${L('mkOpenD')}</p><button class="pri" id="mkGo" style="width:100%;margin-top:12px">${L('mkGo')}</button><div style="text-align:right">${rank}</div></div>`;
 const last=mkPrev(wk+'~');
 return `<div class="card mk wait">${head}<p style="margin-top:6px"><b>${L('mkNextT')}</b></p><p class="mkc">⏳ ${L('mkIn',{t:mkWait()})}</p>${last?`<p class="mute sm">${L('mkLast')}: <b>${last.s}/${last.n}</b></p>`:''}<div style="text-align:right">${rank}</div></div>`}
function mkOptSheet(then){sheet(`<div class="scrim" data-close="1"></div><div class="panel" role="dialog" aria-modal="true" aria-labelledby="mkoH"><div class="in"><div class="grab"></div><h3 id="mkoH">🏆 ${L('mkOptT')}</h3><p class="mute" style="margin:8px 0 16px">${L('mkOptP')}</p>
 <button class="pri" data-mko="1" data-then="${then?1:''}" style="width:100%">${L('mkOptY')}</button><button data-mko="0" data-then="${then?1:''}" style="width:100%;margin-top:8px">${L('mkOptN')}</button></div></div>`)}
async function mkStart(practice){await loadTN();if(!TN)return toast(L('noQ'));const wk=mkWk();
 if(!practice&&!MK().r[wk]&&!mkOpen())return render();
 if(!practice&&MK().opt==null)return mkOptSheet(true);
 const p=mkPick(wk);qz=mkQz(practice?'pr':'ex',p,F.sp);qz.items.forEach(x=>x.opts=x.q.o.map((t,j)=>({t,c:j===x.q.a})));
 if(!practice){qz.end=Date.now()+45*60e3;qz.mk=wk;qz.t0=Date.now()}qz.xname=L('mkT')+' · '+wk;location.hash='#test';render();scrollTo(0,0)}
const qMeta=q=>isGS(q.id)?(GS?gsMeta(q):''):q.xb&&TN?xbMeta(q):q.p&&TN?tnMeta(q):`${esc(stdName(q.s))}${termsOf(q.s).length>1?' · '+L('term')+' '+q.t:''}${q.s?' · '+L('iyal')+' '+q.i:''} · ${esc(q.l)}<span class="src ${(SRC[q.src]||SRC.lesson)[1]}">${L((SRC[q.src]||SRC.lesson)[0])}</span>`;
const ans=q=>q.o[q.a];
/* v2.38.14: after answering, check it yourself – opens the phone's own browser with the question and its four choices */
const gqUrl=it=>'https://www.google.com/search?q='+encodeURIComponent((it.q.q+' '+it.opts.map(o=>o.t).join(' / ')).replace(/\s+/g,' ').slice(0,400));
function vQ(){
 const it=qz.items[qz.i],ex=qz.mode==='ex',shown=!ex&&it.pick!=null,left=ex?Math.max(0,qz.end-Date.now()):0,ab=EN()?'ABCD':'அஆஇஈ',n=qz.items.length,last=qz.i===n-1;
 const ok=shown&&it.opts[it.pick].c;xNeed(it.q);
 /* v2.42 (user: "back goes only one question; let me jump from Q10 to Q6"): practice also gets the question map,
    and an answered question keeps back + map on its feedback panel, so any earlier question can be checked again */
 const mp=!qz.gm,prevB=`<button id="prev" aria-label="${L('prev')}">${ic('left',20)}</button>`,mapB=`<button id="mapGo" class="mapb" aria-label="${esc(L('mapBtn'))}">${ic('grid',18)} <b>${qz.items.filter(x=>x.pick!=null).length}</b>/${n}</button>`;
 return `<div class="view"><div class="qtop"><button id="quit" aria-label="${L('quit')}">${ic('x',20)}</button><button id="tsGo" class="tsb" aria-label="${esc(L('tsBtn'))}">அ<sup>${({xs:'−−',ss:'−',s:'',m:'+',l:'++'})[tsK()]}</sup></button><button id="bmGo" class="tsb bmk${BM()[it.q.id]?' on':''}" aria-label="${esc(L('bmBtn'))}" aria-pressed="${!!BM()[it.q.id]}">${ic('star',20)}</button><div class="bar"><i style="width:${(qz.i+(it.pick!=null?1:0))/n*100}%"></i></div>${ex?`<span class="chip" id="clock">${ic('timer',14).replace('class="ic"','class="ic" style="display:inline;vertical-align:-2px"')} ${pad(Math.floor(left/60000))}:${pad(Math.floor(left/1000)%60)}</span>`:`<span class="chip">${qz.i+1}/${n}</span>`}</div>
 <p class="label" style="margin-left:0">${qMeta(it.q)}${ex?' · '+(qz.i+1)+'/'+n:''}</p>
 ${qz.gm?gmQBar(it):''}
 ${qH(it.q,'qs')}${isGS(it.q.id)&&(it.q.qe||it.q.oe)?`<button class="ghost gsl" id="gsLang">🔤 ${L(gsEn()?'gsToTa':'gsToEn')}</button>`:''}
 ${it.opts.map((o,j)=>{const c=shown?(o.c?'ok':(it.pick===j?'bad':'')):(it.pick===j?'sel':'');return `<button class="opt ${c}" data-o="${j}" ${shown?'disabled':''}><span class="k">${ab[j]}</span><span>${esc(o.t)}</span>${c==='ok'?ic('check',20):c==='bad'?ic('x',20):'<span></span>'}</button>`}).join('')}
 ${ex||!shown?`<div class="qnav${mp?' x3':''}">${qz.i?prevB:'<span></span>'}${mp?mapB:''}${last?`<button class="pri" id="fin">${L('fin')}</button>`:`<button class="pri" id="nx" ${ex||it.pick!=null?'':'disabled style="opacity:.5"'}>${L('nx')}</button>`}</div>`:''}
 ${shown?`<div class="fb ${ok?'ok':'bad'}"><div class="in"><h3>${ic(ok?'check':'x',22)} ${ok?L('right').replace('✔ ',''):L('correctIs').replace('✘ ','')+esc(ans(it.q))}</h3><div class="fbb">${explH(it.q,it,'fbx')||'<p class="fbx"></p>'}</div>${ok?'':`<p class="sm fbag">${L('againIn')}</p>`}<div class="fbr"><a class="gq" href="${gqUrl(it)}" target="_blank" rel="noopener noreferrer">${L('gq')}</a><button class="ghost" data-rep="${it.q.id}">${L('rep')}</button></div>${mp?`<div class="fbn">${qz.i?prevB:''}${mapB}</div>`:''}<button class="pri" id="${last?'fin':'nx'}" style="width:100%;${ok?'background:var(--ok)':'background:var(--amb)'};box-shadow:none">${last?L('fin'):L('cont')}</button></div></div><div id="fbsp" style="height:${mp?220:170}px"></div>`:''}</div>`;
}
const isOk=x=>x.pick!=null&&x.opts[x.pick].c;
function finish(){stQuiz(qz,true);qz.done=true;qz.secs=Math.round((Date.now()-(qz.t0||Date.now()))/1e3);const ans2=qz.items.filter(x=>x.pick!=null),s=qz.items.filter(isOk).length;
 for(const x of ans2)if(!x.rd){if(isOk(x))delete st.wrong[x.q.id];else st.wrong[x.q.id]=(st.wrong[x.q.id]||0)+1;srsMark(x.q.id,isOk(x));mstMark(x.q,isOk(x))}
 if(qz.mode==='ex')for(const x of qz.items)if(x.pick==null){st.wrong[x.q.id]=(st.wrong[x.q.id]||0)+1;srsMark(x.q.id,false);mstMark(x.q,false)}
 const n=qz.mode==='ex'?qz.items.length:Math.max(1,ans2.length);
 st.hist.push({d:dk(),mode:qz.mk?'mk':qz.mode,s,n});{const k=attKey(qz);if(k&&n){const A=ATT(),a=A[k]||(A[k]=[]),pv=a[a.length-1];qz.att={k,no:a.length+1,pv};a.push({d:dk(),at:hm(),s,n,t:qz.secs||0});if(a.length>40)a.splice(0,a.length-40)}}if(qz.mk&&!MK().r[qz.mk]){const pv=mkPrev(qz.mk),best=Math.max(-1,...Object.values(MK().r).map(r=>r.s/r.n));MK().r[qz.mk]={s,n,secs:Math.round((Date.now()-qz.t0)/1e3),pend:1};qz.mkPB=pv&&s/n>best;setTimeout(()=>mkSync(qz&&qz.mk||mkWk()),0)}if(qz.tn&&n){const b=TB()[qz.tn];if(!b||s/n>b.s/b.n){if(b)qz.pb=true;TB()[qz.tn]={s,n,d:dk()}}}if(qz.xid){const r=day().xr||(day().xr={});r[qz.xid]={s,n,p:Math.round(s/n*100),at:hm()}}if(qz.task){st.tasks=st.tasks||{};st.tasks[qz.task]={s,n,d:dk()}}day().tests++;day().min+=Math.min(30,Math.ceil(ans2.length*0.75));save();qz.score=s;qz.n=n;if(qz.gm){gmDone();if(typeof mtDirty==='function')mtDirty();return render()}
 const p=Math.round(s/n*100),nm=nmc();
 say(p>=90?`${nm} அருமை! ${n}-க்கு ${s}. சூப்பர்!`:p>=70?`${nm} நல்ல முயற்சி. ${n}-க்கு ${s}. தவறியதை மறுபடி பாருங்க.`:`${nm} ${n}-க்கு ${s} தான். பாடத்தை ஒரு தடவை படிச்சிட்டு மறுபடி எழுதுங்க.`,
     p>=90?`${nm} excellent! ${s} out of ${n}.`:p>=70?`${nm} good effort. ${s} out of ${n}. Review the wrong ones.`:`${nm} only ${s} out of ${n}. Read the lesson once and try again.`);
 if(typeof mtDirty==='function')mtDirty();render()}
function vResult(){if(qz.gm&&qz.gx)return vGmRes();const s=qz.score,n=qz.n,p=Math.round(s/n*100),C=2*Math.PI*70,col=p>=70?'var(--ok)':'var(--acc)';
 const wrong=qz.items.filter(x=>x.pick!=null||qz.mode==='ex').filter(x=>!isOk(x));
 return `${top()}<div class="view stack"><button class="ghost bkb" id="rsBack">${ic('left',18)} ${L('toTests')}</button>
 <div class="card" style="text-align:center">${rsRing(s,n,p)}
 ${qz.xname?`<p class="mute">${esc(qz.xname)}</p>`:''}${qz.mk?`${qz.mkPB?`<p class="mkpb">${L('mkPB')}</p>`:''}${mkLines(qz.mk).map(x=>`<p class="mkl">${esc(x)}</p>`).join('')}`:''}${qz.pb?`<p style="font-weight:700;color:var(--ok);margin-top:4px">${L('tnPB')}</p>`:''}${qz.att?(()=>{const A=qz.att,pv=A.pv,dl=pv?Math.round((s/n-pv.s/pv.n)*n):0;return `<p class="atr"><button class="ghost" data-att="${esc(A.k)}" data-attn="${esc(qz.xname||'')}">🔁 ${L('atNo',{n:A.no})}${pv?` · ${pv.s}/${pv.n} → <b>${s}/${n}</b>`:''}</button><br><span>${pv?(dl>0?L('atUp',{d:dl}):dl===0?L('atSame'):L('atDown',{d:-dl})):L('atFirst')}</span></p>`})():''}<button class="pri" id="again" style="width:100%;margin-top:8px">${ic('redo',18)} ${L('again')}</button><div class="two" style="margin-top:8px"><button id="rsRev" style="white-space:nowrap">🔍 ${L('rsRev')}</button><button class="ghost" id="rsDone">${ic('check',18)} ${L('rsDone')}</button></div>${(()=>{const w=weakPick();return w.p.length>=3?`<button id="rsWeak" class="weakb">🎯 ${L('rsWeak',{n:w.p.length})}<small>${esc(w.names)}</small></button>`:''})()}${MOT().share?`<button id="share" style="width:100%;margin-top:8px">${ic('send',18)} ${L('shareBtn')}</button>`:''}</div>
 ${rsStats()}
 ${qz.again?`<button class="pri" id="more1" style="width:100%">${L('more1')}</button>`:''}
 <p class="mute sm" style="text-align:center">${L('tmr',{t:(()=>{const x=st.exams.filter(e=>e.on).sort((a,b)=>a.t<b.t?-1:1)[0];return x?esc(x.t+' · '+x.name):L('tmrQ')})()})}</p>
 <div class="card tch${p<70?' strict':''}"><div class="av">${EN()?'T':'ஆ'}</div><div><div class="who">${L('teacher')}</div><div class="bub"><p>${esc((st.settings.name?st.settings.name+', ':'')+L(p>=90?'r90':p>=70?'r70':'rLow'))}</p></div></div></div>
 ${rvList()}</div>`}
// score ring in three parts: right (green), wrong (orange-red), skipped (grey), with a legend
function rsCounts(){const ex=qz.mode==='ex',its=qz.items.filter(x=>ex||x.pick!=null),ok=its.filter(isOk).length,sk=its.filter(x=>x.pick==null).length;return {ok,bad:its.length-ok-sk,sk,n:its.length}}
function rsRing(s,n,p){const c=rsCounts(),C=2*Math.PI*70,T=Math.max(1,c.n),parts=[['ok','var(--ok)'],['bad','var(--acc)'],['sk','var(--mute)']].filter(([k])=>c[k]>0),gap=parts.length>1?4:0;let at=0;
 const arcs=parts.map(([k,col])=>{const len=C*c[k]/T,d=`<circle class="arc" cx="85" cy="85" r="70" fill="none" stroke="${col}" stroke-width="13" stroke-dasharray="${Math.max(0.1,len-gap).toFixed(1)} ${C.toFixed(1)}" stroke-dashoffset="${(-at).toFixed(1)}" transform="rotate(-90 85 85)"${k==='sk'?' opacity=".45"':''}/>`;at+=len;return d}).join('');
 return `<div class="score"><svg width="170" height="170" viewBox="0 0 170 170" role="img" aria-label="${esc(`${L('rsOk')} ${c.ok}, ${L('rsBad')} ${c.bad}, ${L('rsSkip')} ${c.sk}`)}"><circle cx="85" cy="85" r="70" fill="none" stroke="var(--line)" stroke-width="13"/>${arcs}<text x="85" y="88" text-anchor="middle" font-family="Catamaran" font-weight="800" font-size="40" fill="var(--ink)">${s}/${n}</text><text x="85" y="112" text-anchor="middle" font-family="Inter" font-size="13" fill="var(--mute)">${p}%</text></svg></div>
 <p class="rsleg"><span><i style="background:var(--ok)"></i>${L('rsOk')}</span><span><i style="background:var(--acc)"></i>${L('rsBad')}</span>${c.sk?`<span><i style="background:var(--mute);opacity:.45"></i>${L('rsSkip')}</span>`:''}</p>`}
// weak-topic practice: up to 10 new questions from the topics (TNPSC syllabus topic, or the school lesson) missed in this test
const wkKey=q=>q.st||(q.p?'':q.s+'|'+q.t+'|'+q.i);
function weakPick(){if(!qz||!qz.items)return {p:[],names:''};const ex=qz.mode==='ex',miss={},used=new Set(qz.items.map(x=>x.q.id));
 for(const x of qz.items)if((ex||x.pick!=null)&&!isOk(x)){const k=wkKey(x.q);if(k)miss[k]=(miss[k]||0)+1}
 const keys=Object.keys(miss).sort((a,b)=>miss[b]-miss[a]);if(!keys.length)return {p:[],names:''};
 const src=(Q||[]).concat(TN&&TN.q?TN.q:[]),by={};for(const q of src)if(!q.h&&!used.has(q.id)){const k=wkKey(q);if(miss[k])(by[k]=by[k]||[]).push(q)}
 for(const k in by){const w=shuffle(by[k].filter(q=>st.wrong[q.id])),r=shuffle(by[k].filter(q=>!st.wrong[q.id]));by[k]=w.concat(r)}
 const p=[];let go=true;while(p.length<10&&go){go=false;for(const k of keys){const q=by[k]&&by[k].shift();if(q){p.push(q);go=true;if(p.length>=10)break}}}
 const nm=k=>{const t=TN&&TN.gt&&TN.gt.find(x=>x.id===k);if(t)return t.nm[EN()?1:0];const [sd,t2,i]=k.split('|');return L('wkLes',{s:sd,i})};
 return {p,names:keys.filter(k=>by[k]!==undefined).slice(0,3).map(nm).join(' · ')}}
function startWeak(){const w=weakPick();if(w.p.length<3)return;const name=L('rsWeakT');qz=mkQz('pr',w.p,F.sp);qz.items.forEach(x=>{if(x.q.p)x.opts=x.q.o.map((t,j)=>({t,c:j===x.q.a}))});qz.xname='🎯 '+name;render();scrollTo(0,0)}
function rsStats(){const ex=qz.mode==='ex',its=qz.items.filter(x=>ex||x.pick!=null),ok=its.filter(isOk).length,sk=its.filter(x=>x.pick==null).length,bad=its.length-ok-sk,t=qz.secs||0;
 const b=(c,v,l)=>`<div class="rs ${c}"><b>${v}</b><span>${l}</span></div>`;
 return `<div class="rsg">${b('ok',ok,L('rsOk'))}${b('bad',bad,L('rsBad'))}${b('sk',sk,L('rsSkip'))}${b('tm',(t>=3600?Math.floor(t/3600)+':':'')+pad(Math.floor(t%3600/60))+':'+pad(t%60),L('rsTime'))}</div>`}
function rvList(){const ex=qz.mode==='ex',its=qz.items.map((x,k)=>({x,k})).filter(o=>ex||o.x.pick!=null),ab=EN()?'ABCD':'அஆஇஈ';
 const F2={all:()=>1,bad:o=>o.x.pick!=null&&!isOk(o.x),sk:o=>o.x.pick==null,bm:o=>BM()[o.x.q.id]};
 if(!qz.rvf)qz.rvf=its.some(o=>!isOk(o.x))?'bad':'all';
 const cnt=k=>its.filter(F2[k]).length,list=its.filter(F2[qz.rvf]);
 const ch=(k,l)=>(k==='sk'&&!ex)?'':`<button class="${qz.rvf===k?' on':''}" data-rvf="${k}" aria-pressed="${qz.rvf===k}">${l} · ${cnt(k)}</button>`;
 return `<div class="sec" id="rvw" style="scroll-margin-top:70px"><h2 class="gh">${L('rvwT')}</h2><div class="chips rvc">${ch('all',L('rvAll'))}${ch('bad','❌ '+L('rsBad'))}${ch('sk','⏭ '+L('rsSkip'))}${ch('bm','⭐ '+L('bmT').replace('⭐ ',''))}</div>
 <div class="stack" style="margin-top:10px">${list.map(({x,k})=>{const st2=x.pick==null?'sk':isOk(x)?'ok':'bad';return `<div class="card rv ${st2}"><div class="rvh"><span class="rvn">${k+1}</span><span class="mute sm grow">${qMeta(x.q)}</span><button class="ib bmk${BM()[x.q.id]?' on':''}" data-bm="${x.q.id}" aria-label="${esc(L('bmBtn'))}" aria-pressed="${!!BM()[x.q.id]}">${ic('star',18)}</button></div>
 ${qH(x.q,'rvq')}${x.opts.map((o,j)=>`<div class="rvo${o.c?' ok':x.pick===j?' bad':''}"><span class="k">${ab[j]}</span><span class="grow">${esc(o.t)}</span>${o.c?ic('check',18):x.pick===j?ic('x',18):''}</div>`).join('')}
 ${x.pick==null?`<p class="mute sm" style="margin-top:6px">⏭ ${L('noAns')}</p>`:''}${explH(x.q,x,'rve')}<button class="ghost" data-rep="${x.q.id}" style="min-height:32px;padding:0;font-size:13px">${L('rep')}</button></div>`}).join('')||`<div class="card"><p>${L('rvEmpty')}</p></div>`}</div></div>`}
function exitSheet(){const n=qz.items.length,a=qz.items.filter(x=>x.pick!=null).length;
 sheet(`<div class="scrim" data-close="1"></div><div class="panel" role="dialog" aria-modal="true" aria-labelledby="exH"><div class="in"><div class="grab"></div><h3 id="exH">${L('exT')}</h3>
 <div class="bar" style="margin:12px 0 6px"><i style="width:${a/n*100}%"></i></div><p class="mute sm">${L('exP',{a,n,l:n-a})}</p>
 <p class="exq">${esc(qz.mk?L('exMk'):L('exTeach'))}</p>
 <button class="pri" data-close="1" style="width:100%">${L('exGo')}</button>
 <button id="exSub" style="width:100%;margin-top:8px;flex-direction:column;gap:0">${L('exSub')}<small class="mute">${L('exSubD')}</small></button>
 ${qz.mk?'':`<button id="exLeave" class="ghost exl" style="width:100%;margin-top:4px;flex-direction:column;gap:0">${L('exLeave')}<small class="mute">${L('exLeaveD')}</small></button>`}</div></div>`)}
function mapSheet(){const n=qz.items.length,left=qz.items.filter(x=>x.pick==null).length;
 sheet(`<div class="scrim" data-close="1"></div><div class="panel" role="dialog" aria-modal="true" aria-labelledby="mpH"><div class="in"><div class="grab"></div><h3 id="mpH">${L('mapT')}</h3>
 <p class="mute sm" style="margin:6px 0 10px">${left?L('mapGo',{n:left}):L('mapAll')}</p>
 <div class="mpl"><span><i class="mq a"></i>${L('mapDone')}</span><span><i class="mq"></i>${L('mapLeft')}</span><span><i class="mq c"></i>${L('mapNow')}</span><span>⭐ ${L('bmT').replace('⭐ ','')}</span></div>
 <div class="mpg">${qz.items.map((x,k)=>`<button class="mq${x.pick!=null?' a':''}${k===qz.i?' c':''}" data-qj="${k}" aria-label="${k+1}">${k+1}${BM()[x.q.id]?'<i>★</i>':''}</button>`).join('')}</div>
 ${qz.mode==='ex'?`<button class="pri" id="exSub" style="width:100%;margin-top:14px">${L('exSub')}</button>`:qz.items.some(x=>x.pick!=null)?`<button class="pri" id="fin" style="width:100%;margin-top:14px">${L('fin')}</button>`:''}</div></div>`)}
setInterval(()=>{if(qz&&qz.mode==='ex'&&!qz.done&&(location.hash||'#today')==='#test'){const l=qz.end-Date.now();if(l<=0){finish();return}const c=$('clock');if(c)c.lastChild.textContent=' '+pad(Math.floor(l/60000))+':'+pad(Math.floor(l/1000)%60)}},1000);

/* ---------- Scheduled daily exams + motivation (report card, streak, badges, penalty, partner) ---------- */
const WD=()=>EN()?['Sun','Mon','Tue','Wed','Thu','Fri','Sat']:['ஞா','தி','செ','பு','வி','வெ','ச'];
const BYDAY=['SU','MO','TU','WE','TH','FR','SA'];
const kDate=k=>new Date(k+'T12:00');
const exOn=(x,k=dk())=>x.on&&x.days.includes(kDate(k).getDay())&&(!x.at||x.at<k||(x.at===k&&!(x.atM>toM(x.t))));   // created after today's time → starts tomorrow
const exRes=(x,k=dk())=>((st.days[k]||{}).xr||{})[x.id];
const GRACE=60;   // minutes after the exam time before it counts as missed
function exStat(x,k=dk()){if(!exOn(x,k))return null;if(exRes(x,k))return 'done';if(k<dk())return 'miss';return toM(hm())>=toM(x.t)+GRACE?'miss':'wait'}
const exDay=k=>st.exams.map(x=>[x,exStat(x,k)]).filter(a=>a[1]);
const missedEx=k=>exDay(k).filter(a=>a[1]==='miss').map(a=>a[0]);
const yday=()=>{const d=new Date();d.setDate(d.getDate()-1);return dk(d)};
const penalty=()=>MOT().pen&&missedEx(yday()).length>0;
const exN=x=>Math.min(200,penalty()?Math.ceil(x.n*1.5):x.n);
const exMinX=x=>Math.max(1,Math.ceil(exN(x)*x.sp/60));
const stdsTxt=a=>!a||!a.length?L('allStd'):a.map(stdShort).join(', ');
const xSrcTxt=x=>x.sel&&x.sel.length?gtNm(x.sel):stdsTxt(x.std);
const daysTxt=a=>a.length===7?L('daily'):a.length===5&&!a.includes(0)&&!a.includes(6)?L('weekdays'):a.map(i=>WD()[i]).join(' ');
function report(n=7){const out=[];for(let i=n-1;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);const k=dk(d),xs=exDay(k),sc=[];
  for(const[x,s]of xs){if(s==='done')sc.push(exRes(x,k).p);else if(s==='miss')sc.push(0)}
  out.push({k,wd:d.getDay(),n:xs.length,miss:xs.filter(a=>a[1]==='miss').length,done:xs.filter(a=>a[1]==='done').length,avg:sc.length?Math.round(sc.reduce((a,b)=>a+b,0)/sc.length):null})}return out}
function grade(rep){const v=rep.filter(r=>r.avg!=null);if(!v.length)return null;const a=Math.round(v.reduce((s,r)=>s+r.avg,0)/v.length);
 return{a,g:a>=90?'A+':a>=75?'A':a>=60?'B':a>=40?'C':a>=20?'D':'F',stars:Math.max(1,Math.min(5,Math.ceil(a/20)))}}
function exStreak(){let s=0;for(let i=0;i<400;i++){const d=new Date();d.setDate(d.getDate()-i);const xs=exDay(dk(d));if(!xs.length)continue;
 if(xs.some(a=>a[1]==='miss'))break;if(xs.every(a=>a[1]==='done'))s++;else if(i)break}return s}
const BADGES=[[3,'🥉'],[7,'🥈'],[21,'🥇'],[50,'🏆'],[100,'👑']];
/* Scolding / encouragement for a missed exam, in the tone the user picked. */
function scold(names){const nm=nmc(),x=names.join(', '),T=MOT().tone,pen=MOT().pen;
 const L3={kind:[`${nm} ${x} exam எழுத முடியல போல. பரவாயில்ல – இப்போ 10 கேள்வி மட்டும் எழுதிப் பாருங்க. நான் உங்க கூட இருக்கேன்.`,`${nm} looks like you couldn't take the ${x} exam. That's okay – try just 10 questions now. I'm with you.`],
  strict:[`${nm} ${x} exam-ஐ தவறவிட்டீங்க. இப்படித்தான் மதிப்பெண் கை நழுவுது. சாக்கு வேண்டாம் – இப்போவே எழுதுங்க.`,`${nm} you missed the ${x} exam. This is exactly how marks slip away. No excuses – take it now.`],
  harsh:[`${nm} மறுபடியும் ${x} exam-ஐ விட்டுட்டீங்க! உங்க போட்டியாளர்கள் இப்போ படிச்சுக்கிட்டு இருக்காங்க – நீங்க? இன்னைக்கு மதிப்பீடு: F. இப்போவே எழுந்து எழுதுங்க!`,`${nm} you skipped the ${x} exam again! Your competitors are studying right now – and you? Today's rating: F. Get up and take it NOW!`]}[T]||[];
 return [L3[0]+(pen?' '+W.penLine[0]:''),L3[1]+(pen?' '+W.penLine[1]:'')]}
async function startExam(xid){const x=st.exams.find(e=>e.id===xid);if(!x)return;let all;
 if(x.sel&&x.sel.length){await gtLoad(x.sel);all=gtQs(x.sel)}   // chosen in the test builder
 else{await ensureStds(x.std);if(!Q||!Q.length)return toast(L('loadingQ'));all=(Q||[]).filter(q=>inStd(q,x.std)&&kindOk(q))}   // older sessions: Tamil books by standard
 const p=shuffle(all).slice(0,exN(x));if(!p.length)return toast(L('noQ'));
 if(p.some(q=>isGS(q.id)))gsApply();
 qz=mkQz('ex',p,x.sp);qz.items.forEach(it=>{if(it.q.p||isGS(it.q.id))it.opts=it.q.o.map((t,j)=>({t,c:j===it.q.a}))});qz.xid=x.id;qz.xname=x.name;unsheet();if(location.hash!=='#test')location.hash='#test';else render();scrollTo(0,0)}
function exRow(x){const s=exStat(x),r=exRes(x);
 const tag=s==='done'?`<span class="xs ok">✓ ${r.s}/${r.n}</span>`:s==='miss'?`<span class="xs bad">✗ ${L('missedTag')}</span>`:s==='wait'?`<span class="xs">${L('todayTag')}</span>`:`<span class="xs mute">${x.on?L('notToday'):L('offTag')}</span>`;
 return `<div class="xrow"><button class="tbtn" data-xed="${x.id}">${esc(x.t)}</button><div class="grow" style="min-width:0"><b>${esc(x.name)}</b> ${tag}<p class="mute sm">${exN(x)} Q · ${exMinX(x)} min · ${esc(xSrcTxt(x))} · ${esc(daysTxt(x.days))}${penalty()&&x.on?` · <span style="color:var(--acc)">${L('penTag')}</span>`:''}</p></div>
 ${s==='done'?'':`<button class="ib ok" data-xgo="${x.id}" aria-label="${esc(L('startBtn'))}">${ic('play',18)}</button>`}</div>`}
function exList(){return `<div class="sec"><p class="label">${L('xT')}</p><div class="card stack">${st.exams.length?st.exams.slice().sort((a,b)=>a.t<b.t?-1:1).map(exRow).join(''):`<p class="mute">${L('xNone')}</p>`}
 <button id="xAdd" style="width:100%">${ic('plus',18)} ${L('exAdd')}</button></div></div>`}
let xe=null;
function exSheet(id){const x=id?st.exams.find(e=>e.id===id):null;
 xe=x?JSON.parse(JSON.stringify(x)):{id:'e'+Date.now().toString(36),name:L('exDefName'),t:'07:00',days:[0,1,2,3,4,5,6],std:[],n:20,sp:45,rem:10,on:true,at:dk(),atM:toM(hm())};xe._new=!x;drawEx()}
function xCollect(){if(!xe||!$('xNm'))return;xe.name=$('xNm').value.trim()||xe.name;xe.t=$('et').value||xe.t;xe.n=Math.max(5,Math.min(200,+$('xN').value||20))}
function drawEx(){const x=xe,c=(a,v,cur,l)=>`<button data-${a}="${v}" aria-pressed="${cur}">${esc(l)}</button>`;
 sheet(`<div class="scrim" data-close="1"></div><div class="panel" role="dialog" aria-modal="true" aria-labelledby="xT"><div class="in" style="max-height:86vh;overflow:auto"><div class="grab"></div>
 <h2 id="xT" style="margin-bottom:12px">${L(x._new?'exAdd':'exEdit')}</h2>
 <label class="label" for="xNm">${L('exName')}</label><input id="xNm" value="${esc(x.name)}" maxlength="40">
 <p class="label" style="margin-top:14px">${L('exTime')}</p>
 <div class="stepper"><button data-step="-15">−15</button><input type="time" id="et" value="${esc(x.t)}" aria-label="time"><button data-step="15">+15</button></div>
 <p class="label" style="margin-top:14px">${L('exDays')}</p><div class="chips wrap">${c('xdq','all',x.days.length===7,L('daily'))}${c('xdq','wk',x.days.join()==='1,2,3,4,5',L('weekdays'))}${WD().map((w,i)=>c('xd',i,x.days.includes(i),w)).join('')}</div>
 <p class="label" style="margin-top:14px">${L('xWhat')}</p><div class="row" style="gap:8px;align-items:center"><p class="grow" style="margin:0"><b>🎯 ${esc(xSrcTxt(x))}</b>${x.sel&&x.sel.length&&TN?`<br><span class="mute sm">${L('xQs',{n:gtQs(x.sel).length})}</span>`:''}</p><button class="ghost" id="xPick">${L('xChange')}</button></div>
 <p class="label" style="margin-top:14px">${L('exCount')}</p><div class="row"><input id="xN" type="number" min="5" max="200" step="5" value="${x.n}" style="max-width:110px"><div class="chips">${[10,20,30,50,100].map(n=>c('xn',n,x.n===n,n)).join('')}</div></div>
 <p class="label" style="margin-top:14px">${L('speed')}</p><div class="chips wrap">${SPD.map(k=>c('xsp',k,x.sp===k,k+'s')).join('')}</div>
 <p class="label" style="margin-top:14px">${L('exRem')}</p><div class="chips wrap">${[0,5,10,30,60].map(m=>c('xr',m,x.rem===m,m?m+' min':L('off'))).join('')}</div>
 <p class="mute sm" style="margin-top:12px">${L('exSum',{n:x.n,m:Math.max(1,Math.ceil(x.n*x.sp/60))})}</p>
 <div class="two" style="margin-top:16px">${x._new?`<button class="ghost" data-close="1">${L('cancel')}</button>`:`<button class="ghost danger" id="xDel">${ic('x',18)} ${L('del')}</button>`}<button class="pri" id="xSave">${ic('check',18)} ${L('save')}</button></div>
 ${x._new?'':`<button id="xTog" class="ghost" style="width:100%;margin-top:8px">${x.on?L('pause'):L('resume')}</button>`}</div></div>`)}
function xSave(){xCollect();const x=Object.assign({},xe);delete x._new;if(!x.days.length)return toast(L('needDay'));
 const i=st.exams.findIndex(e=>e.id===x.id);if(i<0)st.exams.push(x);else st.exams[i]=x;
 const t=day();t.al=t.al.filter(k=>!k.startsWith('x')||!k.includes(x.id));save();xe=null;gtX=false;if(tnv==='b')tnv=null;unsheet();render();toast(L('exSaved'));askNotif()}
/* Report card on the Today screen */
function rcCard(){if(!st.exams.length)return `<a class="card" href="#test" style="display:flex;gap:12px;align-items:center;text-decoration:none;color:inherit"><span class="mi" style="width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:var(--accSoft);color:var(--acc);flex:none">${ic('timer',20)}</span><p class="grow" style="flex:1"><b>${L('xSetT')}</b><br><span class="mute sm">${L('xSetP')}</span></p>${ic('right',18)}</a>`;
 const M=MOT(),rep=report(7),g=grade(rep),today=exDay(dk()),sk=exStreak();
 return `<div class="card rc"><div class="row" style="justify-content:space-between;align-items:flex-start"><div><p class="label" style="margin:0 0 4px">${L('rcT')}</p><p class="mute sm">${L('rcSub')}</p></div>
  ${M.rate&&g?`<div class="grade ${g.g==='F'||g.g==='D'?'bad':g.g.startsWith('A')?'ok':''}"><b>${g.g}</b><span>${'★'.repeat(g.stars)}${'☆'.repeat(5-g.stars)}</span></div>`:''}</div>
  ${M.rate?`<div class="week">${rep.map(r=>`<div class="d ${r.miss?'bad':r.n&&r.done===r.n?'ok':''}"><small>${WD()[r.wd]}</small><b>${!r.n?'–':r.miss?'✗':r.done===r.n?r.avg+'%':'…'}</b></div>`).join('')}</div>`:''}
  ${today.map(([x,s])=>`<div class="row" style="margin-top:10px;gap:10px"><span class="tbox" style="min-width:58px">${esc(x.t)}</span><span class="grow" style="flex:1"><b>${esc(x.name)}</b><br><span class="mute sm">${s==='done'?'✓ '+exRes(x).s+'/'+exRes(x).n:s==='miss'?'✗ '+L('missedTag'):exN(x)+' Q · '+exMinX(x)+' min'}</span></span>${s==='done'?'':`<button class="${s==='miss'?'pri':''}" data-xgo="${x.id}" style="min-height:40px">${ic('play',16)} ${L('startBtn')}</button>`}</div>`).join('')}
  ${M.badge?`<p style="margin-top:12px">${ic('flame',16)} <b>${sk}</b> ${L('exStreak')} ${BADGES.filter(b=>sk>=b[0]).map(b=>`<span title="${b[0]}">${b[1]}</span>`).join('')}${BADGES.find(b=>sk<b[0])?` <span class="mute sm">· ${L('nextBadge',{n:BADGES.find(b=>sk<b[0])[0]-sk})}</span>`:''}</p>`:''}
  ${M.share?`<button id="share" class="ghost" style="width:100%;margin-top:8px">${ic('send',18)} ${L('shareBtn')}</button>`:''}</div>`}
/* Tell a study partner (WhatsApp) – honest daily report */
function shareText(){const nm=st.settings.name||'',rep=report(7),g=grade(rep),td=exDay(dk());
 const lines=td.map(([x,s])=>`${s==='done'?'✅':s==='miss'?'❌':'⏳'} ${x.t} ${x.name}${s==='done'?` – ${exRes(x).s}/${exRes(x).n}`:s==='miss'?(EN()?' – missed':' – எழுதல'):''}`);
 return (EN()?`📚 ${nm}'s study report (${dk()})`:`📚 ${nm} – இன்றைய படிப்பு அறிக்கை (${dk()})`)+'\n'+lines.join('\n')+(g?`\n${EN()?'Weekly grade':'வார மதிப்பீடு'}: ${g.g} ${'★'.repeat(g.stars)}`:'')+`\n🔥 ${exStreak()} · ${location.origin+location.pathname}`}
function share(){const n=(MOT().buddy||'').replace(/\D/g,'');window.open(`https://wa.me/${n}?text=${encodeURIComponent(shareText())}`,'_blank','noopener')}

/* ---------- Users send their own question banks / books → GitHub issue (label bank-upload).
   A scheduled Claude job reads the attached PDF/photos, adds new (non-duplicate) questions to
   questions/community.json and reports status on the issue; the app shows that status here. ---------- */
let upStd=0;
function upCard(){const mine=Object.values(st.ups||{}).sort((a,b)=>(b.at||b.n||0)-(a.at||a.n||0));
 return `<div class="sec"><p class="label">${L('upT')}</p><div class="card stack">
 <p class="mute">${L('upP')}</p>
 <button id="upOpen" class="pri" style="width:100%">${ic('up',18)} ${L('upBtn')}</button>
 ${mine.length?`<p class="label" style="margin:4px 0 0">${L('upMine')}</p><div class="stack" style="gap:8px">${mine.slice(0,8).map(u=>`<div class="uprow" style="align-items:flex-start"><span class="xs ${u.s==='added'||u.s==='fixed'?'ok':u.s==='rej'?'bad':''}" style="flex:none;white-space:nowrap">${L('ups_'+u.s)}</span><span class="grow" style="min-width:0"><span style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${u.k==='rep'?'⚠ ':'📎 '}${esc(u.t)}</span>${u.r?`<span class="mute sm" style="display:block;margin-top:2px">${esc(u.r)}</span>`:''}</span></div>`).join('')}</div>`:''}
 ${C().uid?`<p class="mute sm"><button class="ghost" id="upRefresh" style="min-height:32px;padding:0 8px;font-size:13px">${L('refresh')}</button></p>`:''}</div></div>`}
function upSheet(){sheet(`<div class="scrim" data-close="1"></div><div class="panel" role="dialog" aria-modal="true" aria-labelledby="upT"><div class="in" style="max-height:86vh;overflow:auto"><div class="grab"></div>
 <h2 id="upT" style="margin-bottom:8px">${L('upBtn')}</h2>
 ${cloudOn()&&C().uid?`<p class="label">${L('std')}</p><div class="chips wrap">${[6,7,8,9,10,11,12,0].map(s=>`<button data-ups="${s}" aria-pressed="${upStd===s}">${s?s:L('other')}</button>`).join('')}</div>
 <label class="label" for="upS" style="display:block;margin-top:12px">${L('upSub')}</label><input id="upS" placeholder="${esc(L('upSubPh'))}" maxlength="60">
 <label class="label" for="upN" style="display:block;margin-top:12px">${L('upNote')}</label><input id="upN" placeholder="${esc(L('upNotePh'))}" maxlength="200">
 <label class="label" for="upF" style="display:block;margin-top:12px">${L('upFiles')}</label><input id="upF" type="file" multiple accept="application/pdf,image/jpeg,image/png,image/webp">
 <ol class="mute sm" style="margin:14px 0 0;padding-left:20px;line-height:1.6">${W.upSteps[EN()?1:0].map(x=>`<li>${x}</li>`).join('')}</ol>
 <div class="card" style="margin-top:12px;background:var(--accSoft);border-color:transparent"><p class="sm"><b>${L('upPrivT')}</b> ${L('upPriv')}</p></div>
 <p id="upMsg" class="sm" role="status" style="margin-top:10px"></p>
 <button class="pri" id="upGo" style="width:100%;margin-top:8px">${ic('up',18)} ${L('upGo')}</button>`
 :`<p class="mute" style="margin:8px 0 14px">${L('upNeedIn')}</p><button class="pri" id="upSignIn" style="width:100%">☁️ ${L('cloudTurnOn')}</button>`}</div></div>`)}
const UP_TYPES={'application/pdf':'pdf','image/jpeg':'jpg','image/png':'png','image/webp':'webp'},UP_MAX=15*1024*1024;
const rnd=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(b=>b.toString(16).padStart(2,'0')).join('');
let upBusy=false;
async function upGo(){if(upBusy)return;const sub=$('upS').value.trim(),note=$('upN').value.trim(),fs=[...($('upF').files||[])];
 if(!sub)return toast(L('upNeedSub'));if(!fs.length)return toast(L('upNeedF'));if(fs.length>10||fs.some(f=>!UP_TYPES[f.type]||f.size>UP_MAX||!f.size))return toast(L('upBad'));
 if(!C().uid)return upSheet();upBusy=true;const btn=$('upGo'),msg=$('upMsg');btn.disabled=true;const paths=[];
 try{await sbFresh();const uid=C().uid;if(!uid)throw new Error(L('cloudExp'));
  for(let i=0;i<fs.length;i++){const f=fs[i];msg.textContent=L('upSending',{i:i+1,n:fs.length});
   const base=(f.name.replace(/\.[^.]*$/,'').normalize('NFKD').replace(/[^A-Za-z0-9_-]+/g,'-').replace(/^-+|-+$/g,'').slice(0,40))||'file';
   const path=`${uid}/${Date.now()}-${rnd(6)}-${base}.${UP_TYPES[f.type]}`;
   const r=await fetch(`${CLOUD.url}/storage/v1/object/lb-uploads/${path}`,{method:'POST',headers:{apikey:CLOUD.key,Authorization:'Bearer '+C().at,'Content-Type':f.type,'x-upsert':'false'},body:f});
   if(!r.ok){let m='HTTP '+r.status;try{const j=await r.json();m=j.message||j.error||m}catch(e){}throw new Error(m)}
   paths.push(path)}
  const row=await sbFetch('/rest/v1/lb_uploads',{method:'POST',headers:{Prefer:'return=representation'},body:JSON.stringify({std:upStd,subject:sub,note,files:paths,app_v:APPV})});
  const u=Array.isArray(row)?row[0]:row;if(u&&u.id){st.ups=st.ups||{};st.ups['u'+u.id]={k:'up',id:u.id,t:(upStd?upStd+' · ':'')+sub,s:'wait',r:'',at:Date.now()};save()}
  unsheet();toast(L('upThx'));render()}
 catch(e){msg.textContent=L('upFail')+' '+e.message;btn.disabled=false}
 upBusy=false}
/* Status of my uploads and question reports, read from Supabase (row-level security: each user sees only their own rows). */
const upMap={new:'wait',processing:'proc',added:'added','needs-help':'help',rejected:'rej'},repMap={open:'wait',fixed:'fixed',rejected:'rej','needs-check':'help'};
async function fetchUps(force){if(!cloudOn()||!C().uid||!navigator.onLine)return;if(!force&&st.upsAt&&Date.now()-st.upsAt<3*3600e3)return;
 try{const [ups,reps]=await Promise.all([sbFetch('/rest/v1/lb_uploads?select=id,std,subject,status,added,reply,created_at&order=id.desc&limit=30'),sbFetch('/rest/v1/lb_reports?select=id,qid,kind,status,reply,created_at&order=id.desc&limit=30')]);
  const old=st.ups||{},now={};for(const k in old)if(/^\d+$/.test(k))now[k]=old[k];   // keep old GitHub-era entries as they were
  const put=(key,o)=>{const p=old[key];now[key]=o;if(p&&(p.s!==o.s||(p.r||'')!==(o.r||'')))notify(L('upNotT',{t:o.t,s:L('ups_'+o.s)}),o.r||'',key)};
  for(const u of ups||[])put('u'+u.id,{k:'up',id:u.id,t:(u.std?u.std+' · ':'')+u.subject+(u.added?` (+${u.added})`:''),s:upMap[u.status]||'wait',r:u.reply||'',at:Date.parse(u.created_at)||0});
  for(const x of reps||[])put('r'+x.id,{k:'rep',id:x.id,t:`${x.qid} · ${W[x.kind]?L(x.kind):x.kind}`,s:repMap[x.status]||'wait',r:x.reply||'',at:Date.parse(x.created_at)||0});
  st.ups=now;st.upsAt=Date.now();save();if((location.hash||'')==='#test'&&!qz)render()}catch(e){}}

/* ---------- App updates: installed apps are told when a new version is deployed ---------- */
let upW=null,reloading=false;
function showUpd(w){upW=w;if($('updBar'))return;fetch('version.json',{cache:'no-store'}).then(r=>r.json()).catch(()=>({})).then(v=>{
 const notes=v.notes?(EN()?v.notes.en:v.notes.ta):'',b=document.createElement('div');b.id='updBar';b.className='upd';b.setAttribute('role','status');
 b.innerHTML=`<div><b>${L('updT')}${v.v?' · v'+esc(v.v):''}</b>${notes?`<small>${esc(notes)}</small>`:''}</div><button class="pri" id="updNow">${L('updBtn')}</button>`;document.body.append(b);
 notify(L('updT'),notes||L('updBody'),'update')})}
// before an update reloads the page: keep an unfinished test/round and a running study timer, and bring them back after
const SNAP='padippu.snap';
function snapSave(){try{const o={at:Date.now(),h:location.hash||''};
 if(qz&&!qz.done&&!hf&&qz.items&&qz.items.length){o.qz=qz;if(qz.mode==='ex'&&qz.end)o.left=Math.max(0,qz.end-Date.now())}
 if(tm)o.tm=tm;if(o.qz||o.tm)localStorage.setItem(SNAP,JSON.stringify(o));save()}catch(e){logIt('warn','upd','snapshot: '+(e&&e.message))}}
function snapLoad(){let o=null;try{o=JSON.parse(localStorage.getItem(SNAP)||'null');localStorage.removeItem(SNAP)}catch(e){}
 if(!o||!(Date.now()-o.at<30*60e3))return false;
 if(o.qz&&Array.isArray(o.qz.items)){qz=o.qz;if(o.left!=null)qz.end=Date.now()+o.left;if(/^#(test|play)$/.test(o.h)&&location.hash!==o.h)location.replace(o.h)}
 if(o.tm&&o.tm.end)tm=o.tm;return !!(o.qz||o.tm)}

/* ---------- Unfinished test saved on every tap (v2.25.0): a refresh, a back press or a closed tab never loses a test.
   Kept in st.live on the phone; signed-in users also send it to the cloud backup every 10 answers. On return the app
   asks "Continue?" (24 h). The exam clock pauses while the app is closed: only the time left is saved. */
const LIVEH=24*3600e3;let liveOwn=false,livePush=0;
function liveTick(){try{
 if(qz&&!qz.done&&!hf&&qz.items&&qz.items.length){liveOwn=true;
  const a=qz.items.filter(x=>x.pick!=null).length;
  st.live={at:Date.now(),h:location.hash||'#test',left:qz.mode==='ex'&&qz.end?Math.max(0,qz.end-Date.now()):null,qz};saveLocal();
  if(C().uid&&a&&a%10===0&&a!==livePush){livePush=a;syncNow()}}
 else if(liveOwn&&st.live){liveOwn=false;livePush=0;delete st.live;st.liveEnd=Date.now();saveLocal()}}catch(e){logIt('warn','live','save: '+(e&&e.message))}}
addEventListener('pagehide',liveTick);document.addEventListener('visibilitychange',()=>{if(document.hidden)liveTick()});
function liveOffer(){const v=st.live;if(!v||!v.qz||!Array.isArray(v.qz.items))return false;
 if(!(Date.now()-v.at<LIVEH)){delete st.live;st.liveEnd=Date.now();saveLocal();return false}
 const z=v.qz,a=z.items.filter(x=>x.pick!=null).length,m=v.left!=null?Math.ceil(v.left/60e3):null;
 sheet(`<div class="scrim"></div><div class="panel" role="dialog" aria-modal="true" aria-labelledby="lvH"><div class="in"><div class="grab"></div>
 <h3 id="lvH">📝 ${L('lvT')}</h3><p style="margin:6px 0 2px"><b>${esc(z.xname||(z.mode==='ex'?L('exN',{n:z.items.length,m:m||0}):L('practice')))}</b></p>
 <p class="mute">${L('lvP',{a,n:z.items.length})}${m!=null?L('lvLeft',{m}):''}</p>
 <button class="pri" id="lvGo" style="width:100%;margin-top:12px">${L('lvGo')}</button><button class="ghost" id="lvDrop" style="width:100%;margin-top:8px">${L('lvDrop')}</button></div></div>`);return true}
function liveClick(id){
 if(id==='lvGo'){const v=st.live;unsheet();if(!v)return true;qz=v.qz;if(v.left!=null)qz.end=Date.now()+v.left;liveOwn=true;
  if(qz.items.some(x=>x.q&&isGS(x.q.id)))loadGS().then(()=>{gsApply();render()});
  const h=/^#(test|play)$/.test(v.h)?v.h:'#test';if(location.hash!==h)location.hash=h;else render();scrollTo(0,0);return true}
 if(id==='lvDrop'){unsheet();delete st.live;st.liveEnd=Date.now();saveLocal();render();return true}
 return false}
function applyUpd(){snapSave();reloading=true;if(upW)upW.postMessage('skip');else location.reload();setTimeout(()=>location.reload(),2500)}
function whatsNew(){if(st.seenV===APPV)return;const first=!st.seenV;st.seenV=APPV;save();if(first)return;
 fetch('version.json',{cache:'no-store'}).then(r=>r.json()).then(v=>{if(v.notes)setTimeout(()=>toast('✨ '+(EN()?v.notes.en:v.notes.ta)),1200)}).catch(()=>{})}

/* ---------- Cloud backup (Supabase): email code login + automatic two-way sync, so progress survives a lost/changed phone.
   Offline-first: the phone copy is always used; changes are pushed when online. Merging never drops data. ---------- */
const CLOUD=Object.assign({url:'https://gsszlmvuxmdpunyidgpk.supabase.co',key:'sb_publishable_64vuQTrtyEbzrjPMH5PYnw_NFJtLM8Y'},window.PADIPPU_CLOUD||{});   // Supabase project cambridge-academy, tables lb_progress*   // filled at deploy time (project URL + publishable key; safe in the browser – row-level security protects data)
const cloudOn=()=>!!(CLOUD.url&&CLOUD.key);
const C=()=>st.cloud||(st.cloud={});
async function sbFetch(path,opt={},auth=true,again){const h=Object.assign({apikey:CLOUD.key,'Content-Type':'application/json'},opt.headers||{});
 if(auth){const had=!!C().rt;await sbFresh();if(C().at)h.Authorization='Bearer '+C().at;else if(had)throw Object.assign(new Error(L('cloudExp')),{status:401})}
 const r=await fetch(CLOUD.url+path,Object.assign({},opt,{headers:h}));
 if(auth&&r.status===401&&!again&&C().rt){await sbFresh(true);if(C().at)return sbFetch(path,opt,auth,true);throw Object.assign(new Error(L('cloudExp')),{status:401})}const t=await r.text();let j=null;try{j=t?JSON.parse(t):null}catch(e){}
 if(!r.ok){if(r.status>=500||r.status===404)logIt('warn','api',`${path.split('?')[0]} → ${r.status} ${(j&&(j.message||j.msg||j.error))||''}`.slice(0,300));throw Object.assign(new Error((j&&(j.msg||j.message||j.error_description||j.error))||('HTTP '+r.status)),{status:r.status})}return j}
let sbFr=null;
function sbExpire(){const c=C();cloudStep={email:c.email||cloudStep.email||'',sent:false,busy:false,exp:true};for(const k of ['at','rt','exp','uid','err'])delete c[k];saveLocal()}
function sbFresh(force){const c=C();if(!c.rt||!force&&c.exp&&Date.now()<c.exp-60e3)return Promise.resolve();if(sbFr)return sbFr;
 sbFr=fetch(CLOUD.url+'/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:{apikey:CLOUD.key,'Content-Type':'application/json'},body:JSON.stringify({refresh_token:c.rt})})
  .then(async r=>{const j=await r.json().catch(()=>null);if(r.ok&&j&&j.access_token)sbSession(j);else if(r.status===400||r.status===401)sbExpire()})   // refresh token no longer valid → ask to sign in again (local data stays)
  .catch(()=>{}).finally(()=>{sbFr=null});return sbFr}
function sbSession(j){const c=C();c.at=j.access_token;c.rt=j.refresh_token;c.exp=Date.now()+(j.expires_in||3600)*1000;if(j.user){c.uid=j.user.id;c.email=j.user.email}saveLocal()}
const sbSendCode=email=>sbFetch('/auth/v1/otp',{method:'POST',body:JSON.stringify({email,create_user:true})},false);
async function sbVerify(email,token){const j=await sbFetch('/auth/v1/verify',{method:'POST',body:JSON.stringify({type:'email',email,token})},false);sbSession(j);await syncNow(true);if(st.pendJoin){MT().pend=st.pendJoin;delete st.pendJoin;saveLocal();location.hash='#teach'}mtLoad(true)}
/* Merge two copies of the data without losing anything: union of days/history/exams, max of counters. */
function mergeData(a,b){const o=JSON.parse(JSON.stringify(a)),uniq=(x,y,k)=>{const m=new Map();[...(x||[]),...(y||[])].forEach(v=>m.set(k(v),v));return [...m.values()]};
 for(const k in b.days||{}){const x=o.days[k],y=b.days[k];if(!x){o.days[k]=y;continue}
  x.min=Math.max(x.min||0,y.min||0);x.water=Math.max(x.water||0,y.water||0);x.tests=Math.max(x.tests||0,y.tests||0);x.snooze=Math.max(x.snooze||0,y.snooze||0);
  x.done=[...new Set([...(x.done||[]),...(y.done||[])])];x.al=[...new Set([...(x.al||[]),...(y.al||[])])];x.xr=Object.assign({},y.xr||{},x.xr||{});if(y.mi){x.mi=x.mi||{};for(const j in y.mi){const p=x.mi[j]||[0,0],q=y.mi[j];x.mi[j]=[Math.max(p[0],q[0]),Math.max(p[1],q[1])]}}}
 o.hist=uniq(o.hist,b.hist,h=>JSON.stringify(h)).sort((p,q)=>p.d<q.d?-1:p.d>q.d?1:0);
 for(const k in b.wrong||{})o.wrong[k]=Math.max(o.wrong[k]||0,b.wrong[k]);
 o.exams=uniq(b.exams,o.exams,x=>x.id);
 o.srs=Object.assign({},b.srs||{},o.srs||{});o.mst=o.mst||{};for(const k in b.mst||{}){const x=o.mst[k]||[0,0],y=b.mst[k];o.mst[k]=[Math.max(x[0],y[0]),Math.max(x[1],y[1])]}o.reps=Object.assign({},b.reps||{},o.reps||{});o.ups=Object.assign({},b.ups||{},o.ups||{});o.tasks=Object.assign({},b.tasks||{},o.tasks||{});
 const newer=(o.mtime||0)>=(b.mtime||0)?o:b;   // settings/schedule/pledge: the most recently edited copy wins
 for(const k of ['settings','sched','pledge','commitAt','filt','first','obAt','wkSeen'])if(newer[k]!=null)o[k]=JSON.parse(JSON.stringify(newer[k]));
 {const end=Math.max(o.liveEnd||0,b.liveEnd||0),lv=[o.live,b.live].filter(x=>x&&x.at>end).sort((x,y)=>y.at-x.at)[0];if(lv)o.live=lv;else delete o.live;if(end)o.liveEnd=end}
 o.mtime=Math.max(o.mtime||0,b.mtime||0);return o}
const portable=()=>{const d=JSON.parse(JSON.stringify(st));delete d.cloud;return d};
let syncing=false,syncT=0;
async function syncNow(force){if(!cloudOn()||!C().uid||syncing||!navigator.onLine)return;syncing=true;
 try{const c=C(),rows=await sbFetch(`/rest/v1/lb_progress?user_id=eq.${c.uid}&select=data,updated_at`);
  const srv=rows&&rows[0];
  if(srv&&srv.data&&(force||srv.updated_at!==c.last)){const keep=st.cloud;st=Object.assign({},DEF,mergeData(portable(),srv.data));st.cloud=keep;st.settings=Object.assign({},DEF.settings,st.settings);rebind()}
  const body={user_id:c.uid,data:portable(),app_v:APPV};
  const up=await sbFetch('/rest/v1/lb_progress?on_conflict=user_id',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=representation'},body:JSON.stringify(body)});
  c.last=up&&up[0]&&up[0].updated_at;c.ok=Date.now();c.err='';c.dirty=false;saveLocal();if((location.hash||'')==='#settings'&&!$('sheet').classList.contains('on'))render()}
 catch(e){const c=C();if(c.uid)c.err=String(e.message||e).slice(0,120);if(c.uid&&(e.status===401||e.status===403))c.exp=0;saveLocal();if(!c.uid&&(location.hash||'')==='#settings'&&!$('sheet').classList.contains('on'))render()}
 finally{syncing=false}}
const syncSoon=()=>{if(!cloudOn()||!C().uid)return;C().dirty=true;clearTimeout(syncT);syncT=setTimeout(syncNow,8000)};
function sbLogout(){const keep=C();st.cloud={};saveLocal();render();toast(L('cloudOut'));if(keep.at)fetch(CLOUD.url+'/auth/v1/logout',{method:'POST',headers:{apikey:CLOUD.key,Authorization:'Bearer '+keep.at}}).catch(()=>{})}
let cloudStep={email:'',sent:false,busy:false};
function cloudCard(){if(!cloudOn())return '';const c=C();
 if(c.uid)return `<div class="card"><div class="row" style="justify-content:space-between"><h2 class="h3">☁️ ${L('cloudT')}</h2><span class="xs ok">${L('cloudOnTag')}</span></div>
  <p class="mute sm" style="margin-top:6px">${esc(c.email||'')} · ${c.ok?L('cloudLast',{t:new Date(c.ok).toLocaleString(EN()?'en-IN':'ta-IN',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}):L('cloudNever')}</p>
  ${c.err?`<p class="sm" style="color:var(--acc);margin-top:6px">${esc(c.err)}</p>`:''}
  <div class="two" style="margin-top:10px"><button id="cSync">${ic('redo',18)} ${L('cloudSync')}</button><button class="ghost" id="cOut">${L('cloudLogout')}</button></div></div>`;
 return `<div class="card" style="border-color:var(--brand)"><h2 class="h3">☁️ ${L('cloudT')}</h2><p class="mute sm" style="margin:6px 0 10px">${L('cloudP')}</p>${cloudStep.exp&&!cloudStep.sent?`<p class="sm" style="color:var(--acc);margin:-4px 0 10px">${L('cloudExp')}</p>`:''}
  ${cloudStep.sent?`<p class="sm" style="margin-bottom:8px">${L('cloudSent',{e:esc(cloudStep.email)})}</p><input id="cCode" aria-label="Code" inputmode="numeric" autocomplete="one-time-code" maxlength="8" placeholder="123456"><div class="two" style="margin-top:10px"><button class="ghost" id="cBack">${L('back')}</button><button class="pri" id="cVerify" ${cloudStep.busy?'disabled':''}>${L('cloudVerify')}</button></div>`
  :`<input id="cEmail" aria-label="Email" type="email" inputmode="email" autocomplete="email" placeholder="name@gmail.com" value="${esc(cloudStep.email)}"><button class="pri" id="cSend" style="width:100%;margin-top:10px" ${cloudStep.busy?'disabled':''}>${L('cloudSend')}</button>`}</div>`}
function cloudNudge(){if(!cloudOn()||C().uid||st.cloudNo===dk())return '';
 return `<div class="card" style="border-color:var(--brand)"><p><b>☁️ ${L('cloudNudgeT')}</b></p><p class="mute sm" style="margin:4px 0 10px">${L('cloudNudgeP')}</p><div class="two"><button class="ghost" id="cLater">${L('later')}</button><button class="pri" id="cGo">${L('cloudTurnOn')}</button></div></div>`}
async function cloudClick(id){
 if(id==='cSend'){const e=$('cEmail').value.trim().toLowerCase();if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e))return toast(L('cloudBadEmail'));cloudStep={email:e,sent:false,busy:true};render();
  try{await sbSendCode(e);cloudStep.sent=true}catch(err){toast(L('cloudFail')+' '+err.message)}cloudStep.busy=false;return render()}
 if(id==='cBack'){cloudStep.sent=false;return render()}
 if(id==='cVerify'){const t=$('cCode').value.replace(/\D/g,'');if(t.length<6)return toast(L('cloudBadCode'));cloudStep.busy=true;render();
  try{await sbVerify(cloudStep.email,t);cloudStep={email:'',sent:false,busy:false};toast(L('cloudDone'))}catch(err){cloudStep.busy=false;toast(L('cloudFail')+' '+err.message)}return render()}
 if(id==='cSync'){toast(L('cloudSync')+'…');await syncNow(true);return toast(C().err?L('cloudFail')+' '+C().err:L('cloudOk'))}
 if(id==='cOut')return sbLogout();
 if(id==='cGo'){location.hash='#settings';return}
 if(id==='cLater'){st.cloudNo=dk();save();return render()}}

/* After a cloud merge replaced `st`, point the shared objects at the new data. */
function rebind(){if(!st.filt)st.filt={};Object.assign(F,st.filt);st.filt=F;st.exams=st.exams||[];st.settings.mot=Object.assign({tone:'kind',rate:true,badge:true,pen:true,share:false,buddy:''},st.settings.mot||{});if(!st.sched||!st.sched.length)st.sched=mkSched(st.settings.tpl||'home');saveLocal();render()}
/* ---------- Spaced revision: a wrong answer comes back after 1, 3, 7 and 21 days until it is answered right each time ---------- */
const STEPS=[1,3,7,21];
const addDays=(k,n)=>{const d=new Date(k+'T12:00');d.setDate(d.getDate()+n);return dk(d)};
if(!st.srs){st.srs={};for(const k in st.wrong)st.srs[k]={n:0,due:dk()}}   // first run: everything already wrong is due today
function srsMark(id,ok){const r=st.srs[id];if(!ok){st.srs[id]={n:0,due:addDays(dk(),STEPS[0])};return}if(!r||r.due>dk())return;r.n++;if(r.n>=STEPS.length)delete st.srs[id];else r.due=addDays(dk(),STEPS[r.n])}
const dueIds=()=>Object.keys(st.srs||{}).filter(k=>st.srs[k].due<=dk());
const srsNext=()=>{const d=Object.values(st.srs||{}).map(r=>r.due).sort()[0];return d||''};
/* ---------- Mastery per standard / iyal (right ÷ seen) ---------- */
st.mst=st.mst||{};
function mstMark(q,ok){if(q.p)return;const k=q.s+'|'+q.t+'|'+q.i,m=st.mst[k]||(st.mst[k]=[0,0]);m[1]++;if(ok)m[0]++;const dm=day().mi||(day().mi={}),w=dm[k]||(dm[k]=[0,0]);w[1]++;if(ok)w[0]++}
const pct=m=>m&&m[1]?Math.round(m[0]/m[1]*100):null;
const barCol=p=>p==null?'var(--line)':p<50?'var(--acc)':p<75?'var(--brand)':'var(--ok)';
function mastery(){const keys=Object.keys(st.mst);if(!keys.length)return '';const s1=one();let rows=[];
 if(s1!=null&&META[s1]){for(const t of termsOf(s1))for(const i of iyalsOf(s1,t)){const m=st.mst[s1+'|'+t+'|'+i];rows.push({k:`data-mi="${s1}|${t}|${i}"`,l:(termsOf(s1).length>1?t+'.':'')+i+' · '+iyalName(s1,t,i),m})}}
 else{const by={};for(const k of keys){const s=+k.split('|')[0],m=st.mst[k];by[s]=by[s]||[0,0];by[s][0]+=m[0];by[s][1]+=m[1]}rows=haveStds().map(s=>({k:`data-mstd="${s}"`,l:stdName(s),m:by[s]}))}
 const tried=rows.filter(r=>r.m&&r.m[1]>=5),weak=tried.length?tried.reduce((a,b)=>pct(a.m)<=pct(b.m)?a:b):null;
 return `<div class="sec"><p class="label">${L('mstT')}${s1!=null?' · '+esc(stdName(s1)):''}</p><div class="card stack" style="gap:10px">
 ${rows.map(r=>{const p=pct(r.m);return `<button class="mrow" ${r.k}><span class="ml">${esc(r.l)}${weak===r?` <span class="xs bad">${L('weak')}</span>`:''}</span><span class="mb"><i style="width:${p||0}%;background:${barCol(p)}"></i></span><b class="sm">${p==null?'–':p+'%'}</b></button>`}).join('')}
 <p class="mute sm">${L('mstHint')}</p></div></div>`}
/* ---------- Share the app with friends ---------- */
function shareApp(){const url=location.origin+location.pathname,text=L('shareAppText',{n:allQ()||'14000+',u:url});
 if(navigator.share)navigator.share({title:L('app'),text}).catch(()=>{});else window.open('https://wa.me/?text='+encodeURIComponent(text),'_blank','noopener')}
/* ---------- Report a wrong question → GitHub issue (admin fixes, scheduled task deploys) ---------- */
const QBY=id=>{const b=isGS(id)?(GS&&GS.q):/^tn-/.test(id)?(TN&&TN.q):Q;return (b||[]).find(q=>q.id===id)};
function repText(q,kind,note){const L0=k=>W[k][0];return [`**${L0(kind)}** (${W[kind][1]})`,'',`- id: \`${q.id}\``,q.s!=null?`- ${stdName(q.s)} · ${q.t}/${q.i} · ${q.l} · ${q.src}`:`- ${q.p||''}`,`- கேள்வி: ${q.q}`,`- விருப்பங்கள்: ${q.o.map((o,j)=>(j===q.a?'✅ ':'')+o).join(' | ')}`,`- App: v${APPV}`,'',`குறிப்பு / Note: ${note||'-'}`].join('\n')}
const RW={repA:['rwBook','rwTwo'],repQ:['rwWords','rwSpell','rwOld','rwBookNo'],repO:['rwTwo','rwMiss','rwSpell','rwSame']},AB4='அஆஇஈ';
function repWhy(kind,q){const ch=(v,l)=>`<button type="button" data-rw="${v}" aria-pressed="false">${esc(l)}</button>`;
 return `<p class="label" style="margin-top:14px">${L('repWhy')}</p>${kind==='repA'?`<p class="mute sm" style="margin:2px 0 6px">${L('repAns')}</p><div class="chips" style="flex-wrap:wrap">${q.o.map((o,j)=>j===q.a?'':ch('a'+j,AB4[j]+'. '+String(o).slice(0,40))).join('')}</div>`:''}
 <div class="chips" style="flex-wrap:wrap;margin-top:6px">${RW[kind].map(k=>ch(k,L(k))).join('')}</div>`}
function repTags(q){return [...document.querySelectorAll('#rWhy [data-rw][aria-pressed=true]')].map(b=>{const v=b.dataset.rw;return v[0]==='a'&&/^a\d$/.test(v)?'['+W.repAns[0].replace(':','')+' '+AB4[+v[1]]+']':'['+W[v][0]+']'}).join(' ')}
function repSheet(id){const q=QBY(id);if(!q)return;st.reps=st.reps||{};
 sheet(`<div class="scrim" data-close="1"></div><div class="panel" role="dialog" aria-modal="true" aria-labelledby="rpT"><div class="in"><div class="grab"></div><h2 id="rpT" style="margin-bottom:8px">${L('repT')}</h2>
 <p class="mute sm" style="margin-bottom:12px">${esc(q.q)}</p>
 <div class="stack" role="radiogroup">${['repA','repQ','repO'].map((k,i)=>`<label class="opt" style="grid-template-columns:28px minmax(0,1fr);min-height:52px;margin:0"><input type="radio" name="rk" value="${k}" ${i?'':'checked'}><span>${L(k)}</span></label>`).join('')}</div>
 <div id="rWhy">${repWhy('repA',q)}</div>
 <label class="label" for="rN" style="display:block;margin-top:14px">${L('repNote')}</label><input id="rN" placeholder="${esc(L('repNotePh'))}" maxlength="300">
 <label class="label" for="rNk" style="display:block;margin-top:12px">${L('repNick')}</label><input id="rNk" placeholder="${esc(L('repNickPh'))}" maxlength="40" value="${esc(st.repNick||'')}">
 <button class="pri" id="rSend" data-rid="${q.id}" style="width:100%;margin-top:14px">${L('repSend')}</button>
 <p class="mute sm" style="margin-top:10px">${L('repHow')}</p>
 <p class="mute sm" style="margin-top:10px">${L('repCopy')} <button class="ghost" id="rCopy" data-rid="${q.id}" style="min-height:36px;padding:4px 10px;font-size:14px;color:var(--brand)">${L('copy')}</button></p></div></div>`);
 const pn=document.querySelector('#sheet .panel');if(pn){pn.addEventListener('change',e=>{if(e.target.name==='rk')$('rWhy').innerHTML=repWhy(e.target.value,q)});
  pn.addEventListener('click',e=>{const b=e.target.closest('[data-rw]');if(!b)return;const on=b.getAttribute('aria-pressed')!=='true';
   if(on&&/^a\d$/.test(b.dataset.rw))pn.querySelectorAll('#rWhy [data-rw^="a"]').forEach(x=>{if(/^a\d$/.test(x.dataset.rw))x.setAttribute('aria-pressed','false')});b.setAttribute('aria-pressed',String(on))})}}
async function sendRep(id,copyOnly){const q=QBY(id);if(!q)return;const kind=(document.querySelector('input[name=rk]:checked')||{}).value||'repA',note=[repTags(q),$('rN').value.trim()].filter(Boolean).join(' ').slice(0,300),nick=(($('rNk')||{}).value||'').trim().slice(0,40),body=repText(q,kind,note)+(nick?`\nபெயர் / Name: ${nick}`:'');
 if(copyOnly){navigator.clipboard?.writeText(body).then(()=>toast(L('copied'))).catch(()=>toast(body.slice(0,80)));return}
 if(!cloudOn()||!navigator.onLine)return toast(L('repCopy'));const b=$('rSend');if(b)b.disabled=true;
 try{const signed=!!C().uid;const row=await sbFetch('/rest/v1/lb_reports',{method:'POST',headers:{Prefer:signed?'return=representation':'return=minimal'},body:JSON.stringify(Object.assign({qid:q.id,kind,note,app_v:APPV},nick?{nick}:{}))},signed);
  const r=Array.isArray(row)?row[0]:null;if(r&&r.id){st.ups=st.ups||{};st.ups['r'+r.id]={k:'rep',id:r.id,t:`${q.id} · ${L(kind)}`,s:'wait',r:'',at:Date.now()}}
  st.reps[q.id]=dk();if(nick)st.repNick=nick;else delete st.repNick;save();unsheet();toast(L('repThx'))}
 catch(e){if(b)b.disabled=false;toast(L('cloudFail')+' '+e.message)}}

/* ---------- Schedule (tap a time to change it) ---------- */
function vPlan(){const t=day(),now=hm(),S2=sortedSched(),nx=S2.find(s=>s.t>=now&&!t.done.includes(s.id));
 return `${top()}<div class="view"><h1 style="margin:6px 0 4px">${L('planT')}</h1><p class="mute">${L('doneN',{a:S2.filter(s=>t.done.includes(s.id)).length,b:S2.length})} · ${L('tapHint')}</p>
 <ul class="tl sec">${S2.map(s=>{const d=t.done.includes(s.id);return `<li class="${d?'done':''} ${s.t<now?'past':''} ${nx&&nx.id===s.id?'now':''}"><button class="tbtn" data-ed="${s.id}" aria-label="${esc(L('editT')+' '+s.t)}">${esc(s.t)}</button><span class="dot"></span><div class="it" style="grid-template-columns:minmax(0,1fr) auto"><span class="lb" data-ed="${s.id}" role="button" tabindex="0">${esc(lbl(s))}</span><button class="ib ${d?'':'ok'}" data-dn="${s.id}" aria-label="${d?'undo':'done'}">${ic(d?'undo':'check',18)}</button></div></li>`}).join('')}</ul>
 <div class="card sec"><p class="label" style="margin:0 0 10px">${L('shiftT')}</p><div class="row">${[-60,-30,30,60].map(m=>`<button class="grow" data-shift="${m}" style="flex:1">${m>0?'+':'−'}${Math.abs(m)>=60?Math.abs(m)/60+' '+L('hr'):Math.abs(m)+' min'}</button>`).join('')}</div>
  <button id="tplOpen" style="width:100%;margin-top:10px">${ic('cal',18)} ${L('tplBtn')}</button></div>
 <p class="label sec">${L('addT')}</p><div class="card"><div class="row"><input type="time" id="nt" aria-label="${esc(L('addT'))}" value="${fromM(Math.ceil((toM(now)+30)/15)*15)}" style="max-width:130px"><input id="nl" class="grow" placeholder="${esc(L('addPh'))}" aria-label="${esc(L('addPh'))}" style="flex:1 1 160px"></div><button class="pri" id="add" style="width:100%;margin-top:10px">${ic('plus',18)} ${L('add')}</button></div></div>`}
function editSheet(id){const s=st.sched.find(x=>x.id===id);if(!s)return;
 sheet(`<div class="scrim" data-close="1"></div><div class="panel" role="dialog" aria-modal="true" aria-labelledby="edT"><div class="in"><div class="grab"></div><h2 id="edT" style="margin-bottom:16px">${L('editT')}</h2>
 <div class="stepper"><button data-step="-15" aria-label="−15 min">−15</button><input type="time" id="et" value="${esc(s.t)}" aria-label="time"><button data-step="15" aria-label="+15 min">+15</button></div>
 <div class="row" style="margin-top:10px">${[-60,-5,5,60].map(m=>`<button class="grow" data-step="${m}" style="flex:1;min-height:44px;font-size:14px">${m>0?'+':'−'}${Math.abs(m)===60?'1 '+L('hr'):Math.abs(m)+' min'}</button>`).join('')}</div>
 <label class="label" for="el" style="display:block;margin-top:18px">${L('taskL')}</label><input id="el" value="${esc(lbl(s))}">
 <div class="two" style="margin-top:18px"><button class="ghost danger" id="eDel">${ic('x',18)} ${L('del')}</button><button class="pri" id="eOk">${ic('check',18)} ${L('save')}</button></div></div></div>`);
 $('eOk').onclick=()=>{const v=$('et').value,l=$('el').value.trim();if(v)s.t=v;if(l&&l!==lbl(s))s.l=l;day().al=day().al.filter(k=>!k.startsWith('s'+s.id));save();unsheet();render();toast(L('saved'))};
 $('eDel').onclick=()=>{st.sched=st.sched.filter(x=>x.id!==id);save();unsheet();render();toast(L('delAsk'))};
}
function tplSheet(fromOb){
 const T=[['home','home2','tplHome','tplHomeD'],['work','brief','tplWork','tplWorkD'],['full','grad','tplFull','tplFullD']];
 return `<div class="tpls">${T.map(([k,i,a,b])=>`<button class="tpl" data-tpl="${k}" aria-pressed="${st.settings.tpl===k}"><span class="mi">${ic(i)}</span><span><b>${L(a)}</b><small>${L(b)} · ${TPL[k].ta.length} · ${TPL[k].ta[0][0]}–${TPL[k].ta[TPL[k].ta.length-1][0]}</small></span></button>`).join('')}</div>`}

/* ---------- Settings + reminders ---------- */
function smSeg(){return `<div class="seg3" role="group" aria-label="${esc(L('smT'))}">${[['voice','smVoice','smVoiceD'],['beep','smBeep','smBeepD'],['mute','smMute','smMuteD']].map(([k,a,b])=>`<button data-sm="${k}" aria-pressed="${SM()===k}"><span>${L(a)}</span><small style="font-size:11px;font-weight:500">${L(b)}</small></button>`).join('')}</div>`}
function notifBtn(){const p=('Notification' in window)?Notification.permission:'denied';return p==='granted'?`<p class="sm" style="margin-top:10px">${L('allowedN')}</p>`:p==='denied'?`<p class="mute sm" style="margin-top:10px">${L('deniedN')}</p>`:`<button id="nPerm" style="width:100%;margin-top:10px">${L('allowN')}</button>`}
function vSet(){const s=st.settings;
 return `${top()}<div class="view"><h1 style="margin:6px 0 16px">${L('nav')[4]}</h1>
 <div class="stack">${cloudCard()}${mtSetCard()}${upCard()}${installCard(false)}
 <button class="card" id="shareApp" style="width:100%;text-align:left;display:flex;gap:12px;align-items:center"><span class="mi" style="width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:var(--okSoft);color:var(--ok);flex:none">${ic('send',20)}</span><span style="flex:1"><b>${L('shareAppT')}</b><br><span class="mute sm">${L('shareAppP')}</span></span>${ic('right',18)}</button>
 <div class="card" id="tsCard"><h2 class="h3" style="margin-bottom:4px">${L('tsT')}</h2><p class="mute sm" style="margin-bottom:10px">${L('tsP')}</p><div class="seg3 seg5" role="group" aria-label="${esc(L('tsT'))}">${TSO.map(k=>`<button data-ts="${k}" aria-pressed="${tsK()===k}"><span style="font:800 ${Math.round(17*TS[k])}px var(--fd)">அ</span><small>${L('ts'+k.toUpperCase())}</small></button>`).join('')}</div><p class="qs tsd" style="margin:12px 0 0">${L('tsDemo')}</p></div>
 <div class="card"><h2 class="h3" style="margin-bottom:10px">${L('smT')}</h2>${smSeg()}<button id="tv" style="width:100%;margin-top:10px">${ic('vol',18)} ${L('testVoice')}</button>${notifBtn()}<p class="label" style="margin:14px 0 4px">🎧 ${L('hfRateS')}</p><div class="chips wrap">${RATES.map(r=>`<button data-hfrs="${r}" aria-pressed="${r===hfR()}">${rLbl(r)}</button>`).join('')}</div></div>
 <div class="card rem"><div class="row" style="gap:12px"><span style="width:44px;height:44px;border-radius:14px;background:rgb(255 255 255/.16);display:grid;place-items:center">${ic('bell')}</span><div style="flex:1"><h2 class="h3">${L('remT')}</h2><p class="mute sm">${L('remSub')}</p></div></div>
  <p style="margin:14px 0;font-size:15px;opacity:.92">${L('remP',{w:waterSlots().length,s:st.sched.length})}</p>
  <button class="pri" id="ics">${ic('dl',18)} ${L('ics')}</button>
  <details style="margin-top:8px"><summary>${L('gcal')} ${ic('right',16)}</summary><div class="links">${gLinks()}</div></details>
  <p class="mute sm" style="margin-top:10px">${L('honest')}</p></div></div>
 <p class="label sec">${L('motT')}</p><div class="card"><p class="mute sm" style="margin-bottom:10px">${L('motP')}</p>
  <div class="seg3" role="group" aria-label="${esc(L('motT'))}">${[['kind','toneKind','toneKindD'],['strict','toneStrict','toneStrictD'],['harsh','toneHarsh','toneHarshD']].map(([k,a,b])=>`<button data-tone="${k}" aria-pressed="${MOT().tone===k}"><span>${L(a)}</span><small style="font-size:11px;font-weight:500">${L(b)}</small></button>`).join('')}</div>
  <div class="stack" style="margin-top:12px;gap:4px">${[['rate','motRate'],['badge','motBadge'],['pen','motPen'],['share','motShare']].map(([k,l])=>`<label class="tog"><input type="checkbox" data-mot="${k}" ${MOT()[k]?'checked':''}><span>${L(l)}</span></label>`).join('')}</div>
  ${MOT().share?`<label class="label" for="sB" style="display:block;margin-top:10px">${L('buddyL')}</label><input id="sB" inputmode="tel" value="${esc(MOT().buddy)}" placeholder="${esc(L('buddyPh'))}">`:''}</div>
 <p class="label sec">${L('me')}</p><div class="list">
  <div class="li"><label for="sN">${L('name')}</label><input id="sN" value="${esc(s.name)}" style="max-width:200px;text-align:right" placeholder="${esc(L('obNamePh'))}"></div>
  <div class="li"><label for="sG">${L('goal')}</label><input id="sG" type="number" min="10" step="5" value="${esc(s.goal)}"></div>
  <div class="li"><label for="sE">${L('examL')}</label><input id="sE" value="${esc(s.exam)}" style="max-width:220px;text-align:right"></div>
  <div class="li"><label for="sD">${L('examD')}</label><input id="sD" type="date" value="${esc(s.examDate)}"></div>
 <p class="label sec">${L('waterT')}</p><div class="card" id="wCard"><label class="tog"><input type="checkbox" id="wOn" ${s.wOn!==false?'checked':''}><span>${L('wOnL')}</span></label>
  ${s.wOn!==false?`<p class="label" style="margin:12px 0 4px">${L('wNL')}</p><div class="chips wrap">${[4,6,8,10,12].map(n=>`<button data-wn="${n}" aria-pressed="${WN()===n}">${n}</button>`).join('')}</div>
  <div class="list" style="margin-top:8px"><div class="li"><label for="wN">${L('wNL')}</label><input id="wN" type="number" min="1" max="20" value="${WN()}"></div>
  <div class="li"><label for="wS">${L('from')}</label><input id="wS" type="time" value="${s.wS}"></div>
  <div class="li"><label for="wE">${L('to')}</label><input id="wE" type="time" value="${s.wE}"></div></div>
  <p class="mute sm" id="wGapT" style="margin:8px 0 0">${L('wGap',{n:waterSlots().length,g:gapTxt(waterSlots())})}</p>`:`<p class="mute sm" style="margin:8px 0 0">${L('wOffP')}</p>`}
  <p class="sm" style="margin:10px 0 0;opacity:.85">${L('wDoc')}</p></div>
 <button id="sv" class="pri" style="width:100%;margin-top:18px">${ic('check',18)} ${L('save')}</button>
 <p class="label sec">${L('bkT')}</p><div class="card"><p class="mute sm" style="margin-bottom:10px">${L('bkP')}</p>
  <div class="two"><button id="bkOut">${ic('dl',18)} ${L('bkOut')}</button><button id="bkIn">${ic('up',18)} ${L('bkIn')}</button></div>
  <input type="file" id="bkFile" accept="application/json,.json" hidden>${st.bkAt?`<p class="mute sm" style="margin-top:8px">${L('bkLast',{d:esc(st.bkAt)})}</p>`:''}</div>
 <p class="label sec">${L('advT')}</p>${skipCard()}
 <p class="label sec">${L('hlT')}</p><div class="card"><p class="mute sm" style="margin-bottom:10px">${L('hlP')}</p><button id="hlGo" class="pri" style="width:100%">🛟 ${L('hlBtn')}</button>
  <div class="row" style="justify-content:space-between;margin-top:12px;flex-wrap:nowrap;gap:10px"><span class="sm grow">${L('hlLog')}<br><span class="mute" style="font-size:12px">${L('hlLogD')}</span></span><button id="hlTog" class="${st.settings.noLog?'':'pri'}" aria-pressed="${!st.settings.noLog}" style="flex:none;min-width:72px">${st.settings.noLog?L('mkOff'):L('mkOn')}</button></div>
  <p class="mute" style="font-size:12px;margin-top:10px">${L('hlDev')}: <b style="font-family:monospace;letter-spacing:.5px">${DEV}</b></p></div>
 <button id="reOb" class="ghost" style="width:100%;margin-top:10px">${L('rerun')}</button>
 <p class="sm" style="text-align:center;margin:18px 0 0"><a href="terms.html" id="termsA" target="_blank" rel="noopener">📄 ${L('termsL')}</a></p><p class="mute sm" id="verL" style="text-align:center;margin:16px 0 4px">${L('app')} · ${L('verL')} ${APPV}</p></div>`}
/* Backup / restore: everything lives in localStorage on this phone, so let people keep a copy (new phone, cleared browser). */
function backup(){st.bkAt=dk();save();const b=new Blob([JSON.stringify({app:'padippu',v:APPV,at:new Date().toISOString(),data:portable()})],{type:'application/json'}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download='padippu-backup-'+dk()+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);toast(L('bkDone'))}
function restore(f){const r=new FileReader();r.onload=()=>{try{const j=JSON.parse(r.result),d=j&&j.app==='padippu'&&j.data;if(!d||!d.settings)throw 0;if(!confirm(L('bkAsk')))return;delete d.cloud;if(st.cloud)d.cloud=st.cloud;localStorage.setItem(KEY,JSON.stringify(d));location.reload()}catch(e){toast(L('bkBad'))}};r.readAsText(f)}
function remItems(){const nm=st.settings.name?st.settings.name+', ':'';return [...waterSlots().map(w=>[w,'💧 '+nm+L('waterAl'),'FREQ=DAILY']),...st.sched.map(s=>[s.t,nm+lbl(s),'FREQ=DAILY']),...st.exams.filter(x=>x.on).map(x=>[x.t,'📝 '+nm+x.name+' · '+x.n+' Q',x.days.length===7?'FREQ=DAILY':'FREQ=WEEKLY;BYDAY='+x.days.map(i=>BYDAY[i]).join(','),x.rem]),['21:00',EN()?`🔁 ${nm}how did this week go? Renew your promise – open the app`:`🔁 ${nm}இந்த வாரம் எப்படி? மறுபடி உறுதிமொழி – app-ஐ திறங்க`,'FREQ=WEEKLY;BYDAY=SU']]}
function tmrw(){const x=new Date();x.setDate(x.getDate()+1);return x.getFullYear()+pad(x.getMonth()+1)+pad(x.getDate())}
function gLinks(){const d=tmrw();
 return remItems().map(([t,txt,rr])=>{const[h,m]=t.split(':');const e=new Date(2000,0,1,+h,+m+5);const u='https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent(txt)+'&dates='+d+'T'+h+m+'00/'+d+'T'+pad(e.getHours())+pad(e.getMinutes())+'00&recur='+encodeURIComponent('RRULE:'+rr);return `<a href="${esc(u)}" target="_blank" rel="noopener"><span><b>${t}</b> · ${esc(txt)}</span><span style="white-space:nowrap">${L('addLink')}</span></a>`}).join('')}
function buildIcs(){const d=tmrw(),stamp=new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z',clean=s=>String(s).replace(/[\\,;]/g,m=>'\\'+m).replace(/\n/g,' ');let n=0;
 return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//padippu//ta','CALSCALE:GREGORIAN','X-WR-CALNAME:'+L('app'),
 ...remItems().map(([t,txt,rr,pre])=>{const[h,m]=t.split(':');n++;return ['BEGIN:VEVENT','UID:padippu-'+n+'-'+stamp+'@padippu','DTSTAMP:'+stamp,'DTSTART:'+d+'T'+h+m+'00','DURATION:PT5M','RRULE:'+rr,'SUMMARY:'+clean(txt),'TRANSP:TRANSPARENT','BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+clean(txt),'TRIGGER:-PT0M','END:VALARM','BEGIN:VALARM','ACTION:AUDIO','TRIGGER:-PT0M','END:VALARM',...(pre?['BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+clean(txt),'TRIGGER:-PT'+pre+'M','END:VALARM']:[]),'END:VEVENT'].join('\r\n')}),'END:VCALENDAR'].join('\r\n')+'\r\n'}
function downloadIcs(){const b=new Blob([buildIcs()],{type:'text/calendar;charset=utf-8'}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download='padippu-reminders.ics';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);toast(L('icsOk'))}

/* ---------- Onboarding (first open) ---------- */
let ob=null;
function showOb(){const S0=st.settings;ob={wOn:S0.wOn!==false,wN:WN(),wS:S0.wS,wE:S0.wE,step:0,lang:st.settings.lang||'',name:st.settings.name,goal:+st.settings.goal||60,exam:st.settings.exam,date:st.settings.examDate,tpl:st.settings.tpl||'home'};drawOb()}
function drawOb(){const S=6,s=ob.step;if(ob.lang)st.settings.lang=ob.lang;
 const dots=`<div class="dots" aria-hidden="true">${Array.from({length:S},(_,i)=>`<i class="${i<=s?'on':''}"></i>`).join('')}</div>`;
 const back=s?`<button class="back" id="obB">${L('back')}</button>`:'';
 const exams=['TNPSC Group 4','TNPSC Group 2 / 2A','TNPSC Group 1','TNPSC Group 1, 2, 2A, 4'];
 let h='';
 if(s===0)h=`<p class="lead" style="margin-top:6px">கல்வியே துணை · Study Buddy</p><h1>${ob.lang?L('obHi'):'வணக்கம்! · Welcome!'}</h1><p class="lead">${ob.lang?L('obLang'):'உங்களுக்கு எந்த மொழி வசதி? · Which language suits you?'}</p>
  <div class="big2"><button data-oblang="ta" aria-pressed="${ob.lang==='ta'}">தமிழ்<small>Tamil</small></button><button data-oblang="en" aria-pressed="${ob.lang==='en'}">English<small>ஆங்கிலம்</small></button></div>`;
 if(s===1)h=`<h1>${L('obNameT')}</h1><p class="lead">${L('obNameP')}</p><input id="obN" value="${esc(ob.name)}" placeholder="${esc(L('obNamePh'))}" autocomplete="nickname" enterkeyhint="next" maxlength="30">`;
 if(s===2)h=`<h1>${L('obGoalT')}</h1><p class="lead">${L('obGoalP')}</p><div class="pills">${[30,45,60,90,120].map(g=>`<button data-obgoal="${g}" aria-pressed="${ob.goal===g}">${g} min</button>`).join('')}</div>
  <label for="obG">${L('goal')}</label><input id="obG" type="number" min="10" step="5" value="${ob.goal}">`;
 if(s===3)h=`<h1>${L('obExamT')}</h1><p class="lead">${L('obExamP')}</p><div class="pills">${exams.map(x=>`<button data-obexam="${esc(x)}" aria-pressed="${ob.exam===x}">${esc(x)}</button>`).join('')}</div>
  <label for="obE">${L('examL')}</label><input id="obE" value="${esc(ob.exam)}"><label for="obD">${L('obDateL')}</label><input id="obD" type="date" value="${esc(ob.date)}">`;
 if(s===4){const sl=wSlotsOf(ob.wOn,ob.wN,ob.wS,ob.wE);h=`<h1>${L('obWaterT')}</h1><p class="lead">${L('obWaterP')}</p><div class="big2"><button data-obwon="1" aria-pressed="${ob.wOn}">${L('wYes')}</button><button data-obwon="0" aria-pressed="${!ob.wOn}">${L('wNo')}</button></div>
  ${ob.wOn?`<label>${L('wNL')}</label><div class="pills">${[4,6,8,10,12].map(n=>`<button data-obwn="${n}" aria-pressed="${ob.wN===n}">${n}</button>`).join('')}</div><label for="obWS">${L('from')}</label><input id="obWS" type="time" value="${esc(ob.wS)}"><label for="obWE">${L('to')}</label><input id="obWE" type="time" value="${esc(ob.wE)}"><p class="lead" style="margin-top:10px">${L('wGap',{n:sl.length,g:gapTxt(sl)})}</p>`:''}<p class="lead" style="font-size:14px;margin-top:12px">${L('wDoc')}</p>`}
 if(s===5)h=`<h1>${L('obTplT')}</h1><p class="lead">${L('obTplP')}</p><div class="pills" style="display:grid;gap:8px">${[['home','tplHome','tplHomeD'],['work','tplWork','tplWorkD'],['full','tplFull','tplFullD']].map(([k,a,b])=>`<button data-obtpl="${k}" aria-pressed="${ob.tpl===k}" style="justify-content:flex-start;text-align:left;border-radius:16px;min-height:58px;flex-direction:column;align-items:flex-start;gap:0"><b>${L(a)}</b><small style="opacity:.8;font-weight:500">${L(b)}</small></button>`).join('')}</div>
  <h3 style="margin:22px 0 6px">${L('obRemT')}</h3><p class="lead" style="margin-bottom:12px">${L('obRemP')}</p>
  <div class="pills">${[['voice','smVoice'],['beep','smBeep'],['mute','smMute']].map(([k,a])=>`<button data-sm="${k}" aria-pressed="${SM()===k}">${L(a)}</button>`).join('')}</div>
  ${('Notification' in window)&&Notification.permission==='default'?`<button id="nPerm" class="pills" style="margin-top:12px;width:100%;min-height:48px;border-radius:16px;background:rgb(255 255 255/.12);color:#fff;border:1px solid rgb(255 255 255/.3)">${L('allowN')}</button>`:''}`;
 $('ob').innerHTML=`<div class="ob" role="dialog" aria-modal="true" aria-label="${esc(L('app'))}"><div class="in">${KOLAM}${dots}${h}
  <button class="wbtn" id="obN2" ${s===0&&!ob.lang?'disabled style="opacity:.5"':''}>${s===S-1?L('start'):(ob.lang?L('next2'):'அடுத்து · Next')} →</button>${back}${s===S-1?`<p class="obTerms" style="margin:12px 0 0;font-size:12.5px;opacity:.85;text-align:center">${L('obTerms')} <a href="terms.html" target="_blank" rel="noopener" style="color:inherit;text-decoration:underline">${L('termsL')}</a></p>`:''}</div></div>`;
 document.documentElement.lang=EN()?'en':'ta';
 const f=$('obN');if(f)setTimeout(()=>f.focus(),50);
}
function obCollect(){const s=ob.step;
 if(s===1){ob.name=$('obN').value.trim();if(!ob.name){toast(L('needName'));return false}}
 if(s===2)ob.goal=Math.max(10,+$('obG').value||60);
 if(s===3){ob.exam=$('obE').value.trim()||ob.exam;ob.date=$('obD').value}
 if(s===4&&$('obWS')){ob.wS=$('obWS').value||'07:00';ob.wE=$('obWE').value||'21:00'}
 return true}
function obFinish(){const S=st.settings;S.lang=ob.lang||'ta';S.terms='2026-12-29';S.name=ob.name;S.goal=ob.goal;S.exam=ob.exam;S.examDate=ob.date;S.wOn=ob.wOn;S.wN=ob.wN;S.wS=ob.wS;S.wE=ob.wE;
 if(S.tpl!==ob.tpl||!st.sched.length){S.tpl=ob.tpl;st.sched=mkSched(ob.tpl)}S.ob=true;if(!st.obAt)st.obAt=dk()+'T'+hm();save();ob=null;$('ob').innerHTML='';
 unlock();say(W.greet[0].replace('{n}',S.name),W.greet[1].replace('{n}',S.name));location.hash='#today';render();askNotif()}
async function askNotif(){try{if('Notification' in window&&Notification.permission==='default'){await Notification.requestPermission();render();if(ob)drawOb()}regPeriodic()}catch(e){}}

/* ---------- Background helper: snapshot for the service worker (best effort, Android Chrome) ---------- */
function snap(){try{if(!('caches' in window))return;const t=day(),S=st.settings;
 const data={date:dk(),name:S.name,lang:S.lang,sm:S.sm,slots:waterSlots(),water:t.water,sched:sortedSched().map(s=>({t:s.t,l:lbl(s),done:t.done.includes(s.id)})),exams:st.exams.filter(x=>exOn(x)).map(x=>({t:x.t,l:x.name,done:!!exRes(x)})),at:Date.now()};
 caches.open('padippu-state').then(c=>c.put('state.json',new Response(JSON.stringify(data),{headers:{'Content-Type':'application/json'}})))}catch(e){}}
async function regPeriodic(){try{const reg=await navigator.serviceWorker?.ready;if(!reg||!('periodicSync' in reg))return;
 const p=await navigator.permissions.query({name:'periodic-background-sync'});if(p.state!=='granted')return;await reg.periodicSync.register('padippu-nag',{minInterval:60*60*1000})}catch(e){}}

/* ---------- Render + events ---------- */
/* ---------- Mentors (v2.8): a student invites mentors with a one-time code; mentors see a small summary and can send
   text / voice messages, reactions, daily targets and homework. Data lives in Supabase lb_links / lb_summary / lb_msgs
   (row-level security: only linked people see anything) and voice files in the private bucket lb-voice. ---------- */
Object.assign(W,{
 mT:['ஆசிரியர் / வழிகாட்டி','Mentors'],mP:['பெற்றோர், ஆசிரியர் அல்லது நண்பரை உங்க வழிகாட்டியாகச் சேருங்க. அவங்க உங்க தேர்வு முடிவுகள், வார அறிக்கையைப் பார்த்து ஊக்கப்படுத்தலாம், வீட்டுப்பாடம் தரலாம்.','Add a parent, teacher or friend as your mentor. They see your test results and weekly report, encourage you and can give homework.'],
 mOpen:['வழிகாட்டிகள்','Mentors'],mNeedIn:['இதற்கு முதலில் Settings-ல் ☁️ Cloud backup-ல் sign in செய்யுங்க.','First sign in to ☁️ Cloud backup in Settings.'],
 mMine:['என் வழிகாட்டிகள்','My mentors'],mNone:['இன்னும் வழிகாட்டி இல்லை.','No mentors yet.'],
 mInvT:['வழிகாட்டியை அழை','Invite a mentor'],mPermL:['அவங்க என்ன செய்யலாம்?','What can they do?'],
 mPv:['பார்க்க மட்டும்','View only'],mPm:['பார்க்க + செய்தி அனுப்ப','View + message'],
 mPvD:['முடிவுகள், வார அறிக்கை மட்டும்','Results and weekly report only'],mPmD:['+ செய்தி, குரல், இலக்கு, வீட்டுப்பாடம்','+ messages, voice, targets, homework'],
 mMake:['அழைப்புக் குறியீடு உருவாக்கு','Create invite code'],mJoinT:['{n} உங்க வழிகாட்டியா சேர்ந்தாங்க','{n} joined as your mentor'],mJoinP:['நீங்க அழைச்சவங்க இல்லையா? உடனே நீக்குங்க.','Not someone you invited? Remove them now.'],mJoinOk:['சரி, தெரியும்','OK, I know them'],mCode:['குறியீடு: {c}','Code: {c}'],mCodeP:['48 மணி நேரத்துக்கு, ஒரு தடவை மட்டும். இதை உங்க வழிகாட்டிக்கு அனுப்புங்க.','Valid 48 hours, one time. Send it to your mentor.'],
 mShare:['WhatsApp-ல் அனுப்பு','Send on WhatsApp'],mInvTxt:['கல்வியே துணை app-ல் என் வழிகாட்டியா இருங்க! இந்த link-ஐத் திறங்க (அல்லது “நான் வழிகாட்டி” → குறியீடு {c}):\n{u}','Be my mentor on the Study Buddy app! Open this link (or “I am a mentor” → code {c}):\n{u}'],
 mOpenInv:['திறந்த அழைப்புகள்','Open invites'],mCancel:['ரத்து','Cancel'],
 mRemove:['நீக்கு','Remove'],mRemoveQ:['{n}-ஐ வழிகாட்டியிலிருந்து நீக்கவா? அவங்களால இனி எதுவும் பார்க்க முடியாது.','Remove {n} as your mentor? They will no longer see anything.'],
 mRemoved:['நீக்கப்பட்டது','Removed'],mMentor:['வழிகாட்டி','Mentor'],mMsgs:['செய்திகள்','Messages'],mNoMsgs:['இன்னும் செய்தி இல்லை','No messages yet'],
 mFrom:['{n}-இடமிருந்து','From {n}'],mReply:['பதில் எழுதுங்க…','Write a reply…'],mSend:['அனுப்பு','Send'],mSent:['அனுப்பியாச்சு ✔','Sent ✔'],
 mTask:['வீட்டுப்பாடம்','Homework'],mTaskL:['{n} கேள்வி · {s}s/கேள்வி','{n} questions · {s}s each'],mDue:['கடைசி நாள் {d}','Due {d}'],mStart:['தொடங்கு','Start'],mDone:['முடிந்தது {s}/{n}','Done {s}/{n}'],mLate:['தாமதம்','Overdue'],
 mTgt:['இன்றைய இலக்கு','Today\'s target'],mTgtL:['{q} கேள்வி · {m} நிமிடம்','{q} questions · {m} min'],mTgtNow:['இன்று: {q} கேள்வி · {m} நிமிடம்','Today: {q} questions · {m} min'],
 mVoice:['குரல் செய்தி','Voice message'],mPlay:['கேள்','Play'],mCall:['📞 என்னை அழையுங்க','📞 Call me'],
 mIam:['நான் ஒரு ஆசிரியர் / வழிகாட்டி','I am a teacher / mentor'],mIamP:['ஒரு மாணவரின் அழைப்புக் குறியீட்டைப் போட்டு சேருங்க.','Enter a student\'s invite code to join.'],
 tT:['என் மாணவர்கள்','My students'],tJoin:['குறியீட்டுடன் சேர்','Join with a code'],tCodePh:['எ.கா. K7M2Q9XA','e.g. K7M2Q9XA'],tName:['உங்க பெயர் (மாணவருக்குத் தெரியும்)','Your name (the student sees it)'],
 tJoined:['சேர்ந்தாச்சு: {n}','Joined: {n}'],tBadCode:['குறியீடு சரியில்லை அல்லது காலாவதி','Code not valid or expired'],tNone:['இன்னும் மாணவர் இல்லை. மாணவர் app-ல் Settings → வழிகாட்டிகள் → “அழைப்புக் குறியீடு உருவாக்கு”.','No students yet. The student opens Settings → Mentors → “Create invite code” in their app.'],
 tAll:['எல்லாரும்','All'],tAlerts:['கவனிக்க','Needs attention'],tRank:['இந்த வார தரவரிசை','This week\'s ranking'],
 aMiss:['{n}: தேர்வு தவறவிட்டார் ({d})','{n}: missed an exam ({d})'],aIdle:['{n}: {k} நாளா படிக்கல','{n}: no study for {k} days'],aLate:['{n}: வீட்டுப்பாடம் “{t}” முடிக்கல','{n}: homework “{t}” not done'],aOld:['{n}: {k} நாளா app திறக்கல','{n}: app not opened for {k} days'],
 tLast:['கடைசியா: {d}','Last seen: {d}'],tWk:['வாரம்: {q} கேள்வி · {a}%','Week: {q} questions · {a}%'],tViewOnly:['பார்க்க மட்டும் அனுமதி','View-only permission'],
 tGrp:['குழு','Group'],tGrpPh:['எ.கா. காலை batch','e.g. Morning batch'],tGrpSave:['குழு சேமி','Save group'],
 tTo:['அனுப்ப: {n}','Send to: {n}'],tToAll:['குழுவில் எல்லாருக்கும் ({n})','Everyone in the group ({n})'],
 tMsgPh:['ஊக்கச் செய்தி…','A message of encouragement…'],tRec:['🎤 பதிவு செய் (60s)','🎤 Record (60s)'],tStop:['■ நிறுத்தி அனுப்பு','■ Stop and send'],tRecNo:['இந்த phone-ல் குரல் பதிவு இல்லை / mic அனுமதி இல்லை','Voice recording is not available / mic not allowed'],
 tTgtT:['தினசரி இலக்கு வை','Set a daily target'],tTgtQ:['கேள்வி / நாள்','Questions / day'],tTgtM:['நிமிடம் / நாள்','Minutes / day'],
 tTaskT:['வீட்டுப்பாடம் / தேர்வு கொடு','Give homework / a test'],tTaskTi:['தலைப்பு','Title'],tTaskTiPh:['எ.கா. 7ஆம் வகுப்பு இயல் 3 திருப்புதல்','e.g. Std 7 revision'],tTaskN:['கேள்விகள்','Questions'],tTaskDue:['கடைசி நாள்','Due date'],
 tStdP:['வகுப்புகள்','Standards'],tGive:['கொடு','Give'],tSent:['{n} பேருக்கு அனுப்பியாச்சு','Sent to {n}'],
 tRecent:['சமீபத்திய தேர்வுகள்','Recent tests'],tWeak:['பலவீனமான இயல்கள்','Weak lessons'],tTasks:['வீட்டுப்பாடங்கள்','Homework'],tDays:['14 நாள்','14 days'],
 tRemQ:['{n}-ஐ உங்க பட்டியலிலிருந்து நீக்கவா?','Remove {n} from your list?'],tPend:['நிலுவையில்','Pending'],
 mNew:['{n} புதிய செய்தி','{n} new messages'],mNotT:['{n}: புதிய செய்தி','{n}: new message'],tNotT:['கவனிக்க: {t}','Needs attention: {t}']
});
IP.users='<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.8c1.9.7 3.1 2.4 3.5 5.2"/>';
IP.kolam='<path d="M12 3.5Q20.5 3.5 20.5 12Q20.5 20.5 12 20.5Q3.5 20.5 3.5 12Q3.5 3.5 12 3.5Z"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/><circle cx="7" cy="7" r=".6" fill="currentColor"/><circle cx="17" cy="7" r=".6" fill="currentColor"/><circle cx="7" cy="17" r=".6" fill="currentColor"/><circle cx="17" cy="17" r=".6" fill="currentColor"/>';IP.mic='<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>';
const MT=()=>{const c=C();if(!c.mt||c.mt.v!==2)c.mt={v:2,links:[],msgs:[],inv:[],sums:{},al:{},max:0,known:null,newL:{}};return c.mt};
/* Everything another person can write (links, messages, summaries) is cleaned here: numbers become numbers, text is cut to length,
   dates and voice paths must match a pattern. Templates still escape text with esc(). */
const num=(v,lo,hi)=>{v=Math.round(+v);return isFinite(v)?Math.max(lo,Math.min(hi,v)):lo};
const str=(v,n)=>typeof v==='string'?v.slice(0,n):'';
const isDay=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)?v:'';
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/,uid=v=>typeof v==='string'&&UUID.test(v)?v:'';
const VPATH=/^[0-9a-f-]{36}\/[0-9a-f-]{36}\/\d{10,16}-[0-9a-f]{12}\.(webm|m4a|ogg)$/;
const MKINDS=['text','voice','react','target','task'],HMODES=['ex','pr','hf','hl','rv','wr'],GRADES=['A+','A','B','C','D','F'];
function cleanBody(k,b){b=b&&typeof b==='object'?b:{};
 if(k==='text')return{t:str(b.t,500)};if(k==='react')return{e:str(b.e,40)};if(k==='voice')return{p:VPATH.test(b.p)?b.p:'',d:num(b.d,0,120)};
 if(k==='target')return{q:num(b.q,0,500),m:num(b.m,0,600)};
 if(k==='task')return{title:str(b.title,80),std:Array.isArray(b.std)?b.std.map(Number).filter(x=>x>=6&&x<=12).slice(0,7):[],n:num(b.n,5,200),sp:num(b.sp,10,120),due:isDay(b.due)};return{}}
const cleanLink=l=>({id:num(l.id,0,9e15),student_id:uid(l.student_id),mentor_id:uid(l.mentor_id),perm:l.perm==='view'?'view':'msg',student_name:str(l.student_name,40),mentor_name:str(l.mentor_name,40),grp:str(l.grp,40)||null,created_at:str(l.created_at,40)});
const cleanMsg=x=>({id:num(x.id,0,9e15),student_id:uid(x.student_id),mentor_id:uid(x.mentor_id),from_mentor:x.from_mentor===true,kind:MKINDS.includes(x.kind)?x.kind:'text',body:cleanBody(MKINDS.includes(x.kind)?x.kind:'text',x.body),created_at:str(x.created_at,40),seen_at:x.seen_at?str(x.seen_at,40):null});
function cleanSum(d){d=d&&typeof d==='object'?d:{};const w=d.wk||{},g=d.g&&GRADES.includes(d.g.g)?{a:num(d.g.a,0,100),g:d.g.g,stars:num(d.g.stars,0,5)}:null,tasks={};
 for(const[k,v]of Object.entries(d.tasks&&typeof d.tasks==='object'?d.tasks:{}).slice(0,60))if(/^\d{1,15}$/.test(k)&&v&&typeof v==='object')tasks[k]={s:num(v.s,0,200),n:num(v.n,0,200),d:isDay(v.d)};
 return{name:str(d.name,40),exam:str(d.exam,40),examDate:isDay(d.examDate),day:isDay(d.day),streak:num(d.streak,0,9999),xs:num(d.xs,0,9999),g,last:isDay(d.last),
  wk:{q:num(w.q,0,1e5),a:num(w.a,0,100),min:num(w.min,0,1e5),days:num(w.days,0,7),xk:num(w.xk,0,1e3),xm:num(w.xm,0,1e3)},
  days:(Array.isArray(d.days)?d.days:[]).slice(-14).map(x=>(x=x||{},{k:isDay(x.k),m:num(x.m,0,1440),q:num(x.q,0,1e4),s:num(x.s,0,1e4),t:num(x.t,0,100),x:[num((x.x||[])[0],0,50),num((x.x||[])[1],0,50)]})),
  weak:(Array.isArray(d.weak)?d.weak:[]).slice(0,3).map(x=>(x=x||{},{n:str(x.n,80),p:num(x.p,0,100)})),
  hist:(Array.isArray(d.hist)?d.hist:[]).slice(-12).map(h=>(h=h||{},{d:isDay(h.d),mode:HMODES.includes(h.mode)?h.mode:'pr',s:num(h.s,0,1e4),n:num(h.n,0,1e4)})),tasks}}
const meId=()=>C().uid;
const rpc=(fn,args)=>sbFetch('/rest/v1/rpc/'+fn,{method:'POST',body:JSON.stringify(args||{})});
const asStudent=()=>MT().links.filter(l=>l.student_id===meId()),asMentor=()=>MT().links.filter(l=>l.mentor_id===meId());
const linkName=l=>l.mentor_id===meId()?(l.student_name||L('mMentor')):(l.mentor_name||L('mMentor'));
const fmtD=k=>k?new Date(k+'T12:00').toLocaleDateString(L('dateFmt'),{day:'numeric',month:'short'}):'';
const daysAgo=k=>k?Math.round((kDate(dk())-kDate(k))/864e5):999;
let mtBusy=false,mtAt=0;
/* Load links, messages and (for mentors) the students' summaries; publish my own summary if I have mentors. */
async function mtLoad(force){if(!cloudOn()||!meId()||!navigator.onLine||mtBusy)return;const m=MT();if(!force&&Date.now()-mtAt<60e3)return;mtBusy=true;mtAt=Date.now();
 try{const [links,msgs,inv]=await Promise.all([sbFetch('/rest/v1/lb_links?select=id,student_id,mentor_id,perm,student_name,mentor_name,grp,created_at&order=id'),
   sbFetch('/rest/v1/lb_msgs?select=id,student_id,mentor_id,from_mentor,kind,body,created_at,seen_at&order=id.desc&limit=300'),
   sbFetch('/rest/v1/lb_invites?select=code,perm,expires_at&order=created_at.desc')]);
  const old=m.max||0,me=meId();m.links=(links||[]).map(cleanLink).filter(l=>l.id&&l.student_id&&l.mentor_id);m.msgs=(msgs||[]).map(cleanMsg).filter(x=>x.id&&x.student_id&&x.mentor_id);m.inv=(inv||[]).map(i=>({code:/^[A-Z2-9]{8}$/.test(i.code)?i.code:'',perm:i.perm==='view'?'view':'msg',expires_at:str(i.expires_at,40)})).filter(i=>i.code);
  const st2=m.links.filter(l=>l.mentor_id===me).map(l=>l.student_id);
  if(st2.length){const rows=await sbFetch(`/rest/v1/lb_summary?select=user_id,data,updated_at&user_id=in.(${[...new Set(st2)].join(',')})`);m.sums={};for(const r of rows||[])if(uid(r.user_id))m.sums[r.user_id]={user_id:r.user_id,data:cleanSum(r.data),updated_at:str(r.updated_at,40)}}else m.sums={};
  // a new mentor joined one of my invites: tell me (so a forwarded link can't add someone silently)
  const mineL=m.links.filter(l=>l.student_id===me).map(l=>l.id);if(m.known){for(const l of m.links)if(l.student_id===me&&!m.known.includes(l.id)){m.newL[l.id]=Date.now();notify(L('mJoinT',{n:l.mentor_name||'?'}),L('mJoinP'),'mj'+l.id)}}m.known=mineL;
  // notify: new messages addressed to me
  const mine=m.msgs.filter(x=>x.id>old&&(x.from_mentor?x.student_id===me:x.mentor_id===me));
  if(old&&mine.length){const x=mine[0],l=m.links.find(l=>l.student_id===x.student_id&&l.mentor_id===x.mentor_id);notify(L('mNotT',{n:l?linkName(l):''}),msgText(x),'mt'+x.id)}
  m.max=Math.max(old,...m.msgs.map(x=>x.id),0);
  // notify mentors about new alerts
  for(const a of mtAlerts())if(!m.al[a.k]){m.al[a.k]=Date.now();if(old)notify(L('tNotT',{t:''}).trim(),a.t,'al'+a.k)}
  for(const k in m.al)if(Date.now()-m.al[k]>30*864e5)delete m.al[k];
  m.at=Date.now();saveLocal();if(asStudent().length)await mtPublish();
  const h=(location.hash||'#today').slice(1);if(['today','mentors','teach','play'].includes(h)&&!$('sheet').classList.contains('on')&&!qz)render()}
 catch(e){}finally{mtBusy=false}}
/* The summary my mentors see: no answers, no settings – only study numbers. */
function mtSummary(){const ks=[];for(let i=13;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);ks.push(dk(d))}
 const days=ks.map(k=>{const d=st.days[k]||{},h=st.hist.filter(x=>x.d===k),xs=exDay(k);return{k,m:d.min||0,q:h.reduce((a,x)=>a+x.n,0),s:h.reduce((a,x)=>a+x.s,0),t:d.tests||0,x:[xs.filter(a=>a[1]==='done').length,xs.filter(a=>a[1]==='miss').length]}});
 const mi={};for(const k of ks)for(const j in (st.days[k]||{}).mi||{}){const a=mi[j]||(mi[j]=[0,0]);a[0]+=st.days[k].mi[j][0];a[1]+=st.days[k].mi[j][1]}
 const weak=Object.entries(mi).filter(([,a])=>a[1]>=5).map(([k,a])=>({n:miName(k),p:Math.round(a[0]/a[1]*100)})).sort((a,b)=>a.p-b.p).slice(0,3);
 const w=wkStats(dk()),last=[dk(),...pastDays(60)].find(studied)||'';
 const tasks={};for(const[k,v]of Object.entries(st.tasks||{}).slice(-40))tasks[k]=v;
 return{v:1,name:(st.settings.name||'').slice(0,40),exam:(st.settings.exam||'').slice(0,40),examDate:st.settings.examDate||'',at:Date.now(),day:dk(),
  streak:streak(),xs:exStreak(),g:grade(report(7)),last,wk:{q:w.q,a:w.a,min:w.min,days:w.days,xk:w.xk,xm:w.xm},days,weak,hist:st.hist.slice(-12).map(h=>({d:h.d,mode:h.mode,s:h.s,n:h.n})),tasks}}
let pubAt=0;
async function mtPublish(force){if(!meId()||!asStudent().length)return;if(!force&&Date.now()-pubAt<5*60e3&&!MT().dirty)return;
 try{await sbFetch('/rest/v1/lb_summary?on_conflict=user_id',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify({user_id:meId(),data:mtSummary()})});pubAt=Date.now();MT().dirty=false;saveLocal()}catch(e){}}
const mtDirty=()=>{if(meId()&&asStudent().length){MT().dirty=true;setTimeout(()=>mtPublish(),4000)}};
function msgText(x){const b=x.body||{};return x.kind==='text'?b.t||'':x.kind==='voice'?'🎤 '+L('mVoice'):x.kind==='react'?b.e||'':x.kind==='target'?'🎯 '+L('mTgtL',{q:b.q||0,m:b.m||0}):x.kind==='task'?'📝 '+(b.title||L('mTask')):''}
/* ---------- alerts for mentors ---------- */
function mtAlerts(){const out=[],today=dk(),me=meId();
 for(const l of asMentor()){const r=MT().sums[l.student_id],n=l.student_name||'?';if(!r||!r.data)continue;const d=r.data,age=daysAgo((r.updated_at||'').slice(0,10));
  for(const x of (d.days||[]).slice(-2))if(x.x&&x.x[1])out.push({k:l.student_id+'|miss|'+x.k,t:L('aMiss',{n,d:fmtD(x.k)}),sid:l.student_id});
  if(age>=3)out.push({k:l.student_id+'|old|'+(r.updated_at||'').slice(0,10),t:L('aOld',{n,k:age}),sid:l.student_id});
  else{const idle=daysAgo(d.last);if(idle>=2&&idle<999)out.push({k:l.student_id+'|idle|'+d.last,t:L('aIdle',{n,k:idle}),sid:l.student_id})}
  for(const x of MT().msgs)if(x.kind==='task'&&x.from_mentor&&x.mentor_id===me&&x.student_id===l.student_id&&x.body.due&&x.body.due<today&&!(d.tasks||{})[x.id])
   out.push({k:l.student_id+'|late|'+x.id,t:L('aLate',{n,t:x.body.title||''}),sid:l.student_id})}
 return out}
/* ---------- message bubbles (shared by both sides) ---------- */
/* ---------- student: Today card ---------- */
function mtToday(){if(!cloudOn()||!meId())return '';const me=meId(),out=[],nl=MT().newL||{};
 if(asStudent().length){const ms=MT().msgs.filter(x=>x.from_mentor&&x.student_id===me),un=ms.filter(x=>!x.seen_at),joins=asStudent().filter(l=>nl[l.id]);
  const chat=x=>x.kind==='text'||x.kind==='react'||x.kind==='voice',newM=un.filter(chat).slice(0,3),shown=newM.length?newM:ms.filter(chat).slice(0,1);
  const row=x=>{const l=MT().links.find(l=>l.student_id===x.student_id&&l.mentor_id===x.mentor_id),b=x.body||{},nm=l?linkName(l):'',when=new Date(x.created_at).toLocaleString(L('dateFmt'),{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
   const body=x.kind==='text'?`<p>${esc(b.t||'')}</p>`:x.kind==='react'?`<p class="emo">${esc(b.e||'')}</p>`:`<button class="vbtn" data-play="${esc(b.p||'')}">${ic('play',16)} ${L('mPlay')} · ${Math.round(b.d||0)}s</button>`;
   return `<div class="mrw${x.seen_at?'':' new'}"><span class="mav">${esc((nm||'?').trim().charAt(0).toUpperCase())}</span><div class="grow"><p class="mn"><b>${esc(nm)}</b> · ${esc(when)}</p>${body}</div></div>`};
  out.push(`<div class="card mtc"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><h2 class="gh" style="margin:0">${ic('users',16)} ${L('mT')}${un.filter(chat).length?` <span class="badge">${un.filter(chat).length}</span>`:''}</h2><a class="sm lnk" href="#mentors">${L('mAll')} ›</a></div>
  ${joins.map(l=>`<div class="mjn"><p><b>${esc(L('mJoinT',{n:l.mentor_name||'?'}))}</b></p><p class="mute sm">${L('mJoinP')}</p><div class="row" style="justify-content:flex-end;gap:6px;margin-top:6px"><button class="ghost sm" data-unlink="${l.id}">${L('mRemove')}</button><button class="pri sm" data-jok="${l.id}">${L('mJoinOk')}</button></div></div>`).join('')}
  ${shown.length?`<div class="mlist">${shown.map(row).join('')}</div>`:joins.length?'':`<p class="mute sm" style="margin-top:8px">${L('mNoMsgs')}</p>`}
  ${newM.length?'':shown.length?`<p class="mute sm" style="margin-top:6px">✓ ${L('mNoNew')}</p>`:''}</div>`);
  setTimeout(()=>mtSeen(un.filter(x=>x.kind!=='task').map(x=>x.id)),1500)}
 if(asMentor().length){const al=mtAlerts();out.push(`<a class="card" href="#teach" style="display:flex;gap:12px;align-items:center;text-decoration:none;color:inherit"><span class="mi" style="width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:var(--brandSoft);color:var(--brand)">${ic('users',20)}</span><span class="grow"><b>${L('tT')}</b><br><span class="mute sm">${asMentor().length} · ${al.length?`⚠ ${al.length} ${L('tAlerts')}`:'✓'}</span></span>${ic('right',18)}</a>`)}
 return out.join('')}
async function mtSeen(ids){ids=ids.filter(Boolean);if(!ids.length)return;try{await sbFetch(`/rest/v1/lb_msgs?id=in.(${ids.join(',')})`,{method:'PATCH',headers:{Prefer:'return=minimal'},body:JSON.stringify({seen_at:new Date().toISOString()})});for(const x of MT().msgs)if(ids.includes(x.id))x.seen_at=new Date().toISOString();saveLocal()}catch(e){}}
/* ---------- student: Settings card + Mentors page ---------- */
function mtSetCard(){if(!cloudOn())return '';const n=asStudent().length,s=asMentor().length;
 return `<a class="card" href="#mentors" style="display:flex;gap:12px;align-items:center;text-decoration:none;color:inherit"><span class="mi" style="width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:var(--accSoft)">${ic('users',20)}</span><span class="grow"><b>${L('mT')}</b><br><span class="mute sm">${n?n+' · '+asStudent().map(l=>esc(l.mentor_name||'')).join(', '):L('mNone')}${s?' · '+L('tT')+': '+s:''}</span></span>${ic('right',18)}</a>`}
/* ---------- mentor dashboard ---------- */
/* ---------- clicks ---------- */
document.addEventListener('change',async e=>{const c=e.target;if(!c.dataset||c.dataset.perm==null)return;try{await rpc('lb_set_perm',{p_link:+c.dataset.perm,p_perm:c.value});toast('✔');await mtLoad(true)}catch(err){toast(L('cloudFail')+' '+err.message)}});
function mtJoinHash(){const m=/^#join=([A-Za-z2-9]{8})$/.exec(location.hash||'');if(!m)return false;const c=m[1].toUpperCase();if(meId())MT().pend=c;else{st.pendJoin=c;saveLocal()}history.replaceState(null,'','#teach');render();return true}

/* ---- v2.9 Focus ---- */
Object.assign(W,{
 pDays:['நாள்','days'],pTests:['test','tests'],
 tdTask:['இப்போதைக்கு ஒன்று','One thing now'],qkT:['⚡ {n} கேள்வி · சுமார் {m} நிமிடம்','⚡ {n} questions · about {m} min'],qkFrom:['{x} வினாத்தாள்களிலிருந்து','From {x} papers'],qkTa:['உங்கள் பாடங்களிலிருந்து','From your lessons'],qkLow:['🌙 சோர்வா இருக்கா? 5 கேள்வி மட்டும்','🌙 Low energy? Just 5 questions'],qkNm:['⚡ விரைவுச் சுற்று','⚡ Quick round'],more1:['🔁 இன்னொரு சுற்று','🔁 One more round'],tmr:['நாளைக்கான முதல் படி: {t}','Tomorrow\'s first step: {t}'],tmrQ:['⚡ 10 கேள்வி','⚡ 10 questions'],againIn:['🔁 நாளை மறுபடி வரும் – அப்போ நினைவில் நிற்கும்','🔁 It comes back tomorrow – that is how it sticks'],fyT:['உங்களுக்காக','For you'],secFast:['உடனே தொடங்க','Start fast'],secPick:['தேர்வு செய்து படிக்க','Choose what to study'],secRev:['மறுபார்வை','Review'],wkT:['இந்த வாரம் {a} / {b} கேள்வி','This week {a} / {b} questions'],suMore:['இன்னும் {n} படிகள்','{n} more steps'],tdHw:['வீட்டுப்பாடம்','Homework'],tdRv:['மறுபார்வை','Revision'],tdRvP:['{n} கேள்விகள் மறுபார்வைக்கு காத்திருக்கு','{n} questions are due for revision'],tdStart:['தொடங்கு','Start'],
 tdPlan:['இன்றைய திட்டம்','Today\'s plan'],tdSetup:['அமைப்பை முடியுங்க · {a}/{b}','Finish setup · {a}/{b}'],
 suWrite:['எழுது','Write'],suNotif:['நினைவூட்டல் அனுமதி','Allow reminders'],suNotifP:['App மூடியிருந்தாலும் நினைவூட்ட','So reminders work when the app is closed'],suAllow:['அனுமதி','Allow'],
 mAll:['எல்லாம் பார்','See all'],mNoNew:['புதிய செய்தி இல்லை','No new messages'],
 fltT:['என்ன படிக்கப் போறீங்க','What you\'ll study'],fltCh:['மாற்று','Change'],fltDone:['முடிந்தது','Done'],exOpt:['தேர்வு அமைப்பு','Exam settings']
});
const views={today:vToday,test:vTest,play:vPlay,plan:vPlan,settings:vSet,mentors:vMentors,teach:vTeach},NI=['home','quiz','kolam','cal','set'];
function helpSheet(){sheet(`<div class="scrim" data-close="1"></div><div class="panel" role="dialog" aria-modal="true" aria-labelledby="hlH"><div class="in"><div class="grab"></div><h3 id="hlH">${L('hlSh')}</h3>
 <textarea id="hlTx" rows="5" maxlength="600" placeholder="${esc(L('hlPh'))}" style="width:100%;margin:12px 0 8px"></textarea>
 <input id="hlCt" maxlength="120" placeholder="${esc(L('hlC'))}" style="width:100%" autocomplete="email">
 <p class="mute" style="font-size:12px;margin:8px 0 12px">${L('hlDev')}: <b style="font-family:monospace">${DEV}</b> · v${APPV}</p>
 <button class="pri" id="hlSend" style="width:100%">${ic('send',18)} ${L('hlSendB')}</button></div></div>`);setTimeout(()=>{const t=$('hlTx');t&&t.focus()},100)}
function helpSend(){const t=($('hlTx').value||'').trim(),c=($('hlCt').value||'').trim();if(t.length<5)return toast(L('hlNo'));
 let sz=0;try{sz=(localStorage.getItem(KEY)||'').length}catch(e){}
 logIt('user','help',t,null,{lang:st.settings.lang,std:(st.filt&&st.filt.std||[]).join(','),qz:qz?(qz.mode+':'+(qz.i+1)+'/'+qz.items.length):null,kb:Math.round(sz/1024),sw:!!(navigator.serviceWorker&&navigator.serviceWorker.controller),cloud:!!(C().uid),scr:innerWidth+'x'+innerHeight},c.slice(0,120));
 unsheet();toast(navigator.onLine?L('hlOk'):L('hlOff'))}
/* v2.38.14: the answer panel never hides the choices – the page gets room under it and scrolls the right answer into view just above it */
function fbFit(){const f=document.querySelector('.fb'),sp=$('fbsp');if(!f||!sp)return;requestAnimationFrame(()=>{const h=f.offsetHeight;sp.style.height=(h+12)+'px';
 const o=[...document.querySelectorAll('.opt.ok,.opt.bad')];if(!o.length)return;const b=Math.max(...o.map(e=>e.getBoundingClientRect().bottom)),gap=b-(innerHeight-h-12);
 if(gap>0)scrollBy({top:gap,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})})}
function render(){const r=(location.hash||'#today').slice(1),v=views[r]?r:'today',en=EN();if(render.lv!==v){render.lv=v;crumb('view '+v)}
 document.documentElement.lang=en?'en':'ta';tsApply();document.title=L('app');
 document.querySelectorAll('nav a').forEach((a,i)=>{a.innerHTML=ic(NI[i],22)+'<span>'+L('nav')[i]+'</span>';a.toggleAttribute('aria-current',a.hash==='#'+v)});
 $('nav').style.display=qz&&!qz.done&&(v==='test'||v==='play')?'none':'';
 render.wk=winKey();$('app').innerHTML=winBar()+views[v]();fbFit();if(hf)hfStatus();navGuard();liveTick();
 if(!(qz&&!qz.done)&&notify.q&&notify.q.length){const q=notify.q;notify.q=[];q.forEach(a=>notify(...a))}
 if(!(qz&&!qz.done)&&alertSheet.q){const a=alertSheet.q;alertSheet.q=null;setTimeout(()=>alertSheet(a),400)}}
let qqT=0;document.addEventListener('input',e=>{if(e.target.id!=='qq')return;clearTimeout(qqT);const v=e.target.value;qqT=setTimeout(()=>{F.qq=v.trim();saveLocal();ensureStds(F.std).then(()=>{render();const el=$('qq');if(el){el.focus();const n=el.value.length;try{el.setSelectionRange(n,n)}catch(_){}}})},350)});
document.addEventListener('change',e=>{const c=e.target;if(c.id==='bkFile'&&c.files[0])return restore(c.files[0]);if(c.dataset&&c.dataset.skip){const a=SK(),k=c.dataset.skip,i=a.indexOf(k);if(c.checked&&i<0)a.push(k);if(!c.checked&&i>=0)a.splice(i,1);save();return}if(c.id==='wOn'){st.settings.wOn=c.checked;save();render();return toast(c.checked?'💧 ✔':'💧 ✕')}if(c.dataset&&c.dataset.mot){MOT()[c.dataset.mot]=c.checked;save();render()}});
addEventListener('hashchange',()=>{stView();if(mtJoinHash()||lgHash())return;if(hf&&location.hash!=='#test')hfEnd();scrollTo(0,0);render()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('sheet').classList.contains('on')&&$('sheet').querySelector('.scrim[data-close]')){unsheet();return}if((e.key==='Enter'||e.key===' ')&&e.target.matches('.lb[data-ed]')){e.preventDefault();editSheet(e.target.dataset.ed)}if(e.key==='Enter'&&e.target.id==='obN'){e.preventDefault();$('obN2').click()}});
document.addEventListener('click',async e=>{
 const lb=e.target.closest('.lb[data-ed]');if(lb)return editSheet(lb.dataset.ed);
 const sc=e.target.closest('[data-close]');if(sc)return unsheet();
 const b=e.target.closest('button');if(!b)return;const id=b.id,t=day(),d=b.dataset;crumb('tap '+(id||Object.keys(d).map(k=>k+'='+String(d[k]).slice(0,12)).join(',')||b.className.slice(0,20)));if(d.pltab){plTab=d.pltab;render();return}if(await gmClick(b,id,d))return;if(/^lg/.test(id)||Object.keys(d).some(k=>/^lg/.test(k))){if(await lgClick(id,d))return}
 if(id==='winHere'){WIN.f=true;winClaim();toast(L('winHere')+' ✔');return render()}if(id==='winX'){sessionStorage.setItem('padippu.instX','1');return render()}
 if(id==='rsBack'||id==='rsDone'){qz=null;return render()}if(id==='rsWeak'){startWeak();return}if(id==='rsRev'){const r=$('rvw');if(r)r.scrollIntoView({behavior:'smooth',block:'start'});return}if(id==='goBack'){location.hash='#today';return}
 if(id==='hlGo')return helpSheet();if(id==='hlSend')return helpSend();if(id==='hlTog'){st.settings.noLog=!st.settings.noLog;save();return render()}
 if(await hfClick(id,d))return;
 if(await mtClick(b,id,d))return;
 if(d.rep!=null)return repSheet(d.rep);if(id==='rSend')return sendRep(d.rid);if(id==='rCopy')return sendRep(d.rid,true);
 // onboarding
 if(d.oblang){ob.lang=d.oblang;return drawOb()}
 if(d.obgoal){ob.goal=+d.obgoal;return drawOb()}
 if(d.obexam){ob.exam=d.obexam;return drawOb()}
 if(d.obtpl){ob.tpl=d.obtpl;return drawOb()}
 if(d.obwon!=null){if($('obWS')){ob.wS=$('obWS').value||ob.wS;ob.wE=$('obWE').value||ob.wE}ob.wOn=d.obwon==='1';return drawOb()}
 if(d.obwn){if($('obWS')){ob.wS=$('obWS').value||ob.wS;ob.wE=$('obWE').value||ob.wE}ob.wN=+d.obwn;return drawOb()}
 if(id==='obN2'){if(!obCollect())return;if(ob.step===5)return obFinish();ob.step++;return drawOb()}
 if(id==='obB'){obCollect();ob.step--;return drawOb()}
 if(d.sm){st.settings.sm=d.sm;st.settings.sound=d.sm!=='mute';save();if(d.sm==='voice'){unlock();say(`${nmc()} நான் இப்படித்தான் பேசுவேன்.`,`${nmc()} this is how I will talk to you.`)}else if(d.sm==='beep'){unlock();beep()}if(ob)return drawOb();return render()}
 if(id==='nPerm')return askNotif();
 // general
 if(id==='lTa'||id==='lEn'){st.settings.lang=id==='lEn'?'en':'ta';save();return render()}
 if(id==='sit')return startSit();
 if(id==='inst'&&deferred){deferred.prompt();try{await deferred.userChoice}catch(_){}deferred=null;return render()}
 if(id==='sayT'||id==='tv'){unlock();const T=teacher();if(!say(T.l.join(' '),T.l.join(' '),true))toast('🔇');else if(!voiceFor(EN()?'en':'ta')&&!EN())toast(L('noVoice'));return}
 if(id==='showMiss')return missedReport(true);
 if(d.wn){st.settings.wN=+d.wn;save();render();return}
 if(id==='w1'){t.water++;save();render();return toast(L('niceWater')+t.water+' / '+waterSlots().length)}
 if(id==='plOk'){st.pledge=$('pl').value.trim();st.commitAt=dk();save();unsheet();render();return toast(L('committed'))}
 if((id==='lvGo'||id==='lvDrop')&&liveClick(id))return;
 if(/^c(Send|Back|Verify|Sync|Out|Later|Go)$/.test(id))return cloudClick(id);
 // updates
 if(id==='updNow')return applyUpd();
 // scheduled exams
 if(id==='xAdd'){exSheet();unsheet();gtX=true;tnv='b';if(location.hash!=='#test')location.hash='#test';render();return scrollTo(0,0)}if(d.xed)return exSheet(d.xed);
 if(id==='xPick'){xCollect();gtX=true;unsheet();tnv='b';if(location.hash!=='#test')location.hash='#test';render();return scrollTo(0,0)}
 if(id==='gtNext'){if(!GTS().length)return toast(L('gtNone'));gtX=false;tnv=null;render();scrollTo(0,0);return drawEx()}
 if(id==='gtRep'){const sel=GTS().slice();if(!sel.length)return toast(L('gtNone'));exSheet();unsheet();xe.sel=sel;xe.name=gtNm(sel);tnv=null;render();scrollTo(0,0);return drawEx()}if(d.xgo)return startExam(d.xgo);
 if(xe&&(d.xdq||d.xd!=null||d.xs!=null||d.xn||d.xsp||d.xr!=null)){xCollect();
  if(d.xdq)xe.days=d.xdq==='all'?[0,1,2,3,4,5,6]:[1,2,3,4,5];
  if(d.xd!=null){const i=+d.xd,k=xe.days.indexOf(i);k<0?xe.days.push(i):xe.days.splice(k,1);xe.days.sort()}
  if(d.xs!=null){if(d.xs==='all')xe.std=[];else{const v=+d.xs,k=xe.std.indexOf(v);k<0?xe.std.push(v):xe.std.splice(k,1)}}
  if(d.xn)xe.n=+d.xn;if(d.xsp)xe.sp=+d.xsp;if(d.xr!=null)xe.rem=+d.xr;return drawEx()}
 if(id==='xSave')return xSave();
 if(id==='xDel'&&xe){st.exams=st.exams.filter(x=>x.id!==xe.id);xe=null;save();unsheet();render();return toast(L('delAsk'))}
 if(id==='xTog'&&xe){xCollect();xe.on=!xe.on;return xSave()}
 if(id==='share')return share();
 // uploads
 if(id==='upOpen')return upSheet();if(d.ups!=null){upStd=+d.ups;document.querySelectorAll('[data-ups]').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.ups===upStd));return}
 if(id==='upGo')return upGo();if(id==='upSignIn'){unsheet();location.hash='#settings';return}if(id==='upRefresh'){toast(L('refresh')+'…');return fetchUps(true)}
 if(d.tone){MOT().tone=d.tone;save();render();const sc=scold([L('exDefName')]);unlock();return say(sc[0],sc[1],true)}
 // v2.9 focus
 if(id==='fltGo'){fOpen=!fOpen;return render()}
 if(id==='srchGo'){sOpen=!(sOpen||F.qq);if(!sOpen&&F.qq){F.qq='';saveLocal()}render();if(sOpen){const e=$('qq');e&&e.focus()}return}
 if(id==='plOpen')return pledgeSheet();
 // test filters
 if(d.fstd!=null){if(d.fstd==='all')F.std=[];else{const v=+d.fstd,k=F.std.indexOf(v);k<0?F.std.push(v):F.std.splice(k,1)}F.t=0;F.i=0;F.l='';save();return render()}
 if(d.ft!=null){F.t=+d.ft;F.i=0;F.l='';save();return render()}
 if(d.fi!=null){F.i=+d.fi;F.l='';save();return render()}
 if(d.fl!=null){F.l=d.fl;save();return render()}
 if(d.fs!=null){F.s=d.fs;save();return render()}
 if(d.fn!=null){F.n=+d.fn;save();return render()}
 if(d.fsp!=null){F.sp=+d.fsp;save();return render()}
 if(id==='fyRv'){startQuiz('rv');return scrollTo(0,0)}
 if(id==='pr'||id==='ex'||id==='wr'||id==='rv'||id==='bm'){startQuiz(id);return scrollTo(0,0)}
 if(id==='exAdd'){location.hash='#settings';return setTimeout(()=>{const c=$('sD');if(c){c.scrollIntoView({block:'center'});c.focus()}},80)}
 if(d.ts){st.settings.ts=d.ts;save();return render()}if(id==='tsGo'){const o=TSO;st.settings.ts=o[(o.indexOf(tsK())+1)%o.length];save();toast(L('tsT')+': '+L('ts'+tsK().toUpperCase()));return render()}
 if(id==='mkGo')return mkStart(!!d.mkp);if(id==='mkOpt')return mkOptSheet(false);
 if(d.mko!=null){MK().opt=d.mko==='1';save();unsheet();const r=MK().r[mkWk()];if(r&&MK().opt){r.pend=r.pend||(r.beat==null&&r.total==null?1:0);mkSync(mkWk(),1)}if(d.then)return mkStart(false);return render()}
 if(id==='gsGo'){tnv=null;gsv='p';render();return scrollTo(0,0)}if(id==='caGo'){tnv=null;gsv='ca';render();return scrollTo(0,0)}if(d.gsk)return gsStart('k',d.gsk);if(id==='gsBack'){gsv=null;render();return scrollTo(0,0)}if(id==='gsLang')return gsSwap();if(d.gsv){gsv=d.gsv;render();return scrollTo(0,0)}if(d.gsp)return szSheet('gs','p',d.gsp);if(d.gsu)return szSheet('gs','u',d.gsu);if(d.gsf)return szSheet('gs','f',d.gsf);if(d.gss)return szSheet('gs','s',d.gss);if(d.ssd){ssStd=d.ssd;ssSub=null;return render()}if(d.ssb){ssSub=d.ssb;return render()}if(id==='ssTa'){tnv=null;gsv=null;fOpen=true;render();const e=document.querySelector('.fsum');if(e)e.scrollIntoView({block:'start'});return toast(L('ssTaH'))}if(id==='ssGo'){tnv=null;gsv='s';render();return scrollTo(0,0)}if(d.gsw)return gsStart('w',d.gsw);if(d.gsc)return gsStart('c',d.gsc);
 if(d.qk)return quick(+d.qk);if(id==='suAll'){suAll=true;return render()}
 if(id==='more1'&&qz&&qz.again){const a=qz.again,keep=qz.xname;qz=null;if(a.k==='qk')return quick(a.n);if(a.k==='gt')return gtStart('pr');return startQuiz(a.m)}
 if(id==='gtGo'){gtX=false;tnv='b';render();return scrollTo(0,0)}if(id==='tnGo'){tnv='ex';render();return scrollTo(0,0)}if(id==='xbGo'){tnv='xb';render();return scrollTo(0,0)}if(id==='tnBack'){if(gtX){gtX=false;if(xe&&!xe._new){tnv=null;render();return drawEx()}xe=null}tnv=null;render();return scrollTo(0,0)}if(d.tnv){if(d.tnv==='tpb'){tnv='b';gtTab='t'}else tnv=d.tnv;render();return scrollTo(0,0)}
 if(d.att!=null)return attSheet(d.att,d.attn);
 if(d.gttab){gtTab=d.gttab;return render()}if(d.gtstd){gtStd=+d.gtstd;return render()}
 if(d.gtc){const [a,t]=d.gtc.split('.').map(Number),ks=iyalsOf(a,t).map(i=>'c:'+a+'.'+t+'.'+i),cur=GTS(),all=ks.every(k=>cur.includes(k));setGT(all?cur.filter(k=>!ks.includes(k)):[...new Set(cur.concat(ks))]);save();return render()}
 if(d.gts){const a=GTS(),k=a.indexOf(d.gts);k<0?a.push(d.gts):a.splice(k,1);save();return render()}
 if(d.gtu!=null){const ids=TN.gt.filter(t=>t.u===+d.gtu).map(t=>t.id),a=GTS(),all=ids.every(i=>a.includes(i));setGT(all?a.filter(i=>!ids.includes(i)):[...new Set(a.concat(ids))]);save();return render()}
 if(d.gtq){const cnt=gtCnt();setGT(d.gtq==='top'?[...new Set(GTS().filter(k=>/^[pc]:/.test(k)).concat(TN.gt.filter(t=>t.u>0&&t.u<7).sort((a,b)=>cnt[b.id]-cnt[a.id]).slice(0,6).map(t=>t.id)))]:[]);save();return render()}
 if(id==='gtPr'||id==='gtEx')return gtStart(id==='gtPr'?'pr':'ex');
 if(d.tnp)return szSheet('tn','p',d.tnp);if(d.tnt)return szSheet('tn','t',d.tnt);if(d.szs!=null&&szAt)return szSheet(szAt[0],szAt[1],szAt[2],+d.szs);if(d.szgo)return szGo(d.szgo);
 if(id==='rvGo'){location.hash='#test';startQuiz('rv');return scrollTo(0,0)}
 if(d.mstd!=null){F.std=[+d.mstd];F.t=0;F.i=0;F.l='';save();render();return scrollTo(0,0)}
 if(d.mi){const[s1,t,i]=d.mi.split('|').map(Number);F.std=[s1];F.t=t;F.i=i;F.l='';save();render();return scrollTo(0,0)}
 if(id==='shareApp')return shareApp();
 if(id==='bmGo'&&qz&&!qz.done){bmToggle(qz.items[qz.i].q.id);return render()}if(d.bm!=null){bmToggle(d.bm);return render()}
 if(d.rvf!=null&&qz){qz.rvf=d.rvf;return render()}
 if(id==='mapGo'&&qz)return mapSheet();if(d.qj!=null&&qz&&!qz.done){unsheet();qz.i=+d.qj;scrollTo(0,0);return render()}
 if(id==='exSub'&&qz&&!qz.done){unsheet();finish();return scrollTo(0,0)}if(id==='exLeave'&&qz&&!qz.done){unsheet();stQuiz(qz,false);qz=null;return render()}
 if(d.o!=null&&qz){const it=qz.items[qz.i];if(qz.mode!=='ex'&&it.pick!=null)return;it.pick=+d.o;if(qz.gm)gmPick(it);render();
  // v2.31 exam: answers show only at the end, so move on by itself (users: like Nithra; no extra Next tap). Last question stays.
  if(qz.mode==='ex'&&!qz.gm&&!window.PADIPPU_NOAUTO&&qz.i<qz.items.length-1){const z=qz,i=z.i;setTimeout(()=>{if(qz===z&&!z.done&&z.i===i){z.i++;render();scrollTo(0,0)}},350)}return}
 if(id==='nx'){if(qz.mode!=='ex'&&qz.items[qz.i].pick==null)return;qz.i++;scrollTo(0,0);return render()}if(id==='prev'){qz.i--;return render()}
 if(id==='fin'){unsheet();finish();return scrollTo(0,0)}if(id==='quit'&&qz&&!qz.done&&(qz.items.some(x=>x.pick!=null)||qz.mk))return exitSheet();if(id==='quit'||id==='again'){qz=null;return render()}
 // schedule
 if(d.dn){const k=d.dn,i=t.done.indexOf(k);i<0?t.done.push(k):t.done.splice(i,1);save();return render()}
 if(d.ed)return editSheet(d.ed);
 if(d.step){const el=$('et');if(el)el.value=fromM(toM(el.value||'08:00')+ +d.step);return}
 if(d.shift){const m=+d.shift;st.sched.forEach(s=>s.t=fromM(toM(s.t)+m));save();render();return toast(L('shifted',{m:(m>0?'+':'')+m}))}
 if(id==='tplOpen'){sheet(`<div class="scrim" data-close="1"></div><div class="panel" role="dialog" aria-modal="true"><div class="in"><div class="grab"></div><h2 style="margin-bottom:6px">${L('tplBtn')}</h2><p class="mute" style="margin-bottom:14px">${L('tplAsk')}</p>${tplSheet()}</div></div>`);return}
 if(d.tpl){st.settings.tpl=d.tpl;st.sched=mkSched(d.tpl);save();unsheet();render();return toast(L('tplDone'))}
 if(id==='add'){const tt=$('nt').value,l=$('nl').value.trim();if(!tt||!l)return toast(L('needBoth'));st.sched.push({id:'x'+Date.now().toString(36),t:tt,l});save();render();return toast(L('added'))}
 // settings
 if(id==='wkX'){st.wkSeen=wkEnd();save();return render()}
 if(id==='wkSh')return wkShare();
 if(id==='sv'){const s=st.settings;s.name=$('sN').value.trim();if(meId()&&asStudent().length&&s.name!==(asStudent()[0].student_name||''))rpc('lb_set_name',{p_name:s.name}).then(()=>mtLoad(true)).catch(()=>{});s.goal=Math.max(10,+$('sG').value||60);s.exam=$('sE').value.trim();s.examDate=$('sD').value;if($('wS')){s.wS=$('wS').value||'07:00';s.wE=$('wE').value||'21:00';s.wN=Math.max(1,Math.min(20,Math.round(+$('wN').value)||8))}if($('sB'))MOT().buddy=$('sB').value.trim();save();fetchUps(true);render();return toast(L('saved'))}
 if(id==='ics')return downloadIcs();
 if(id==='reOb')return showOb();
 if(id==='bkOut')return backup();if(id==='bkIn')return $('bkFile').click();
});

/* ---------- Lazy part (v2.29.0): rarely used screens live in extra.js and load only when first opened ----------
   (Play/Kolam game, league, mentors, hands-free). They reach this file's names through X (built when extra.js arrives).
   The stubs below stand in until then; a screen shows a short "Loading…" and redraws itself once the file is here. */
let XC=null,XP=null;
const mkX=()=>({$, C, CLOUD, EN, F, GM, GMGOALS, GMN, HF, KOLAM, L, LG, LGB, LGN, MT, RATES, SR, VPATH, ans, asMentor, asStudent, cloudCard, cloudOn, dk, ensureStds, esc, finish, fmtD, gmB, gmSb, gmSeq, gmSnd, gmToday, gmUnits, hfR, ic, inStd, isLoaded, isOk, kindOk, lgKolam, lgNm, lgPts, lgSync, linkName, loadGS, loadTN, meId, mkQz, mkWk, mtAlerts, mtLoad, norm, num, pool, qMeta, rLbl, render, rnd, rpc, rvList, save, saveLocal, sbFetch, sbFresh, sheet, shuffle, srsMark, sudar, synth, toast, top, unlock, unsheet, vQ, vResult, voiceFor, wkOfDay, get GS(){return GS}, set GS(v){GS=v}, get Q(){return Q}, set Q(v){Q=v}, get TN(){return TN}, set TN(v){TN=v}, get ac(){return ac}, set ac(v){ac=v}, get hf(){return hf}, set hf(v){hf=v}, get plTab(){return plTab}, set plTab(v){plTab=v}, get qz(){return qz}, set qz(v){qz=v}, get st(){return st}, set st(v){st=v}});
window.LB_CHUNK=(n,f)=>{if(n==='extra'&&!XC)XC=f(mkX())};
function needX(){return XP||(XP=new Promise((ok,no)=>{const s=document.createElement('script');s.src='extra.js?v='+APPV;s.onload=()=>XC?ok(XC):no(new Error('extra.js'));s.onerror=()=>{XP=null;s.remove();no(new Error('extra.js'))};document.head.appendChild(s)}))}
function xWait(){needX().then(()=>render(),()=>toast(L('xErr')));return `<div class="view"><p class="mute" id="xLoad">${L('loading')}</p></div>`}
function gmClick(...a){return XC?XC.gmClick(...a):needX().then(c=>c.gmClick(...a))}
function gmPick(...a){return XC?XC.gmPick(...a):needX().then(c=>c.gmPick(...a))}
function hfClick(...a){return XC?XC.hfClick(...a):needX().then(c=>c.hfClick(...a))}
function hfEnd(...a){if(XC)return XC.hfEnd(...a)}
function hfStatus(...a){if(XC)return XC.hfStatus(...a)}
function hfWake(...a){if(XC)return XC.hfWake(...a)}
function lgClick(...a){return XC?XC.lgClick(...a):needX().then(c=>c.lgClick(...a))}
function mtClick(...a){return XC?XC.mtClick(...a):needX().then(c=>c.mtClick(...a))}
function vGmRes(...a){return XC?XC.vGmRes(...a):xWait()}
function vHF(...a){return XC?XC.vHF(...a):xWait()}
function vMentors(...a){return XC?XC.vMentors(...a):xWait()}
function vPlay(...a){return XC?XC.vPlay(...a):xWait()}
function vTeach(...a){return XC?XC.vTeach(...a):xWait()}

/* ---------- Start ---------- */
const resumed=snapLoad();
save();render();if(tm)drawTimer(true);if(resumed)setTimeout(()=>toast(L('resumed')),400);
if(resumed&&st.live)liveOwn=true;   // the update snapshot already restored this test
/* iPhone: after the keyboard closes, fixed bars can stay stuck where the keyboard was (owner's screenshot, v2.38.42).
   Hide the bottom bar while the keyboard is up, and nudge the page once it closes so iOS puts fixed bars back. */
(()=>{const vv=window.visualViewport;if(!vv)return;let up=false;const fix=()=>{const kb=vv.height<innerHeight*0.78;
 if(kb!==up){up=kb;document.documentElement.classList.toggle('kb',kb);if(!kb)setTimeout(()=>{scrollBy(0,1);scrollBy(0,-1)},60)}};
 vv.addEventListener('resize',fix);document.addEventListener('focusout',()=>setTimeout(()=>{fix();if(!up){scrollBy(0,1);scrollBy(0,-1)}},120))})();
if(!st.settings.ob)showOb();else if(!resumed&&!liveOffer())setTimeout(()=>missedReport(),900);
whatsNew();setTimeout(()=>syncNow(),2000);setInterval(()=>{if(C().dirty)syncNow()},5*60e3);try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}   // ask the browser not to evict our data
setTimeout(()=>fetchUps(),3000);setInterval(()=>fetchUps(),3*3600e3);
mtJoinHash();lgHash();setTimeout(()=>mtLoad(),2500);setTimeout(()=>needX().catch(()=>{}),4000);   // the lazy screens (extra.js) arrive quietly once the first screen is up
setInterval(()=>mtLoad(),15*60e3);
if('serviceWorker' in navigator&&location.protocol!=='file:'){
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(reloading)location.reload()});
 navigator.serviceWorker.register('sw.js').then(reg=>{regPeriodic();
  const watch=w=>w&&w.addEventListener('statechange',()=>{if(w.state==='installed'&&navigator.serviceWorker.controller)showUpd(w)});
  if(reg.waiting&&navigator.serviceWorker.controller)showUpd(reg.waiting);
  reg.addEventListener('updatefound',()=>watch(reg.installing));
  const chk=()=>{if(navigator.onLine)reg.update().catch(()=>{})};setInterval(chk,30*60e3);document.addEventListener('visibilitychange',()=>{if(!document.hidden)chk()})}).catch(e=>logIt('warn','sw','register failed: '+(e&&e.message)))}
})();
