const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const MT={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.css':'text/css','.woff2':'font/woff2','.png':'image/png'};const U='https://padippu.test';
(async()=>{const b=await chromium.launch();for(const scheme of ['light','dark']){const ctx=await b.newContext({viewport:{width:390,height:844},colorScheme:scheme,ignoreHTTPSErrors:true,serviceWorkers:'block'});const loads=[];
await ctx.route(U+'/**',r=>{let f=new URL(r.request().url()).pathname;if(f.endsWith('/'))f+='index.html';if(f.startsWith('/questions/'))loads.push(f.slice(11));const fp=path.join(process.env.APP_DIR||process.cwd(),f);if(!fs.existsSync(fp))return r.fulfill({status:404,body:''});r.fulfill({status:200,contentType:MT[path.extname(fp)]||'application/octet-stream',body:fs.readFileSync(fp)})});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{if(!localStorage['padippu.v1'])localStorage['padippu.v1']=JSON.stringify({qv:2,idv:3,settings:{name:'T',lang:'ta',ob:true,sm:'mute'},obAt:'2026-01-01T00:00',wrong:{'6-1':1,'10-5':2},filt:{std:[10]}})});
await p.goto(U+'/#today');await p.waitForTimeout(1200);if(await p.$('#mOk'))await p.click('#mOk');
console.log(scheme,'loaded on Today:',loads.join(','),'| revision card:',!!(await p.$('#rvGo')));
await p.click('#rvGo');await p.waitForTimeout(800);console.log('rv quiz count:',await p.textContent('.qtop .chip'),'loaded:',loads.join(','));
for(let i=0;i<5;i++){await p.click('[data-o="0"]');const f=await p.$('#fin');if(f){await f.click();break}await p.click('#nx')}
await p.waitForTimeout(300);await p.click('#again');await p.waitForTimeout(500);
// practice 10 Qs in std 10 to build mastery
await p.click('#pr');await p.waitForTimeout(300);for(let i=0;i<10;i++){await p.click('[data-o="1"]');await p.waitForTimeout(50);const c=await p.$('.fb #nx');if(c)await c.click();else break}
await p.click('#quit').then(async()=>{await p.waitForTimeout(150);const x=await p.$('#exSub');if(x)await x.click()});await p.waitForTimeout(300);await p.click('#again');await p.waitForTimeout(400);
console.log('mastery rows:',(await p.$$eval('.mrow',a=>a.map(x=>x.textContent.replace(/\s+/g,' ')))).slice(0,4).join(' / '));
console.log('srs:',await p.evaluate(()=>JSON.stringify(JSON.parse(localStorage['padippu.v1']).srs).slice(0,150)));
await p.screenshot({path:'/tmp/padippu-shots/'+scheme+'-mastery.png',fullPage:true});
await (async()=>{if(!(await p.$('[data-fstd]')))await p.click('#fltGo')})();await p.click('[data-fstd="all"]');await p.waitForTimeout(1500);console.log('after All:',loads.length,'files; std-level rows',(await p.$$('.mrow')).length);
await p.goto(U+'/#settings');await p.waitForTimeout(400);console.log('share btn:',!!(await p.$('#shareApp')));
console.log(scheme,'errors',errs);await ctx.close()}await b.close()})().catch(e=>{console.error(e);process.exit(1)});
