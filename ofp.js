/* Q400 STATION — Operational Flight Plan (OFP) from AOM chapter 5 (flight planning) and OM C (routes, aerodromes).
   Training tool only: not for operational use. */
(function(){
const H=()=>Q4S._h;
const D=()=>{const p=H().pack();return p&&p.ofp};
const ISAS=[-20,-10,0,10,20,30,35];
const lin=(x,x0,x1,y0,y1)=>x1===x0?y0:y0+(y1-y0)*(x-x0)/(x1-x0);
function bracket(arr,x){arr=arr.slice().sort((a,b)=>a-b);if(x<=arr[0])return[arr[0],arr[0]];if(x>=arr[arr.length-1])return[arr[arr.length-1],arr[arr.length-1]];for(let i=1;i<arr.length;i++)if(x<=arr[i])return[arr[i-1],arr[i]]}
const mix=(a,b,t)=>a==null||b==null?null:a.map((v,i)=>v==null||b[i]==null?null:v+(b[i]-v)*t);
/* generic 3-D lookup: table key per ISA -> {m:[masses], fl:{FL:{mass:[vals]}}} */
function look3(getTab,isa,mass,fl){
 const [i0,i1]=bracket(ISAS,isa),r=[];
 for(const I of [i0,i1]){const T=getTab(I);if(!T)return null;
  const fls=Object.keys(T.fl).map(Number);const [f0,f1]=bracket(fls,fl);const [m0,m1]=bracket(T.m,mass);
  const g=(F,M)=>{const row=T.fl[String(F)];return row?row[String(M)]||null:null};
  const at=F=>mix(g(F,m0),g(F,m1),m1===m0?0:(mass-m0)/(m1-m0));
  const a=at(f0),b=at(f1);if(!a||!b)return null;r.push(mix(a,b,f1===f0?0:(fl-f0)/(f1-f0)))}
 return mix(r[0],r[1],i1===i0?0:(isa-i0)/(i1-i0))}
const climbT=(o,isa,mass,fl)=>look3(I=>D().ch5.climb[`${o.climb}|${o.rpm}|${o.bleed}|${I}`],isa,mass,fl); // [t,d,f,kias,trq]
const cruiseT=(o,isa,mass,fl)=>look3(I=>D().ch5.cruise[`${o.mode}|${I}|OFF`],isa,mass,fl);              // [kias,trq,ktas,ff]
const descT=(o,isa,mass,fl)=>look3(I=>D().ch5.descent[`${o.desc}|${I}|OFF`],isa,mass,fl);              // [t,d,f,trq,kias]
const holdT=(isa,mass,fl,ice)=>look3(I=>D().ch5.hold[`${I}|${ice?"On":"OFF"}`],isa,mass,fl);          // [kias,trq,ktas,ff]
const tasOf=(kias,fl)=>kias*(1+0.02*fl/10);
const hm=m=>{if(!isFinite(m))return"--:--";m=Math.round(m);return String(Math.floor(m/60)).padStart(2,"0")+":"+String(m%60).padStart(2,"0")};
const toMin=s=>{const [h,m]=s.split(":").map(Number);return h*60+m};
function altnTable(sad,isa,windTail){ // AOM 5.9.2 (includes approach, landing and missed approach allowances)
 const rows=D().ch5.alternate;const groups=[-20,0,20];const [g0,g1]=bracket(groups,isa);
 const at=g=>{const R=rows.filter(r=>r[0]===g).sort((a,b)=>a[1]-b[1]);if(!R.length)return null;
  let lo=R[0],hi=R[R.length-1];for(let i=0;i<R.length;i++){if(R[i][1]>=sad){hi=R[i];lo=R[Math.max(0,i-1)];break}}
  const cols=r=>[[50,toMin(r[3]),r[4]],[0,toMin(r[5]),r[6]],[-50,toMin(r[7]),r[8]]];
  const pick=r=>{const c=cols(r),w=Math.max(-50,Math.min(50,windTail));const [a,b]=w>=0?[c[1],c[0]]:[c[1],c[2]];const t=Math.abs(w)/50;return [a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,r[2]]};
  const A=pick(lo),B=pick(hi);let t=hi[1]===lo[1]?0:(sad-lo[1])/(hi[1]-lo[1]);
  let res=[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t,hi[2]];
  if(sad>hi[1]){const k=sad/hi[1];res=[B[0]*k,B[1]*k,hi[2]]} // beyond table: proportional
  if(sad<R[0][1]){const k=sad/R[0][1];res=[A[0]*Math.max(k,.6),A[1]*Math.max(k,.6),R[0][2]]}
  return res};
 const a=at(g0),b=at(g1);const t=g1===g0?0:(isa-g0)/(g1-g0);return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]]}
