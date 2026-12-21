/* Q400 STATION — QRH, MEL guide and manual library (AFM, AOM, MEL Procedures, QRH).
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
function locked(what){return `<div class="lockBox"><div class="bigIcon">🔒</div><h3>${esc(what)} is locked</h3><p>The QRH, AFM, AOM and MEL are proprietary manuals, stored encrypted. Enter the crew password once: they are saved on this device and work offline.</p>${unlockForm()}</div>`}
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
 const old=PACK.data&&(!PACK.data.qrh||!PACK.data.sysimg||!PACK.data.wb||!PACK.data.ofp||!PACK.data.opt||!PACK.data.opt.apt);
 render(crumbs([["Unlock manuals"]])+`<h2>Unlock the manuals</h2>${old?`<div class="lockBox"><div class="bigIcon">⬆️</div><h3>Update available</h3><p>The QRH, system diagrams, loadsheet, OFP and OPT were added. Enter the crew password once more to update the manuals on this device.</p>${unlockForm()}</div>`:PACK.data?`<div class="card"><h3>✓ Manuals unlocked on this device</h3><p>QRH, MEL guide, AFM, AOM, MEL Procedures and system diagrams work offline.</p><div class="btnRow"><a class="btn" href="#qrh">QRH</a><a class="btn ghost" href="#mel">MEL guide</a><a class="btn ghost" href="#lib">Library</a></div></div>`:locked("The AFM, AOM and MEL")}`,unlockPage);
}
/* ---------- QRH ---------- */
const QUICK=["ENGINE FAILURE/FIRE/SHUTDOWN","ENGINE FIRE (On Ground)","EVACUATION","RAPID DEPRESSURIZATION","\"SMOKE\"","SMOKE or FUMES REMOVAL","PROPELLER OVERSPEED","ROLL CONTROL JAM","PITCH CONTROL JAM","ENGINE AIRSTART","LOSS OF GENERATED POWER","EMERGENCY LANDING","FORCED LANDING","ALTERNATE LANDING GEAR EXTENSION"];
const qrh=()=>PACK.data&&PACK.data.qrh;
const QIMG=()=>qrh().img||{};
const shortT=t=>t.length>90?t.slice(0,88)+"…":t;
function qrhGate(title){
 if(!PACK.data){render(crumbs([["QRH"]])+`<h2>Quick Reference Handbook</h2>`+locked("The QRH"));return false}
 if(!qrh()||!PACK.data.sysimg){render(crumbs([["QRH"]])+`<h2>Quick Reference Handbook</h2><div class="lockBox"><div class="bigIcon">⬆️</div><h3>New: the QRH</h3><p>The manuals on this device are from an older pack without the QRH. Enter the crew password once more to update them.</p>${unlockForm()}</div>`);return false}
 return true}
function qrhTabs(a){return `<div class="qtabs"><a href="#qrh" class="${a==="nnc"?"on":""}">Non-Normal</a><a href="#qrh-normal" class="${a==="nc"?"on":""}">Normal</a><a href="#qrh-ref" class="${a==="ref"?"on":""}">Perf · Diagrams</a></div>`}
const ticks=c=>c.items.map((x,k)=>x.t==="step"?k:-1).filter(k=>k>=0);
function ckCard(c,quick){const t=ticks(c),s=CK["q-"+c.id]||{},d=t.filter(k=>s[k]).length;
 const st=!t.length?'<span class="ckpart">info</span>':d===0?"":d>=t.length?'<span class="ckdone">✓ done</span>':`<span class="ckpart">${d}/${t.length}</span>`;
 return `<a class="ck ${quick?"quick":""}" href="#qrh-nnc-${c.id.slice(4)}"><span class="pg">${esc(c.page)}</span><span class="tt">${esc(shortT(c.title))}${c.variant?' <i class="alt">alt.</i>':""}${c.ocr?' <i class="scan" title="Read from a scanned page">scan</i>':""}</span>${st}</a>`}
