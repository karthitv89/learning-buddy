/* Study Buddy · Support console. Reads only through lb_admin_* functions; the database lets admins (lb_admins) see logs, nobody else. */
'use strict';
(()=>{
const SB=Object.assign({url:'https://gsszlmvuxmdpunyidgpk.supabase.co',key:'sb_publishable_64vuQTrtyEbzrjPMH5PYnw_NFJtLM8Y'},window.PADIPPU_CLOUD||{}),SK='padippu.admin';
const $=id=>document.getElementById(id),root=$('root');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ago=t=>{const s=(Date.now()-new Date(t))/1e3;return s<60?'now':s<3600?Math.floor(s/60)+'m ago':s<86400?Math.floor(s/3600)+'h ago':Math.floor(s/86400)+'d ago'};
const when=t=>new Date(t).toLocaleString('en-IN',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'});
const toast=m=>{document.querySelector('.toast')?.remove();const d=document.createElement('div');d.className='toast';d.textContent=m;document.body.append(d);setTimeout(()=>d.remove(),3000)};
let ses=null;try{ses=JSON.parse(localStorage.getItem(SK)||'null')}catch(e){}
const saveSes=()=>localStorage.setItem(SK,JSON.stringify(ses));
let tab=location.hash.slice(1)||'over',filt={st:'open',days:30,q:'',lvl:''},data={},email='';

async function api(path,opt={},auth=true){const h={apikey:SB.key,'Content-Type':'application/json'};
 if(auth&&ses){if(ses.exp&&Date.now()>ses.exp-60e3)await refresh();h.Authorization='Bearer '+ses.at}
 const r=await fetch(SB.url+path,Object.assign({},opt,{headers:h}));const t=await r.text();let j=null;try{j=t?JSON.parse(t):null}catch(e){}
 if(r.status===401&&auth){ses=null;localStorage.removeItem(SK);draw();throw new Error('Signed out')}
 if(!r.ok)throw new Error((j&&(j.message||j.msg||j.error_description||j.error))||'HTTP '+r.status);return j}
const rpc=(fn,a={})=>api('/rest/v1/rpc/'+fn,{method:'POST',body:JSON.stringify(a)});
async function refresh(){const j=await fetch(SB.url+'/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:{apikey:SB.key,'Content-Type':'application/json'},body:JSON.stringify({refresh_token:ses.rt})}).then(r=>r.ok?r.json():null).catch(()=>null);
 if(!j){ses=null;localStorage.removeItem(SK);return}setSes(j)}
const setSes=j=>{ses={at:j.access_token,rt:j.refresh_token,exp:Date.now()+(j.expires_in||3600)*1e3,email:j.user&&j.user.email||ses&&ses.email};saveSes()};

/* ---------- login ---------- */
function vLogin(step){return `<div class="card login"><h1>🛟 Support console</h1><p class="mute">கல்வியே துணை · admins only. Sign in with the email code (same as the app).</p>
 ${step==='code'?`<p class="sm" style="margin-top:10px">Code sent to <b>${esc(email)}</b></p><input id="code" inputmode="numeric" autocomplete="one-time-code" placeholder="6-digit code" maxlength="10"><button class="pri" id="verify" style="width:100%">Sign in</button><button id="back" style="width:100%;margin-top:8px">Use another email</button>`
 :`<input id="em" type="email" autocomplete="email" placeholder="you@example.com"><button class="pri" id="send" style="width:100%">Send code</button>`}</div>`}

/* ---------- layout ---------- */
const TABS=[['over','📊 Overview'],['issues','🐞 Issues'],['help','🙋 User messages'],['queue','📝 Reports & uploads'],['dev','🔎 Device lookup']];
function shell(body){return `<header><h1><img src="icons/icon-192.png" alt="">Support console</h1><nav>${TABS.map(([k,l])=>`<button data-tab="${k}" ${tab===k?'aria-current="page"':''}>${l}</button>`).join('')}</nav><span class="grow"></span>
 <span class="mute sm">${esc(ses.email||'')}</span><button id="reload" title="Refresh">↻</button><button id="out">Sign out</button></header><main>${body}</main>`}

/* ---------- overview ---------- */
function chart(days){if(!days||!days.length)return '<p class="empty">No data yet</p>';const W=700,H=170,P=24,n=days.length,mx=Math.max(1,...days.map(d=>d.act)),me=Math.max(1,...days.map(d=>d.err)),bw=(W-P*2)/n;
 const bars=days.map((d,i)=>{const h=(H-P*2)*d.act/mx;return `<rect x="${P+i*bw+bw*.18}" y="${H-P-h}" width="${bw*.64}" height="${h}" rx="3" fill="#7489ff" opacity=".85"><title>${esc(d.d)}: ${d.act} active devices</title></rect>`}).join('');
 const pts=days.map((d,i)=>`${P+i*bw+bw/2},${H-P-(H-P*2)*d.err/me}`).join(' ');
 const lab=days.map((d,i)=>i%Math.ceil(n/7)===0?`<text x="${P+i*bw+bw/2}" y="${H-6}" text-anchor="middle" font-size="10" fill="#8d95b5">${esc(d.d.slice(5))}</text>`:'').join('');
 return `<svg class="chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Active devices and errors per day">${bars}<polyline points="${pts}" fill="none" stroke="#ff6b5c" stroke-width="2.5"/>${days.map((d,i)=>d.err?`<circle cx="${P+i*bw+bw/2}" cy="${H-P-(H-P*2)*d.err/me}" r="3.5" fill="#ff6b5c"><title>${esc(d.d)}: ${d.err} errors</title></circle>`:'').join('')}${lab}</svg>
 <div class="legend"><span><i style="background:#7489ff"></i>Active devices (max ${mx})</span><span><i style="background:#ff6b5c"></i>Errors (max ${me})</span></div>`}
const barsOf=(a,k,l)=>{if(!a||!a.length)return '<p class="mute sm">No data yet</p>';const m=Math.max(...a.map(x=>x.c));return `<div class="bars">${a.map(x=>`<p><span>${esc(x[k]||'?')}</span><b>${x.c}</b></p><div class="b"><i style="width:${x.c/m*100}%"></i></div>`).join('')}</div>`};
function vOver(){const o=data.over;if(!o)return '<p class="empty">Loading…</p>';
 const t=(c,v,l)=>`<div class="tile ${c}"><b>${v}</b><span>${l}</span></div>`;
 return `<div class="tiles">${t(o.openIssues?'bad':'ok',o.openIssues,'Open problems (30 days)')}${t(o.errors24?'bad':'ok',o.errors24,'Errors · last 24 h')}${t('',o.devErr24,'Phones with errors · 24 h')}${t(o.userMsgs?'user':'',o.userMsgs,'User messages open')}
 ${t('ok',o.active1,'Active phones today')}${t('',o.active7,'Active phones · 7 days')}${t(o.reports?'warn':'',o.reports,'Question reports open')}${t(o.uploads?'warn':'',o.uploads,'Uploads waiting')}</div>
 <div class="two"><div class="card"><h2>📈 Last 14 days</h2>${chart(o.days)}</div><div><div class="card"><h2>🏷 App versions (7 days)</h2>${barsOf(o.versions,'v')}</div><div class="card"><h2>📱 Browsers (7 days)</h2>${barsOf(o.browsers,'b')}</div></div></div>
 <div class="card"><h2>🔥 Newest open problems</h2>${issTable((data.issues||[]).slice(0,8))}</div>`}

/* ---------- issues ---------- */
function issTable(a){if(!a.length)return '<p class="empty">Nothing here 🎉</p>';
 return `<table><thead><tr><th>Problem</th><th>Hits</th><th>Phones</th><th>Last</th><th>Status</th></tr></thead><tbody>${a.map(x=>`<tr class="click" data-fp="${esc(x.fp)}"><td><span class="pill ${esc(x.lvl)}">${esc(x.lvl==='user'?'user':x.kind)}</span> <span class="msg">${esc(x.msg.slice(0,160))}</span><div class="mute sm">${esc((x.vers||[]).filter(Boolean).join(', '))} · first ${ago(x.first)}</div></td>
 <td><b>${x.hits}</b></td><td>${x.devs}</td><td class="sm">${ago(x.last)}</td><td><span class="pill ${esc(x.status)}">${esc(x.status)}</span>${x.fixed_in?`<div class="sm mute">in v${esc(x.fixed_in)}</div>`:''}</td></tr>`).join('')}</tbody></table>`}
function vIssues(user){const all=(data.issues||[]).filter(x=>user?x.lvl==='user':x.lvl!=='user').filter(x=>!filt.lvl||x.lvl===filt.lvl).filter(x=>!filt.q||(x.msg+' '+x.fp).toLowerCase().includes(filt.q.toLowerCase()));
 return `<div class="bar2"><select id="fSt">${['open','new','investigating','needs-owner','fixed','ignored','all'].map(s=>`<option ${filt.st===s?'selected':''}>${s}</option>`).join('')}</select>
 <select id="fDays">${[1,7,30,90].map(d=>`<option value="${d}" ${filt.days===d?'selected':''}>${d} day${d>1?'s':''}</option>`).join('')}</select>
 ${user?'':`<select id="fLvl"><option value="">errors + warnings</option><option ${filt.lvl==='error'?'selected':''}>error</option><option ${filt.lvl==='warn'?'selected':''}>warn</option></select>`}
 <input id="fQ" placeholder="Search message…" value="${esc(filt.q)}" style="max-width:260px"><span class="mute sm">${all.length} shown</span></div><div class="card">${issTable(all)}</div>`}

async function openIssue(fp){const x=(data.issues||[]).find(i=>i.fp===fp)||{fp,msg:'',status:'new'};
 const d=document.createElement('div');d.id='dr';d.innerHTML=`<div class="scrim" data-x="1"></div><div class="drawer"><p class="empty">Loading…</p></div>`;document.body.append(d);
 let ev=[];try{ev=await rpc('lb_admin_events',{p_fp:fp,p_limit:30})}catch(e){toast(e.message)}
 const devs=[...new Set(ev.map(e=>e.dev))],vers=[...new Set(ev.map(e=>e.app_v))],uas=[...new Set(ev.map(e=>e.ua))];
 d.querySelector('.drawer').innerHTML=`<div class="row" style="justify-content:space-between"><span class="pill ${esc(x.lvl||'error')}">${esc(x.lvl==='user'?'user message':x.kind||'')}</span><button data-x="1">✕ Close</button></div>
 <h2 style="font:800 18px var(--fd);margin:12px 0 4px;word-break:break-word">${esc(x.msg)}</h2>
 <div class="kv"><span>Fingerprint <b class="mono">${esc(fp)}</b></span><span>Hits <b>${x.hits??ev.length}</b></span><span>Phones <b>${x.devs??devs.length}</b></span><span>First <b>${x.first?when(x.first):'-'}</b></span><span>Last <b>${x.last?when(x.last):'-'}</b></span></div>
 <div class="kv" style="margin-top:4px"><span>Versions <b>${esc(vers.join(', '))}</b></span><span>Browsers <b>${esc(uas.join(' | '))}</b></span></div>
 <div class="card" style="margin-top:14px"><h2>🧭 Status</h2><div class="row"><select id="sSt" style="width:auto">${['new','investigating','needs-owner','fixed','ignored'].map(s=>`<option ${x.status===s?'selected':''}>${s}</option>`).join('')}</select><input id="sFix" placeholder="fixed in version (e.g. 2.13.1)" value="${esc(x.fixed_in||'')}" style="width:200px"></div>
 <textarea id="sNote" rows="3" placeholder="Notes: cause, fix, next step…" style="margin-top:8px">${esc(x.note||'')}</textarea><div class="row" style="margin-top:8px"><button class="pri" data-save="${esc(fp)}">Save</button><button data-copy="${esc(fp)}">📋 Copy for Claude</button></div></div>
 ${ev[0]&&ev[0].stack?`<div class="card"><h2>🧵 Stack (latest)</h2><pre>${esc(ev[0].stack)}</pre></div>`:''}
 <div class="card"><h2>📜 Events (${ev.length})</h2>${ev.map(e=>`<div class="ev"><div class="kv"><span><b>${when(e.at)}</b></span><span>v<b>${esc(e.app_v)}</b></span><span>${esc(e.ua)}</span><span>view <b>${esc(e.view)}</b></span><span>×<b>${e.n}</b></span><span>device <a href="#dev" data-dev="${esc(e.dev)}" class="mono">${esc(e.dev)}</a></span>${e.signed?'<span>signed in</span>':''}</div>
  ${e.lvl==='user'?`<p style="margin-top:6px;white-space:pre-wrap">${esc(e.msg)}</p>${e.contact?`<p class="sm">Contact: <b>${esc(e.contact)}</b></p>`:''}`:''}
  ${e.ctx?`<div class="mono mute" style="margin-top:4px">${esc(JSON.stringify(e.ctx))}</div>`:''}${e.crumbs&&e.crumbs.length?`<div class="crumbs">${e.crumbs.map(c=>`<span>${esc(c[0])}s ${esc(c[1])}</span>`).join('')}</div>`:''}</div>`).join('')||'<p class="mute">No events</p>'}</div></div>`;
 d._ev=ev;d._x=x}
function copyFor(fp){const d=$('dr'),x=d._x,ev=d._ev||[],e=ev[0]||{};
 const t=`Study Buddy problem ${fp} (${x.lvl||''}/${x.kind||''}) – ${x.hits??ev.length} hits on ${x.devs??''} phones, versions ${[...new Set(ev.map(e=>e.app_v))].join(', ')}.
Message: ${x.msg}
Browsers: ${[...new Set(ev.map(e=>e.ua))].join(' | ')}
Last view: ${e.view} · context: ${JSON.stringify(e.ctx||{})}
Last actions: ${(e.crumbs||[]).map(c=>c[1]).join(' → ')}
Stack:
${e.stack||'(none)'}
Please find the cause in karthitv89/learning-buddy (app.js), fix it with a test, release, and mark the issue fixed.`;
 navigator.clipboard.writeText(t).then(()=>toast('Copied – paste it into Claude'),()=>toast('Copy failed'))}

/* ---------- queue + device ---------- */
function vQueue(){const q=data.queue;if(!q)return '<p class="empty">Loading…</p>';
 return `<div class="card"><h2>📝 Question reports</h2>${q.reports.length?`<table><thead><tr><th>#</th><th>Question</th><th>Kind</th><th>Note</th><th>Status / reply</th><th>When</th></tr></thead><tbody>${q.reports.map(r=>`<tr><td>${r.id}</td><td class="mono">${esc(r.qid)}</td><td>${esc(r.kind)}</td><td>${esc(r.note)}${r.nick?`<div class="sm mute">— ${esc(r.nick)}</div>`:''}</td><td><span class="pill ${r.status==='open'?'new':r.status==='fixed'?'fixed':'ignored'}">${esc(r.status)}</span><div class="sm mute">${esc(r.reply||'')}</div></td><td class="sm">${ago(r.created_at)}</td></tr>`).join('')}</tbody></table>`:'<p class="empty">No reports</p>'}</div>
 <div class="card"><h2>📤 Question-bank uploads</h2>${q.uploads.length?`<table><thead><tr><th>#</th><th>Std</th><th>Subject</th><th>Status</th><th>Added</th><th>Reply</th><th>When</th></tr></thead><tbody>${q.uploads.map(r=>`<tr><td>${r.id}</td><td>${r.std}</td><td>${esc(r.subject)}</td><td><span class="pill">${esc(r.status)}</span></td><td>${r.added??''}</td><td class="sm">${esc(r.reply||'')}</td><td class="sm">${ago(r.created_at)}</td></tr>`).join('')}</tbody></table>`:'<p class="empty">No uploads</p>'}</div>
 <p class="mute sm">Reports and uploads are handled by the daily Claude jobs; this is the live view.</p>`}
function vDev(){const r=data.dev;return `<div class="card"><h2>🔎 Find a phone</h2><p class="mute sm" style="margin-bottom:8px">Ask the user for the device code shown in the app: Settings → Help &amp; problems.</p><div class="row"><input id="dvQ" class="mono" placeholder="device code" value="${esc(data.devQ||'')}" style="max-width:280px"><button class="pri" id="dvGo">Look up</button></div></div>
 ${r?`<div class="two"><div class="card"><h2>📜 Logs</h2>${(r.logs||[]).map(e=>`<div class="ev"><div class="kv"><span><b>${when(e.at)}</b></span><span class="pill ${esc(e.lvl)}">${esc(e.kind)}</span><span>v${esc(e.app_v)}</span><span>${esc(e.view)}</span><span>×${e.n}</span></div><p class="msg" style="margin-top:4px">${esc(e.msg)}</p></div>`).join('')||'<p class="mute">No logs for this phone</p>'}</div>
 <div class="card"><h2>📅 Days active</h2>${(r.days||[]).map(d=>`<p class="sm"><b>${esc(d.d)}</b> · v${esc(d.app_v)} · ${esc(d.ua)}${d.signed?' · signed in':''}</p>`).join('')||'<p class="mute">Never seen</p>'}</div></div>`:''}`}

/* ---------- load + draw ---------- */
async function load(){if(!ses)return;try{
 if(tab==='over'){const[o,i]=await Promise.all([rpc('lb_admin_overview',{p_days:14}),rpc('lb_admin_issues',{p_status:'open',p_days:30})]);data.over=o;data.issues=i}
 else if(tab==='issues'||tab==='help')data.issues=await rpc('lb_admin_issues',{p_status:filt.st,p_days:filt.days});
 else if(tab==='queue')data.queue=await rpc('lb_admin_queue');
 data.err=null}catch(e){data.err=e.message}draw()}
function draw(){if(!ses){root.innerHTML=vLogin(email?'code':'');return}
 if(data.err==='not admin'){root.innerHTML=`<div class="card login"><h1>🚫 Not an admin</h1><p class="mute">${esc(ses.email)} is signed in but is not on the admin list.</p><button id="out" style="margin-top:12px">Sign out</button></div>`;return}
 const body=data.err?`<div class="card"><p style="color:var(--bad)">⚠ ${esc(data.err)}</p></div>`:'';
 root.innerHTML=shell(body+(tab==='over'?vOver():tab==='issues'?vIssues(false):tab==='help'?vIssues(true):tab==='queue'?vQueue():vDev()))}

document.addEventListener('click',async e=>{const b=e.target.closest('button,[data-fp],[data-dev],[data-x]');if(!b)return;const d=b.dataset;
 if(d.x){$('dr')?.remove();return}
 if(d.tab){tab=d.tab;location.hash=tab;draw();return load()}
 if(d.fp)return openIssue(d.fp);
 if(d.dev!=null){e.preventDefault();$('dr')?.remove();tab='dev';data.devQ=d.dev;location.hash='dev';draw();return lookDev(d.dev)}
 if(d.save){try{await rpc('lb_admin_set',{p_fp:d.save,p_status:$('sSt').value,p_note:$('sNote').value||null,p_fixed_in:$('sFix').value||null});toast('Saved');$('dr').remove();load()}catch(err){toast(err.message)}return}
 if(d.copy)return copyFor(d.copy);
 if(b.id==='send'){email=($('em').value||'').trim().toLowerCase();if(!/.+@.+\..+/.test(email))return toast('Enter your email');try{await api('/auth/v1/otp',{method:'POST',body:JSON.stringify({email,create_user:true})},false);draw();toast('Code sent')}catch(err){email='';toast(err.message)}return}
 if(b.id==='back'){email='';return draw()}
 if(b.id==='verify'){try{const j=await api('/auth/v1/verify',{method:'POST',body:JSON.stringify({type:'email',email,token:($('code').value||'').trim()})},false);setSes(j);ses.email=email;saveSes();email='';draw();load()}catch(err){toast(err.message)}return}
 if(b.id==='out'){const a=ses&&ses.at;ses=null;localStorage.removeItem(SK);data={};draw();if(a)fetch(SB.url+'/auth/v1/logout',{method:'POST',headers:{apikey:SB.key,Authorization:'Bearer '+a}}).catch(()=>{});return}
 if(b.id==='reload')return load();
 if(b.id==='dvGo')return lookDev(($('dvQ').value||'').trim().toLowerCase())});
async function lookDev(dv){data.devQ=dv;if(!dv)return;try{data.dev=await rpc('lb_admin_device',{p_dev:dv})}catch(e){toast(e.message)}draw()}
document.addEventListener('change',e=>{const t=e.target;if(t.id==='fSt'){filt.st=t.value;load()}if(t.id==='fDays'){filt.days=+t.value;load()}if(t.id==='fLvl'){filt.lvl=t.value;draw()}});
document.addEventListener('input',e=>{if(e.target.id==='fQ'){filt.q=e.target.value;clearTimeout(window._qt);window._qt=setTimeout(()=>{draw();const q=$('fQ');q.focus();q.setSelectionRange(q.value.length,q.value.length)},250)}});
document.addEventListener('keydown',e=>{if(e.key==='Escape')$('dr')?.remove();if(e.key==='Enter'){if(e.target.id==='em')$('send').click();if(e.target.id==='code')$('verify').click();if(e.target.id==='dvQ')$('dvGo').click()}});
if(!TABS.some(t=>t[0]===tab))tab='over';
draw();load();setInterval(()=>{if(ses&&!document.hidden&&!$('dr')&&tab!=='dev')load()},60e3);
})();
