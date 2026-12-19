// Faster first load (v2.29.0): rarely used screens (Play/Kolam, league, mentors, hands-free) live in extra.js
// and load only when needed; the first screen needs only app.js. The service worker keeps extra.js for offline,
// and an update asks "changed?" (ETag) so unchanged question files are not downloaded again.
// Uses a real local server (service workers need http://localhost or https) with ETag/304 like GitHub Pages.
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const DIR=process.env.APP_DIR||process.cwd();const MT={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.css':'text/css','.woff2':'font/woff2','.png':'image/png'};
let SWV=null;const hits=[];
const srv=http.createServer((q,r)=>{let f=decodeURIComponent(q.url.split('?')[0]);if(f.endsWith('/'))f+='index.html';const fp=path.join(DIR,f);if(!fp.startsWith(DIR)||!fs.existsSync(fp)){r.writeHead(404);return r.end()}
 let body=fs.readFileSync(fp);if(SWV&&f==='/sw.js')body=Buffer.from(body.toString().replace(/padippu-v[\d.]+/,SWV));
 const et='"'+crypto.createHash('md5').update(body).digest('hex')+'"';const h={'content-type':MT[path.extname(fp)]||'application/octet-stream',etag:et,'cache-control':'max-age=600'};
 if(q.headers['if-none-match']===et){hits.push([f,304]);r.writeHead(304,h);return r.end()}
 hits.push([f,200]);r.writeHead(200,h);r.end(body)});
srv.listen(0,async()=>{const U='http://localhost:'+srv.address().port;const b=await chromium.launch();let fails=0;const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};
 const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'allow'});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));const pageReq=[];p.on('request',r=>{if(!r.serviceWorker())pageReq.push(new URL(r.url()).pathname)});
 await p.addInitScript(()=>{if(!localStorage['padippu.v1'])localStorage['padippu.v1']=JSON.stringify({settings:{name:'T',lang:'ta',ob:true,sm:'mute'},sched:[],obAt:'2026-01-01T00:00',filt:{std:[6]}})});
 const app=fs.readFileSync(path.join(DIR,'app.js'),'utf8');
 ok(!/function vPlay\(\)\{\s*const|function gmKolam|const vMentors=|function vLeague\(\)\{[^r]/.test(app)&&/function vPlay\(\.\.\.a\)/.test(app),'app.js holds only stubs for the lazy screens');
 ok(fs.existsSync(path.join(DIR,'extra.js'))&&/LB_CHUNK\('extra'/.test(fs.readFileSync(path.join(DIR,'extra.js'),'utf8')),'extra.js exists and registers itself');
 ok(/'extra\.js'/.test(fs.readFileSync(path.join(DIR,'sw.js'),'utf8')),'service worker caches extra.js');
 await p.goto(U+'/');await p.waitForSelector('.view');
 const first=[...pageReq];ok(!first.includes('/extra.js'),'first screen shows without extra.js (page requests: '+first.length+')');
 ok((await p.$$eval('img.logo',a=>a.map(i=>i.getAttribute('src')))).every(s=>s==='icons/logo-68.png'),'small logo image on the first screen');
 await p.waitForTimeout(5000);ok(pageReq.includes('/extra.js'),'extra.js arrives quietly after the first screen');
 // open Play: works (chunk present)
 await p.evaluate(()=>location.hash='#play');await p.waitForTimeout(600);
 ok(!(await p.$('#xLoad'))&&(await p.textContent('#app')).length>50,'Play screen opens');
 // fresh page, straight to #play before extra.js is loaded: shows Loading… then the real screen
 const p2=await ctx.newPage();p2.on('pageerror',e=>errs.push(e.message));await p2.route('**/extra.js*',async r=>{await new Promise(z=>setTimeout(z,800));r.continue()});
 await p2.goto(U+'/#play');await p2.waitForTimeout(150);const ld=await p2.$('#xLoad');await p2.waitForTimeout(1500);
 ok(!(await p2.$('#xLoad')),'deep link #play: "Loading…" replaced by the Play screen'+(ld?' (seen)':' (cached, not seen)'));await p2.close();
 // brand-new visitor (no service worker yet) opening #play: "Loading…", then the Play screen
 {const c2=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});const q=await c2.newPage();q.on('pageerror',e=>errs.push(e.message));
  await q.addInitScript(()=>{localStorage['padippu.v1']=JSON.stringify({settings:{name:'T',lang:'en',ob:true,sm:'mute'},sched:[],obAt:'2026-01-01T00:00',filt:{std:[6]}})});
  await q.route(u=>u.pathname==='/extra.js',async r=>{await new Promise(z=>setTimeout(z,900));r.continue()});
  await q.goto(U+'/#play',{waitUntil:'domcontentloaded'});await q.waitForSelector('#xLoad',{timeout:800}).catch(()=>{});const t=await q.$eval('#xLoad',e=>e.textContent).catch(()=>'');
  ok(t==='Loading…','new visitor: short "Loading…" while extra.js arrives '+JSON.stringify(t||(await q.textContent('#app')).slice(0,120)));await q.waitForTimeout(1500);
  ok(!(await q.$('#xLoad'))&&(await q.textContent('#app')).length>50,'new visitor: Play screen replaces it');
  await c2.close()}
 // offline after first visit, including a lazy screen
 await p.evaluate(async()=>{await navigator.serviceWorker.ready});await p.waitForTimeout(1500);
 await ctx.setOffline(true);const p3=await ctx.newPage();p3.on('pageerror',e=>errs.push(e.message));
 await p3.goto(U+'/');await p3.waitForSelector('.view');ok(true,'offline: app opens from the service worker');
 await p3.evaluate(()=>location.hash='#play');await p3.waitForTimeout(800);ok(!(await p3.$('#xLoad'))&&!(await p3.textContent('#app')).includes('ஏற்ற முடியவில்லை'),'offline: Play screen (extra.js) works');
 await p3.evaluate(()=>location.hash='#mentors');await p3.waitForTimeout(500);ok(!(await p3.$('#xLoad')),'offline: mentors screen works');
 await p3.close();await ctx.setOffline(false);
 // update: new SW version; unchanged question files come back as 304, not full downloads
 hits.length=0;SWV='padippu-v9.9.9';await p.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();await r.update()});
 await p.waitForTimeout(4000);const q=hits.filter(x=>/^\/questions\/(?!index)/.test(x[0]));
 ok(q.length>0&&q.every(x=>x[1]===304),'update: question files revalidated (304), not downloaded again: '+q.length+' files');
 ok(errs.length===0,'no page errors '+JSON.stringify(errs));
 await b.close();srv.close();console.log(fails?`FAILED ${fails}`:'ALL OK');process.exit(fails?1:0)});
