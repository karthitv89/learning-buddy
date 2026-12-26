/* கல்வியே துணை · Study Buddy — rarely used screens, loaded on demand by app.js (v2.29.0).
   Play/Kolam game, league (வட்டம்), mentors, hands-free. Edit here like app.js, with one rule:
   names from app.js come from X – constants/functions are unpacked below; values app.js may replace
   (GS, Q, TN, ac, hf, plTab, qz, st) are always read and written as X.name. */
'use strict';
LB_CHUNK('extra',X=>{
const {$, C, CLOUD, EN, F, GM, GMGOALS, GMN, HF, KOLAM, L, LG, LGB, LGN, MT, RATES, SR, VPATH, ans, asMentor, asStudent, cloudCard, cloudOn, dk, ensureStds, esc, finish, fmtD, gmB, gmSb, gmSeq, gmSnd, gmToday, gmUnits, hfR, ic, inStd, isLoaded, isOk, kindOk, lgKolam, lgNm, lgPts, lgSync, linkName, loadGS, loadTN, meId, mkQz, mkWk, mtAlerts, mtLoad, norm, num, pool, qMeta, rLbl, render, rnd, rpc, rvList, save, saveLocal, sbFetch, sbFresh, sheet, shuffle, srsMark, sudar, synth, toast, top, unlock, unsheet, vQ, vResult, voiceFor, wkOfDay}=X;
const LET_TA=['அ','ஆ','இ','ஈ'];
const sayOne=(text,lang)=>new Promise(res=>{if(!synth)return setTimeout(res,600);const v=voiceFor(lang);
 try{const u=new SpeechSynthesisUtterance(text);u.lang=lang==='ta'?'ta-IN':'en-IN';if(v)u.voice=v;u.rate=(lang==='ta'?.92:1)*hfR();u.volume=1;let done=false,started=false;
  const fin=()=>{if(!done){done=true;clearTimeout(t);res()}};
  const t=setTimeout(()=>{if(!started&&X.hf&&!X.hf.ttsErr){X.hf.ttsErr='silent';hfStatus()}fin()},Math.min(90e3,4000+text.length*160/hfR()));
  u.onstart=()=>{started=true;if(X.hf&&X.hf.ttsErr==='silent'){X.hf.ttsErr='';hfStatus()}};u.onend=fin;
  u.onerror=e=>{if(X.hf&&e.error!=='interrupted'&&e.error!=='canceled'){X.hf.ttsErr=e.error||'error';hfStatus()}fin()};
  if(X.hf)(X.hf.utts=X.hf.utts||[]).push(u);if(synth.paused)synth.resume();synth.speak(u)}catch(e){if(X.hf){X.hf.ttsErr='exception';hfStatus()}res()}});
/* Speak in short pieces: Chrome on Android drops long utterances. */
/* Each reading belongs to one question (hf.tok): Skip / Repeat / a tap give a new tok, so the old reading stops and never reads its options over the next question. */
async function sayP(text,lang){const tok=X.hf&&X.hf.tok,parts=Array.isArray(text)?text:String(text).split(/(?<=[.?!])\s+/).filter(Boolean);for(const x of parts){if(!X.hf||X.hf.paused||X.hf.tok!==tok)return;if(typeof x==='number'){await new Promise(r=>setTimeout(r,x));continue}if(!X.hf||X.hf.paused||X.hf.tok!==tok)return;await sayOne(x,lang)}if(X.hf&&X.hf.utts&&X.hf.utts.length>40)X.hf.utts=X.hf.utts.slice(-10)}
const hasTaVoice=()=>!synth||!synth.getVoices().length||!!voiceFor('ta');
const TTS_HELP={ta:'இந்த போனில் தமிழ் குரல் இல்லை அல்லது வேலை செய்யவில்லை. Settings → Accessibility (அல்லது System → Languages) → Text-to-speech → Google → ⚙️ → Install voice data → தமிழ் – பதிவிறக்கி, ஆப்பை மறுபடி திறக்கவும்.',en:'Tamil voice missing or not working on this phone. Settings → Accessibility (or System → Languages) → Text-to-speech → Google → ⚙️ → Install voice data → Tamil. Then reopen the app.'};
const hfLang=()=>EN()?'en':'ta';
const hfAlive=tok=>X.hf&&X.hf.tok===tok&&!X.hf.paused;
/* Question, a clear pause, then each option as "letter … option" with a pause between options (numbers = pause in ms). */
const qSpeech=it=>{const ab=EN()?['A','B','C','D']:LET_TA,out=[it.q.q.replace(/____+/g,EN()?' blank ':' கோடிட்ட இடம் '),1100];
 it.opts.forEach((o,j)=>out.push(ab[j]+'.',250,o.t,j<it.opts.length-1?800:400));return out};
/* Map what the user said to an option index, or a command. */
const NUMW=[['ஒன்று','ஒன்னு','ஒண்ணு','முதல்','முதலாவது','ஒன்னாவது','ஒண்ணாவது','ஒன்றாவது','1','one','first','won'],['இரண்டு','ரெண்டு','இரண்டாவது','ரெண்டாவது','2','two','second','to','too'],['மூன்று','மூணு','மூன்றாவது','மூணாவது','3','three','third','tree'],['நான்கு','நாலு','நான்காவது','நாலாவது','4','four','fourth','for']];
const LETW=[['அ','a','ay','eh','ஏ','எ'],['ஆ','b','bee','be','பி'],['இ','c','see','sea','si','சி'],['ஈ','d','dee','di','டி']];
const CMD={rep:['மீண்டும்','மறுபடி','திரும்ப','repeat','again'],next:['அடுத்து','அடுத்தது','அடுத்த','அடுத்த கேள்வி','next','next question','skip','பாஸ்'],stop:['நிறுத்து','நிறுத்தவும்','stop','போதும்']};
/* Words people say around a letter or number ("இ தான்", "சரியான விடை இ", "the answer is C", "C option"). */
const FILL=new Set(['தான்','சரியான','விடை','பதில்','ஆப்ஷன்','எண்','நம்பர்','இது','என்','நான்','நினைக்கிறேன்','option','answer','the','is','it','its','number','i','think','my','correct','right','ok','okay']);
const NOW=['இல்லை','இல்ல','no','not','sorry','சாரி'];
function bigr(s){const a=[];for(let i=0;i<s.length-1;i++)a.push(s.slice(i,i+2));return a}
function dice(a,b){if(!a||!b)return 0;if(a===b)return 1;const A=bigr(a),B=bigr(b);if(!A.length||!B.length)return 0;const m=new Map();A.forEach(x=>m.set(x,(m.get(x)||0)+1));let n=0;B.forEach(x=>{const c=m.get(x);if(c){n++;m.set(x,c-1)}});return 2*n/(A.length+B.length)}
function hfParse(alts,it){
 // 1. the exact text of an option wins ("மூன்று" when an option is "மூன்று")
 for(const raw of alts){const t=norm(raw).replace(/ /g,'');const ex=it.opts.findIndex(o=>norm(o.t).replace(/ /g,'')===t);if(ex>=0)return{pick:ex,text:1}}
 for(const raw of alts){let w=norm(raw).split(' ').filter(Boolean);
  // self-correction: "ஒன்று இல்லை மூன்று" → what comes after the last "இல்லை"
  const k=Math.max(...NOW.map(x=>w.lastIndexOf(norm(x))));if(k>=0&&k<w.length-1)w=w.slice(k+1);
  const t=w.join(' '),ws=new Set(w);
  for(const c in CMD)if(CMD[c].some(x=>t===norm(x)||ws.has(norm(x))))return{cmd:c};
  const core=w.filter(x=>!FILL.has(x)),one=core.length===1?core[0]:null,tail=w.slice(-1)[0]||'';
  for(let j=0;j<4;j++){const L=LETW[j].map(norm),N=NUMW[j].map(norm);
   if(w.length<=5&&one&&(L.includes(one)||N.includes(one)))return{pick:j};
   if(w.length<=3&&(L.includes(t)||L.includes(tail)&&/^(option|ஆப்ஷன்|விடை|answer)/.test(t)))return{pick:j};
   if(w.length<=3&&(N.includes(t)||N.some(x=>ws.has(x))&&/^(option|ஆப்ஷன்|விடை|answer|number|எண்)/.test(t)||N.includes(tail)&&w.length<=2))return{pick:j}}}
 let best=-1,bs=0,second=0;
 for(const raw of alts){const t=norm(raw).replace(/ /g,'');it.opts.forEach((o,j)=>{const ot=norm(o.t).replace(/ /g,'');let sc=dice(t,ot);if(ot.length>=3&&t.includes(ot))sc=Math.max(sc,.95);if(t.length>=3&&ot.includes(t))sc=Math.max(sc,.8);
  if(sc>bs){if(best!==j)second=bs;bs=sc;best=j}else if(j!==best&&sc>second)second=sc})}
 return bs>=.6&&bs-second>=.15?{pick:best,text:1}:null}
function hfListen(it,tok){return new Promise(res=>{if(!SR)return res({none:true});let r;try{r=new SR()}catch(e){return res({none:true})}
 r.lang=EN()?'en-IN':'ta-IN';r.interimResults=true;r.maxAlternatives=5;r.continuous=true;let done=false,left=HF().s;
 const end=v=>{if(done)return;done=true;clearInterval(cd);try{r.abort()}catch(e){}X.hf&&(X.hf.rec=null);res(v)};
 const cd=setInterval(()=>{if(!hfAlive(tok))return end({cancel:true});left--;X.hf.left=left;hfStatus();if(left<=0)end({none:true})},1000);
 r.onresult=e=>{for(let i=e.resultIndex;i<e.results.length;i++){const R=e.results[i],alts=[...R].map(a=>a.transcript);X.hf.heard=alts[0];hfStatus();const p=hfParse(alts,it);if(p&&(R.isFinal||p.text&&alts[0].length>0))return end(p)}};
 r.onerror=e=>{if(e.error==='not-allowed'||e.error==='service-not-allowed'||e.error==='audio-capture')end({denied:true});else if(e.error==='network')end({net:true});else if(e.error==='no-speech'||e.error==='aborted'){}else end({none:true})};
 r.onend=()=>{if(!done&&hfAlive(tok)){try{r.start()}catch(e){end({none:true})}}};
 X.hf.rec=r;X.hf.left=left;X.hf.heard='';try{r.start()}catch(e){end({none:true})}})}
function hfStatus(){const w=$('hfWarn');if(w&&X.hf){const bad=X.hf.ttsErr||(!hasTaVoice()&&!EN());w.hidden=!bad;w.textContent=bad?(EN()?TTS_HELP.en:TTS_HELP.ta)+(X.hf.ttsErr?' ['+X.hf.ttsErr+']':''):''}const el=$('hfSt');if(!el||!X.hf)return;el.textContent=X.hf.phase==='speak'?L('hfSpeak'):X.hf.phase==='listen'?L('hfHear',{s:Math.max(0,X.hf.left|0)}):X.hf.phase==='think'?L('hfThink'):'';const h=$('hfHeard');if(h)h.textContent=X.hf.heard?L('hfHeard',{t:X.hf.heard}):''}
/* Pause after the answer, so the next question doesn't start at once. */
const hfGap=()=>new Promise(r=>setTimeout(r,1500));
async function hfRun(){const tok=X.hf.tok;
 while(hfAlive(tok)&&X.qz&&X.qz.i<X.qz.items.length){const it=X.qz.items[X.qz.i];if(it.pick!=null){X.qz.i++;continue}X.hf.heard='';X.hf.tries=X.hf.tries||0;
  X.hf.phase='speak';render();await sayP(qSpeech(it),hfLang());if(!hfAlive(tok))return;
  if(X.hf.m==='l'){X.hf.phase='think';hfStatus();await new Promise(r=>setTimeout(r,5000));if(!hfAlive(tok))return;
   X.hf.phase='speak';X.hf.reveal=true;render();await sayP((EN()?'Answer: ':'விடை: ')+ans(it.q)+(HF().x&&it.q.e?'. '+it.q.e:''),hfLang());if(!hfAlive(tok))return;await hfGap();if(!hfAlive(tok))return;
   X.hf.reveal=false;X.qz.i++;continue}
  beep2();X.hf.phase='listen';render();const r=await hfListen(it,tok);if(!hfAlive(tok))return;
  if(r.denied||r.net){toast(L(r.net?'hfNet':'hfMicErr'));X.hf.m='l';X.qz.mode='hl';continue}
  if(r.cmd==='stop')return hfEnd();
  if(r.cmd==='rep'){continue}
  if(r.cmd==='next'||(r.none&&X.hf.tries>=1)){it.skip=true;X.hf.tries=0;X.qz.i++;continue}
  if(r.none){X.hf.tries++;continue}
  X.hf.tries=0;it.pick=r.pick;const ok=it.opts[r.pick].c;X.hf.phase='speak';render();
  await sayP(ok?(EN()?'Correct!':'சரி!'):(EN()?'Wrong. The answer is ':'தவறு. சரியான விடை: ')+(ok?'':ans(it.q))+(HF().x&&it.q.e?'. '+it.q.e:''),hfLang());if(!hfAlive(tok))return;await hfGap();if(!hfAlive(tok))return;
  X.qz.i++}
 if(hfAlive(tok))hfEnd()}
function beep2(){try{if(!X.ac)X.ac=new (window.AudioContext||window.webkitAudioContext)();const o=X.ac.createOscillator(),g=X.ac.createGain();o.frequency.value=990;g.gain.setValueAtTime(.0001,X.ac.currentTime);g.gain.exponentialRampToValueAtTime(.3,X.ac.currentTime+.02);g.gain.exponentialRampToValueAtTime(.0001,X.ac.currentTime+.18);o.connect(g).connect(X.ac.destination);o.start();o.stop(X.ac.currentTime+.2)}catch(e){}}
async function hfWake(){try{if(navigator.wakeLock&&X.hf&&!X.hf.paused)X.hf.wl=await navigator.wakeLock.request('screen')}catch(e){}}
function hfBegin(){const o=HF();if(!synth)return toast(L('hfNoTts'));if(o.m==='v'&&!SR)o.m='l';let off=false;if(o.m==='v'&&navigator.onLine===false){off=true}save();unsheet();
 const go=()=>{const p=shuffle(pool()).slice(0,o.n);if(!p.length)return toast(L('noQ'));
  const m=off?'l':o.m;if(off)toast(L('hfNet'));X.qz=mkQz(m==='v'?'hf':'hl',p,F.sp);X.hf={tok:Math.random(),m,g:m==='v',phase:'speak',tries:0,ttsErr:''};unlock();hfWake();
  try{if(synth.paused)synth.resume()}catch(e){}
  if(location.hash!=='#test')location.hash='#test';hfRun();scrollTo(0,0)};
 if(isLoaded(F.std))go();else ensureStds(F.std).then(go)}
function hfHalt(){if(!X.hf)return;X.hf.tok=null;try{synth&&synth.cancel()}catch(e){}try{X.hf.rec&&X.hf.rec.abort()}catch(e){}try{X.hf.wl&&X.hf.wl.release()}catch(e){}}
function hfEnd(){const g=X.hf&&X.hf.g;hfHalt();X.hf=null;if(!X.qz)return render();
 if(g){if(X.qz.mode==='hf')for(const x of X.qz.items)if(x.skip&&x.pick==null){X.st.wrong[x.q.id]=(X.st.wrong[x.q.id]||0)+1;srsMark(x.q.id,false)}
  if(X.qz.items.some(x=>x.pick!=null)){finish();return toast(L('hfDone'))}}
 X.qz=null;save();render();toast(L('hfDone'))}
function hfPause(){if(!X.hf)return;if(X.hf.paused){X.hf.paused=false;X.hf.tok=Math.random();hfWake();setTimeout(hfRun,300)}else{X.hf.paused=true;try{synth&&synth.cancel()}catch(e){}try{X.hf.rec&&X.hf.rec.abort()}catch(e){}X.hf.phase='';}render()}
function hfSheet(){const o=HF(),c=(a,v,cur,l)=>`<button data-${a}="${v}" aria-pressed="${String(cur)===String(v)}">${l}</button>`;
 sheet(`<div class="scrim" data-close="1"></div><div class="panel" role="dialog" aria-modal="true" aria-labelledby="hfH"><h2 id="hfH">🎧 ${L('hfT')}</h2><p class="mute" style="margin:4px 0 14px">${L('hfD')}</p>
 <p class="label">${L('hfMode')}</p><div class="stack" style="gap:8px">
  <button class="mode${o.m==='v'?' on':''}" data-hfm="v" aria-pressed="${o.m==='v'}" ${SR?'':'disabled style="opacity:.5"'}><span><b>${L('hfVoice')}</b><small>${SR?L('hfVoiceD'):L('hfNoMic')}</small></span></button>
  <button class="mode${o.m==='l'?' on':''}" data-hfm="l" aria-pressed="${o.m==='l'}"><span><b>${L('hfListen')}</b><small>${L('hfListenD')}</small></span></button></div>
 ${o.m==='v'?`<p class="label" style="margin-top:14px">${L('hfSecs')}</p><div class="chips">${[10,15,20].map(s=>c('hfs',s,o.s,s+'s')).join('')}</div>`:''}
 <p class="label" style="margin-top:14px">${L('hfRate')}</p><div class="chips wrap">${RATES.map(r=>c('hfr',r,hfR(),rLbl(r))).join('')}</div>
 <p class="label" style="margin-top:14px">${L('hfN')}</p><div class="chips">${[10,20,50].map(n=>c('hfn',n,o.n,n)).join('')}</div>
 <label class="tog" style="margin-top:8px"><input type="checkbox" id="hfX" ${o.x?'checked':''}><span>${L('hfExp')}</span></label>
 <p class="mute sm" style="margin:10px 0">${L('hfTips')}</p>${!hasTaVoice()&&!EN()?`<p class="hfwarn">${TTS_HELP.ta}</p>`:''}<button id="hfTest" style="width:100%;margin-bottom:8px">${ic('vol',18)} ${L('testVoice')}</button>
 <button class="pri" id="hfStart" style="width:100%">${ic('play',18)} ${L('hfStart')} · ${Math.min(o.n,pool().length)} Q</button></div>`)}
function vHF(){const it=X.qz.items[Math.min(X.qz.i,X.qz.items.length-1)],n=X.qz.items.length,ab=EN()?'ABCD':'அஆஇஈ',show=it.pick!=null||(X.hf&&X.hf.reveal);
 return `<div class="view hf"><div class="qtop"><button id="hfStop" aria-label="${L('hfStop')}">${ic('x',20)}</button><div class="bar"><i style="width:${X.qz.i/n*100}%"></i></div><span class="chip">${Math.min(X.qz.i+1,n)}/${n}</span></div>
 <p class="label" style="margin-left:0">🎧 ${X.qz.mode==='hf'?L('hfVoice'):L('hfListen')} · ${qMeta(it.q)}</p>
 <p class="qs${it.q.p?' pl':''}">${esc(it.q.q)}</p>
 ${it.opts.map((o,j)=>{const c=show?(o.c?'ok':(it.pick===j?'bad':'')):'';return `<button class="opt ${c}" data-hfo="${j}" ${show?'disabled':''}><span class="k">${ab[j]}</span><span>${esc(o.t)}</span>${c==='ok'?ic('check',20):c==='bad'?ic('x',20):'<span></span>'}</button>`}).join('')}
 <p id="hfWarn" class="hfwarn" role="alert" hidden></p><div class="hfbar ${X.hf&&X.hf.phase==='listen'?'live':''}"><span class="mic">${X.hf&&X.hf.phase==='listen'?'🎙️':X.hf&&X.hf.paused?'⏸️':'🔊'}</span><div><b id="hfSt"></b><small id="hfHeard" class="mute"></small></div></div>
 <div class="hfc"><button id="hfRep">${ic('redo',18)} ${L('hfRep')}</button><button id="hfPause">${X.hf&&X.hf.paused?L('hfResume'):L('hfPause')}</button><button id="hfSkip">${L('hfSkip')} ${ic('right',18)}</button></div>
 <p class="label" style="margin:14px 0 4px">⚡ ${L('hfRate')}</p><div class="chips wrap">${RATES.map(r=>`<button data-hfr="${r}" aria-pressed="${r===hfR()}">${rLbl(r)}</button>`).join('')}</div></div>`}
function hfClick(id,d){
 if(id==='hfGo'){hfSheet();return true}
 if(d.hfm){HF().m=d.hfm;save();hfSheet();return true}
 if(d.hfs){HF().s=+d.hfs;save();hfSheet();return true}
 if(d.hfn){HF().n=+d.hfn;save();hfSheet();return true}
 if(d.hfrs){HF().r=+d.hfrs;save();render();try{synth.cancel();const u=new SpeechSynthesisUtterance(EN()?'This is the new speed.':'இது புதிய வேகம்.');u.lang=EN()?'en-IN':'ta-IN';u.rate=(EN()?1:.92)*hfR();const v=voiceFor(EN()?'en':'ta');if(v)u.voice=v;synth.speak(u)}catch(e){}return true}
 if(d.hfr){HF().r=+d.hfr;save();if(!X.qz||X.qz.mode!=='hf'&&X.qz.mode!=='hl'||!X.hf)hfSheet();else{if(X.hf.phase==='speak'&&!X.hf.paused){X.hf.tok=Math.random();try{synth&&synth.cancel()}catch(e){}X.hf.tries=0;setTimeout(hfRun,300)}render()}return true}
 if(id==='hfTest'){try{synth.cancel();const u=new SpeechSynthesisUtterance(EN()?'This is how questions will be read.':'கேள்விகள் இப்படி வாசிக்கப்படும். அ. கம்பர். ஆ. இளங்கோவடிகள்.');u.lang=EN()?'en-IN':'ta-IN';u.rate=(EN()?1:.92)*hfR();const v=voiceFor(EN()?'en':'ta');if(v)u.voice=v;u.onerror=e=>toast('🔇 '+(e.error||'error')+' – '+(EN()?TTS_HELP.en:TTS_HELP.ta).slice(0,120));synth.speak(u)}catch(e){toast(L('hfNoTts'))}return true}
 if(id==='hfStart'){HF().x=!!($('hfX')&&$('hfX').checked);hfBegin();return true}
 if(!X.hf&&!(X.qz&&(X.qz.mode==='hf'||X.qz.mode==='hl')))return false;
 if(id==='hfStop'){hfEnd();return true}
 if(id==='hfPause'){hfPause();return true}
 if(id==='hfRep'||id==='hfSkip'){if(!X.hf)return true;if(id==='hfSkip'){const it=X.qz.items[X.qz.i];if(it&&it.pick==null)it.skip=true;X.qz.i++}X.hf.tok=Math.random();X.hf.paused=false;try{synth&&synth.cancel()}catch(e){}try{X.hf.rec&&X.hf.rec.abort()}catch(e){}X.hf.tries=0;setTimeout(hfRun,300);return true}
 if(d.hfo!=null&&X.hf&&(X.qz.mode==='hf'||X.qz.mode==='hl')){const it=X.qz.items[X.qz.i];if(it.pick!=null||X.hf.reveal)return true;it.pick=+d.hfo;X.hf.g=true;X.hf.paused=false;X.hf.tok=Math.random();try{synth&&synth.cancel()}catch(e){}try{X.hf.rec&&X.hf.rec.abort()}catch(e){}const ok=it.opts[it.pick].c,tok=X.hf.tok;render();
  setTimeout(()=>sayP(ok?(EN()?'Correct!':'சரி!'):(EN()?'Wrong. The answer is ':'தவறு. சரியான விடை: ')+(ok?'':ans(it.q))+(HF().x&&it.q.e?'. '+it.q.e:''),hfLang()).then(()=>hfAlive(tok)&&hfGap()).then(()=>{if(hfAlive(tok)){X.qz.i++;hfRun()}}),300);return true}
 return false}
function gmOpen(id,seq=gmSeq()){const i=seq.findIndex(t=>t.id===id),L1=k=>(GM().lv[k]||0)>=1;return i===0||L1(id)||(i>0&&L1(seq[i-1].id))}
function gmNextId(seq=gmSeq()){return (seq.find(t=>gmOpen(t.id,seq)&&!(GM().lv[t.id]>=1))||seq.find(t=>(GM().lv[t.id]||0)<3)||{}).id}
const sdLine=()=>{const g=GM().goal||60,p=gmToday()/g;return L(p>=1?'sd3':p>=.5?'sd2':p>0?'sd1':'sd0')};
// one unit's kolam: pulli grid + a loop per level around each topic dot, wave lines between neighbours
function gmKolam(u,seq,nid){const G=GM(),ts=u.ts,C=3,R=Math.ceil(ts.length/C),H=R*124,cx=i=>50+100*(i%C),cy=i=>48+124*Math.floor(i/C);
 const lvl=t=>G.lv[t.id]||0,done=ts.every(t=>lvl(t)>=1),full=ts.every(t=>lvl(t)>=3),an=G.anim||{};
 let s='';for(let y=0;y<=R*2;y++)for(let x=0;x<=6;x++)s+=`<circle cx="${x*50}" cy="${-14+y*62}" r="1.6" class="kp"/>`;
 ts.forEach((t,i)=>{const x=cx(i),y=cy(i),l=lvl(t),r=30,dr=(k)=>an.id===t.id&&an.lv===k?' draw':'';
  if(i%C<C-1&&i+1<ts.length&&l>=1&&lvl(ts[i+1])>=1)s+=`<path class="kl kw" d="M${x+r} ${y} q25 -16 ${100-2*r} 0"/>`;
  if(i+C<ts.length&&l>=1&&lvl(ts[i+C])>=1)s+=`<path class="kl kw" d="M${x} ${y+r} q-16 ${(124-2*r)/2} 0 ${124-2*r}"/>`;
  if(l>=1)s+=`<path class="kl l1${dr(1)}" pathLength="1" d="M${x} ${y-r} Q${x+r} ${y-r} ${x+r} ${y} Q${x+r} ${y+r} ${x} ${y+r} Q${x-r} ${y+r} ${x-r} ${y} Q${x-r} ${y-r} ${x} ${y-r}Z"/>`;
  if(l>=2)s+=`<path class="kl l2${dr(2)}" pathLength="1" d="${[[1,1],[1,-1],[-1,-1],[-1,1]].map(([a,b])=>`M${x+a*9} ${y+b*9} q${a*22} ${b*4} ${a*16} ${b*16} q${-a*4} ${b*-22} ${-a*16} ${-b*16}`).join(' ')}"/>`;
  if(l>=3)s+=`<path class="kl l3${dr(3)}" pathLength="1" d="${Array.from({length:8},(_,k)=>{const a=k*Math.PI/4,b=(k+1)*Math.PI/4,R2=r+7;return `M${(x+R2*Math.cos(a)).toFixed(1)} ${(y+R2*Math.sin(a)).toFixed(1)} A9 9 0 0 1 ${(x+R2*Math.cos(b)).toFixed(1)} ${(y+R2*Math.sin(b)).toFixed(1)}`}).join(' ')}"/>`;
  if(!l)s+=`<path class="kg" d="M${x} ${y-r} Q${x+r} ${y-r} ${x+r} ${y} Q${x+r} ${y+r} ${x} ${y+r} Q${x-r} ${y+r} ${x-r} ${y} Q${x-r} ${y-r} ${x} ${y-r}Z"/>`;
  s+=`<circle cx="${x}" cy="${y}" r="${l?7:5.5}" class="kc${l?' on':''}"/>`});
 const btns=ts.map((t,i)=>{const op=gmOpen(t.id,seq),l=lvl(t),nm=t.nm[EN()?1:0];
  return `<button class="kd${op?'':' lk'}${t.id===nid?' nx':''}" data-gm="${t.id}" style="left:${(i%C)*33.333}%;top:${Math.floor(i/C)*124/H*100}%;height:${124/H*100}%" aria-label="${esc(nm)} · ${l}/3${op?'':' · '+esc(L('gmLocked'))}">${t.id===nid?`<span class="kn">${L('gmNow')}</span>`:''}<span class="kt">${op?'':'🔒 '}${esc(nm)}</span><span class="kv">${l>=3?'✓':'●'.repeat(l)+'○'.repeat(3-l)}</span></button>`}).join('');
 return `<div class="kol${done?' done':''}${full?' full':''}" style="aspect-ratio:300/${H}"><svg viewBox="0 0 300 ${H}" aria-hidden="true">${s}</svg>${btns}</div>`}
function vPlay(){
 if(X.qz&&X.qz.gm)return X.qz.done?vResult():vQ();
 if(!X.TN||(gmB()==='g'&&!X.GS)){Promise.all([loadTN(),gmB()==='g'?loadGS():null]).then(()=>{if((location.hash||'')==='#play')render()});return `${top()}<div class="view"><p class="mute">${L('loadingQ')}</p></div>`}
 const G=GM(),g=G.goal||60,a=gmToday(),us=gmUnits(),seq=us.flatMap(u=>u.ts),nid=gmNextId(seq);
 const head=`<section class="hero gmh">${KOLAM}<div class="row" style="flex-wrap:nowrap;gap:12px;align-items:flex-end">${sudar(a/g,58)}<div class="grow"><p class="date">${L('gmTot',{n:G.pts})}</p><h1 style="margin:2px 0">${L('gmT')}</h1><p style="opacity:.9;margin:0">${L('gmSub')}</p></div></div>
  <div class="gmbar" role="img" aria-label="${esc(L('gmToday',{a,g}))}"><i style="width:${Math.min(100,a/g*100)}%"></i></div><p class="sm" style="margin:6px 0 0;opacity:.95"><b>${L('gmToday',{a,g})}</b></p></section>`;
 const tip=`<div class="card tch gmsd"><div class="av" aria-hidden="true">🪔</div><div><div class="who">${L('sudar')}</div><div class="bub"><p>${esc(sdLine())}</p></div></div></div>`;
 const goal=G.goal?'':`<div class="card"><h3 style="margin:0 0 4px">${L('gmGoalQ')}</h3><p class="mute sm" style="margin:0 0 10px">${L('gmGoalH')}</p><div class="gmgl">${GMGOALS.map(v=>`<button data-gmg="${v}"><b>${v}</b><small>${L('gmG'+v)}</small></button>`).join('')}</div></div>`;
 const kol=us.map(u=>{const n=u.ts.length,d=u.ts.filter(t=>(G.lv[t.id]||0)>=1).length;return `<div class="card kcard${d===n?' done':''}"><div class="row" style="justify-content:space-between;margin-bottom:6px"><h3 style="margin:0">${esc(u.nm[EN()?1:0])}</h3><span class="chip">${d===n?'🌼 '+L('gmUnitDone'):L('gmUnitN',{a:d,n})}</span></div>${gmKolam(u,seq,nid)}</div>`}).join('');
 G.anim=null;
 const sbs=`<div class="seg" role="group" aria-label="${esc(L('gmSbL'))}"><button data-gmsb="t" aria-pressed="${gmB()==='t'}">${L('gmSbT')}</button><button data-gmsb="g" aria-pressed="${gmB()==='g'}">${L('gmSbG')}</button></div>`;
 const tabs=cloudOn()?`<div class="seg" role="group" style="margin-top:12px"><button data-pltab="k" aria-pressed="${X.plTab==='k'}">🪔 ${L('gmT')}</button><button data-pltab="l" aria-pressed="${X.plTab==='l'}">👥 ${L('lgCirc')}</button></div>`:'';
 if(X.plTab==='l'&&cloudOn())return `${top()}<div class="view">${head}${tabs}<div class="sec">${vLeague()}</div></div>`;
 return `${top()}<div class="view">${head}${tabs}<div class="sec stack">${goal}${tip}${sbs}${kol}<p class="mute sm" style="text-align:center">${L('gmFew')}</p>
 <div class="row" style="justify-content:center;gap:8px;flex-wrap:wrap"><button class="ghost" id="gmSnd">${L(G.snd?'gmSndOn':'gmSndOff')}</button>${G.goal?`<button class="ghost" id="gmGoal">🎯 ${L('gmGoalCh',{g:G.goal})}</button>`:''}<button class="ghost" id="gmHow">❔ ${L('gmHow')}</button></div></div></div>`}
async function gmStart(id,jump){const sb=gmSb(id);await (sb==='g'?loadGS():loadTN());const t=gmSeq(sb).find(x=>x.id===id);if(!t)return;
 const w=shuffle(t.qs.filter(q=>X.st.wrong[q.id])),r=shuffle(t.qs.filter(q=>!X.st.wrong[q.id])),p=w.concat(r).slice(0,GMN);
 X.qz=mkQz('pr',p,F.sp);X.qz.items.forEach(x=>{if(x.q.p)x.opts=x.q.o.map((t,j)=>({t,c:j===x.q.a}))});
 X.qz.gm=id;X.qz.jump=!!jump;X.qz.g={pts:0,combo:0,first:0};X.qz.fk='g:'+id;X.qz.xname=t.nm[EN()?1:0];
 if(location.hash!=='#play')location.hash='#play';else render();scrollTo(0,0)}
function gmPick(it){const ok=it.opts[it.pick].c,g=X.qz.g;
 if(ok){let p=it.rd?5:10;if(!it.rd)g.first++;g.combo++;if(g.combo%3===0){p+=5;it.cb=1;gmSnd('combo')}else gmSnd('ok');g.pts+=p;it.gp=p}
 else{g.combo=0;gmSnd('bad');if(X.qz.items.filter(x=>x.q.id===it.q.id).length<3)X.qz.items.push({q:it.q,opts:it.q.p?it.opts.map(o=>({...o})):shuffle(it.opts.map(o=>({...o}))),pick:null,rd:1})}}
function vGmRes(){const x=X.qz.gx,G=GM(),g=G.goal||60,a=gmToday(),big=x.up||x.goal||x.unit;
 const line=x.jump?L(x.up?'gmJumpOk':'gmJumpNo'):x.up?(x.lv>=3?L('gmMast'):L('gmUp',{l:x.lv})):L('gmPassNo');
 const sd=L(x.first>=x.n0-1?'sdR1':X.qz.items.some(i=>i.rd&&isOk(i))?'sdR2':'sdR3');
 return `${top()}<div class="view stack"><div class="card gmres${big?' big':''}" style="text-align:center"><div class="burst" aria-hidden="true">${Array.from({length:14},(_,i)=>`<i style="--a:${i*360/14}deg"></i>`).join('')}</div>
 ${sudar(a/g,70)}<p class="label" style="margin:6px 0 0">${L('gmRound')} · ${esc(X.qz.xname||'')}</p><div class="gmbig">+${x.pts} <small>${L('gmPts')}</small></div>
 <p style="margin:2px 0 8px">${L('gmFirst',{s:x.first,n:x.n0})}</p><p class="gmline"><b>${line}</b></p><p class="kv" style="font-size:20px;letter-spacing:4px">${x.lv>=3?'✓':'●'.repeat(x.lv)+'○'.repeat(3-x.lv)}</p>
 ${x.next?`<p class="gmline">${L('gmNext',{t:esc(x.next)})}</p>`:''}${x.unit?`<p class="gmline">🌼 ${L('gmUnitDone')}</p>`:''}${x.goal?`<p class="gmline">${L('gmGoalHit')}</p>`:''}
 <div class="gmbar sm2"><i style="width:${Math.min(100,a/g*100)}%"></i></div><p class="mute sm" style="margin:4px 0 12px">${L('gmToday',{a,g})}</p>
 <button class="pri" id="gmAgain" style="width:100%">${ic('redo',18)} ${L('gmAgain')}</button><button id="gmBack" style="width:100%;margin-top:8px">${L('gmBack')}</button></div>
 <div class="card tch"><div class="av" aria-hidden="true">🪔</div><div><div class="who">${L('sudar')}</div><div class="bub"><p>${esc(sd)}</p></div></div></div>
 ${rvList()}</div>`}
function gmClick(b,id,d){
 if(d.gm){const seq=gmSeq(gmSb(d.gm));if(gmOpen(d.gm,seq)){gmStart(d.gm);return true}
  const t=seq.find(x=>x.id===d.gm);sheet(`<div class="scrim" data-close="1"></div><div class="panel" role="dialog" aria-modal="true" aria-labelledby="gmJ"><div class="in"><div class="grab"></div><h3 id="gmJ">🔒 ${esc(t?t.nm[EN()?1:0]:'')}</h3><p class="mute">${L('gmJumpH')}</p><button class="pri" data-gmj="${d.gm}" style="width:100%;margin-top:10px">${L('gmJump')}</button><button data-close="1" style="width:100%;margin-top:8px">${L('back')}</button></div></div>`);return true}
 if(d.gmj){unsheet();gmStart(d.gmj,1);return true}
 if(d.gmg){GM().goal=+d.gmg;save();render();return true}
 if(d.gmsb){GM().sb=d.gmsb==='g'?'g':'t';save();render();return true}
 if(id==='gmGoal'){const G=GM(),i=GMGOALS.indexOf(G.goal);G.goal=GMGOALS[(i+1)%GMGOALS.length];save();render();toast('🎯 '+G.goal+' '+L('gmPts'));return true}
 if(id==='gmSnd'){const G=GM();G.snd=G.snd?0:1;save();render();if(G.snd)gmSnd('ok');return true}
 if(id==='gmHow'){sheet(`<div class="scrim" data-close="1"></div><div class="panel" role="dialog" aria-modal="true" aria-labelledby="gmH"><div class="in"><div class="grab"></div><h3 id="gmH">❔ ${L('gmHow')}</h3><p>${L('gmHowT')}</p><button class="pri" data-close="1" style="width:100%;margin-top:10px">OK</button></div></div>`);return true}
 if(id==='gmAgain'&&X.qz&&X.qz.gm){gmStart(X.qz.gm);return true}
 if(id==='gmBack'||id==='gmOpen'){X.qz=X.qz&&X.qz.gm?null:X.qz;if(location.hash!=='#play')location.hash='#play';else render();scrollTo(0,0);return true}
 return false}
// best earlier week from this phone's own game days (for "your best week ever")
function lgBestPrev(){const d=GM().d,w0=mkWk(),t={};for(const k in d){const w=wkOfDay(k);if(w<w0)t[w]=(t[w]||0)+d[k]}return Math.max(0,...Object.values(t))}
function lgPubCard(){const g=LG();
 if(!g.pub)return `<div class="card lgpub"><h3 style="margin:0 0 4px">${L('lgPubT')}</h3><p class="mute sm" style="margin:0 0 10px">${L('lgPubP')}</p><button class="pri" id="lgPub" style="width:100%">${L('lgPubGo')}</button></div>`;
 const b=g.pb,me=lgNm(g.pub.nm,g.pub.num);if(!b)return `<div class="card lgpub"><h3 style="margin:0">${L('lgPubT')}</h3><p class="sm">${L('lgPubMe',{n:esc(me)})}</p></div>`;
 const tot=b.mem.reduce((a,m)=>a+m.p,0),mine=b.mem.find(m=>m.me),cur=lgPts(mkWk()),best=lgBestPrev(),nx=LGB[b.band];
 const notes=[best>0&&cur>best?L('lgBest'):'',b.pband!=null&&b.band>b.pband?L('lgUpNow'):nx&&mine&&mine.p>=nx?L('lgUpNext'):''].filter(Boolean);
 const rows=b.mem.map((m,i)=>`<li class="lgr${m.me?' me':''}"><span class="lgn">${i+1}</span><span class="grow">${esc(lgNm(m.nm,m.n))}${m.fl?' 🌸':''}${m.me?` <small class="mute">(${L('lgYou')})</small>`:''}</span><span class="lgs">${m.st?`🔥${m.st}`:''}</span><b class="lgp">${m.p}</b></li>`).join('');
 return `<div class="card lgpub"><div class="row" style="flex-wrap:nowrap;gap:12px;align-items:center">${lgKolam(tot,b.mem.length)}<div class="grow"><span class="chip">${L('lgPubT')}</span><h3 style="margin:4px 0 2px">${L('lgPubGrp')}</h3><p class="sm" style="margin:0"><b>${L('lgTot',{n:tot})}</b></p><p class="mute sm" style="margin:2px 0 0">${L('lgPubMe',{n:esc(me)})}</p></div></div>
 ${notes.map(n=>`<p class="lgnote">${n}</p>`).join('')}<ol class="lgl">${rows}</ol>${b.mem.some(m=>m.fl)?`<p class="mute sm" style="margin:6px 0 0">${L('lgFlower')}</p>`:''}<p class="mute sm" style="margin:6px 0 0">${L('lgPubNew')}</p>
 <div class="row" style="gap:6px;margin-top:10px;flex-wrap:wrap"><button class="ghost" id="lgPub">${L('lgPubRen')}</button><button class="ghost" id="lgPubOut">${L('lgLeave')}</button></div></div>`}
function lgPubPick(){const g=LG(),cur=g.pub?g.pub.nm:-1;
 sheet(`<div class="scrim" data-close="1"></div><div class="panel" role="dialog" aria-modal="true" aria-labelledby="lgPH"><div class="in"><div class="grab"></div><h3 id="lgPH">${L('lgPubPick')}</h3><p class="mute sm" style="margin:0 0 10px">${L('lgPubPickP')}</p>
 <div class="lgpick">${LGN.map((x,i)=>`<button class="${i===cur?'pri':'ghost'}" data-lgpn="${i}">${i<20?'🌼':'🪶'} ${x[EN()?1:0]}</button>`).join('')}</div></div></div>`)}
function lgBoard(b){const tot=b.mem.reduce((a,m)=>a+m.p,0),ptot=b.mem.reduce((a,m)=>a+m.pp,0),top3=b.mem.filter(m=>m.pp>0).sort((a,c)=>c.pp-a.pp).slice(0,3).map(m=>m.seat);
 const rows=b.mem.map((m,i)=>`<li class="lgr${m.me?' me':''}"><span class="lgn">${i+1}</span><span class="grow">${esc(m.nm)}${top3.includes(m.seat)?' 🌸':''}${m.me?` <small class="mute">(${L('lgYou')})</small>`:''}</span><span class="lgs">${m.st?`🔥${m.st}`:''}</span><b class="lgp">${m.p}</b>${b.t==='c'&&!m.me?`<button class="ghost lgx" data-lgrep="${b.id}" data-seat="${m.seat}" data-nm="${esc(m.nm)}" aria-label="${esc(L('lgRep'))}: ${esc(m.nm)}">⋯</button>`:''}</li>`).join('');
 return `<div class="card lgb"><div class="row" style="flex-wrap:nowrap;gap:12px;align-items:center">${lgKolam(tot,b.mem.length)}<div class="grow"><span class="chip">${b.t==='m'?'🧑‍🏫 '+L('lgMent'):'👥 '+L('lgCirc')}</span><h3 style="margin:4px 0 2px">${esc(b.name)}</h3><p class="sm" style="margin:0"><b>${L('lgTot',{n:tot})}</b></p>${ptot?`<p class="mute sm" style="margin:2px 0 0">${L('lgFest',{n:ptot})}</p>`:''}</div></div>
 <ol class="lgl">${rows}</ol>${top3.length?`<p class="mute sm" style="margin:6px 0 0">${L('lgFlower')}</p>`:''}
 ${b.t==='c'?`<div class="row" style="gap:6px;margin-top:10px;flex-wrap:wrap"><button class="ghost" data-lgsh="${esc(b.code)}" data-nm="${esc(b.name)}">${L('lgShare')} · <b>${esc(b.code)}</b></button><button class="ghost" data-lgren="${b.id}">${L('lgRen')}</button><button class="ghost" data-lgout="${b.id}" data-nm="${esc(b.name)}">${L('lgLeave')}</button></div>`:''}</div>`}
function vLeague(){if(!cloudOn())return '';const g=LG();
 const head=`<h2 class="gh" style="margin-top:8px">👥 ${L('lgT')}</h2><p class="mute sm" style="margin:-4px 0 10px">${L('lgP')}</p>`;
 if(!meId())return `${head}${g.code?`<p class="sm">${L('lgLink',{c:esc(g.code)})}</p>`:''}<p class="sm">${L('lgSign')}</p>${cloudCard()}`;
 lgSync();const bs=(g.b&&g.b.boards)||[],circ=bs.filter(b=>b.t==='c'),ment=bs.filter(b=>b.t==='m'&&(b.own||g.on));
 const mentOff=!g.on&&asStudent().length?`<div class="card"><p style="margin:0 0 8px">🧑‍🏫 ${L('lgMentOn')}</p><button class="pri" id="lgMent" style="width:100%">${L('lgMentGo')}</button></div>`:'';
 const inv=g.code&&circ.length<3?`<div class="card" style="border-color:var(--brand)"><p style="margin:0 0 8px"><b>${L('lgLink',{c:esc(g.code)})}</b></p><input id="lgA" type="hidden" value="${esc(g.code)}"><label class="label" for="lgB">${L('lgNick')}</label><input id="lgB" maxlength="24" autocomplete="nickname" value="${esc(X.st.settings.name||'')}"><p class="mute sm" style="margin:6px 0 10px">${L('lgNickH')}</p><div class="two"><button class="ghost" id="lgNo">${L('back')}</button><button class="pri" id="lgGo" data-kind="join">${L('lgJoinB')}</button></div></div>`:'';
 return `${head}${g.err&&!g.b?`<p class="mute sm">${L('lgOff')}</p>`:''}<div class="stack">${inv}${mentOff}${ment.concat(circ).map(lgBoard).join('')}${circ.length?'':`<p class="mute sm" style="text-align:center">${L('lgEmpty')}</p>`}
 <div class="two">${circ.length<3?`<button class="pri" id="lgNew">${L('lgNew')}</button>`:''}<button id="lgJoin"${circ.length>=3?' disabled':''}>${L('lgJoin')}</button></div>${lgPubCard()}</div>`}
function lgForm(kind,id,nm){const g=LG(),nick=X.st.settings.name||'';const f=kind==='new'?`<label class="label" for="lgA">${L('lgName')}</label><input id="lgA" maxlength="40" autocomplete="off">`:kind==='join'?`<label class="label" for="lgA">${L('lgCode')}</label><input id="lgA" maxlength="6" autocomplete="off" autocapitalize="characters" style="text-transform:uppercase;letter-spacing:3px" value="${esc(g.code||'')}">`:'';
 sheet(`<div class="scrim" data-close="1"></div><div class="panel" role="dialog" aria-modal="true" aria-labelledby="lgH"><div class="in"><div class="grab"></div><h3 id="lgH">${kind==='new'?L('lgNew'):kind==='join'?L('lgJoin'):L('lgRen')}</h3>${f}
 <label class="label" for="lgB">${L('lgNick')}</label><input id="lgB" maxlength="24" autocomplete="nickname" value="${esc(nick)}"><p class="mute sm" style="margin:6px 0 12px">${L('lgNickH')}</p>
 <button class="pri" id="lgGo" data-kind="${kind}" data-id="${id||''}" style="width:100%">${kind==='new'?L('lgCreate'):kind==='join'?L('lgJoinB'):'OK'}</button></div></div>`)}
const lgErr=e=>{const m=String(e&&e.message||'');return toast(L(/max 3/.test(m)?'lgMax':/no such/.test(m)?'lgBad':/full/.test(m)?'lgFull':/too many/.test(m)?'lgMany':/name/.test(m)?'lgNeed':'lgOff'))};
async function lgClick(id,d){
 if(id==='lgNew'||id==='lgJoin'){lgForm(id==='lgNew'?'new':'join');return true}
 if(d.lgren){lgForm('ren',d.lgren);return true}
 if(id==='lgGo'){const a=($('lgA')||{}).value||'',bn=($('lgB').value||'').trim(),k=d.kind;if(!bn||(k!=='ren'&&!a.trim()))return toast(L('lgNeed')),true;
  try{if(k==='new')await rpc('lb_circle_create',{p_name:a.trim(),p_nick:bn});else if(k==='join'){await rpc('lb_circle_join',{p_code:a.trim().toUpperCase(),p_nick:bn});LG().code=''}else await rpc('lb_circle_nick',{p_id:+d.id,p_nick:bn});
   LG().on=true;save();unsheet();await lgSync(true)}catch(e){lgErr(e)}return true}
 if(id==='lgSee'){X.plTab='l';if(location.hash!=='#play')location.hash='#play';else render();scrollTo(0,0);return true}
 if(id==='lgFestX'){LG().fest=mkWk();save();render();return true}
 if(id==='lgPub'){lgPubPick();return true}
 if(d.lgpn!=null){try{const j=await rpc('lb_pub_join',{p_nm:+d.lgpn});const g=LG();g.pub={nm:num(j&&j.nm,0,39),num:num(j&&j.num,100,999)};g.on=true;save();unsheet();await lgSync(true)}catch(e){lgErr(e)}return true}
 if(id==='lgPubOut'){sheet(`<div class="scrim" data-close="1"></div><div class="panel" role="dialog" aria-modal="true" aria-labelledby="lgL"><div class="in"><div class="grab"></div><h3 id="lgL">${L('lgPubLeaveQ')}</h3><p class="mute">${L('lgPubLeaveP')}</p><button class="pri" data-lgpubbye="1" style="width:100%;margin-top:10px">${L('lgLeave')}</button><button data-close="1" style="width:100%;margin-top:8px">${L('back')}</button></div></div>`);return true}
 if(d.lgpubbye){try{await rpc('lb_pub_leave',{});const g=LG();g.pub=null;g.pb=null;save();unsheet();await lgSync(true)}catch(e){lgErr(e)}return true}
 if(id==='lgNo'){LG().code='';save();render();return true}
 if(id==='lgMent'){LG().on=true;save();lgSync(true);toast('✔');return true}
 if(d.lgsh){const u=location.origin+location.pathname+'#lg='+d.lgsh,t=L('lgShareT',{n:d.nm,c:d.lgsh});try{if(navigator.share)await navigator.share({title:L('lgT'),text:t,url:u});else{await navigator.clipboard.writeText(t+' '+u);toast('📋 '+d.lgsh)}}catch(e){}return true}
 if(d.lgout){sheet(`<div class="scrim" data-close="1"></div><div class="panel" role="dialog" aria-modal="true" aria-labelledby="lgL"><div class="in"><div class="grab"></div><h3 id="lgL">${L('lgLeaveQ',{n:esc(d.nm)})}</h3><p class="mute">${L('lgLeaveP')}</p><button class="pri" data-lgbye="${d.lgout}" style="width:100%;margin-top:10px">${L('lgLeave')}</button><button data-close="1" style="width:100%;margin-top:8px">${L('back')}</button></div></div>`);return true}
 if(d.lgbye){try{await rpc('lb_circle_leave',{p_id:+d.lgbye});unsheet();await lgSync(true)}catch(e){lgErr(e)}return true}
 if(d.lgrep){sheet(`<div class="scrim" data-close="1"></div><div class="panel" role="dialog" aria-modal="true" aria-labelledby="lgR"><div class="in"><div class="grab"></div><h3 id="lgR">${L('lgRep')}</h3><p class="mute">${L('lgRepQ',{n:esc(d.nm)})}</p><button class="pri" data-lgrep2="${d.lgrep}" data-seat="${d.seat}" style="width:100%;margin-top:10px">${L('lgRep')}</button><button data-close="1" style="width:100%;margin-top:8px">${L('back')}</button></div></div>`);return true}
 if(d.lgrep2){try{await rpc('lb_circle_report',{p_id:+d.lgrep2,p_seat:+d.seat});unsheet();toast(L('lgRepOk'));lgSync(true)}catch(e){lgErr(e)}return true}
 return false}
const vCache={};
async function playVoice(path,btn){if(!VPATH.test(path))return;try{if(!vCache[path]){await sbFresh();const r=await fetch(`${CLOUD.url}/storage/v1/object/authenticated/lb-voice/${path.split('/').map(encodeURIComponent).join('/')}`,{headers:{apikey:CLOUD.key,Authorization:'Bearer '+C().at}});if(!r.ok)throw new Error('HTTP '+r.status);vCache[path]=URL.createObjectURL(await r.blob())}
 const a=new Audio(vCache[path]);if(btn)btn.disabled=true;a.onended=a.onerror=()=>{if(btn)btn.disabled=false};await a.play()}catch(e){if(btn)btn.disabled=false;toast(L('cloudFail')+' '+e.message)}}
function bubble(x,showFrom,timeOnly){const me=meId(),mine=x.from_mentor?x.mentor_id===me:x.student_id===me,b=x.body||{},l=MT().links.find(l=>l.student_id===x.student_id&&l.mentor_id===x.mentor_id);
 const when=new Date(x.created_at).toLocaleString(L('dateFmt'),timeOnly?{hour:'2-digit',minute:'2-digit'}:{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
 let inner='';
 if(x.kind==='text')inner=`<p>${esc(b.t||'')}</p>`;
 else if(x.kind==='react')inner=`<p style="font-size:26px;line-height:1.2">${esc(b.e||'')}</p>`;
 else if(x.kind==='voice')inner=`<button class="ghost" data-play="${esc(b.p||'')}" style="min-height:40px">${ic('play',18)} ${L('mPlay')} · ${Math.round(b.d||0)}s</button>`;
 else if(x.kind==='target')inner=`<p><b>🎯 ${L('mTgt')}</b><br>${L('mTgtL',{q:b.q||0,m:b.m||0})}</p>`;
 else if(x.kind==='task'){const res=x.student_id===me?(X.st.tasks||{})[x.id]:((MT().sums[x.student_id]||{}).data||{}).tasks?.[x.id],late=!res&&b.due&&b.due<dk();
  inner=`<p><b>📝 ${esc(b.title||L('mTask'))}</b><br><span class="sm">${L('mTaskL',{n:b.n||0,s:b.sp||0})}${b.due?' · '+L('mDue',{d:fmtD(b.due)}):''}</span></p>
  ${res?`<span class="xs ok">✓ ${L('mDone',{s:res.s,n:res.n})}</span>`:late?`<span class="xs bad">${L('mLate')}</span>`:''}
  ${x.student_id===me&&!res?`<button class="pri" data-task="${x.id}" style="width:100%;margin-top:8px">${ic('play',18)} ${L('mStart')}</button>`:''}`}
 return `<div class="mb${mine?' me':''}">${showFrom&&!mine?`<p class="mbt" style="margin-bottom:2px">${esc(l?linkName(l):'')}</p>`:''}${inner}<p class="mbt" style="margin-top:4px">${esc(when)}${mine&&x.seen_at?' · ✓✓':''}</p></div>`}
/* A conversation, grouped by day: a small date line, then that day's messages with times only. */
function thread(th){let d0='';return th.map(x=>{const d=new Date(x.created_at),k=d.toDateString(),hd=k!==d0?(d0=k,`<p class="dsep"><span>${esc(d.toLocaleDateString(L('dateFmt'),{weekday:'short',day:'numeric',month:'short'}))}</span></p>`):'';return hd+bubble(x,false,true)}).join('')}
let invPerm='msg',lastCode='';
function vMentors(){mtLoad();const me=meId();
 if(!cloudOn()||!me)return `${top()}<div class="view"><button class="ghost bkb" id="goBack">${L('back')}</button><h1 style="margin:6px 0 16px">${L('mT')}</h1><div class="card"><p class="mute" style="margin-bottom:12px">${L('mP')}</p><p style="margin-bottom:12px">${L('mNeedIn')}</p><button class="pri" id="cGo" style="width:100%">☁️ ${L('cloudTurnOn')}</button></div></div>`;
 const mine=asStudent(),msgs=MT().msgs.filter(x=>x.student_id===me);
 return `${top()}<div class="view"><button class="ghost bkb" id="goBack">${L('back')}</button><h1 style="margin:6px 0 6px">${L('mT')}</h1><p class="mute" style="margin-bottom:14px">${L('mP')}</p><div class="stack">
 ${mine.length?`<p class="label">${L('mMsgs')}</p>${mine.map(l=>{const th=msgs.filter(x=>x.mentor_id===l.mentor_id).slice(0,30).reverse();
  return `<div class="card"><h3>${esc(l.mentor_name||L('mMentor'))}</h3><div class="thread">${th.length?thread(th):`<p class="mute sm">${L('mNoMsgs')}</p>`}</div>
  <div class="row" style="gap:6px;margin-top:10px">${['🙏','👍','✅','😊'].map(e=>`<button class="ghost" data-sreact="${esc(l.mentor_id)}" data-e="${e}" style="min-height:40px;padding:0 10px;font-size:20px">${e}</button>`).join('')}</div>
  <div class="row" style="gap:8px;margin-top:8px"><input id="sr_${l.id}" maxlength="500" placeholder="${esc(L('mReply'))}"><button class="pri" data-sreply="${l.id}" style="flex:none">${ic('send',18)}</button></div></div>`}).join('')}`:''}
 <p class="label sec">${L('mMine')}</p><div class="card stack">${mine.length?mine.map(l=>`<div class="row" style="gap:10px;flex-wrap:wrap"><b class="grow">${esc(l.mentor_name||L('mMentor'))}</b>
  <select data-perm="${l.id}" aria-label="${esc(L('mPermL'))}" style="max-width:190px"><option value="view" ${l.perm==='view'?'selected':''}>${L('mPv')}</option><option value="msg" ${l.perm==='msg'?'selected':''}>${L('mPm')}</option></select>
  <button class="ghost" data-unlink="${l.id}" style="color:var(--acc)">${L('mRemove')}</button></div>`).join(''):`<p class="mute">${L('mNone')}</p>`}</div>
 <p class="label sec">${L('mInvT')}</p><div class="card stack"><p class="label" style="margin:0">${L('mPermL')}</p>
  <div class="stack" role="radiogroup">${['msg','view'].map(p=>`<label class="opt" style="grid-template-columns:28px minmax(0,1fr);min-height:56px;margin:0"><input type="radio" name="ip" value="${p}" ${invPerm===p?'checked':''}><span><b>${L(p==='msg'?'mPm':'mPv')}</b><br><span class="mute sm">${L(p==='msg'?'mPmD':'mPvD')}</span></span></label>`).join('')}</div>
  <button class="pri" id="mInv" style="width:100%">${ic('plus',18)} ${L('mMake')}</button>
  ${lastCode?`<div class="card" style="background:var(--accSoft);border-color:transparent;text-align:center"><p style="font-size:26px;font-weight:800;letter-spacing:3px">${esc(lastCode)}</p><p class="mute sm">${L('mCodeP')}</p><div class="two" style="margin-top:10px"><button id="mInvSh">${ic('send',18)} ${L('mShare')}</button><button id="mInvCp">${L('copy')}</button></div></div>`:''}
  ${MT().inv.length?`<p class="label" style="margin:6px 0 0">${L('mOpenInv')}</p>${MT().inv.map(i=>`<div class="row" style="gap:8px"><code class="grow">${esc(i.code)}</code><span class="mute xs">${L(i.perm==='msg'?'mPm':'mPv')}</span><button class="ghost" data-uninv="${esc(i.code)}">${L('mCancel')}</button></div>`).join('')}`:''}</div>
 <a class="card" href="#teach" style="display:flex;gap:12px;align-items:center;text-decoration:none;color:inherit;margin-top:6px">${ic('grad',22)}<span class="grow"><b>${L('mIam')}</b><br><span class="mute sm">${L('mIamP')}</span></span>${ic('right',18)}</a>
 </div></div>`}
const invUrl=c=>location.origin+location.pathname+'#join='+c;
let tGrp='',tStu=null;
function vTeach(){mtLoad();const me=meId(),m=MT();
 if(!cloudOn()||!me)return `${top()}<div class="view"><button class="ghost bkb" id="goBack">${L('back')}</button><h1 style="margin:6px 0 16px">${L('tT')}</h1><div class="card"><p style="margin-bottom:12px">${L('mNeedIn')}</p><button class="pri" id="cGo" style="width:100%">☁️ ${L('cloudTurnOn')}</button></div></div>`;
 const ls=asMentor(),groups=[...new Set(ls.map(l=>l.grp).filter(Boolean))].sort(),sel=ls.filter(l=>!tGrp||l.grp===tGrp),al=mtAlerts().filter(a=>sel.some(l=>l.student_id===a.sid));
 const sm=l=>(m.sums[l.student_id]||{}).data||null;
 const rank=sel.map(l=>{const d=sm(l);return{l,v:d?Math.round(d.wk.q*d.wk.a/100):0,d}}).sort((a,b)=>b.v-a.v);
 return `${top()}<div class="view"><button class="ghost bkb" id="goBack">${L('back')}</button><h1 style="margin:6px 0 14px">${L('tT')}</h1><div class="stack">
 <details class="card" ${ls.length?'':'open'}><summary><b>${L('tJoin')}</b></summary><div class="stack" style="margin-top:10px">
  <input id="tCode" maxlength="8" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="${esc(L('tCodePh'))}" value="${esc(m.pend||X.st.pendJoin||'')}" style="text-transform:uppercase;letter-spacing:2px">
  <label class="label" for="tName">${L('tName')}</label><input id="tName" maxlength="40" value="${esc(X.st.settings.name||'')}">
  <button class="pri" id="tJoinB" style="width:100%">${L('tJoin')}</button></div></details>
 ${ls.length?`${groups.length?`<div class="chips wrap">${['',...groups].map(g=>`<button data-tgrp="${esc(g)}" aria-pressed="${tGrp===g}">${g?esc(g):L('tAll')}</button>`).join('')}</div>`:''}
 ${al.length?`<div class="card missed" style="border:1px solid var(--acc)"><p class="label" style="margin:0 0 6px;color:var(--acc)">⚠ ${L('tAlerts')}</p>${al.slice(0,12).map(a=>`<p class="sm">• ${esc(a.t)}</p>`).join('')}</div>`:''}
 <div class="card"><p class="label" style="margin:0 0 8px">🏆 ${L('tRank')}</p>${rank.map((r,i)=>`<button class="uprow" data-stu="${esc(r.l.id)}" style="width:100%;background:none;border:0;border-top:1px solid var(--line);text-align:left;font:inherit;color:inherit;cursor:pointer">
  <b style="width:26px">${i+1}</b><span class="grow"><b>${esc(r.l.student_name||'?')}</b>${r.l.perm==='view'?` <span class="xs mute">👁</span>`:''}<br><span class="mute sm">${r.d?L('tWk',{q:r.d.wk.q,a:r.d.wk.a})+' · 🔥'+r.d.streak+(r.d.g?' · '+r.d.g.g:''):L('tPend')}</span></span>${ic('right',16)}</button>`).join('')}</div>
 ${(()=>{const msgable=sel.filter(l=>l.perm==='msg');return msgable.length>1?`<div class="card stack"><p class="label" style="margin:0">${L('tToAll',{n:msgable.length})}</p>${composer('g')}</div>`:''})()}`
 :`<div class="card"><p class="mute">${L('tNone')}</p></div>`}</div></div>`}
function composer(k){return `<div class="row" style="gap:8px"><input id="tm_${k}" maxlength="500" placeholder="${esc(L('tMsgPh'))}"><button class="pri" data-tsend="${k}" style="flex:none">${ic('send',18)}</button></div>
 <div class="row" style="gap:6px;flex-wrap:wrap">${['👏','🔥','💪','⭐','⚠️'].map(e=>`<button class="ghost" data-treact="${k}" data-e="${e}" style="min-height:40px;padding:0 10px;font-size:20px">${e}</button>`).join('')}<button class="ghost" data-treact="${k}" data-e="${esc(L('mCall'))}" style="min-height:40px;padding:0 10px">${L('mCall')}</button></div>
 <button id="trec_${k}" data-trec="${k}">${L('tRec')}</button>
 <details><summary>🎯 ${L('tTgtT')}</summary><div class="two" style="margin-top:8px"><label class="sm">${L('tTgtQ')}<input id="tq_${k}" type="number" min="0" max="500" value="40"></label><label class="sm">${L('tTgtM')}<input id="tmn_${k}" type="number" min="0" max="600" value="60"></label></div><button data-ttgt="${k}" style="width:100%;margin-top:8px">${L('tGive')}</button></details>
 <details><summary>📝 ${L('tTaskT')}</summary><div class="stack" style="margin-top:8px"><label class="sm">${L('tTaskTi')}<input id="tt_${k}" maxlength="80" placeholder="${esc(L('tTaskTiPh'))}"></label>
  <p class="label" style="margin:0">${L('tStdP')}</p><div class="chips wrap">${[6,7,8,9,10,11,12].map(s=>`<button data-tstd="${k}" data-s="${s}" aria-pressed="false">${s}</button>`).join('')}</div>
  <div class="two"><label class="sm">${L('tTaskN')}<input id="tn_${k}" type="number" min="5" max="200" value="20"></label><label class="sm">${L('tTaskDue')}<input id="td_${k}" type="date" value="${(()=>{const d=new Date();d.setDate(d.getDate()+1);return dk(d)})()}"></label></div>
  <button data-ttask="${k}" style="width:100%">${L('tGive')}</button></div></details>`}
function stuSheet(id){const l=MT().links.find(x=>x.id===+id);if(!l)return;tStu=l.id;const d=(MT().sums[l.student_id]||{}).data,upd=(MT().sums[l.student_id]||{}).updated_at;
 const th=MT().msgs.filter(x=>x.student_id===l.student_id&&x.mentor_id===meId()).slice(0,30).reverse(),mx=Math.max(1,...(d?d.days.map(x=>x.q):[1]));
 sheet(`<div class="scrim" data-close="1"></div><div class="panel" role="dialog" aria-modal="true" aria-labelledby="stT"><div class="in" style="max-height:88vh;overflow:auto"><div class="grab"></div>
 <h2 id="stT">${esc(l.student_name||'?')}</h2><p class="mute sm" style="margin-bottom:10px">${upd?L('tLast',{d:new Date(upd).toLocaleString(L('dateFmt'),{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}):L('tPend')}${d&&d.exam?' · '+esc(d.exam)+(d.examDate?' '+fmtD(d.examDate):''):''}</p>
 ${d?`<div class="wts">${[[d.wk.q,L('wkQ')],[d.wk.a+'%',L('wkAcc')],[d.wk.min,L('wkMin')],[d.wk.days+'/7',L('wkDays')],[d.wk.xk+'/'+(d.wk.xk+d.wk.xm),L('wkEx')],['🔥'+d.streak,L('streakN',{n:''}).trim()]].map(([v,t])=>`<div class="wt"><b>${esc(v)}</b><span>${t}</span></div>`).join('')}</div>
  <p class="label" style="margin:12px 0 4px">${L('tDays')}</p><div class="bars" role="img" aria-label="${esc(L('tDays'))}">${d.days.map(x=>`<i title="${esc(x.k)}: ${x.q}" class="${x.x[1]?'miss':''}" style="height:${Math.max(4,Math.round(x.q/mx*56))}px"></i>`).join('')}</div>
  ${d.weak.length?`<p class="label" style="margin:12px 0 4px">${L('tWeak')}</p>${d.weak.map(w=>`<p class="sm">🎯 ${esc(w.n)} – ${w.p}%</p>`).join('')}`:''}
  ${d.hist.length?`<p class="label" style="margin:12px 0 4px">${L('tRecent')}</p>${d.hist.slice().reverse().slice(0,6).map(h=>`<p class="sm">${fmtD(h.d)} · ${h.mode==='ex'?'⏱':h.mode==='hf'?'🎧':'✏️'} ${h.s}/${h.n} (${Math.round(h.s/Math.max(1,h.n)*100)}%)</p>`).join('')}`:''}`:`<p class="mute">${L('tPend')}</p>`}
 <p class="label" style="margin:14px 0 6px">${L('mMsgs')}</p><div class="thread">${th.length?thread(th):`<p class="mute sm">${L('mNoMsgs')}</p>`}</div>
 <div class="stack" style="margin-top:10px">${l.perm==='msg'?composer('s'):`<p class="mute sm">👁 ${L('tViewOnly')}</p>`}
 <div class="row" style="gap:8px"><input id="tg_s" maxlength="40" value="${esc(l.grp||'')}" placeholder="${esc(L('tGrpPh'))}" aria-label="${esc(L('tGrp'))}"><button data-tgsave="${l.id}" style="flex:none">${L('tGrpSave')}</button></div>
 <button class="ghost" data-tunlink="${l.id}" style="color:var(--acc)">${L('mRemove')}</button></div></div></div>`)}
/* recipients of a composer: 's' = the open student, 'g' = everyone (with message permission) in the current group */
const tTargets=k=>k==='s'?MT().links.filter(l=>l.id===tStu&&l.perm==='msg'):asMentor().filter(l=>(!tGrp||l.grp===tGrp)&&l.perm==='msg');
async function tSend(k,kind,body){const ls=tTargets(k);if(!ls.length)return;let n=0;
 try{await sbFetch('/rest/v1/lb_msgs',{method:'POST',headers:{Prefer:'return=minimal'},body:JSON.stringify(ls.map(l=>({student_id:l.student_id,mentor_id:meId(),from_mentor:true,kind,body})))});n=ls.length}
 catch(e){return toast(L('cloudFail')+' '+e.message)}
 toast(k==='s'?L('mSent'):L('tSent',{n}));await mtLoad(true);if(k==='s'&&tStu)stuSheet(tStu)}
let rec=null;
async function tRecord(k,btn){if(rec){rec.stop();return}
 if(!window.MediaRecorder||!navigator.mediaDevices?.getUserMedia)return toast(L('tRecNo'));
 let s;try{s=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){return toast(L('tRecNo'))}
 const type=['audio/webm;codecs=opus','audio/webm','audio/mp4','audio/ogg;codecs=opus'].find(t=>MediaRecorder.isTypeSupported(t))||'';
 const r=new MediaRecorder(s,type?{mimeType:type,audioBitsPerSecond:24000}:{}),ch=[],t0=Date.now();rec=r;btn.textContent=L('tStop');btn.classList.add('pri');
 const lim=setTimeout(()=>r.state==='recording'&&r.stop(),60e3);
 r.ondataavailable=e=>e.data.size&&ch.push(e.data);
 r.onstop=async()=>{clearTimeout(lim);s.getTracks().forEach(t=>t.stop());rec=null;btn.textContent=L('tRec');btn.classList.remove('pri');
  const base=(r.mimeType||type||'audio/webm').split(';')[0],ext={'audio/webm':'webm','audio/mp4':'m4a','audio/ogg':'ogg'}[base]||'webm',blob=new Blob(ch,{type:base}),dur=Math.round((Date.now()-t0)/1000);
  if(blob.size<500)return;if(blob.size>2e6)return toast(L('upBad'));
  const ls=tTargets(k);let ok=0;
  for(const l of ls){const path=`${meId()}/${l.student_id}/${Date.now()}-${rnd(6)}.${ext}`;
   try{await sbFresh();const u=await fetch(`${CLOUD.url}/storage/v1/object/lb-voice/${path}`,{method:'POST',headers:{apikey:CLOUD.key,Authorization:'Bearer '+C().at,'Content-Type':base},body:blob});if(!u.ok)throw new Error('HTTP '+u.status);
    await sbFetch('/rest/v1/lb_msgs',{method:'POST',headers:{Prefer:'return=minimal'},body:JSON.stringify({student_id:l.student_id,mentor_id:meId(),from_mentor:true,kind:'voice',body:{p:path,d:dur}})});ok++}
   catch(e){toast(L('cloudFail')+' '+e.message)}}
  if(ok){toast(k==='s'?L('mSent'):L('tSent',{n:ok}));await mtLoad(true);if(k==='s'&&tStu)stuSheet(tStu)}};
 r.start()}
/* homework: start it like a scheduled exam; the result goes into st.tasks and the mentor sees it in the summary */
async function startTask(id){const x=MT().msgs.find(m=>m.id===+id);if(!x)return;const b=x.body||{},std=(b.std||[]).filter(s=>s>=6&&s<=12);
 await ensureStds(std);if(!X.Q||!X.Q.length)return toast(L('loadingQ'));
 const p=shuffle((X.Q||[]).filter(q=>(!std.length||inStd(q,std))&&kindOk(q))).slice(0,Math.max(5,Math.min(200,+b.n||20)));if(!p.length)return toast(L('noQ'));
 X.qz=mkQz('ex',p,Math.max(10,Math.min(120,+b.sp||45)));X.qz.task=x.id;X.qz.xname='📝 '+(b.title||L('mTask'));unsheet();if(location.hash!=='#test')location.hash='#test';else render();scrollTo(0,0)}
async function mtClick(b,id,d){
 if(d.jok!=null){delete MT().newL[d.jok];saveLocal();render();return true}
 if(d.play!=null){playVoice(d.play,b);return true}
 if(d.task!=null){startTask(d.task);return true}
 if(id==='mInv'){invPerm=(document.querySelector('input[name=ip]:checked')||{}).value||'msg';b.disabled=true;
  try{lastCode=await rpc('lb_invite',{p_perm:invPerm,p_name:X.st.settings.name||''});await mtLoad(true)}catch(e){toast(L('cloudFail')+' '+e.message)}b.disabled=false;render();return true}
 if(id==='mInvSh'){const t=L('mInvTxt',{c:lastCode,u:invUrl(lastCode)});if(navigator.share)navigator.share({text:t}).catch(()=>{});else window.open('https://wa.me/?text='+encodeURIComponent(t),'_blank','noopener');return true}
 if(id==='mInvCp'){navigator.clipboard?.writeText(invUrl(lastCode)).then(()=>toast(L('copied'))).catch(()=>toast(lastCode));return true}
 if(d.uninv!=null){try{await sbFetch(`/rest/v1/lb_invites?code=eq.${encodeURIComponent(d.uninv)}`,{method:'DELETE'});if(lastCode===d.uninv)lastCode='';await mtLoad(true)}catch(e){toast(L('cloudFail')+' '+e.message)}render();return true}
 if(d.unlink!=null||d.tunlink!=null){const l=MT().links.find(x=>x.id===+(d.unlink??d.tunlink));if(!l)return true;
  if(!confirm(L(d.unlink!=null?'mRemoveQ':'tRemQ',{n:linkName(l)})))return true;
  try{await sbFetch(`/rest/v1/lb_links?id=eq.${l.id}`,{method:'DELETE'});toast(L('mRemoved'));if(MT().newL)delete MT().newL[l.id];unsheet();await mtLoad(true)}catch(e){toast(L('cloudFail')+' '+e.message)}render();return true}
 if(d.sreply!=null){const l=MT().links.find(x=>x.id===+d.sreply),inp=$('sr_'+d.sreply),t=(inp&&inp.value||'').trim().slice(0,500);if(!l||!t)return true;
  try{await sbFetch('/rest/v1/lb_msgs',{method:'POST',headers:{Prefer:'return=minimal'},body:JSON.stringify({student_id:meId(),mentor_id:l.mentor_id,from_mentor:false,kind:'text',body:{t}})});toast(L('mSent'));await mtLoad(true)}catch(e){toast(L('cloudFail')+' '+e.message)}render();return true}
 if(d.sreact!=null){try{await sbFetch('/rest/v1/lb_msgs',{method:'POST',headers:{Prefer:'return=minimal'},body:JSON.stringify({student_id:meId(),mentor_id:d.sreact,from_mentor:false,kind:'react',body:{e:d.e}})});toast(L('mSent'));await mtLoad(true)}catch(e){toast(L('cloudFail')+' '+e.message)}render();return true}
 if(id==='tJoinB'){const c=$('tCode').value.trim().toUpperCase(),n=$('tName').value.trim();if(!/^[A-Z2-9]{8}$/.test(c))return toast(L('tBadCode')),true;b.disabled=true;
  try{const r=await rpc('lb_join',{p_code:c,p_name:n});const row=Array.isArray(r)?r[0]:r;MT().pend='';if(n&&!X.st.settings.name){X.st.settings.name=n;save()}toast(L('tJoined',{n:(row&&row.student_name)||''}));await mtLoad(true)}
  catch(e){toast(e.status===400||/valid/.test(e.message)?L('tBadCode'):L('cloudFail')+' '+e.message)}b.disabled=false;render();return true}
 if(d.tgrp!=null){tGrp=d.tgrp;render();return true}
 if(d.stu!=null){stuSheet(d.stu);return true}
 if(d.tgsave!=null){try{await rpc('lb_set_group',{p_link:+d.tgsave,p_grp:$('tg_s').value});toast('✔');await mtLoad(true);stuSheet(d.tgsave)}catch(e){toast(L('cloudFail')+' '+e.message)}return true}
 if(d.tsend!=null){const t=($('tm_'+d.tsend).value||'').trim().slice(0,500);if(t)await tSend(d.tsend,'text',{t});return true}
 if(d.treact!=null){await tSend(d.treact,'react',{e:String(d.e).slice(0,40)});return true}
 if(d.trec!=null){tRecord(d.trec,b);return true}
 if(d.ttgt!=null){const q=Math.max(0,Math.min(500,+$('tq_'+d.ttgt).value||0)),m2=Math.max(0,Math.min(600,+$('tmn_'+d.ttgt).value||0));if(q||m2)await tSend(d.ttgt,'target',{q,m:m2});return true}
 if(d.tstd!=null){b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true');return true}
 if(d.ttask!=null){const k=d.ttask,title=($('tt_'+k).value||'').trim().slice(0,80)||L('mTask'),std=[...document.querySelectorAll(`[data-tstd="${k}"][aria-pressed=true]`)].map(x=>+x.dataset.s);
  const n=Math.max(5,Math.min(200,+$('tn_'+k).value||20)),due=$('td_'+k).value||'';await tSend(k,'task',{title,std,n,sp:45,due});return true}
 return false}
return {gmClick, gmPick, hfClick, hfEnd, hfStatus, hfWake, lgClick, mtClick, vGmRes, vHF, vMentors, vPlay, vTeach}});