/* ---- core plan ---- */
function plan(o){
 const W={err:[],warn:[]};const L=o.legs.filter(l=>l.dist>0);const total=L.reduce((a,l)=>a+l.dist,0);
 if(!total){W.err.push("Enter the route distance");return W}
 const isa=o.isa,fl=o.fl,depFL=o.depElev/100,arrFL=o.arrElev/100;
 const windAt=x=>{let c=0;for(const l of L){if(x<=c+l.dist)return l.wind||0;c+=l.dist}return (L[L.length-1]||{}).wind||0};
 const iceK=o.ice?1.01:1;
 let tof=Math.max(1500,total*4),R;
 for(let it=0;it<8;it++){
  const tow=o.zfw+tof;R={tow};
  // climb (from departure pressure altitude to FL)
  const c1=climbT(o,isa,tow-28,fl),c0=climbT(o,isa,tow-28,Math.max(0,depFL));
  if(!c1||!c0){W.err.push(`No climb data for FL${fl} at ${Math.round(tow)} kg / ISA ${isa>=0?"+":""}${isa}`);return W}
  const clb={t:c1[0]-c0[0],d:(c1[1]-c0[1])*iceK,f:(c1[2]-c0[2])*iceK,kias:c1[3]};
  const tasC=tasOf(clb.kias||200,(fl+depFL)/2),wC=windAt(clb.d/2);clb.g=clb.d*(tasC+wC)/tasC;
  // descent (at estimated landing mass)
  const lw0=R.lw||tow-tof*0.6;
  const d1=descT(o,isa,lw0,fl),d0=descT(o,isa,lw0,Math.max(0,arrFL));
  if(!d1||!d0){W.err.push(`No descent data for FL${fl}`);return W}
  const des={t:d1[0]-d0[0],d:d1[1]-d0[1],f:d1[2]-d0[2]};
  const tasD=tasOf(d1[4]||250,(fl+arrFL)/2),wD=windAt(total-des.d/2);des.g=des.d*(tasD+wD)/tasD;
  let crzG=total-clb.g-des.g;
  if(crzG<0){W.err.push(`FL${fl} is too high for ${Math.round(total)} NM: climb and descent need ${Math.round(clb.g+des.g)} NM. Choose a lower FL (see AOM 5.3.1).`);return W}
  // cruise integration in 10 NM steps
  let m=tow-28-clb.f,x=clb.g,t=0,f=0,air=0;const prof=[];let first=null;
  while(x<total-des.g-1e-6){const step=Math.min(10,total-des.g-x);const c=cruiseT(o,isa,m,fl);
   if(!c){W.err.push(`FL${fl} not available in ${o.mode} at ${Math.round(m)} kg / ISA ${isa>=0?"+":""}${isa} (above the AOM ceiling)`);return W}
   if(!first)first=c;
   let ff=c[3]*(o.bleed==="MIN"?0.9925:1)+(o.ice?7:0);const gs=c[2]+windAt(x+step/2);if(gs<=50){W.err.push("Ground speed too low — check the wind");return W}
   const dt=step/gs*60,df=ff*dt/60;prof.push({x,t:t,f:f,gs,tas:c[2],ff});t+=dt;f+=df;m-=df;air+=step*c[2]/gs;x+=step}
  const crz={t,f,g:crzG,a:air,first};
  const trip=28+clb.f+crz.f+des.f+22,tripT=1+clb.t+crz.t+des.t+2;
  const lw=tow-trip;
  // alternate, final reserve, contingency
  const alt=o.altnDist>0?altnTable(o.altnDist,isa,o.altnWind||0):[0,0,0];
  let altF=alt[1],altT=alt[0];if(o.altnDist>0&&altF<400){altF=400;W.altMin=true}
  const hAlt=holdT(isa,lw-altF,(o.altnElev+1500)/100,false),finF=hAlt?hAlt[3]*o.finMin/60:400;
  const hDst=holdT(isa,lw,(o.arrElev+1500)/100,false),cont5=hDst?hDst[3]*5/60:0;
  const contF=Math.max(trip*o.contPct/100,cont5),contT=contF/((hDst&&hDst[3])||1000)*60;
  const minTof=trip+contF+altF+finF;const newTof=minTof+o.extra;
  R={tow,lw,trip,tripT,clb,des,crz,alt:{f:altF,t:altT,fl:alt[2]},fin:{f:finF,t:o.finMin,ff:hAlt&&hAlt[3]},cont:{f:contF,t:contT,by5:cont5>trip*o.contPct/100},minTof,tof:newTof,total,prof,air:clb.d+crz.a+des.d};
  if(Math.abs(newTof-tof)<0.5)break;tof=newTof}
 R.taxi=o.taxiMin*5+o.apuMin*1.5;R.block=R.tof+R.taxi;R.zfw=o.zfw;R.ramp=R.tow+R.taxi;
 const Lm=o.limits;
 if(R.tow>o.mtow)W.err.push(`TOW ${Math.round(R.tow)} kg above the limit ${o.mtow} kg — reduce payload or fuel`);
 if(R.lw>o.mlw)W.err.push(`Landing weight ${Math.round(R.lw)} kg above the limit ${o.mlw} kg`);
 if(R.zfw>Lm.MZFW)W.err.push(`ZFW ${Math.round(R.zfw)} kg above MZFW ${Lm.MZFW} kg`);
 if(R.block>5318)W.err.push(`Block fuel ${Math.round(R.block)} kg above the usable fuel capacity (5318 kg)`);
 if(R.ramp>Lm.MRW)W.err.push(`Ramp weight ${Math.round(R.ramp)} kg above MRW ${Lm.MRW} kg`);
 if(W.altMin)W.warn.push("Alternate fuel raised to the AOM recommended minimum of 400 kg");
 // nav log: profile position -> time, fuel, FL
 const at=xx=>{ if(xx<=R.clb.g){const k=R.clb.g?xx/R.clb.g:1;return {t:1+R.clb.t*k,f:28+R.clb.f*k,fl:depFL+(fl-depFL)*k,ph:"CLB"}}
  const xd=total-R.des.g;if(xx>=xd){const k=R.des.g?(xx-xd)/R.des.g:1;return {t:1+R.clb.t+R.crz.t+R.des.t*k,f:28+R.clb.f+R.crz.f+R.des.f*k,fl:fl-(fl-arrFL)*k,ph:"DES"}}
  let p=R.prof[0];for(const q of R.prof){if(q.x<=xx)p=q;else break}const dt=(xx-p.x)/p.gs*60;return {t:1+R.clb.t+p.t+dt,f:28+R.clb.f+p.f+p.ff*dt/60,fl,ph:"CRZ"}};
 const pts=[];let cum=0;const marks=[{x:R.clb.g,w:"-TOC-",a:""},{x:total-R.des.g,w:"-TOD-",a:""}];
 const legs=[];L.forEach(l=>{cum+=l.dist;legs.push({x:cum,w:l.wpt||"",a:l.awy||"",wind:l.wind||0})});
 const all=[...legs.map(l=>({...l,k:1})),...marks.map(mk=>({...mk,k:0}))].sort((a,b)=>a.x-b.x||a.k-b.k);
 let px=0,pt=1,pf=28;all.forEach(p=>{const s=at(p.x);const tasNow=p.x<=R.clb.g?tasOf(R.clb.kias||200,s.fl):p.x>=total-R.des.g?tasOf(250,s.fl):(R.prof.find(q=>q.x>=p.x-10)||R.prof[R.prof.length-1]||{tas:0}).tas;
  pts.push({wpt:p.w,awy:p.a,fl:Math.round(s.fl/10)*10,ph:s.ph,leg:p.x-px,dst:total-p.x,lt:s.t-pt,at:s.t,efob:R.tof-s.f+(p.x>=total-0.01?22:0)*0,wind:windAt(p.x-0.1),tas:tasNow,gs:p.x-px>0&&s.t-pt>0?(p.x-px)/((s.t-pt)/60):0});px=p.x;pt=s.t;pf=s.f});
 R.nav=pts;R.err=W.err;R.warn=W.warn;return R}
