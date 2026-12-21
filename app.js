/* Q400 STATION — Domestic Airlines Dash 8 Q400 ground course.
   Study notes are original training summaries. Always refer to the current approved AFM/FCOM/AOM. */
(function(){
"use strict";
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const strip=s=>String(s).replace(/<[^>]+>/g,"");
const CH=[];const PLUS={};
const PASS=0.75;
const GROUPS=[
 ["Aircraft",[1,22,24]],
 ["Systems",[2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21]],
 ["Operations",[23]]
];
/* progress: {n:{best:0..1, tries:k}} kept on this device */
let P={};try{P=JSON.parse(localStorage.getItem("q4prog")||"{}")}catch(e){}
function save(){try{localStorage.setItem("q4prog",JSON.stringify(P))}catch(e){}}
const done=n=>!!(P[n]&&P[n].best>=PASS);

window.Q4={
 ch(c){CH.push(c)},
 plus(n,o){(PLUS[n]=PLUS[n]||[]).push(o)},
 start(){
  CH.sort((a,b)=>a.n-b.n);
  CH.forEach(c=>(PLUS[c.n]||[]).forEach(o=>{if(o.sections)c.sections=c.sections.concat(o.sections);if(o.keys)c.keys=c.keys.concat(o.keys);if(o.quiz)c.quiz=c.quiz.concat(o.quiz)}));
  const LINK={1:["wing span"],2:["pack","21"],3:["cabin altitude","21"],4:["hydraulic","29"],5:["APU","49"],6:["ESID","31"],7:["AHRS","34"],8:["ARCDU","23"],9:["MASTER WARNING","31"],10:["TRU","24"],11:["fire bottle","26"],12:["spoiler","27"],13:["fuel imbalance","28"],14:["autopilot","22"],15:["de-ice","30"],16:["landing gear","32"],17:["emergency light","33"],18:["oxygen","35"],19:["bleed","36"],20:["NTOP","73"],21:["autofeather","61"],22:["center of gravity"],23:["WAT"],24:["VMO"]};
  CH.forEach(c=>{const l=LINK[c.n];if(l){c.find=c.find||l[0];if(l[1])c.mel=c.mel||l[1]}});
  const QS={2:[4],3:[4],4:[12],5:[5],6:[6],7:[6],8:[6],9:[6],10:[9],11:[7,5],12:[10],13:[11],14:[6],15:[13],16:[14],18:[4],19:[4],20:[5],21:[5],23:[8]};
  CH.forEach(c=>{c.qrh=c.qrh||QS[c.n]||[]});
  buildNav();progress();
  window.addEventListener("hashchange",route);
  window.addEventListener("packchange",()=>{buildNav();const h=location.hash.slice(1);if(/^(opt|ofp|ls|qrh|sys-|ch-|mel|lib|unlock|home|search-)/.test(h)||!h)route()});
  (window.Q4S?Q4S.ready():Promise.resolve()).finally(route);
  $("#menuBtn").onclick=()=>toggleNav(true);$("#scrim").onclick=()=>toggleNav(false);
  offline();
 }
};
const byN=n=>CH.find(c=>c.n===n);
function toggleNav(o){$("#nav").classList.toggle("open",o);$("#scrim").classList.toggle("show",o)}

function buildNav(){
 let h=`<input class="search" id="q" type="search" placeholder="Search all chapters…" aria-label="Search">`;
 h+=`<a class="navItem" href="#home" data-r="home"><span class="navNum">⌂</span><span>Home</span></a>`;
 const un=window.Q4S&&Q4S.has();
 h+=`<div class="navSec">QRH ${un?"":"🔒"}</div>
 <a class="navItem" href="#qrh" data-r="qrh"><span class="navNum">⚡</span><span>Non-normal checklists<small>Quick action, all QRH sections</small></span></a>
 <a class="navItem" href="#qrh-normal" data-r="qrh-normal"><span class="navNum">✅</span><span>Normal checklists<small>Cockpit preparation to shutdown</small></span></a>
 <a class="navItem" href="#qrh-ref" data-r="qrh-ref"><span class="navNum">📈</span><span>Performance · Diagrams<small>QRH charts, schematics, annunciators</small></span></a>
 <a class="navItem" href="#premium" data-r="premium"><span class="navNum">💎</span><span>OPT PREMIUM<small>Crew performance tool (full page)</small></span></a>
 <a class="navItem" href="#opt" data-r="opt"><span class="navNum">🛫</span><span>OPT performance<small>Masse, loadsheet, torque ATM, décollage, atterrissage</small></span></a>
 <a class="navItem" href="#ofp" data-r="ofp"><span class="navNum">🗺</span><span>OFP flight plan<small>Fuel, nav log, OM C routes</small></span></a>
 <a class="navItem" href="#ls" data-r="ls"><span class="navNum">⚖</span><span>Loadsheet trainer<small>DOW, EZFW, ETOW, ELAW, CG</small></span></a>
 <div class="navSec">Manuals ${un?"":"🔒"}</div>
 <a class="navItem" href="#mel" data-r="mel"><span class="navNum">🛠</span><span>MEL<small>Find an item, check dispatch</small></span></a>
 <a class="navItem" href="#lib-afm" data-r="lib-afm"><span class="navNum">📘</span><span>AFM<small>Airplane Flight Manual</small></span></a>
 <a class="navItem" href="#lib-aom" data-r="lib-aom"><span class="navNum">📗</span><span>AOM<small>Aeroplane Operating Manual</small></span></a>
 <a class="navItem" href="#lib-melp" data-r="lib-melp"><span class="navNum">📙</span><span>MEL original pages<small>Full MEL Procedures text</small></span></a>
 ${un?"":`<a class="navItem" href="#unlock" data-r="unlock"><span class="navNum">🔑</span><span>Unlock manuals<small>Crew password, once</small></span></a>`}`;
 GROUPS.forEach(([g,ns])=>{h+=`<div class="navSec">${g}</div>`;ns.forEach(n=>{const c=byN(n);if(!c)return;
  h+=`<a class="navItem${done(n)?" done":""}" href="#ch-${n}" data-r="ch-${n}"><span class="navNum">${String(n).padStart(2,"0")}</span><span>${esc(c.t)}<small>${esc(c.ata)}</small></span></a>`})});
  h+=`<div class="navSec">Test</div><a class="navItem" href="#exam" data-r="exam"><span class="navNum">✎</span><span>Final exam<small>40 random questions</small></span></a>`;
 h+=`<a class="navItem" href="#offline" data-r="offline"><span class="navNum">⇣</span><span>Save offline<small>Use without internet</small></span></a>`;
 h+=`<a class="navItem" href="#about" data-r="about"><span class="navNum">i</span><span>About & disclaimer</span></a>`;
 $("#nav").innerHTML=h;
 const q=$("#q");q.addEventListener("keydown",e=>{if(e.key==="Enter"){location.hash="search-"+encodeURIComponent(q.value.trim())}});
 q.placeholder=(window.Q4S&&Q4S.has())?"Search course + AFM/AOM/MEL…":"Search all chapters…";
}
function markNav(r){document.querySelectorAll(".navItem").forEach(a=>{a.classList.toggle("active",a.dataset.r===r);const m=/^ch-(\d+)$/.exec(a.dataset.r||"");if(m)a.classList.toggle("done",done(+m[1]))})}
function progress(){const d=CH.filter(c=>done(c.n)).length;$("#progBar").style.width=(CH.length?d/CH.length*100:0)+"%";$("#progTxt").textContent=`${d}/${CH.length}`}

function route(){
 const h=decodeURIComponent(location.hash.slice(1)||"home");toggleNav(false);
 let m;document.onkeydown=null;
 const sec=h==="premium"?"premium":/^opt/.test(h)?"opt":/^ofp/.test(h)?"ofp":/^ls/.test(h)?"ls":/^qrh/.test(h)?"qrh":/^lib-afm/.test(h)?"afm":/^lib-aom/.test(h)?"aom":/^(mel|lib-melp)/.test(h)?"mel":/^(lib|unlock)/.test(h)?"lib":h==="exam"?"exam":h==="offline"?"offline":"course";
 document.querySelectorAll("[data-tab]").forEach(t=>t.classList.toggle("on",t.dataset.tab===sec));
 if(window.Q4S&&Q4S.route(h)){const mm=/^lib-(afm|aom|melp)/.exec(h);markNav(mm?"lib-"+mm[1]:/^qrh-(normal|nc-)/.test(h)?"qrh-normal":/^qrh-(ref|img)/.test(h)?"qrh-ref":/^qrh/.test(h)?"qrh":/^ls/.test(h)?"ls":/^ofp/.test(h)?"ofp":h==="premium"?"premium":/^opt/.test(h)?"opt":h.replace(/^mel-.*/,"mel"));return}
 if((m=/^ch-(\d+)$/.exec(h)))chapter(+m[1]);
 else if((m=/^quiz-(\d+)$/.exec(h)))quiz(+m[1]);
 else if(h==="exam")exam();
 else if(h==="about")about();
 else if(h==="offline")offlinePage();
 else if(h.startsWith("search-"))search(h.slice(7));
 else home();
 markNav(h.startsWith("quiz-")?"ch-"+h.slice(5):h);window.scrollTo(0,0);
}
function crumbs(parts){return `<div class="crumbs">${parts.map(p=>p[1]?`<a href="#${p[1]}">${esc(p[0])}</a>`:`<span>${esc(p[0])}</span>`).join("<i>›</i>")}</div>`}
const NOTICE=`<div class="notice">Training material only — not for operational use. Values are summarised from manufacturer documents and may not match your aircraft's modifications. Always use the current approved AFM, FCOM, AOM, QRH and your company manuals.</div>`;

function home(){
 const d=CH.filter(c=>done(c.n)).length;
 let h=`<div class="quick top4"><a href="#qrh" class="qa qrhq"><span>⚡</span><b>QRH</b><small>Non-normal checklists</small></a><a href="#qrh-normal" class="qa"><span>✅</span><b>Normal checklists</b><small>Tick as you go</small></a><a href="#opt" class="qa"><span>🛫</span><b>OPT</b><small>Performance and loadsheet</small></a><a href="#premium" class="qa"><span>💎</span><b>OPT PREMIUM</b><small>Crew performance tool</small></a><a href="#ofp" class="qa"><span>🗺</span><b>OFP</b><small>Flight plan and fuel</small></a><a href="#ls" class="qa"><span>⚖</span><b>Loadsheet</b><small>Check your loading</small></a><a href="#mel" class="qa"><span>🛠</span><b>MEL</b><small>Find an item, check dispatch</small></a><a href="#lib-afm" class="qa"><span>📘</span><b>AFM</b><small>Airplane Flight Manual</small></a><a href="#lib-aom" class="qa"><span>📗</span><b>AOM</b><small>Operating Manual</small></a><a href="#lib" class="qa"><span>📚</span><b>Library</b><small>Search all manuals</small></a></div>
 ${window.Q4S&&!Q4S.has()?`<div class="notice" style="color:var(--text)">🔒 QRH, MEL, AFM and AOM open with the crew password (once per device). <a href="#unlock">Unlock now →</a></div>`:""}
 <div class="hero"><div class="ata">DASH 8-Q400 · TYPE RATING GROUND COURSE</div><h2>Q400 STATION</h2>
 <p style="margin:6px 0 0;color:#c9d4df">${CH.length} chapters covering the aircraft, every system, performance and limitations. Read the notes, learn the <b>key to keep</b> points, then pass each chapter check (${PASS*100}%). Progress is saved on this device and everything works offline once loaded.</p>
 <div class="stats"><div><b>${CH.length}</b>chapters</div><div><b>${CH.reduce((a,c)=>a+c.quiz.length,0)}</b>check questions</div><div><b>${d}</b>passed</div></div>
 <div class="btnRow"><a class="btn" href="#ch-${(CH.find(c=>!done(c.n))||CH[0]).n}">${d?"Continue":"Start"} →</a><a class="btn ghost" href="#exam">Final exam</a><a class="btn ghost" href="#offline">⇣ Save offline</a></div></div>`;
 GROUPS.forEach(([g,ns])=>{h+=`<h3 style="margin:26px 0 0;color:var(--muted);font-size:13px;text-transform:uppercase;letter-spacing:.8px">${g}</h3><div class="grid">`;
  ns.forEach(n=>{const c=byN(n);if(!c)return;const p=P[n];
   h+=`<a class="tile${done(n)?" done":""}" href="#ch-${n}"><span class="n">${String(n).padStart(2,"0")} · ${esc(c.ata)}</span><span class="t">${esc(c.t)}</span><span class="s">${p?(done(n)?"✓ Passed ":"Best ")+Math.round(p.best*100)+"%":"Not started"}</span></a>`});h+=`</div>`});
 h+=NOTICE+foot();$("#main").innerHTML=h;
}
function chapter(n){
 const c=byN(n);if(!c)return home();
 let h=crumbs([["Home","home"],[`Chapter ${n}`]])+`<div class="ata">CHAPTER ${n} · ${esc(c.ata)}</div><h2>${esc(c.t)}</h2><div class="lead">${c.lead}</div>`;
 c.sections.forEach(s=>{h+=`<div class="card"><h3>${esc(s.h)}</h3>${(s.p||[]).map(p=>`<p>${p}</p>`).join("")}${s.b?`<ul>${s.b.map(b=>`<li>${b}</li>`).join("")}</ul>`:""}</div>`});
 h+=`<div class="keybox"><div class="kbh">🔑 Key to keep</div><ul>${c.keys.map(k=>`<li>${k}</li>`).join("")}</ul></div>`;
 h+=`<div class="ref">Reference: ${esc(c.ref)}</div>`;
 h+=`<div class="btnRow"><a class="btn ghost" href="#search-${encodeURIComponent(c.find||c.t.split(/[ (]/)[0])}">🔎 Find “${esc(c.find||c.t.split(/[ (]/)[0])}” in AFM / AOM / MEL</a>${c.mel?`<a class="btn ghost" href="#mel-${c.mel}">🛠 MEL ATA ${c.mel}</a>`:""}${(c.qrh||[]).map(q=>`<a class="btn ghost" href="#qrh-sec-${q}">⚡ QRH section ${q}</a>`).join("")}</div>`;
 if(window.Q4S&&Q4S.chapterExtras)h+=Q4S.chapterExtras(n,c.qrh||[]);
 const prev=CH[CH.indexOf(c)-1],next=CH[CH.indexOf(c)+1];
 h+=`<div class="btnRow"><a class="btn" href="#quiz-${n}">Chapter check (${c.quiz.length} questions) →</a>${prev?`<a class="btn ghost" href="#ch-${prev.n}">‹ ${esc(prev.t)}</a>`:""}${next?`<a class="btn ghost" href="#ch-${next.n}">${esc(next.t)} ›</a>`:""}</div>`;
 h+=NOTICE+foot();$("#main").innerHTML=h;
}
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function quizHTML(list){return list.map((x,i)=>{const order=shuffle(x.o.map((_,k)=>k));
 return `<div class="q" data-i="${i}"><div class="qt">${i+1}. ${x.q}${x.src?` <span class="ata">· Ch ${x.src}</span>`:""}</div>${order.map(k=>`<button class="opt" data-k="${k}">${x.o[k]}</button>`).join("")}<div class="exp">${x.e||""}</div></div>`}).join("")}
function runQuiz(list,onEnd){
 let answered=0,right=0;
 document.querySelectorAll(".q").forEach(qd=>{const x=list[+qd.dataset.i];
  qd.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{if(qd.classList.contains("answered"))return;qd.classList.add("answered");answered++;
   const k=+b.dataset.k;if(k===x.a){right++;b.classList.add("right")}else{b.classList.add("wrong");qd.querySelector(`.opt[data-k="${x.a}"]`).classList.add("right")}
   qd.querySelectorAll(".opt").forEach(o=>o.disabled=true);
   if(answered===list.length)onEnd(right,list.length)})});
}
function quiz(n){
 const c=byN(n);if(!c)return home();
 $("#main").innerHTML=crumbs([["Home","home"],[`Chapter ${n}`,`ch-${n}`],["Check"]])+`<h2>${esc(c.t)} — chapter check</h2><p style="color:var(--muted)">Pass mark ${PASS*100}%. Answer every question; the explanation appears after each answer.</p>${quizHTML(c.quiz)}<div id="res"></div>`;
 runQuiz(c.quiz,(r,t)=>{const s=r/t;P[n]=P[n]||{best:0,tries:0};P[n].tries++;P[n].best=Math.max(P[n].best,s);save();progress();markNav("ch-"+n);
  const next=CH[CH.indexOf(c)+1];
  $("#res").innerHTML=`<div class="score" style="color:${s>=PASS?"var(--green)":"var(--amber)"}">${r}/${t} · ${Math.round(s*100)}% — ${s>=PASS?"Passed ✓":"Review the chapter and try again"}</div><div class="btnRow"><a class="btn ghost" href="#ch-${n}">Back to notes</a><button class="btn ghost" id="again">Try again</button>${next?`<a class="btn" href="#ch-${next.n}">Next: ${esc(next.t)} ›</a>`:`<a class="btn" href="#exam">Final exam ›</a>`}</div>`;
  $("#again").onclick=()=>quiz(n);$("#res").scrollIntoView({behavior:"smooth"})});
}
function exam(){
 const pool=[];CH.forEach(c=>c.quiz.forEach(x=>pool.push(Object.assign({src:c.n},x))));
 const list=shuffle(pool).slice(0,40);
 $("#main").innerHTML=crumbs([["Home","home"],["Final exam"]])+`<h2>Final exam</h2><p style="color:var(--muted)">${list.length} questions drawn at random from all chapters. Pass mark ${PASS*100}%. A new set is drawn each time.</p>${quizHTML(list)}<div id="res"></div>`;
 runQuiz(list,(r,t)=>{const s=r/t;try{localStorage.setItem("q4exam",JSON.stringify({s,at:Date.now()}))}catch(e){}
  const weak={};document.querySelectorAll(".q").forEach(qd=>{if(qd.querySelector(".opt.wrong")){const c=list[+qd.dataset.i].src;weak[c]=(weak[c]||0)+1}});
  const wk=Object.keys(weak).sort((a,b)=>weak[b]-weak[a]).map(n=>`<a href="#ch-${n}">Chapter ${n} · ${esc(byN(+n).t)} (${weak[n]} missed)</a>`).join("");
  $("#res").innerHTML=`<div class="score" style="color:${s>=PASS?"var(--green)":"var(--amber)"}">${r}/${t} · ${Math.round(s*100)}% — ${s>=PASS?"Passed ✓":"Not yet"}</div>${wk?`<div class="card results"><h3>Review these chapters</h3>${wk}</div>`:""}<div class="btnRow"><button class="btn" id="again">New exam</button></div>`;
  $("#again").onclick=exam;$("#res").scrollIntoView({behavior:"smooth"})});
}
function search(term){
 term=(term||"").trim();$("#q").value=term;
 if(term.length<2){$("#main").innerHTML=crumbs([["Home","home"],["Search"]])+`<p>Type at least 2 characters.</p>`;return}
 const re=new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),"i"),hits=[];
 CH.forEach(c=>{const items=[c.lead,...c.keys,...c.sections.flatMap(s=>[s.h,...(s.p||[]),...(s.b||[])])];
  items.forEach(t=>{const s=strip(t);if(re.test(s))hits.push([c,s])})});
 const mk=s=>esc(s).replace(new RegExp("("+term.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+")","ig"),"<mark>$1</mark>");
 const mh=window.Q4S?Q4S.find(term):[];const qh=window.Q4S&&Q4S.qrhFind?Q4S.qrhFind(term):[];
 $("#main").innerHTML=crumbs([["Home","home"],["Search"]])+`<h2>“${esc(term)}”</h2>
 <h3 class="qh">Course notes · ${hits.length}</h3><div class="card results">${hits.slice(0,60).map(([c,s])=>`<a href="#ch-${c.n}"><span class="ata">Ch ${c.n} · ${esc(c.t)}</span><br>${mk(s)}</a>`).join("")||"No match."}</div>
 ${qh.length?`<h3 class="qh">QRH checklists · ${qh.length}</h3><div class="card results">${qh.map(c=>`<a href="#qrh-nnc-${c.id.slice(4)}"><span class="ata">QRH ${esc(c.page)}</span><br>${mk(c.title)}</a>`).join("")}</div>`:""}
 <h3 class="qh">Manuals (AFM · AOM · MEL Procedures) · ${mh.length}${mh.length>=30?"+":""}</h3>${window.Q4S&&Q4S.has()?`<div class="card results">${mh.map(x=>`<a href="#lib-${x.m.id}-${x.ci}-${x.pi}" data-hl="${esc(term)}"><span class="ata">${esc(x.m.name)} ${esc(x.p.l)} · ${esc(x.p.t)}</span>${x.line?`<br>${mk(x.line.slice(0,160))}`:""}</a>`).join("")||"No match."}</div>`:`<div class="notice" style="color:var(--text)">🔒 <a href="#unlock">Unlock the manuals</a> to search the AFM, AOM and MEL too.</div>`}`;
 document.querySelectorAll("a[data-hl]").forEach(x=>x.onclick=()=>Q4S.setHL(x.dataset.hl));
}
function about(){
 $("#main").innerHTML=crumbs([["Home","home"],["About"]])+`<h2>About Q400 STATION</h2>
 <div class="card"><h3>What it is</h3><p>A self-study companion for the Dash 8-Q400 type-rating ground course of Domestic Airlines: study notes, key points and a check for each chapter, plus a random final exam.</p></div>
 <div class="card"><h3>Sources</h3><p>The notes are original summaries written for training from the manufacturer's Q400 documentation (FCOM Vol 1 Chapter 12, AOM, AFM) and legacy Q400 computer-based training. No manual pages are reproduced.</p></div>
 <div class="card"><h3>Disclaimer</h3><p><b>For training only. Not for operational use.</b> Figures depend on aircraft modifications and manual revisions. In case of any difference, the current approved AFM, FCOM, AOM, QRH, MEL and company manuals always take precedence.</p></div>
 <div class="card"><h3>Install and offline use</h3><ul><li>iPhone/iPad: open in Safari → Share → Add to Home Screen.</li><li>Android/Chrome: menu → Install app.</li><li>Use <a href="#offline">Save offline</a>; once the badge shows <b>✓ Offline ready</b>, everything works without a connection.</li><li>Your progress is stored only on this device.</li></ul><div class="btnRow"><button class="btn ghost" id="reset">Reset my progress</button></div></div>`+foot();
 $("#reset").onclick=()=>{if(confirm("Reset all chapter progress on this device?")){P={};save();progress();buildNav();about()}};
}
function foot(){return `<footer>Q400 STATION · Domestic Airlines Training · For training only — refer to the approved AFM/FCOM.</footer>`}

