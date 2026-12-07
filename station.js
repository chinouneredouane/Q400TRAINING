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
 const old=PACK.data&&(!PACK.data.qrh||!PACK.data.sysimg);
 render(crumbs([["Unlock manuals"]])+`<h2>Unlock the manuals</h2>${old?`<div class="lockBox"><div class="bigIcon">⬆️</div><h3>Update available</h3><p>The QRH and the system diagrams were added. Enter the crew password once more to update the manuals on this device.</p>${unlockForm()}</div>`:PACK.data?`<div class="card"><h3>✓ Manuals unlocked on this device</h3><p>QRH, MEL guide, AFM, AOM, MEL Procedures and system diagrams work offline.</p><div class="btnRow"><a class="btn" href="#qrh">QRH</a><a class="btn ghost" href="#mel">MEL guide</a><a class="btn ghost" href="#lib">Library</a></div></div>`:locked("The AFM, AOM and MEL")}`,unlockPage);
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
 chapterExtras,
 hasQRH:()=>!!qrh(),
 setHL(t){pendingHL=t}
};
})();
