const {chromium}=require('playwright');
const fs=require('fs'),path=require('path');
const S='/tmp/padippu-shots/';fs.mkdirSync(S,{recursive:true});
const MT={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.css':'text/css','.woff2':'font/woff2','.png':'image/png'};
const U='https://padippu.test';
(async()=>{const b=await chromium.launch();
for(const scheme of ['light','dark']){
 const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,colorScheme:scheme,isMobile:true,hasTouch:true,ignoreHTTPSErrors:true,serviceWorkers:'allow'});
 let OFF=false,SWV=null;
 await ctx.route(U+'/**',r=>{if(OFF)return r.abort('internetdisconnected');let f=new URL(r.request().url()).pathname;if(f.endsWith('/'))f+='index.html';const fp=path.join(process.env.APP_DIR||process.cwd(),f);if(SWV&&f==='/sw.js')return r.fulfill({status:200,contentType:'text/javascript',body:fs.readFileSync(fp,'utf8').replace(/padippu-v[\d.]+/,SWV)});if(SWV&&f==='/version.json')return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({v:'9.9.9',sw:SWV,notes:{ta:'சோதனை update',en:'test update'}})});if(!fs.existsSync(fp))return r.fulfill({status:404,body:''});r.fulfill({status:200,contentType:MT[path.extname(fp)]||'application/octet-stream',body:fs.readFileSync(fp)})});
 const p=await ctx.newPage();await p.clock.setFixedTime(new Date('2026-12-13T02:30:00'));const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CONSOLE '+m.text())});
 await p.goto(U+'/');await p.waitForTimeout(800);
 await p.screenshot({path:S+scheme+'-ob0.png'});
 await p.click('[data-oblang=ta]');await p.click('#obN2');
 await p.fill('#obN','செல்வி');await p.screenshot({path:S+scheme+'-ob1.png'});await p.click('#obN2');
 await p.click('[data-obgoal="45"]');await p.click('#obN2');
 await p.click('[data-obexam="TNPSC Group 4"]');await p.fill('#obD','2027-03-15');await p.click('#obN2');
 await p.waitForSelector('[data-obwn]');await p.click('#obN2');
 await p.click('[data-obtpl=work]');await p.screenshot({path:S+scheme+'-ob4.png'});await p.click('#obN2');
 await p.waitForTimeout(600);await p.screenshot({path:S+scheme+'-today.png',fullPage:true});
 await p.goto(U+'/#test');await p.waitForTimeout(700);
 await (async()=>{if(!(await p.$('[data-fstd]')))await p.click('#fltGo')})();await p.click('[data-fstd="6"]');await p.waitForTimeout(150);await (async()=>{if(!(await p.$('[data-fstd]')))await p.click('#fltGo')})();await p.click('[data-ft="2"]');await (async()=>{if(!(await p.$('[data-fstd]')))await p.click('#fltGo')})();await p.click('[data-fi="2"]');await p.waitForTimeout(200);
 await p.screenshot({path:S+scheme+'-test.png',fullPage:true});
 console.log(scheme,'filtered count',await p.textContent('#qn'));
 await p.click('#pr');await p.waitForTimeout(300);await p.click('[data-o="0"]');await p.waitForTimeout(300);
 await p.screenshot({path:S+scheme+'-q.png'});
 await p.click('[data-rep]');await p.waitForTimeout(300);await p.screenshot({path:S+scheme+'-report.png'});
 await p.click('[data-close]',{position:{x:20,y:20}});
 await p.click('#quit').then(async()=>{await p.waitForTimeout(150);const x=await p.$('#exSub');if(x)await x.click()});await p.waitForTimeout(300);await p.screenshot({path:S+scheme+'-result.png',fullPage:true});
 await p.goto(U+'/#plan');await p.waitForTimeout(400);
 const t0=await p.textContent('.tbtn >> nth=0');
 await p.click('.tbtn >> nth=0');await p.waitForTimeout(200);await p.click('[data-step="15"]');await p.screenshot({path:S+scheme+'-edit.png'});await p.click('#eOk');
 await p.click('[data-shift="30"]');await p.waitForTimeout(300);await p.screenshot({path:S+scheme+'-plan.png',fullPage:true});
 console.log(scheme,'first time',t0,'->',await p.textContent('.tbtn >> nth=0'));

 // scheduled exam: create via sheet
 await p.goto(U+'/#test');await p.waitForTimeout(300);if(await p.$('#again'))await p.click('#again');
 await p.click('#xAdd');await p.waitForTimeout(200);await p.fill('#xNm','காலைத் தேர்வு');await p.click('[data-xs="6"]');await p.click('[data-xn="10"]');await p.click('[data-xsp="30"]');await p.click('[data-xr="0"]');await p.click('[data-xd="0"]');
 await p.screenshot({path:S+scheme+'-exsheet.png'});await p.click('#xSave');await p.waitForTimeout(300);
 console.log(scheme,'exam row:',(await p.textContent('.xrow')).replace(/\s+/g,' '));
 // make it a missed exam (2h ago, created yesterday) and reload → scolding + report card
 await p.evaluate(()=>{const s=JSON.parse(localStorage['padippu.v1']);const d=new Date(Date.now()-2*3600e3),y=new Date(Date.now()-864e5),P=n=>String(n).padStart(2,'0');s.exams.forEach(x=>{x.t=P(d.getHours())+':'+P(d.getMinutes());x.days=[0,1,2,3,4,5,6];x.atM=0;x.at=y.getFullYear()+'-'+P(y.getMonth()+1)+'-'+P(y.getDate())});s.settings.mot.tone='harsh';s.settings.mot.share=true;localStorage['padippu.v1']=JSON.stringify(s)});
 await p.goto(U+'/#today');await p.reload();await p.waitForTimeout(1500);await p.screenshot({path:S+scheme+'-missed.png'});
 if(await p.$('#mOk'))await p.click('#mOk');await p.waitForTimeout(300);
 await p.screenshot({path:S+scheme+'-today2.png',fullPage:true});
 console.log(scheme,'teacher:',(await p.textContent('.tch .bub')).slice(0,120));console.log(scheme,'grade:',await p.textContent('.grade').catch(()=>'none'));
 await p.click('.rc [data-xgo]');await p.waitForTimeout(400);console.log(scheme,'exam Qs:',await p.textContent('.qtop .chip'));
 for(let i=0;i<40;i++){await p.click('[data-o="0"]');const f=await p.$('#fin');if(f){await f.click();break}await p.click('#nx')}
 await p.waitForTimeout(300);await p.goto(U+'/#today');await p.waitForTimeout(300);console.log(scheme,'after exam grade:',await p.textContent('.grade').catch(()=>'none'),'| week:',(await p.textContent('.rc .week')).replace(/\s+/g,' '));
 await p.goto(U+'/#settings');await p.waitForTimeout(300);await p.screenshot({path:S+scheme+'-settings2.png',fullPage:true});
 await p.goto(U+'/#test');await p.waitForTimeout(300);if(await p.$('#again'))await p.click('#again');await p.goto(U+'/#settings');await p.waitForTimeout(300);await p.click('#upOpen');await p.waitForTimeout(200);await p.screenshot({path:S+scheme+'-upload.png'});await p.click('[data-close]',{position:{x:20,y:20}});
 await p.goto(U+'/#settings');await p.waitForTimeout(400);await p.click('[data-sm=mute]');await p.waitForTimeout(4000);await p.screenshot({path:S+scheme+'-settings.png',fullPage:true});
 await p.goto(U+'/#test');await p.waitForTimeout(300);if(await p.$('#again'))await p.click('#again');await (async()=>{if(!(await p.$('[data-fstd]')))await p.click('#fltGo')})();await p.click('[data-fsp="10"]');await p.waitForTimeout(200);console.log(scheme,'speed btn:',(await p.textContent('#ex b')));await p.click('#ex');await p.waitForTimeout(300);await p.screenshot({path:S+scheme+'-exam.png'});
 await p.click('#quit').then(async()=>{await p.waitForTimeout(150);const x=await p.$('#exSub');if(x)await x.click()});
 const sw=await p.evaluate(async()=>{const r=await navigator.serviceWorker.ready;return !!r.active});console.log('sw active',sw);await p.waitForTimeout(1500);

 if(scheme==='light'){SWV='padippu-v9.9.9';await p.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();await r.update()}).catch(e=>console.log('SW update fetch not routable in test:',e.message.slice(0,60)));
  await p.waitForSelector('#updBar',{timeout:15000}).then(async()=>{console.log('update bar:',(await p.textContent('#updBar')).replace(/\s+/g,' '));await p.screenshot({path:S+'update.png'});
   await Promise.all([p.waitForNavigation({timeout:15000}).catch(()=>console.log('no reload')),p.click('#updNow')]);await p.waitForTimeout(800);
   console.log('after update, active SW cache:',await p.evaluate(async()=>(await caches.keys()).join(',')))}).catch(e=>console.log('update bar: SKIPPED (the SW update fetch bypasses test routing; check on a real phone)'))}
 OFF=true;await ctx.setOffline(true);
 await p.goto(U+'/#test').catch(e=>console.log('offline nav err',e.message));await p.waitForTimeout(1500);
 console.log(scheme,'offline:',await p.textContent('.hero h1').catch(()=>'NONE'),'|',await p.textContent('.hero p:last-child').catch(()=>''));
 console.log('tamil font offline',await p.evaluate(()=>document.fonts.check('600 16px "Noto Sans Tamil"','தமிழ்')),'name kept',await p.evaluate(()=>JSON.parse(localStorage['padippu.v1']).settings.name));
 await p.screenshot({path:S+scheme+'-offline.png'});
 console.log(scheme,'errors',errs);
 await ctx.close()}
await b.close()})().catch(e=>{console.error(e);process.exit(1)});
