/* Q400 STATION — OPT PREMIUM tab.
   Shows the crew "OPT PREMIUM Q400" page exactly as supplied. The page contains AFM chart pages,
   so it is kept only in premium.enc (AES-256-GCM, crew password) and decrypted on the device. */
(function(){
const VER="3c8e9c841cd2";
let BLOB=null;
const db=()=>new Promise((res,rej)=>{const r=indexedDB.open("q400station",1);r.onupgradeneeded=()=>r.result.createObjectStore("kv");r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
const get=async k=>{const d=await db();return new Promise(res=>{const t=d.transaction("kv").objectStore("kv").get(k);t.onsuccess=()=>res(t.result);t.onerror=()=>res(null)})};
const put=async(k,v)=>{const d=await db();return new Promise((res,rej)=>{const t=d.transaction("kv","readwrite");t.objectStore("kv").put(v,k);t.oncomplete=()=>res();t.onerror=()=>rej(t.error)})};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const main=()=>document.getElementById("main");
function frame(inner){document.body.classList.add("premMode");main().innerHTML=`<div class="prem"><div class="premBar"><a class="o2home" href="#home">⌂ Q400 STATION</a><b>OPT PREMIUM</b><span></span></div>${inner}</div>`}
async function decrypt(pw,status){
 if(!(window.crypto&&crypto.subtle))throw new Error("Open the site over https (GitHub Pages).");
 if(!("DecompressionStream" in window))throw new Error("This browser is too old (update iOS to 16.4+ or use Chrome).");
 status("Downloading OPT PREMIUM (16 MB)…");
 const r=await fetch("premium.enc",{cache:"no-cache"}).catch(()=>null);if(!r||!r.ok)throw new Error("Could not download OPT PREMIUM. Connect to the internet and retry.");
 const b=new Uint8Array(await r.arrayBuffer());if(String.fromCharCode(...b.slice(0,4))!=="Q4PR")throw new Error("The OPT PREMIUM file is damaged.");
 status("Decrypting…");
 const base=await crypto.subtle.importKey("raw",new TextEncoder().encode(pw.trim().toUpperCase()),"PBKDF2",false,["deriveKey"]);
 const key=await crypto.subtle.deriveKey({name:"PBKDF2",salt:b.slice(4,20),iterations:310000,hash:"SHA-256"},base,{name:"AES-GCM",length:256},false,["decrypt"]);
 let plain;try{plain=await crypto.subtle.decrypt({name:"AES-GCM",iv:b.slice(20,32)},key,b.slice(32))}catch(e){throw new Error("Wrong password.")}
 const html=await new Response(new Blob([plain]).stream().pipeThrough(new DecompressionStream("gzip"))).text();
 await put("premium",{v:VER,html});return html}
function show(html){if(!BLOB)BLOB=URL.createObjectURL(new Blob([html],{type:"text/html"}));frame(`<iframe class="premFrame" src="${BLOB}" title="OPT PREMIUM Q400" allow="clipboard-write; fullscreen"></iframe>`)}
function lockPage(msg){frame(`<div class="premLock"><div class="bigIcon">🔒</div><h3>OPT PREMIUM</h3><p>${msg||"Enter the crew password once to download OPT PREMIUM on this device (16 MB). It then works offline."}</p>
 <form id="premF" autocomplete="off"><input id="premPw" type="password" placeholder="Crew password" autocapitalize="characters"><button>Open</button></form><div id="premSt" class="premSt"></div></div>`);
 const f=document.getElementById("premF"),st=document.getElementById("premSt");
 f.onsubmit=async e=>{e.preventDefault();const b=f.querySelector("button");b.disabled=true;
  try{const html=await decrypt(document.getElementById("premPw").value,t=>st.textContent=t);if(location.hash==="#premium")show(html)}
  catch(err){st.innerHTML=`<span class="premErr">${esc(err.message||err)}</span>`;b.disabled=false}}}
async function open(){if(BLOB)return show();frame(`<div class="premLock"><p>Loading OPT PREMIUM…</p></div>`);
 const d=await get("premium").catch(()=>null);if(location.hash!=="#premium")return;
 if(d&&d.v===VER&&d.html)show(d.html);else lockPage(d&&d.html?"A new version of OPT PREMIUM is available. Enter the crew password once more to update it.":"")}
window.addEventListener("hashchange",()=>{if(location.hash!=="#premium")document.body.classList.remove("premMode")});
window.Q4PREM={route(h){if(h==="premium"){open();return true}document.body.classList.remove("premMode");return false}};
})();