/* ---- state ---- */
let S;try{S=JSON.parse(localStorage.getItem("q4ofp")||"null")}catch(e){S=null}
const S0=()=>({flt:"",date:"",reg:0,dep:"DAAG",arr:"DAOO",altSel:"A",altnDist:"",altnWind:0,legs:[],fl:"",isa:0,mode:"HSC",climb:"I",desc:"I",rpm:"900",bleed:"NORM",ice:false,contPct:5,finMin:30,extra:0,taxiMin:12,apuMin:0,zfwSrc:"ls",zfw:"",rtow:"",rlw:"",std:"",sta:""});
if(!S)S=S0();
const save=()=>{try{localStorage.setItem("q4ofp",JSON.stringify(S))}catch(e){}};
const n=v=>{const x=parseFloat(String(v).replace(",","."));return isFinite(x)?x:0};
const omc=()=>D().omc;
const apByIata=c=>{const O=omc();const k=O.iata[c];return k?O.airports[k]:null};
const apOf=icao=>omc().airports[icao]||null;
const iataOf=icao=>{const a=apOf(icao);return a?a.iata:""};
function routeOf(){const O=omc();return O.routes.find(r=>r.dep===iataOf(S.dep)&&r.arr===iataOf(S.arr))||null}
function defaultsFromRoute(){const r=routeOf();if(!r)return;
 S.legs=[{wpt:S.arr,awy:"DCT",dist:r.dist,wind:0}];const a=S.altSel==="B"?{c:r.altB,d:r.altBDist}:{c:r.altA,d:r.altADist};S.altn=(apByIata(a.c)||{}).icao||a.c;S.altnDist=a.d;
 const mx=maxFL(r.dist);S.fl=String(Math.min(mx,250))}
