/* Service worker: makes the app work fully offline after the first visit.
   On every deploy bump VERSION here AND "sw"/"v" in version.json – installed apps then show “Update available”. */
const VERSION='padippu-v2.40.0';
const ASSETS=['./','index.html','app.js','extra.js','icons/logo-68.png','manifest.json','terms.html','fonts/fonts.css',  'fonts/Catamaran-latin-2.woff2',  'fonts/Catamaran-latin-ext-1.woff2',  'fonts/Catamaran-tamil-0.woff2',  'fonts/Inter-latin-4.woff2',  'fonts/Inter-latin-ext-3.woff2',  'fonts/NotoSansTamil-latin-7.woff2',  'fonts/NotoSansTamil-latin-ext-6.woff2',  'fonts/NotoSansTamil-tamil-5.woff2',
  'icons/icon-192.png','icons/icon-512.png','icons/maskable-512.png','icons/apple-touch-icon.png','icons/badge-96.png'];
/* Install: cache the app (app.js, extra.js = lazy screens) + every question file. cache:'no-cache' asks the server whether a file changed (ETag),
   so unchanged files (most question banks, fonts, icons) come back as a tiny 304 instead of a full download on every update.
   Question files = those listed in questions/index.json. Do NOT activate on our own:
   the open app shows an “Update now” button that sends 'skip' (a cold start also activates it). */
self.addEventListener('install',e=>{const fresh=u=>new Request(u,{cache:'no-cache'});e.waitUntil(caches.open(VERSION).then(async c=>{await c.addAll(ASSETS.map(fresh));
  /* question files are no longer pre-cached here: the app reads them from the database and keeps its own copy (padippu-q) */}))});
self.addEventListener('message',e=>{if(e.data==='skip')self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION&&k!=='padippu-state'&&k!=='padippu-q').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
/* Cache first (instant + offline). A version's files never change; new files arrive with the next VERSION.
   version.json always goes to the network – it is how the app learns that an update exists. */
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin||u.pathname.endsWith('/version.json')||/\/admin(\.html|\.js)?$/.test(u.pathname))return;   // support console: always live, never cached
  const key=r.mode==='navigate'?'index.html':r;
  /* current affairs change every day: network first, the cached copy only when offline */
  if(u.pathname.endsWith('/questions/ca.json'))return e.respondWith(caches.open(VERSION).then(c=>fetch(r,{cache:'no-cache'}).then(res=>{if(res.ok)c.put(key,res.clone());return res}).catch(()=>c.match(key,{ignoreSearch:true}).then(h=>h||new Response('',{status:504})))));
  e.respondWith(caches.open(VERSION).then(async c=>{const hit=await c.match(key,{ignoreSearch:true});if(hit)return hit;
    const res=await fetch(r).catch(()=>null);if(res&&res.ok&&res.type==='basic')c.put(key,res.clone());
    return res||(r.mode==='navigate'?c.match('index.html'):new Response('',{status:504}))}))});
/* Best effort, Android Chrome only, installed app: roughly hourly check that nags about missed water/tasks while the app is closed. */
self.addEventListener('periodicsync',e=>{if(e.tag==='padippu-nag')e.waitUntil(Promise.all([nag(),chkUpdate()]))});
async function chkUpdate(){try{const v=await (await fetch('version.json',{cache:'no-store'})).json();if(!v.sw||v.sw===VERSION)return;
  const s=await (await (await caches.open('padippu-state')).match('state.json'))?.json().catch(()=>({}))||{};const en=s.lang==='en';
  await self.registration.update();await self.registration.showNotification(en?'A new version is available':'புதிய பதிப்பு வந்திருக்கு',{body:(v.notes&&(en?v.notes.en:v.notes.ta))||'',tag:'padippu-upd',icon:'icons/icon-192.png',badge:'icons/badge-96.png',data:{url:'./'}})}catch(e){}}
async function nag(){const c=await caches.open('padippu-state'),r=await c.match('state.json');if(!r)return;const s=await r.json();
  const d=new Date(),p=n=>String(n).padStart(2,'0'),today=d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate()),now=d.getHours()*60+d.getMinutes(),m=t=>{const[a,b]=t.split(':').map(Number);return a*60+b};
  const water=s.date===today?s.water:0,done=s.date===today;
  const passed=(s.slots||[]).filter(t=>m(t)<now-10).length,w=Math.max(0,passed-water);
  const tasks=(s.sched||[]).filter(x=>m(x.t)<now-10&&!(done&&x.done)).map(x=>x.l);
  const ex=(s.exams||[]).filter(x=>m(x.t)<now-30&&!(done&&x.done)).map(x=>x.t+' '+x.l);
  if(!w&&!tasks.length&&!ex.length)return;const en=s.lang==='en',nm=s.name?s.name+', ':'';
  const title=ex.length?(en?nm+'you did not take your exam! ✍':nm+'தேர்வு எழுதல! ✍'):en?nm+(w?'you did not drink water! 💧':'you have pending work!'):nm+(w?'தண்ணி குடிக்கல! 💧':'வேலை பாக்கி இருக்கு!');
  const body=[ex.length?(en?'Exam: ':'தேர்வு: ')+ex.join(', '):'',w?(en?w+' glasses missed.':w+' தடவை தண்ணி குடிக்கல.'):'',tasks.length?(en?'Not done: ':'முடிக்கல: ')+tasks.slice(0,3).join(', '):''].filter(Boolean).join(' ');
  await self.registration.showNotification(title,{body,tag:'padippu-nag',renotify:true,icon:'icons/icon-192.png',badge:'icons/badge-96.png',vibrate:s.sm==='mute'?[]:[400,200,400,200,400],data:{url:'./'}})}
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs){if('focus' in c)return c.focus()}return self.clients.openWindow('./')}))});
