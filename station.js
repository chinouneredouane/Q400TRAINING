/* Q400 STATION — MEL guide and manual library (AFM, AOM, MEL Procedures).
   The manuals are proprietary: they are stored only encrypted in pack.enc (AES-256-GCM)
   and open on the device with the crew password. */
(function(){
"use strict";
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const PACK={data:null};
/* ---------- storage ---------- */
function db(){return new Promise((res,rej)=>{const r=indexedDB.open("q400station",1);r.onupgradeneeded=()=>r.result.createObjectStore("kv");r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
async function idbGet(k){const d=await db();return new Promise((res,rej)=>{const t=d.transaction("kv").objectStore("kv").get(k);t.onsuccess=()=>res(t.result);t.onerror=()=>rej(t.error)})}
async function idbSet(k,v){const d=await db();return new Promise((res,rej)=>{const t=d.transaction("kv","readwrite");t.objectStore("kv").put(v,k);t.oncomplete=()=>res();t.onerror=()=>rej(t.error)})}
async function idbDel(k){const d=await db();return new Promise(res=>{const t=d.transaction("kv","readwrite");t.objectStore("kv").delete(k);t.oncomplete=()=>res()})}
let CK={};try{CK=JSON.parse(localStorage.getItem("q4ck")||"{}")}catch(e){}
const saveCK=()=>{try{localStorage.setItem("q4ck",JSON.stringify(CK))}catch(e){}};
async function loadPack(){try{const p=await idbGet("pack");if(p&&p.lib)PACK.data=p}catch(e){}window.dispatchEvent(new Event("packchange"))}
async function unlock(pw){
 if(!(window.crypto&&crypto.subtle))throw new Error("Open the app over https (GitHub Pages) to unlock the manuals.");
 if(!("DecompressionStream" in window))throw new Error("This browser is too old to open the manuals (update iOS to 16.4+ or use Chrome).");
 const res=await fetch("pack.enc",{cache:"no-cache"}).catch(()=>null)||await caches.match("pack.enc");
 if(!res||!res.ok)throw new Error("Could not load the manuals file. Connect to the internet once and retry.");
 const b=new Uint8Array(await res.arrayBuffer());
 if(String.fromCharCode(...b.slice(0,4))!=="Q4ST")throw new Error("The manuals file is damaged.");
 const salt=b.slice(4,20),iv=b.slice(20,32),ct=b.slice(32);
 const base=await crypto.subtle.importKey("raw",new TextEncoder().encode(pw.trim().toUpperCase()),"PBKDF2",false,["deriveKey"]);
 const key=await crypto.subtle.deriveKey({name:"PBKDF2",salt,iterations:310000,hash:"SHA-256"},base,{name:"AES-GCM",length:256},false,["decrypt"]);
 let plain;try{plain=await crypto.subtle.decrypt({name:"AES-GCM",iv},key,ct)}catch(e){throw new Error("Wrong password.")}
 const ds=new Blob([plain]).stream().pipeThrough(new DecompressionStream("gzip"));
 const data=JSON.parse(await new Response(ds).text());
 data.meta=Object.assign({},data.meta,{unlocked:new Date().toISOString()});
 await idbSet("pack",data);PACK.data=data;window.dispatchEvent(new Event("packchange"));return data;
}
/* ---------- helpers ---------- */
const crumbs=parts=>`<div class="crumbs">${parts.map(p=>p[1]?`<a href="#${p[1]}">${esc(p[0])}</a>`:`<span>${esc(p[0])}</span>`).join("<i>›</i>")}</div>`;
const lib=()=>PACK.data?PACK.data.lib:[];
const manual=id=>lib().find(m=>m.id===id);
const mel=()=>PACK.data?PACK.data.mel:[];
function locked(what){return `<div class="lockBox"><div class="bigIcon">🔒</div><h3>${esc(what)} is locked</h3><p>The AFM, AOM and MEL are proprietary manuals, stored encrypted. Enter the crew password once: they are saved on this device and work offline.</p>${unlockForm()}</div>`}
function unlockForm(){return `<form class="unlock" id="ulF"><input id="ulPw" type="password" class="search" placeholder="Crew password" autocomplete="current-password" autocapitalize="characters"><button class="btn" type="submit">Unlock</button></form><div id="ulMsg" class="msg"></div>`}
function wireUnlock(again){const f=$("#ulF");if(!f)return;const say=h=>{const m=$("#ulMsg");if(m)m.innerHTML=h};
 f.onsubmit=async e=>{e.preventDefault();const btn=f.querySelector("button");btn.disabled=true;say("Unlocking… (a few seconds)");try{await unlock($("#ulPw").value);say('<span style="color:var(--green)">Unlocked ✓</span>')}catch(err){say(`<span style="color:var(--red)">${esc(err.message)}</span>`);btn.disabled=false}}}
function render(html,again){$("#main").innerHTML=html;wireUnlock(again);window.scrollTo(0,0)}
const fmtText=lines=>`<pre class="page">${esc(lines.join("\n"))}</pre>`;
/* ---------- MEL guide ---------- */
const CATD={A:"As stated in remarks",B:"3 calendar days",C:"10 calendar days",D:"120 calendar days"};
const worst=c=>c.rows.map(r=>r.c).sort()[0];
const flags=c=>{const f=new Set();c.rows.forEach(r=>r.f.forEach(x=>f.add(x)));return [...f].sort()};
/* dispatch verdict for one case */
function conds(r){if(r.p.length)return r.p;const m=/provided(?: that)?:?\s*(.+)$/i.exec(r.t||"");return m&&m[1].length>3?[m[1].replace(/\.$/,"").replace(/^./,x=>x.toUpperCase())]:[]}
function verdict(r){
 if(conds(r).length)return {k:"if",t:"GO IF",d:"Dispatch allowed when every condition below is met"};
 if(r.f.length)return {k:"act",t:"GO + ACTION",d:"Dispatch allowed after the "+(r.f.includes("M")&&r.f.includes("O")?"maintenance (M) and crew (O) actions":r.f.includes("M")?"maintenance (M) action":"crew (O) procedure")};
 return {k:"go",t:"GO",d:"Dispatch allowed: may be inoperative, no extra condition"};
}
const vRank={go:0,act:1,if:2};
function itemVerdict(c){return c.rows.map(verdict).sort((a,b)=>vRank[b.k]-vRank[a.k])[0]}
function badges(c){const f=flags(c),v=itemVerdict(c);return `<span class="vd ${v.k}">${v.t}</span><span class="cat c${worst(c)}">Cat ${c.rows.map(r=>r.c).filter((v,i,a)=>a.indexOf(v)===i).sort().join("/")}</span>${f.includes("M")?'<span class="bdg m">(M)</span>':""}${f.includes("O")?'<span class="bdg o">(O)</span>':""}`}
function itemRow(c,i){return `<a class="mItem" href="#mel-${c.a}-${i}"><span class="pl">${esc(c.s)}</span><span class="mt"><b>${esc(c.n)}</b>${c.rows.length>1?`<small>${c.rows.length} cases</small>`:(c.rows[0].t?`<small>${esc(c.rows[0].t)}</small>`:"")}</span><span class="bd">${badges(c)}</span></a>`}
const LEGEND=`<div class="legendRow"><span class="vd go">GO</span> no condition <span class="vd act">GO + ACTION</span> (M) and/or (O) needed <span class="vd if">GO IF</span> conditions to meet · <span class="cat cA">A</span> per remarks <span class="cat cB">B</span> 3 days <span class="cat cC">C</span> 10 days <span class="cat cD">D</span> 120 days · <span class="bdg m">(M)</span> maintenance <span class="bdg o">(O)</span> crew</div>`;
function melHome(){
 if(!PACK.data)return render(crumbs([["MEL"]])+`<h2>🛠 MEL guide</h2>`+locked("The MEL guide"),melHome);
 const cards=mel(),A=PACK.data.ata;const atas=Object.keys(A).sort();
 render(crumbs([["MEL"]])+`<div class="ata">MINIMUM EQUIPMENT LIST · DASH 8-Q400</div><h2>🛠 MEL guide</h2>
 <p class="lead">1 · Pick the ATA chapter or search &nbsp; 2 · Pick the item &nbsp; 3 · Read GO / GO IF, the category, (M)/(O), and tick the conditions.</p>
 <input class="search big" id="mmQ" placeholder="Search an item: pack, yaw damper, 30-60, anti-skid…" autocomplete="off"><div id="mmRes"></div>
 ${LEGEND}
 <div class="nogo">⛔ <b>Not listed in the MEL = NO GO.</b> Equipment that is not in the MEL must be operative for dispatch.</div>
 <h3 class="qh">Choose the ATA chapter</h3>
 <div class="ataGrid">${atas.map(a=>{const n=cards.filter(c=>c.a===a).length;return `<a class="ataBtn" href="#mel-${a}"><b>${a}</b><span>${esc(A[a])}</span><small>${n} items</small></a>`}).join("")}</div>
 <p class="src">Source: De Havilland Q400 MEL Procedures (DOT). Training use: your operator's approved MEL governs dispatch.</p>`);
 const q=$("#mmQ");q.oninput=()=>{const v=q.value.trim().toLowerCase();if(v.length<2){$("#mmRes").innerHTML="";return}
  const res=cards.map((c,i)=>[c,i]).filter(([c])=>c.s.includes(v)||c.n.toLowerCase().includes(v)||c.rows.some(r=>(r.v+" "+r.t).toLowerCase().includes(v))).slice(0,40);
  $("#mmRes").innerHTML=`<div class="results">${res.map(([c,i])=>itemRow(c,i)).join("")||'<div class="more">No item found. Not in the MEL = NO GO.</div>'}</div>`};
}
function melAta(a){
 if(!PACK.data)return melHome();
 const A=PACK.data.ata;if(!A[a])return melHome();
 const cards=mel(),list=cards.map((c,i)=>[c,i]).filter(([c])=>c.a===a);
 const atas=Object.keys(A).sort(),k=atas.indexOf(a),prev=atas[k-1],next=atas[k+1];
 const cnt={go:0,act:0,if:0};list.forEach(([c])=>cnt[itemVerdict(c).k]++);
 render(crumbs([["MEL","mel"],["ATA "+a]])+`<div class="ata">MEL · ATA ${a} · DASH 8-Q400</div><h2>${esc(A[a])}</h2>
 <div class="sumRow"><span><b>${list.length}</b> items</span><span class="vd go">GO ${cnt.go}</span><span class="vd act">GO + ACTION ${cnt.act}</span><span class="vd if">GO IF ${cnt.if}</span></div>
 <details class="sec"><summary>📋 Quick table: all ATA ${a} items at a glance <small class="cnt">${list.length}</small></summary><div class="secBody" style="overflow-x:auto"><table class="qt"><tr><th>Item</th><th>Dispatch</th><th>Cat</th><th>Inst</th><th>Req</th><th>Proc.</th></tr>${list.map(([c,i])=>c.rows.map((r,j)=>{const v=verdict(r);return `<tr onclick="location.hash='mel-${a}-${i}'"><td>${j?"":`<span class="pl">${esc(c.s)}</span> ${esc(c.n)}`}${r.v?`<br><small>${esc(r.v.slice(0,70))}</small>`:""}</td><td><span class="vd ${v.k}">${v.t}</span></td><td><span class="cat c${r.c}">${r.c}</span></td><td class="v">${esc(r.i)}</td><td class="v">${esc(r.q)}</td><td>${r.f.map(x=>`<span class="bdg ${x.toLowerCase()}">(${x})</span>`).join("")}</td></tr>`}).join("")).join("")}</table></div></details>
 <input class="search" id="ataQ" placeholder="Filter ATA ${a} items…">
 ${LEGEND}
 <div class="results" id="ataList">${list.map(([c,i])=>itemRow(c,i)).join("")}</div>
 <div class="pager">${prev?`<a class="btn ghost" href="#mel-${prev}">← ATA ${prev}</a>`:'<a class="btn ghost" href="#mel">← MEL guide</a>'}${next?`<a class="btn" href="#mel-${next}">ATA ${next} →</a>`:""}</div>`);
 const f=$("#ataQ");f.oninput=()=>{const v=f.value.toLowerCase();$("#ataList").querySelectorAll(".mItem").forEach(d=>d.style.display=d.textContent.toLowerCase().includes(v)?"":"none")};
}
/* the crew (O) procedure as short readable text, not the page layout */
function crewText(lines){
 if(!lines||!lines.length)return "";
 const t=lines.map(l=>l.trim()).filter(Boolean);
 if(t.length===1&&/^none required/i.test(t[0]))return "";
 const out=[];t.forEach(l=>{if(/^(Case \d|NOTE|CAUTION|WARNING)/i.test(l)||/^\d+\.\s/.test(l)||/^[a-h]\)\s/.test(l)||!out.length)out.push(l);else out[out.length-1]+=" "+l});
 return out.map(l=>/^Case \d/i.test(l)?`<b class="case">${esc(l)}</b>`:`<p>${esc(l)}</p>`).join("");
}
function melItem(a,i){
 if(!PACK.data)return melHome();
 const cards=mel(),c=cards[i];if(!c||c.a!==a)return melAta(a);
 const A=PACK.data.ata;const sib=cards.map((x,j)=>[x,j]).filter(([x])=>x.a===a);const pos=sib.findIndex(([x,j])=>j===i);const prev=sib[pos-1],next=sib[pos+1];
 const mp=manual("melp");let link="";
 if(mp){mp.chapters.forEach((ch,ci)=>ch.pages.forEach((p,pi)=>{if(!link&&p.pi===c.pi)link=`#lib-melp-${ci}-${pi}`}))}
 const key="mel-"+c.s;const st=CK[key]||{};
 const crew=crewText(c.op);
 const rowsHtml=c.rows.map((r,j)=>{const v=verdict(r);return `<div class="mRow">
  ${c.rows.length>1?`<div class="caseH">Case ${j+1}${r.v?` · ${esc(r.v)}`:""}</div>`:(r.v?`<p class="variant">${esc(r.v)}</p>`:"")}
  <div class="verdict ${v.k}"><b>${v.t}</b><span>${v.d}</span></div>
  <div class="mGrid"><div class="mBox catbox c${r.c}"><small>Repair category</small><b>${r.c}</b><span>${CATD[r.c]}</span></div><div class="mBox"><small>Installed</small><b>${esc(r.i)}</b></div><div class="mBox"><small>Required for dispatch</small><b>${esc(r.q)}</b></div></div>
  <div class="flag ${r.f.includes("M")?"on m":"off"}"><b>(M)</b> ${r.f.includes("M")?"Maintenance action required before dispatch (deactivate / placard / verify)":"No maintenance action"}</div>
  <div class="flag ${r.f.includes("O")?"on o":"off"}"><b>(O)</b> ${r.f.includes("O")?"Crew operational procedure required: brief and apply it":"No crew procedure"}</div>
  ${r.t?`<div class="info">${esc(r.t)}</div>`:""}
  ${conds(r).length?`<h3 class="qh2">✔ Dispatch conditions: tick each one</h3><div class="steps">${conds(r).map((p,k)=>{const id=j+"-"+k;return `<button class="step ${st[id]?"done":""}" data-k="${id}"><span class="num">${st[id]?"✓":String.fromCharCode(97+k)}</span><div class="body">${esc(p)}</div></button>`}).join("")}</div><div class="result" data-row="${j}" data-n="${conds(r).length}">✓ All conditions met: GO (confirm with your approved MEL)</div>`:""}
 </div>`}).join("");
 render(crumbs([["MEL","mel"],["ATA "+a,"mel-"+a],[c.s]])+`<div class="ata">MEL ${esc(c.s)} · ${esc(A[a]||"")}</div><h2>${esc(c.n)}</h2>${rowsHtml}
 ${crew&&flags(c).includes("O")?`<div class="crewBox"><div class="cbh">✈ What the crew does (O)</div>${crew}</div>`:""}
 ${c.pl?`<div class="placard"><small>PLACARD</small>${esc(c.pl)}</div>`:""}
 ${c.no&&c.no.length?`<div class="tip"><b>Note</b> ${esc(c.no.join(" ").replace(/\s+/g," ").replace(/^NOTE:?\s*/i,""))}</div>`:""}
 <div class="pager">${prev?`<a class="btn ghost" href="#mel-${a}-${prev[1]}">← ${esc(prev[0].s)}</a>`:`<a class="btn ghost" href="#mel-${a}">← ATA ${a}</a>`}${link?`<a class="btn ghost" href="${link}">📄 MEL page ${esc(c.pg)}</a>`:""}${next?`<a class="btn" href="#mel-${a}-${next[1]}">${esc(next[0].s)} →</a>`:""}</div>
 <p class="src">Source: De Havilland Q400 MEL Procedures. The (M) maintenance procedure and full text are on the MEL page. Your operator's approved MEL governs dispatch.</p>`);
 const upd=()=>{const s2=CK[key]||{};document.querySelectorAll(".result[data-row]").forEach(el=>{const j=el.dataset.row,n=+el.dataset.n;let d=0;for(let k=0;k<n;k++)if(s2[j+"-"+k])d++;el.className="result"+(d===n?" show":"")})};
 document.querySelectorAll(".step").forEach(b=>b.onclick=()=>{const k=b.dataset.k;CK[key]=CK[key]||{};CK[key][k]=!CK[key][k];saveCK();b.classList.toggle("done",CK[key][k]);b.querySelector(".num").textContent=CK[key][k]?"✓":String.fromCharCode(97+ +k.split("-")[1]);upd()});
 upd();
}
/* ---------- Library ---------- */
const NOTE={afm:"Certified limitations, procedures, performance, supplements",aom:"Limitations, procedures, performance tables, systems",melp:"MEL items with (O) and (M) procedures"};
const ICON={afm:"📘",aom:"📗",melp:"📙"};
function libHome(){
 if(!PACK.data)return render(crumbs([["Library"]])+`<h2>Library</h2>`+locked("The library"),libHome);
 render(crumbs([["Library"]])+`<div class="ata">MANUALS ON THIS DEVICE · OFFLINE</div><h2>Library</h2>
 <input class="search big" id="libQ" placeholder="Search AFM, AOM and MEL Procedures (e.g. VMO, cabin altitude, supplement 37)…"><div id="libRes"></div>
 <div class="libGrid">${lib().map(m=>`<a class="libCard" href="#lib-${m.id}"><span class="ico">${ICON[m.id]||"📄"}</span><b>${esc(m.name)}</b><small>${esc(m.full)}</small><span class="cnt">${m.chapters.length} chapters · ${m.chapters.reduce((a,c)=>a+c.pages.length,0)} pages</span><em>${esc(NOTE[m.id]||"")}</em></a>`).join("")}</div>
 <p class="src">Unlocked ${esc((PACK.data.meta||{}).unlocked||"").slice(0,10)} · pack built ${esc((PACK.data.meta||{}).built||"")}. Always check the revision status against your official manuals. <a href="#" id="relock">Remove manuals from this device</a></p>`);
 wireSearch($("#libQ"),$("#libRes"),null);
 $("#relock").onclick=async e=>{e.preventDefault();if(confirm("Remove the unlocked manuals from this device?")){await idbDel("pack");PACK.data=null;libHome()}};
}
function libManual(mid){
 const m=manual(mid);if(!m)return libHome();
 render(crumbs([["Library","lib"],[m.name]])+`<div class="ata">${esc(m.full)}</div><h2>${ICON[m.id]||""} ${esc(m.name)}</h2>
 <input class="search" id="libQ" placeholder="Search in ${esc(m.name)}…"><div id="libRes"></div>
 <div class="results">${m.chapters.map((c,ci)=>`<a class="mItem" href="#lib-${mid}-${ci}"><span class="pl">${ci}</span><span class="mt"><b>${esc(c.name)}</b><small>${c.pages.length} pages · ${esc(c.pages[0].l)} – ${esc(c.pages[c.pages.length-1].l)}</small></span><span class="bd">›</span></a>`).join("")}</div>`);
 wireSearch($("#libQ"),$("#libRes"),mid);
}
function dedupe(pages){const out=[];let last="";pages.forEach((p,i)=>{const t=p.t||("Page "+p.l);if(t!==last){out.push([t,i]);last=t}});return out}
function libChapter(mid,ci){
 const m=manual(mid);const c=m&&m.chapters[ci];if(!c)return libManual(mid);
 const secs=dedupe(c.pages);
 render(crumbs([["Library","lib"],[m.name,"lib-"+mid],[c.name]])+`<div class="ata">${esc(m.name)}</div><h2>${esc(c.name)}</h2>
 <div class="jump"><input class="search" id="pgJ" placeholder="Go to page (e.g. ${esc(c.pages[Math.min(3,c.pages.length-1)].l)})"><button class="btn ghost" id="pgGo">Go</button></div>
 <input class="search" id="secQ" placeholder="Filter the ${secs.length} sections…">
 <div class="results" id="secList">${secs.map(([t,i])=>`<a class="mItem" href="#lib-${mid}-${ci}-${i}"><span class="pl">${esc(c.pages[i].l)}</span><span class="mt"><b>${esc(t)}</b></span><span class="bd">›</span></a>`).join("")}</div>
 <div class="pager">${ci>0?`<a class="btn ghost" href="#lib-${mid}-${ci-1}">← ${esc(m.chapters[ci-1].name.slice(0,30))}</a>`:""}${ci<m.chapters.length-1?`<a class="btn" href="#lib-${mid}-${ci+1}">${esc(m.chapters[ci+1].name.slice(0,30))} →</a>`:""}</div>`);
 const f=$("#secQ");f.oninput=()=>{const v=f.value.toLowerCase();$("#secList").querySelectorAll(".mItem").forEach(d=>d.style.display=d.textContent.toLowerCase().includes(v)?"":"none")};
 const go=()=>{const v=$("#pgJ").value.trim().toLowerCase().replace(/[−–]/g,"-");const i=c.pages.findIndex(p=>p.l.toLowerCase()===v);if(i>=0)location.hash=`lib-${mid}-${ci}-${i}`;else{const j=c.pages.findIndex(p=>p.l.toLowerCase().startsWith(v));if(j>=0)location.hash=`lib-${mid}-${ci}-${j}`;else alert("Page not found in this chapter.")}};
 $("#pgGo").onclick=go;$("#pgJ").onkeydown=e=>{if(e.key==="Enter")go()};
}
let pendingHL=null,fontStep=+(localStorage.getItem("q4font")||0);
function libPage(mid,ci,pi){
 const m=manual(mid);const c=m&&m.chapters[ci];const p=c&&c.pages[pi];if(!p)return libChapter(mid,ci);
 const prevH=pi>0?`#lib-${mid}-${ci}-${pi-1}`:(ci>0?`#lib-${mid}-${ci-1}-${m.chapters[ci-1].pages.length-1}`:"");
 const nextH=pi<c.pages.length-1?`#lib-${mid}-${ci}-${pi+1}`:(ci<m.chapters.length-1?`#lib-${mid}-${ci+1}-0`:"");
 render(crumbs([["Library","lib"],[m.name,"lib-"+mid],[c.name.slice(0,40),`lib-${mid}-${ci}`],["Page "+p.l]])+
 `<div class="pageBar"><a class="btn ghost sm" href="${prevH||"#lib-"+mid+"-"+ci}" ${prevH?"":'aria-disabled="true"'}>←</a><div class="pgInfo"><b>${esc(m.name)} ${esc(p.l)}</b><small>${esc(p.t)}</small></div><button class="btn ghost sm" id="fz" title="Text size">A±</button><a class="btn ghost sm" href="${nextH||"#lib-"+mid+"-"+ci}">→</a></div>
 <div id="pg" style="font-size:${12+fontStep}px">${fmtText(p.x)}</div>
 <div class="pager"><a class="btn ghost" href="#lib-${mid}-${ci}">☰ ${esc(c.name.slice(0,34))}</a>${nextH?`<a class="btn" href="${nextH}">Next page →</a>`:""}</div>
 <p class="src">Training copy · ${esc(m.full)}. Check against the current official revision.</p>`);
 $("#fz").onclick=()=>{fontStep=(fontStep+2)%8;localStorage.setItem("q4font",fontStep);$("#pg").style.fontSize=(12+fontStep)+"px"};
 if(pendingHL){mark($("#pg"),pendingHL);pendingHL=null;const mk=document.querySelector("#pg mark");if(mk)mk.scrollIntoView({block:"center"})}
 document.onkeydown=e=>{if(!location.hash.startsWith("#lib-")||/input/i.test((document.activeElement||{}).tagName||""))return;if(e.key==="ArrowLeft"&&prevH)location.hash=prevH;if(e.key==="ArrowRight"&&nextH)location.hash=nextH};
}
function mark(root,term){const re=new RegExp("("+term.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+")","ig");root.querySelectorAll("pre").forEach(pre=>{pre.innerHTML=pre.innerHTML.replace(re,"<mark>$1</mark>")})}
function searchManuals(v,only){
 const out=[];const re=new RegExp(v.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),"i");
 for(const m of lib()){if(only&&m.id!==only)continue;
  m.chapters.forEach((c,ci)=>c.pages.forEach((p,pi)=>{if(out.length>=80)return;const hitT=re.test(p.t);let line=null;if(!hitT){for(const l of p.x){if(re.test(l)){line=l.trim();break}}}if(hitT||line)out.push({m,ci,pi,p,c,line})}))}
 return out;
}
function wireSearch(inp,out,only){
 let t;inp.oninput=()=>{clearTimeout(t);t=setTimeout(()=>{const v=inp.value.trim();if(v.length<3){out.innerHTML="";return}
  const r=searchManuals(v,only);
  out.innerHTML=`<div class="results">${r.map(h=>`<a class="mItem" data-hl="${esc(v)}" href="#lib-${h.m.id}-${h.ci}-${h.pi}"><span class="pl">${esc(h.m.name)} ${esc(h.p.l)}</span><span class="mt"><b>${esc(h.p.t)}</b>${h.line?`<small>${esc(h.line.slice(0,140))}</small>`:""}</span></a>`).join("")||'<div class="more">No match.</div>'}${r.length>=80?'<div class="more">First 80 results: refine the search.</div>':""}</div>`;
  out.querySelectorAll("a[data-hl]").forEach(a=>a.onclick=()=>{pendingHL=a.dataset.hl})},250)};
}
function unlockPage(){
 render(crumbs([["Unlock manuals"]])+`<h2>Unlock the manuals</h2>${PACK.data?`<div class="card"><h3>✓ Manuals unlocked on this device</h3><p>AFM, AOM, MEL Procedures and the MEL guide work offline.</p><div class="btnRow"><a class="btn" href="#mel">MEL guide</a><a class="btn ghost" href="#lib">Library</a></div></div>`:locked("The AFM, AOM and MEL")}`,unlockPage);
}
/* ---------- public API used by app.js ---------- */
window.Q4S={
 ready:loadPack,
 has:()=>!!PACK.data,
 route(h){let m;
  if(h==="mel"){melHome();return true}
  if((m=/^mel-(\d{2})$/.exec(h))){melAta(m[1]);return true}
  if((m=/^mel-(\d{2})-(\d+)$/.exec(h))){melItem(m[1],+m[2]);return true}
  if(h==="lib"){libHome();return true}
  if(h==="unlock"){unlockPage();return true}
  const NM={afm:"The AFM",aom:"The AOM",melp:"The MEL Procedures"};
  if(!PACK.data&&(m=/^lib-(afm|aom|melp)/.exec(h))){render(crumbs([["Library","lib"],[m[1].toUpperCase()]])+`<h2>${ICON[m[1]]} ${m[1]==="melp"?"MEL Procedures":m[1].toUpperCase()}</h2>`+locked(NM[m[1]]));return true}
  if((m=/^lib-(\w+)-(\d+)-(\d+)$/.exec(h))){if(!PACK.data){libHome();return true}libPage(m[1],+m[2],+m[3]);return true}
  if((m=/^lib-(\w+)-(\d+)$/.exec(h))){if(!PACK.data){libHome();return true}libChapter(m[1],+m[2]);return true}
  if((m=/^lib-(\w+)$/.exec(h))){if(!PACK.data){libHome();return true}libManual(m[1]);return true}
  return false},
 find(term){return PACK.data?searchManuals(term,null).slice(0,30):[]},
 setHL(t){pendingHL=t}
};
})();