function maxFL(dist){ // AOM 5.3.1 (Type I climb, HSC, Type I descent), ISA column
 const t=[[50,50],[75,80],[100,120],[125,140],[150,180],[175,200],[200,210],[250,240],[300,250]];let f=50;for(const [d,v] of t)if(dist>=d)f=v;return f}
function inputs(){
 const p=H().pack(),wb=p.wb,ls=H().lsCalc?H().lsCalc():null;
 const zfw=S.zfwSrc==="ls"&&ls&&ls.ezfw>15000?ls.ezfw:n(S.zfw)||((wb.fleet[S.reg]||wb.fleet[0]).dow+7000);
 const dep=apOf(S.dep)||{},arr=apOf(S.arr)||{},alt=apOf(S.altn)||{};
 return {legs:(S.legs||[]).map(l=>({wpt:l.wpt,awy:l.awy,dist:n(l.dist),wind:n(l.wind)})),fl:n(S.fl)||200,isa:n(S.isa),mode:S.mode,climb:S.climb,desc:S.desc,rpm:S.rpm,bleed:S.bleed,ice:!!S.ice,
  depElev:dep.elev||0,arrElev:arr.elev||0,altnElev:alt.elev||0,altnDist:n(S.altnDist),altnWind:n(S.altnWind),contPct:n(S.contPct),finMin:n(S.finMin)||30,extra:n(S.extra),taxiMin:n(S.taxiMin),apuMin:n(S.apuMin),zfw,
  mtow:Math.min(wb.limits.MTOW,n(S.rtow)||wb.limits.MTOW),mlw:Math.min(wb.limits.MLW,n(S.rlw)||wb.limits.MLW),limits:wb.limits,dow:(wb.fleet[S.reg]||wb.fleet[0]).dow,ls}}