/* ---------- offline: status, save, install ---------- */
const OFF={ready:false,files:0,total:(window.Q4FILES||[]).length,persist:null,version:null};
let installEvt=null;
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();installEvt=e;if(location.hash==="#offline")offlinePage()});
const standalone=()=>matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
const isIOS=()=>/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
async function checkCache(){
 if(!("caches" in window))return paint();
 try{const keys=(await caches.keys()).filter(k=>k.startsWith("q400-"));let n=0;
  if(keys.length){const c=await caches.open(keys.sort().pop());OFF.version=keys.sort().pop();
   for(const f of window.Q4FILES||[]){if(await c.match(f,{ignoreSearch:true}))n++}}
  OFF.files=n;OFF.ready=n>=OFF.total&&OFF.total>0;
  if(navigator.storage&&navigator.storage.persisted)OFF.persist=await navigator.storage.persisted();
 }catch(e){}
 paint();
}
function paint(){
 const b=$("#offBadge"),on=navigator.onLine;
 b.textContent=on?(OFF.ready?"✓ Offline ready":"⇣ Save offline"):(OFF.ready?"✈ Offline":"⚠ Offline");
 b.className="badge "+(OFF.ready?"ok":"warn");
 if(location.hash==="#offline")offlinePage();
}
async function saveOffline(btn){
 btn.disabled=true;btn.textContent="Saving…";
 try{
  if(navigator.storage&&navigator.storage.persist)OFF.persist=await navigator.storage.persist();
  const reg=await navigator.serviceWorker.ready;const ch=new MessageChannel();
  const res=await new Promise(r=>{ch.port1.onmessage=e=>r(e.data);setTimeout(()=>r({ok:false}),30000);reg.active.postMessage({type:"precache"},[ch.port2])});
  btn.textContent=res.ok?"Saved ✓":"Needs a connection — retry";
 }catch(e){btn.textContent="Needs a connection — retry"}
 btn.disabled=false;checkCache();
}
function offlinePage(){
 const sw="serviceWorker" in navigator&&location.protocol!=="file:";
 const row=(k,v,c)=>`<div class="stat"><span>${k}</span><b style="color:${c||"#fff"}">${v}</b></div>`;
 let h=crumbs([["Home","home"],["Save offline"]])+`<h2>Save offline</h2><p style="color:var(--muted)">Save the whole course on this device once, while connected. After that it opens and works with no internet, including quizzes and the exam.</p>`;
 h+=`<div class="card"><h3>Status on this device</h3>`+
  row("Connection",navigator.onLine?"online":"offline")+
  (sw?row("Course saved",OFF.ready?"yes — works offline":`not yet (${OFF.files}/${OFF.total} files)`,OFF.ready?"var(--green)":"var(--amber)"):row("Course saved","this copy runs from files on your computer — already offline","var(--green)"))+
  row("Installed as an app",standalone()?"yes":"no")+
  (sw?row("Storage protected",OFF.persist===true?"yes":OFF.persist===false?"best effort":"—"):"")+
  `<div class="btnRow">${sw?`<button class="btn" id="saveBtn">${OFF.ready?"↻ Save again (update)":"⇣ Save offline now"}</button>`:""}${installEvt&&!standalone()?`<button class="btn ghost" id="instBtn">＋ Install app</button>`:""}</div></div>`;
 h+=`<div class="card"><h3>Install on your phone or computer</h3><ul>
  <li><b>iPhone / iPad</b> (Safari): tap <b>Share</b> → <b>Add to Home Screen</b>.${isIOS()?" ← this device":""}</li>
  <li><b>Android</b> (Chrome): menu ⋮ → <b>Install app</b> (or Add to Home screen).</li>
  <li><b>Windows / Mac</b> (Chrome or Edge): click the install icon in the address bar, or menu → <b>Install Q400 STATION</b>.</li>
  <li>Then open the app once while online and wait for <b style="color:var(--green)">✓ Offline ready</b>.</li></ul></div>`;
 h+=foot();$("#main").innerHTML=h;
 const sb=$("#saveBtn");if(sb)sb.onclick=()=>saveOffline(sb);
 const ib=$("#instBtn");if(ib)ib.onclick=async()=>{installEvt.prompt();await installEvt.userChoice;installEvt=null;offlinePage()};
}
function offline(){
 window.addEventListener("online",paint);window.addEventListener("offline",paint);
 if("serviceWorker" in navigator&&location.protocol!=="file:"){
  navigator.serviceWorker.register("sw.js").then(reg=>{
   navigator.serviceWorker.ready.then(()=>setTimeout(checkCache,500));
   let reloaded=false,had=!!navigator.serviceWorker.controller;
   navigator.serviceWorker.addEventListener("controllerchange",()=>{if(had&&!reloaded){reloaded=true;location.reload()}else setTimeout(checkCache,500)});
   reg.update().catch(()=>{});
   reg.addEventListener("updatefound",()=>{const w=reg.installing;w&&w.addEventListener("statechange",()=>{
    if(w.state==="installed"&&navigator.serviceWorker.controller){const b=$("#offBadge");b.textContent="Update ↻";b.className="badge warn";b.onclick=e=>{e.preventDefault();w.postMessage({type:"skip"});setTimeout(()=>location.reload(),300)}}
    if(w.state==="activated")checkCache()})});
  }).catch(()=>paint());
 }else{OFF.ready=location.protocol==="file:";paint()}
}
})();
