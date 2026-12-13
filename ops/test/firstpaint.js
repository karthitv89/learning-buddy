// Fast first screen (v2.15.9): the welcome screen is static HTML, so it shows before app.js runs;
// users who already finished onboarding never see it; app.js then takes over as before.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const MT={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.css':'text/css','.woff2':'font/woff2','.png':'image/png'};const U='https://padippu.test';
const SAVED=JSON.stringify({settings:{name:'T',lang:'ta',ob:true,sm:'mute'},sched:[],obAt:'2026-01-01T00:00',filt:{std:[6]}});
(async()=>{const b=await chromium.launch();let fails=0;const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};
async function page({noApp=false,saved=false,js=true}={}){
 const ctx=await b.newContext({viewport:{width:390,height:844},ignoreHTTPSErrors:true,serviceWorkers:'block',javaScriptEnabled:js});
 await ctx.route(U+'/**',r=>{let f=new URL(r.request().url()).pathname;if(f.endsWith('/'))f+='index.html';if(noApp&&f==='/app.js')return r.abort();const fp=path.join(process.env.APP_DIR||process.cwd(),f);if(!fs.existsSync(fp))return r.fulfill({status:404,body:''});r.fulfill({status:200,contentType:MT[path.extname(fp)]||'application/octet-stream',body:fs.readFileSync(fp)})});
 const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));
 p.on('console',m=>{if(/Content Security Policy/.test(m.text()))p.errs.push('CSP: '+m.text().slice(0,120))});
 if(saved)await p.addInitScript(s=>{localStorage['padippu.v1']=s},SAVED);
 await p.goto(U+'/');await p.waitForTimeout(800);return p}
const vis=(p,s)=>p.$eval(s,e=>!!(e.offsetWidth||e.offsetHeight)).catch(()=>false);
{const h=fs.readFileSync(path.join(process.env.APP_DIR||process.cwd(),'index.html'),'utf8'),s=/<script>(try\{var _d=[\s\S]*?)<\/script>/.exec(h)[1],hs=require('crypto').createHash('sha256').update(s).digest('base64');ok(h.includes("'sha256-"+hs+"'"),'CSP allows the inline first-paint script (hash matches)')}
let p=await page({noApp:true});
ok(await vis(p,'#ob .ob h1'),'new user: welcome shows from the HTML alone (before app.js)');
ok((await p.textContent('#ob h1')).includes('Welcome'),'welcome text is right');
p=await page();
await p.click('[data-oblang="ta"]');await p.waitForTimeout(200);
ok(!(await p.$eval('#obN2',e=>e.disabled)),'new user: app.js takes over (language choice enables Next)');
await p.click('#obN2');await p.waitForSelector('#obN');ok(true,'onboarding moves to the name step');
ok(p.errs.length===0,'no page errors '+JSON.stringify(p.errs));
p=await page({noApp:true,saved:true});
ok(!(await vis(p,'.obs')),'returning user: welcome never shown');
p=await page({saved:true});
ok(!(await vis(p,'#ob .ob')),'returning user: no onboarding');ok(await vis(p,'.view')||await vis(p,'main'),'returning user: app screen shows');
ok(p.errs.length===0,'no page errors '+JSON.stringify(p.errs));
p=await page({js:false});
ok(!(await vis(p,'#ob .ob')),'no JavaScript: welcome hidden');
ok((await p.textContent('body')).includes('This app needs JavaScript'),'no JavaScript: message shows');
await b.close();console.log(fails?`FAILED ${fails}`:'ALL OK');process.exit(fails?1:0)})();
