/* Q400 STATION — OPT (On-board Performance Tool) for the DHC-8 Q400, Domestic Airlines.
   Layout modelled on the crew's iPad OPT: TKO Dispatch · LDG Dispatch · LDG Enroute · WGT & Balance,
   ARPT Info, Add Airport, NOTAM, MEL, CDL, Send Output.
   Data (encrypted pack): AOM 4.10 torque (Tables 1/1a), AOM 4.1.2 ASDA/TODA mass limits and wind/slope corrections,
   AOM 4.4.3 landing distances and wind/slope corrections, AOM 4.5 speeds, AOM 4.11 CDL, AOM 4.12 MEL supplements,
   airport base (company Boeing OPT database, 2019) + OM C. Training only — not for dispatch. */
(function(){
const H=()=>Q4S._h, PK=()=>H().pack(), P=()=>{const p=PK();return p&&p.opt};
const ld=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k)||"null");return v==null?d:v}catch(e){return d}};
const sv=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const D0=()=>({tab:"tko",wb:"setup",set:{lineup:"90",atm:"ON"},mel:[],cdl:[],
 tko:{ap:"",rwy:"",ix:"",cond:"DRY",wind:"",oat:"",qnh:"1013",flap:"OPT",bleed:"OFF",ai:"OFF",tow:""},
 ldg:{ap:"",rwy:"",cond:"DRY",wind:"",oat:"",qnh:"1013",flap:"15",ga:"10",ai:"OFF",lw:""}});
let O=ld("q4opt2",null);{const d=D0();if(!O)O=d;else{for(const k in d)if(O[k]==null)O[k]=d[k];O.tko=Object.assign(d.tko,O.tko);O.ldg=Object.assign(d.ldg,O.ldg);O.set=Object.assign(d.set,O.set)}}
let UA=ld("q4apt",{}),NT=ld("q4notam",[]);
const save=()=>sv("q4opt2",O);
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const n=v=>{const x=parseFloat(String(v==null?"":v).replace(",","."));return isFinite(x)?x:NaN};
const nz=v=>{const x=n(v);return isNaN(x)?0:x};
const kg=v=>isFinite(v)?Math.round(v).toLocaleString("fr-FR"):"—";
const f1=(x,d=1)=>x==null||!isFinite(x)?"—":x.toFixed(d);
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];

