/* Q400 STATION — Domestic Airlines Dash 8 Q400 ground course.
   Study notes are original training summaries. Always refer to the current approved AFM/FCOM/AOM. */
(function(){
"use strict";
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const strip=s=>String(s).replace(/<[^>]+>/g,"");
const CH=[];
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
 start(){
  CH.sort((a,b)=>a.n-b.n);
  buildNav();progress();
  window.addEventListener("hashchange",route);route();
  $("#menuBtn").onclick=()=>toggleNav(true);$("#scrim").onclick=()=>toggleNav(false);
  offline();
 }
};
const byN=n=>CH.find(c=>c.n===n);
function toggleNav(o){$("#nav").classList.toggle("open",o);$("#scrim").classList.toggle("show",o)}

function buildNav(){
 let h=`<input class="search" id="q" type="search" placeholder="Search all chapters…" aria-label="Search">`;
 h+=`<a class="navItem" href="#home" data-r="home"><span class="navNum">⌂</span><span>Home</span></a>`;
 GROUPS.forEach(([g,ns])=>{h+=`<div class="navSec">${g}</div>`;ns.forEach(n=>{const c=byN(n);if(!c)return;
  h+=`<a class="navItem${done(n)?" done":""}" href="#ch-${n}" data-r="ch-${n}"><span class="navNum">${String(n).padStart(2,"0")}</span><span>${esc(c.t)}<small>${esc(c.ata)}</small></span></a>`})});
 h+=`<div class="navSec">Test</div><a class="navItem" href="#exam" data-r="exam"><span class="navNum">✎</span><span>Final exam<small>40 random questions</small></span></a>`;
 h+=`<a class="navItem" href="#about" data-r="about"><span class="navNum">i</span><span>About & disclaimer</span></a>`;
 $("#nav").innerHTML=h;
 const q=$("#q");q.addEventListener("keydown",e=>{if(e.key==="Enter"){location.hash="search-"+encodeURIComponent(q.value.trim())}});
}
function markNav(r){document.querySelectorAll(".navItem").forEach(a=>{a.classList.toggle("active",a.dataset.r===r);const m=/^ch-(\d+)$/.exec(a.dataset.r||"");if(m)a.classList.toggle("done",done(+m[1]))})}
function progress(){const d=CH.filter(c=>done(c.n)).length;$("#progBar").style.width=(CH.length?d/CH.length*100:0)+"%";$("#progTxt").textContent=`${d}/${CH.length}`}

function route(){
 const h=decodeURIComponent(location.hash.slice(1)||"home");toggleNav(false);
 let m;
 if((m=/^ch-(\d+)$/.exec(h)))chapter(+m[1]);
 else if((m=/^quiz-(\d+)$/.exec(h)))quiz(+m[1]);
 else if(h==="exam")exam();
 else if(h==="about")about();
 else if(h.startsWith("search-"))search(h.slice(7));
 else home();
 markNav(h.startsWith("quiz-")?"ch-"+h.slice(5):h);window.scrollTo(0,0);
}
function crumbs(parts){return `<div class="crumbs">${parts.map(p=>p[1]?`<a href="#${p[1]}">${esc(p[0])}</a>`:`<span>${esc(p[0])}</span>`).join("<i>›</i>")}</div>`}
const NOTICE=`<div class="notice">Training material only — not for operational use. Values are summarised from manufacturer documents and may not match your aircraft's modifications. Always use the current approved AFM, FCOM, AOM, QRH and your company manuals.</div>`;

function home(){
 const d=CH.filter(c=>done(c.n)).length;
 let h=`<div class="hero"><div class="ata">DASH 8-Q400 · TYPE RATING GROUND COURSE</div><h2>Q400 STATION</h2>
 <p style="margin:6px 0 0;color:#c9d4df">${CH.length} chapters covering the aircraft, every system, performance and limitations. Read the notes, learn the <b>key to keep</b> points, then pass each chapter check (${PASS*100}%). Progress is saved on this device and everything works offline once loaded.</p>
 <div class="stats"><div><b>${CH.length}</b>chapters</div><div><b>${CH.reduce((a,c)=>a+c.quiz.length,0)}</b>check questions</div><div><b>${d}</b>passed</div></div>
 <div class="btnRow"><a class="btn" href="#ch-${(CH.find(c=>!done(c.n))||CH[0]).n}">${d?"Continue":"Start"} →</a><a class="btn ghost" href="#exam">Final exam</a></div></div>`;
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
 $("#main").innerHTML=crumbs([["Home","home"],["Search"]])+`<h2>“${esc(term)}”</h2><p style="color:var(--muted)">${hits.length} result${hits.length===1?"":"s"}</p><div class="card results">${hits.slice(0,120).map(([c,s])=>`<a href="#ch-${c.n}"><span class="ata">Ch ${c.n} · ${esc(c.t)}</span><br>${mk(s)}</a>`).join("")||"No match."}</div>`;
}
function about(){
 $("#main").innerHTML=crumbs([["Home","home"],["About"]])+`<h2>About Q400 STATION</h2>
 <div class="card"><h3>What it is</h3><p>A self-study companion for the Dash 8-Q400 type-rating ground course of Domestic Airlines: study notes, key points and a check for each chapter, plus a random final exam.</p></div>
 <div class="card"><h3>Sources</h3><p>The notes are original summaries written for training from the manufacturer's Q400 documentation (FCOM Vol 1 Chapter 12, AOM, AFM) and legacy Q400 computer-based training. No manual pages are reproduced.</p></div>
 <div class="card"><h3>Disclaimer</h3><p><b>For training only. Not for operational use.</b> Figures depend on aircraft modifications and manual revisions. In case of any difference, the current approved AFM, FCOM, AOM, QRH, MEL and company manuals always take precedence.</p></div>
 <div class="card"><h3>Install and offline use</h3><ul><li>iPhone/iPad: open in Safari → Share → Add to Home Screen.</li><li>Android/Chrome: menu → Install app.</li><li>Once the badge shows <b>✓ Offline ready</b>, everything works without a connection.</li><li>Your progress is stored only on this device.</li></ul><div class="btnRow"><button class="btn ghost" id="reset">Reset my progress</button></div></div>`+foot();
 $("#reset").onclick=()=>{if(confirm("Reset all chapter progress on this device?")){P={};save();progress();buildNav();about()}};
}
function foot(){return `<footer>Q400 STATION · Domestic Airlines Training · For training only — refer to the approved AFM/FCOM.</footer>`}

function offline(){
 const b=$("#offBadge");
 const set=()=>{if(!navigator.onLine){b.textContent="Offline";b.className="badge ok"}};
 window.addEventListener("online",()=>{b.textContent=b.dataset.ready?"✓ Offline ready":"Online";b.className="badge"+(b.dataset.ready?" ok":"")});
 window.addEventListener("offline",set);set();
 if("serviceWorker" in navigator&&location.protocol!=="file:"){
  navigator.serviceWorker.register("sw.js").then(reg=>{
   navigator.serviceWorker.ready.then(()=>{b.dataset.ready=1;b.textContent="✓ Offline ready";b.className="badge ok"});
   reg.addEventListener("updatefound",()=>{const w=reg.installing;w&&w.addEventListener("statechange",()=>{if(w.state==="installed"&&navigator.serviceWorker.controller){b.textContent="Update ↻";b.className="badge";b.style.cursor="pointer";b.onclick=()=>{w.postMessage({type:"skip"});location.reload()}}})});
  }).catch(()=>{});
 }
}
})();
