/* Q400 STATION — OPT (performance tool): Masse · Loadsheet · Torque (ATM) · Décollage · Atterrissage.
   Layout of the crew's "Dash8-Q400 Performance Tool"; masses come from the Q400 STATION loadsheet. Training only. */
(function(){
const H=()=>Q4S._h, P=()=>{const p=H().pack();return p&&p.opt};
let O;try{O=JSON.parse(localStorage.getItem("q4opt")||"null")}catch(e){O=null}
const O0=()=>({tab:0,depAp:"",arrAp:"",elev:2500,qnh:1013,oat:25,lda:3500,rwy:"DRY",dFlaps:"5",lElev:80,lOat:25,lLda:"",lFlaps:"15",gFlaps:"10"});
if(!O)O=O0();
const save=()=>{try{localStorage.setItem("q4opt",JSON.stringify(O))}catch(e){}};
const esc=s=>H().esc(s),n=v=>{const x=parseFloat(String(v).replace(",","."));return isFinite(x)?x:0};
let S={zfw:0,tow:0,lw:0,deload:0},PF={};
/* ---- performance functions (same method as the crew tool) ---- */
function TAB(){const d=P();if(!d._tab){d._tab={};d.T.forEach(r=>d._tab[r[0]]=r[1])}return d._tab}
function tableAt(oat,pa){if(pa<0)pa=0;if(pa>10000||oat>50||oat<-20)return null;let r0=Math.floor(oat/2)*2,r1=r0+2;if(r0<-20){r0=-20;r1=-18}if(r1>50){r1=50;r0=48}
 const fo=(oat-r0)/(r1-r0),c0=Math.floor(pa/1000),c1=Math.min(c0+1,10),fp=(pa-c0*1000)/1000;let sum=0,ws=0;const T=TAB();
 for(const [r,wr] of [[r0,1-fo],[r1,fo]])for(const [c,wc] of [[c0,1-fp],[c1,fp]]){const w=wr*wc;if(w<1e-9)continue;const x=T[r]?T[r][c]:null;if(x===null||x===undefined)return null;sum+=w*x;ws+=w}
 return ws>0?sum/ws:null}
function runwayLimit(key,pa,dist,oat){const RWY=P().RWY;if(pa>10000||oat===null)return null;const p=Math.max(pa,0),pf=Math.min(Math.floor(p/1000),10),pc=Math.min(pf+1,10),fp=pf===10?0:(p-pf*1000)/1000;
 if(dist<1000)return null;const d=Math.min(Math.max(dist,1000),2900),di=Math.min(Math.floor((d-1000)/25),75),dfrac=(d-(1000+di*25))/25,of0=Math.floor(oat/5)*5,ofr=(oat-of0)/5,corners=[];
 for(const [pIdx,wp] of [[pf,1-fp],[pc,fp]]){const blk=RWY[key][String(pIdx*1000)];if(!blk||wp<1e-9)continue;
  for(const [rIdx,wr] of [[di,1-dfrac],[Math.min(di+1,76),dfrac]]){if(wr<1e-9)continue;const row=blk.rows[rIdx];if(!row)return null;
   for(const [oV,wo] of [[of0,1-ofr],[of0+5,ofr]]){if(wo<1e-9)continue;const ci=blk.oats.indexOf(oV);if(ci<0)return null;corners.push({w:wp*wr*wo,v:row[ci]})}}}
 const nums=corners.filter(c=>typeof c.v==="number"||c.v==="MIN").map(c=>c.v==="MIN"?0:c.v),minNum=nums.length?Math.min(...nums):Infinity;let sum=0;
 for(const c of corners){let v=c.v;if(v==="MIN")v=0;else if(v==="MAX"||v==="MAT")v=minNum;sum+=c.w*v}return sum}
function limitAt(oat,pa,asda,toda,fl){const a=runwayLimit("ASDA"+fl,pa,asda,oat),t=runwayLimit("TODA"+fl,pa,toda,oat);if(a===null||t===null)return null;return Math.min(a,t)}
function maxRunwayOat(mass,pa,asda,toda,fl){for(let o=50;o>=-25;o--){const L=limitAt(o,pa,asda,toda,fl);if(L!==null&&L>=mass)return o}return null}
function ldgDist(flap,mass,pa){const t=P().LDG[flap];if(!t)return null;if(mass>t.maxmass)return"MAX";if(pa>10000)return null;const row=t.rows.find(r=>r.mass>=mass);if(!row)return null;const ci=t.cols.findIndex(c=>c>=Math.max(pa,0));if(ci<0)return null;return row.d[ci]}
const fmt=(x,d=1)=>x===null||x===undefined||!isFinite(x)?"—":x.toFixed(d);
const pressAlt=()=>n(O.elev)+(1013.25-n(O.qnh))*27;
const MAX=()=>P().MAX;
function kpi(l,v,u,over,mx,big){return `<div class="kpi${over?" over":""}${big?" big":""}"><div class="kl">${l}</div><div class="kv">${v}${u?`<small> ${u}</small>`:""}</div>${mx?`<div class="km">${mx}</div>`:""}</div>`}
const kg=v=>Math.round(v).toLocaleString("fr-FR");
/* ---- page ---- */
const LOGO=`<svg viewBox="0 0 230 52" class="daLogo" role="img" aria-label="Domestic Airlines"><text x="115" y="21" text-anchor="middle" font-size="19" font-weight="700" fill="#1f2e63" font-family="Tahoma,Arial,sans-serif" direction="rtl">الخطوط الجوية الداخلية</text><text x="115" y="44" text-anchor="middle" font-size="17" font-weight="800" letter-spacing="2.5" fill="#1f2e63" font-family="Arial,Helvetica,sans-serif">DOMESTIC AIRLINES</text></svg>`;
function aps(){const p=H().pack();return p.ofp?Object.values(p.ofp.omc.airports).sort((a,b)=>a.name.localeCompare(b.name)):[]}
function apSel(k,sel){return `<select data-o="${k}"><option value="">— OM C —</option>${aps().map(a=>`<option value="${a.icao}" ${a.icao===sel?"selected":""}>${a.icao} ${esc(a.name)}</option>`).join("")}</select>`}
function page(){
 const h=H(),p=h.pack();
 if(!p){h.render(h.crumbs([["OPT"]])+`<h2>OPT — Q400 performance</h2>`+h.locked("The OPT"));return}
 if(!p.opt||!p.wb){h.render(h.crumbs([["OPT"]])+`<h2>OPT — Q400 performance</h2><div class="lockBox"><div class="bigIcon">⬆️</div><h3>New: OPT</h3><p>Enter the crew password once more to update the manuals on this device.</p>${h.unlockForm()}</div>`);return}
 // default airports from the OFP
 if(!O.depAp||!O.arrAp){try{const f=JSON.parse(localStorage.getItem("q4ofp")||"{}");if(!O.depAp&&f.dep)setAp("dep",f.dep);if(!O.arrAp&&f.arr)setAp("arr",f.arr)}catch(e){}}
 if(O.arrAp&&!O.lLda){const a=p.ofp&&p.ofp.omc.airports[O.arrAp];if(a&&a.rwy)O.lLda=a.rwy}
 const L=h.ls(),I=(k,v,ex="")=>`<input data-l="${k}" value="${esc(v==null?"":v)}" ${ex}>`,J=(k,ex="")=>`<input data-o="${k}" value="${esc(O[k])}" ${ex}>`;
 const Sel=(k,opts)=>`<select data-o="${k}">${opts.map(([a,b])=>`<option value="${a}" ${String(O[k])===String(a)?"selected":""}>${b}</option>`).join("")}</select>`;
 const tabs=["Masse","Loadsheet","Torque","Décollage","Atterrissage"];
 h.render(`<div class="optApp">
 <header class="hero"><div class="hero-in"><div class="logo-chip">${LOGO}</div><div><h1>Dash 8-Q400 Performance</h1><div class="tag">Masse · Loadsheet · Torque · Décollage · Atterrissage</div></div></div></header>
 <div class="optWrap">
 <nav class="optNav">${tabs.map((t,i)=>`<button data-t="${i}" class="${O.tab===i?"on":""}">${t}</button>`).join("")}</nav>
 <section class="optGrid ${O.tab===0?"":"hidden"}" data-s="0">
  <div class="optCard"><h3>Charge</h3>
   <div class="row3"><div><label>Vol</label>${I("flt",L.flt,'placeholder="DAH1234" autocapitalize="characters"')}</div><div><label>Date</label>${I("date",L.date,'placeholder="18DEC" autocapitalize="characters"')}</div><div><label>Avion</label><select id="oReg">${h.fleet().map((f,i)=>`<option value="${i}" ${+L.reg===i?"selected":""}>${esc(f.reg)}</option>`).join("")}</select></div></div>
   <label>Masse de base corrigée (kg) <small>— loadsheet</small></label><div class="roVal" id="oBase">—</div>
   <div class="row3"><div><label>TOF</label>${I("tof",L.tof,'inputmode="numeric"')}</div><div><label>Délestage</label>${I("trip",L.trip,'inputmode="numeric"')}</div><div><label>Taxi</label>${I("taxi",L.taxi,'inputmode="numeric"')}</div></div>
   <div class="row2"><div><label>PAX ad/enf/bébé</label>${I("opsPax",L.opsPax,'placeholder="45/10/02"')}</div><div><label>Bagages kg/pcs <small>→ 6</small></label>${I("opsBag",L.opsBag,'placeholder="600/40"')}</div></div>
   <div class="row2"><div><label>Transit ad/enf/bébé</label>${I("trPax",L.trPax,'placeholder="08/02/00"')}</div><div><label>Bag. transit <small>→ 7</small></label>${I("trBag",L.trBag,'placeholder="200/15"')}</div></div>
   <div class="row2"><div><label>WCHR <small>inclus adultes</small></label>${I("wchr",L.wchr,'inputmode="numeric"')}</div><div><label>&nbsp;</label><button class="ghostBtn" data-t="1">Places et soutes →</button></div></div>
  </div>
  <div class="optCard"><h3>Départ</h3>
   <label>Aérodrome <small>— OM C</small></label>${apSel("depAp",O.depAp)}
   <div class="row2"><div><label>Altitude (ft)</label>${J("elev",'inputmode="decimal"')}</div><div><label>QNH (hPa)</label>${J("qnh",'inputmode="decimal"')}</div></div>
   <label>OAT réelle (°C)</label>${J("oat",'inputmode="decimal"')}
   <label>LDA = ASDA = TODA (m)</label>${J("lda",'inputmode="decimal"')}
   <label>État de la piste</label>${Sel("rwy",[["DRY","Sèche (DRY)"],["WET","Mouillée (WET)"]])}
   <label>Volets décollage <small>— 10° par défaut si LDA &lt; 2500 m</small></label>${Sel("dFlaps",[["15","15°"],["10","10°"],["5","5°"]])}
  </div>
  <div class="optCard"><h3>Destination</h3>
   <label>Aérodrome <small>— OM C</small></label>${apSel("arrAp",O.arrAp)}
   <div class="row2"><div><label>Élévation (ft)</label>${J("lElev",'inputmode="decimal"')}</div><div><label>Température (°C)</label>${J("lOat",'inputmode="decimal"')}</div></div>
   <label>Longueur piste dispo. (m) <small>— LDA destination</small></label>${J("lLda",'inputmode="decimal"')}
   <label>Volets d'atterrissage</label>${Sel("lFlaps",[["35","35°"],["15","15°"],["10","10°"],["5","5°"],["0","0°"]])}
   <label>Volets pendant la remise de gaz</label>${Sel("gFlaps",[["15","15°"],["10","10°"],["5","5°"]])}
  </div>
  <div class="optCard span"><button class="cta" id="oCalc">Calculer</button><div id="mout" class="info">Renseigne les champs puis appuie sur Calculer.</div></div>
  <div class="optCard span" id="pout"></div>
 </section>
 <section class="${O.tab===1?"":"hidden"}" data-s="1"><div class="optCard span lsHost" id="lsHost"></div></section>
 <section class="optGrid ${O.tab===2?"":"hidden"}" data-s="2"><div class="optCard span" id="out">Appuie sur Calculer dans l'onglet Masse.</div></section>
 <section class="optGrid ${O.tab===3?"":"hidden"}" data-s="3"><div class="banner"></div><div class="optCard span" id="dout">Appuie sur Calculer dans l'onglet Masse.</div></section>
 <section class="optGrid ${O.tab===4?"":"hidden"}" data-s="4"><div class="banner"></div><div class="optCard span" id="lout">Appuie sur Calculer dans l'onglet Masse.</div></section>
 <p class="info">Outil d'entraînement — pas pour la régulation des vols. Masses calculées par le loadsheet Q400 STATION ; tables de performance de l'outil équipage.</p>
 </div></div>`);
 const root=document.querySelector(".optApp");
 root.querySelectorAll(".optNav button,[data-t].ghostBtn").forEach(b=>b.onclick=()=>show(+b.dataset.t));
 root.querySelectorAll("[data-l]").forEach(e=>e.oninput=()=>{h.lsSet({[e.dataset.l]:e.value});later(LOADK.includes(e.dataset.l))});
 document.getElementById("oReg").onchange=e=>{h.lsReg(e.target.value);calcAll(false)};
 root.querySelectorAll("[data-o]").forEach(e=>{const f=typing=>{const k=e.dataset.o;if(String(O[k])===e.value&&!typing)return;O[k]=e.value;
  if(k==="depAp"){setAp("dep",e.value);root.querySelector('[data-o="elev"]').value=O.elev;root.querySelector('[data-o="lda"]').value=O.lda;root.querySelector('[data-o="dFlaps"]').value=O.dFlaps}
  if(k==="arrAp"){setAp("arr",e.value);root.querySelector('[data-o="lElev"]').value=O.lElev;root.querySelector('[data-o="lLda"]').value=O.lLda==null?"":O.lLda}
  if(k==="lda"&&typing){O.dFlaps=n(O.lda)<2500?"10":"5";root.querySelector('[data-o="dFlaps"]').value=O.dFlaps}
  save();perfOnly()};e.oninput=()=>f(e.tagName!=="SELECT");e.onchange=()=>f(false)});
 document.getElementById("oCalc").onclick=()=>{clearTimeout(TMR);calcAll(true);const m=document.getElementById("mout");if(m)m.scrollIntoView({behavior:"smooth",block:"start"})};
 if(O.tab===1)h.lsInto(document.getElementById("lsHost"));
 calcAll(false);
}
function setAp(which,icao){const p=H().pack();const a=p.ofp&&p.ofp.omc.airports[icao];if(which==="dep"){O.depAp=icao;if(icao)H().lsSet({from:icao});if(a){if(a.elev!=null)O.elev=a.elev;if(a.rwy)O.lda=a.rwy;O.dFlaps=n(O.lda)<2500?"10":"5"}}else{O.arrAp=icao;if(icao)H().lsSet({to:icao});if(a&&a.elev!=null)O.lElev=a.elev;if(a&&a.rwy)O.lLda=a.rwy}save()}
function show(i){O.tab=i;save();const root=document.querySelector(".optApp");if(!root)return;
 root.querySelectorAll(".optNav button").forEach(b=>b.classList.toggle("on",+b.dataset.t===i));
 root.querySelectorAll("section[data-s]").forEach(s=>s.classList.toggle("hidden",+s.dataset.s!==i));
 if(i===1)H().lsInto(document.getElementById("lsHost"));else{H().lsRelease();calcAll(false)}
 window.scrollTo(0,0)}
const LOADK=["opsPax","opsBag","trPax","trBag","wchr"];let TMR=0,LOADDIRTY=false;
function later(load){if(load)LOADDIRTY=true;clearTimeout(TMR);TMR=setTimeout(()=>{calcAll(LOADDIRTY);LOADDIRTY=false},450)}
/* copy the Masse entries into the loadsheet and run it: seats, holds, index, CG */
function syncLS(){const h=H(),L=h.ls(),up={};
 if(O.depAp)up.from=O.depAp;if(O.arrAp)up.to=O.arrAp;h.lsSet(up);
 const pax=(L.opsPax||"").trim()||(L.trPax||"").trim(),bag=(L.opsBag||"").trim()||(L.trBag||"").trim();
 if(pax||bag)h.lsAuto();
 if(!pax)h.lsSet({seats:{},seatShort:0});
 if(!bag)h.lsSet({bag:{},bagPcs:"",trPcs:""})}
function perfOnly(){if(S.tow)calcPerf()}
function calcAll(dist){
 const h=H(),L=h.ls();
 if(dist)syncLS();
 const R=h.lsCalc();if(!R)return;
 S={zfw:R.ezfw,tow:R.etow,lw:R.elaw,deload:R.trip};
 const b=document.getElementById("oBase");if(b)b.innerHTML=`<b>${kg(R.dow)}</b> kg <small>(${esc(R.ac.reg)}${R.corr?" · corrigée":""})</small>`;
 const M=MAX(),tob=R.adtN+R.chdN+R.infN,msgs=R.err.map(e=>`<div class="alert">${esc(e)}</div>`).concat(R.warn.map(w=>`<div class="note">${esc(w)}</div>`));
 const mo=document.getElementById("mout");
 if(mo){mo.className=""}
 if(mo)mo.innerHTML=`<div class="kpis">${kpi("ZFW",kg(R.ezfw),"kg",R.ezfw>M.zfw,"max "+kg(M.zfw)+" kg")}${kpi("TOW · décollage",kg(R.etow),"kg",R.etow>R.mtow,"max "+kg(R.mtow)+" kg",true)}${kpi("LW · atterrissage",kg(R.elaw),"kg",R.elaw>R.mlw,"max "+kg(R.mlw)+" kg")}
  ${kpi("Délestage",kg(R.trip),"kg",false,"")}${kpi("MAC ZFW / TOW",fmt(R.zmac)+" / "+fmt(R.tmac),"%",false,"limites "+fmt(13.8)+"–36 %")}${kpi("TOB",tob,"",false,`${R.adtN}/${R.chdN}/${R.infN}`)}${kpi("POB",tob+4,"",false,"TOB + 4 équipage")}${kpi("Sous-charge",kg(R.under),"kg",R.under<0,"limitée par "+(R.limBy==="Z"?"ZFW":R.limBy==="T"?"TOW":"LW"))}</div>${lsCheck(R)}`;
calcPerf()}
function lsCheck(R){const L=H().ls(),seated=Object.keys(L.seats||{}).length,need=R.adtN+R.chdN,b=L.bag||{},ok=!R.err.length;
 const st=ok?`<div class="lsOk">✓ Loadsheet exécuté — aucune erreur</div>`:`<div class="alert"><b>Loadsheet : ${R.err.length} erreur(s)</b></div>`;
 return `<div class="lsChk"><h3>Contrôle loadsheet</h3>${st}
  <div class="chkRow"><span>Vol</span><b>${esc((L.flt||"----").toUpperCase())} · ${esc((L.from||"XXXX").toUpperCase())}–${esc((L.to||"XXXX").toUpperCase())} · ${esc(R.ac.reg)} · ${esc((L.date||"").toUpperCase())}</b></div>
  <div class="chkRow"><span>Places attribuées</span><b>${seated} / ${need}${L.seatShort?` — ${L.seatShort} sans place`:""}</b></div>
  <div class="chkRow"><span>Soutes 5 / 6 / 7</span><b>${kg(+b["5"]||0)} / ${kg(+b["6"]||0)} / ${kg(+b["7"]||0)} kg</b></div>
  <div class="chkRow"><span>Centrage ZFW / TOW / LW</span><b>${fmt(R.zmac)} / ${fmt(R.tmac)} / ${fmt(R.lmac)} % MAC</b></div>
  ${R.err.map(e=>`<div class="alert">${esc(e)}</div>`).join("")}${R.warn.map(w=>`<div class="note">${esc(w)}</div>`).join("")}
  <button class="ghostBtn" onclick="Q4OPT.tab(1)">Voir le loadsheet complet →</button></div>`}
function calcPerf(){PF={};calcTorque();calcTakeoff();calcLanding();summary()}
function calcTorque(){const out=document.getElementById("out");if(!out)return;const oat=n(O.oat),lda=n(O.lda),flaps=O.dFlaps,mass=S.tow,pa=pressAlt(),isa=15-1.98*(pa/1000),cap=isa+35,M=MAX();
 const head=`<h3>Torque · ATM</h3>`+kpi("Masse décollage",kg(mass),"kg",mass>M.tow,"max "+kg(M.tow)+" kg");
 const rwyOat=maxRunwayOat(mass,pa,lda,lda,flaps);
 if(rwyOat===null){PF.tqErr="Masse non permise sur cette piste (ou hors tableau).";out.innerHTML=head+`<div class="alert">Masse non permise sur cette piste (ou hors tableau).</div>`;return}
 if(rwyOat<oat){PF.tqErr="Masse non permise à la température réelle sur cette piste.";out.innerHTML=head+`<div class="alert">Masse non permise à la température réelle sur cette piste.</div>`;return}
 const assumed=Math.floor(Math.min(cap,rwyOat,50)),shown=Math.max(assumed,oat),normal=tableAt(oat,pa),tq=tableAt(shown,pa);
 if(normal===null||tq===null){PF.tqErr="Hors tableau torque.";out.innerHTML=head+`<div class="alert">Hors tableau torque.</div>`;return}
 const fin=Math.max(tq,0.9*normal),fl=0.9*normal>=tq;PF.tq={t:shown,tq:fin,pa,rwyOat,flaps,fl};
 const lim=Math.min(cap,rwyOat,50),why=assumed<oat?"= OAT réelle":lim===rwyOat?(rwyOat<50&&limitAt(rwyOat+1,pa,lda,lda,flaps)===null?"fin du tableau piste ("+rwyOat+" °C)":"limitée par la piste / masse"):lim===50?"limitée à 50 °C":"limitée par ISA+35 ("+fmt(cap,0)+" °C)";
 out.innerHTML=head+`<div class="kpis">${kpi("Température assumée",shown,"°C",false,why+" · PA "+Math.round(pa)+" ft",true)}${kpi("Torque",fmt(fin),"%",false,fl?"plancher 90 % : 0,9 × "+fmt(normal)+" %":"torque à "+shown+" °C (au-dessus du plancher)")}${kpi("Torque à T assumée",fmt(tq),"%",false,"plancher 90 % = "+fmt(0.9*normal)+" %")}${kpi("Torque normal (OAT réelle)",fmt(normal),"%",false,"OAT "+oat+" °C")}${kpi("Limite piste",rwyOat,"°C",false,"OAT max pour "+kg(mass)+" kg · volets "+flaps+"°")}</div>`+(fl?`<div class="note">Le plancher 90 % s'applique : le torque ATM ne peut pas être inférieur à 90 % du torque normal. Tant que le torque normal reste au plat (${fmt(normal)} %), le torque affiché ne change pas. Il varie quand l'OAT réelle ou l'altitude font baisser le torque normal, ou quand la piste / la masse limitent la température assumée.</div>`:"")}
function calcTakeoff(){const out=document.getElementById("dout");if(!out)return;const mass=S.tow,f=O.dFlaps,rwy=O.rwy,elev=n(O.elev),oat=n(O.oat),M=MAX(),C=P().CARDS;
 let html=`<h3>Décollage · vitesses</h3>`+kpi("Masse décollage",kg(mass),"kg",mass>M.tow,"max "+kg(M.tow)+" kg");
 const card=C.find(c=>c.kg>mass);if(!card){PF.toErr="Masse au-dessus de la carte (64 500 lb).";out.innerHTML=html+`<div class="alert">${PF.toErr}</div>`;return}
 const v=card.to[f],v1=rwy==="WET"?v[0]-8:v[0];PF.to={v1,vr:v[0],v2:v[1],vfri:v[2],vcl:card.vcl,f,rwy};
 html+=`<div class="info">Carte <b>${card.lb.toLocaleString("fr-FR")} lb (${card.kg.toLocaleString("fr-FR")} kg)</b> · volets ${f}° · piste ${rwy}</div><div class="kpis">${kpi("V1",v1,"kt",false,rwy==="WET"?"WET : −8 kt":"DRY",true)}${kpi("VR",v[0],"kt")}${kpi("V2",v[1],"kt")}${kpi("VFRI",v[2],"kt")}${kpi("VCLIMB",card.vcl,"kt")}</div>`;
 if(elev!==2500)html+=`<div class="alert">Carte établie pour une élévation de 2500 ft (tu as ${elev} ft).</div>`;
 if(oat>45)html+=`<div class="alert">Carte établie pour 45 °C maximum (tu as ${oat} °C).</div>`;
 out.innerHTML=html+`<div class="info">Vitesses données par la carte, sans correction d'altitude ni de température.</div>`}
function calcLanding(){const out=document.getElementById("lout");if(!out)return;const mass=S.lw,elev=n(O.lElev),lf=O.lFlaps,gf=O.gFlaps,M=MAX(),C=P().CARDS;
 let html=`<h3>Atterrissage · vitesses et distance</h3>`+kpi("Masse atterrissage",kg(mass),"kg",mass>M.lw,"max "+kg(M.lw)+" kg");
 const card=C.find(c=>c.kg>mass);if(!card){PF.ldErr="Masse au-dessus de la carte (64 500 lb).";out.innerHTML=html+`<div class="alert">${PF.ldErr}</div>`;return}
 const d=ldgDist(lf,mass,elev);let t;const lda=n(O.lLda);PF.ld={vref:card.vref[lf],vga:card.vga[gf],d,lf,gf,lda};
 if(d===null)t=kpi("Distance non factorisée","n/d","",false,"volets "+lf+"°")+kpi("Distance factorisée","n/d","",false,"");
 else if(d==="MAX")t=`<div class="alert">Masse max atterrissage dépassée.</div>`;
 else{const fd=Math.round(d*1.15);t=kpi("Distance non factorisée",d,"m",false,"volets "+lf+"°")+kpi("Distance factorisée",fd,"m",lda>0&&fd>lda,lda>0?"× 1,15 · piste "+kg(lda)+" m":"× 1,15",true)+(lda>0&&fd>lda?`<div class="alert">Distance factorisée ${kg(fd)} m &gt; piste disponible ${kg(lda)} m.</div>`:"")}
 out.innerHTML=html+`<div class="info">Carte <b>${card.lb.toLocaleString("fr-FR")} lb (${card.kg.toLocaleString("fr-FR")} kg)</b></div><div class="kpis">${kpi("VREF",card.vref[lf],"kt",false,"volets "+lf+"°",true)}${kpi("VGA",card.vga[gf],"kt",false,"remise "+gf+"°")}</div><div class="kpis">${t}</div><div class="info">Sans correction vent ni pente. La température n'entre pas dans ce calcul : l'élévation sert d'altitude-pression (QNH 1013).</div>`}
function summary(){const o=document.getElementById("pout");if(!o)return;const a=PF.tq,b=PF.to,c=PF.ld;let h=`<h3>Performance · résumé</h3>`;
 h+=a?`<div class="kpis">${kpi("Température assumée",a.t,"°C",false,"PA "+Math.round(a.pa)+" ft",true)}${kpi("Torque",fmt(a.tq),"%",false,(a.fl?"plancher 90 % · ":"")+"volets "+a.flaps+"°")}</div>`:`<div class="alert">Torque : ${esc(PF.tqErr||"n/d")}</div>`;
 h+=b?`<div class="kpis">${kpi("V1",b.v1,"kt",false,b.rwy,true)}${kpi("VR",b.vr,"kt")}${kpi("V2",b.v2,"kt")}${kpi("VFRI",b.vfri,"kt")}${kpi("VCLIMB",b.vcl,"kt")}</div>`:`<div class="alert">Décollage : ${esc(PF.toErr||"n/d")}</div>`;
 if(c){const fd=typeof c.d==="number"?Math.round(c.d*1.15):null,over=fd&&c.lda>0&&fd>c.lda;
  h+=`<div class="kpis">${kpi("VREF",c.vref,"kt",false,"volets "+c.lf+"°",true)}${kpi("VGA",c.vga,"kt",false,"remise "+c.gf+"°")}${kpi("Distance atterrissage",fd==null?(c.d==="MAX"?"MAX":"n/d"):fd,fd==null?"":"m",over||c.d==="MAX",c.lda>0?"factorisée · piste "+kg(c.lda)+" m":"factorisée × 1,15")}</div>`;
  if(over)h+=`<div class="alert">Distance d'atterrissage factorisée supérieure à la piste disponible.</div>`}
 else h+=`<div class="alert">Atterrissage : ${esc(PF.ldErr||"n/d")}</div>`;
 o.innerHTML=h+`<div class="info">Détails dans les onglets Torque, Décollage et Atterrissage.</div>`}
window.Q4OPT={tab:i=>show(i),route(h){if(h==="opt"){page();return true}return false}};
})();