/* ---- UI ---- */
function page(){
 const h=H();const p=h.pack();
 if(!p){h.render(h.crumbs([["OFP"]])+`<h2>Operational flight plan</h2>`+h.locked("The OFP"));return}
 if(!p.ofp){h.render(h.crumbs([["OFP"]])+`<h2>Operational flight plan</h2><div class="lockBox"><div class="bigIcon">⬆️</div><h3>New: OFP</h3><p>Enter the crew password once more to update the manuals on this device.</p>${h.unlockForm()}</div>`);return}
 const O=omc(),esc=h.esc,wb=p.wb;
 const apOpts=sel=>Object.values(O.airports).sort((a,b)=>a.name.localeCompare(b.name)).map(a=>`<option value="${a.icao}" ${a.icao===sel?"selected":""}>${a.icao} ${a.iata?"/"+a.iata:""} ${esc(a.name)}</option>`).join("");
 const r=routeOf();
 if(!S.legs||!S.legs.length)defaultsFromRoute();
 const I=(k,v,ph,ex="")=>`<input class="ofpIn" data-k="${k}" value="${esc(v==null?"":v)}" placeholder="${esc(ph||"")}" ${ex}>`;
 const Sel=(k,opts,v)=>`<select class="ofpIn" data-k="${k}">${opts.map(([a,b])=>`<option value="${a}" ${String(v)===String(a)?"selected":""}>${esc(b)}</option>`).join("")}</select>`;
 h.render(h.crumbs([["OFP"]])+`<div class="ata">OFP · AOM CHAPTER 5 · ${esc(O.src)}</div><h2>Operational flight plan</h2>
 <div class="ofp"><div class="ofpTop"><b>DOMESTIC AIRLINES</b><span>OPERATIONAL FLIGHT PLAN</span><i>TRAINING ONLY</i></div>
 <div class="ofpGrid">
  <label>FLT ${I("flt",S.flt,"DAH1101")}</label><label>DATE ${I("date",S.date,"14DEC26")}</label>
  <label>A/C ${Sel("reg",wb.fleet.map((f,i)=>[i,f.reg]),S.reg)}</label><label>STD ${I("std",S.std,"0800")}</label>
  <label>DEP <select class="ofpIn" data-k="dep">${apOpts(S.dep)}</select></label>
  <label>DEST <select class="ofpIn" data-k="arr">${apOpts(S.arr)}</select></label>
 </div></div>
 ${r?`<div class="tip">OM C (Q400 sector): ${esc(r.dep)}–${esc(r.arr)} <b>${r.dist} NM</b> · take-off alternate <b>${esc(r.tkoAlt)}</b> ${r.tkoAltDist} NM · en route ${esc(r.enr)} · destination alternates <b>A ${esc(r.altA)}</b> ${r.altADist} NM / <b>B ${esc(r.altB)}</b> ${r.altBDist} NM${r.note?" · "+esc(r.note):""}</div>`:`<div class="tip warnTip">This city pair is not in the OM C Q400 table: type the route and alternate distances yourself.</div>`}
 <h3 class="qh">Destination alternate</h3>
 <div class="zones">
  <label class="zone wide"><span>Alternate</span>${r?Sel("altSel",[["A",`A · ${r.altA} (${r.altADist} NM)`],["B",`B · ${r.altB} (${r.altBDist} NM)`],["X","Other"]],S.altSel):""}<select class="ofpIn" data-k="altn">${apOpts(S.altn)}</select></label>
  <label class="zone wide"><span>Alternate distance NM</span>${I("altnDist",S.altnDist,"0",'inputmode="decimal"')}</label>
  <label class="zone wide"><span>Alternate wind kt <small>+ tail / − head</small></span>${I("altnWind",S.altnWind,"0",'inputmode="decimal"')}</label>
 </div>
 <h3 class="qh">Route <small>waypoints, airways, distances, wind component (+ tail / − head)</small></h3>
 <div class="legT"><div class="legH"><span>AWY</span><span>TO WPT</span><span>DIST NM</span><span>WIND kt</span><span></span></div>
 ${(S.legs||[]).map((l,i)=>`<div class="legR"><input class="legIn" data-i="${i}" data-f="awy" value="${esc(l.awy||"")}" placeholder="DCT"><input class="legIn" data-i="${i}" data-f="wpt" value="${esc(l.wpt||"")}" placeholder="WPT"><input class="legIn" data-i="${i}" data-f="dist" value="${esc(l.dist||"")}" inputmode="decimal"><input class="legIn" data-i="${i}" data-f="wind" value="${esc(l.wind||"")}" placeholder="0" inputmode="decimal"><button class="legDel" data-i="${i}" title="Remove">✕</button></div>`).join("")}
 <div class="btnRow"><button class="btn ghost sm" id="legAdd">+ Add waypoint</button><button class="btn ghost sm" id="legReset">Reset to OM C distance</button><span class="legSum" id="legSum"></span></div></div>
 <h3 class="qh">Flight level and technique</h3>
 <div class="zones">
  <label class="zone wide"><span>Cruise FL</span>${I("fl",S.fl,"200",'inputmode="numeric"')}<small id="flHint"></small></label>
  <label class="zone wide"><span>ISA deviation °C</span>${I("isa",S.isa,"0",'inputmode="decimal"')}</label>
  <label class="zone wide"><span>Cruise</span>${Sel("mode",[["HSC","HSC high speed"],["ISC","ISC intermediate"],["LRC","LRC long range"],["MCR","MCR max cruise"]],S.mode)}</label>
  <label class="zone wide"><span>Climb</span>${Sel("climb",[["I","Type I (high speed)"],["II","Type II"],["III","Type III (low speed)"]],S.climb)}</label>
  <label class="zone wide"><span>Descent</span>${Sel("desc",[["I","Type I (high speed)"],["II","Type II"],["III","Type III"],["IV","Type IV"],["V","Type V"]],S.desc)}</label>
  <label class="zone wide"><span>Climb RPM · bleed</span><div class="pair">${Sel("rpm",[["900","900"],["850","850"]],S.rpm)}${Sel("bleed",[["NORM","NORM"],["MIN","MIN"]],S.bleed)}</div></label>
  <label class="zone wide chkZ"><span><input type="checkbox" class="ofpIn" data-k="ice" ${S.ice?"checked":""}> Ice protection ON</span><small>AOM corrections</small></label>
 </div>
 <h3 class="qh">Fuel policy and weights</h3>
 <div class="zones">
  <label class="zone wide"><span>Contingency %</span>${I("contPct",S.contPct,"5",'inputmode="decimal"')}<small>min 5 min holding at destination</small></label>
  <label class="zone wide"><span>Final reserve min</span>${I("finMin",S.finMin,"30",'inputmode="numeric"')}<small>holding 1500 ft above alternate</small></label>
  <label class="zone wide"><span>Extra fuel kg</span>${I("extra",S.extra,"0",'inputmode="decimal"')}</label>
  <label class="zone wide"><span>Taxi min · APU min</span><div class="pair">${I("taxiMin",S.taxiMin,"12",'inputmode="numeric"')}${I("apuMin",S.apuMin,"0",'inputmode="numeric"')}</div><small>5 kg/min · 1.5 kg/min</small></label>
  <label class="zone wide"><span>ZFW</span>${Sel("zfwSrc",[["ls","from the loadsheet (EZFW)"],["man","typed"]],S.zfwSrc)}${S.zfwSrc==="man"?I("zfw",S.zfw,"23000",'inputmode="numeric"'):""}</label>
  <label class="zone wide"><span>RTOW · RLW <small>optional</small></span><div class="pair">${I("rtow",S.rtow,String(wb.limits.MTOW),'inputmode="numeric"')}${I("rlw",S.rlw,String(wb.limits.MLW),'inputmode="numeric"')}</div></label>
 </div>
 <div id="ofpOut"></div>
 <div class="btnRow"><button class="btn" id="ofpPrint">🖨 Print OFP</button><button class="btn ghost" id="ofpToLs">⇢ Send TOF / TRIP / TAXI to the loadsheet</button><button class="btn ghost" id="ofpReset">Reset</button></div>
 <p class="src">Fuel from AOM chapter 5 tables (climb, cruise, descent, holding, alternate planning) with the AOM allowances: take-off 1 min / 28 kg, approach and landing 2 min / 22 kg, taxi 5 kg/min, APU 1.5 kg/min. Winds are typed by the crew; the climb and descent ground distances are corrected with the same wind. Training tool only — never for dispatch.</p>`);
 const q=s=>document.querySelector(s);
 document.querySelectorAll(".ofpIn").forEach(e=>{const f=()=>{const k=e.dataset.k,v=e.type==="checkbox"?e.checked:e.value;S[k]=v;
  if(k==="dep"||k==="arr"){S.legs=[];S.altSel="A";defaultsFromRoute();save();page();return}
  if(k==="altSel"){const rr=routeOf();if(rr&&v!=="X"){const a=v==="B"?{c:rr.altB,d:rr.altBDist}:{c:rr.altA,d:rr.altADist};S.altn=(apByIata(a.c)||{}).icao||a.c;S.altnDist=a.d}save();page();return}
  if(k==="zfwSrc"){save();page();return}
  save();out()};e.oninput=f;e.onchange=f});
 document.querySelectorAll(".legIn").forEach(e=>e.oninput=()=>{S.legs[+e.dataset.i][e.dataset.f]=e.value;save();out()});
 document.querySelectorAll(".legDel").forEach(b=>b.onclick=()=>{S.legs.splice(+b.dataset.i,1);save();page()});
 q("#legAdd").onclick=()=>{S.legs.splice(Math.max(0,S.legs.length-1),0,{awy:"",wpt:"",dist:"",wind:""});save();page()};
 q("#legReset").onclick=()=>{S.legs=[];defaultsFromRoute();save();page()};
 q("#ofpReset").onclick=()=>{S=S0();save();page()};
 q("#ofpToLs").onclick=()=>{const R=plan(inputs());if(!R||R.err&&R.err.length&&!R.tof)return;h.lsSet({tof:String(Math.round(R.tof)),trip:String(Math.round(R.trip)),taxi:String(Math.round(R.taxi)),flt:S.flt,from:S.dep,to:S.arr,date:S.date});q("#ofpToLs").textContent="✓ Sent to the loadsheet";};
 q("#ofpPrint").onclick=()=>{const R=plan(inputs());h.printHTML(doc(R,inputs()))};
 out();
}
function out(){
 const h=H(),esc=h.esc,o=inputs(),R=plan(o),box=document.getElementById("ofpOut");if(!box)return;
 const tot=o.legs.reduce((a,l)=>a+l.dist,0),r=routeOf();
 const ls=document.getElementById("legSum");if(ls)ls.innerHTML=`Total ${Math.round(tot)} NM${r?` · OM C ${r.dist} NM`+(Math.abs(tot-r.dist)>2?' <b class="bad">≠</b>':" ✓"):""}`;
 const fh=document.getElementById("flHint");if(fh)fh.textContent=`AOM 5.3.1 max initial FL for ${Math.round(tot)} NM ≈ FL${maxFL(tot)} (ISA)`;
 if(!R.tof){box.innerHTML=`<div class="lsRes">${(R.err||[]).map(e=>`<div class="lsErr">✗ ${esc(e)}</div>`).join("")}</div>`;return}
 box.innerHTML=`<div class="lsRes">${R.err.map(e=>`<div class="lsErr">✗ ${esc(e)}</div>`).join("")}${R.warn.map(e=>`<div class="lsWarn">⚠ ${esc(e)}</div>`).join("")}${R.err.length?"":'<div class="lsOk">✓ Within weight and fuel capacity limits</div>'}</div>
 <details class="docPrev" open><summary>📄 OFP (A4 preview)</summary><div class="docScroll">${doc(R,o)}</div></details>`}
