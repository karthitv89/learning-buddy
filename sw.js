/* Service worker: makes the app work fully offline after the first visit. Bump VERSION on every deploy. */
const VERSION='padippu-v2.0.1';
const ASSETS=['./','index.html','app.js','questions.json','manifest.json','fonts/fonts.css',  'fonts/Catamaran-latin-2.woff2',  'fonts/Catamaran-latin-ext-1.woff2',  'fonts/Catamaran-tamil-0.woff2',  'fonts/Inter-latin-4.woff2',  'fonts/Inter-latin-ext-3.woff2',  'fonts/NotoSansTamil-latin-7.woff2',  'fonts/NotoSansTamil-latin-ext-6.woff2',  'fonts/NotoSansTamil-tamil-5.woff2',
  'icons/icon-192.png','icons/icon-512.png','icons/maskable-512.png','icons/apple-touch-icon.png','icons/badge-96.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION&&k!=='padippu-state').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
/* Cache first (instant + offline), then refresh the cache in the background so the next open gets updates. */
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin)return;
  const key=r.mode==='navigate'?'index.html':r;
  e.respondWith(caches.open(VERSION).then(async c=>{const hit=await c.match(key,{ignoreSearch:true});
    const net=fetch(r).then(res=>{if(res&&res.ok&&res.type==='basic')c.put(key,res.clone());return res}).catch(()=>null);
    if(hit){e.waitUntil(net);return hit}const res=await net;return res||(r.mode==='navigate'?c.match('index.html'):new Response('',{status:504}))}))});
/* Best effort, Android Chrome only, installed app: roughly hourly check that nags about missed water/tasks while the app is closed. */
self.addEventListener('periodicsync',e=>{if(e.tag==='padippu-nag')e.waitUntil(nag())});
async function nag(){const c=await caches.open('padippu-state'),r=await c.match('state.json');if(!r)return;const s=await r.json();
  const d=new Date(),p=n=>String(n).padStart(2,'0'),today=d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate()),now=d.getHours()*60+d.getMinutes(),m=t=>{const[a,b]=t.split(':').map(Number);return a*60+b};
  const water=s.date===today?s.water:0,done=s.date===today;
  const passed=(s.slots||[]).filter(t=>m(t)<now-10).length,w=Math.max(0,passed-water);
  const tasks=(s.sched||[]).filter(x=>m(x.t)<now-10&&!(done&&x.done)).map(x=>x.l);
  if(!w&&!tasks.length)return;const en=s.lang==='en',nm=s.name?s.name+', ':'';
  const title=en?nm+(w?'you did not drink water! 💧':'you have pending work!'):nm+(w?'தண்ணி குடிக்கல! 💧':'வேலை பாக்கி இருக்கு!');
  const body=[w?(en?w+' glasses missed.':w+' தடவை தண்ணி குடிக்கல.'):'',tasks.length?(en?'Not done: ':'முடிக்கல: ')+tasks.slice(0,3).join(', '):''].filter(Boolean).join(' ');
  await self.registration.showNotification(title,{body,tag:'padippu-nag',renotify:true,icon:'icons/icon-192.png',badge:'icons/badge-96.png',vibrate:s.sm==='mute'?[]:[400,200,400,200,400],data:{url:'./'}})}
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs){if('focus' in c)return c.focus()}return self.clients.openWindow('./')}))});