/* ================= ENGINE (AOM data; same methods as the crew tool) ================= */
function TQ(bleed){const d=P();if(!d._t1){d._t1={};d.T.forEach(r=>d._t1[r[0]]=r[1]);d._t1a={};for(const k in d.tq1a)d._t1a[+k]=d.tq1a[k]}return bleed?d._t1a:d._t1}
function tableAt(oat,pa,bleed){if(pa<0)pa=0;if(pa>10000||oat>50||oat<-20)return null;let r0=Math.floor(oat/2)*2,r1=r0+2;if(r0<-20){r0=-20;r1=-18}if(r1>50){r1=50;r0=48}
 const fo=(oat-r0)/(r1-r0),c0=Math.floor(pa/1000),c1=Math.min(c0+1,10),fp=(pa-c0*1000)/1000;let sum=0,ws=0;const T=TQ(bleed);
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
function maxRunwayOat(mass,pa,asda,toda,fl,dT){for(let o=50;o>=-25;o--){const L=limitAt(o+dT,pa,asda,toda,fl);if(L!==null&&L>=mass)return o}return null}
function ldgDist(flap,mass,pa){const t=P().LDG[flap];if(!t)return null;if(mass>t.maxmass)return"MAX";if(pa>10000)return null;const row=t.rows.find(r=>r.mass>=mass);if(!row)return null;const ci=t.cols.findIndex(c=>c>=Math.max(pa,0));if(ci<0)return null;return row.d[ci]}
const seg=(arr,x)=>{if(x<=arr[0])return[0,0,0];const L=arr.length-1;if(x>=arr[L])return[L,L,0];let i=0;while(arr[i+1]<x)i++;return[i,i+1,(x-arr[i])/(arr[i+1]-arr[i])]};
/* AOM 4.1.2.1 Tables 1–3A: declared ASDA/TODA → corrected for wind (−10…+20 kt) and slope (−2…+2 %) */
function corDist(kind,fl,decl,hw,slope){const C=P().cor,T=C.T[kind+fl];if(!T||decl<1000)return null;
 const k=decl>2900?decl/2900:1,d=Math.min(decl,2900),i=Math.min(Math.floor((d-1000)/25),T.length-2),fr=(d-T[i][0])/25;
 const [w0,w1,fw]=seg(C.winds,Math.min(hw,20)),[s0,s1,fs]=seg(C.slopes,slope);
 const cell=(r,w,s)=>{const v=T[r][1+w*5+s];return v==null?3000:v};
 let sum=0;for(const [r,wr] of [[i,1-fr],[i+1,fr]])for(const [w,ww] of [[w0,1-fw],[w1,fw]])for(const [s,ws] of [[s0,1-fs],[s1,fs]])sum+=wr*ww*ws*cell(r,w,s);
 return sum*k}
/* AOM 4.4.3.2 Tables 1–1b: unfactored landing distance corrected for wind and slope (ratio method) */
function ldCor(fl,D,hw,slope){const C=P().ldc,T=C.T[fl];if(!T)return D;const [w0,w1,fw]=seg(C.winds,Math.min(hw,20)),[s0,s1,fs]=seg(C.slopes,slope);
 const ratio=(ri,w,s)=>{const col=1+w*5+s;if(T[ri][col]!=null)return T[ri][col]/T[ri][0];for(let k=1;k<T.length;k++){for(const j of [ri-k,ri+k])if(T[j]&&T[j][col]!=null)return T[j][col]/T[j][0]}return 1};
 const d=Math.min(Math.max(D,T[0][0]),T[T.length-1][0]),i=Math.min(Math.floor((d-T[0][0])/25),T.length-2),fr=(d-T[i][0])/25;
 let r=0;for(const [ri,wr] of [[i,1-fr],[i+1,fr]])for(const [w,ww] of [[w0,1-fw],[w1,fw]])for(const [s,ws] of [[s0,1-fs],[s1,fs]])r+=wr*ww*ws*ratio(ri,w,s);return D*r}
const card=m=>P().CARDS.find(c=>c.kg>m);

/* ================= AIRPORTS ================= */
function omc(){const p=PK();return p&&p.ofp&&p.ofp.omc?p.ofp.omc.airports:{}}
function AP(code){code=(code||"").toUpperCase().trim();if(!code)return null;if(UA[code])return Object.assign({user:1},UA[code]);const db=P().apt[code];if(db)return db;
 const o=omc()[code];if(o&&o.rwy)return{i:o.iata||"",n:o.name,c:o.name,k:"DZA",e:o.elev,omc:1,r:[{id:"RWY",tora:o.rwy,toda:o.rwy,asda:o.rwy,lda:o.rwy,w:0,sl:0,sll:0,p:"Runway length from OM C (no runway data in the airport base)."}]};return null}
function apList(){const s=new Set([...Object.keys(UA),...Object.keys(P().apt),...Object.keys(omc()).filter(k=>omc()[k].rwy)]);return [...s].sort((a,b)=>(b.startsWith("DA")-a.startsWith("DA"))||a.localeCompare(b))}
const hdgOf=id=>{const m=/^(\d{1,2})/.exec(id||"");return m?(+m[1])*10:null};
function rwyOf(ap,id){if(!ap)return null;return ap.r.find(r=>r.id===id)||ap.r[0]}
function notamsFor(code,id){const t=new Date().toISOString().slice(0,10);return NT.filter(x=>x.ap===code&&(x.rwy===id||x.rwy==="ALL")&&(!x.to||x.to>=t)&&(!x.from||x.from<=t))}
function windOf(str,rwy){str=String(str||"").trim().toUpperCase();if(!str)return{hw:0,xw:0,txt:"CALM"};let m;
 if((m=/^(\d{3})\s*[\/ ]\s*(\d{1,3})/.exec(str))){const h=hdgOf(rwy&&rwy.id);if(h==null)return{err:"Runway heading unknown — enter the wind component (H10 / T5)"};const a=(+m[1]-h)*Math.PI/180,s=+m[2];
  return{hw:s*Math.cos(a),xw:s*Math.sin(a),txt:`${m[1]}/${m[2]}`}}
 if((m=/^([HT])\s*(\d{1,2})$/.exec(str)))return{hw:(m[1]==="H"?1:-1)*+m[2],xw:0,txt:str};
 if((m=/^([+-]?\d{1,2})$/.exec(str)))return{hw:+m[1],xw:0,txt:(+m[1]>=0?"H":"T")+Math.abs(+m[1])};
 return{err:"Wind format: 270/15 · H10 · T5"}}
const pressAlt=(elev,qnh)=>nz(elev)+(1013.25-(n(qnh)||1013.25))*27;

/* ================= MEL / CDL ================= */
const melSel=()=>P().mel.filter(m=>O.mel.includes(m.id)),cdlSel=()=>P().cdl.filter(c=>O.cdl.includes(c.id));
function cfgEffects(){const M=melSel(),C=cdlSel();return{
 asda:f=>M.reduce((a,m)=>a*(m.asda?m.asda[f]:1),1), dist:M.reduce((a,m)=>a+(m.dist||0),0), dry:M.some(m=>m.dry), xw:Math.min(32,...M.filter(m=>m.xw).map(m=>m.xw)),
 ldaF:f=>M.reduce((a,m)=>a*(m.ldaF||(m.ldaFf?m.ldaFf[f]:1)||1),1), ldInc:f=>M.reduce((a,m)=>a*(1+(m.ldInc||(m.ldIncf?m.ldIncf[f]:0)||0)),1)-1,
 block:M.filter(m=>m.block), info:[...M.filter(m=>m.info),...C.filter(c=>c.info||c.vmax||c.bw)], noIce:C.some(c=>c.noIce),
 kg:Math.min(450,C.reduce((a,c)=>a+(c.kg||0),0)), M,C}}

/* ================= LOADSHEET LINK ================= */
const LSR=()=>{const h=H();return h.lsCalc?h.lsCalc():null};
const STRUCT=()=>P().MAX;

/* ================= TAKE-OFF ================= */
function calcTko(){const T=O.tko,ap=AP(T.ap),rw=rwyOf(ap,T.rwy),res={err:[],warn:[],info:[]};
 if(!ap){res.err.push("Select an airport (ARPT).");return res}if(!rw){res.err.push("Select a runway.");return res}
 const E=cfgEffects(),R=LSR(),M=STRUCT();res.ap=ap;res.rw=rw;
 const oat=n(T.oat),qnh=n(T.qnh);if(isNaN(oat))res.err.push("Enter OAT.");if(isNaN(qnh))res.err.push("Enter QNH.");
 const w=windOf(T.wind,rw);if(w.err)res.err.push(w.err);
 const tow=n(T.tow)||(R&&R.etow)||NaN;if(!(tow>10000))res.err.push("Enter take-off weight (or fill WGT & Balance).");
 E.block.forEach(m=>res.err.push(`MEL ${m.id}: ${m.note}`));
 if(res.err.length)return res;
 /* distances: NOTAM → intersection → line-up → MEL */
 let tora=rw.tora,toda=rw.toda,asda=rw.asda;const nt=notamsFor(T.ap,rw.id);res.nt=nt;
 for(const x of nt){if(x.closed){res.err.push(`NOTAM: runway ${rw.id} closed.`);return res}if(x.tora)tora=Math.min(tora,+x.tora);if(x.toda)toda=Math.min(toda,+x.toda);if(x.asda)asda=Math.min(asda,+x.asda)}
 const ix=(rw.ix||[]).find(i=>i.n===T.ix);if(ix){tora-=ix.d;toda-=ix.d;asda-=ix.d}
 const lu=P().lineup[O.set.lineup];if(lu){tora-=lu[0];toda-=lu[0];asda-=lu[1]}
 if(E.dist){toda-=E.dist;asda-=E.dist}
 Object.assign(res,{tora,toda,asda,ix,lu,w,oat,qnh,tow});
 const pa=pressAlt(ap.e,qnh),isa=15-1.98*pa/1000,cap=isa+35,slope=rw.sl||0,bleed=T.bleed==="ON",dT=bleed?11:0;res.pa=pa;res.cap=cap;res.slope=slope;
 if(w.hw<-10)res.err.push(`Tailwind ${f1(-w.hw,0)} kt > 10 kt (AFM 2.3.3).`);
 if(Math.abs(w.xw)>E.xw)res.err.push(`Crosswind ${f1(Math.abs(w.xw),0)} kt > ${E.xw} kt${E.xw<32?" (MEL 32-50-1)":" (AFM 2.3.4)"}.`);
 if(Math.abs(slope)>2)res.err.push(`Runway slope ${slope} % outside ±2 % (AFM 2.3.2).`);
 if(E.dry&&T.cond!=="DRY")res.err.push("MEL 32-50-1: dry runway only.");
 if(T.ai==="ON"&&E.noIce)res.err.push("CDL 30-1/30-2: flight into known icing not permitted.");
 if(oat>50||oat>cap+0.01)res.err.push(`OAT above limit (50 °C or ISA+35 = ${f1(cap,0)} °C).`);
 if(rw.g)res.warn.push("Gravel/unpaved runway: AFM Suppl. 25/26 — not covered by the OPT.");
 if(res.err.length)return res;
 const fls=T.flap==="OPT"?["5","10","15"]:[T.flap];res.fl={};
 for(const f of fls){const ca=corDist("ASDA",f,asda,w.hw,slope),ct=corDist("TODA",f,toda,w.hw,slope);if(ca==null||ct==null){res.fl[f]={err:"Runway too short for the tables (< 1000 m)."};continue}
  const cas=ca*E.asda(f),lim=limitAt(oat+dT,pa,cas,ct,f),perf=lim==null?null:lim-E.kg,mtow=perf==null?null:Math.min(M.tow,perf);
  const x={f,ca,cas,ct,lim,perf,mtow,ok:mtow!=null&&tow<=mtow};
  if(x.ok){const ro=maxRunwayOat(tow+E.kg,pa,cas,ct,f,dT),normal=tableAt(oat,pa,bleed);x.rwyOat=ro;x.normal=normal;
   if(O.set.atm==="ON"&&ro!=null){const lim2=Math.min(cap,ro,50),a=Math.floor(lim2),t=Math.max(a,oat),tq=tableAt(t,pa,bleed);x.t=t;x.tqA=tq;x.why=a<oat?"OAT":lim2===ro?"RWY/WT":lim2===50?"50 °C":"ISA+35";
    x.tq=tq==null||normal==null?null:Math.max(tq,0.9*normal);x.floor=tq!=null&&normal!=null&&0.9*normal>=tq}
   else{x.t=oat;x.tq=normal;x.why="ATM OFF"}
   const c=card(tow);if(c){const v=c.to[f];x.v={v1:T.cond==="WET"?v[0]-8:v[0],vr:v[0],v2:v[1],vfri:v[2],vcl:c.vcl,lb:c.lb}}else x.err="Weight above speed card.";}
  res.fl[f]=x}
 const okF=Object.values(res.fl).filter(x=>x.ok&&x.tq!=null);
 res.best=okF.length?okF.reduce((a,b)=>(b.t>a.t||(b.t===a.t&&b.mtow>a.mtow))?b:a):null;
 if(!res.best){const lims=Object.values(res.fl).filter(x=>x.mtow!=null);res.err.push(lims.length?`TOW ${kg(tow)} kg above performance limit (max ${kg(Math.max(...lims.map(x=>x.mtow)))} kg).`:`Outside the AOM 4.1.2.2 mass-limit tables at ${f1(oat+dT,0)} °C${bleed?" (OAT +11 °C, BLEED ON)":""} and PA ${Math.round(pa)} ft — take-off not covered.`)}
 if(T.cond==="WET")res.info.push("WET: V1 = VR − 8 kt (crew tool method).");
 if(bleed)res.info.push("BLEED ON: mass limits entered at OAT +11 °C, torque AOM 4.10 Table 1a (AOM 4.12.2).");
 if(T.ai==="ON")res.info.push("Ice protection ON: no take-off correction (AOM 4.1); use icing speeds / REF SPEEDS INCR as required.");
 if(lu)res.info.push(`Line-up allowance ${O.set.lineup}° applied: TODA/TORA −${lu[0]} m, ASDA −${lu[1]} m (AOM 1.9.2).`);
 if(asda>2900||toda>2900)res.info.push("Runway longer than 2900 m: tables used at 2900 m (conservative).");
 E.M.forEach(m=>res.info.push(`MEL ${m.id} ${m.t}: ${m.note}`));E.C.forEach(c=>res.info.push(`CDL ${c.id} ${c.t}: ${c.note}`));
 if(rw.ob&&rw.ob.length)res.warn.push(`${rw.ob.length} obstacle(s) listed for this runway — not checked by the OPT (net gradient: AOM 4.2).`);
 return res}

/* ================= LANDING ================= */
function calcLdg(mode){const L=O.ldg,ap=AP(L.ap),rw=rwyOf(ap,L.rwy),res={err:[],warn:[],info:[],mode};
 if(!ap){res.err.push("Select an airport (ARPT).");return res}if(!rw){res.err.push("Select a runway.");return res}
 const E=cfgEffects(),R=LSR(),M=STRUCT();res.ap=ap;res.rw=rw;
 const qnh=n(L.qnh);if(isNaN(qnh))res.err.push("Enter QNH.");const w=windOf(L.wind,rw);if(w.err)res.err.push(w.err);
 const lw=n(L.lw)||(R&&R.elaw)||NaN;if(!(lw>10000))res.err.push("Enter landing weight (or fill WGT & Balance).");
 E.block.forEach(m=>res.err.push(`MEL ${m.id}: ${m.note}`));if(res.err.length)return res;
 let lda=rw.lda;const nt=notamsFor(L.ap,rw.id);res.nt=nt;for(const x of nt){if(x.closed){res.err.push(`NOTAM: runway ${rw.id} closed.`);return res}if(x.lda)lda=Math.min(lda,+x.lda)}
 const pa=pressAlt(ap.e,qnh),slope=rw.sll||0,f=L.flap,wet=L.cond==="WET";Object.assign(res,{lda,pa,w,lw,slope,f});
 if(w.hw<-10)res.err.push(`Tailwind ${f1(-w.hw,0)} kt > 10 kt (AFM 2.3.3).`);
 if(Math.abs(w.xw)>E.xw)res.err.push(`Crosswind ${f1(Math.abs(w.xw),0)} kt > ${E.xw} kt.`);
 if(E.dry&&wet)res.err.push("MEL 32-50-1: dry runway only.");
 if(L.ai==="ON"&&E.noIce)res.err.push("CDL 30-1/30-2: flight into known icing not permitted.");
 if(lw>M.lw)res.err.push(`LW ${kg(lw)} kg above MLW ${kg(M.lw)} kg.`);
 const D=ldgDist(f,lw,pa);if(D==="MAX"){res.err.push("Weight above landing table.");return res}if(D==null){res.err.push("Outside landing table.");return res}
 if(res.err.length)return res;
 const Dc=ldCor(f,D,w.hw,slope),inc=E.ldInc(f),dispF=E.ldaF(f);
 res.D=D;res.Dc=Dc;res.inc=inc;
 res.disp=Dc*1.43*(wet?1.15:1)/dispF;res.act=Dc*(1+inc)*(wet?1.15:1)*1.15;
 const req=mode==="disp"?res.disp:res.act;res.req=req;res.margin=lda-req;
 if(req>lda)res.err.push(`Required ${kg(req)} m > LDA ${kg(lda)} m.`);
 /* maximum landing weight for the runway (dispatch rule) */
 const t=P().LDG[f];let mx=null;for(const r of t.rows){const d=ldgDist(f,r.mass,pa);if(typeof d!=="number")break;const q=ldCor(f,d,w.hw,slope)*1.43*(wet?1.15:1)/dispF;if(q<=lda)mx=r.mass;else break}
 res.mlwRwy=mx==null?null:Math.min(M.lw,mx-E.kg);
 const c=card(lw);if(c)res.v={vref:c.vref[f],vga:c.vga[L.ga],lb:c.lb};
 if(mode==="disp")res.info.push("Dispatch: unfactored distance (wind/slope corrected) × 1.43"+(wet?" × 1.15 WET":"")+(dispF<1?` ÷ ${f1(dispF,2)} MEL`:"")+" ≤ LDA (AOM 4.4.2).");
 else res.info.push("Actual landing: unfactored distance (wind/slope corrected)"+(inc?` + ${f1(inc*100,0)} % MEL`:"")+(wet?" × 1.15 WET":"")+" × 1.15 operational factor (AOM 4.4.3).");
 if(L.ai==="ON")res.info.push("Icing: use INCR REF SPEEDS (AOM 4.5) — distances not corrected by the OPT.");
 if(w.hw>20)res.info.push("Headwind above 20 kt: corrections limited to 20 kt.");
 E.M.forEach(m=>res.info.push(`MEL ${m.id} ${m.t}: ${m.note}`));E.C.forEach(c=>res.info.push(`CDL ${c.id} ${c.t}: ${c.note}`));
 return res}

/* ================= UI ================= */
const PF_="<span class=\"o2pf\">PERFORMANCE - </span>",TITLE={tko:PF_+"TAKEOFF",disp:PF_+"LANDING - DISPATCH",enr:PF_+"LANDING - ENROUTE",wb:PF_+"WT AND BAL"};
let LAST=null;
function shell(body){const R=LSR(),reg=R&&R.ac?R.ac.reg:"Q400",fleet=H().fleet?H().fleet():[],L=H().ls();
 return `<div class="opt2">
 <div class="o2top"><a class="o2home" href="#home" title="Back to Q400 STATION">⌂ Q400 STATION</a><div class="o2title">${TITLE[O.tab]}</div><div class="o2icons"><button class="o2ic" data-m="menu" title="Airports / NOTAM list">☰</button><button class="o2ic" data-m="settings" title="Settings">⚙</button></div></div>
 <div class="o2prof"><span>PROFILE</span><select id="o2reg">${fleet.map((f,i)=>`<option value="${i}" ${+L.reg===i?"selected":""}>${esc(f.reg)}</option>`).join("")}</select><em>DHC-8-402 · PW150A</em></div>
 ${O.tab==="wb"?"":`<div class="o2bar"><button data-m="info">ARPT Info</button><button data-m="add">Add Airport</button><button data-m="notam">NOTAM</button><button data-m="mel" class="${O.mel.length?"on":""}">MEL${O.mel.length?" ("+O.mel.length+")":""}</button><button data-m="cdl" class="${O.cdl.length?"on":""}">CDL${O.cdl.length?" ("+O.cdl.length+")":""}</button><button data-m="out">Send Output</button></div>`}
 <div class="o2body">${body}</div>
 <div class="o2tabs">${[["tko","TKO Dispatch"],["disp","LDG Dispatch"],["enr","LDG Enroute"],["wb","WGT &amp; Balance"]].map(([k,l])=>`<button data-tab="${k}" class="${O.tab===k?"on":""}">${l}</button>`).join("")}</div>
 <div class="o2modal hidden" id="o2modal"></div><datalist id="o2aps">${apList().map(c=>{const a=AP(c);return `<option value="${c}">${esc(a?(a.c||a.n):"")}</option>`}).join("")}</datalist></div>`}
const inp=(sec,k,ph,ex="")=>`<input class="o2in" data-s="${sec}" data-k="${k}" value="${esc(O[sec][k])}" placeholder="${ph}" ${ex}>`;
const sel=(sec,k,opts)=>`<select class="o2in" data-s="${sec}" data-k="${k}">${opts.map(o=>{const [v,l]=Array.isArray(o)?o:[o,o];return `<option value="${v}" ${String(O[sec][k])===String(v)?"selected":""}>${l}</option>`}).join("")}</select>`;
function rwySel(sec){const ap=AP(O[sec].ap);return `<select class="o2in" data-s="${sec}" data-k="rwy">${ap?ap.r.map(r=>`<option value="${esc(r.id)}" ${O[sec].rwy===r.id?"selected":""}>${esc(r.id)} · ${kg(sec==="ldg"?r.lda:r.tora)} m</option>`).join(""):`<option value="">RUNWAYS</option>`}</select>`}
function ixSel(){const ap=AP(O.tko.ap),rw=rwyOf(ap,O.tko.rwy);const l=rw&&rw.ix||[];return `<select class="o2in" data-s="tko" data-k="ix"><option value="">FULL LENGTH</option>${l.map(i=>`<option value="${esc(i.n)}" ${O.tko.ix===i.n?"selected":""}>${esc(i.n)} (−${i.d} m)</option>`).join("")}</select>`}
const row=(lab,ctl,unit="")=>`<label class="o2row"><span>${lab}</span>${ctl}${unit?`<i>${unit}</i>`:""}</label>`;
function cfgTxt(){const a=[];if(O.mel.length)a.push("MEL "+O.mel.join(", "));if(O.cdl.length)a.push("CDL "+O.cdl.join(", "));return a.length?a.join(" · "):"NORMAL"}
function tkoPage(){const R=LSR(),def=R&&R.etow?Math.round(R.etow):"";
 return `<div class="o2grid">
 <div class="o2col">${row("ARPT",inp("tko","ap","ARPT SEARCH",'list="o2aps" autocapitalize="characters" spellcheck="false"'))}${row("RWY",rwySel("tko"))}${row("INTX",ixSel())}${row("COND",sel("tko","cond",["DRY","WET"]))}${row("WIND",inp("tko","wind","270/15 · H10 · T5",'autocapitalize="characters"'))}${row("OAT",inp("tko","oat","°C",'inputmode="decimal"'))}${row("QNH",inp("tko","qnh","hPa",'inputmode="decimal"'))}</div>
 <div class="o2col">${row("RTG",sel("tko","bleed",[["OFF","NTOP · BLEED OFF"],["ON","NTOP · BLEED ON"]]))}${row("ATM",`<select class="o2in" data-set="atm"><option ${O.set.atm==="ON"?"selected":""}>ON</option><option ${O.set.atm==="OFF"?"selected":""}>OFF</option></select>`)}${row("FLAP",sel("tko","flap",[["OPT","OPT (best)"],"5","10","15"]))}${row("A/C",`<button class="o2pick" data-m="mel">${esc(cfgTxt())}</button>`)}${row("A/I",sel("tko","ai",[["OFF","ENG/AIRFRAME OFF"],["ON","ICE PROTECTION ON"]]))}</div>
 <div class="o2col o2w">${row("Takeoff Weight",inp("tko","tow",def?String(def):"KG",'inputmode="numeric"'),"kg")}${row("CG (%MAC)",`<input class="o2in" disabled value="${R&&R.paxN?f1(R.tmac):""}" placeholder="from W&amp;B">`)}<div class="o2hint">${def?`W&amp;B: ETOW ${kg(def)} kg — leave empty to use it`:"Fill WGT &amp; Balance or enter the weight"}</div><button class="o2calc" id="o2calc">Calculate</button></div>
 </div><div id="o2out" class="o2out"></div>`}
function ldgPage(){const R=LSR(),def=R&&R.elaw?Math.round(R.elaw):"";
 return `<div class="o2grid">
 <div class="o2col">${row("ARPT",inp("ldg","ap","ARPT SEARCH",'list="o2aps" autocapitalize="characters" spellcheck="false"'))}${row("RWY",rwySel("ldg"))}${row("COND",sel("ldg","cond",["DRY","WET"]))}${row("WIND",inp("ldg","wind","270/15 · H10 · T5",'autocapitalize="characters"'))}${row("OAT",inp("ldg","oat","°C",'inputmode="decimal"'))}${row("QNH",inp("ldg","qnh","hPa",'inputmode="decimal"'))}</div>
 <div class="o2col">${row("FLAP",sel("ldg","flap",["10","15","35"]))}${row("GA FLAP",sel("ldg","ga",["5","10","15"]))}${row("A/C",`<button class="o2pick" data-m="mel">${esc(cfgTxt())}</button>`)}${row("A/I",sel("ldg","ai",[["OFF","ICE PROTECTION OFF"],["ON","ICE PROTECTION ON"]]))}</div>
 <div class="o2col o2w">${row("Landing Weight",inp("ldg","lw",def?String(def):"KG",'inputmode="numeric"'),"kg")}<div class="o2hint">${def?`W&amp;B: ELAW ${kg(def)} kg — leave empty to use it`:"Fill WGT &amp; Balance or enter the weight"}</div><button class="o2calc" id="o2calc">Calculate</button></div>
 </div><div id="o2out" class="o2out"></div>`}
const tile=(l,v,u,cls="")=>`<div class="o2t ${cls}"><b>${l}</b><span>${v}${u?`<small>${u}</small>`:""}</span></div>`;
const msgs=r=>r.err.map(e=>`<div class="o2err">${esc(e)}</div>`).join("")+r.warn.map(e=>`<div class="o2warn">${esc(e)}</div>`).join("")+(r.info.length?`<div class="o2notes">${r.info.map(e=>`<div>• ${esc(e)}</div>`).join("")}</div>`:"");
function tkoOut(r){if(!r.fl||!r.best){LAST={kind:"tko",r};return msgs(r)}const b=r.best,v=b.v||{},T=O.tko,w=r.w;
 const xs=w.xw?` ${f1(Math.abs(w.xw),0)}${w.xw>0?"R":"L"}`:"";
 let h=`<div class="o2res"><div class="o2tiles">${tile("FLAPS",b.f,"°","hl")}${tile(O.set.atm==="ON"?"ASSUMED TEMP":"OAT",b.t,"°C","hl")}${tile("TORQUE",f1(b.tq),"%","big")}${tile("V1",v.v1||"—","kt")}${tile("VR",v.vr||"—","kt")}${tile("V2",v.v2||"—","kt")}${tile("VFRI",v.vfri||"—","kt")}${tile("VCLIMB",v.vcl||"—","kt")}</div>`;
 h+=`<div class="o2tiles">${tile("MAX TOW (PERF)",kg(b.mtow),"kg")}${tile("ACTUAL TOW",kg(r.tow),"kg")}${tile("MARGIN",kg(b.mtow-r.tow),"kg",b.mtow-r.tow<0?"bad":"ok")}${tile("RWY LIMIT OAT",b.rwyOat==null?"—":b.rwyOat,"°C")}</div>`;
 h+=`<pre class="o2pre">${esc(tkoText(r))}</pre>`;
 if(Object.keys(r.fl).length>1)h+=`<table class="o2tb"><tr><th>FLAP</th><th>ASDA cor</th><th>TODA cor</th><th>MAX TOW</th><th>ATM</th><th>TQ</th></tr>${Object.values(r.fl).map(x=>`<tr class="${x===b?"sel":""}"><td>${x.f}</td><td>${kg(x.cas)}</td><td>${kg(x.ct)}</td><td>${kg(x.mtow)}</td><td>${x.t!=null?x.t+" °C":"—"}</td><td>${x.tq!=null?f1(x.tq):"—"}</td></tr>`).join("")}</table>`;
 if(b.floor)h+=`<div class="o2warn">90 % floor applied: torque = 0.9 × normal torque ${f1(b.normal)} % (ATM limited to a 10 % reduction).</div>`;
 LAST={kind:"tko",r};return h+msgs(r)+`</div>`}
function tkoText(r){const b=r.best,v=b.v||{},T=O.tko,w=r.w,R=LSR();const L=[];const p=(a,b2)=>L.push(a.padEnd(18)+b2);
 L.push(`Q400 OPT  TAKEOFF   ${(R&&R.ac?R.ac.reg:"")}   ${new Date().toISOString().slice(0,16).replace("T"," ")}Z`);
 p("ARPT/RWY",`${T.ap.toUpperCase()}/${r.rw.id}${r.ix?" INTX "+r.ix.n:""}  ELEV ${r.ap.e} FT  PA ${Math.round(r.pa)} FT`);
 p("TORA/TODA/ASDA",`${kg(r.tora)}/${kg(r.toda)}/${kg(r.asda)} M  SLOPE ${r.slope}%`);
 p("COND/WIND",`${T.cond}  ${w.txt}  ${w.hw>=0?"HW":"TW"} ${f1(Math.abs(w.hw),0)}${w.xw?"  XW "+f1(Math.abs(w.xw),0):""} KT`);
 p("OAT/QNH",`${r.oat} C / ${r.qnh}`);
 p("CONFIG",`FLAPS ${b.f}  NTOP  BLEED ${T.bleed}  A/I ${T.ai}  ${cfgTxt()}`);
 p("ASDA/TODA COR",`${kg(b.cas)} / ${kg(b.ct)} M`);
 p("MAX TOW PERF",`${kg(b.mtow)} KG   ACT ${kg(r.tow)} KG`);
 p(O.set.atm==="ON"?"ASSUMED TEMP":"TEMP",`${b.t} C (${b.why})   TQ ${f1(b.tq)} %`);
 p("SPEEDS",`V1 ${v.v1}  VR ${v.vr}  V2 ${v.v2}  VFRI ${v.vfri}  VCLB ${v.vcl}`);
 L.push("TRAINING ONLY - NOT FOR DISPATCH");return L.join("\n")}
function ldgOut(r){if(r.req==null){LAST={kind:r.mode,r};return msgs(r)}const v=r.v||{},bad=r.margin<0;
 let h=`<div class="o2res"><div class="o2tiles">${tile("FLAPS",r.f,"°","hl")}${tile("VREF",v.vref||"—","kt","hl")}${tile("VGA",v.vga||"—","kt")}${tile(r.mode==="disp"?"REQ (DISPATCH)":"REQ (ACTUAL)",kg(r.req),"m","big "+(bad?"bad":""))}${tile("LDA",kg(r.lda),"m")}${tile("MARGIN",kg(r.margin),"m",bad?"bad":"ok")}${tile("UNFACTORED",kg(r.D),"m")}${tile("WIND/SLOPE COR",kg(r.Dc),"m")}</div>`;
 h+=`<div class="o2tiles">${tile("LANDING WEIGHT",kg(r.lw),"kg")}${tile("MAX LW (RWY)",r.mlwRwy==null?"—":kg(r.mlwRwy),"kg",r.mlwRwy!=null&&r.mlwRwy<r.lw?"bad":"")}${tile(r.mode==="disp"?"ACTUAL (INFO)":"DISPATCH (INFO)",kg(r.mode==="disp"?r.act:r.disp),"m")}</div>`;
 h+=`<pre class="o2pre">${esc(ldgText(r))}</pre>`;LAST={kind:r.mode,r};return h+msgs(r)+`</div>`}
function ldgText(r){const L0=O.ldg,v=r.v||{},R=LSR(),L=[],p=(a,b)=>L.push(a.padEnd(18)+b);
 L.push(`Q400 OPT  LANDING ${r.mode==="disp"?"DISPATCH":"ENROUTE"}   ${(R&&R.ac?R.ac.reg:"")}   ${new Date().toISOString().slice(0,16).replace("T"," ")}Z`);
 p("ARPT/RWY",`${L0.ap.toUpperCase()}/${r.rw.id}  ELEV ${r.ap.e} FT  PA ${Math.round(r.pa)} FT`);p("LDA",`${kg(r.lda)} M  SLOPE ${r.slope}%`);
 p("COND/WIND",`${L0.cond}  ${r.w.txt}  ${r.w.hw>=0?"HW":"TW"} ${f1(Math.abs(r.w.hw),0)}${r.w.xw?"  XW "+f1(Math.abs(r.w.xw),0):""} KT`);
 p("CONFIG",`FLAPS ${r.f}  GA FLAPS ${L0.ga}  A/I ${L0.ai}  ${cfgTxt()}`);p("LW",`${kg(r.lw)} KG`);
 p("DIST UNFACT/COR",`${kg(r.D)} / ${kg(r.Dc)} M`);p("REQUIRED",`${kg(r.req)} M  MARGIN ${kg(r.margin)} M`);
 p("SPEEDS",`VREF ${v.vref}  VGA ${v.vga}`);L.push("TRAINING ONLY - NOT FOR DISPATCH");return L.join("\n")}

/* ---------- WGT & BALANCE (entries copied to the loadsheet and executed) ---------- */
const pp=s=>{const t=String(s||"").split("/");return[t[0]||"",t[1]||"",t[2]||""]};
const pad=x=>{const v=Math.max(0,Math.round(nz(x)));return v<10?"0"+v:String(v)};
function wbPage(){const L=H().ls(),R=LSR(),a=pp(L.opsPax),t=pp(L.trPax),b=pp(L.opsBag),tb=pp(L.trBag);const W=O.wb;
 const sub=[["setup","SETUP"],["pax","PAX"],["cargo","CARGO"],["other","OTHER"],["fuel","FUEL"],["ls","LOADSHEET"]];
 let body="";
 if(W==="setup")body=`${row("FLIGHT",`<input class="o2in" data-l="flt" value="${esc(L.flt||"")}" placeholder="DAH1234" autocapitalize="characters">`)}${row("DATE",`<input class="o2in" data-l="date" value="${esc(L.date||"")}" placeholder="19DEC" autocapitalize="characters">`)}${row("FROM / TO",`<input class="o2in half" data-l="from" value="${esc(L.from||"")}" placeholder="DAAG" autocapitalize="characters"><input class="o2in half" data-l="to" value="${esc(L.to||"")}" placeholder="DAOO" autocapitalize="characters">`)}
  ${row("BASIC WEIGHT",`<input class="o2in" disabled value="${R?kg(R.dow):""}">`,"kg")}${row("INDEX",`<input class="o2in" disabled value="${R?f1(R.doi,2):""}">`)}<div class="o2hint">Corrected basic weight, aircraft index and kit index are saved per aircraft in the loadsheet (LOADSHEET → correction). Flight crew 2 · cabin crew 2 included in the DOW.</div>`;
 if(W==="pax")body=`<div class="o2paxh"><span></span><b>ADULT</b><b>CHD</b><b>INF</b></div>
  <div class="o2pax"><span>OPS PAX</span><input class="o2in" data-px="op0" value="${esc(a[0])}" inputmode="numeric"><input class="o2in" data-px="op1" value="${esc(a[1])}" inputmode="numeric"><input class="o2in" data-px="op2" value="${esc(a[2])}" inputmode="numeric"></div>
  <div class="o2pax"><span>TRANSIT</span><input class="o2in" data-px="tr0" value="${esc(t[0])}" inputmode="numeric"><input class="o2in" data-px="tr1" value="${esc(t[1])}" inputmode="numeric"><input class="o2in" data-px="tr2" value="${esc(t[2])}" inputmode="numeric"></div>
  ${row("WCHR",`<input class="o2in" data-l="wchr" value="${esc(L.wchr||"")}" inputmode="numeric">`)}<div class="o2hint">Adult 84 kg · child 35 kg · infant 0 kg. Seats are allocated automatically (door-seat rules) in the loadsheet.</div>${zoneTable()}`;
 if(W==="cargo")body=`<div class="o2paxh"><span></span><b>KG</b><b>PCS</b><b></b></div>
  <div class="o2pax"><span>BAGGAGE</span><input class="o2in" data-bg="op0" value="${esc(b[0])}" inputmode="numeric"><input class="o2in" data-bg="op1" value="${esc(b[1])}" inputmode="numeric"><i></i></div>
  <div class="o2pax"><span>TRANSIT BAGS</span><input class="o2in" data-bg="tr0" value="${esc(tb[0])}" inputmode="numeric"><input class="o2in" data-bg="tr1" value="${esc(tb[1])}" inputmode="numeric"><i></i></div>
  <div class="o2holds">${["5","6","7"].map(z=>`<div><b>HOLD ${z}</b><span>${kg(nz((L.bag||{})[z]))} kg</span></div>`).join("")}</div><div class="o2hint">Transit bags go to hold 7, local bags to hold 6 then 5 (loadsheet rules).</div>`;
 if(W==="other")body=`<div class="o2hint">Fixed items are in the corrected DOW: flight kit weight/index entered per aircraft in the loadsheet correction block.</div>${row("FLIGHT KIT",`<input class="o2in" disabled value="${R?kg(R.kitW||0):""}">`,"kg")}${row("RTOW (perf)",`<input class="o2in" data-l="rtow" value="${esc(L.rtow||"")}" inputmode="numeric" placeholder="from TKO Dispatch">`,"kg")}${row("RLW (perf)",`<input class="o2in" data-l="rlw" value="${esc(L.rlw||"")}" inputmode="numeric" placeholder="from LDG Dispatch">`,"kg")}<div class="o2hint">RTOW / RLW are filled automatically by TKO Dispatch and LDG Dispatch (performance-limited weights) and used by the loadsheet for the underload.</div>`;
 if(W==="fuel")body=`${row("TAKEOFF FUEL",`<input class="o2in" data-l="tof" value="${esc(L.tof||"")}" inputmode="numeric">`,"kg")}${row("TRIP FUEL",`<input class="o2in" data-l="trip" value="${esc(L.trip||"")}" inputmode="numeric">`,"kg")}${row("TAXI FUEL",`<input class="o2in" data-l="taxi" value="${esc(L.taxi||"")}" inputmode="numeric">`,"kg")}<div class="o2hint">Fuel index = 0 (manual has no fuel index table).</div>`;
 if(W==="ls")body=`<div id="o2ls" class="o2ls"></div>`;
 return `<div class="o2wb"><div class="o2sub"><button class="o2reset" id="o2wbReset">Reset W&amp;B</button>${sub.map(([k,l])=>`<button data-wb="${k}" class="${W===k?"on":""}">${l}</button>`).join("")}</div>
 <div class="o2wbg${W==="ls"?" full":""}"><div class="o2wbL">${body}</div><div class="o2wbR" id="o2lim">${limPanel()}</div></div></div>`}
function zoneTable(){const L=H().ls(),s=L.seats||{},Z={};for(const k in s){const r=parseInt(k),z=r<=1?"0a":r<=4?"0b":r<=8?"0c":r<=11?"0d":r<=15?"0e":r<=17?"0f":"0g";Z[z]=Z[z]||{a:0,c:0,i:0};const v=s[k];if(v==="c")Z[z].c++;else{Z[z].a++;if(v==="ai")Z[z].i++}}
 const zs=["0a","0b","0c","0d","0e","0f","0g"];return `<table class="o2tb"><tr><th>ZONE</th><th>ADULT</th><th>CHD</th><th>INF</th></tr>${zs.map(z=>`<tr><td>${z}</td><td>${Z[z]?Z[z].a:0}</td><td>${Z[z]?Z[z].c:0}</td><td>${Z[z]?Z[z].i:0}</td></tr>`).join("")}</table>`}
function limPanel(){const R=LSR();if(!R)return "";const M=STRUCT(),ok=!R.err.length,b=H().ls().bag||{};
 const r=(l,v,mx,bad)=>`<div class="o2lr ${bad?"bad":""}"><span>${l}</span><b>${v}</b><i>${mx}</i></div>`;
 return `<h4>Active Limits</h4>${r("ZFW",kg(R.ezfw),"max "+kg(R.mzfw),R.ezfw>R.mzfw)}${r("TOW",kg(R.etow),"max "+kg(R.mtow),R.etow>R.mtow)}${r("LW",kg(R.elaw),"max "+kg(R.mlw),R.elaw>R.mlw)}
 ${r("%MAC ZFW",f1(R.zmac),"",false)}${r("%MAC TOW",f1(R.tmac),"",false)}${r("%MAC LW",f1(R.lmac),"",false)}${r("UNDERLOAD",kg(R.under),R.limBy==="Z"?"by ZFW":R.limBy==="T"?"by TOW":"by LW",R.under<0)}
 ${r("TOB / POB",(R.adtN+R.chdN+R.infN)+" / "+(R.adtN+R.chdN+R.infN+4),R.adtN+"/"+R.chdN+"/"+R.infN,false)}${r("HOLDS 5/6/7",[b["5"],b["6"],b["7"]].map(x=>kg(nz(x))).join("/"),"kg",false)}
 <div class="${ok?"o2ok":"o2err"}">${ok?"✓ Loadsheet executed — no error":R.err.length+" loadsheet error(s)"}</div>${R.err.map(e=>`<div class="o2err">${esc(e)}</div>`).join("")}${R.warn.map(e=>`<div class="o2warn">${esc(e)}</div>`).join("")}`}
let TMR=0;
function syncLS(){const h=H(),L=h.ls();const pax=(L.opsPax||"").trim()||(L.trPax||"").trim(),bag=(L.opsBag||"").trim()||(L.trBag||"").trim();
 if(pax||bag)h.lsAuto();if(!pax)h.lsSet({seats:{},seatShort:0});if(!bag)h.lsSet({bag:{},bagPcs:"",trPcs:""})}
function wbLater(load){clearTimeout(TMR);TMR=setTimeout(()=>{if(load)syncLS();const p=$("#o2lim");if(p)p.innerHTML=limPanel();if(O.wb==="cargo"||O.wb==="pax"){const y=window.scrollY;render();window.scrollTo(0,y)}},500)}

/* ---------- modals ---------- */
function modal(title,body,right=""){const m=$("#o2modal");m.innerHTML=`<div class="o2dlg"><div class="o2dh"><button data-x>Cancel</button><b>${title}</b>${right||"<span></span>"}</div><div class="o2db">${body}</div></div>`;m.classList.remove("hidden");m.querySelector("[data-x]").onclick=closeM;m.onclick=e=>{if(e.target===m)closeM()}}
const closeM=()=>{const m=$("#o2modal");if(m){m.classList.add("hidden");m.innerHTML=""}};
const curSec=()=>O.tab==="tko"?"tko":"ldg";
function mInfo(){const s=curSec(),ap=AP(O[s].ap);if(!ap)return modal("Airport Info",`<div class="o2hint">Select an airport first.</div>`);
 const code=O[s].ap.toUpperCase();
 const rows=ap.r.map(r=>`<tr><td><b>${esc(r.id)}</b></td><td>${hdgOf(r.id)==null?"—":hdgOf(r.id)}</td><td>${kg(r.tora)}</td><td>${kg(r.toda)}</td><td>${kg(r.asda)}</td><td>${kg(r.lda)}</td><td>${r.sl}</td><td>${r.w||"—"}</td></tr>`).join("");
 const det=ap.r.map(r=>`<details><summary>RWY ${esc(r.id)}${r.ix?` · ${r.ix.length} intersection(s)`:""}${r.ob?` · ${r.ob.length} obstacle(s)`:""}</summary>${r.ix?`<div class="o2k">Intersections: ${r.ix.map(i=>`${esc(i.n)} −${i.d} m`).join(" · ")}</div>`:""}${r.ob?`<table class="o2tb"><tr><th>#</th><th>DIST (m)</th><th>HEIGHT (ft)</th></tr>${r.ob.map((o,i)=>`<tr><td>${i+1}</td><td>${kg(o[0])}</td><td>${o[1]}</td></tr>`).join("")}</table>`:""}${r.p?`<div class="o2k"><b>Take-off procedure (company base, 737):</b> ${esc(r.p)}</div>`:""}${r.eo?`<div class="o2k">${esc(r.eo)}</div>`:""}${r.p||r.eo?`<div class="o2warn">Procedure text comes from the B737 database — validate for the Q400 before use.</div>`:""}<button class="o2small" data-edit="${esc(r.id)}">Edit runway</button></details>`).join("");
 modal(`${esc(code)} ${esc(ap.i||"")}`,`<div class="o2k"><b>${esc(ap.n)}</b> · ${esc(ap.c||"")} ${esc(ap.k||"")} · elevation ${ap.e==null?"—":ap.e+" ft"}</div><div class="o2k">${ap.user?"Source: user airport (saved on this device)":ap.omc?"Source: OM C (runway length only)":"Source: "+esc(P().aptInfo)}</div>
 <table class="o2tb"><tr><th>RWY</th><th>HDG</th><th>TORA</th><th>TODA</th><th>ASDA</th><th>LDA</th><th>SLOPE %</th><th>WIDTH</th></tr>${rows}</table>${det}${ap.user?`<button class="o2small danger" id="o2delAp">Delete user airport ${esc(code)}</button>`:""}`);
 $$("[data-edit]").forEach(b=>b.onclick=()=>mAdd(code,b.dataset.edit));const d=$("#o2delAp");if(d)d.onclick=()=>{if(confirm(`Delete ${code} from this device?`)){delete UA[code];sv("q4apt",UA);closeM();render()}}}
function mAdd(code,rid){const ap=code?AP(code):null,r=ap&&rid?rwyOf(ap,rid):null;let tab="rwy";const F={code:code||"",name:ap?ap.n:"",elev:ap&&ap.e!=null?ap.e:"",id:r?r.id:"",tora:r?r.tora:"",toda:r?r.toda:"",asda:r?r.asda:"",lda:r?r.lda:"",sl:r?r.sl:"0",w:r?r.w:"",p:r?r.p||"":"",du:"m",hu:"ft",ob:r&&r.ob?r.ob.map(o=>o.slice()):[]};
 const draw=()=>{const fi=(k,l,ex="")=>`<label class="o2f"><span>${l}</span><input data-f="${k}" value="${esc(F[k])}" ${ex}></label>`;
  const body=`<div class="o2seg"><button data-t="rwy" class="${tab==="rwy"?"on":""}">Airport/Runway</button><button data-t="ob" class="${tab==="ob"?"on":""}">Obstacles</button></div>
  ${tab==="rwy"?`<div class="o2fg">${`<label class="o2f"><span>Distance Units</span><select data-f="du"><option value="m" ${F.du==="m"?"selected":""}>Meters</option><option value="ft" ${F.du==="ft"?"selected":""}>Feet</option></select></label>`}<label class="o2f"><span>Height Units</span><select data-f="hu"><option value="ft" ${F.hu==="ft"?"selected":""}>Feet</option><option value="m" ${F.hu==="m"?"selected":""}>Meters</option></select></label><label class="o2f"><span>Lineup Allowance (all runways)</span><select data-f="lu"><option value="0" ${O.set.lineup==="0"?"selected":""}>Ignore</option><option value="90" ${O.set.lineup==="90"?"selected":""}>90° entry</option><option value="180" ${O.set.lineup==="180"?"selected":""}>180° turn</option></select></label></div>
   <h5>ARPT/RWY DATA</h5><div class="o2fg">${fi("code","Airport Code",'autocapitalize="characters" maxlength="4"')}${fi("name","Airport Name")}${fi("elev","Elevation (ft)",'inputmode="numeric"')}</div>
   <div class="o2fg">${fi("id","Runway Identity",'autocapitalize="characters"')}${fi("tora",`TORA (${F.du})`,'inputmode="numeric"')}${fi("toda",`TODA (${F.du})`,'inputmode="numeric"')}${fi("asda",`ASDA (${F.du})`,'inputmode="numeric"')}${fi("sl","Slope (%)",'inputmode="decimal"')}${fi("lda",`LDA (${F.du})`,'inputmode="numeric"')}${fi("w","Width (m)",'inputmode="numeric"')}</div>
   <h5>PROCEDURE</h5><textarea data-f="p" rows="3" placeholder="Enter procedure">${esc(F.p)}</textarea>`
  :`<div class="o2hint">Distances from brake release (${F.du}), heights above runway (${F.hu}). Shown in ARPT Info; not used in the calculation.</div><div class="o2obs">${Array.from({length:Math.max(10,F.ob.length+2)},(_,i)=>`<input data-o="${i}" data-c="0" value="${F.ob[i]?F.ob[i][0]:""}" placeholder="DIST" inputmode="numeric"><input data-o="${i}" data-c="1" value="${F.ob[i]?F.ob[i][1]:""}" placeholder="HEIGHT" inputmode="numeric">`).join("")}</div>`}
  <button class="o2small" id="o2clr">Clear Inputs</button>`;
  modal("Add Airport",body,`<button id="o2saveAp">Save Airport</button>`);
  $$("#o2modal [data-t]").forEach(b=>b.onclick=()=>{grab();tab=b.dataset.t;draw()});
  $$("#o2modal [data-f]").forEach(e=>e.onchange=()=>{grab();if(e.dataset.f==="du"||e.dataset.f==="hu")draw()});
  $("#o2clr").onclick=()=>{for(const k of ["code","name","elev","id","tora","toda","asda","lda","w","p"])F[k]="";F.sl="0";F.ob=[];draw()};
  $("#o2saveAp").onclick=()=>{grab();const c=String(F.code).toUpperCase().trim();if(!/^[A-Z0-9]{3,4}$/.test(c))return alert("Airport code: 4 letters (ICAO).");
   const k=F.du==="ft"?0.3048:1,hk=F.hu==="m"?3.28084:1,id=String(F.id).toUpperCase().trim();if(!id)return alert("Runway identity required.");
   const R={id,tora:Math.round(nz(F.tora)*k),toda:Math.round(nz(F.toda||F.tora)*k),asda:Math.round(nz(F.asda||F.tora)*k),lda:Math.round(nz(F.lda||F.tora)*k),sl:nz(F.sl),sll:nz(F.sl),w:Math.round(nz(F.w)),p:F.p,user:1};
   if(!(R.tora>=800))return alert("TORA required (≥ 800 m).");if(Math.abs(R.sl)>2&&!confirm("Slope outside ±2 % (not approved). Save anyway?"))return;
   const ob=F.ob.filter(o=>o&&o[0]!==""&&o[1]!=="").map(o=>[Math.round(nz(o[0])*k),Math.round(nz(o[1])*hk)]);if(ob.length)R.ob=ob;
   const base=UA[c]||JSON.parse(JSON.stringify(AP(c)||{i:"",n:F.name,c:F.name,k:"",e:nz(F.elev),r:[]}));base.n=F.name||base.n;base.e=nz(F.elev);base.r=base.r.filter(x=>x.id!==id);base.r.push(R);base.r.sort((a,b)=>a.id.localeCompare(b.id));
   if(r&&r.ix&&r.id===id)R.ix=r.ix;delete base.user;UA[c]=base;sv("q4apt",UA);const s=curSec();O[s].ap=c;O[s].rwy=id;save();closeM();render()}};
 const grab=()=>{$$("#o2modal [data-f]").forEach(e=>{if(e.dataset.f==="lu"){O.set.lineup=e.value;save()}else F[e.dataset.f]=e.value});$$("#o2modal [data-o]").forEach(e=>{const i=+e.dataset.o;F.ob[i]=F.ob[i]||["",""];F.ob[i][+e.dataset.c]=e.value})};
 draw()}
function mNotam(){const s=curSec(),code=(O[s].ap||"").toUpperCase(),ap=AP(code);if(!ap)return modal("NOTAM",`<div class="o2hint">Select an airport first.</div>`);
 const list=NT.filter(x=>x.ap===code);const today=new Date().toISOString().slice(0,10);
 modal(`NOTAM ${esc(code)}`,`<div class="o2hint">Temporary runway changes. Reduced distances replace the declared ones while the NOTAM is valid.</div>
 ${list.length?`<table class="o2tb"><tr><th>RWY</th><th>FROM</th><th>TO</th><th>CHANGE</th><th></th></tr>${list.map(x=>`<tr><td>${esc(x.rwy)}</td><td>${x.from||""}</td><td>${x.to||""}</td><td>${x.closed?"CLOSED":["tora","toda","asda","lda"].filter(k=>x[k]).map(k=>k.toUpperCase()+" "+x[k]).join(" ")}${x.ref?" · "+esc(x.ref):""}</td><td><button class="o2small danger" data-del="${x.t}">✕</button></td></tr>`).join("")}</table>`:`<div class="o2k">No NOTAM for ${esc(code)}.</div>`}
 <h5>NEW NOTAM</h5><div class="o2fg"><label class="o2f"><span>Runway</span><select id="nR"><option value="ALL">ALL</option>${ap.r.map(r=>`<option ${r.id===O[s].rwy?"selected":""}>${esc(r.id)}</option>`).join("")}</select></label><label class="o2f"><span>Reference</span><input id="nRef" placeholder="A1234/26"></label><label class="o2f"><span>From</span><input id="nF" type="date" value="${today}"></label><label class="o2f"><span>To</span><input id="nT" type="date"></label>
 <label class="o2f"><span>TORA (m)</span><input id="nTora" inputmode="numeric"></label><label class="o2f"><span>TODA (m)</span><input id="nToda" inputmode="numeric"></label><label class="o2f"><span>ASDA (m)</span><input id="nAsda" inputmode="numeric"></label><label class="o2f"><span>LDA (m)</span><input id="nLda" inputmode="numeric"></label><label class="o2f chk"><input id="nC" type="checkbox"> Runway closed</label></div>`,`<button id="nSave">Save</button>`);
 $$("[data-del]").forEach(b=>b.onclick=()=>{NT=NT.filter(x=>String(x.t)!==b.dataset.del);sv("q4notam",NT);mNotam()});
 $("#nSave").onclick=()=>{const v=id=>$("#"+id).value.trim();const x={t:Date.now(),ap:code,rwy:v("nR"),ref:v("nRef"),from:v("nF"),to:v("nT"),tora:v("nTora"),toda:v("nToda"),asda:v("nAsda"),lda:v("nLda"),closed:$("#nC").checked};
  if(!x.closed&&!x.tora&&!x.toda&&!x.asda&&!x.lda)return alert("Enter a reduced distance or tick 'closed'.");NT.push(x);sv("q4notam",NT);mNotam()}}
function mList(kind){const L=P()[kind],chs=[...new Set(L.map(x=>x.ch))].sort(),A=P().ata,selA=O[kind];let ch=null;
 const draw=()=>{const body=ch==null?`<div class="o2k">${kind==="mel"?"Q400 MEL items with an AFM performance supplement (MELP, AOM 4.12)":"Q400 CDL items affecting performance (AOM 4.11, AFM Suppl. 41)"}</div>${chs.map(c=>{const k=L.filter(x=>x.ch===c&&selA.includes(x.id)).length;return `<button class="o2li" data-ch="${c}"><span>${c} ${esc(A[c]||"")}</span><i>${k?k+" selected":""} ›</i></button>`}).join("")}`
   :`<button class="o2li back" data-ch="">‹ Chapters</button>${L.filter(x=>x.ch===ch).map(x=>`<label class="o2li it"><input type="checkbox" data-id="${x.id}" ${selA.includes(x.id)?"checked":""}><span><b>${x.id}</b> ${esc(x.t)}<small>${esc(x.note)}${x.sup?" — "+esc(x.sup):""}</small></span></label>`).join("")}`;
  modal(kind==="mel"?"MEL - Chapters":"CDL - Chapters",body+`<button class="o2small" id="o2clrSel">Clear Selections</button>`,`<button id="o2done">Done</button>`);
  $$("#o2modal [data-ch]").forEach(b=>b.onclick=()=>{ch=b.dataset.ch||null;draw()});
  $$("#o2modal [data-id]").forEach(b=>b.onchange=()=>{const i=selA.indexOf(b.dataset.id);if(b.checked&&i<0)selA.push(b.dataset.id);if(!b.checked&&i>=0)selA.splice(i,1);save()});
  $("#o2clrSel").onclick=()=>{selA.length=0;save();draw()};$("#o2done").onclick=()=>{closeM();render()}};draw()}
function mOut(){if(!LAST||!LAST.r||(LAST.kind==="tko"?!LAST.r.best:LAST.r.req==null))return modal("Send Output",`<div class="o2hint">Calculate first.</div>`);
 const txt=LAST.kind==="tko"?tkoText(LAST.r):ldgText(LAST.r);
 modal("Send Output",`<pre class="o2pre">${esc(txt)}</pre><div class="o2btns"><button class="o2small" id="oCopy">Copy</button>${navigator.share?`<button class="o2small" id="oShare">Share</button>`:""}<button class="o2small" id="oPrint">Print</button></div>`);
 $("#oCopy").onclick=()=>{navigator.clipboard&&navigator.clipboard.writeText(txt);$("#oCopy").textContent="Copied ✓"};
 const sh=$("#oShare");if(sh)sh.onclick=()=>navigator.share({title:"Q400 OPT",text:txt}).catch(()=>{});
 $("#oPrint").onclick=()=>{H().printHTML(`<pre style="font:12px/1.35 'Courier New',monospace;white-space:pre-wrap">${esc(txt)}</pre>`)}}
function mSettings(){modal("Settings",`<div class="o2fg"><label class="o2f"><span>Line-up allowance</span><select id="sLu"><option value="0" ${O.set.lineup==="0"?"selected":""}>Ignore</option><option value="90" ${O.set.lineup==="90"?"selected":""}>90° entry (−13 / −27 m)</option><option value="180" ${O.set.lineup==="180"?"selected":""}>180° turn (−18 / −32 m)</option></select></label><label class="o2f"><span>Reduced power (ATM)</span><select id="sAtm"><option ${O.set.atm==="ON"?"selected":""}>ON</option><option ${O.set.atm==="OFF"?"selected":""}>OFF</option></select></label></div>
 <div class="o2k">Airport base: ${esc(P().aptInfo)} — ${Object.keys(P().apt).length} airports, plus OM C aerodromes. User airports on this device: ${Object.keys(UA).length}. Active NOTAM: ${NT.length}.</div>
 <div class="o2warn">Runway data dated 2019: check AIP / NOTAM before use. Training only — not for dispatch.</div><button class="o2small danger" id="sWipe">Delete user airports and NOTAM</button>`,`<button id="sOk">Done</button>`);
 $("#sOk").onclick=()=>{O.set.lineup=$("#sLu").value;O.set.atm=$("#sAtm").value;save();closeM();render()};
 $("#sWipe").onclick=()=>{if(confirm("Delete all user airports and NOTAM on this device?")){UA={};NT=[];sv("q4apt",UA);sv("q4notam",NT);closeM();render()}}}
function mMenu(){const ua=Object.keys(UA),nt=NT.length;modal("OPT",`<button class="o2li" data-go="#home"><span>⌂ Q400 STATION home</span><i>›</i></button><button class="o2li" data-go="#ls"><span>⚖ Loadsheet (station page)</span><i>›</i></button><button class="o2li" data-go="#ofp"><span>🗺 OFP</span><i>›</i></button>
 <div class="o2k">User airports: ${ua.length?ua.map(esc).join(", "):"none"} · NOTAM: ${nt}</div>`);$$("[data-go]").forEach(b=>b.onclick=()=>{closeM();location.hash=b.dataset.go})}

/* ---------- render & wiring ---------- */
function render(){const h=H(),p=PK();document.body.classList.add("optMode");
 if(!p){h.render(`<div class="opt2"><div class="o2top"><a class="o2home" href="#home">⌂ Q400 STATION</a><div class="o2title">OPT</div><span></span></div><div class="o2lock">${h.locked("The OPT")}</div></div>`);h.wireUnlock&&h.wireUnlock();return}
 if(!p.opt||!p.opt.apt){h.render(`<div class="opt2"><div class="o2top"><a class="o2home" href="#home">⌂ Q400 STATION</a><div class="o2title">OPT</div><span></span></div><div class="o2lock lockBox"><div class="bigIcon">⬆️</div><h3>New OPT data</h3><p>Enter the crew password once more to load the airport base, MEL/CDL and AOM tables.</p>${h.unlockForm()}</div></div>`);h.wireUnlock&&h.wireUnlock();return}
 if(!O.tko.ap){const f=ld("q4ofp",{});O.tko.ap=(f.dep||"DAAG").toUpperCase();O.ldg.ap=(f.arr||"DAOO").toUpperCase()}
 for(const s of ["tko","ldg"]){const ap=AP(O[s].ap);if(ap&&!ap.r.some(r=>r.id===O[s].rwy))O[s].rwy=ap.r[0].id}
 const body=O.tab==="tko"?tkoPage():O.tab==="wb"?wbPage():ldgPage();
 h.render(shell(body));wire();
 if(O.tab==="wb"&&O.wb==="ls"){const el=$("#o2ls");if(el)h.lsInto(el)}
 if(O.tab!=="wb")run(false)}
function run(push){const out=$("#o2out");if(!out)return;
 if(O.tab==="tko"){const r=calcTko();out.innerHTML=tkoOut(r);if(push&&r.best){H().lsSet({rtow:String(Math.floor(r.best.mtow)),from:O.tko.ap.toUpperCase()})}}
 else{const r=calcLdg(O.tab==="disp"?"disp":"enr");out.innerHTML=ldgOut(r);if(push&&O.tab==="disp"&&r.mlwRwy){H().lsSet({rlw:String(Math.floor(r.mlwRwy)),to:O.ldg.ap.toUpperCase()})}}}
function wire(){const root=$(".opt2");
 $$(".o2tabs [data-tab]").forEach(b=>b.onclick=()=>{O.tab=b.dataset.tab;save();render();window.scrollTo(0,0)});
 $$("[data-m]").forEach(b=>b.onclick=()=>({info:mInfo,add:()=>mAdd(),notam:mNotam,mel:()=>mList("mel"),cdl:()=>mList("cdl"),out:mOut,settings:mSettings,menu:mMenu})[b.dataset.m]());
 const reg=$("#o2reg");if(reg)reg.onchange=()=>{H().lsReg(reg.value);render()};
 $$(".o2in[data-s]").forEach(e=>{const f=()=>{const s=e.dataset.s,k=e.dataset.k;let v=e.value;if(k==="ap")v=v.toUpperCase().trim();O[s][k]=v;
   if(k==="ap"){const ap=AP(v);if(ap){O[s].rwy=ap.r[0].id;O[s].ix="";save();render();return}}if(k==="rwy"){O[s].ix="";save();render();return}save();run(false)};
  e.onchange=f;if(e.tagName==="INPUT"&&e.dataset.k!=="ap")e.oninput=()=>{O[e.dataset.s][e.dataset.k]=e.value;save()}});
 $$("[data-set]").forEach(e=>e.onchange=()=>{O.set[e.dataset.set]=e.value;save();run(false)});
 const c=$("#o2calc");if(c)c.onclick=()=>{$$(".o2in[data-s]").forEach(e=>{if(e.dataset.k!=="ap")O[e.dataset.s][e.dataset.k]=e.value});save();run(true);const o=$("#o2out");if(o)o.scrollIntoView({behavior:"smooth",block:"start"})};
 /* W&B */
 $$("[data-wb]").forEach(b=>b.onclick=()=>{O.wb=b.dataset.wb;save();render()});
 const rs=$("#o2wbReset");if(rs)rs.onclick=()=>{if(confirm("Reset passengers, baggage and fuel?")){H().lsSet({opsPax:"",trPax:"",opsBag:"",trBag:"",wchr:"",tof:"",trip:"",taxi:"",seats:{},seatShort:0,bag:{},rtow:"",rlw:""});render()}};
 $$("[data-l]").forEach(e=>e.oninput=()=>{const k=e.dataset.l;H().lsSet({[k]:e.value});wbLater(k==="wchr")});
 const comp=(attr,keyO,keyT)=>{$$(`[data-${attr}]`).forEach(e=>e.oninput=()=>{const g=p=>$$(`[data-${attr}^="${p}"]`).map(x=>x.value);const o=g("op"),t=g("tr");
   const f=v=>v.every(x=>x==="")?"":attr==="px"?v.map(pad).join("/"):`${Math.round(nz(v[0]))}/${Math.round(nz(v[1]))}`;H().lsSet({[keyO]:f(o),[keyT]:f(t)});wbLater(true)})};
 comp("px","opsPax","trPax");comp("bg","opsBag","trBag")}
window.addEventListener("hashchange",()=>{if(location.hash!=="#opt")document.body.classList.remove("optMode")});
window.Q4OPT={_cor:corDist,_ldc:ldCor,route(h){if(h==="opt"){render();return true}document.body.classList.remove("optMode");return false},_calcTko:calcTko,_calcLdg:calcLdg,_O:()=>O};
})();