function qrhHome(){
 if(!qrhGate())return;const q=qrh();const secs=[];
 q.nnc.forEach(c=>{let s=secs.find(x=>x.sec===c.sec);if(!s){s={sec:c.sec,name:c.secName,items:[]};secs.push(s)}s.items.push(c)});
 const quick=QUICK.map(t=>q.nnc.find(c=>!c.variant&&c.title.toUpperCase().startsWith(t.toUpperCase()))).filter(Boolean);
 render(crumbs([["QRH"]])+`<div class="ata">QRH · ${esc(q.src)} · OFFLINE</div><h2>Quick Reference Handbook</h2>`+qrhTabs("nnc")+`
 <input class="search big" id="qrhQ" placeholder="Find a checklist (e.g. DC BUS, smoke, hyd, PEC)…" style="margin-top:12px"><div id="qrhRes"></div>
 <h3 class="qh">⚡ Quick action</h3><div class="qgrid">${quick.map(c=>ckCard(c,true)).join("")}</div>
 <h3 class="qh">All non-normal checklists <small>${q.nnc.length}</small></h3>
 ${secs.map(s=>`<details class="sec"><summary><b>${s.sec}</b> ${esc(s.name)} <small class="cnt">${s.items.length}</small></summary><div class="secBody">${s.items.map(c=>ckCard(c)).join("")}</div></details>`).join("")}
 <button class="btn ghost" id="resetAll" style="margin-top:16px">Reset all ticked checklists</button>
 <p class="src">“scan” = text read from a scanned page of the QRH: each of these checklists links to the original page image. “alt.” = alternate version of the same page (different modification status). Training aid only — the QRH on board is the reference.</p>`);
 const inp=$("#qrhQ");inp.oninput=()=>{const v=inp.value.trim().toLowerCase();$("#qrhRes").innerHTML=v.length<2?"":`<div>${q.nnc.filter(c=>(c.title+" "+c.items.map(x=>x.k||"").join(" ")).toLowerCase().includes(v)).slice(0,40).map(c=>ckCard(c)).join("")||'<div class="more">No checklist found.</div>'}</div>`};
 $("#resetAll").onclick=()=>{Object.keys(CK).filter(k=>k.startsWith("q-")).forEach(k=>delete CK[k]);saveCK();qrhHome()};
}
function findRef(k){const m=/\(Page (\d+\.\d+)\)/.exec(k||"");if(!m)return null;const name=k.replace(/\(Page.*$/,"").trim().toUpperCase();const cs=qrh().nnc.filter(c=>!c.variant&&(c.page===m[1]||(c.pages||[]).includes(m[1])));return cs.find(c=>c.title.toUpperCase().startsWith(name.slice(0,12)))||cs[0]||null}
function itemHTML(x){
 if(x.t==="cond")return `<div class="qcond">${esc(x.x)}</div>`;
 if(x.t==="branch")return `<div class="qbr ${x.x==="Yes"?"y":"n"}">${esc(x.x)}</div>`;
 if(x.t==="note")return `<div class="qnote ${esc(x.kind)}"><b>${x.kind==="warning"?"⚠ WARNING":x.kind==="caution"?"CAUTION":"Note"}</b> ${esc(x.x)}</div>`;
 if(x.t==="tbl")return `<div class="ln tbl"><span class="lk">${esc(x.k)}</span><span class="dots"></span><span class="lv">${esc(x.v)}</span></div>`;
 return `<div class="qtext">– ${esc(x.x)}</div>`}
function qrhCk(i){
 if(!qrhGate())return;const q=qrh();const c=q.nnc[i];if(!c)return qrhHome();
 const key="q-"+c.id,s=CK[key]||{},t=ticks(c);let n=0;
 const im=QIMG();const pgs=(c.pn||[]).filter(p=>im[p]);
 const sib=q.nnc.filter(x=>x.sec===c.sec),si=sib.indexOf(c);
 render(crumbs([["QRH","qrh"],["Section "+c.sec,"qrh-sec-"+c.sec],[c.page]])+`
 <div class="eyebrow">NNC ${esc(c.page)} · ${esc(c.secName)}</div><h2 class="ckT">${esc(c.title)}</h2>
 ${c.variant?'<div class="tip">Alternate version of this page in the QRH (different aircraft modification status). Check which one applies to your aircraft.</div>':""}
 ${c.ocr?`<div class="tip warnTip"><b>Scanned page.</b> This checklist was read from a scanned QRH page by text recognition. Check every line against the original page.</div>`:""}
 ${pgs.length?`<div class="btnRow">${pgs.map(p=>`<a class="btn ghost sm" href="#qrh-img-${p}">📄 Original page ${esc(im[p].lab)}</a>`).join("")}</div>`:""}
 ${t.length?`<div class="ckbar"><div class="bar wide"><i id="ckBar"></i></div><span id="ckTxt"></span><button class="btn ghost sm" id="ckReset">Reset</button></div>`:""}
 <div class="qsteps">${c.items.map((x,k)=>{if(x.t!=="step")return itemHTML(x);n++;const r=findRef(x.k);
  return `<button class="qstep ${s[k]?"done":""}" data-k="${k}" data-n="${n}"><span class="num">${s[k]?"✓":n}</span><span class="ln"><span class="lk">${esc(x.k)}</span>${x.v?`<span class="dots"></span><span class="lv">${esc(x.v)}</span>`:""}</span></button>${r&&r!==c?`<a class="xref" href="#qrh-nnc-${r.id.slice(4)}">↪ open ${esc(shortT(r.title))} (${esc(r.page)})</a>`:""}`}).join("")}</div>
 ${t.length?"":'<div class="tip"><b>No action items.</b> Read the conditions and notes above.</div>'}
 <div class="result" id="ckDone">✓ Checklist complete</div>
 <div class="pager">${si>0?`<a class="btn ghost" href="#qrh-nnc-${sib[si-1].id.slice(4)}">← ${esc(sib[si-1].page)}</a>`:'<a class="btn ghost" href="#qrh">← QRH</a>'}${t.length?'<button class="btn" id="ckAll">Mark all done</button>':""}${si<sib.length-1?`<a class="btn ghost" href="#qrh-nnc-${sib[si+1].id.slice(4)}">${esc(sib[si+1].page)} →</a>`:""}</div>
 <p class="src">Source: QRH ${esc(c.pages?c.pages.join(", "):c.page)}. Training aid — always use the current approved QRH on board.</p>`);
 if(!t.length)return;
 const upd=()=>{const st=CK[key]||{};const d=t.filter(k=>st[k]).length;$("#ckBar").style.width=(d/t.length*100)+"%";$("#ckTxt").textContent=`${d} / ${t.length}`;$("#ckDone").className="result"+(d===t.length?" show":"")};
 document.querySelectorAll(".qstep").forEach(b=>b.onclick=()=>{const k=b.dataset.k;CK[key]=CK[key]||{};CK[key][k]=!CK[key][k];saveCK();b.classList.toggle("done",CK[key][k]);b.querySelector(".num").textContent=CK[key][k]?"✓":b.dataset.n;if(navigator.vibrate)navigator.vibrate(15);upd()});
 $("#ckReset").onclick=()=>{delete CK[key];saveCK();qrhCk(i)};
 $("#ckAll").onclick=()=>{CK[key]={};t.forEach(k=>CK[key][k]=true);saveCK();qrhCk(i)};
 upd();
}
function qrhSec(sec){if(!qrhGate())return;const q=qrh();const cs=q.nnc.filter(c=>String(c.sec)===String(sec));if(!cs.length)return qrhHome();
 render(crumbs([["QRH","qrh"],["Section "+sec]])+`<div class="ata">QRH SECTION ${esc(sec)}</div><h2>${esc(cs[0].secName)}</h2>${cs.map(c=>ckCard(c)).join("")}${(QIMGS(sec)).length?`<h3 class="qh">Schematics</h3><div class="thumbs">${QIMGS(sec).map(thumb).join("")}</div>`:""}`)}
const QIMGS=sec=>Object.values(QIMG()).filter(v=>v.g==="Diagrams"&&v.lab.split(".")[0]===String(sec));
function thumb(v){return `<a class="thumb" href="#qrh-img-${v.n}"><img loading="lazy" alt="" src="data:image/webp;base64,${v.d}"><span><b>${esc(v.lab)}</b> ${esc(v.t||"")}</span></a>`}
function qrhNormal(open){
 if(!qrhGate())return;const nc=qrh().normal;const grps=[...new Set(nc.map(c=>c.grp))];
 const items=c=>c.items.map((x,k)=>x.k!==undefined?k:-1).filter(k=>k>=0);
 render(crumbs([["QRH","qrh"],["Normal checklists"]])+qrhTabs("nc")+grps.map(g=>`<div class="ata" style="margin-top:14px">${esc(g.toUpperCase())}</div><div class="nchips">${nc.map((c,i)=>{if(c.grp!==g)return"";const s=CK["qnc-"+i]||{},t=items(c);return `<a href="#qrh-nc-${i}" class="chip ${open===i?"on":""} ${t.length&&t.every(k=>s[k])?"okc":""}">${esc(c.title)}</a>`}).join("")}</div>`).join("")+
 (open==null?`<p class="lead" style="margin-top:14px">Choose a checklist. Tap each line when done — it turns green.</p><button class="btn ghost" id="ncReset">Reset all normal checklists</button>`:(()=>{const c=nc[open],s=CK["qnc-"+open]||{};
  return `<div class="ncCard"><div class="ncPg">QRH ${esc(c.page)}</div><h2 class="ncTitle">${esc(c.title.toUpperCase())}</h2>${c.items.map((x,k)=>x.h?`<div class="ncH">${esc(x.h)}</div>`:x.n?`<div class="ncN">${esc(x.n)}</div>`:`<button class="ncItem ${s[k]?"done":""}" data-k="${k}"><span class="box">${s[k]?"✓":""}</span><span class="lk">${esc(x.k)}${x.s?" *":""}</span><span class="dots"></span><span class="lv">${esc(x.v)}</span></button>`).join("")}
  <div class="result" id="ncDone">✓ ${esc(c.title)} complete</div><div class="pager"><button class="btn ghost" id="ncR">Reset</button>${open<nc.length-1?`<a class="btn" href="#qrh-nc-${open+1}">${esc(nc[open+1].title)} →</a>`:""}</div></div>`})()));
 const r=$("#ncReset");if(r)r.onclick=()=>{nc.forEach((c,i)=>delete CK["qnc-"+i]);saveCK();qrhNormal(null)};
 if(open==null)return;const key="qnc-"+open,c=nc[open],t=items(c);
 const upd=()=>{const s=CK[key]||{};$("#ncDone").className="result"+(t.every(k=>s[k])?" show":"")};
 document.querySelectorAll(".ncItem").forEach(b=>b.onclick=()=>{const k=b.dataset.k;CK[key]=CK[key]||{};CK[key][k]=!CK[key][k];saveCK();b.classList.toggle("done",CK[key][k]);b.querySelector(".box").textContent=CK[key][k]?"✓":"";if(navigator.vibrate)navigator.vibrate(15);upd()});
 $("#ncR").onclick=()=>{delete CK[key];saveCK();qrhNormal(open)};upd();
}
function qrhRef(){
 if(!qrhGate())return;const all=Object.values(QIMG()).filter(v=>v.g!=="Checklist page").sort((a,b)=>a.n-b.n);
 const G=[["Performance","Take-off and landing charts, speeds and power tables"],["Icing","Flight in icing conditions"],["Diagrams","System schematics"],["Annunciators","PFD, ED and caution/warning messages"]];
 render(crumbs([["QRH","qrh"],["Performance · Diagrams"]])+qrhTabs("ref")+G.map(([g,d])=>`<h3 class="qh">${esc(g)} <small>${esc(d)}</small></h3><div class="thumbs">${all.filter(v=>v.g===g).map(thumb).join("")}</div>`).join("")+`<p class="src">Images of the QRH pages. Tap a page to open it full size, zoom and rotate.</p>`)}
let imgZoom=1,imgRot=0;
function viewer(v,cr,list,href,label,srcNote){
 const k=list.indexOf(v);
 render(crumbs(cr)+`
 <div class="pageBar">${k>0?`<a class="btn ghost sm" href="${href(list[k-1])}">←</a>`:'<span></span>'}<div class="pgInfo"><b>${esc(label)}</b><small>${esc(v.t||"")}</small></div><button class="btn ghost sm" id="zIn">＋</button><button class="btn ghost sm" id="zOut">－</button><button class="btn ghost sm" id="rot" title="Rotate">⟳</button>${k<list.length-1?`<a class="btn ghost sm" href="${href(list[k+1])}">→</a>`:""}</div>
 <div class="imgWrap" id="iw"><img id="qi" data-rot="0" alt="${esc(label)}" src="data:image/webp;base64,${v.d}"></div>
 <div class="pager"><a class="btn ghost" href="javascript:history.back()">← Back</a>${k<list.length-1?`<a class="btn" href="${href(list[k+1])}">Next →</a>`:""}</div>
 <p class="src">${esc(srcNote)}</p>`);
 const src0=`data:image/webp;base64,${v.d}`;
 const rotData=(deg)=>new Promise(r=>{if(!deg)return r(src0);const i=new Image();i.onload=()=>{const c=document.createElement("canvas"),sw=deg%180!==0;c.width=sw?i.height:i.width;c.height=sw?i.width:i.height;const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.translate(c.width/2,c.height/2);x.rotate(deg*Math.PI/180);x.drawImage(i,-i.width/2,-i.height/2);r(c.toDataURL("image/png"))};i.src=src0});
 const ap=async()=>{const i=$("#qi");if(!i)return;i.style.width=(imgZoom*100)+"%";if(i.dataset.rot!==String(imgRot)){i.src=await rotData(imgRot);i.dataset.rot=imgRot}};
 $("#zIn").onclick=()=>{imgZoom=Math.min(4,imgZoom+.5);ap()};$("#zOut").onclick=()=>{imgZoom=Math.max(1,imgZoom-.5);ap()};$("#rot").onclick=()=>{imgRot=(imgRot+90)%360;ap()};imgZoom=1;imgRot=0;ap();
}
function qrhImg(n){
 if(!qrhGate())return;const im=QIMG();const v=im[n];if(!v)return qrhRef();
 const list=Object.values(im).filter(x=>x.g===v.g).sort((a,b)=>a.n-b.n);
 viewer(v,[["QRH","qrh"],[v.g==="Checklist page"?"Original page":v.g,v.g==="Checklist page"?null:"qrh-ref"],["Page "+v.lab]],list,x=>"#qrh-img-"+x.n,"QRH "+v.lab,`Image of QRH page ${v.lab} (training copy). Check the revision against the QRH on board.`);
}
const SYS=()=>(PACK.data&&PACK.data.sysimg)||{};
function sysImg(ch,i){
 if(!PACK.data){render(crumbs([["Home","home"],["Chapter "+ch,"ch-"+ch],["Diagrams"]])+locked("The system diagrams"));return}
 const list=SYS()[ch]||[];const v=list[i];if(!v){location.hash="ch-"+ch;return}
 viewer(v,[["Home","home"],["Chapter "+ch,"ch-"+ch],["Figure "+v.f]],list,x=>`#sys-${ch}-${list.indexOf(x)}`,"Fig. "+v.f,`Figure ${v.f} · Dash 8-Q400 Systems (${v.src}), page ${v.pg}. Training copy.`);
}
function chapterExtras(n,secs){
 if(!PACK.data)return `<div class="card lockTeaser"><h3>🔒 Diagrams and QRH checklists</h3><p>Unlock the manuals to see the original system diagrams and the QRH checklists for this system here.</p><a class="btn ghost" href="#unlock">Unlock →</a></div>`;
 if(!PACK.data.sysimg||!qrh())return `<div class="card lockTeaser"><h3>⬆️ New: diagrams and QRH</h3><p>System diagrams and QRH checklists were added. Enter the crew password once more to update the manuals on this device.</p><a class="btn ghost" href="#unlock">Update →</a></div>`;
 const figs=SYS()[n]||[];const q=qrh();let h="";
 const qd=q?Object.values(q.img||{}).filter(v=>v.g==="Diagrams"&&secs.includes(+v.lab.split(".")[0])):[];
 if(figs.length||qd.length)h+=`<div class="card"><h3>📐 System diagrams <small class="muted">${figs.length+qd.length}</small></h3><div class="thumbs">${figs.map((v,i)=>`<a class="thumb" href="#sys-${n}-${i}"><img loading="lazy" alt="" src="data:image/webp;base64,${v.d}"><span><b>${esc(v.f)}</b> ${esc(v.t)}</span></a>`).join("")}${qd.map(thumb).join("")}</div></div>`;
 if(q&&secs.length){const cs=q.nnc.filter(c=>secs.includes(c.sec)&&!c.variant);
  h+=`<div class="card"><h3>⚡ QRH checklists for this system <small class="muted">${cs.length}</small></h3>${cs.slice(0,60).map(c=>ckCard(c)).join("")}</div>`}
 return h;
}
function qrhFind(term){if(!qrh())return[];const v=term.toLowerCase();return qrh().nnc.filter(c=>c.title.toLowerCase().includes(v)).slice(0,12)}
/* ---------- LOADSHEET TRAINER ---------- */
const WB=()=>PACK.data&&PACK.data.wb;
let LS;try{LS=JSON.parse(localStorage.getItem("q4ls")||"null")}catch(e){LS=null}
const CHD_KG=35,INF_KG=0;
const LS0=()=>({reg:0,flt:"",date:"",from:"",to:"",obs:false,pax:{},chd:{},inf:"",seats:{},opsPax:"",opsBag:"",bagPcs:"",trPax:"",trBag:"",trPcs:"",bag:{},ward:0,tof:"",trip:"",taxi:"",corr:true,ai:"",kitW:"",kitI:"",rtow:"",rlw:"",check:false,mine:{}});
if(!LS)LS=LS0();
const saveLS=()=>{try{localStorage.setItem("q4ls",JSON.stringify(LS))}catch(e){}};
let ACX;try{ACX=JSON.parse(localStorage.getItem("q4acidx")||"{}")}catch(e){ACX={}}
const acReg=()=>{const wb=WB();return wb?(wb.fleet[LS.reg]||wb.fleet[0]).reg:""};
function acLoad(){const r=ACX[acReg()];if(r){LS.bw=r.bw||"";LS.ai=r.ai||"";LS.kitW=r.kitW||"";LS.kitI=r.kitI||""}else{LS.bw="";LS.ai="";LS.kitW="";LS.kitI=""}}
function acSave(){const reg=acReg();if(!reg)return;ACX[reg]={bw:LS.bw||"",ai:LS.ai||"",kitW:LS.kitW||"",kitI:LS.kitI||"",t:new Date().toISOString().slice(0,16).replace("T"," ")};try{localStorage.setItem("q4acidx",JSON.stringify(ACX))}catch(e){}}
const num=v=>{const n=parseFloat(String(v).replace(",","."));return isFinite(n)?n:0};
function look(t,w){if(!w)return 0;if(w<0)return NaN;let p=[0,0];for(const r of t){if(w===r[0])return r[1];if(w<r[0])return +(p[1]+(r[1]-p[1])*(w-p[0])/(r[0]-p[0])).toFixed(2);p=r}return NaN}
function parseOpsPax(t){const m=/^\s*(\d+)\s*\/\s*(\d+)\s*(?:\/\s*(\d+))?\s*$/.exec(t||"");return m?{a:+m[1],c:+m[2],i:+(m[3]||0)}:null}
function parseOpsBag(t){const m=/^\s*(\d+(?:[.,]\d+)?)\s*(?:\/\s*(\d+))?\s*$/.exec(t||"");return m?{w:num(m[1]),p:+(m[2]||0)}:null}
function share(total,caps){const T=caps.reduce((a,b)=>a+b,0);if(!T)return caps.map(()=>0);const raw=caps.map(c=>total*c/T),out=raw.map(Math.floor);let left=total-out.reduce((a,b)=>a+b,0);
 raw.map((r,i)=>[r-Math.floor(r),i]).sort((a,b)=>b[0]-a[0]).forEach(([_,i])=>{if(left>0&&out[i]<caps[i]){out[i]++;left--}});return out}
/* ---------- seat map (Domestic Airlines trim sheet, 74 Y, rows 1-19, zones 0A-0G) ---------- */
const DZ=[["0A",[1,2]],["0B",[3,4,5]],["0C",[6,7,8]],["0D",[9,10,11]],["0E",[12,13,14,15]],["0F",[16,17]],["0G",[18,19]]];
const MZ={1:"1A",2:"1",3:"1",4:"2",5:"2",6:"2",7:"3",8:"3",9:"3",10:"4",11:"4",12:"4",13:"5",14:"5",15:"5",16:"6",17:"6",18:"6",19:"7"};
const SEATS=(()=>{const a=[];for(let r=1;r<=19;r++)(r===1?["C","D"]:["A","B","C","D"]).forEach(c=>a.push({id:r+c,r,c,z:DZ.find(d=>d[1].includes(r))[0]}));return a})();
function rowPerKg(r){const wb=WB(),z=wb.pax.find(p=>p.z===MZ[r]);return z.idx[z.max-1]/(z.max*wb.paxKg)}
const DOOR_SEATS=["1C","1D","2A","2B","19A","19B","19C","19D"];const isDoor=id=>DOOR_SEATS.includes(id);const DOOR_TXT=DOOR_SEATS.join(" ");const SPECIAL={c:"child",ai:"adult with infant",w:"wheelchair (WCHR)"};
function autoSeat(A,C,I,Wc){
 const zones=DZ.map(([n,rows])=>SEATS.filter(s=>rows.includes(s.r)));
 const seated=Math.min(A+C,SEATS.length),per=share(seated,zones.map(z=>z.length));
 const elig=zones.map((z,i)=>Math.min(per[i],z.filter(s=>!isDoor(s.id)).length));
 const ch=share(Math.min(C,seated),elig),r1=elig.map((e,i)=>Math.min(e-ch[i],per[i]-ch[i]));
 const wc=share(Math.min(Wc,A),r1),r2=r1.map((e,i)=>e-wc[i]),inf=share(Math.min(I,A-Math.min(Wc,A)),r2);
 const out={},short=(C+Math.min(Wc,A)+Math.min(I,A))-(ch.reduce((a,b)=>a+b,0)+wc.reduce((a,b)=>a+b,0)+inf.reduce((a,b)=>a+b,0));
 zones.forEach((z,i)=>{const win=s=>s.c==="A"||s.c==="D"?0:1,door=s=>isDoor(s.id)?0:1;
  const doorSeats=z.filter(s=>!door(s)).sort((a,b)=>a.r-b.r||a.c.localeCompare(b.c)),other=z.filter(door).sort((a,b)=>win(a)-win(b)||a.r-b.r||a.c.localeCompare(b.c));
  const plain=per[i]-ch[i]-wc[i]-inf[i];const list=[];for(let j=0;j<ch[i];j++)list.push("c");for(let j=0;j<wc[i];j++)list.push("w");for(let j=0;j<inf[i];j++)list.push("ai");
  let p=plain;doorSeats.forEach(s=>{if(p>0){out[s.id]="a";p--}});
  let k=0;other.forEach(s=>{if(k<list.length)out[s.id]=list[k++];else if(p>0){out[s.id]="a";p--}})});
 out.__short=short>0?short:0;return out}
const CYCLE={"":"a","a":"ai","ai":"c","c":"w","w":""};
function seatGlyph(x,y,w,h,v,id,showId){
 const door=isDoor(id);
 const body=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${v==="a"||v==="ai"||v==="w"?"#111":"#fff"}" stroke="${door?"#c0392b":"#222"}" stroke-width="${door?2:1.3}" ${door?'stroke-dasharray="3 2"':""}/>`;
 const mark=v==="ai"?`<circle cx="${x+w/2}" cy="${y+h/2}" r="${Math.min(w,h)*.22}" fill="#fff"/>`:v==="c"?`<path d="M${x+w/2} ${y+h*.18}L${x+w*.82} ${y+h*.8}L${x+w*.18} ${y+h*.8}Z" fill="#111"/>`:v==="w"?`<text x="${x+w/2}" y="${y+h/2+h*.2}" text-anchor="middle" font-size="${h*.6}" font-weight="900" fill="#fff">W</text>`:"";
 const lab=showId&&!v?`<text x="${x+w/2}" y="${y+h/2+3}" text-anchor="middle" font-size="8" fill="#888">${id}</text>`:"";
 return `<g class="st" data-s="${id}">${body}${mark}${lab}</g>`}
function seatMap(horizontal,interactive){
 const S=LS.seats||{},bag=z=>Math.round(num((LS.bag||{})[z]));
 if(!horizontal){ // phone: nose at top
  const W=250,col={A:44,B:80,C:136,D:172},sw=32,sh=26,y0=58,ry=r=>y0+(r-1)*32+DZ.findIndex(d=>d[1].includes(r))*8;
  const H=ry(19)+sh+70;let g=`<rect x="34" y="8" width="180" height="40" rx="18" fill="none" stroke="#555"/><text x="124" y="24" text-anchor="middle" font-size="9" fill="#444">FWD · BAGG 5: ${bag("5")} kg · W: ${Math.round(num(LS.ward))}</text><text x="124" y="38" text-anchor="middle" font-size="8" fill="#777">L door ←   → R</text>`;
  DZ.forEach(([n,rows])=>{const a=ry(rows[0])-4,b=ry(rows[rows.length-1])+sh+4;const cnt=SEATS.filter(s=>rows.includes(s.r)&&S[s.id]).length,cap=SEATS.filter(s=>rows.includes(s.r)).length;
   g+=`<line x1="4" y1="${a}" x2="${W-4}" y2="${a}" stroke="#bbb" stroke-dasharray="2 2"/><text x="6" y="${(a+b)/2}" font-size="10" font-weight="700" fill="#111">${n.toLowerCase()}</text><text x="6" y="${(a+b)/2+11}" font-size="8" fill="#555">${cnt}/${cap}</text>`});
  for(let r=1;r<=19;r++)g+=`<text x="${(col.B+sw+col.C)/2}" y="${ry(r)+sh/2+3}" text-anchor="middle" font-size="9" fill="${SEATS.some(q=>q.r===r&&isDoor(q.id))?"#c0392b":"#666"}" font-weight="${SEATS.some(q=>q.r===r&&isDoor(q.id))?700:400}">${r}</text>`;
  SEATS.forEach(s=>g+=seatGlyph(col[s.c],ry(s.r),sw,sh,S[s.id]||"",s.id,interactive));
  const yb=ry(19)+sh+12;g+=`<rect x="34" y="${yb}" width="110" height="40" rx="4" fill="none" stroke="#555"/><text x="89" y="${yb+17}" text-anchor="middle" font-size="9" fill="#111">BAGG 6</text><text x="89" y="${yb+31}" text-anchor="middle" font-size="10" font-weight="700" fill="#111">${bag("6")} kg</text>
   <rect x="148" y="${yb}" width="66" height="40" rx="4" fill="none" stroke="#555"/><text x="181" y="${yb+17}" text-anchor="middle" font-size="9" fill="#111">BAGG 7</text><text x="181" y="${yb+31}" text-anchor="middle" font-size="10" font-weight="700" fill="#111">${bag("7")} kg</text>`;
  return `<svg viewBox="0 0 ${W} ${H}" class="seatSvg ${interactive?"tap":""}" font-family="Arial,Helvetica,sans-serif">${g}</svg>`}
 // print: nose at left, like the trim sheet
 const row={A:30,B:58,C:104,D:132},sw=24,sh=22,x0=110,rx=r=>x0+(r-1)*28+DZ.findIndex(d=>d[1].includes(r))*6,W=rx(19)+160;
 let g=`<path d="M70 10 L${rx(19)+40} 10 Q${W-6} 10 ${W-6} 80 Q${W-6} 150 ${rx(19)+40} 150 L70 150 Q8 150 8 80 Q8 10 70 10Z" fill="none" stroke="#111" stroke-width="1.5"/>
 <rect x="40" y="26" width="58" height="34" fill="none" stroke="#111"/><text x="69" y="40" text-anchor="middle" font-size="8">BAGG 5</text><text x="69" y="53" text-anchor="middle" font-size="9" font-weight="700">${bag("5")}</text>
 <rect x="40" y="100" width="58" height="30" fill="none" stroke="#111"/><text x="69" y="113" text-anchor="middle" font-size="8">W</text><text x="69" y="125" text-anchor="middle" font-size="9" font-weight="700">${Math.round(num(LS.ward))}</text>
 <rect x="${rx(19)+34}" y="26" width="64" height="108" fill="none" stroke="#111"/><text x="${rx(19)+66}" y="70" text-anchor="middle" font-size="8">BAGG 6</text><text x="${rx(19)+66}" y="84" text-anchor="middle" font-size="10" font-weight="700">${bag("6")}</text>
 <rect x="${rx(19)+100}" y="26" width="46" height="108" fill="none" stroke="#111"/><text x="${rx(19)+123}" y="70" text-anchor="middle" font-size="8">BAGG 7</text><text x="${rx(19)+123}" y="84" text-anchor="middle" font-size="10" font-weight="700">${bag("7")}</text>`;
 DZ.forEach(([n,rows])=>{const a=rx(rows[0])-3,b=rx(rows[rows.length-1])+sw+3;const cnt=SEATS.filter(s=>rows.includes(s.r)&&S[s.id]).length,cap=SEATS.filter(s=>rows.includes(s.r)).length;
  g+=`<line x1="${a}" y1="160" x2="${a}" y2="${a?175:175}" stroke="#111"/><text x="${(a+b)/2}" y="172" text-anchor="middle" font-size="10" font-weight="700">${n.toLowerCase()}</text><text x="${(a+b)/2}" y="184" text-anchor="middle" font-size="8">${cnt}/${cap} PAX</text>`});
 for(let r=1;r<=19;r++)g+=`<text x="${rx(r)+sw/2}" y="${(row.B+sh+row.C)/2+3}" text-anchor="middle" font-size="8">${r}</text>`;
 SEATS.forEach(s=>g+=seatGlyph(rx(s.r),row[s.c],sw,sh,S[s.id]||"",s.id,false));
 return `<svg viewBox="0 0 ${W} 190" class="seatSvgH" font-family="Arial,Helvetica,sans-serif">${g}</svg>`}
const SEATLEG=`<div class="seatLeg"><span><svg viewBox="0 0 26 22"><rect x="1" y="1" width="24" height="20" rx="4" fill="#fff" stroke="#222"/></svg> free</span><span><svg viewBox="0 0 26 22"><rect x="1" y="1" width="24" height="20" rx="4" fill="#111"/></svg> adult</span><span><svg viewBox="0 0 26 22"><rect x="1" y="1" width="24" height="20" rx="4" fill="#111"/><circle cx="13" cy="11" r="5" fill="#fff"/></svg> adult + infant</span><span><svg viewBox="0 0 26 22"><rect x="1" y="1" width="24" height="20" rx="4" fill="#fff" stroke="#222"/><path d="M13 4L21 18L5 18Z" fill="#111"/></svg> child</span><span><svg viewBox="0 0 26 22"><rect x="1" y="1" width="24" height="20" rx="4" fill="#111"/><text x="13" y="16" text-anchor="middle" font-size="13" font-weight="900" fill="#fff" font-family="Arial">W</text></svg> wheelchair</span><span><svg viewBox="0 0 26 22"><rect x="1" y="1" width="24" height="20" rx="4" fill="#fff" stroke="#c0392b" stroke-width="2" stroke-dasharray="3 2"/></svg> door seat</span></div>`;
function seatPlanDoc(R){
 const up=s=>String(s||"").toUpperCase(),zc=DZ.map(([n,rows])=>[n,SEATS.filter(s=>rows.includes(s.r)&&(LS.seats||{})[s.id]).length,SEATS.filter(s=>rows.includes(s.r)).length]);
 return `<div class="lsDoc seatDoc"><pre>D O M E S T I C   A I R L I N E S   SEATING PLAN / CABIN LOAD
FLIGHT ${up(LS.flt)||"--------"}   ${up(LS.from)||"XXXX"}-${up(LS.to)||"XXXX"}   A/C ${R.ac.reg.replace("-","")}   DHC8-400   VERSION 74Y   DATE ${up(LS.date)}
TRAINING ONLY - NOT FOR DISPATCH</pre>
 <div class="seatPrintMap">${seatMap(true,false)}</div>${SEATLEG}
 <pre>ZONE    ${zc.map(z=>z[0].padEnd(6)).join("")}TOTAL
PAX     ${zc.map(z=>String(z[1]).padEnd(6)).join("")}${R.paxN}
SEATS   ${zc.map(z=>String(z[2]).padEnd(6)).join("")}74

PAX ADULT/CHILD/INFANT  ${R.adtN}/${R.chdN}/${R.infN}   SEATED ${R.paxN}   FREE ${74-R.paxN}   WCHR ${R.wN}${R.tp?`
OF WHICH TRANSIT        ${R.tp.a}/${R.tp.c}/${R.tp.i}`:""}
BAGGAGE  HOLD 5 ${Math.round(num(LS.bag["5"]))}   HOLD 6 ${Math.round(num(LS.bag["6"]))}   HOLD 7 ${Math.round(num(LS.bag["7"]))}   KG   ${R.bagPcs+R.trPcs?(R.bagPcs+R.trPcs)+" PCS":""}

DOOR SEATS ${DOOR_TXT}: NO CHILD, NO ADULT WITH INFANT, NO WCHR
${R.err.filter(e=>/door seat|could not be placed/.test(e)).map(e=>"*** "+up(e)).join("\n")}
PURSER ______________            CAPTAIN ______________</pre></div>`}
function lsPrintSeats(){let pa=document.getElementById("printArea");if(!pa){pa=document.createElement("div");pa.id="printArea";document.body.appendChild(pa)}
 pa.innerHTML=seatPlanDoc(lsCalc());document.body.classList.add("printLS");
 const done=()=>{document.body.classList.remove("printLS");pa.innerHTML="";window.removeEventListener("afterprint",done)};window.addEventListener("afterprint",done);setTimeout(()=>window.print(),60)}

function lsDistribute(noRender){const wb=WB(),op=parseOpsPax(LS.opsPax),ob=parseOpsBag(LS.opsBag),tp=parseOpsPax(LS.trPax),tb=parseOpsBag(LS.trBag);
 if(op||tp){const A=(op?op.a:0)+(tp?tp.a:0),C=(op?op.c:0)+(tp?tp.c:0),I=(op?op.i:0)+(tp?tp.i:0);
  const Wc=Math.round(num(LS.wchr));LS.seats=autoSeat(A,C,I,Wc);LS.seatShort=LS.seats.__short;delete LS.seats.__short}
 if(ob||tb){const B={"5":0,"6":0,"7":0},cap={"5":413,"6":1724,"7":454};
  const put=(w,order)=>{for(const z of order){const room=Math.max(0,Math.min(cap[z]-B[z],z==="5"?Infinity:1724-B["6"]-B["7"]));const q=Math.min(w,room);B[z]+=q;w-=q}return w};
  let left=0;if(tb)left+=put(tb.w,["7","6","5"]);if(ob)left+=put(ob.w,["6","5","7"]);
  LS.bag={};for(const z in B)LS.bag[z]=B[z]?String(B[z]):"";
  if(ob)LS.bagPcs=String(ob.p||"");if(tb)LS.trPcs=String(tb.p||"")}
 saveLS();if(noRender!==true)lsPage()}
function macOf(W,I){const f=WB().formula;const arm=f.ref+(I-f.K)*f.C/W;return (arm-f.lemac)/f.mac*100}
function fwdLim(W){const a=WB().cg.fwd;for(let i=1;i<a.length;i++)if(W<=a[i][0])return a[i-1][1]+(a[i][1]-a[i-1][1])*(W-a[i-1][0])/(a[i][0]-a[i-1][0]);return a[a.length-1][1]}
function lsCalc(){
 const wb=WB(),ac=wb.fleet[LS.reg]||wb.fleet[0],R={err:[],warn:[]};
 R.corr=LS.corr!==false;R.ai=R.corr&&LS.ai!==""&&LS.ai!=null?num(LS.ai):ac.doi;R.kitW=R.corr?num(LS.kitW):0;R.kitI=R.corr?num(LS.kitI):0;R.obsW=LS.obs?wb.observer.kg:0;R.obsI=LS.obs?wb.observer.idx:0;
 R.bw=R.corr&&LS.bw!==""&&LS.bw!=null&&num(LS.bw)>10000?num(LS.bw):ac.dow;
 R.dow=R.bw+R.kitW+R.obsW;R.doi=R.ai+R.kitI+R.obsI;
 LS.seats=LS.seats||{};
 let wN=0;SEATS.forEach(st=>{const v=LS.seats[st.id];if(v==="w")wN++;if(SPECIAL[v]&&isDoor(st.id))R.err.push(`Seat ${st.id}: ${SPECIAL[v]} not allowed in a door seat (${DOOR_TXT})`)});R.wN=wN;
 if(LS.seatShort)R.err.push(`Automatic seating: ${LS.seatShort} child / infant / WCHR passenger(s) could not be placed away from the door seats — seat them by hand`);
 if(num(LS.wchr)&&Math.round(num(LS.wchr))!==wN)R.warn.push(`WCHR seated ${wN}, OPS ${Math.round(num(LS.wchr))}`);
 let paxN=0,chdN=0,infN=0,paxI=0;SEATS.forEach(st=>{const v=LS.seats[st.id];if(!v)return;const kg=v==="c"?CHD_KG:wb.paxKg;if(v==="c")chdN++;else paxN++;if(v==="ai")infN++;paxI+=kg*rowPerKg(st.r)});
 R.zc=DZ.map(([n,rows])=>[n,SEATS.filter(st=>rows.includes(st.r)&&LS.seats[st.id]).length]);
 R.chdN=chdN;R.infN=infN;R.adtN=paxN;
 let bagW=0,bagI=0;wb.bag.forEach(b=>{const w=num(LS.bag[b.z]);if(w>b.max)R.err.push(`Baggage zone ${b.z}: ${w} kg, maximum ${b.max} kg`);bagW+=w;bagI+=look(b.t,w)});
 if(num(LS.bag["6"])+num(LS.bag["7"])>1724)R.err.push("Aft baggage: compt 1 + compt 2 above 1724 kg");
 if(num(LS.bag["6"])>175&&num(LS.bag["6"])<225)R.warn.push("Zone 6 uses the manual value 6.3 at 200 kg (the rest of the table suggests about 6.8): check it in your trim sheet.");
 const wd=num(LS.ward);if(wd>wb.wardrobe.max)R.err.push(`Wardrobe: ${wd} kg, maximum ${wb.wardrobe.max} kg`);
 R.paxN=paxN+chdN;R.paxW=paxN*wb.paxKg+chdN*CHD_KG+R.infN*INF_KG;R.bagPcs=Math.round(num(LS.bagPcs));
 const ob=parseOpsBag(LS.opsBag),tb=parseOpsBag(LS.trBag),holds=num(LS.bag["5"])+num(LS.bag["6"])+num(LS.bag["7"]);R.trBagW=tb?tb.w:0;R.locBagW=ob?ob.w:0;
 if((ob||tb)&&Math.round(R.locBagW+R.trBagW)!==Math.round(holds))R.warn.push(`Baggage in holds 5/6/7 (${Math.round(holds)} kg) is not the OPS baggage (${Math.round(R.locBagW+R.trBagW)} kg${tb?" incl. "+tb.w+" kg transit":""})`);
 if(tb&&num(LS.bag["7"])<tb.w)R.warn.push(`Transit baggage ${tb.w} kg: only ${Math.round(num(LS.bag["7"]))} kg in hold 7 (max 454 kg) — the rest is in hold 6/5`);
 const op=parseOpsPax(LS.opsPax),tp=parseOpsPax(LS.trPax);R.op=op;R.tp=tp;
 if(op||tp){const A=(op?op.a:0)+(tp?tp.a:0),C=(op?op.c:0)+(tp?tp.c:0),I=(op?op.i:0)+(tp?tp.i:0);if(A!==paxN||C!==chdN||I!==R.infN)R.warn.push(`Seated passengers (${paxN}/${chdN}/${R.infN}) do not match OPS${tp?" + transit":""} (${A}/${C}/${I})`)}
 R.trPcs=Math.round(num(LS.trPcs));
R.bagW=bagW;R.wardW=wd;
 R.epld=R.paxW+bagW+wd;R.loadI=paxI+bagI+look(wb.wardrobe.t,wd);
 R.ezfw=R.dow+R.epld;R.zfi=R.doi+R.loadI;
 R.tof=num(LS.tof);R.trip=num(LS.trip);R.taxi=num(LS.taxi);
 R.etow=R.ezfw+R.tof;R.elaw=R.etow-R.trip;R.ramp=R.etow+R.taxi;
 if(R.trip>R.tof)R.err.push("Trip fuel is more than take-off fuel");
 const L=wb.limits;R.mtow=Math.min(L.MTOW,num(LS.rtow)||L.MTOW);R.mlw=Math.min(L.MLW,num(LS.rlw)||L.MLW);R.mzfw=L.MZFW;
 const a=[["Z",R.mzfw-R.dow],["T",R.mtow-R.dow-R.tof],["L",R.mlw-R.dow-(R.tof-R.trip)]];a.sort((x,y)=>x[1]-y[1]);
 R.allowed=a[0][1];R.limBy=a[0][0];R.under=R.allowed-R.epld;
 R.zmac=macOf(R.ezfw,R.zfi);
 R.hasFI=true;R.toi=R.zfi;R.lai=R.zfi;R.tmac=macOf(R.etow,R.toi);R.lmac=macOf(R.elaw,R.lai);
 const chk=(n,W,m)=>{if(!isFinite(m))return;const f=fwdLim(W);if(m<f-1e-9)R.err.push(`${n} CG ${m.toFixed(1)} % MAC is forward of the limit (${f.toFixed(1)} %)`);if(m>wb.cg.aft)R.err.push(`${n} CG ${m.toFixed(1)} % MAC is aft of the limit (${wb.cg.aft} %)`)};
 if(R.ezfw>R.mzfw)R.err.push(`EZFW ${Math.round(R.ezfw)} kg above MZFW ${R.mzfw} kg`);
 if(R.etow>R.mtow)R.err.push(`ETOW ${Math.round(R.etow)} kg above the limit ${R.mtow} kg`);
 if(R.elaw>R.mlw)R.err.push(`ELAW ${Math.round(R.elaw)} kg above the limit ${R.mlw} kg`);
 if(R.ramp>L.MRW)R.err.push(`Ramp weight ${Math.round(R.ramp)} kg above MRW ${L.MRW} kg`);
 if(R.paxN)chk("ZFW",R.ezfw,R.zmac);if(R.hasFI){chk("TOW",R.etow,R.tmac);chk("LAW",R.elaw,R.lmac)}
 if([R.loadI,R.zfi].some(x=>!isFinite(x)))R.err.push("A load is outside the index tables");
 R.ac=ac;return R}
const f0=n=>isFinite(n)?Math.round(n).toLocaleString("en-US").replace(/,/g," "):"—";
const f1=n=>isFinite(n)?n.toFixed(1):"—",f2=n=>isFinite(n)?n.toFixed(2):"—";
function lsChart(R){
 const W0=14000,W1=30000,M0=10,M1=40,w=320,h=300,x=m=>30+(m-M0)/(M1-M0)*(w-40),y=W=>h-25-(W-W0)/(W1-W0)*(h-40);
 const wb=WB();const fw=wb.cg.fwd.slice(1);const top=wb.limits.MTOW;
 const env=[[fw[0][1],W0],...fw.map(p=>[p[1],p[0]]),[wb.cg.aft,top],[wb.cg.aft,W0]];
 const g=[];for(let m=10;m<=40;m+=5)g.push(`<line x1="${x(m)}" y1="${y(W0)}" x2="${x(m)}" y2="${y(W1)}" class="gl"/><text x="${x(m)}" y="${h-8}" class="tx" text-anchor="middle">${m}</text>`);
 for(let W=16000;W<=30000;W+=2000)g.push(`<line x1="${x(M0)}" y1="${y(W)}" x2="${x(M1)}" y2="${y(W)}" class="gl"/><text x="26" y="${y(W)+3}" class="tx" text-anchor="end">${W/1000}</text>`);
 const lim=[["MZFW",wb.limits.MZFW],["MLW",wb.limits.MLW]].map(([n,W])=>`<line x1="${x(fwdLim(W))}" y1="${y(W)}" x2="${x(wb.cg.aft)}" y2="${y(W)}" class="lim"/><text x="${x(wb.cg.aft)-3}" y="${y(W)-3}" class="tx" text-anchor="end">${n}</text>`).join("");
 const pts=[["ZFW",R.ezfw,R.zmac,"#4cc2ff"],["TOW",R.etow,R.tmac,"#3ddc84"],["LAW",R.elaw,R.lmac,"#ffb340"]].filter(p=>isFinite(p[2])&&isFinite(p[1])&&p[1]>0);
 return `<svg viewBox="0 0 ${w} ${h}" class="cgChart" role="img" aria-label="Centre of gravity envelope">${g.join("")}<polygon points="${env.map(p=>x(p[0])+","+y(p[1])).join(" ")}" class="env"/>${lim}
 <text x="${x(25)}" y="${y(W1)+12}" class="tx" text-anchor="middle">% MAC</text><text x="6" y="${y(W1)+4}" class="tx">t</text>
 ${pts.map(p=>`<circle cx="${x(p[2])}" cy="${y(p[1])}" r="5" fill="${p[3]}"/><text x="${x(p[2])+8}" y="${y(p[1])+4}" class="tx" style="fill:${p[3]};font-weight:700">${p[0]}</text>`).join("")}</svg>`}
let LS_TARGET=null;
function lsRender(html){if(LS_TARGET&&LS_TARGET.isConnected){LS_TARGET.innerHTML=`<div class="lsEmbed">${html}</div>`;wireUnlock()}else{LS_TARGET=null;render(html)}}
function lsPage(){
 if(!PACK.data){lsRender(crumbs([["Loadsheet"]])+`<h2>Loadsheet trainer</h2>`+locked("The loadsheet trainer"));return}
 if(!WB()){lsRender(crumbs([["Loadsheet"]])+`<h2>Loadsheet trainer</h2><div class="lockBox"><div class="bigIcon">⬆️</div><h3>New: loadsheet trainer</h3><p>Enter the crew password once more to update the manuals on this device.</p>${unlockForm()}</div>`);return}
 const wb=WB();
 if(ACX[acReg()])acLoad();else if(LS.bw||LS.ai||LS.kitW||LS.kitI)acSave();
 const inp=(id,v,ph,extra="")=>`<input class="lsIn" data-k="${id}" value="${esc(v)}" placeholder="${esc(ph||"")}" ${extra}>`;
 lsRender(crumbs([["Loadsheet"]])+`<div class="ata">LOADSHEET · TRAINING ONLY · ${esc(wb.src)}</div><h2>Loadsheet trainer</h2>
 <div class="qtabs"><a href="#ls" class="on">Loadsheet</a><a href="#ls-tables">Index tables</a></div>
 <div class="ofp" id="ofpHead">
  <div class="ofpTop"><b>DOMESTIC AIRLINES</b><span>LOADSHEET / OFP PAGE 1</span><i>TRAINING ONLY</i></div>
  <div class="ofpGrid">
   <label>FLT ${inp("flt",LS.flt,"DAH1234")}</label><label>DATE ${inp("date",LS.date,"07DEC")}</label>
   <label>FROM ${inp("from",LS.from,"DAAG")}</label><label>TO ${inp("to",LS.to,"DAOO")}</label>
   <label>A/C <select class="lsIn" data-k="reg">${wb.fleet.map((f,i)=>`<option value="${i}" ${+LS.reg===i?"selected":""}>${esc(f.reg)}</option>`).join("")}</select></label>
   <label>VERSION <span class="ro">DH8D · 74 Y</span></label>
   <label>CREW <span class="ro">2/2</span></label>
   <label class="chkL"><input type="checkbox" class="lsIn" data-k="obs" ${LS.obs?"checked":""}> OBSERVER (${wb.observer.kg} kg)</label>
  </div></div>
 <h3 class="qh">Quick entry <small>fuel and OPS message</small></h3>
 <div class="qe qe3">
  <label class="zone"><span>TOF</span>${inp("tof",LS.tof,"3000",'inputmode="numeric" type="number" min="0"')}</label>
  <label class="zone"><span>TRIP</span>${inp("trip",LS.trip,"1200",'inputmode="numeric" type="number" min="0"')}</label>
  <label class="zone"><span>TAXI</span>${inp("taxi",LS.taxi,"90",'inputmode="numeric" type="number" min="0"')}</label>
 </div>
 <div class="qe qe2">
  <label class="zone"><span>PAX A/C/I</span>${inp("opsPax",LS.opsPax||"","45/10/02")}</label>
  <label class="zone"><span>BAG kg/pcs <small>→ 6</small></span>${inp("opsBag",LS.opsBag||"","600/40")}</label>
  <label class="zone"><span>TRANSIT A/C/I</span>${inp("trPax",LS.trPax||"","08/02/00")}</label>
  <label class="zone"><span>TR BAG kg/pcs <small>→ 7</small></span>${inp("trBag",LS.trBag||"","200/15")}</label>
  <label class="zone"><span>WCHR <small>in adults</small></span>${inp("wchr",LS.wchr||"","0",'inputmode="numeric" type="number" min="0"')}</label>
  <div class="zone qeNote">adult ${wb.paxKg} · child ${CHD_KG} · infant ${INF_KG} kg</div>
 </div>
 <div class="btnRow"><button class="btn" id="lsDist">⇣ Distribute in cabin and holds</button></div>
 <p class="src" style="margin-top:4px">Seats all passengers (boarding + transit) on the seat map, spread over zones 0a–0g in proportion to the seats (window seats first; infants on adults' laps). Transit baggage goes in hold 7 (max 454 kg), boarding baggage in hold 6, then 5. Holds 6 + 7 together max 1724 kg. Adjust the zones below as you want.</p>
 <label class="chkL modeL"><input type="checkbox" class="lsIn" data-k="corr" ${LS.corr!==false?"checked":""}> <b>Aircraft data and index correction</b>: basic weight, aircraft index and flight kit, saved for each aircraft (untick for the standard loadsheet)</label>
 ${LS.corr!==false?`<div class="qe qe2">
  <label class="zone"><span>Basic weight kg</span>${inp("bw",LS.bw||"",String(Math.round((wb.fleet[LS.reg]||wb.fleet[0]).dow)),'inputmode="decimal"')}<small>blank = ${f0((wb.fleet[LS.reg]||wb.fleet[0]).dow)}</small></label>
  <label class="zone"><span>Aircraft index</span>${inp("ai",LS.ai||"",String((wb.fleet[LS.reg]||wb.fleet[0]).doi),'inputmode="decimal"')}<small>blank = ${esc((wb.fleet[LS.reg]||wb.fleet[0]).doi)}</small></label>
  <label class="zone"><span>Kit weight kg</span>${inp("kitW",LS.kitW||"","0",'inputmode="decimal"')}<small>± kg</small></label>
  <label class="zone"><span>Kit index</span>${inp("kitI",LS.kitI||"","0.00",'inputmode="decimal"')}<small>± index</small></label>
 </div><p class="src" id="acSaved">${ACX[acReg()]?`💾 Saved for ${esc(acReg())} on this device (${esc(ACX[acReg()].t)} UTC) — used again next time this aircraft is chosen.`:`💾 Values you type are saved for ${esc(acReg())} on this device and used again next time.`}</p>`:""}
 <h3 class="qh">Cabin seating <small>74 Y · zones 0a–0g · tap a seat to change it</small></h3>
 <div class="seatCard">${SEATLEG}<div id="seatMapBox">${seatMap(false,true)}</div>
  <div class="btnRow"><button class="btn ghost sm" id="seatClear">Clear seats</button><button class="btn ghost sm" id="seatPrint">🖨 Print seating plan</button></div>
  <p class="src"><b>Door seats ${DOOR_TXT}</b> (forward and aft door area): no child, no adult with infant, no wheelchair passenger. Tap: free → adult → adult + infant → child → wheelchair → free. Adult ${wb.paxKg} kg, child ${CHD_KG} kg, infant ${INF_KG} kg. Each seat row uses the index per passenger of the MANEX B zone it belongs to.</p></div>
 <h3 class="qh">Baggage and cargo <small>kg</small></h3>
 <div class="zones">${wb.bag.map(b=>`<label class="zone wide"><span>Zone ${esc(b.z)} · ${esc(b.name)}</span>${inp("bag."+b.z,LS.bag[b.z]||"","0",`inputmode="numeric" type="number" min="0" max="${b.max}"`)}<small>max ${b.max}</small></label>`).join("")}
  <label class="zone wide"><span>Baggage pieces</span>${inp("bagPcs",LS.bagPcs||"","0",'inputmode="numeric" type="number" min="0"')}<small>boarding baggage</small></label>
  <label class="zone wide"><span>Transit pieces</span>${inp("trPcs",LS.trPcs||"","0",'inputmode="numeric" type="number" min="0"')}<small>transit baggage</small></label>
  <label class="zone wide"><span>Wardrobe</span>${inp("ward",LS.ward||"","0",'inputmode="numeric" type="number" min="0" max="72"')}<small>max ${wb.wardrobe.max}</small></label></div>
 <div class="tip">${esc(wb.bagRule)}.</div>
 <h3 class="qh">Performance limits <small>optional</small></h3>
 <div class="zones">
  <label class="zone wide"><span>RTOW (performance) <small>optional</small></span>${inp("rtow",LS.rtow,String(wb.limits.MTOW),'inputmode="numeric" type="number"')}</label>
  <label class="zone wide"><span>RLW (performance) <small>optional</small></span>${inp("rlw",LS.rlw,String(wb.limits.MLW),'inputmode="numeric" type="number"')}</label>
 </div>
 <div class="tip">Fuel index is taken as <b>0</b> (no fuel index in the company loadsheet): TOW and LAW index = ZFW index.</div>
 <label class="chkL modeL"><input type="checkbox" class="lsIn" data-k="check" ${LS.check?"checked":""}> <b>Check mode</b>: hide the answers, I type my own figures and press CHECK</label>
 <div id="lsOut"></div>
 <div class="btnRow"><button class="btn" id="lsPrint">🖨 Print loadsheet (A4)</button><button class="btn ghost" id="lsReset">Reset</button><a class="btn ghost" href="#ls-tables">Index tables</a></div>
 <p class="src">Training aid built from ${esc(wb.src)}. Uses the certified CG limits; the operational envelope on the company trim sheet is tighter. Never use for dispatch.</p>`);
 const regAtRender=acReg();
 document.querySelectorAll(".lsIn").forEach(e=>{const h=()=>{const k=e.dataset.k,v=e.type==="checkbox"?e.checked:e.value;if(!e.isConnected||((k==="bw"||k==="ai"||k==="kitW"||k==="kitI")&&acReg()!==regAtRender))return;if(k.includes(".")){const[a,b]=k.split(".");(LS[a]=LS[a]||{})[b]=v}else LS[k]=v;if(k==="bw"||k==="ai"||k==="kitW"||k==="kitI"){acSave();const a=document.getElementById("acSaved");if(a)a.textContent=`💾 Saved for ${acReg()} on this device (${ACX[acReg()].t} UTC) — used again next time this aircraft is chosen.`}
 if(k==="reg")acLoad();saveLS();if(k==="corr"||k==="reg")lsPage();else lsOut()};e.oninput=h;e.onchange=h});
 $("#lsReset").onclick=()=>{const reg=LS.reg,corr=LS.corr;LS=LS0();LS.reg=reg;LS.corr=corr;acLoad();saveLS();lsPage()};$("#lsDist").onclick=()=>lsDistribute();$("#seatClear").onclick=()=>{LS.seats={};LS.seatShort=0;saveLS();lsPage()};$("#seatPrint").onclick=lsPrintSeats;
 $("#seatMapBox").onclick=e=>{const g=e.target.closest(".st");if(!g)return;const id=g.dataset.s;LS.seats=LS.seats||{};const v=CYCLE[LS.seats[id]||""];if(v)LS.seats[id]=v;else delete LS.seats[id];LS.seatShort=0;saveLS();$("#seatMapBox").innerHTML=seatMap(false,true);lsOut()};$("#lsPrint").onclick=lsPrintNow;
 lsOut();
}
/* printed loadsheet (one A4 page, computer-loadsheet style) */
function idxAt(W,mac){const f=WB().formula;const arm=f.lemac+mac/100*f.mac;return W*(arm-f.ref)/f.C+f.K}
function lsDocGraph(R,blank){
 const W0=14000,W1=30000,M0=10,M1=40,w=300,h=270,x=m=>34+(m-M0)/(M1-M0)*(w-44),y=W=>h-26-(W-W0)/(W1-W0)*(h-40);
 const wb=WB(),fw=wb.cg.fwd.slice(1),top=wb.limits.MTOW;
 const env=[[fw[0][1],W0],...fw.map(p=>[p[1],p[0]]),[wb.cg.aft,top],[wb.cg.aft,W0]];
 const g=[];for(let m=10;m<=40;m+=5)g.push(`<line x1="${x(m)}" y1="${y(W0)}" x2="${x(m)}" y2="${y(W1)}" stroke="#000" stroke-width=".3"/><text x="${x(m)}" y="${h-12}" text-anchor="middle">${m}</text>`);
 for(let W=14000;W<=30000;W+=2000)g.push(`<line x1="${x(M0)}" y1="${y(W)}" x2="${x(M1)}" y2="${y(W)}" stroke="#000" stroke-width=".3"/><text x="${x(M0)-4}" y="${y(W)+3}" text-anchor="end">${W/1000}</text>`);
 const lims=[["MZFW",wb.limits.MZFW],["MLW",wb.limits.MLW],["MTOW",wb.limits.MTOW]].map(([n,W])=>`<line x1="${x(fwdLim(W))}" y1="${y(W)}" x2="${x(wb.cg.aft)}" y2="${y(W)}" stroke="#000" stroke-dasharray="3 2"/><text x="${x(wb.cg.aft)+3}" y="${y(W)+3}">${n}</text>`).join("");
 const P=blank?[]:[["ZFW",R.ezfw,R.zmac,"c"],["TOW",R.etow,R.tmac,"s"],["LAW",R.elaw,R.lmac,"t"]].filter(p=>isFinite(p[2])&&p[1]>0);
 const mk=(p)=>{const cx=x(p[2]),cy=y(p[1]);return (p[3]==="c"?`<circle cx="${cx}" cy="${cy}" r="3.5" fill="none" stroke="#000" stroke-width="1.4"/>`:p[3]==="s"?`<rect x="${cx-3.5}" y="${cy-3.5}" width="7" height="7" fill="#000"/>`:`<path d="M${cx-4} ${cy-4}L${cx+4} ${cy+4}M${cx+4} ${cy-4}L${cx-4} ${cy+4}" stroke="#000" stroke-width="1.6"/>`)+`<text x="${cx+6}" y="${cy-4}">${p[0]}</text>`};
 return `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" font-family="Courier New,Courier,monospace" font-size="9" fill="#000">${g.join("")}<polygon points="${env.map(p=>x(p[0])+","+y(p[1])).join(" ")}" fill="none" stroke="#000" stroke-width="1.6"/>${lims}${P.map(mk).join("")}
 <text x="${(x(M0)+x(M1))/2}" y="${h-1}" text-anchor="middle">CG % MAC</text><text x="2" y="${y(W1)-4}">WEIGHT T</text></svg>`}
function wrapLdm(t,n=44){const out=[];let cur="";t.split(".").forEach((p,i)=>{const piece=(i?".":"")+p;if((cur+piece).length>n&&cur){out.push(cur);cur=p}else cur+=piece});if(cur)out.push(cur);return out}
function lsDoc(R){
 const wb=WB(),blank=LS.check&&!lsShown,B="_____";
 const L=(s,n)=>{s=String(s);return s.length>=n?s.slice(0,n):s+" ".repeat(n-s.length)},Rt=(s,n)=>{s=String(s);return s.length>=n?s:" ".repeat(n-s.length)+s};
 const n0=v=>isFinite(v)?String(Math.round(v)):"-",n2=v=>isFinite(v)?v.toFixed(2):"-",n1=v=>isFinite(v)?v.toFixed(1):"-";
 const hv=v=>blank?B:v,tr=v=>{const t=Math.abs(v).toFixed(1);return v<0?t+"-":t};
 const up=s=>String(s||"").toUpperCase();
 const d=new Date(),mon=["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];
 const date=up(LS.date)||(String(d.getDate()).padStart(2,"0")+mon[d.getMonth()]+d.getFullYear());
 const time=String(d.getUTCHours()).padStart(2,"0")+String(d.getUTCMinutes()).padStart(2,"0")+"Z";
 const reg=R.ac.reg.replace("-",""),flt=(up(LS.flt)||"DAH0000")+"/"+date.slice(0,5);
 const bags=wb.bag.map(b=>b.z+"/"+n0(num(LS.bag[b.z]))).join(" ")+(R.wardW?" W/"+n0(R.wardW):"");
 const seat=R.zc.map(z=>z[0]+z[1]);
 const crew="2/2/"+(LS.obs?1:0);
 const lim=k=>R.limBy===k?"L":" ";
 const star="*".repeat(78);
 const right=[ "          LAST MINUTE CHANGES"," DEST  SPEC    CL/CPT  + - WEIGHT"," ____  ______  ______  ________"," ____  ______  ______  ________"," ____  ______  ______  ________","",""];
 const left=[`DOI    ${Rt(n2(R.doi),6)}   LIZFW  ${Rt(hv(n2(R.zfi)),6)}`,`LITOW  ${Rt(hv(n2(R.toi)),6)}   LILAW  ${Rt(hv(n2(R.lai)),6)}`,`MACZFW ${Rt(hv(n1(R.zmac)),6)}   MACTOW ${Rt(hv(n1(R.tmac)),6)}`,`MACLAW ${Rt(hv(n1(R.lmac)),6)}   FUEL INDEX 0`,seat.slice(0,4).join("."),seat.slice(4).join("."),"CABIN AREA TRIM"];
 const ixl=(n,W)=>`${L(n,4)}FWD ${Rt(blank?B:n2(idxAt(W,fwdLim(W))),7)}   AFT ${Rt(blank?B:n2(idxAt(W,wb.cg.aft)),7)}`;
 const lines=[
 "D O M E S T I C   A I R L I N E S   LOADSHEET",
 "LOADSHEET                 CHECKED BY ________   APPROVED ________   EDNO 1",
 "ALL WEIGHTS IN KILOS      TRAINING ONLY - NOT FOR DISPATCH","",
 "FROM/TO   FLIGHT          A/C-REG  VERSION  CREW    DATE         TIME",
 `${L((up(LS.from)||"XXXX")+" "+(up(LS.to)||"XXXX"),10)}${L(flt,16)}${L(reg,9)}${L("74Y",9)}${L(crew,8)}${L(date,13)}${time}`,"",
 `${L("",26)}WEIGHT      DISTRIBUTION`,
 `${L("LOAD IN COMPARTMENTS",24)}${Rt(n0(R.bagW+R.wardW),8)}      ${bags}`,
 ...(R.tp?[
 `${L("PASSENGER/CABIN BAG",24)}${Rt(n0(R.paxW),8)}      ${R.op?R.op.a+"/"+R.op.c+"/"+R.op.i:"0/0/0"}${" ".repeat(Math.max(1,10-(R.op?(R.op.a+"/"+R.op.c+"/"+R.op.i).length:5)))}TTL ${R.op?R.op.a+R.op.c+R.op.i:0}`,
 `${L("TRANSIT",38)}${R.tp.a}/${R.tp.c}/${R.tp.i}${" ".repeat(Math.max(1,10-(R.tp.a+"/"+R.tp.c+"/"+R.tp.i).length))}TTL ${R.tp.a+R.tp.c+R.tp.i}   7/${n0(R.trBagW)}${R.trPcs?" "+R.trPcs+" PCS":""}`]:[
 `${L("PASSENGER/CABIN BAG",24)}${Rt(n0(R.paxW),8)}      ${R.adtN}/${R.chdN}/${R.infN}          TTL ${R.adtN+R.chdN+R.infN}`]),
 `${L("",38)}PAX Y  ${R.paxN}${R.bagPcs||R.trPcs?"     BAG "+(R.bagPcs+R.trPcs)+" PCS":""}`,
 star,
 `${L("TOTAL TRAFFIC LOAD",24)}${Rt(hv(n0(R.epld)),8)}`,
 `${L("DRY OPERATING WEIGHT",24)}${Rt(n0(R.dow),8)}`,
 `${L("ZERO FUEL WEIGHT ACTUAL",24)}${Rt(hv(n0(R.ezfw)),8)}   MAX ${Rt(n0(R.mzfw),6)}  ${lim("Z")}     ADJ`,
 `${L("TAKE OFF FUEL",24)}${Rt(n0(R.tof),8)}`,
 `${L("TAKE OFF WEIGHT  ACTUAL",24)}${Rt(hv(n0(R.etow)),8)}   MAX ${Rt(n0(R.mtow),6)}  ${lim("T")}     ADJ`,
 `${L("TRIP FUEL",24)}${Rt(n0(R.trip),8)}`,
 `${L("LANDING WEIGHT   ACTUAL",24)}${Rt(hv(n0(R.elaw)),8)}   MAX ${Rt(n0(R.mlw),6)}  ${lim("L")}     ADJ`,"",
 `${L("BALANCE AND SEATING CONDITIONS",36)}*${"*".repeat(41)}`,
 ...left.map((l,i)=>`${L(l,36)}*${right[i]||""}`),
 `${L("UNDERLOAD BEFORE LMC   "+(blank?B:n0(R.under)),36)}*          LMC TOTAL  ________`,
 star,
 "CAPTAINS INFORMATION AND LOADMESSAGE BEFORE LMC","",
 "INDEX LIMIT "+ixl("TOW",R.etow),"            "+ixl("LAW",R.elaw),"            "+ixl("ZFW",R.ezfw),"",
 `TAXI FUEL ${Rt(n0(R.taxi),5)}   TAXI WEIGHT ACTUAL ${Rt(hv(n0(R.ramp)),6)}   MAX ${n0(wb.limits.MRW)}`,"",
 "PAXWEIGHTS USED    Y  M "+wb.paxKg+" F "+wb.paxKg+" C "+CHD_KG+" I "+INF_KG,
 "ACTUAL BAGWEIGHTS USED",
 "AIRCRAFT TYPE DHC8-400",
 R.corr?"INDEX CORRECTION   A/C "+n2(R.ai)+"  FKT "+tr(R.kitI)+"  CORR "+n2(R.ai+R.kitI):"STANDARD LOADSHEET - NO INDEX CORRECTION","",
 "LOADSHEET PREPARED BY ______________",
 "CAPTAIN: ______________","",
 ...wrapLdm(`-${up(LS.to)||"XXXX"}.${R.tp?(R.op?R.op.a+"/"+R.op.c+"/"+R.op.i:"0/0/0"):R.adtN+"/"+R.chdN+"/"+R.infN}.T${n0(R.bagW+R.wardW)}.${wb.bag.map(b=>b.z+"/"+n0(num(LS.bag[b.z]))).join(".")}.PAX/${R.paxN}.PAD/0${R.bagPcs?".B"+R.bagPcs:""}`),
 ...(R.tp?[`-TRANSIT.${R.tp.a}/${R.tp.c}/${R.tp.i}.7/${n0(R.trBagW)}${R.trPcs?".B"+R.trPcs:""}`]:[]),
 "SI"+(R.wN?"  WCHR/"+R.wN:""),
 "SERVICE WEIGHT ADJ WGT/IND",
 "ADD",
 ...(R.corr&&(R.kitW||R.kitI)?[`${L("FKT",22)}${Rt(n0(R.kitW),6)}    ${tr(R.kitI)}`]:[]),
 ...(LS.obs?[`${L("OBS",22)}${Rt(n0(R.obsW),6)}    ${tr(R.obsI)}`]:[]),
 ...(!(R.corr&&(R.kitW||R.kitI))&&!LS.obs?["NIL"]:[]),
 "DEDUCTIONS","NIL"];
 return `<div class="lsDoc" id="lsDoc"><pre>${esc(lines.join("\n"))}</pre><div class="lsDocG">${lsDocGraph(R,blank)}</div></div>`}

function lsPrintNow(){let pa=document.getElementById("printArea");if(!pa){pa=document.createElement("div");pa.id="printArea";document.body.appendChild(pa)}
 pa.innerHTML=lsDoc(lsCalc()).replace('id="lsDoc"','');document.body.classList.add("printLS");
 const done=()=>{document.body.classList.remove("printLS");pa.innerHTML="";window.removeEventListener("afterprint",done)};window.addEventListener("afterprint",done);setTimeout(()=>window.print(),60)}
let lsShown=false;
function lsOut(){
 const R=lsCalc(),hide=LS.check&&!lsShown,M=LS.mine||(LS.mine={});
 const rows=[[R.corr?"CORRECTED DOW":"BASIC WEIGHT (DOW)","dow",R.dow,R.doi,macOf(R.dow,R.doi),null],["EPLD","epld",R.epld,R.loadI,null,null],["EZFW","ezfw",R.ezfw,R.zfi,R.zmac,R.mzfw],["TOF","tof",R.tof,0,null,null],["ETOW","etow",R.etow,R.toi,R.tmac,R.mtow],["TRIP FUEL","trip",R.trip,null,null,null],["ELAW","elaw",R.elaw,R.lai,R.lmac,R.mlw]];
 const ask=new Set(["epld","ezfw","etow","elaw"]);
 const ok2=(k,v)=>{if(!LS.check||!lsShown||M[k]===undefined||M[k]==="")return"";return Math.abs(num(M[k])-v)<=0.3?' <span class="okm">✓</span>':` <span class="bad">✗ ${esc(M[k])}</span>`};
 const cell=(k,v,fmt,tol)=>{if(!hide||!ask.has(k))return fmt(v);return `<input class="mine" data-m="${k}" value="${esc(M[k]||"")}" placeholder="?" inputmode="decimal">`};
 const ok=(k,v,tol)=>{if(!LS.check||!lsShown||!ask.has(k)||M[k]===undefined||M[k]==="")return"";return Math.abs(num(M[k])-v)<=tol?'<span class="okm">✓</span>':`<span class="bad">✗ ${esc(M[k])}</span>`};
 $("#lsOut").innerHTML=`<div class="ofp sheet">
 <div class="ofpTop"><b>${esc(LS.flt||"FLT ----")}</b><span>${esc((LS.from||"----")+" – "+(LS.to||"----"))}</span><span>${esc(R.ac.reg)} · ${esc(LS.date||"")}</span></div>
 ${R.corr?`<div class="ofpTW"><table class="ofpT corrT"><tr><th></th><th>WEIGHT kg</th><th>A/C<br>INDEX</th><th>FLIGHT<br>KIT</th><th>CORR.<br>INDEX</th></tr>
 <tr><td>DOW</td><td>${f0(R.bw)}</td><td>${f2(R.ai)}</td><td>${(R.kitI>0?"+":"")+f2(R.kitI)}${R.kitW?`<br><small>${(R.kitW>0?"+":"")+f0(R.kitW)} kg</small>`:""}</td><td><b>${f2(R.ai+R.kitI)}</b></td></tr>
 ${LS.obs?`<tr><td>OBS</td><td>+${f0(R.obsW)}</td><td></td><td>${f2(R.obsI)}</td><td><b>${f2(R.doi)}</b></td></tr>`:""}</table></div>`:'<div class="ofpLine" style="margin:0 0 6px;border:0">STANDARD LOADSHEET · NO INDEX CORRECTION</div>'}
 <div class="ofpTW"><table class="ofpT"><tr><th></th><th>WEIGHT kg</th><th>INDEX</th><th>% MAC</th><th class="mx">MAX</th><th>MARGIN</th></tr>
 ${rows.map(([n,k,w,i,m,mx])=>`<tr class="${["ezfw","etow","elaw"].includes(k)?"tot":""}"><td>${n}</td><td>${cell(k,w,f0)}${ok(k,w,1)}</td><td>${hide&&ask.has(k)?"":i==null?"":f2(i)}</td><td>${hide&&ask.has(k)?"":m==null?"":f1(m)}</td><td class="mx">${mx?f0(mx):""}</td><td>${mx&&!(hide&&ask.has(k))?`<b class="${mx-w<0?"bad":"okm"}">${f0(mx-w)}</b>`:""}</td></tr>`).join("")}
 </table></div>
 <div class="macBox">${[["MAC ZFW","zmac",R.zmac],["MAC TOW","tmac",R.tmac],["MAC LAW","lmac",R.lmac]].map(([n,k,v])=>`<div><small>${n}</small>${hide?`<input class="mine" data-m="${k}" value="${esc(M[k]||"")}" placeholder="? %" inputmode="decimal">`:`<b>${f1(v)} %</b>${ok2(k,v)}`}</div>`).join("")}</div>
 <div class="ofpLine">PAX ${R.adtN}/${R.chdN}/${R.infN} = ${f0(R.paxW)} kg${R.tp?` (transit ${R.tp.a}/${R.tp.c}/${R.tp.i})`:""}${R.bagPcs||R.trPcs?" · "+(R.bagPcs+R.trPcs)+" PCS":""} · BAG 5/6/7 ${f0(num(LS.bag["5"]))}/${f0(num(LS.bag["6"]))}/${f0(num(LS.bag["7"]))} · WARD ${f0(R.wardW)}${LS.obs?" · OBS 1":""}</div>
 ${hide?"":`<div class="ofpLine">ALLOWED TRAFFIC LOAD ${f0(R.allowed)} · LIMITED BY <b>${R.limBy==="Z"?"ZFW":R.limBy==="T"?"TOW":"LAW"}</b> · UNDERLOAD ${R.under<0?'<b class="bad">':"<b>"}${f0(R.under)}</b> · RAMP ${f0(R.ramp)}</div>`}
 </div>
 ${LS.check?`<div class="btnRow"><button class="btn" id="lsCheck">${lsShown?"Hide answers":"CHECK"}</button></div>`:""}
 <details class="docPrev" ${LS.docOpen?"open":""}><summary>📄 Printed loadsheet (A4 preview)</summary><div class="docScroll">${lsDoc(R)}</div></details>
 ${hide?'<div class="tip">Check mode: type your EPLD, EZFW, ETOW, ELAW and MAC figures in the sheet, then press <b>CHECK</b> to see the answers and the CG graph.</div>':`<div class="lsRes">${R.err.length?R.err.map(e=>`<div class="lsErr">✗ ${esc(e)}</div>`).join(""):(R.paxN+R.bagW+R.tof>0?'<div class="lsOk">✓ Within the structural weight and certified CG limits</div>':"")}${R.warn.map(w=>`<div class="lsWarn">⚠ ${esc(w)}</div>`).join("")}</div>${lsChart(R)}`}`;
 document.querySelectorAll(".mine").forEach(e=>e.oninput=()=>{M[e.dataset.m]=e.value;saveLS()});
 const c=$("#lsCheck");if(c)c.onclick=()=>{lsShown=!lsShown;lsOut()};
 const dp=document.querySelector(".docPrev");if(dp)dp.ontoggle=()=>{LS.docOpen=dp.open;saveLS()};
}
function lsTables(){
 if(!PACK.data||!WB())return lsPage();const wb=WB();
 const t=(head,rows)=>`<div class="tblWrap"><table class="idxT"><tr>${head.map(h=>`<th>${esc(h)}</th>`).join("")}</tr>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join("")}</tr>`).join("")}</table></div>`;
 const paxRows=[];for(let n=1;n<=12;n++)paxRows.push([n,n*wb.paxKg,...wb.pax.map(z=>z.idx[n-1]!==undefined?z.idx[n-1].toFixed(1):"")]);
 const bagRows=[];const mx=Math.max(...wb.bag.map(b=>b.t.length));for(let i=0;i<mx;i++)bagRows.push(wb.bag.flatMap(b=>b.t[i]?[b.t[i][0],(b.z==="6"&&b.t[i][0]===200?'<b class="bad" title="Check: rest of table suggests about 6.8">6.3 ⚠</b>':b.t[i][1].toFixed(1))]:["",""]));
 render(crumbs([["Loadsheet","ls"],["Index tables"]])+`<div class="ata">${esc(wb.src)}</div><h2>Weight and index tables</h2>
 <div class="qtabs"><a href="#ls">Loadsheet</a><a href="#ls-tables" class="on">Index tables</a></div>
 <h3 class="qh">Index formula</h3><div class="card">${wb.notes.map(n=>`<p>${esc(n)}</p>`).join("")}<p>Reference station 400 in · K = 100 · C = 10 000 · MAC 94.512 in · LEMAC at 374.116 in.</p></div>
 <h3 class="qh">Structural limits</h3>${t(["","kg"],Object.entries(wb.limits).map(([k,v])=>[k,f0(v)]))}
 <h3 class="qh">CG limits (certified, gear down)</h3>${t(["Weight","Fwd % MAC","Aft % MAC"],[["up to 24 040","13.8","36.0"],["29 257","17.4","36.0"]])}<p class="src">Linear between the two weights. Aft limit 20 % MAC with one stall warning and/or stick pusher inoperative.</p>
 <h3 class="qh">Aircraft — basic and dry operating weight</h3>${t(["A/C","BEW kg","BEW index","% MAC","DOW kg","DOI","% MAC"],wb.fleet.map(f=>[f.reg,f0(f.bew),f2(f.bei),f2(f.bemac),f0(f.dow),f2(f.doi),f2(f.domac)]))}<p class="src">DOW contents: ${esc(wb.dowContents)}.</p>
 <h3 class="qh">Passengers (${wb.paxKg} kg each) — index change by cabin zone</h3>${t(["PAX","kg",...wb.pax.map(z=>"Zone "+z.z+" (0–"+z.max+")")],paxRows)}
 <p class="src">Children (${CHD_KG} kg) are not in the MANEX B table: their index is the zone's adult index per passenger × ${CHD_KG}/${wb.paxKg} (same seat arm). Infants ${INF_KG} kg, on an adult's lap.</p>
 <h3 class="qh">Seat rows — Domestic Airlines trim sheet zones</h3>${t(["Zone","Rows","Seats","MANEX zone","Index / adult","Index / child"],DZ.flatMap(([n,rows])=>rows.map((r,k)=>[k?"":n.toLowerCase(),r,r===1?2:4,MZ[r],(rowPerKg(r)*wb.paxKg).toFixed(3),(rowPerKg(r)*CHD_KG).toFixed(3)])))}
 <p class="src">The seat map uses these values: each row takes the index per passenger of the MANEX B zone it sits in (rows 1 · 2–3 · 4–6 · 7–9 · 10–12 · 13–15 · 16–18 · 19 = zones 1A · 1 · 2 · 3 · 4 · 5 · 6 · 7).</p>
 <h3 class="qh">Baggage zones — index change</h3>${t(wb.bag.flatMap(b=>["Zone "+b.z+" kg","Index"]),bagRows)}<p class="src">${esc(wb.bag.map(b=>"Zone "+b.z+": "+b.name+", max "+b.max+" kg").join(" · "))}. ${esc(wb.bagRule)}.</p>
 <h3 class="qh">Wardrobe and observer</h3>${t(["Wardrobe kg","Index"],wb.wardrobe.t.map(r=>[r[0],r[1].toFixed(1)]))}${t(["Observer kg","Index"],[[wb.observer.kg,wb.observer.idx.toFixed(1)]])}
 <h3 class="qh">Other compartment limits</h3>${t(["Item","Max kg"],wb.compLimits.map(r=>[esc(r[0]),r[1]]))}<p class="src">${esc(wb.lmc)}.</p>`)}
function printHTML(html){let pa=document.getElementById("printArea");if(!pa){pa=document.createElement("div");pa.id="printArea";document.body.appendChild(pa)}
 pa.innerHTML=html;document.body.classList.add("printLS");const done=()=>{document.body.classList.remove("printLS");pa.innerHTML="";window.removeEventListener("afterprint",done)};window.addEventListener("afterprint",done);setTimeout(()=>window.print(),60)}
const HELP={render:(h)=>render(h),crumbs:(c)=>crumbs(c),esc:(x)=>esc(x),locked:(n)=>locked(n),unlockForm:()=>unlockForm(),pack:()=>PACK.data,
 lsCalc:()=>{try{return WB()?lsCalc():null}catch(e){return null}},lsSet:(o)=>{Object.assign(LS,o);saveLS()},lsReg:(i)=>{LS.reg=String(i);acLoad();saveLS()},fleet:()=>{const w=WB();return w?w.fleet:[]},printHTML,
 ls:()=>LS,lsInto:(el)=>{LS_TARGET=el;lsPage()},lsRelease:()=>{LS_TARGET=null},lsAuto:()=>lsDistribute(true),wireUnlock:()=>wireUnlock()};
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
  if(window.Q4PREM&&Q4PREM.route(h))return true;
  if(window.Q4OFP&&Q4OFP.route(h))return true;
  if(window.Q4OPT&&Q4OPT.route(h))return true;
  if(h==="ls"){LS_TARGET=null;lsPage();return true}
  if(h==="ls-tables"){lsTables();return true}
  if(h==="qrh"){qrhHome();return true}
  if(h==="qrh-normal"){qrhNormal(null);return true}
  if(h==="qrh-ref"){qrhRef();return true}
  if((m=/^qrh-nc-(\d+)$/.exec(h))){qrhNormal(+m[1]);return true}
  if((m=/^qrh-nnc-(\d+)$/.exec(h))){qrhCk(+m[1]);return true}
  if((m=/^qrh-sec-(\d+)$/.exec(h))){qrhSec(m[1]);return true}
  if((m=/^qrh-img-(\d+)$/.exec(h))){qrhImg(m[1]);return true}
  if((m=/^sys-(\d+)-(\d+)$/.exec(h))){sysImg(m[1],+m[2]);return true}
  const NM={afm:"The AFM",aom:"The AOM",melp:"The MEL Procedures"};
  if(!PACK.data&&(m=/^lib-(afm|aom|melp)/.exec(h))){render(crumbs([["Library","lib"],[m[1].toUpperCase()]])+`<h2>${ICON[m[1]]} ${m[1]==="melp"?"MEL Procedures":m[1].toUpperCase()}</h2>`+locked(NM[m[1]]));return true}
  if((m=/^lib-(\w+)-(\d+)-(\d+)$/.exec(h))){if(!PACK.data){libHome();return true}libPage(m[1],+m[2],+m[3]);return true}
  if((m=/^lib-(\w+)-(\d+)$/.exec(h))){if(!PACK.data){libHome();return true}libChapter(m[1],+m[2]);return true}
  if((m=/^lib-(\w+)$/.exec(h))){if(!PACK.data){libHome();return true}libManual(m[1]);return true}
  return false},
 find(term){return PACK.data?searchManuals(term,null).slice(0,30):[]},
 qrhFind,
 _h:HELP,
 chapterExtras,
 hasQRH:()=>!!qrh(),
 setHL(t){pendingHL=t}
};
})();