function doc(R,o){
 const h=H(),esc=h.esc;if(!R||!R.tof)return `<div class="lsDoc"><pre>NO PLAN — CORRECT THE ERRORS</pre></div>`;
 const up=s=>String(s||"").toUpperCase(),Lp=(s,k)=>{s=String(s);return s.length>=k?s.slice(0,k):s+" ".repeat(k-s.length)},Rp=(s,k)=>{s=String(s);return s.length>=k?s:" ".repeat(k-s.length)+s};
 const n0=v=>String(Math.round(v)),wb=h.pack().wb,ac=wb.fleet[S.reg]||wb.fleet[0],r=routeOf();
 const avgW=o.legs.reduce((a,l)=>a+l.wind*l.dist,0)/Math.max(1,R.total);const wTxt=w=>(w>=0?"P":"M")+String(Math.abs(Math.round(w))).padStart(3,"0");
 const pld=o.ls&&S.zfwSrc==="ls"?o.ls.epld:R.zfw-o.dow,dow=o.ls&&S.zfwSrc==="ls"?o.ls.dow:o.dow;
 const route=[S.dep,...o.legs.flatMap(l=>[l.awy||"DCT",l.wpt]).slice(0,-1),S.arr].join(" ");
 const lines=[
 "D O M E S T I C   A I R L I N E S   OPERATIONAL FLIGHT PLAN",
 "TRAINING ONLY - NOT FOR DISPATCH",
 "",
 `${Lp("OFP 1",8)}${Lp(up(S.flt)||"DAH0000",10)}${Lp(up(S.date),10)}${Lp(S.dep+"-"+S.arr,11)}ALTN ${Lp(S.altn||"----",6)}${Lp(ac.reg.replace("-",""),7)}DH8D`,
 `STD ${Lp(up(S.std)||"----",6)}STA ${Lp(S.std&&/^\d{4}$/.test(S.std)?(()=>{const m=toMin(S.std.slice(0,2)+":"+S.std.slice(2))+o.taxiMin+R.tripT+5;return String(Math.floor(m/60)%24).padStart(2,"0")+String(Math.round(m%60)).padStart(2,"0")})():"----",6)}FL${o.fl}  ${o.mode}  CLB ${o.climb}  DES ${o.desc}  ISA${o.isa>=0?"+":""}${o.isa}  AVG WIND ${wTxt(avgW)}`,
 `GND DIST ${n0(R.total)} NM   AIR DIST ${n0(R.air)} NM   BLEED ${o.bleed}  ${o.ice?"ICE PROT ON":"ICE PROT OFF"}`,
 "-".repeat(78),
 `${Lp("FUEL",22)}${Rp("TIME",6)}${Rp("FUEL",8)}`,
 `${Lp("TRIP      "+S.arr,22)}${Rp(hm(R.tripT),6)}${Rp(n0(R.trip),8)}`,
 `${Lp("CONT      "+(R.cont.by5?"5MIN HOLD":o.contPct+"%"),22)}${Rp(hm(R.cont.t),6)}${Rp(n0(R.cont.f),8)}`,
 `${Lp("ALTN      "+(S.altn||"----")+(o.altnDist?" "+n0(o.altnDist)+"NM":""),22)}${Rp(hm(R.alt.t),6)}${Rp(n0(R.alt.f),8)}${R.alt.fl?"   FL"+R.alt.fl:""}`,
 `${Lp("FINRES    "+o.finMin+"MIN",22)}${Rp(hm(R.fin.t),6)}${Rp(n0(R.fin.f),8)}`,
 `${Lp("MIN TOF",22)}${Rp(hm(R.tripT+R.cont.t+R.alt.t+R.fin.t),6)}${Rp(n0(R.minTof),8)}`,
 `${Lp("EXTRA",22)}${Rp(hm(o.extra/((R.fin.ff)||900)*60),6)}${Rp(n0(o.extra),8)}`,
 `${Lp("TOF",22)}${Rp(hm(R.tripT+R.cont.t+R.alt.t+R.fin.t+o.extra/((R.fin.ff)||900)*60),6)}${Rp(n0(R.tof),8)}`,
 `${Lp("TAXI      "+o.taxiMin+"MIN"+(o.apuMin?" APU "+o.apuMin:""),22)}${Rp("",6)}${Rp(n0(R.taxi),8)}`,
 `${Lp("BLOCK",22)}${Rp("",6)}${Rp(n0(R.block),8)}     PIC EXTRA ______   FINAL BLOCK ______`,
 "-".repeat(78),
 `${Lp("",8)}${Rp("EST",8)}${Rp("MAX",8)}${Rp("MARGIN",9)}`,
 `${Lp("DOW",8)}${Rp(n0(dow),8)}`,
 `${Lp("PLD",8)}${Rp(n0(pld),8)}`,
 `${Lp("ZFW",8)}${Rp(n0(R.zfw),8)}${Rp(wb.limits.MZFW,8)}${Rp(n0(wb.limits.MZFW-R.zfw),9)}`,
 `${Lp("TOW",8)}${Rp(n0(R.tow),8)}${Rp(o.mtow,8)}${Rp(n0(o.mtow-R.tow),9)}`,
 `${Lp("LDW",8)}${Rp(n0(R.lw),8)}${Rp(o.mlw,8)}${Rp(n0(o.mlw-R.lw),9)}`,
 "-".repeat(78),
 ...wrap("ROUTE "+route,78),
 r?`TKOF ALTN ${(apByIata(r.tkoAlt)||{}).icao||r.tkoAlt} ${r.tkoAltDist}NM   ENR ${r.enr}   DEST ALTN A ${r.altA} ${r.altADist} / B ${r.altB} ${r.altBDist}`:"",
 `CLB ${hm(R.clb.t)} ${n0(R.clb.g)}NM ${n0(R.clb.f)}KG   CRZ ${hm(R.crz.t)} ${n0(R.crz.g)}NM ${n0(R.crz.f)}KG   DES ${hm(R.des.t)} ${n0(R.des.g)}NM ${n0(R.des.f)}KG`,
 R.crz.first?`CRZ FL${o.fl}: IAS ${n0(R.crz.first[0])} KT  TAS ${n0(R.crz.first[2])} KT  TRQ ${R.crz.first[1].toFixed(1)}%  FF ${n0(R.crz.first[3])} KG/H (START OF CRUISE)`:"",
 "-".repeat(78),
 "NAV LOG",
 `${Lp("AWY",7)}${Lp("WPT",8)}${Rp("FL",4)}${Rp("WIND",6)}${Rp("TAS",5)}${Rp("GS",5)}${Rp("DIST",6)}${Rp("DSTR",6)}${Rp("LEG",6)}${Rp("ACC",6)}${Rp("ETO",6)}${Rp("ATO",6)}${Rp("EFOB",6)}${Rp("AFOB",6)}`,
 `${Lp("",7)}${Lp(S.dep,8)}${Rp("",4)}${Rp("",6)}${Rp("",5)}${Rp("",5)}${Rp("",6)}${Rp(n0(R.total),6)}${Rp("",6)}${Rp("00:00",6)}${Rp("____",6)}${Rp("____",6)}${Rp(n0(R.tof),6)}${Rp("____",6)}`,
 ...R.nav.map(p=>`${Lp(p.awy,7)}${Lp(p.wpt,8)}${Rp(p.fl,4)}${Rp(p.wpt.startsWith("-")?"":wTxt(p.wind),6)}${Rp(n0(p.tas),5)}${Rp(p.gs?n0(p.gs):"",5)}${Rp(n0(p.leg),6)}${Rp(n0(p.dst),6)}${Rp(hm(p.lt),6)}${Rp(hm(p.at),6)}${Rp("____",6)}${Rp("____",6)}${Rp(n0(p.efob),6)}${Rp("____",6)}`),
 `${Lp("",15)}ARRIVAL INCL. APPROACH AND LANDING   TRIP ${hm(R.tripT)}  ${n0(R.trip)} KG   LDG FOB ${n0(R.tof-R.trip)} KG`,
 "",
 "PIC ________________     DISPATCH ________________     FUEL ON BOARD ______"];
 return `<div class="lsDoc ofpDoc"><pre>${esc(lines.filter(x=>x!==undefined).join("\n"))}</pre></div>`}
function wrap(t,k){const o=[];let c="";t.split(" ").forEach(w=>{if((c+" "+w).trim().length>k){o.push(c);c=w}else c=(c+" "+w).trim()});if(c)o.push(c);return o}
window.Q4OFP={route(h){if(h==="ofp"){page();return true}return false},plan,inputs:()=>inputs(),_test:{climbT,cruiseT,descT,holdT,altnTable}};
})();
