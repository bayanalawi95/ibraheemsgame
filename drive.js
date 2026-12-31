/* 🚗 ROADDRIVE — free driving (top-down, camera behind the car).
   Shared by the building game (go to work) and the store game (trip to the supermarket).
   ROADDRIVE.open({el, dir:"out"|"in", dest:"🏪", destAr:"السوبرماركت", tone, onDone({stars,hits,reds,noSig})})
   dir "out": take the car-park lift to YOUR car's floor, walk to the car, start it, use the gear (P / R / D),
              drive down the ramps, out through the barrier, and drive anywhere in the town to the destination car park.
   dir "in" : walk to your car at the destination, drive back to the building car park, go up the ramps
              to the floor you're told and park in your bay (gear on P).                                         */
(function(){
const LS="tower-carpark";
const FLAR=["الأرضي","الأوّل","الثاني","الثالث","الرابع","الخامس","السادس"];
const ARD=n=>String(n).replace(/[0-9]/g,d=>"٠١٢٣٤٥٦٧٨٩"[d]);
const CARK="tower-carcolor";const CAR_COLS=[["#1565c0","أزرق"],["#d32f2f","أحمر"],["#fafafa","أبيض"],["#212121","أسود"],["#2e7d32","أخضر"],["#fbc02d","أصفر"],["#ef6c00","برتقالي"],["#7b1fa2","بنفسجي"],["#90a4ae","فضّي"],["#ec407a","وردي"],["#d4af37","ذهبي",3],["#b9f2ff","ألماسي",6],["#00e676","نيون",12]];
const colLocked=c=>c[2]&&((window.passCount&&window.passCount())||0)<c[2];
function getCarColor(){try{const v=localStorage.getItem(CARK);return CAR_COLS.some(c=>c[0]===v)?v:"#1565c0";}catch(e){return "#1565c0";}}
/* 🅿️ 13 bays on every floor, one per apartment: P1 = 76…64, P2 = 63…51, P3 = 50…38, P4 = 37…25, P5 = 24…12, P6 = 11…1 (+2 visitor bays) */
const APTS=76,BPF=13;
function myApt(){const a=+window.__myApt;return a>=1&&a<=APTS?a:0;}
function aptFloor(a){return Math.min(6,Math.floor((APTS-a)/BPF)+1);}
function bayApt(f,idx){const a=APTS-(f-1)*BPF-idx;return a>=1?a:0;}
function aptBay(a){return APTS-a-(aptFloor(a)-1)*BPF;}
const ARDG="٠١٢٣٤٥٦٧٨٩",arN=n=>String(n).replace(/\d/g,d=>ARDG[d]);
/* 🚘 number plates: 4 numbers + 3 letters, Arabic on top and English below */
const PLT=[["أ","A"],["ب","B"],["ح","J"],["د","D"],["ر","R"],["س","S"],["ص","X"],["ط","T"],["ع","E"],["ق","G"],["ك","K"],["ل","L"],["م","Z"],["ن","N"],["هـ","H"],["و","U"],["ى","V"]];
function plateOf(seed){const r=k=>{const x=Math.sin(seed*12.9898+k*78.233)*43758.5453;return x-Math.floor(x);};return {n:String(1000+Math.floor(r(1)*9000)),l:[0,1,2].map(k=>Math.floor(r(k+2)*PLT.length))};}
const PLK="rd_plate";
function setPlate(p){try{localStorage.setItem(PLK,JSON.stringify(p));}catch(e){}return p;}
function getPlate(){try{const v=JSON.parse(localStorage.getItem(PLK)||"null");if(v&&/^\d{1,4}$/.test(v.n)&&Array.isArray(v.l)&&v.l.length===3)return v;}catch(e){}return setPlate(plateOf(Math.floor(Math.random()*99991)));}
const plateAr=p=>arN(p.n)+"  "+p.l.map(i=>PLT[i][0]).join(" "),plateEn=p=>p.n+"  "+p.l.map(i=>PLT[i][1]).join(" ");
function getFloor(){const a=myApt();if(a)return aptFloor(a);try{const v=+localStorage.getItem(LS);return v>=1&&v<=6?v:5;}catch(e){return 5;}}
function setFloor(v){v=Math.max(1,Math.min(6,+v||5));try{localStorage.setItem(LS,String(v));}catch(e){}return v;}
/* the "your car" card: tells you which car-park floor your car is on — you go there yourself in the lift */
function pickerHtml(){const f=getFloor(),a=myApt(),p=getPlate();return `<div class="cpk"><div class="cpkT">🅿️ سيّارتك في موقف السيّارات — الطابق <b class="cpkF">${FLAR[f]}</b> (<span class="cpkP">P${f}</span>)${a?` · موقف الشقّة <b>${arN(a)}</b>`:""}<small>Your car is on car-park floor P${f}${a?`, in the bay of flat ${a}`:""}. Take the lift to that floor!</small></div>
  <div class="cpkT" style="margin-top:4px">🚘 لوحة سيّارتك: <b style="background:#fff;border:2px solid #263238;border-radius:6px;padding:1px 8px;direction:ltr;display:inline-block">${plateAr(p)} · ${plateEn(p)}</b></div>
  <div class="cpkB" ${a?"hidden":""}><span>🔁 غيّر طابق الموقف:</span>${[1,2,3,4,5,6].map(n=>`<button data-pf="${n}" class="${n===f?"on":""}">P${n}</button>`).join("")}</div></div>`;}
function bindPicker(root){const r=root||document;r.querySelectorAll("[data-pf]").forEach(b=>b.onclick=()=>{const f=setFloor(+b.dataset.pf);r.querySelectorAll("[data-pf]").forEach(x=>x.classList.toggle("on",+x.dataset.pf===f));
  const F=r.querySelector(".cpkF"),Pp=r.querySelector(".cpkP"),sm=r.querySelector(".cpkT small");if(F)F.textContent=FLAR[f];if(Pp)Pp.textContent="P"+f;if(sm)sm.textContent=`Your car is on car-park floor P${f}. Take the lift to that floor!`;});}
const css=`.cpk{background:#eceff1;border-radius:14px;padding:8px 10px;margin:8px auto;max-width:520px;text-align:center}.cpkT{font-weight:800}.cpkT small{display:block;font-weight:600;color:#607d8b;font-size:12px}.cpkB{display:flex;gap:5px;justify-content:center;align-items:center;flex-wrap:wrap;margin-top:6px;font-weight:700;font-size:13px}.cpkB button{border:2px solid #b0bec5;background:#fff;border-radius:10px;padding:4px 9px;font-weight:900;cursor:pointer}.cpkB button.on{background:#1565c0;color:#fff;border-color:#1565c0}
.rdw{position:relative;max-width:min(1180px,98vw,112vh);margin:6px auto}.rdw .rdmsg{display:none!important}.gcard:has(#rdBox) .csay{display:none!important}.rdw.rdfull{position:fixed;left:0;top:0;width:100vw;height:100vh;max-width:none;margin:0;z-index:2147483000;background:#000}.rdw.rdfull .rdhud{width:100%;height:100%;border-radius:0}.rdw.rdfull .rdgl{border-radius:0}.rdw:fullscreen{width:100vw;height:100vh;max-width:none;margin:0;background:#000}.rdfullb{position:absolute;bottom:72px;right:10px;z-index:4;border:0;border-radius:12px;padding:7px 12px;font:inherit;font-weight:900;font-size:14px;background:rgba(255,255,255,.92);box-shadow:0 2px 8px #0004;cursor:pointer}.rdw.rdfull .rdfullb{background:#ffd600}.rdw canvas.rdhud{position:relative;z-index:1;width:100%;display:block;border-radius:16px;background:#7cb342;touch-action:none}.rdw.r3 canvas.rdhud{background:transparent}.rdw canvas.rdgl{position:absolute;left:0;top:0;width:100%;height:100%;border-radius:16px;display:none}.rdw.r3 canvas.rdgl{display:block}
.rdmsg,.rdboard,.rdlift,.rdtalk{z-index:3}
.rdmsg{position:absolute;top:8px;left:50%;transform:translateX(-50%);background:#263238e6;color:#fff;border-radius:12px;padding:6px 14px;font-weight:800;text-align:center;max-width:70%;pointer-events:none;font-size:16px;line-height:1.45;z-index:3}.rdmsg small{display:block;color:#b2dfdb;font-weight:600;font-size:12px}
.rdgear{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:center;margin-top:6px;direction:ltr}.rdgear b{font-size:13px;color:#455a64;margin-right:4px}
.rdgear button{border:0;border-radius:12px;min-width:68px;padding:8px 6px;font-size:24px;font-weight:900;background:#eceff1;color:#90a4ae;box-shadow:0 2px 5px #0003;cursor:pointer}.rdgear button small{display:block;font-size:11px;font-weight:700}
.rdgear button.on[data-gear="P"]{background:#c62828;color:#fff}.rdgear button.on[data-gear="R"]{background:#ef6c00;color:#fff}.rdgear button.on[data-gear="D"]{background:#2e7d32;color:#fff}
.rdctl{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;margin-top:6px;direction:ltr}.rdctl button{border:0;border-radius:12px;padding:12px 4px;font-size:20px;font-weight:900;background:#fff;box-shadow:0 2px 5px #0003;cursor:pointer;touch-action:none;user-select:none;-webkit-user-select:none}
.rdctl button small{display:block;font-size:11px;font-weight:700;color:#607d8b}.rdctl .ind.on{background:#ffb300}.rdctl .gas{background:#c8e6c9}.rdctl .brk{background:#ffcdd2}.rdctl button.down{filter:brightness(.85)}
.rdboard{position:absolute;left:50%;bottom:22%;transform:translateX(-50%);border:0;border-radius:16px;padding:12px 22px;font-size:20px;font-weight:900;background:#ffd54f;box-shadow:0 4px 14px #0006;cursor:pointer;animation:rdp 1s infinite}.rdboard small{display:block;font-size:12px;font-weight:700;color:#5d4037}@keyframes rdp{50%{transform:translateX(-50%) scale(1.06)}}
.rdkeys{text-align:center;font-size:12px;color:#607d8b;margin-top:4px}
.rdlift{position:absolute;inset:0;border-radius:16px;background:linear-gradient(#90a4ae,#607d8b);display:flex;align-items:center;justify-content:center;z-index:3}
.rlbox{background:#cfd8dc;border:6px solid #455a64;border-radius:14px;padding:12px 16px;text-align:center;max-width:92%;box-shadow:inset 0 0 0 3px #eceff1}
.rldisp{display:inline-block;background:#111;color:#ff5252;font:900 34px monospace;border-radius:8px;padding:2px 18px;min-width:80px;margin-bottom:6px;letter-spacing:2px}
.rlmsg{font-weight:800;font-size:16px;line-height:1.5;margin:4px 0 8px}.rlmsg small{display:block;color:#455a64;font-weight:600;font-size:12px}
.rlkeys{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;direction:ltr;max-width:330px;margin:0 auto}.rlkeys button{border:3px solid #78909c;border-radius:50%;width:62px;height:62px;margin:auto;font:900 18px sans-serif;background:#eceff1;cursor:pointer;box-shadow:0 2px 4px #0004}
.rlkeys button small{display:block;font-size:11px;color:#607d8b}.rlkeys button.lit{background:#fff59d;border-color:#f9a825;box-shadow:0 0 12px #ffeb3b}.rlkeys button:disabled{opacity:.6;cursor:default}
.rlok{color:#2e7d32}.rlbad{color:#c62828}
.rdw [hidden],.rdlift[hidden],.rdboard[hidden]{display:none!important}
.rdcol{display:flex;gap:6px;justify-content:center;align-items:center;flex-wrap:wrap;margin-top:6px;font-weight:800;font-size:13px;color:#455a64}.rdcol button{width:26px;height:26px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 1px #90a4ae;cursor:pointer;padding:0}.rdcol button.on{box-shadow:0 0 0 3px #ff9800;transform:scale(1.15)}#rdPlateB,#rdPlateEd button{height:auto!important;min-height:30px;border-radius:10px!important;box-shadow:none}
.rdgo{background:#ffd600!important;color:#3e2723!important;min-width:92px!important;font-size:16px!important}
.pkgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:8px;margin:8px 0}.pkgrid button{border:2px solid #e0e0e0;background:#fff;border-radius:14px;padding:8px 4px;cursor:pointer;font:inherit;font-weight:900;font-size:15px}.pkgrid button span{display:block;font-size:30px}.pkgrid button small{display:block;color:#78909c;font-size:11px;font-weight:700}.pkgrid button.on{border-color:#ff9800;background:#fff3e0}
.rdtalk{position:absolute;inset:0;border-radius:16px;background:#000a;display:flex;align-items:center;justify-content:center;z-index:4;padding:4px}
.tkbox{background:#fff;border-radius:14px;width:min(580px,98%);padding:6px 10px;box-shadow:0 6px 20px #0008;max-height:96%;overflow:auto}
.tktitle{font-weight:900;text-align:center;font-size:13px;color:#455a64;margin-bottom:2px}
.tknpc{display:flex;gap:6px;align-items:center;background:#e3f2fd;border-radius:12px;padding:4px 8px}.tke{font-size:30px}.tkar{font-size:17px;font-weight:900;line-height:1.4}.tknpc small,.tkyou small{display:block;color:#607d8b;font-size:11px;font-weight:600;line-height:1.3}
.tkspk{border:0;background:#fff;border-radius:50%;width:38px;height:38px;font-size:18px;cursor:pointer;box-shadow:0 1px 3px #0003;flex:none}
.tkyou{margin-top:5px;background:#fff8e1;border-radius:12px;padding:5px 8px;text-align:center}.tkyou b{color:#e65100}
.tkopts{display:flex;flex-wrap:wrap;gap:5px;justify-content:center;margin:4px 0}.tkopts button{border:2px solid #ffcc80;background:#fff;border-radius:12px;padding:4px 9px;font-size:14px;font-weight:800;cursor:pointer}.tkopts button.on{background:#ffe0b2;border-color:#ef6c00}
.tkline{font-size:20px;font-weight:900;margin:2px 0;line-height:1.4}.tkline .ok{color:#2e7d32;background:#c8e6c9;border-radius:6px;padding:0 3px}
.tkbtns{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin:4px 0}.tkbtns button{border:0;border-radius:14px;padding:8px 14px;font-size:16px;font-weight:900;cursor:pointer;box-shadow:0 2px 5px #0003}
.tkmic{background:#e53935;color:#fff}.tkmic.on{background:#43a047;animation:rdp2 1s infinite}@keyframes rdp2{50%{transform:scale(1.07)}}.tkhear{background:#e3f2fd}.tkok{background:#c8e6c9}
.tkheard{font-size:13px;font-weight:700;min-height:16px}.tkheard.good{color:#2e7d32}.tkheard.bad{color:#c62828}`;
let cssDone=false;function addCss(){if(cssDone)return;cssDone=true;const s=document.createElement("style");s.textContent=css;document.head.appendChild(s);}

/* ======================= maps ======================= */
const DW=760,DH=440;                         // a car-park deck
const BAYX=i=>120+60*i;                      // bay i (0..7) left x, width 60
function deckMap(f,mode,PF,o){
  const m={kind:"deck",f,W:DW,H:DH,solids:[],cars:[],zones:[],signs:[]};
  const S=(x,y,w,h,k,extra)=>m.solids.push(Object.assign({x,y,w,h,k},extra||{}));
  S(0,0,DW,20,"wall");S(0,DH-20,DW,20,"wall");S(0,0,20,DH,"wall");S(DW-20,0,20,DH,"wall");
  for(let k=0;k<=8;k+=2){S(BAYX(k)-7,100,14,14,"pillar");S(BAYX(k)-7,326,14,14,"pillar");}
  const cols=["#e53935","#fdd835","#43a047","#8e24aa","#fb8c00","#90a4ae","#6d4c41","#00897b"];
  let mine=null,target=null;const BASE=!!(o&&o.base),A=BASE?0:myApt(),own=BASE?12:A&&aptFloor(A)===f?aptBay(A):(A?-1:(mode==="out"?2:12));m.bayList=[];
  for(let idx=0;idx<BPF;idx++){const row=idx<7?0:1,i=row?idx-7:idx,bx=BAYX(i),by=row?330:20,cx=bx+30,cy=by+45,apt=bayApt(f,idx);
    if(!BASE)m.bayList.push({idx,apt,x:bx,y:by,row,mine:idx===own&&f===PF});
    if(mode==="out"&&f===PF&&idx===own){mine={x:cx,y:cy+8,h:0};continue;}
    if(mode==="in"&&f===PF&&idx===own){target={x:bx+4,y:by+4,w:52,h:82};continue;}
    if(((i*7+row*3+f*5)%9)===4)continue;                       // a few empty bays
    S(cx-15,cy-26,30,52,"car",{col:cols[(i+row*3+f)%8],plate:plateOf(f*100+idx)});}
  m.bays=true;m.mine=mine;m.target=target;
  const last=mode==="out"?f===1:false, noRamp=mode==="in"&&f===PF;
  if(BASE)m.ramp={x:640,y:120,w:100,h:200,dy:26,street:1,txt:"⬆ إلى الشارع",en:"up to the street"};
  else if(!noRamp)m.ramp={x:640,y:120,w:100,h:200,dy:mode==="out"?(last?8:-26):26,txt:mode==="out"?(last?"🚪 المخرج":`⬇ انزل إلى P${f-1}`):`⬆ اصعد إلى P${f+1}`,en:mode==="out"?(last?"EXIT":`down to P${f-1}`):`up to P${f+1}`};
  else S(640,120,100,200,"wall");
  if(m.ramp){S(640,108,100,12,"wall");S(640,320,100,12,"wall");}
  m.lift={x:0,y:180,w:20,h:60};
  m.spawnDrive={x:70,y:220,h:Math.PI/2};
  return m;}
const RD=[300,1200,2100],RW2=80,WW=2400;/* wider roads (was 70) */
/* 🏎️ the RACE TRACK in the desert (east of town, between the 1st and 2nd roads): a stadium-shaped circuit — no traffic lights, go FAST */
const TRK={C1:2700,C2:3400,CY:750,R:250,HW:75};
function onTrackXY(x,y,m){m=m||0;let d;if(x>=TRK.C1&&x<=TRK.C2)d=Math.abs(Math.abs(y-TRK.CY)-TRK.R);else{const cx=x<TRK.C1?TRK.C1:TRK.C2;d=Math.abs(Math.hypot(x-cx,y-TRK.CY)-TRK.R);}return d<TRK.HW+m;}
const inTrkBox=(x,y)=>x>2250&&x<3850&&y>280&&y<1220;
function onRoadXY(x,y){return RD.some(r=>Math.abs(x-r)<RW2||Math.abs(y-r)<RW2);}
/* 🏜️ the endless desert outside the town: dunes come from a hash of the grid cell, so they are the same every time and never end */
const DCELL=260;function dfr(n){n=Math.sin(n)*43758.5453;return n-Math.floor(n);}
function outTown(x,y,m){return x<-60-m||x>WW+60+m||y<-60-m||y>WW+60+m;}
function duneCell(i,j){const h=dfr(i*127.1+j*311.7);if(h>.42)return null;const r=40+dfr(h*91.3)*62,x=i*DCELL+60+dfr(h*13.7)*140,y=j*DCELL+60+dfr(h*57.9)*140;
  if(x>2300-r&&x<3800+r&&y>330-r&&y<1170+r)return null;/* no dunes on the race track */if(!outTown(x,y,r+40))return null;if(Math.abs(y-1650)<RW2+r+50&&x<WW+1500)return null;for(const q of RD){if(Math.abs(y-q)<RW2+r+50&&(x<0&&x>-1500||x>WW&&x<WW+1500))return null;if(Math.abs(x-q)<RW2+r+50&&(y<0&&y>-1500||y>WW&&y<WW+1500))return null;}if(x>WW+900&&x<WW+1400&&Math.abs(y-1650)<330)return null;return {x,y,rx:r,ry:r*.62,r};}
function duneHit(x,y,rr){const i0=Math.floor(x/DCELL),j0=Math.floor(y/DCELL);for(let i=i0-1;i<=i0+1;i++)for(let j=j0-1;j<=j0+1;j++){const d=duneCell(i,j);if(!d)continue;const dx=(x-d.x)/(d.rx+rr),dy=(y-d.y)/(d.ry+rr);if(dx*dx+dy*dy<1)return true;}return false;}
function gameHour(){if(typeof window.__gameHour!=="number"){try{const p={};new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Riyadh",hour:"2-digit",minute:"2-digit",hour12:false}).formatToParts(new Date()).forEach(x=>p[x.type]=x.value);window.__gameHour=((+p.hour%24)+(+p.minute)/60);}catch(e){window.__gameHour=10;}}return window.__gameHour;}
function worldMap(o){
  const m={kind:"world",W:WW,H:WW,solids:[],cars:[],zones:[],deco:[]};
  const S=(x,y,w,h,k,extra)=>m.solids.push(Object.assign({x,y,w,h,k},extra||{}));
  /* 🏜️ the town has a fence all round, with ONE gap on the east side: the desert road */
  const DY=1650,DW=1400;
  {const gapsH=RD.slice(),gapsE=RD.concat([DY]).sort((a,b)=>a-b);const run=(gaps,f)=>{let a=-40;gaps.forEach(g=>{f(a,g-RW2);a=g+RW2;});f(a,WW+40);};
    run(gapsH,(a,b)=>{if(b>a){S(a,-40,b-a,40,"fence");S(a,WW,b-a,40,"fence");}});run(gapsH,(a,b)=>{if(b>a)S(-40,a,40,b-a,"fence");});run(gapsE,(a,b)=>{if(b>a)S(WW,a,40,b-a,"fence");});}
  m.XW=Infinity;m.desert={x:WW+40,y:0,w:DW-40,h:WW,road:{y:DY,x0:RD[2]+RW2,x1:WW+1100},camp:{x:WW+1020,y:DY-120,w:240,h:240}};
  {let sd=7;const rnd=()=>(sd=(sd*9301+49297)%233280)/233280,D=m.desert;
    S(D.camp.x+40,D.camp.y+30,70,60,"tent");S(D.camp.x+150,D.camp.y+150,60,50,"tent");
    [[0,0],[200,10],[10,215],[215,200]].forEach(([dx,dy])=>S(D.camp.x+dx,D.camp.y+dy,20,20,"dpalm"));}
  /* the building car park (top-left block) with its exit tunnel and barrier */
  m.cp={x:30,y:40,w:170,h:240};
  S(30,40,170,85,"cp");S(30,215,170,65,"cp");S(30,125,90,90,"cp");
  m.tunnel={x:120,y:125,w:110,h:90};m.gate={x:208,y:125,w:8,h:90,open:0};
  /* the destination: a building with its own car park in the block between the 2nd and 3rd roads */
  m.dest={x:1450,y:1330,w:400,h:250,e:o.dest||"🏢",ar:o.destAr||""};S(1450,1330,400,250,"dest");
  m.lot={x:1450,y:1640,w:400,h:330};
  for(let i=0;i<6;i++){if(i===3)continue;S(1450+12+i*64+17,1660,30,52,"car",{col:["#e53935","#fdd835","#43a047","#8e24aa","#fb8c00","#90a4ae"][i]});}
  m.lotMine={x:1450+12+3*64+32,y:1660+34,h:0};
  /* ⛽ petrol station and 🍔 drive-thru — places where you stop and TALK */
  m.fuel={x:440,y:950,w:300,h:180,zone:{x:500,y:1030,w:180,h:80},shop:{x:450,y:958,w:70,h:44}};
  /* ⛽ the petrol station was removed (teacher asked) — 🧽 a car wash and 🏫 a school are there now */
  m.wash={zone:{x:460,y:1045,w:110,h:72},bld:{x:460,y:960,w:110,h:78}};S(460,960,110,78,"washb");m.school={lot:{x:610,y:1045,w:120,h:72},bld:{x:600,y:955,w:140,h:84}};S(600,955,140,84,"schoolb");
  m.food={x:1400,y:560,w:340,h:330,bld:{x:1510,y:600,w:200,h:170},order:{x:1425,y:770,w:70,h:80},win:{x:1425,y:630,w:70,h:80}};
  S(m.food.bld.x,m.food.bld.y,m.food.bld.w,m.food.bld.h,"food");
  /* 🔧 the garage, next to the school */
  m.garage={zone:{x:800,y:1045,w:130,h:72},bld:{x:790,y:955,w:150,h:84}};S(790,955,150,84,"bld",{e:"🔧",col:"#b0bec5"});
  const RES=[{x:770,y:935,w:190,h:200},{x:420,y:930,w:340,h:220},{x:1380,y:540,w:380,h:370},{x:RD[2]+RW2-10,y:1650-RW2-60,w:WW-RD[2]-RW2+60,h:RW2*2+120}];
  /* every place in town has its own car park: park there (gear on P) in free driving to go inside */
  const PLW=[["restaurant","🍽️","المطعم","#ffe0b2",420,385],["souq","🛒","السوبرماركت","#d1c4e9",800,385],["masjid","🕌","المسجد","#c8e6c9",420,1285],["doctor","🏥","العيادة","#f8bbd0",800,1285],
    ["pharmacy","💊","الصيدليّة","#b2dfdb",420,1905,1],["barber","💈","الحلّاق","#ffcdd2",800,1905,1],["airport","✈️","المطار","#b3e5fc",1785,385],["beach","🏖️","الشاطئ","#fff59d",420,2180,2],["park","🌳","الحديقة","#a5d6a7",1300,130,3],["metro","🚇","مترو الرياض","#b39ddb",1530,2180,2],["hotel","🏨","فندق الرياض","#ffe082",820,740]];
  m.places=PLW.map(([k,e,ar,col,x,y,up])=>{const W2=k==="airport"?230:260;let lot,bld;
    if(!up){lot={x,y,w:W2,h:110};bld={x,y:y+120,w:W2,h:k==="airport"?250:190};}
    else if(up===1){lot={x,y,w:W2,h:110};bld={x,y:y-200,w:W2,h:190};}
    else if(up===2){lot={x,y,w:W2,h:80};bld={x,y:y+90,w:W2,h:110};}
    else{lot={x,y,w:W2,h:85};bld={x,y:20,w:W2,h:110};}
    RES.push({x:Math.min(lot.x,bld.x)-20,y:Math.min(lot.y,bld.y)-20,w:W2+40,h:lot.h+bld.h+50});
    if(k!=="park"&&k!=="beach")S(bld.x,bld.y,bld.w,bld.h,"plc",{e,col,ar});else S(bld.x+bld.w/2-20,bld.y+bld.h/2-20,40,40,"plc",{e,col,ar,low:1});
    return {k,e,ar,lot,bld};});
  /* 🏙️ Riyadh landmarks: Kingdom Centre and Al Faisaliah */
  S(1300,2200,110,70,"bld",{e:"🏙️",col:"#90a4ae",lm:"kingdom",ar:"برج المملكة"});RES.push({x:1280,y:2180,w:150,h:110});
  S(1860,2205,80,80,"bld",{e:"🌐",col:"#b0bec5",lm:"faisal",ar:"برج الفيصليّة"});RES.push({x:1840,y:2185,w:120,h:120});
  m.metro={y:RD[2]+RW2+26,x0:60,x1:WW-60};
  /* town: buildings and trees in the other blocks — the grass between them is drivable */
  const I=[[0,RD[0]-RW2],[RD[0]+RW2,RD[1]-RW2],[RD[1]+RW2,RD[2]-RW2],[RD[2]+RW2,WW]];
  const B=[["🏠","#ffccbc"],["🏬","#b3e5fc"],["🏫","#fff9c4"],["🕌","#c8e6c9"],["🏥","#f8bbd0"],["⛽","#ffe0b2"],["🏪","#d1c4e9"],["🏨","#dcedc8"]];
  let seed=7;const rnd=()=>{seed=(seed*9301+49297)%233280;return seed/233280;};
  I.forEach((ix,a)=>I.forEach((iy,b)=>{
    if(a===0&&b===0)return;if(a===2&&b===2)return;
    const w=ix[1]-ix[0],h=iy[1]-iy[0];if(w<150||h<150){for(let t=0;t<2;t++)S(ix[0]+30+rnd()*(w-90),iy[0]+30+rnd()*(h-90),28,28,"tree");return;}
    const n=2+Math.floor(rnd()*2);
    for(let k=0;k<n;k++){const bw=110+rnd()*90,bh=90+rnd()*70,bx=ix[0]+40+(k%2)*(w/2)+rnd()*(w/2-bw-60),by=iy[0]+40+Math.floor(k/2)*(h/2)+rnd()*(h/2-bh-60);const t=B[Math.floor(rnd()*B.length)];if(RES.some(r=>bx+bw>r.x&&bx<r.x+r.w&&by+bh>r.y&&by<r.y+r.h))continue;S(bx,by,bw,bh,"bld",{e:t[0],col:t[1]});}
    for(let t=0;t<5;t++){const tx=ix[0]+25+rnd()*(w-55),ty=iy[0]+25+rnd()*(h-55);if(!m.solids.some(s=>tx+28>s.x-10&&tx<s.x+s.w+10&&ty+28>s.y-10&&ty<s.y+s.h+10)&&!RES.some(r=>tx+28>r.x&&tx<r.x+r.w&&ty+28>r.y&&ty<r.y+r.h))S(tx,ty,28,28,"tree");}
  }));
  /* no tree may stand on the (wider) roads */
  m.solids=m.solids.filter(s=>!(s.k==="tree"||(s.k==="bld"&&!s.lm&&s.e!=="🔧"))||!RD.some(c=>(s.y<c+RW2+4&&s.y+s.h>c-RW2-4)||(s.x<c+RW2+4&&s.x+s.w>c-RW2-4)));
  /* 🏡 people's houses (villas) beside the roads — the ones with «للبيع» can become YOUR house */
  {const SP=[[58,660,"v",300,-1],[58,840,"v",300,-1],[1580,58,"h",300,-1],[58,1580,"v",300,-1],[58,1760,"v",300,-1],[1300,392,"h",300,1],[1300,958,"h",1200,-1],[1480,958,"h",1200,-1],[1660,958,"h",1200,-1],[1840,958,"h",1200,-1],[2192,580,"v",2100,1]];
    const NAMES=["بيت أبو فهد","","بيت أمّ سارة","","بيت أبو خالد","","بيت أبو ناصر","","بيت الجيران","","بيت أبو سلمان"],COLS=["#f5e6cc","#fafafa","#e8d3b0","#f1f8e9","#ffe0b2","#efebe9","#f5e6cc","#fff3e0","#e8d3b0","#fafafa","#ede7f6"];
    m.villas=[];const PW=150;
    SP.forEach(([X,Y,road,r,sd],i)=>{const n=i+1,cv=(u,v)=>road==="h"?{x:X+u,y:sd>0?Y+v:Y+PW-v}:{x:sd>0?X+v:X+PW-v,y:Y+u};
      const R=(u0,v0,du,dv)=>{const a=cv(u0,v0),b=cv(u0+du,v0+dv);return {x:Math.min(a.x,b.x),y:Math.min(a.y,b.y),w:Math.abs(a.x-b.x),h:Math.abs(a.y-b.y)};};
      const forSale=n%2===0,v={id:"v"+n,n,ar:forSale?"فيلا "+["","١","٢","٣","٤","٥","٦","٧","٨","٩","١٠","١١"][n]:NAMES[i],forSale,col:COLS[i],plot:R(0,0,PW,PW),lot:R(12,8,72,52),bld:R(18,70,120,70),road,sd,
        door:cv(78,70),toRoad:road==="h"?{x:0,y:sd>0?-1:1}:{x:sd>0?-1:1,y:0}};
      m.villas.push(v);
      m.solids=m.solids.filter(q=>!(q.k==="tree"&&q.x+q.w>v.plot.x-6&&q.x<v.plot.x+v.plot.w+6&&q.y+q.h>v.plot.y-6&&q.y<v.plot.y+v.plot.h+6));
      const B=v.bld;S(B.x,B.y,B.w,B.h,"villa",{vid:v.id});
      [R(0,0,10,5),R(88,0,62,5),R(0,0,5,PW),R(PW-5,0,5,PW),R(0,PW-5,PW,5)].forEach(q=>S(q.x,q.y,q.w,q.h,"vwall",{vid:v.id}));});}
  /* traffic lights at every crossing (Malaysia: green → amber → red; the two roads take turns) */
  /* 🌳 the neighbourhood garden (a real park with a fountain, benches, flowers and people) */
  const GD=m.garden={x:460,y:720,w:280,h:200};
  m.solids=m.solids.filter(s=>!(s.k==="tree"&&s.x+s.w>GD.x-10&&s.x<GD.x+GD.w+10&&s.y+s.h>GD.y-10&&s.y<GD.y+GD.h+10));
  S(GD.x,GD.y,GD.w/2-30,6,"hedge");S(GD.x+GD.w/2+30,GD.y,GD.w/2-30,6,"hedge");S(GD.x,GD.y+GD.h-6,GD.w/2-30,6,"hedge");S(GD.x+GD.w/2+30,GD.y+GD.h-6,GD.w/2-30,6,"hedge");
  S(GD.x,GD.y,6,GD.h,"hedge");S(GD.x+GD.w-6,GD.y,6,GD.h,"hedge");S(GD.x+GD.w/2-22,GD.y+GD.h/2-22,44,44,"hedge",{fount:1});
  m.lights=[];RD.forEach((x,i)=>RD.forEach((y,j)=>m.lights.push({x,y,t:(i*13+j*7)%LCYC})));
  /* 🚧 road-closed barriers across every blocked road, just past the crossing */
  m.lights.forEach(L=>[["h",-1],["h",1],["v",-1],["v",1]].forEach(([ax,sd])=>{if(!armBlocked(L,ax,sd))return;const d=RW2+44;
    if(ax==="h")S(sd<0?L.x-d-10:L.x+d,L.y-RW2,10,RW2*2,"barrier",{ax});else S(L.x-RW2,sd<0?L.y-d-10:L.y+d,RW2*2,10,"barrier",{ax});}));
  /* 🪧 Arabic ROAD SIGNS along the streets (read them!) */
  {const SG=[{ar:"السرعة ٤٠",say:"السرعة أربعون",tr:"as-surʿa 40 · Speed 40",bg:"#fff",col:"#c62828",lim:40},{ar:"🚶 انتبه: مشاة",say:"انتبه، مشاة",tr:"intabih: mushat · Watch for people",bg:"#ffd600",col:"#212121"},
      {ar:"🚫 ممنوع الوقوف",say:"ممنوع الوقوف",tr:"mamnuʿ al-wuquf · No parking",bg:"#1565c0",col:"#fff"},{ar:"ممنوع التجاوز",say:"ممنوع التجاوز",tr:"mamnuʿ at-tajawuz · No overtaking",bg:"#fff",col:"#c62828"},
      {ar:"🚦 قِف عند الأحمر",say:"قِف عند الإشارة الحمراء",tr:"qif ʿinda al-ahmar · Stop at red",bg:"#c62828",col:"#fff"},{ar:"السرعة ٦٠",say:"السرعة ستّون",tr:"as-surʿa 60 · Speed 60",bg:"#fff",col:"#c62828",lim:60}];
    m.signs=[];let si=0;RD.forEach(r=>[750,1650].forEach(p=>{m.signs.push(Object.assign({x:p,y:r+RW2+16},SG[si++%SG.length]));m.signs.push(Object.assign({x:r-RW2-16,y:p},SG[si++%SG.length]));}));
    m.signs.push({x:760,y:1200-RW2-16,ar:"🏫 مدرسة — خفِّف السرعة",say:"مدرسة. خفِّف السرعة",tr:"madrasa — khaffif as-surʿa · School, slow down",bg:"#ffd600",col:"#212121",lim:30});
    m.lights.forEach(L=>[["h",-1],["h",1],["v",-1],["v",1]].forEach(([ax,sd])=>{if(!armBlocked(L,ax,sd))return;const d=RW2+60;
      m.signs.push(Object.assign(ax==="h"?{x:sd<0?L.x-d:L.x+d,y:L.y-RW2-16}:{x:L.x-RW2-16,y:sd<0?L.y-d:L.y+d},{ar:"⛔ ممنوع الدخول",say:"ممنوع الدخول",tr:"mamnuʿ ad-dukhul · No entry",bg:"#c62828",col:"#fff"}));}));}
  /* 🚧 speed bumps on the roads (slow down!) + a warning sign next to each */
  m.bumps=[];RD.forEach(r=>[550,1850].forEach(p=>{m.bumps.push({x:p-8,y:r-RW2,w:16,h:RW2*2,ax:"h"});m.bumps.push({x:r-RW2,y:p-8,w:RW2*2,h:16,ax:"v"});
    m.signs.push({x:p,y:r-RW2-16,ar:"⚠️ مطبّ — خفِّف السرعة",say:"انتبه، مطبّ. خفِّف السرعة",tr:"matabb — khaffif as-surʿa · Speed bump",bg:"#fdd835",col:"#212121"});m.signs.push({x:r+RW2+16,y:p,ar:"⚠️ مطبّ — خفِّف السرعة",say:"انتبه، مطبّ. خفِّف السرعة",tr:"matabb — khaffif as-surʿa · Speed bump",bg:"#fdd835",col:"#212121"});}));
  /* 🛫 ramps: 3 desert jump ramps (on the desert road) and 4 🚀 launch ramps on town roads that fly you somewhere else */
  m.ramps=[{x:2650,y:1650,h:Math.PI/2,len:60,wid:80},{x:3000,y:1650,h:-Math.PI/2,len:60,wid:80},{x:3300,y:1650,h:Math.PI/2,len:60,wid:80},
    {x:1480,y:RD[1]+40,h:Math.PI/2,len:50,wid:70,to:{x:RD[2]+40,y:700,h:0,ar:"المطار"}},
    {x:920,y:RD[1]-40,h:-Math.PI/2,len:50,wid:70,to:{x:600,y:RD[0]-40,h:-Math.PI/2,ar:"المطعم"}},
    {x:RD[1]-40,y:1480,h:Math.PI,len:50,wid:70,to:{x:1500,y:RD[2]+40,h:Math.PI/2,ar:"الشاطئ"}},
    {x:RD[0]+40,y:1000,h:0,len:50,wid:70,to:{x:RD[2]-40,y:1500,h:Math.PI,ar:"طريق الصحراء"}}];
  m.ramps.forEach(R=>{const hz=Math.abs(Math.sin(R.h))>.7;R.w=hz?R.len:R.wid;R.d=hz?R.wid:R.len;});
  /* 🕳️ secret tunnels (beside the roads) */
  m.tunnels=[{x:1000,y:RD[1]+RW2-12,k:"cave",out:{x:1080,y:RD[1]+40,h:Math.PI/2}},{x:RD[1]+RW2-12,y:1000,k:"stadium",out:{x:RD[1]+40,y:920,h:0}},{x:1650,y:RD[2]-RW2+12,k:"lab",out:{x:1570,y:RD[2]-40,h:-Math.PI/2}}];
  /* 🌉 one-way bridge: from the end of the east road up over the dunes, down beside the race track */
  m.bridges=[
    {to:"الحلبة",tr:"al-halba",from:"المدينة",ftr:"al-madina",two:1,H:60,HW:80,W:60,pts:[{x:2190,y:RD[1]},{x:2560,y:RD[1]},{x:2650,y:1150},{x:3000,y:1150}]},   /* ↔️ both ways: city ⇄ race track */
    {to:"المترو",tr:"al-mitru",H:60,pts:[{x:1060,y:RD[2]+40},{x:1520,y:RD[2]+40}]},   /* ➡️ one way, over the crossroads */
    {to:"الصيدليّة",tr:"al-saydaliyya",H:60,pts:[{x:RD[0]-40,y:1290},{x:RD[0]-40,y:1780}]}];   /* ⬇️ one way, down the west road */
  m.spawnOut={x:150,y:170,h:Math.PI/2};
  /* other cars drive on the LEFT (Malaysia) */
  const AI=[["h",0,1],["h",1,-1],["h",2,1],["v",0,-1],["v",1,1],["v",2,-1],["h",1,1],["v",1,-1]];
  m.ai=AI.map((a,k)=>({ax:a[0],road:RD[a[1]],d:a[2],p:440+(k*390)%1500,sp:110+(k%3)*25,col:["#e53935","#1e88e5","#fdd835","#43a047","#8e24aa","#00897b","#f4511e","#5e35b1"][k]}));
  return m;}
/* light state for the road the car is travelling on: axis "h" (east–west) or "v" (north–south) */
/* 🚦 traffic signals — each APPROACH (each side of the crossing) has its own straight ⬆️, right ➡️ and left ⬅️ arrows.
   One road at a time (59 s cycle):  side A = the side you come from with sg<0, side B = the opposite (flipped) side.
     0–6 s   A: straight + right GREEN · everything else red
     6–8 s   A: right amber (straight stays green)
     8–14 s  A straight + B straight green (they don't cross each other) · rights red
    14–16 s  A straight amber
    16–22 s  B: straight + right GREEN · A red
    22–24 s  B amber · 24–25 s all red · then the other road does the same (25–50 s)
    50–58 s  people walk: every car signal red · 58–59 s all red
   RULE: whenever a side has right AND straight green, every other car signal is red.
   Every green blinks 5 times in its last 5 seconds before it changes. Left ⬅️ goes with its own straight. */
const LCYC=68;
/* 🚦 simple order (asked by Ibraheem): ONE side at a time gets green for everything (straight, right AND left),
   then the next side, then the next… and once in the middle the people walk (every car red):
   side 1 (0–14 s) → side 2 (14–28) → 🚶 people (28–40) → side 3 (40–54) → side 4 (54–68).  Green 11 s (blinks the last 5), amber 3 s. */
const SL={"h,-1":0,"v,-1":14,"h,1":40,"v,1":54};
function slOf(ax,sg){return SL[ax+","+(sg<0?-1:1)]||0;}
function pedState(L){const c=L.t%LCYC;return c>=29&&c<39?"g":"r";}
function pedLamp(L){const c=L.t%LCYC;if(c>=35&&c<39&&(c-35)%1>=.5)return "";return pedState(L);}
function apState(L,ax,sg,kind){if(L.fl||L.br)return "a";const c=L.t%LCYC,e=c-slOf(ax,sg);return e>=0&&e<11?"g":e>=11&&e<14?"a":"r";}
/* ⏱️ seconds left in the current colour (for the countdown display) */
function apRemain(L,ax,sg,kind){const c=L.t%LCYC,s0=slOf(ax,sg),e=c-s0,st=apState(L,ax,sg,kind);if(st==="g")return 11-e;if(st==="a")return 14-e;return ((s0-c)%LCYC+LCYC)%LCYC;}
function apLamp(L,ax,sg,kind){if(L.br)return "";if(L.fl)return L.t%1<.5?"a":"";const st=apState(L,ax,sg,kind);if(st!=="g")return st;const e=L.t%LCYC-slOf(ax,sg);if(e>=6&&e<11&&(e-6)%1>=.5)return "";return "g";}
/* 🚧 blocked roads: the road ends past the outer crossings (dead end at the town edge) — nothing comes OUT of a blocked road
   and you can't go INTO it, so: no signal head for a blocked road, and no arrow pointing into a blocked road.
   The only open edge road is the one to the building car park tunnel (north of the top-left crossing). */
function armBlocked(L,ax,side){return false;const v=ax==="h"?L.x:L.y,lo=RD[0],hi=RD[RD.length-1];if(ax==="v"&&side<0&&L.x===lo&&L.y===lo)return false;return (side<0&&v===lo)||(side>0&&v===hi);}
function armBlockedAI(L,ax,side){const v=ax==="h"?L.x:L.y,lo=RD[0],hi=RD[RD.length-1];return (side<0&&v===lo)||(side>0&&v===hi);}
/* where each turn takes you from an approach (ax, sg = the side you come FROM): [axis, side] of the road you leave on */
function exitArm(ax,sg,kind){if(kind==="s")return [ax,-sg];if(kind==="r")return ax==="h"?["v",-sg]:["h",sg];return ax==="h"?["v",sg]:["h",-sg];}
function canGo(L,ax,sg,kind,ai){const [a2,s2]=exitArm(ax,sg,kind);return !(ai?armBlockedAI:armBlocked)(L,a2,s2);}
/* a signal head only where you can come from AND you can go straight or right (left-only roads have no signal) */
function hasHead(L,ax,sg){if(armBlocked(L,ax,sg))return false;return canGo(L,ax,sg,"s")||canGo(L,ax,sg,"r");}
/* ⬅️ LEFT is always green — it only stops (amber, then red) while the people are walking (50–58 s), and blinks 5 times before */
function leftCyc(L){const c=L.t%LCYC;return c>=50&&c<58?"r":c>=47&&c<50?"a":"g";}
function leftLampC(L){if(L.br)return "";if(L.fl)return L.t%1<.5?"a":"";const c=L.t%LCYC,st=leftCyc(L);if(st==="g"&&c>=42&&c<47&&(c-42)%1>=.5)return "";return st;}
/* old names kept for the rest of the code */
function sigState(L,ax,kind,sg){return apState(L,ax,sg==null?-1:sg,kind);}
function lightState(L,ax,sg){const a=sigState(L,ax,"s",sg),b=sigState(L,ax,"r",sg);return a==="g"||b==="g"?"g":a==="a"||b==="a"?"a":"r";}
function lampOf(L,ax,kind,sg){return apLamp(L,ax,sg==null?-1:sg,kind);}
function lightLamp(L,ax,sg){return lampOf(L,ax,"s",sg);}
function leftState(L,ax,sg){return apState(L,ax,sg==null?-1:sg,"s");}
function leftLamp(L,ax,sg){return apLamp(L,ax,sg==null?-1:sg,"l");}

/* ======================= 🎤 speaking: Arabic speech recognition (Chrome / Edge / Safari) ======================= */
const SRC=window.SpeechRecognition||window.webkitSpeechRecognition;
const AD="٠١٢٣٤٥٦٧٨٩";
const norm=t=>String(t||"").replace(/[\u064B-\u0652\u0670\u0640]/g,"").replace(/[أإآٱ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي").replace(/ؤ/g,"و").replace(/ئ/g,"ي")
  .replace(/[٠-٩]/g,d=>AD.indexOf(d)).toLowerCase().replace(/[^\u0621-\u064A0-9a-z ]/g," ").replace(/\s+/g," ").trim();
const strip=w=>w.replace(/^(و|ف|ب|ل)?(ال)?/,"");
function lev(a,b){const m=a.length,n=b.length;if(Math.abs(m-n)>2)return 9;const d=[...Array(n+1).keys()];for(let i=1;i<=m;i++){let p=d[0];d[0]=i;for(let j=1;j<=n;j++){const t=d[j];d[j]=Math.min(d[j]+1,d[j-1]+1,p+(a[i-1]===b[j-1]?0:1));p=t;}}return d[n];}
function wMatch(a,b){if(a===b)return true;const sa=strip(a),sb=strip(b);if(sa&&sa===sb)return true;if(Math.min(sa.length,sb.length)>=3&&(sa.includes(sb)||sb.includes(sa)))return true;return Math.min(sa.length,sb.length)>=4&&lev(sa,sb)<=1;}
/* how much of the sentence was said: 0..1, plus which target words were heard */
function scoreSay0(heard,target){const tw=norm(target).split(" ").filter(Boolean),hw=norm(heard).split(" ").filter(Boolean);if(!tw.length)return {sc:0,hit:[]};
  const hit=tw.map(w=>hw.some(h=>wMatch(h,w)));return {sc:hit.filter(Boolean).length/tw.length,hit};}
function scoreSay(heard,target){const r=scoreSay0(heard,target);try{window.__arScored&&window.__arScored(target,r.sc);}catch(_){}return r;}
function listenAr(cb){if(!SRC){cb(null,"nosr");return null;}let r,fin=false;try{r=new SRC();}catch(e){cb(null,"nosr");return null;}
  r.lang="ar-SA";r.interimResults=false;r.maxAlternatives=5;r.continuous=false;
  r.onresult=e=>{if(fin)return;fin=true;const a=[];for(const res of e.results)for(let i=0;i<res.length;i++)a.push(res[i].transcript);try{window.__arHeard&&window.__arHeard(a);}catch(_){}cb(a,null);};
  r.onerror=e=>{if(fin)return;fin=true;cb(null,e.error||"err");};r.onend=()=>{if(!fin){fin=true;cb([],"no-speech");}};
  try{r.start();}catch(e){fin=true;cb(null,"start");}return r;}
function speakAr(t){try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(String(t).replace(/[🍔🍟🧃💧🥛🍗🍕🍚🍖🍛🥗🐟⛽👮🚗🪟😋✅]/gu,""));const v=speechSynthesis.getVoices().find(v=>/^ar/i.test(v.lang));u.lang=v?v.lang:"ar-SA";if(v)u.voice=v;u.rate=.85;speechSynthesis.speak(u);}catch(e){}}
window.ARSPEAK={listenAr,scoreSay,speakAr,supported:!!SRC};

/* ======================= the game ======================= */
function open(o){addCss();
  const el=o.el,tone=o.tone||(()=>{}),FREE=o.dir==="free",dir=FREE?"out":(o.dir||"out");
  let PF=getFloor();
  /* the car-park floor stays the same until YOU change it (on the "your car" card) */
  el.innerHTML=`<div class="rdw"><canvas class="rdgl"></canvas><canvas class="rdhud" width="1100" height="620"></canvas><div class="rdmsg" id="rdMsg"></div><button class="rdboard" id="rdBoard" hidden></button><div class="rdlift" id="rdLift" hidden></div><div class="rdtalk" id="rdTalk" hidden></div><div class="rdtalk" id="rdPick" hidden></div><div class="rdtalk" id="rdHunt" hidden></div><button id="rdOut" hidden style="position:absolute;bottom:10px;right:10px;z-index:4;border:0;border-radius:14px;padding:8px 14px;font:inherit;font-weight:900;background:#fff;box-shadow:0 2px 8px #0004;cursor:pointer">🚶 انزل من السيّارة<small style="display:block;font-size:11px;opacity:.7">Get out (X)</small></button><button id="rdEnter" hidden style="position:absolute;bottom:112px;left:50%;transform:translateX(-50%);z-index:4;border:0;border-radius:14px;padding:10px 18px;font:inherit;font-weight:900;font-size:17px;background:#43a047;color:#fff;box-shadow:0 2px 8px #0004;cursor:pointer"></button><button id="rdPet" hidden style="position:absolute;bottom:60px;left:50%;transform:translateX(-50%);z-index:4;border:0;border-radius:14px;padding:10px 18px;font:inherit;font-weight:900;font-size:17px;background:#ffd54f;box-shadow:0 2px 8px #0004;cursor:pointer">🐱 ربّت على القطّة<small style="display:block;font-size:11px;opacity:.7">Pet the cat (Enter)</small></button><div id="rdPts" style="position:absolute;bottom:124px;left:10px;z-index:4;border-radius:12px;padding:5px 10px;font-weight:900;font-size:15px;background:rgba(255,255,255,.92);box-shadow:0 2px 8px #0004;direction:rtl;pointer-events:none"></div><button id="rdClock" title="+٣ ساعات" style="position:absolute;bottom:78px;left:10px;z-index:4;border:0;border-radius:12px;padding:5px 10px;font:inherit;font-weight:900;font-size:15px;background:rgba(20,30,60,.82);color:#fff;box-shadow:0 2px 8px #0004;cursor:pointer;direction:rtl"></button><button class="rdfullb" id="rdFull" title="شاشة كاملة (F)">⛶ شاشة كاملة<small style="display:block;font-size:10px;opacity:.7">Full screen (F)</small></button><div id="rdHuntL" hidden style="position:absolute;top:8px;left:8px;background:rgba(255,255,255,.93);border-radius:12px;padding:6px 10px;font-weight:800;font-size:13px;line-height:1.55;max-width:46%;direction:rtl;box-shadow:0 2px 8px #0003;z-index:3"></div></div>
    <div class="rdgear">${FREE?`<button id="rdGoB" class="rdgo">📍 إلى أين؟<small>Where to?</small></button><button id="rdTaxiB" class="rdgo" style="background:#fdd835;color:#3e2723">🚕 تاكسي<small>Taxi driver</small></button><button id="rdDelB" class="rdgo" style="background:#ffcc80;color:#3e2723">🍚 توصيل<small>Deliver kabsa</small></button><button id="rdEmB" class="rdgo" style="background:#ef9a9a!important;color:#b71c1c!important">🚑 طوارئ<small>Emergency</small></button><button id="rdRadB" class="rdgo" style="background:#b3e5fc!important;color:#01579b!important">📻 راديو<small>Radio</small></button><button id="rdRaceB" class="rdgo" style="background:#e1bee7!important;color:#4a148c!important">🏁 سباق<small>Race</small></button><button id="rdBusB" class="rdgo" style="background:#fff59d!important;color:#5d4037!important">🚌 باص<small>School bus</small></button><button id="rdTechB" class="rdgo" style="background:#ffccbc!important;color:#bf360c!important">🔧 فنّي<small>Signal fixer</small></button><button id="rdWithB" class="rdgo" style="background:#d1c4e9!important;color:#311b92!important">👥 مع صديق<small>Go together</small></button><button id="rdPrayB" class="rdgo" style="background:#c8e6c9!important;color:#1b5e20!important">🕌 الصلاة<small>Prayer time</small></button><button id="rdAddrB" class="rdgo" style="background:#bbdefb!important;color:#0d47a1!important">🗺️ العنوان<small>Read the address</small></button><button id="rdTrackB" class="rdgo" style="background:#b3e5fc!important;color:#01579b!important">🏎️ الحلبة<small>Race track</small></button><button id="rdTreasB" class="rdgo" style="background:#ffe0b2!important;color:#e65100!important">💰 الكنز<small>Treasure hunt</small></button><button id="rdWaterB" class="rdgo" style="background:#b2ebf2!important;color:#006064!important">💦 حرب الماء<small>Water fight</small></button>`:""}<b>⚙️ ناقل الحركة<br><small>Gear</small></b><button data-gear="P">P<small>وقوف · Park ⌨️P</small></button><button data-gear="R">R<small>رجوع · Reverse ⌨️R</small></button><button data-gear="D">D<small>قيادة · Drive ⌨️D</small></button></div>
    <div class="rdcol"><button id="rdPlateB" style="width:auto;padding:0 10px;border-radius:10px;font:inherit;font-weight:900;background:#fff;border:2px solid #263238;cursor:pointer">🚘 لوحتي</button><div id="rdPlateEd" hidden style="flex-basis:100%;background:#fff;border:2px solid #263238;border-radius:12px;padding:8px;margin:4px 0;direction:rtl"></div>🎨 لون سيّارتك:${CAR_COLS.map(c=>colLocked(c)?`<button disabled title="🔒 ${c[1]} — ${c[2]} أختام في جوازك" style="background:${c[0]};opacity:.35;cursor:not-allowed">🔒</button>`:`<button data-col="${c[0]}" title="${c[1]}" style="background:${c[0]}"></button>`).join("")}</div>
    <div class="rdctl"><button class="ind" data-k="il">⬅️💡<small>إشارة يسار Q</small></button><button data-k="l">↩️<small>يسار ⬅️</small></button><button class="brk" data-k="b">🛑<small>فرامل S ⬇️</small></button><button class="gas" data-k="g">⬆️<small>سِر W ⬆️</small></button><button data-k="r">↪️<small>يمين ➡️</small></button><button class="ind" data-k="ir">💡➡️<small>إشارة يمين E</small></button></div>
    <div class="rdkeys">⌨️ <b>P</b> وقوف · <b>R</b> رجوع · <b>D</b> قيادة · ⬆️ أو W سِر · ⬇️ أو S فرامل · ⬅️➡️ لفّ المقود · Q / E الإشارات</div>`;
  /* make the window around the game wide enough for the big 3D view */
  const widened=[];try{let pp=el.parentElement;for(let i=0;pp&&pp!==document.body&&i<6;i++,pp=pp.parentElement){const mw=getComputedStyle(pp).maxWidth;if(mw&&mw!=="none"&&parseFloat(mw)<1100){widened.push([pp,pp.style.maxWidth,pp.style.width]);pp.style.maxWidth="min(1200px,99vw)";pp.style.width="min(1200px,99vw)";break;}}}catch(e){}
  /* ⛶ full screen: the game fills the whole screen (the buttons below are hidden); press again (or Esc / F) to make it small with the buttons back */
  let onPlate=null;{const pb=el.querySelector("#rdPlateB"),pe=el.querySelector("#rdPlateEd");
    const drawEd=()=>{const p=getPlate(),opt=sel=>PLT.map((L,i)=>`<option value="${i}" ${i===sel?"selected":""}>${L[0]} ${L[1]}</option>`).join("");
      pe.innerHTML=`<b>🚘 لوحة سيّارتك</b> <small style="color:#607d8b">Your number plate</small><div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:6px">
        <input id="rpN" value="${p.n}" inputmode="numeric" maxlength="4" style="width:80px;font:inherit;font-size:18px;font-weight:900;text-align:center;border:2px solid #90a4ae;border-radius:8px;direction:ltr">
        ${[0,1,2].map(k=>`<select id="rpL${k}" style="font:inherit;font-size:16px;border:2px solid #90a4ae;border-radius:8px">${opt(p.l[k])}</select>`).join("")}
        <button id="rpOk" style="width:auto;border:0;border-radius:10px;padding:6px 14px;font:inherit;font-weight:900;background:#43a047;color:#fff;cursor:pointer">✅ احفظ</button>
        <button id="rpRnd" style="width:auto;border:0;border-radius:10px;padding:6px 10px;font:inherit;font-weight:900;background:#eceff1;cursor:pointer">🎲</button></div>
        <div id="rpPrev" style="margin-top:6px;font-weight:900;direction:ltr;display:inline-block;background:#fff;border:2px solid #111;border-radius:6px;padding:2px 10px">${plateAr(p)} · ${plateEn(p)}</div>`;
      const cur=()=>({n:(pe.querySelector("#rpN").value.replace(/[٠-٩]/g,d=>ARDG.indexOf(d)).replace(/\D/g,"").slice(0,4))||"1",l:[0,1,2].map(k=>+pe.querySelector("#rpL"+k).value)});
      const prev=()=>{const q=cur();pe.querySelector("#rpPrev").textContent=plateAr(q)+" · "+plateEn(q);};
      pe.querySelectorAll("input,select").forEach(x=>{x.oninput=prev;x.onkeydown=e=>e.stopPropagation();});
      pe.querySelector("#rpRnd").onclick=()=>{setPlate(plateOf(Math.floor(Math.random()*99991)));drawEd();if(onPlate)onPlate();};
      pe.querySelector("#rpOk").onclick=()=>{setPlate(cur());if(onPlate)onPlate();tone(900,.08);tone(1200,.1,.1);pe.hidden=true;};};
    pb.onclick=()=>{pe.hidden=!pe.hidden;if(!pe.hidden)drawEd();};}
  setTimeout(()=>{try{ptsShow(0);}catch(e){}},0);
  const rdwEl=el.querySelector(".rdw"),fullB=el.querySelector("#rdFull"),clockEl=el.querySelector("#rdClock");clockEl.onclick=e=>{e.stopPropagation();window.__gameHour=(gameHour()+3)%24;clockEl.blur();};let isFull=false;
  function setFull(on){if(on===isFull)return;isFull=on;rdwEl.classList.toggle("rdfull",on);
    fullB.innerHTML=on?`🗗 صغّر الشاشة<small style="display:block;font-size:10px;opacity:.7">Small screen (F / Esc)</small>`:`⛶ شاشة كاملة<small style="display:block;font-size:10px;opacity:.7">Full screen (F)</small>`;
    try{if(on){if(rdwEl.requestFullscreen&&!document.fullscreenElement)rdwEl.requestFullscreen().catch(()=>{});}else if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});}catch(e){}}
  fullB.onclick=e=>{e.stopPropagation();setFull(!isFull);fullB.blur();};
  document.addEventListener("fullscreenchange",()=>{if(!document.fullscreenElement&&isFull)setFull(false);});
  addEventListener("keydown",e=>{if(done)return;if((e.key==="f"||e.key==="F"||e.key==="ف")&&!e.ctrlKey&&!e.metaKey&&!/INPUT|TEXTAREA/.test((e.target||{}).tagName||"")){setFull(!isFull);e.preventDefault();}else if(e.key==="Escape"&&isFull)setFull(false);});
  const cv=el.querySelector("canvas.rdhud"),glc=el.querySelector("canvas.rdgl"),g=cv.getContext("2d"),W=cv.width,H=cv.height,msgEl=el.querySelector("#rdMsg"),boardEl=el.querySelector("#rdBoard"),liftEl=el.querySelector("#rdLift"),talkEl=el.querySelector("#rdTalk");
  /* ---------- state ---------- */
  let leftCP=false,donePlace=null,map=null,phase="walk",gear="P",car={x:0,y:0,h:0},man={x:0,y:0,h:0},speed=0,ind=0,stars=0,hits=0,reds=0,noSig=0,done=false,last=performance.now(),bump=0,msg=null,msgT=0,hitCool=0,pHint=0,parked=false,grassSaid=false;
  const keys={};const say=(a,e,ms)=>{msg=`${a}<small>${e}</small>`;msgT=performance.now()+(ms||2800);};
  const kmh=()=>Math.round(Math.abs(speed)/280*80);
  const inR=(p,r,pad)=>p.x>r.x-(pad||0)&&p.x<r.x+r.w+(pad||0)&&p.y>r.y-(pad||0)&&p.y<r.y+r.h+(pad||0);
  function setGearUI(){el.querySelectorAll("[data-gear]").forEach(b=>b.classList.toggle("on",b.dataset.gear===gear));}
  function setGear(gr){/* responds on the FIRST press: closes the «where to?» list, finishes getting in, and stops the car if it is moving */
    if(phase==="pick")closePick();
    if(phase==="walk"||phase==="board"){const mc=myCarPos();if(phase==="board"||(mc&&Math.hypot(man.x-mc.x,man.y-mc.y)<=85)){pickAsked=true;let g=0;while(phase!=="drive"&&g++<8)boardNext();}}
    if(phase!=="drive"){say("🚗 اركب السيّارة وشغّلها أوّلاً","Get in and start the car first");tone(300,.12);return;}
    if(gr===gear){setGearUI();return;}
    gear=gr;speed=0;setGearUI();tone(gr==="P"?400:gr==="R"?600:800,.06);tone(200,.05,.06,"square",.05);
    if(gr==="P")say("🅿️ P — وضع الوقوف: السيّارة لا تتحرّك","P — Park: the car will not move");
    else if(gr==="R")say("↩️ R — رجوع: السهم ⬆️ يرجع بالسيّارة للخلف","R — Reverse: the ⬆️ arrow drives backwards");
    else say("🚗 D — قيادة: السهم ⬆️ يسير للأمام","D — Drive: the ⬆️ arrow drives forward");}
  setGearUI();
  let CARC=o.carColor||getCarColor();
  function setColUI(){el.querySelectorAll("[data-col]").forEach(b=>b.classList.toggle("on",b.dataset.col===CARC));}setColUI();
  el.querySelectorAll("[data-col]").forEach(b=>b.onclick=()=>{CARC=b.dataset.col;try{localStorage.setItem(CARK,CARC);}catch(e){}setColUI();tone(900,.05);if(R3&&R3.recolor)R3.recolor(CARC);const nm=(CAR_COLS.find(c=>c[0]===CARC)||[])[1];if(nm)say(`🎨 سيّارتك الآن لونها ${nm}!`,"New car colour!",2200);});
  const setInd=d=>{if(phase!=="drive")return;ind=ind===d?0:d;tone(ind?900:500,.04);el.querySelectorAll(".rdctl .ind").forEach(b=>b.classList.toggle("on",(b.dataset.k==="il"&&ind<0)||(b.dataset.k==="ir"&&ind>0)));};
  const KD=e=>{if(window.__P3OV)return;const t=e.target;if(t&&(t.tagName==="INPUT"||t.tagName==="TEXTAREA"))return;const c=e.code;let used=true;
    if(phase==="talk"){if((c==="Space"||c==="Enter")&&!e.repeat){e.preventDefault();micPress();}return;}
    if(c==="KeyW"||c==="ArrowUp")keys.g=1;else if(c==="KeyS"||c==="ArrowDown"||c==="Space")keys.b=1;else if(c==="ArrowLeft")keys.l=1;else if(c==="ArrowRight")keys.r=1;
    else if(c==="Enter"&&!e.repeat){if(petNear){petCat();return;}if(placeNear){enterPlace();return;}if(phase==="walk"||phase==="board")boardNext();}
    else if(c==="KeyX"&&!e.repeat)getOut();
    else if(c==="KeyQ"&&!e.repeat)setInd(-1);else if(c==="KeyE"&&!e.repeat)setInd(1);
    else if((c==="KeyP"||c==="Digit1"||c==="Numpad1")&&!e.repeat)setGear("P");else if((c==="KeyR"||c==="Digit2"||c==="Numpad2")&&!e.repeat)setGear("R");else if((c==="KeyD"||c==="KeyF"||c==="Digit3"||c==="Numpad3")&&!e.repeat)setGear("D");
    else used=false;if(used)e.preventDefault();};
  const KU=e=>{if(window.__P3OV)return;const c=e.code;if(c==="KeyW"||c==="ArrowUp")keys.g=0;if(c==="KeyS"||c==="ArrowDown"||c==="Space")keys.b=0;if(c==="ArrowLeft")keys.l=0;if(c==="ArrowRight")keys.r=0;};
  addEventListener("keydown",KD);addEventListener("keyup",KU);
  el.querySelectorAll(".rdctl button").forEach(b=>{const k=b.dataset.k;
    if(k==="g"||k==="b"||k==="l"||k==="r"){const on=e=>{e.preventDefault();keys[k]=1;b.classList.add("down");},off=()=>{keys[k]=0;b.classList.remove("down");};b.addEventListener("pointerdown",on);b.addEventListener("pointerup",off);b.addEventListener("pointerleave",off);b.addEventListener("pointercancel",off);}
    else b.onclick=()=>{if(k==="il")setInd(-1);if(k==="ir")setInd(1);};});
  el.querySelectorAll("[data-gear]").forEach(b=>{b.addEventListener("pointerdown",e=>{e.preventDefault();e.stopPropagation();setGear(b.dataset.gear);});b.style.touchAction="manipulation";});
  /* ======================= 🎤 talking adventures: police check, petrol station, drive-thru ======================= */
  const GN=(m,f)=>o.g==="f"?f:m;
  const destAr=dir==="in"?"البيت":(o.destAr||"العمل"),destTr=dir==="in"?"al-bayt":(o.destTr||"al-ʿamal");
  const STOPS=[];if(!FREE){if(Math.random()<.6)STOPS.push({k:"food",stage:0});}   /* no petrol stops any more */
  const pending=()=>STOPS.filter(x=>!x.done);
  let fuel=FREE?(typeof window.__fuel==="number"?window.__fuel:.85):STOPS.some(x=>x.k==="fuel")?.14:.85,spoken=0,distW=0,talk=null,foodOrder=[];
  const police={on:!FREE&&Math.random()<(dir==="out"?.85:.6),   /* no police check in free drive (teacher asked) */
    done:false,active:false,x:0,y:0,ax:"h",d:1};
  const PRAISE=[["ممتاز! 🎉","Excellent!"],["صوتك رائع! 💪","Great voice!"],["أحسنت! ⭐","Well done!"],["واضح جداً! 👏","Very clear!"],["يا بطل! 🦸","Hero!"]];
  const L3=(a,t,e,x)=>({ar:a,tr:t,en:e,alt:x||[]});
  function script(kind){
    if(kind==="bus"){const K=BUS.cur||{ar:"سارة",g:"f",en:"Sara"},F=K.g==="f",prev=BUS.kids.filter(k=>k.in).slice(-1)[0];
      return {title:"🚌 باص المدرسة — School bus",e:F?"👧":"👦",who:K.ar,steps:[
      {npc:L3(`صباح الخير! أنا ${K.ar} 👋`,`sabah al-khayr! ana ${K.en}`,`Good morning! I'm ${K.en}.`),opts:[L3(`صباح النور يا ${K.ar}! ${F?"اصعدي":"اصعد"} إلى الباص.`,`sabah al-nur ya ${K.en}! ${F?"isʿadi":"isʿad"} ila al-bas.`,`Good morning, ${K.en}! Get on the bus.`,[`${F?"اصعدي":"اصعد"} يا ${K.ar}`,`${F?"اصعدي":"اصعد"} الى الباص`])]},
      prev?{npc:L3("أين أجلس؟","ayna ajlis?","Where do I sit?"),opts:[L3(`${F?"اجلسي":"اجلس"} بجانب ${prev.ar}.`,`${F?"ijlisi":"ijlis"} bi-janib ${prev.en}.`,`Sit next to ${prev.en}.`)]}
          :{npc:L3("هل نحن ذاهبون إلى المدرسة الآن؟","hal nahnu dhahibun ila al-madrasa al-an?","Are we going to school now?"),opts:[L3("نعم، سنذهب إلى المدرسة. اربط الحزام!","naʿam, sa-nadhhab ila al-madrasa. irbit al-hizam!","Yes, we're going to school. Buckle up!",["سنذهب الى المدرسة"])]}]};}
    if(kind==="busend")return {title:"🏫 المدرسة — School",e:"🧒",who:"الأولاد",steps:[
      {npc:L3("وصلنا إلى المدرسة! 🏫","wasalna ila al-madrasa!","We've arrived at school!"),opts:[L3("انزلوا يا أولاد، مع السلامة!","inzilu ya awlad, maʿa al-salama!","Off you get, kids — goodbye!",["انزلوا يا اولاد"])]},
      {npc:L3("شكراً يا كابتن! 😊","shukran ya kabtin!","Thanks, captain!"),opts:[L3("بالتوفيق في المدرسة!","bil-tawfiq fil-madrasa!","Good luck at school!"),L3("ادرسوا جيّداً!","udrusu jayyidan!","Study well!")]}]};
    if(kind==="wash")return {title:"🧽 مغسلة السيّارات — Car wash",e:"🧑‍🔧",who:"العامل",steps:[
      {npc:L3("أهلاً بك في مغسلة النجمة! 🧽 كيف أساعدك؟","ahlan bika fi maghsalat al-najma! kayfa usaʿiduk?","Welcome to the Star car wash! How can I help?"),opts:[L3("أريد غسيل السيّارة من فضلك.","uridu ghasil al-sayyara min fadlak.","I'd like a car wash, please.",["اريد غسيل السيارة"])]},
      {enter:()=>washBubbles(),npc:L3("تفضّل! السيّارة نظيفة ولامعة ✨ هل تريد جنوطاً جديدة؟ ما لونها؟","tafaddal! al-sayyara nazifa wa lamiʿa. hal turid junutan jadida? ma lawnuha?","Done — your car is clean and shiny! Want new rims? What colour?"),
        opts:[L3("جنوط ذهبيّة من فضلك.","junut dhahabiyya min fadlak.","Gold rims, please."),L3("جنوط سوداء من فضلك.","junut sawda' min fadlak.","Black rims, please."),L3("جنوط فضّيّة من فضلك.","junut fiddiyya min fadlak.","Silver rims, please.")],pick:["rim:gold","rim:black","rim:silver"]},
      {npc:L3("هل تريد جناحاً خلفيّاً (سبويلر)؟","hal turid janahan khalfiyyan?","Do you want a rear spoiler?"),opts:[L3("نعم، أريد جناحاً.","naʿam, uridu janahan.","Yes, I want a spoiler."),L3("لا، شكراً.","la, shukran.","No, thanks.")],pick:["sp:1","sp:0"]},
      {npc:L3("وإضاءة نيون تحت السيّارة؟ 💡","wa idaʾat niyun taht al-sayyara?","And neon lights under the car?"),opts:[L3("نيون أزرق من فضلك.","niyun azraq min fadlak.","Blue neon, please."),L3("نيون أخضر من فضلك.","niyun akhdar min fadlak.","Green neon, please."),L3("نيون أحمر من فضلك.","niyun ahmar min fadlak.","Red neon, please."),L3("لا، شكراً.","la, shukran.","No, thanks.")],pick:["neon:#2979ff","neon:#00e676","neon:#ff1744","neon:"]},
      {npc:L3("ممتاز! سيّارتك الآن رائعة 😎 المجموع ثلاثون ريالاً.","mumtaz! sayyaratuk al-an raʾiʿa. al-majmuʿ thalathun riyalan.","Excellent! Your car looks awesome. That's 30 riyals."),opts:[L3("تفضّل، شكراً جزيلاً!","tafaddal, shukran jazilan!","Here you go, thanks a lot!")]}]};
    if(kind==="fire")return {title:"🚒 الإطفاء — Fire rescue",e:"😰",who:"صاحب المكان",steps:[
      {npc:L3("الحمد لله أنّكم وصلتم! النار في المطبخ! 🔥","al-hamdu lillah annakum wasaltum! al-nar fil-matbakh!","Thank God you're here! The fire is in the kitchen!"),opts:[L3("لا تخف، نحن هنا لنساعدك!","la takhaf, nahnu huna li-nusaʿidak!","Don't worry, we're here to help you!"),L3("ابتعدْ عن النار من فضلك!","ibtaʿid ʿan al-nar min fadlak!","Please move away from the fire!")]},
      {npc:L3("هل تستطيعون إطفاء النار؟","hal tastatiʿun itfa' al-nar?","Can you put the fire out?"),opts:[L3("نعم! سأطفئ النار بالماء الآن 💦","naʿam! sa-utfi' al-nar bil-ma' al-an!","Yes! I'll put the fire out with water now!",["سأطفئ النار بالماء","سأطفئ النار"])]},
      {npc:L3("انطفأت النار! شكراً جزيلاً يا بطل 🙏","intafa'at al-nar! shukran jazilan ya batal!","The fire is out! Thank you so much, hero!"),opts:[L3("العفو! انتبه في المرّة القادمة.","al-ʿafw! intabih fil-marra al-qadima.","You're welcome! Be careful next time."),L3("لا شكر على واجب.","la shukr ʿala wajib.","Just doing my job.")]}]};
    if(kind==="amb")return {title:"🚑 الإسعاف — Ambulance",e:"🤕",who:"المريض",steps:[
      {npc:L3("آه… أنا تعبان جدّاً، رجلي تؤلمني! 😣","ah… ana taʿban jiddan, rijli tu'limuni!","Ow… I feel very bad, my leg hurts!"),opts:[L3("لا تخف، أنا مسعف وسأساعدك.","la takhaf, ana musʿif wa-sa-usaʿiduk.","Don't worry, I'm a paramedic and I'll help you.",["لا تخف انا مسعف","لا تخف سأساعدك"])]},
      {npc:L3("أين سنذهب الآن؟","ayna sa-nadhhab al-an?","Where are we going now?"),opts:[L3("سنذهب إلى العيادة بسرعة.","sa-nadhhab ila al-ʿiyada bi-surʿa.","We'll go to the clinic quickly.")]},
      {npc:L3("شكراً لك، أنت لطيف جدّاً.","shukran lak, anta latif jiddan.","Thank you, you're very kind."),opts:[L3("سلامتك! الله يشفيك.","salamtak! allah yashfik.","Get well soon!")]}]};
    if(kind==="hosp")return {title:"🏥 العيادة — Clinic",e:"🧑‍⚕️",who:"الطبيب",steps:[
      {npc:L3("أهلاً! ماذا حدث للمريض؟","ahlan! madha hadatha lil-marid?","Hello! What happened to the patient?"),opts:[L3("سقط وجُرحت رجله.","saqata wa-juriḥat rijluh.","He fell and hurt his leg."),L3("هو مريض ويحتاج مساعدة.","huwa marid wa-yahtaj musaʿada.","He's ill and needs help.")]},
      {npc:L3("شكراً لك! سنعالجه الآن. أنت مسعف ممتاز! 👏","shukran lak! sa-nuʿalijuh al-an. anta musʿif mumtaz!","Thank you! We'll treat him now. You're an excellent paramedic!"),opts:[L3("شكراً يا دكتور!","shukran ya duktur!","Thanks, doctor!")]}]};
    if(kind==="police")return {title:"🚨 نقطة تفتيش — Police check",e:"👮",who:"الشرطي",steps:[
      {npc:L3("السلام عليكم. رخصتك من فضلك.","al-salamu ʿalaykum. rukhsatuk min fadlak.","Hello. Your licence, please."),opts:[L3(GN("وعليكم السلام. تفضّل الرخصة.","وعليكم السلام. تفضّل الرخصة."),"wa ʿalaykum al-salam. tafaddal al-rukhsa.","Peace be upon you. Here's my licence.")]},
      {npc:L3(`إلى أين ${GN("أنتَ ذاهب","أنتِ ذاهبة")}؟`,`ila ayna ${GN("anta dhahib","anti dhahiba")}?`,"Where are you going?"),opts:[L3(`أنا ${GN("ذاهب","ذاهبة")} إلى ${destAr}.`,`ana ${GN("dhahib","dhahiba")} ila ${destTr}.`,`I'm going to ${dir==="in"?"home":o.destEn||"work"}.`)]},
      {npc:L3(GN("هل ربطتَ حزام الأمان؟","هل ربطتِ حزام الأمان؟"),GN("hal rabatta hizam al-aman?","hal rabatti hizam al-aman?"),"Did you fasten your seatbelt?"),opts:[L3("نعم، ربطتُ الحزام.","naʿam, rabattu al-hizam.","Yes, I fastened my seatbelt."),L3("نعم، طبعاً!","naʿam, tabʿan!","Yes, of course!")]},
      ...(o.name?[{npc:L3("ما اسمك؟","ma ismuk?","What's your name?"),opts:[L3(`اسمي ${o.name}.`,`ismi ${o.nameTr||""}.`,`My name is ${o.nameTr||o.name}.`)]}]:[]),
      {npc:L3(`شكراً. ${GN("قُد","قودي")} بحذر، مع السلامة!`,`shukran. ${GN("qud","qudi")} bi-hadhar, maʿa al-salama!`,"Thanks. Drive carefully, goodbye!"),opts:[L3("شكراً، مع السلامة.","shukran, maʿa al-salama.","Thanks, goodbye.")]}]};
    if(kind==="fuel")return {title:"⛽ محطة البنزين — Petrol station",e:"🧑‍🔧",who:"عامل المحطة",steps:[
      {npc:L3("أهلاً وسهلاً! كيف أساعدك؟","ahlan wa sahlan! kayfa usaʿiduk?","Welcome! How can I help you?"),opts:[L3("املأ الخزّان من فضلك.","imla' al-khazzan min fadlak.","Fill the tank, please."),L3("أريد بنزين بخمسين ريالاً.","uridu banzin bi-khamsin riyalan.","I want 50 riyals of petrol.")]},
      {npc:L3("حاضر! بنزين ٩١ أم ٩٥؟","hadir! banzin wahid wa tisʿin am khamsa wa tisʿin?","Sure! 91 or 95?"),opts:[L3("٩١ من فضلك.","wahid wa tisʿin min fadlak.","91, please.",["91 من فضلك","واحد وتسعين من فضلك"]),L3("٩٥ من فضلك.","khamsa wa tisʿin min fadlak.","95, please.",["95 من فضلك","خمسه وتسعين من فضلك"])]},
      {npc:L3(`${GN("تفضّل","تفضّلي")}، الخزّان مليان! المبلغ خمسون ريالاً. كيف ${GN("ستدفع","ستدفعين")}؟`,`tafaddal, al-khazzan malyan! al-mablagh khamsun riyalan. kayfa ${GN("satadfaʿ","satadfaʿin")}?`,"Here you go, the tank is full! 50 riyals. How will you pay?"),opts:[L3("بالبطاقة، تفضّل.","bil-bitaqa, tafaddal.","By card, here you are."),L3("نقداً، تفضّل.","naqdan, tafaddal.","Cash, here you are.")],enter:()=>{fuel=1;tone(500,.2);tone(700,.2,.25);}},
      {npc:L3("شكراً لك! في أمان الله.","shukran lak! fi aman allah.","Thank you! Goodbye."),opts:[L3("شكراً، مع السلامة.","shukran, maʿa al-salama.","Thanks, goodbye.")]}]};
    if(kind==="order")return {title:"🍚 مطعم كبسة الخير — Drive-thru",e:"🧑‍🍳",who:"موظّف المطعم",steps:[
      {npc:L3(`أهلاً بك في مطعم كبسة الخير! ماذا ${GN("تريد","تريدين")} أن ${GN("تطلب","تطلبي")}؟`,`ahlan bika fi matʿam kabsat al-khayr! madha ${GN("turid","turidin")} an ${GN("tatlub","tatlubi")}?`,"Welcome to Kabsat Al-Khair restaurant! What would you like?"),
        opts:[L3("أريد كبسة لحم، من فضلك.","uridu kabsat lahm, min fadlak.","I want meat kabsa, please."),L3("أريد كبسة دجاج، من فضلك.","uridu kabsat dajaj, min fadlak.","I want chicken kabsa, please."),L3("أريد رزّاً مع سمك، من فضلك.","uridu ruzzan maʿa samak, min fadlak.","I want rice with fish, please.")],pick:["🍖","🍗","🐟"]},
      {npc:L3(`هل ${GN("تريد","تريدين")} سلطة ولبناً مع الرزّ؟`,`hal ${GN("turid","turidin")} salata wa labanan maʿa al-ruzz?`,"Would you like salad and laban with the rice?"),opts:[L3("نعم، من فضلك.","naʿam, min fadlak.","Yes, please."),L3("لا، شكراً.","la, shukran.","No, thanks.")],pick:["🥗",""]},
      {npc:L3(`وماذا ${GN("تشرب","تشربين")}؟`,`wa madha ${GN("tashrab","tashrabin")}?`,"And what would you like to drink?"),opts:[L3("عصير برتقال، من فضلك.","ʿasir burtuqal, min fadlak.","Orange juice, please."),L3("ماء، من فضلك.","ma', min fadlak.","Water, please."),L3("حليب بالشوكولاتة، من فضلك.","halib bil-shukulata, min fadlak.","Chocolate milk, please.")],pick:["🧃","💧","🥛"]},
      {npc:L3(`حاضر! المجموع خمسة وعشرون ريالاً. ${GN("تقدّم","تقدّمي")} إلى النافذة من فضلك.`,`hadir! al-majmuʿ khamsa wa ʿishrun riyalan. ${GN("taqaddam","taqaddami")} ila al-nafidha.`,"Sure! 25 riyals. Please drive to the window."),opts:[L3("شكراً!","shukran!","Thanks!")]}]};
    if(kind==="window")return {title:"🪟 نافذة الاستلام — Pick-up window",e:"🧑‍🍳",who:"موظّف المطعم",steps:[
      {npc:L3(`${GN("تفضّل","تفضّلي")} طلبك ${foodOrder.join("")}. بالعافية!`,`tafaddal talabak. bil-ʿafiya!`,"Here's your order. Enjoy!"),opts:[L3("الله يعافيك، شكراً!","allah yuʿafik, shukran!","Thank you!")]},
      {npc:L3(`هل ${GN("تريد","تريدين")} شيئاً آخر؟`,`hal ${GN("turid","turidin")} shay'an akhar?`,"Anything else?"),opts:[L3("لا، شكراً. مع السلامة.","la, shukran. maʿa al-salama.","No, thanks. Goodbye.")]}]};}
  function startTalk(kind){const sc=script(kind);talk=Object.assign(sc,{kind,i:0,ch:0,tries:0,heard:"",hit:null,state:"idle",rec:null});phase="talk";speed=0;Object.keys(keys).forEach(k=>keys[k]=0);
    boardEl.hidden=true;tone(800,.06);tone(1000,.08,.08);stepEnter();}
  function stepEnter(){const st=talk.steps[talk.i];talk.ch=0;talk.tries=0;talk.heard="";talk.hit=null;talk.state="idle";if(st.enter)st.enter();drawTalk();setTimeout(()=>speakAr(st.npc.ar),250);}
  function drawTalk(){const t=talk,st=t.steps[t.i],op=st.opts[t.ch];talkEl.hidden=false;
    const words=op.ar.split(" ");const line=t.hit?words.map((w,i)=>t.hit[i]?`<span class="ok">${w}</span>`:w).join(" "):op.ar;
    const showOk=t.state!=="good"&&(!SRC||t.tries>=2||t.micOff);
    talkEl.innerHTML=`<div class="tkbox"><div class="tktitle">${t.title} · ${ARD(t.i+1)}/${ARD(t.steps.length)}</div>
      <div class="tknpc"><span class="tke">${t.e}</span><div style="flex:1"><div class="tkar">${st.npc.ar}</div><small>${st.npc.tr} · ${st.npc.en}</small></div><button class="tkspk" id="tkNpc" title="اسمع">🔊</button></div>
      <div class="tkyou"><b>🎤 دورك! قُل بصوتك:</b>${st.opts.length>1?`<div class="tkopts">${st.opts.map((x,i)=>`<button data-tko="${i}" class="${i===t.ch?"on":""}">${x.ar}</button>`).join("")}</div>`:""}
        <div class="tkline">${line}</div>
        <div class="tkbtns">${t.state==="good"?`<button class="tkok" disabled>✅ ${PRAISE[(t.i+spoken)%PRAISE.length][0]}</button>`:`<button class="tkmic ${t.state==="listen"?"on":""}" id="tkMic">${t.state==="listen"?"👂 أسمعك… تكلّم الآن":"🎤 اضغط وتكلّم"}</button><button class="tkhear" id="tkHear">🔊 اسمع الجملة</button>${showOk?`<button class="tkok" id="tkOk">✓ قلتُها</button>`:""}`}</div>
        <div class="tkheard ${t.state==="good"?"good":t.heard?"bad":""}">${t.msg||""}</div><small>${op.tr} · ${op.en}</small></div></div>`;
    talkEl.querySelectorAll("[data-tko]").forEach(b=>b.onclick=()=>{if(t.state==="listen")return;t.ch=+b.dataset.tko;t.hit=null;t.msg="";drawTalk();});
    const q=id=>talkEl.querySelector(id);if(q("#tkNpc"))q("#tkNpc").onclick=()=>speakAr(st.npc.ar);if(q("#tkHear"))q("#tkHear").onclick=()=>speakAr(op.ar);
    if(q("#tkMic"))q("#tkMic").onclick=micPress;if(q("#tkOk"))q("#tkOk").onclick=()=>passStep(false);}
  function micPress(){const t=talk;if(!t||t.state==="listen"||t.state==="good")return;
    if(!SRC){t.msg="🎤 الميكروفون لا يعمل في هذا المتصفّح — قُلها بصوت عالٍ ثمّ اضغط ✓ (جرّب Chrome)";drawTalk();return;}
    try{speechSynthesis.cancel();}catch(e){}t.state="listen";t.msg="";drawTalk();tone(880,.05);
    t.rec=listenAr((alts,err)=>{if(talk!==t||phase!=="talk")return;t.state="idle";
      if(err==="not-allowed"||err==="service-not-allowed"||err==="nosr"||err==="start"){t.micOff=true;t.msg="🎤 اسمح للمتصفّح باستخدام الميكروفون (من شريط العنوان) — أو قُلها بصوت عالٍ واضغط ✓";drawTalk();return;}
      const op=t.steps[t.i].opts[t.ch],targets=[op.ar].concat(op.alt||[]);let best={sc:0,hit:null},bestH="";
      (alts||[]).forEach(h=>targets.forEach((tg,ti)=>{const r=scoreSay(h,tg);if(r.sc>best.sc){best={sc:r.sc,hit:ti===0?r.hit:null};bestH=h;}}));
      t.tries++;t.heard=bestH;
      if(best.sc>=.5){t.hit=best.hit||op.ar.split(" ").map(()=>true);passStep(true);return;}
      t.hit=best.hit;t.msg=bestH?`👂 سمعتُ: «${bestH}» — قريب! جرّب مرّة أخرى 💪`:"👂 لم أسمعك جيّداً — تكلّم بصوت أعلى قليلاً 🙂";tone(300,.1);drawTalk();});}
  function passStep(byVoice){const t=talk,st=t.steps[t.i];if(st.pick&&st.pick[t.ch])foodOrder.push(st.pick[t.ch]);
    if(byVoice){spoken++;stars++;try{window.onArSpoke&&window.onArSpoke();}catch(e){}const p=PRAISE[(t.i+spoken)%PRAISE.length];t.msg=`${p[0]} <small>${p[1]}${t.heard?" · «"+t.heard+"»":""}</small>`;tone(900,.08);tone(1200,.1,.1);}else t.msg="👍";
    t.state="good";drawTalk();
    setTimeout(()=>{if(talk!==t)return;t.i++;if(t.i<t.steps.length){stepEnter();return;}endTalk();},byVoice?1300:600);}
  function endTalk(){const k=talk.kind;talk=null;talkEl.hidden=true;phase="drive";tone(600,.08);tone(900,.1,.1);if(k==="fire"||k==="amb"||k==="hosp"){emTalkDone(k);return;}if(k==="bus"||k==="busend"){busTalkDone(k);return;}if(k==="wash"){washTalkDone();return;}
    if(k==="police"){police.done=true;police.active=false;say("👮 شكراً! تابع رحلتك 🚗","Thanks! Carry on",3000);}
    else if(k==="fuel"){if(goal==="fuel")goal=null;const f=STOPS.find(x=>x.k==="fuel"&&!x.done);if(f)f.done=true;say("⛽ الخزّان مليان! تابع رحلتك","Tank full — carry on",3000);}
    else if(k==="order"){const f=STOPS.find(x=>x.k==="food"&&!x.done);if(f)f.stage=1;say("🪟 قُد إلى النافذة لتأخذ طلبك (اتبع السهم)","Drive to the window to collect your order",4000);}
    else if(k==="window"){if(goal==="food")goal=null;const f=STOPS.find(x=>x.k==="food"&&!x.done);if(f)f.done=true;say(`😋 ${foodOrder.join("")} بالعافية! تابع رحلتك`,"Enjoy your meal! Carry on",3500);}}
  function adventureTick(dt){if(map.kind!=="world"||phase!=="drive")return;
    distW+=Math.abs(speed)*dt;fuel=1;
    /* the police stop you once on a trip, on the road ahead of you, in your lane */
    if(police.on&&!police.done){
      if(!police.active){if(distW>700&&Math.abs(speed)>60){const fx=Math.sin(car.h),fy=-Math.cos(car.h);let ax=null,r=0;
          RD.forEach(R=>{if(Math.abs(car.y-R)<RW2&&Math.abs(fx)>.85){ax="h";r=R;}if(Math.abs(car.x-R)<RW2&&Math.abs(fy)>.85){ax="v";r=R;}});
          if(ax){const d=ax==="h"?Math.sign(fx):Math.sign(fy),along=(ax==="h"?car.x:car.y)+d*330;
            if(along>160&&along<WW-160&&!RD.some(c=>Math.abs(along-c)<RW2+70)){const lane=ax==="h"?r-d*35:r+d*35;
              Object.assign(police,{active:true,ax,d,r,x:ax==="h"?along:lane,y:ax==="h"?lane:along});tone(700,.15,0,"square",.05);tone(950,.15,.18,"square",.05);tone(700,.15,.36,"square",.05);
              say("🚨👮 الشرطة! خفّف السرعة وقِف بجانب الشرطي","Police check! Slow down and stop next to the officer",4500);}}}}
      else{const dd=Math.hypot(car.x-police.x,car.y-police.y);if(dd<95&&Math.abs(speed)<15){startTalk("police");return;}
        const ahead=(police.ax==="h"?police.x-car.x:police.y-car.y)*police.d;if(ahead<-150||dd>700){police.active=false;distW=350;say("👮 فاتك الشرطي! قِف عندما تراه في المرّة القادمة","You missed the officer — stop when you see him",3500);}}}
    /* stops: stand still inside the yellow box to talk */
    for(const st of pending()){const z=st.k==="fuel"?map.fuel.zone:(st.stage?map.food.win:map.food.order);
      if(inR(car,z)&&Math.abs(speed)<15){startTalk(st.k==="fuel"?"fuel":(st.stage?"window":"order"));return;}}}

  /* ======================= 📍 free drive: choose where to go (tap or say it) and follow the arrow ======================= */
  const pickEl=el.querySelector("#rdPick");/* 🚕 TAXI DRIVER (free drive): pick up a passenger, LISTEN to where they want to go, take them there → fare + tip */
  const TX={on:false,pass:null,dest:null,inCar:false,t0:0,wrong:null,n:0,hint:false,drop:null,last:null};
  const txEl=document.createElement("div");txEl.hidden=true;txEl.style.cssText="position:absolute;top:54px;left:10px;z-index:5;max-width:300px;background:#fffde7;border:3px solid #fbc02d;border-radius:16px;padding:10px 12px;direction:rtl;box-shadow:0 3px 12px #0004;font-weight:800;color:#3e2723";
  const TXPT=[t=>`khudhni ila ${t} min fadlak`,t=>`uridu an adhhaba ila ${t}`,t=>`ila ${t} law samaht`,t=>`al-salamu ʿalaykum! awsilni ila ${t} min fadlak`];
  function txTr(){if(TX.dirs&&TX.cmd)return TX.cmd.tr||"";if(TX.dirs)return "al-salamu ʿalaykum! sa-adulluka ʿala al-tariq, isimaʿni jayyidan";return TX.dest?TXPT[TX.pi||0](TRP(TX.dest)):"";}
  const TXP=[d=>`خذني إلى ${d.ar} من فضلك`,d=>`أريد أن أذهب إلى ${d.ar}`,d=>`إلى ${d.ar} لو سمحت`,d=>`السلام عليكم! أوصلني إلى ${d.ar} من فضلك`];
  const TXD=()=>freeDests().filter(d=>["home","work","fuel","desert","wash","school"].indexOf(d.k)<0);
  const txX=`<button id="txX" title="إغلاق" style="position:absolute;top:6px;left:6px;border:0;border-radius:50%;width:26px;height:26px;background:#fff;box-shadow:0 1px 4px #0003;font:inherit;font-weight:900;cursor:pointer">✕</button>`;
  function txWire(){const x=txEl.querySelector("#txX");if(x)x.onclick=()=>{TX.min=true;tone(500,.05);txShow();};const mx=txEl.querySelector("#txMax");if(mx)mx.onclick=()=>{TX.min=false;tone(800,.05);txShow();};}
  function txShow(){if(!TX.on){txEl.hidden=true;return;}txEl.hidden=false;txEl.style.position="absolute";
    if(TX.min){txEl.style.padding="4px 6px";txEl.innerHTML=`<button id="txMax" style="border:0;border-radius:10px;padding:6px 10px;font:inherit;font-weight:900;background:#fdd835;cursor:pointer">🚕 ${TX.inCar?"🧑 الراكب":"تاكسي"} ▾</button>`;txWire();return;}
    txEl.style.padding="10px 12px 10px 38px";
    if(!TX.inCar){txEl.innerHTML=`🚕 <b>سائق التاكسي</b> · ركّاب: ${TX.n}<div style="font-size:13px;margin-top:4px">🙋 راكب ينتظرك على الرصيف — اتبع السهم الأصفر وقف بجانبه${TRL("rakib yantaziruk ʿala al-rasif — ittabiʿ al-sahm al-asfar")}<small style="color:#795548">A passenger is waiting — follow the yellow arrow and stop next to them</small></div>`+txX;txWire();return;}
    txEl.innerHTML=`🧑 الراكب يقول:<div style="font-size:21px;margin:6px 0 2px;color:#1a237e">«${TX.dirs&&TX.cmd?TX.cmd.t:TX.phr}»</div>${TRL(txTr())}${TX.dirs&&TX.cmd?`<div style="font-size:40px;text-align:center">${TX.cmd.e}</div>`:""}
      <div style="display:flex;gap:6px;flex-wrap:wrap"><button id="txAgain" style="border:0;border-radius:10px;padding:6px 10px;font:inherit;background:#bbdefb;cursor:pointer">🔊 اسمع مرّة ثانية</button>
      <button id="txHint" style="border:0;border-radius:10px;padding:6px 10px;font:inherit;background:${TX.hint?"#e0e0e0":"#ffe082"};cursor:pointer">💡 ${TX.hint?TX.dest.e+" "+TX.dest.ar:"مساعدة (بلا بقشيش)"}</button></div>
      <div style="font-size:12px;margin-top:6px;color:#795548">🅿️ أوصله إلى المكان وقف في موقفه · Take them there and stop in its car park</div>`+txX;txWire();
    txEl.querySelector("#txAgain").onclick=()=>speakAr(TX.dirs&&TX.cmd?TX.cmd.t:TX.phr);
    txEl.querySelector("#txHint").onclick=()=>{if(TX.hint)return;TX.hint=true;tone(600,.08);txShow();say(`💡 ${TX.dest.e} ${TX.dest.ar} — اتبع السهم الأصفر`,"Hint: follow the yellow arrow",3000);};}
  function txSpawn(){if(!TX.on||!world)return;let best=null;
    for(let k=0;k<80;k++){const r=RD[Math.floor(Math.random()*3)],ax=Math.random()<.5?"h":"v",p=430+Math.random()*1540,sd=Math.random()<.5?-1:1;if(RD.some(c=>Math.abs(p-c)<RW2+90))continue;
      const pt=ax==="h"?{x:p,y:r+sd*(RW2+14)}:{x:r+sd*(RW2+14),y:p};if(hitAt(pt.x,pt.y,12))continue;const dd=Math.hypot(pt.x-car.x,pt.y-car.y);if(!best||Math.abs(dd-500)<Math.abs(best.dd-500))best=Object.assign(pt,{dd});}
    TX.pass=best;TX.inCar=false;txShow();}
  function txBoard(){const L=TXD().filter(d=>d.k!==TX.last);TX.dest=L[Math.floor(Math.random()*L.length)];TX.dirs=TX.n%2===1;TX.cmd=null;TX.lk=null;TX.nearSaid=false;TX.phr=TX.dirs?"السلام عليكم! سأدلّك على الطريق، اسمعني جيّداً 🧭":(TX.pi=Math.floor(Math.random()*TXP.length),TXP[TX.pi](TX.dest));
    TX.inCar=true;TX.pass=null;TX.t0=performance.now();TX.hint=false;TX.wrong=null;goal=null;tone(800,.08);tone(1000,.1,.1);txShow();setTimeout(()=>speakAr(TX.phr),350);
    say("🧑 ركب الراكب! اسمع: إلى أين يريد أن يذهب؟ 👂","The passenger got in — listen: where do they want to go?",3500);}
  function txPay(d){pts(2);try{window.__gameEv&&window.__gameEv("taxi",{to:d.k,ar:d.ar});}catch(_){}const sec=(performance.now()-TX.t0)/1000,fare=3,tip=TX.hint?0:sec<70?3:sec<130?2:1;stars+=fare+tip;TX.n++;TX.last=d.k;TX.drop=d.z;TX.inCar=false;
    tone(900,.1);tone(1200,.12,.12);tone(1500,.14,.26);speakAr(tip?"شكراً جزيلاً! تفضّل الأجرة، وهذا بقشيش لك":"شكراً! تفضّل الأجرة");
    say(`💰 الأجرة ${fare}⭐${tip?` + بقشيش ${tip}⭐`:""} — أحسنت يا سائق! 🚕`,tip?`Fare + tip!`:"Fare paid!",4200);
    txEl.innerHTML=`✅ أوصلتَ الراكب إلى ${d.e} ${d.ar}!<div style="font-size:20px;margin-top:4px">💰 +${fare}⭐ ${tip?`🎁 بقشيش +${tip}⭐`:""}</div>`+(TX.min?"":txX);if(TX.min)txShow();else txWire();setTimeout(txSpawn,3500);}
  function txCheck(){if(!TX.on||map.kind!=="world"||phase!=="drive")return;
    if(TX.drop&&!inR(car,TX.drop,40))TX.drop=null;
    if(TX.pass&&!TX.inCar&&Math.hypot(car.x-TX.pass.x,car.y-TX.pass.y)<80&&Math.abs(speed)<6)txBoard();
    if(TX.inCar&&Math.abs(speed)<8){const d=TXD().find(d=>inR(car,d.z,25));if(d){if(d.k===TX.dest.k)txPay(d);else if(TX.wrong!==d.k){TX.wrong=d.k;try{window.__gameEv&&window.__gameEv("taxiwrong",{want:TX.dest.ar,got:d.ar});}catch(_){}tone(300,.15);speakAr(`لا، هذا ${d.ar}! أنا أريد ${TX.dest.ar}`);say(`🙅 «لا، هذا ${d.ar}! أنا أريد ${TX.dest.ar}»`,"Not here! Listen again 👂",4000);}}}}
  /* 🪪 DRIVER POINTS: crashes and red lights take points away, good driving gives points back (0–100, kept on your licence) */
  let drvPts=80;try{if(window.__drvPtsGet)drvPts=Math.max(0,Math.min(100,+window.__drvPtsGet()||80));}catch(e){}
  function ptsShow(d){const e=el.querySelector("#rdPts");if(!e)return;const gold=drvPts>=95;e.innerHTML=`${gold?"🥇":"🪪"} ${arN(drvPts)} <small style="font-size:11px">نقطة</small>${d?` <b style="color:${d>0?"#2e7d32":"#c62828"}">${d>0?"+":"−"}${arN(Math.abs(d))}</b>`:""}`;e.style.background=gold?"#fff8e1":"rgba(255,255,255,.92)";e.style.border=gold?"2px solid #ffb300":"0";
    if(d){clearTimeout(e._t);e._t=setTimeout(()=>ptsShow(0),1600);}}
  function pts(d){drvPts=Math.max(0,Math.min(100,drvPts+d));try{window.__drvPts&&window.__drvPts(drvPts,d);}catch(e){}ptsShow(d);}
  /* 🍚 KABSA DELIVERY: pick up an order at «مطعم كبسة الخير», READ the address, deliver it before the time runs out */
  const DL={on:false,stage:"",order:null,dest:null,t0:0,lim:0,drop:null,hint:false,n:0,msg:""};
  const dlEl=document.createElement("div");dlEl.hidden=true;dlEl.style.cssText="position:absolute;top:54px;left:10px;z-index:5;max-width:310px;background:#fff3e0;border:3px solid #fb8c00;border-radius:16px;padding:10px 12px 10px 38px;direction:rtl;box-shadow:0 3px 12px #0004;font-weight:800;color:#3e2723";
  const MENU=[["كبسة دجاج","🍗"],["كبسة لحم","🥩"],["عصير برتقال","🧃"],["لبن","🥛"],["سلطة","🥗"],["ماء","💧"]],MENUT={"كبسة دجاج":"kabsat dajaj","كبسة لحم":"kabsat lahm","عصير برتقال":"ʿasir burtuqal","لبن":"laban","سلطة":"salata","ماء":"ma'"};
  function dlShow(){if(!DL.on){dlEl.hidden=true;return;}dlEl.hidden=false;const X=`<button id="dlX" style="position:absolute;top:6px;left:6px;border:0;border-radius:50%;width:26px;height:26px;background:#fff;box-shadow:0 1px 4px #0003;font:inherit;font-weight:900;cursor:pointer">✕</button>`;
    if(DL.min){dlEl.style.padding="4px 6px";dlEl.innerHTML=`<button id="dlMax" style="border:0;border-radius:10px;padding:6px 10px;font:inherit;font-weight:900;background:#ffcc80;cursor:pointer">🍚 التوصيل ▾</button>`;dlEl.querySelector("#dlMax").onclick=()=>{DL.min=false;dlShow();};return;}
    dlEl.style.padding="10px 12px 10px 38px";let h="";
    if(DL.stage==="pick")h=`🍚 <b>توصيل الكبسة</b> · طلبات: ${arN(DL.n)}<div style="font-size:13px;margin-top:4px">🏪 اذهب إلى «مطعم كبسة الخير» وقِف عند شبّاك الاستلام — اتبع السهم${TRL("idhhab ila «matʿam kabsat al-khayr» wa-qif ʿind shubbak al-istilam")}<small style="color:#795548">Go to the kabsa restaurant pick-up window</small></div>`;
    else if(DL.order){const O=DL.order;h=`🧾 <b>طلب رقم ${arN(O.no)}</b><div style="background:#fff;border-radius:10px;padding:6px 8px;margin:6px 0;line-height:1.8">${O.items.map(it=>`${arN(it.q)} × ${it.e} ${it.ar} <small style="color:#1565c0">(${MENUT[it.ar]||""})</small>`).join("<br>")}</div>
      📍 أوصله إلى: <span style="font-size:19px;color:#1a237e">«${DL.dest.ar}»</span>${TRL("awsilhu ila: «"+TRP(DL.dest)+"»")}
      <div style="height:12px;background:#eee;border-radius:8px;overflow:hidden;margin:6px 0"><div id="dlBar" style="height:100%;width:100%;background:#43a047"></div></div><div id="dlT" style="font-size:13px"></div>
      ${DL.stage==="ask"?`<div style="margin-top:6px">🙂 الزبون: «${O.ask}»</div>${TRL("shukran! kam kabsa fil-talab?")}<div style="display:flex;gap:6px;margin-top:6px">${O.choices.map(c=>`<button data-dla="${c}" style="flex:1;border:0;border-radius:10px;padding:8px;font:inherit;font-size:18px;font-weight:900;background:#bbdefb;cursor:pointer">${arN(c)}</button>`).join("")}</div>`:
      `<div style="display:flex;gap:6px;margin-top:4px"><button id="dlSpk" style="border:0;border-radius:10px;padding:5px 9px;font:inherit;background:#bbdefb;cursor:pointer">🔊</button><button id="dlHint" style="border:0;border-radius:10px;padding:5px 9px;font:inherit;background:${DL.hint?"#e0e0e0":"#ffe082"};cursor:pointer">💡 ${DL.hint?DL.dest.e:"السهم (بلا بقشيش)"}</button></div>`}
      ${DL.msg?`<div style="margin-top:6px;color:#c62828">${DL.msg}</div>`:""}`;}
    dlEl.innerHTML=h+X;dlEl.querySelector("#dlX").onclick=()=>{DL.min=true;dlShow();};
    const sp=dlEl.querySelector("#dlSpk");if(sp)sp.onclick=()=>speakAr("أوصل الطلب إلى "+DL.dest.ar);
    const hi=dlEl.querySelector("#dlHint");if(hi)hi.onclick=()=>{DL.hint=true;dlShow();};
    dlEl.querySelectorAll("[data-dla]").forEach(b=>b.onclick=()=>{const v=+b.dataset.dla;if(v===DL.order.ans)dlPay();else{tone(260,.18);DL.msg="❌ اقرأ الطلب مرّة ثانية 🧾";try{window.__gameEv&&window.__gameEv("dlwrong",{q:DL.order.ask});}catch(e){}dlShow();}});}
  function dlNew(){const L=TXD();DL.dest=L[Math.floor(Math.random()*L.length)];const items=[];const pick=MENU.slice().sort(()=>Math.random()-.5).slice(0,2+Math.floor(Math.random()*2));
    pick.forEach(m=>items.push({ar:m[0],e:m[1],q:1+Math.floor(Math.random()*3)}));if(!items.some(i=>/كبسة/.test(i.ar)))items[0]={ar:"كبسة دجاج",e:"🍗",q:2};
    const ans=items.filter(i=>/كبسة/.test(i.ar)).reduce((a,i)=>a+i.q,0),ch=[ans,ans+1,ans>1?ans-1:ans+2].sort(()=>Math.random()-.5);
    DL.order={no:10+Math.floor(Math.random()*89),items,ask:"شكراً! كم كبسة في الطلب؟",ans,choices:ch};const z=DL.dest.z,dd=Math.hypot(z.x+z.w/2-car.x,z.y+z.h/2-car.y);
    DL.lim=Math.round(Math.max(50,Math.min(150,dd/160+40)));DL.t0=performance.now();DL.stage="go";DL.hint=false;DL.msg="";DL.wrong=null;goal=null;tone(800,.08);tone(1000,.1,.1);dlShow();setTimeout(()=>speakAr("طلب جديد! أوصله إلى "+DL.dest.ar),300);}
  function dlPay(){const sec=(performance.now()-DL.t0)/1000,late=sec>DL.lim,base=late?2:4,tip=late||DL.hint?0:3;stars+=base+tip;DL.n++;pts(3);DL.drop=DL.dest.z;
    tone(900,.1);tone(1200,.12,.12);tone(1500,.14,.26);speakAr(late?"وصلت متأخّراً… الكبسة بردت! لكن شكراً":"شكراً جزيلاً! الكبسة ساخنة ولذيذة، وهذا بقشيش لك");try{window.__gameEv&&window.__gameEv("deliver",{late});}catch(e){}
    DL.stage="done";dlEl.innerHTML=`${late?"🥶 تأخّرت! الكبسة بردت":"✅ وصل الطلب ساخناً! 🔥"}<div style="font-size:20px;margin-top:4px">💰 +${arN(base)}⭐ ${tip?`🎁 بقشيش +${arN(tip)}⭐`:""}</div>`;setTimeout(()=>{if(DL.on){DL.stage="pick";dlShow();}},3500);}
  function dlCheck(){if(!DL.on||map.kind!=="world"||phase!=="drive")return;if(DL.drop&&!inR(car,DL.drop,40))DL.drop=null;
    if(DL.stage==="pick"&&(inR(car,map.food.win,20)||inR(car,map.food.order,20))&&Math.abs(speed)<10)dlNew();
    if(DL.stage==="go"||DL.stage==="ask"){const sec=(performance.now()-DL.t0)/1000,left=Math.max(0,DL.lim-sec),bar=dlEl.querySelector("#dlBar"),tt=dlEl.querySelector("#dlT");
      if(bar){bar.style.width=(left/DL.lim*100)+"%";bar.style.background=left<15?"#e53935":left<35?"#fb8c00":"#43a047";}if(tt)tt.textContent=left>0?`⏱️ باقي ${arN(Math.ceil(left))} ثانية`:"⏱️ انتهى الوقت! أسرِع 🥶";}
    if(DL.stage==="go"&&Math.abs(speed)<8){const d=TXD().find(d=>inR(car,d.z,25));if(d){if(d.k===DL.dest.k){DL.stage="ask";DL.msg="";tone(700,.08);dlShow();speakAr(DL.order.ask);}
      else if(DL.wrong!==d.k){DL.wrong=d.k;tone(300,.15);DL.msg=`📍 هذا ${d.ar}! العنوان: «${DL.dest.ar}»`;dlShow();speakAr("هذا ليس العنوان");}}}}
  /* 🧭 TAXI DIRECTIONS: every other passenger tells you the way — right, left, straight — and says "stop here" at the end */
  const DIRW={s:["استمرّ مستقيماً","⬆️","Go straight on"],r:["عند الإشارة لفّ يميناً","➡️","Turn right at the lights"],l:["عند الإشارة لفّ يساراً","⬅️","Turn left at the lights"]};
  function txDirs(){if(!TX.on||!TX.inCar||!TX.dirs||map.kind!=="world")return;const f={x:Math.sin(car.h),y:-Math.cos(car.h)},rt={x:Math.cos(car.h),y:Math.sin(car.h)},z=TX.dest.z,dc={x:z.x+z.w/2,y:z.y+z.h/2};
    const dd=Math.hypot(dc.x-car.x,dc.y-car.y);
    if(dd<380){if(!TX.nearSaid){TX.nearSaid=true;const rgt=((dc.x-car.x)*rt.x+(dc.y-car.y)*rt.y)>0,side=rgt?"على اليمين":"على اليسار";TX.cmd={t:`قِف هنا! ${TX.dest.ar} ${side}`,e:"🅿️",en:"Stop here!",tr:`qif huna! ${TRP(TX.dest)} ʿala al-${rgt?"yamin":"yasar"}`};speakAr(TX.cmd.t);txShow();}return;}
    TX.nearSaid=false;
    for(const L of map.lights){const vx=L.x-car.x,vy=L.y-car.y,ah=vx*f.x+vy*f.y,lat=Math.abs(vx*f.y-vy*f.x),key=L.x+","+L.y;
      if(ah>60&&ah<240&&lat<RW2+15&&TX.lk!==key){TX.lk=key;const opts=[["s",f],["r",rt],["l",{x:-rt.x,y:-rt.y}]].filter(([k,v])=>{const ex=L.x+v.x*420,ey=L.y+v.y*420;return ex>0&&ex<WW&&ey>0&&ey<WW;});
        const dl=Math.hypot(dc.x-L.x,dc.y-L.y)||1;let best=opts[0],bs=-9;opts.forEach(o2=>{const sc=((dc.x-L.x)*o2[1].x+(dc.y-L.y)*o2[1].y)/dl+(o2[0]==="s"?.08:0);if(sc>bs){bs=sc;best=o2;}});
        if(!best)break;const W2=DIRW[best[0]];TX.cmd={t:W2[0],e:W2[1],en:W2[2],k:best[0],L,h0:null,tr:{s:"istamirr mustaqiman",r:"ʿind al-ishara liff yaminan",l:"ʿind al-ishara liff yasaran"}[best[0]]};speakAr(W2[0]);txShow();break;}}
    /* did he follow it? (checked when he leaves the crossing) */
    const C=TX.cmd;if(C&&C.L){const inX=Math.abs(car.x-C.L.x)<RW2&&Math.abs(car.y-C.L.y)<RW2;if(inX&&C.h0==null)C.h0=car.h;
      if(!inX&&C.h0!=null){let dh=car.h-C.h0;while(dh>Math.PI)dh-=2*Math.PI;while(dh<-Math.PI)dh+=2*Math.PI;const did=dh>.6?"r":dh<-.6?"l":"s";
        if(did===C.k){stars++;pts(1);tone(1000,.06);}else{tone(300,.12);speakAr("أوه، ليس هذا الطريق! لا بأس");try{window.__gameEv&&window.__gameEv("dirwrong",{want:C.t});}catch(e){}}TX.cmd=Object.assign({},C,{L:null});}}}
  /* 🚑🚒 EMERGENCY (free drive): a call comes in — LISTEN / READ the address, drive there fast with the siren on,
     help the person (speak!), and (ambulance) take the patient to the clinic. Other cars stop to let you pass. */
  var EM={on:false,stage:"",veh:null,dest:null,t0:0,lim:0,hint:false,n:0,min:false,msg:"",sirT:0,hosp:null,prob:"",wrong:null,wt:0};
  var emEl=document.createElement("div");emEl.hidden=true;emEl.style.cssText="position:absolute;top:54px;left:10px;z-index:5;max-width:320px;background:#ffebee;border:3px solid #e53935;border-radius:16px;padding:10px 12px 10px 38px;direction:rtl;box-shadow:0 3px 12px #0004;font-weight:800;color:#3e2723";
  const EMX=t=>String(t).replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu,"");
  function emBtn(on){const b=el.querySelector("#rdEmB");if(b)b.style.setProperty("background",on?"#e53935":"#ef9a9a","important");if(b)b.style.setProperty("color",on?"#fff":"#b71c1c","important");}
  function emOff(){EM.on=false;EM.stage="";EM.veh=null;emShow();emBtn(false);}
  function emShow(){if(!EM.on){emEl.hidden=true;return;}emEl.hidden=false;const X=`<button id="emX" style="position:absolute;top:6px;left:6px;border:0;border-radius:50%;width:26px;height:26px;background:#fff;box-shadow:0 1px 4px #0003;font:inherit;font-weight:900;cursor:pointer">✕</button>`;
    if(EM.min){emEl.style.padding="4px 6px";emEl.innerHTML=`<button id="emMax" style="border:0;border-radius:10px;padding:6px 10px;font:inherit;font-weight:900;background:#ef9a9a;cursor:pointer">🚨 الطوارئ ▾</button>`;emEl.querySelector("#emMax").onclick=()=>{EM.min=false;emShow();};return;}
    emEl.style.padding="10px 12px 10px 38px";let h="";const V=EM.veh==="fire"?"🚒 سيّارة الإطفاء":"🚑 سيّارة الإسعاف";
    if(EM.stage==="wait")h=`🚨 <b>مركز الطوارئ</b> · أنقذتَ: ${arN(EM.n)}<div style="font-size:14px;margin-top:4px">📞 انتظر… سيأتي بلاغ بعد قليل${TRL("intazir… sa-ya'ti balagh baʿda qalil")}<small style="color:#795548">Wait for the next emergency call</small></div>`;
    else if(EM.stage==="go"||EM.stage==="hosp"){h=`📞 <b>بلاغ طوارئ!</b> · ${V}<div style="font-size:18px;margin:6px 0;color:#b71c1c;line-height:1.5">${EM.stage==="hosp"?"🚑 خذ المريض إلى «العيادة» 🏥 بسرعة!":EM.prob}</div>${TRL(EM.stage==="hosp"?"khudh al-marid ila «al-ʿiyada» bi-surʿa!":EM.probTr)}
      ${EM.stage==="go"?`📍 المكان: <span style="font-size:19px;color:#1a237e">«${EM.dest.ar}»</span>${TRL("al-makan: «"+TRP(EM.dest)+"»")}`:""}
      <div style="height:12px;background:#eee;border-radius:8px;overflow:hidden;margin:6px 0"><div id="emBar" style="height:100%;width:100%;background:#43a047"></div></div><div id="emT" style="font-size:13px"></div>
      ${EM.stage==="go"?`<div style="display:flex;gap:6px;margin-top:4px"><button id="emSpk" style="border:0;border-radius:10px;padding:5px 9px;font:inherit;background:#bbdefb;cursor:pointer">🔊</button><button id="emHint" style="border:0;border-radius:10px;padding:5px 9px;font:inherit;background:${EM.hint?"#e0e0e0":"#ffe082"};cursor:pointer">💡 ${EM.hint?EM.dest.e:"السهم (بلا مكافأة)"}</button></div>`:""}
      <div style="font-size:12px;color:#6d4c41;margin-top:4px">🚦 السيّارات تقف لتفسح لك الطريق</div>
      ${EM.msg?`<div style="margin-top:6px;color:#c62828">${EM.msg}</div>`:""}`;}
    emEl.innerHTML=h+X;emEl.querySelector("#emX").onclick=()=>{EM.min=true;emShow();};
    const sp=emEl.querySelector("#emSpk");if(sp)sp.onclick=()=>speakAr(EMX(EM.prob)+" المكان: "+EM.dest.ar);
    const hi=emEl.querySelector("#emHint");if(hi)hi.onclick=()=>{EM.hint=true;emShow();};}
  function emNew(){const L=TXD().filter(d=>d.k!=="doctor"&&d.k!=="home"&&d.k!=="desert"&&Math.hypot(d.z.x+d.z.w/2-car.x,d.z.y+d.z.h/2-car.y)>350);if(!L.length)return;
    EM.dest=L[Math.floor(Math.random()*L.length)];EM.veh=EM.n%2?"fire":"amb";const a=EM.dest.ar;
    const ta=TRP(EM.dest),P=EM.veh==="fire"?[[`🔥 حريق في «${a}»! أسرِع!`,`hariq fi «${ta}»! asriʿ!`],[`🔥 دخان كثير يخرج من «${a}»!`,`dukhan kathir yakhruj min «${ta}»!`]]:[[`🤕 ولد سقط وجُرحت رجله عند «${a}»`,`walad saqata wa-juriḥat rijluh ʿind «${ta}»`],[`🤒 رجل مريض جدّاً في «${a}»`,`rajul marid jiddan fi «${ta}»`],[`👵 جدّة تعبانة عند «${a}»`,`jadda taʿbana ʿind «${ta}»`]];
    const PP=P[Math.floor(Math.random()*P.length)];EM.prob=PP[0];EM.probTr=PP[1];const z=EM.dest.z,dd=Math.hypot(z.x+z.w/2-car.x,z.y+z.h/2-car.y);
    EM.lim=Math.round(Math.max(45,Math.min(140,dd/150+35)));EM.t0=performance.now();EM.stage="go";EM.hint=false;EM.msg="";EM.wrong=null;goal=null;
    [0,.35,.7].forEach(t=>{tone(720,.3,t,"square",.04);tone(960,.3,t+.17,"square",.04);});emShow();setTimeout(()=>speakAr("بلاغ طوارئ! "+EMX(EM.prob)),900);}
  function emTalkDone(k){if(k==="amb"){EM.hosp=map.places.find(p=>p.k==="doctor");if(!EM.hosp){emPay();return;}EM.stage="hosp";EM.t1=performance.now();
      const z=EM.hosp.lot,dd=Math.hypot(z.x+z.w/2-car.x,z.y+z.h/2-car.y);EM.lim2=Math.round(Math.max(40,Math.min(120,dd/150+30)));EM.msg="";emShow();speakAr("المريض في السيّارة. خذه إلى العيادة بسرعة!");return;}
    emPay();}
  function emPay(){const left=EM.stage==="hosp"?EM.lim2-(performance.now()-EM.t1)/1000:EM.lim-(performance.now()-EM.t0)/1000,late=left<0,base=late?2:4,tip=late||EM.hint?0:3;
    stars+=base+tip;EM.n++;pts(3);try{window.__gameEv&&window.__gameEv("emergency",{veh:EM.veh,late});}catch(e){}
    tone(900,.1);tone(1200,.12,.12);tone(1500,.14,.26);const fire=EM.veh==="fire";speakAr(fire?"أحسنت يا بطل! أطفأتَ الحريق":"أحسنت! أنقذتَ المريض، أنت مسعف ممتاز");
    EM.stage="done";emEl.style.padding="10px 12px";emEl.innerHTML=`${fire?"🚒💦 أطفأتَ الحريق!":"🚑❤️ أنقذتَ المريض!"} ${late?"(تأخّرتَ قليلاً)":"⚡ بسرعة!"}<div style="font-size:20px;margin-top:4px">⭐ +${arN(base)} ${tip?`🎁 مكافأة +${arN(tip)}⭐`:""}</div>`;
    setTimeout(()=>{if(EM.on){EM.stage="wait";EM.wt=7;emShow();}},3800);}
  function emCheck(dt){if(!EM.on||map.kind!=="world")return;
    if(EM.stage==="wait"){EM.wt-=dt;if(EM.wt<=0)emNew();return;}
    if(EM.stage==="go"||EM.stage==="hosp"){const lim=EM.stage==="hosp"?EM.lim2:EM.lim,sec=(performance.now()-(EM.stage==="hosp"?EM.t1:EM.t0))/1000,left=Math.max(0,lim-sec),bar=emEl.querySelector("#emBar"),tt=emEl.querySelector("#emT");
      if(bar){bar.style.width=(left/lim*100)+"%";bar.style.background=left<15?"#e53935":left<35?"#fb8c00":"#43a047";}if(tt)tt.textContent=left>0?`⏱️ باقي ${arN(Math.ceil(left))} ثانية`:"⏱️ انتهى الوقت! أسرِع!";
      EM.sirT-=dt;if(EM.sirT<=0&&Math.abs(speed)>5){EM.sirT=.62;EM.sw=!EM.sw;tone(EM.sw?960:720,.3,0,"square",.022);}}
    if(phase!=="drive"||Math.abs(speed)>=8)return;
    if(EM.stage==="go"){const d=TXD().find(d=>inR(car,d.z,25));if(d){if(d.k===EM.dest.k)startTalk(EM.veh==="fire"?"fire":"amb");
        else if(EM.wrong!==d.k){EM.wrong=d.k;tone(300,.15);EM.msg=`📍 هذا ${d.ar}! البلاغ: «${EM.dest.ar}»`;emShow();speakAr("ليس هذا المكان");}}}
    else if(EM.stage==="hosp"&&EM.hosp&&inR(car,EM.hosp.lot,20))startTalk("hosp");}
  function emBind(){const b=el.querySelector("#rdEmB");if(!b)return;
    b.onclick=()=>{if(EM.on){emOff();tone(400,.08);return;}EM.on=true;EM.min=false;emBtn(true);tone(900,.08);
      if(TX.on){TX.on=false;TX.pass=null;TX.inCar=false;txShow();const tb2=el.querySelector("#rdTaxiB");if(tb2)tb2.style.background="#fdd835";}
      if(DL.on){DL.on=false;DL.stage="";dlShow();const db=el.querySelector("#rdDelB");if(db)db.style.background="#ffcc80";}
      EM.stage="wait";EM.wt=map.kind==="world"?2:4;emShow();speakAr("أنت الآن في فريق الطوارئ! انتظر البلاغ");};
    ["#rdTaxiB","#rdDelB"].forEach(id=>{const x=el.querySelector(id);if(x){const oc=x.onclick;x.onclick=function(){if(EM.on)emOff();return oc&&oc.apply(this,arguments);};}});
    const rb=el.querySelector("#rdRadB");if(rb)rb.onclick=()=>{RAD.on=!RAD.on;rb.style.setProperty("background",RAD.on?"#0288d1":"#b3e5fc","important");rb.style.setProperty("color",RAD.on?"#fff":"#01579b","important");tone(RAD.on?900:400,.08);
      if(RAD.on){RAD.t=1.5;RAD.last=null;radShow();}else{radEl.hidden=true;try{speechSynthesis.cancel();}catch(e){}}};}

  /* 🌪️🌧️ WEATHER (free drive): sunny → sandstorm or rain → sunny. The radio warns you first. Fog + lights + slow down. */
  var WX={k:"sun",vis:"sun",amt:0,tgt:0,next:100+Math.random()*60,warn:false,nk:null};
  var wxEl=document.createElement("div");wxEl.className="rdwx";
  if(!document.getElementById("rdwxCss")){const st=document.createElement("style");st.id="rdwxCss";st.textContent=`.rdwx{position:absolute;inset:0;pointer-events:none;z-index:2;opacity:0}
.rdwx.dust{background:radial-gradient(ellipse at center,rgba(222,184,120,.25),rgba(190,140,70,.62)),repeating-linear-gradient(100deg,rgba(255,230,180,0) 0 18px,rgba(255,230,180,.22) 18px 22px);background-size:100% 100%,300px 300px;animation:rdwxd 1.1s linear infinite}
@keyframes rdwxd{to{background-position:0 0,-300px 40px}}
.rdwx.rain{background:linear-gradient(rgba(40,60,90,.22),rgba(40,60,90,.22)),repeating-linear-gradient(105deg,rgba(200,220,255,0) 0 14px,rgba(210,228,255,.5) 14px 15px);background-size:100% 100%,60px 60px;animation:rdwxr .3s linear infinite}
@keyframes rdwxr{to{background-position:0 0,-16px 60px}}`;document.head.appendChild(st);}
  function wxIcon(){return WX&&WX.vis!=="sun"&&WX.amt>.3?(WX.vis==="rain"?"🌧️ ":"🌪️ "):"";}
  const WXT={dust:["تنبيه من الأرصاد: عاصفة رملية قادمة بعد قليل! شغّلوا الأنوار وخفّفوا السرعة.","Weather alert: a sandstorm is coming! Lights on, slow down."],
    rain:["تنبيه من الأرصاد: أمطار قادمة بعد قليل! الطريق سيكون زَلِقاً، قُودوا ببطء.","Weather alert: rain is coming! The road will be slippery."],
    sun:["خبر جميل: الجوّ سيصبح صحواً ومشمساً بعد قليل ☀️","Good news: it will be clear and sunny soon."]};
  function wxTick(dt){if(!map||map.kind!=="world")return;WX.next-=dt;
    if(!WX.warn&&WX.next<18){WX.warn=true;WX.nk=WX.k==="sun"?"rain":"sun";   /* no sandstorm any more (teacher asked) */radioSay(WXT[WX.nk][0],WXT[WX.nk][1],{q:"📻 ماذا قال المذيع عن الطقس؟",ans:WX.nk},true);}
    if(WX.next<=0){WX.k=WX.nk||"sun";WX.warn=false;WX.next=WX.k==="sun"?140+Math.random()*100:75+Math.random()*45;if(WX.k!=="sun"){WX.vis=WX.k;tone(220,.6,0,"sawtooth",.02);}}
    WX.tgt=WX.k==="sun"?0:1;const sp=dt*.13;WX.amt+=Math.max(-sp,Math.min(sp,WX.tgt-WX.amt));if(WX.amt<.01&&WX.k==="sun")WX.vis="sun";
    wxEl.className="rdwx "+(WX.vis==="sun"?"":WX.vis);wxEl.style.opacity=String(WX.amt);
    if(RAD.on&&phase!=="talk"){RAD.t-=dt;if(RAD.t<=0){RAD.t=40+Math.random()*15;radioNext();}}}

  /* 📻 RADIO «راديو الرياض»: short Arabic news — weather, traffic, the time, fun facts — sometimes with a quick question */
  var RAD={on:false,t:2,i:0,last:null};
  var radEl=document.createElement("div");radEl.hidden=true;radEl.style.cssText="position:absolute;top:54px;right:10px;z-index:5;max-width:290px;background:#e1f5fe;border:3px solid #0288d1;border-radius:16px;padding:10px 12px;direction:rtl;box-shadow:0 3px 12px #0004;font-weight:800;color:#01579b";
  function radShow(){if(!RAD.on){radEl.hidden=true;return;}radEl.hidden=false;const R=RAD.last;
    radEl.innerHTML=`<div style="display:flex;align-items:center;gap:6px"><b style="flex:1">📻 راديو الرياض <small style="opacity:.7">FM ٩٩</small></b><button id="radRe" style="border:0;border-radius:10px;padding:3px 8px;font:inherit;background:#fff;cursor:pointer">🔊</button><button id="radMin" style="border:0;border-radius:50%;width:24px;height:24px;background:#fff;font:inherit;cursor:pointer">✕</button></div>
      ${R?`<div style="font-size:17px;margin:6px 0;line-height:1.55;color:#0d47a1">${R.ar}</div><small style="color:#546e7a">${R.en}</small>
      ${R.q&&!R.done?`<div style="margin-top:6px;color:#3e2723">${R.q.q}</div><div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:5px">${R.q.ch.map(c=>`<button data-rq="${c[0]}" style="flex:1;border:0;border-radius:10px;padding:6px 4px;font:inherit;font-size:14px;font-weight:900;background:#fff;cursor:pointer">${c[1]}</button>`).join("")}</div>`:""}
      ${R.done?`<div style="margin-top:6px;color:#2e7d32">${R.done}</div>`:""}`:`<div style="font-size:14px;margin-top:6px">🎵 … استمع إلى الأخبار بعد قليل</div>`}`;
    radEl.querySelector("#radRe").onclick=()=>{if(RAD.last)speakAr(RAD.last.ar);};radEl.querySelector("#radMin").onclick=()=>{const rb=el.querySelector("#rdRadB");if(rb)rb.click();else{RAD.on=false;radEl.hidden=true;}};
    radEl.querySelectorAll("[data-rq]").forEach(b=>b.onclick=()=>{const R2=RAD.last;if(!R2||R2.done)return;if(b.dataset.rq===R2.q.ans){stars++;pts(1);tone(1000,.08);tone(1300,.1,.1);R2.done="✅ صحيح! أحسنت الاستماع ⭐";try{window.__gameEv&&window.__gameEv("radio");}catch(e){}}
      else{tone(260,.18);R2.done=`❌ لا — اسمع مرّة ثانية 🔊`;try{window.__gameEv&&window.__gameEv("radiowrong",{q:R2.ar});}catch(e){}setTimeout(()=>{if(RAD.last===R2){R2.done=null;radShow();}},1800);}radShow();});}
  const WXQ=[["sun","☀️ مشمس"],["dust","🌪️ عاصفة رملية"],["rain","🌧️ مطر"]];
  function radioSay(ar,en,q,force){if(!RAD.on&&!force)return;let Q=null;
    if(q&&q.ans&&WXQ.some(w=>w[0]===q.ans))Q={q:q.q,ans:q.ans,ch:WXQ.slice().sort(()=>Math.random()-.5)};else if(q&&q.ch)Q=q;
    RAD.last={ar,en,q:Q,done:null};if(!RAD.on)return;radShow();if(phase!=="talk"){tone(660,.06);tone(880,.08,.08);setTimeout(()=>speakAr(ar),350);}}
  function radioNext(){const k=RAD.i++%5,pl=(map.places||[]).filter(p=>p.k!=="desert");
    if(k===0){const W={sun:["الطقس الآن في الرياض: الجوّ مشمس وحارّ، ودرجة الحرارة خمس وثلاثون درجة.","Riyadh weather: sunny and hot, 35 degrees."],dust:["الطقس الآن: عاصفة رملية! الرؤية ضعيفة. شغّلوا الأنوار وخفّفوا السرعة.","Weather now: sandstorm! Low visibility."],rain:["الطقس الآن: المطر ينزل في الرياض! الطريق زَلِق، قُودوا ببطء.","Weather now: it's raining! Slippery roads."]}[WX.k];radioSay(W[0],W[1],{q:"📻 كيف الطقس الآن؟",ans:WX.k});}
    else if(k===1&&pl.length>=3){const s=pl.slice().sort(()=>Math.random()-.5).slice(0,3),p=s[0];radioSay(`أخبار المرور: يوجد زحام قرب ${p.ar}. خذوا طريقاً آخر.`,`Traffic: there's a jam near the ${p.k}.`,{q:"📻 أين الزحام؟",ans:p.k,ch:s.map(x=>[x.k,x.e+" "+x.ar]).sort(()=>Math.random()-.5)});}
    else if(k===2){const hr=window.__gameHour||12,H=Math.floor(hr),h12=((H+11)%12)+1,pm=H>=12;radioSay(`الساعة الآن ${arN(h12)} ${pm?"مساءً":"صباحاً"}. أنتم تستمعون إلى راديو الرياض.`,`It's ${h12} ${pm?"pm":"am"}. You're listening to Radio Riyadh.`,{q:"📻 هل الوقت صباحاً أم مساءً؟",ans:pm?"pm":"am",ch:[["am","🌅 صباحاً"],["pm","🌇 مساءً"]]});}
    else{const F=[["هل تعلم؟ برج المملكة من أطول الأبراج في الرياض.","Did you know? Kingdom Tower is one of the tallest towers in Riyadh."],["هل تعلم؟ الجمل يستطيع أن يمشي أيّاماً بدون ماء.","Did you know? A camel can walk for days without water."],
        ["تذكير: اربطوا حزام الأمان دائماً.","Reminder: always wear your seatbelt."],["تذكير: عند الإشارة الحمراء نقف، وعند الخضراء نمشي.","Reminder: stop at red, go at green."],["هل تعلم؟ الضبّ يعيش في الصحراء ويحفر جُحراً تحت الرمل.","Did you know? The dhub lizard lives in the desert in a burrow."],
        ["هل تعلم؟ مترو الرياض فيه ستّة خطوط بألوان مختلفة.","Did you know? Riyadh Metro has six coloured lines."]];const f=F[(RAD.i*7)%F.length];radioSay(f[0],f[1],null);}}

  /* 🦎 DHUB (Uromastyx) lizards in the desert: they sun themselves near their burrows; a car scares them back in.
     Get out and walk up QUIETLY to find one → learn the word + a fact ⭐ */
  var dhubs=[];const dhSeen=new Set();
  var dhEl=document.createElement("div");dhEl.hidden=true;dhEl.style.cssText="position:absolute;top:54px;left:50%;transform:translateX(-50%);z-index:6;max-width:330px;background:#fff8e1;border:3px solid #f9a825;border-radius:16px;padding:10px 14px;direction:rtl;box-shadow:0 3px 12px #0004;font-weight:800;color:#3e2723;text-align:center";
  const DHF=[["🦎 هذا ضَبّ! يعيش في الصحراء، ويحفر جُحراً تحت الرمل.","This is a dhub (spiny-tailed lizard). It lives in a burrow."],["🦎 الضَّبّ يحبّ الشمس! يجلس عليها ليصبح دافئاً ☀️","Dhubs love lying in the sun to warm up."],
    ["🦎 الضَّبّ يأكل النباتات والأزهار 🌼","Dhubs eat plants and flowers."],["🦎 ذيل الضَّبّ فيه أشواك! يحمي به نفسه.","Its tail is spiky — it uses it to protect itself."],["🦎 عندما يخاف الضَّبّ يركض بسرعة إلى جُحره!","When it's scared, it runs into its burrow!"]];
  function dhubSpot(){for(let k=0;k<40;k++){const a=Math.random()*Math.PI*2,d=250+Math.random()*450,x=car.x+Math.cos(a)*d,y=car.y+Math.sin(a)*d;if(outTown(x,y,90)&&!duneHit(x,y,26)&&!inTrkBox(x,y))return {x,y};}return null;}
  function dhubTick(dt){if(!map||map.kind!=="world"||!map.desert)return;const me=inCar()?car:man;
    if(!dhubs.length){const D=map.desert;for(let k=0;k<9;k++){const x=D.camp.x-350+((k*211)%800),y0=D.road.y+(k%2?1:-1)*(120+(k*131)%420),y=inTrkBox(x,y0)?D.road.y+(120+(k*131)%420):y0;dhubs.push({id:k,x,y,bx:x+20,by:y+12,h:k*1.7,st:"bask",t:2+k%4,hid:0,bob:0});}}
    const out=outTown(me.x,me.y,-150);
    dhubs.forEach(d=>{if(out&&Math.hypot(d.bx-me.x,d.by-me.y)>1500){const p=dhubSpot();if(p){d.x=p.x;d.y=p.y;d.bx=p.x+18;d.by=p.y+10;d.st="bask";d.hid=0;}}
      const dc=Math.hypot(d.x-car.x,d.y-car.y),dm=Math.hypot(d.x-man.x,d.y-man.y),walking=!inCar();
      if(d.st==="hide"){d.hid-=dt;if(d.hid<=0&&dc>160&&(!walking||dm>90)){d.st="bask";d.t=3;d.x=d.bx;d.y=d.by;}return;}
      if(walking&&dm<70&&!dhSeen.has(d.id)&&d.st!=="run"){dhSeen.add(d.id);const f=DHF[dhSeen.size%DHF.length];stars++;tone(800,.08);tone(1100,.1,.1);tone(1400,.12,.22);
        dhEl.hidden=false;dhEl.innerHTML=`<div style="font-size:42px;line-height:1">🦎</div><div style="font-size:24px;color:#e65100">ضَبّ</div><div style="font-size:15px;margin:4px 0">${f[0]}</div><small style="color:#795548">${f[1]}</small><div style="margin-top:4px">⭐ +١ · ${arN(dhSeen.size)} 🦎</div>`;
        speakAr(f[0]);try{window.__gameEv&&window.__gameEv("dhub");}catch(e){}clearTimeout(dhEl._t);dhEl._t=setTimeout(()=>{dhEl.hidden=true;},6000);d.st="bask";d.t=2.5;}
      if(dc<120&&Math.abs(speed)>5||walking&&dm<32){d.st="run";}
      if(d.st==="run"){const ang=Math.atan2(d.bx-d.x,-(d.by-d.y));d.h=ang;const dd=Math.hypot(d.bx-d.x,d.by-d.y),st=Math.min(dd,95*dt);d.x+=Math.sin(ang)*st;d.y-=Math.cos(ang)*st;d.bob+=dt*30;if(dd<3){d.st="hide";d.hid=6+Math.random()*4;}return;}
      d.t-=dt;if(d.t<0){d.t=2+Math.random()*4;if(d.st==="bask"&&Math.random()<.55){d.st="walk";d.h=Math.random()*Math.PI*2;}else d.st="bask";}
      if(d.st==="walk"){const nx=d.x+Math.sin(d.h)*14*dt,ny=d.y-Math.cos(d.h)*14*dt;if(Math.hypot(nx-d.bx,ny-d.by)>70||duneHit(nx,ny,10)){d.h+=Math.PI*.8;return;}d.x=nx;d.y=ny;d.bob+=dt*10;}else d.bob+=dt*2;});}

  /* ======= shared: turn the other free-drive jobs off when one starts ======= */
  function jobsOff(keep){if(keep!=="tx"&&TX.on){TX.on=false;TX.pass=null;TX.inCar=false;txShow();const b=el.querySelector("#rdTaxiB");if(b)b.style.background="#fdd835";}
    if(keep!=="dl"&&DL.on){DL.on=false;DL.stage="";dlShow();const b=el.querySelector("#rdDelB");if(b)b.style.background="#ffcc80";}
    if(keep!=="em"&&EM.on)emOff();if(keep!=="rc"&&RC.on)rcOff();if(keep!=="bus"&&BUS.on)busOff();if(keep!=="tech"&&TECH&&TECH.on)techOff();if(keep!=="ch"&&CH&&CH.on)chOff();if(keep!=="pr"&&PR&&PR.on)prOff();if(keep!=="ad"&&AD&&AD.on)adOff();if(keep!=="tr"&&TR&&TR.on)trOff();if(keep!=="th"&&TH&&TH.on)thOff();if(keep!=="wf"&&WF&&WF.on)wfOff();}
  function jobBtn(id,on,c1,c2,f1,f2){const b=el.querySelector(id);if(!b)return;b.style.setProperty("background",on?c1:c2,"important");b.style.setProperty("color",on?f1:f2,"important");}
  const cardCss="position:absolute;top:54px;left:10px;z-index:5;max-width:320px;border-radius:16px;padding:10px 12px 10px 38px;direction:rtl;box-shadow:0 3px 12px #0004;font-weight:800;color:#3e2723;";
  const xBtn=id=>`<button id="${id}" style="position:absolute;top:6px;left:6px;border:0;border-radius:50%;width:26px;height:26px;background:#fff;box-shadow:0 1px 4px #0003;font:inherit;font-weight:900;cursor:pointer">✕</button>`;

  /* 🏁 RACE: race to a place the game ANNOUNCES in Arabic — against the orange car, or against ANOTHER PLAYER (live).
     The finish line is on the ROAD in front of the place (not its car park), so you don't drive into the place by mistake.
     Red lights cost you +5 seconds. */
  var RC={on:false,stage:"",dest:null,fin:null,path:null,len:0,prog:0,sp:138,t0:0,reds0:0,cnt:0,min:false,res:null,rx:0,ry:0,rh:0,wins:0,said:0};
  var DU=null;   /* a live race with another player: {id, role:"host"|"guest", other, otherName, destK, stage:"inviting"|"ready"|"race"|"done", meRdy, themRdy, myFin, theirFin, d0} */
  var rcEl=document.createElement("div");rcEl.hidden=true;rcEl.style.cssText=cardCss+"background:#f3e5f5;border:3px solid #8e24aa";
  function rcSend(p){try{return window.raceSend&&DU?window.raceSend(Object.assign({id:DU.id,to:DU.other||null},p)):false;}catch(e){return false;}}
  function rcOff(){if(DU&&DU.stage!=="done")rcSend({t:"quit"});DU=null;RC.on=false;RC.stage="";rcEl.hidden=true;jobBtn("#rdRaceB",false,"#8e24aa","#e1bee7","#fff","#4a148c");}
  function finOf(d){const dc={x:d.z.x+d.z.w/2,y:d.z.y+d.z.h/2};let best=null,bd=1e9;RD.forEach(r=>{const dv=Math.abs(dc.x-r),dh=Math.abs(dc.y-r);if(dv<bd){bd=dv;best={x:r,y:dc.y};}if(dh<bd){bd=dh;best={x:dc.x,y:r};}});
    const c={x:Math.max(80,Math.min(WW-80,best.x)),y:Math.max(80,Math.min(WW-80,best.y))};return {x:c.x-RW2,y:c.y-RW2,w:RW2*2,h:RW2*2,cx:c.x,cy:c.y};}
  const oName=()=>DU?(DU.otherName||"اللاعب"):"المنافس";
  function rcShow(){if(!RC.on){rcEl.hidden=true;return;}/* during the race: no card (teacher asked) */if(RC.stage==="go"){rcEl.hidden=true;return;}rcEl.hidden=false;
    /* small countdown only (teacher asked) */if(RC.stage==="count"){rcEl.style.padding="4px 12px";rcEl.innerHTML=`<b style="font-size:22px;color:#6a1b9a">🏁 ${["انطلق!","١","٢","٣"][Math.max(0,Math.ceil(RC.cnt))]||"٣"}</b>`;return;}let h="";
    if(RC.min){rcEl.style.padding="4px 6px";rcEl.innerHTML=`<button id="rcMax" style="border:0;border-radius:10px;padding:6px 10px;font:inherit;font-weight:900;background:#e1bee7;cursor:pointer">🏁 السباق ▾</button>`;rcEl.querySelector("#rcMax").onclick=()=>{RC.min=false;rcShow();};return;}
    rcEl.style.padding="10px 12px 10px 38px";const dTr=RC.dest?TRP(RC.dest):"";
    if(RC.stage==="count")h=`🏁 <b>السباق إلى «${RC.dest.ar}» ${RC.dest.e}</b>${TRL("al-sibaq ila «"+dTr+"»")}${DU?`<div style="font-size:13px">👥 ضدّ: <b>${oName()}</b></div>`:""}<div style="font-size:54px;text-align:center;color:#6a1b9a">${["انطلق!","١","٢","٣"][Math.max(0,Math.ceil(RC.cnt))]||"٣"}</div>`;
    else if(RC.stage==="go"){const me=Math.round((performance.now()-RC.t0)/1000),pen=(reds-RC.reds0)*5;
      const op=DU?Math.max(0,Math.min(100,Math.round((1-Math.hypot(RC.rx-RC.fin.cx,RC.ry-RC.fin.cy)/(DU.d0||1))*100))):Math.round(RC.prog/RC.len*100);
      h=`🏁 <b>السباق إلى:</b> <span style="font-size:20px;color:#1a237e">«${RC.dest.ar}»</span>${TRL("al-sibaq ila: «"+dTr+"»")}
      <div style="height:12px;background:#eee;border-radius:8px;overflow:hidden;margin:8px 0 4px;position:relative"><div style="position:absolute;inset:0;width:${op}%;background:#ff6f00"></div></div><small>🧡 ${oName()}: ${arN(op)}٪</small>
      ${DU&&DU.theirFin!=null?`<div style="color:#c62828">⚠️ ${oName()} وصل! أكمل السباق</div>`:""}
      <div style="font-size:13px;margin-top:4px">⏱️ ${arN(me)} ث ${pen?`· 🚦 عقوبة +${arN(pen)} ث`:""}</div>
      <div style="font-size:12px;color:#6d4c41">🏁 مُرّ من خطّ النهاية على الشارع أمام المكان · لا تقطع الإشارة الحمراء!</div>${TRL("murr min khatt al-nihaya ʿala al-shariʿ · la taqtaʿ al-ishara al-hamra'!")}`;}
    else if(RC.stage==="done")h=RC.res;
    else if(DU&&DU.stage==="inviting")h=`👥 <b>دعوة سباق</b><div style="font-size:14px;margin-top:4px">📨 أرسلتُ الدعوة… ننتظر لاعباً يقبل</div>${TRL("arsaltu al-daʿwa… nantazir laʿiban yaqbal")}<button id="rcCancel" style="margin-top:6px;border:0;border-radius:10px;padding:6px 10px;font:inherit;background:#fff;cursor:pointer">✕ إلغاء</button>`;
    else if(DU&&DU.stage==="ready")h=`👥 <b>سباق مع ${oName()}</b><div style="font-size:14px;margin-top:4px">${DU.meRdy?"✅ أنت عند خطّ البداية — ننتظر "+oName():"🚗 اركب السيّارة واخرج إلى الشارع"}</div>${TRL(DU.meRdy?"anta ʿind khatt al-bidaya — nantazir":"irkab al-sayyara wa-ukhruj ila al-shariʿ")}`;
    else h=`🏁 <b>السباق</b> · فزتَ: ${arN(RC.wins)}<div style="font-size:14px;margin-top:4px">${map.kind==="world"?"⏳ يبدأ سباق مع السيّارة البرتقالية بعد قليل…":"🚗 اخرج إلى الشارع ليبدأ السباق"}</div>${TRL(map.kind==="world"?"yabda' sibaq baʿda qalil…":"ukhruj ila al-shariʿ")}
      <button id="rcDuel" style="margin-top:6px;border:0;border-radius:10px;padding:7px 10px;font:inherit;font-weight:900;background:#ce93d8;cursor:pointer">👥 تسابق مع لاعب آخر<small style="display:block;font-size:11px">Race another player</small></button>`;
    rcEl.innerHTML=h+xBtn("rcX");rcEl.querySelector("#rcX").onclick=()=>{RC.min=true;rcShow();};
    const db=rcEl.querySelector("#rcDuel");if(db)db.onclick=duelInvite;const cb=rcEl.querySelector("#rcCancel");if(cb)cb.onclick=()=>{rcSend({t:"quit"});DU=null;RC.stage="wait";RC.wt=8;rcShow();};}
  function rcStart(d,s){RC.dest=d;RC.fin=finOf(d);const near=v=>RD.reduce((a,r)=>Math.abs(r-v)<Math.abs(a-v)?r:a,RD[0]),fc={x:RC.fin.cx,y:RC.fin.cy};
    const vx=near(s.x),hy=near(fc.y);RC.path=[s,{x:vx,y:s.y},{x:vx,y:hy},{x:fc.x,y:hy},fc];RC.len=0;for(let i=1;i<RC.path.length;i++)RC.len+=Math.hypot(RC.path[i].x-RC.path[i-1].x,RC.path[i].y-RC.path[i-1].y);
    RC.prog=0;RC.said=0;RC.rx=s.x;RC.ry=s.y;RC.rh=car.h;RC.stage="count";RC.cnt=3.2;rcShow();speakAr(`السباق إلى ${RC.dest.ar}! استعدّ… ثلاثة، اثنان، واحد، انطلق!`);}
  function rcNew(){const L=TXD().filter(d=>Math.hypot(d.z.x+d.z.w/2-car.x,d.z.y+d.z.h/2-car.y)>700);if(!L.length)return;
    const rt={x:Math.cos(car.h),y:Math.sin(car.h)};RC.sp=125+Math.min(30,RC.wins*6);rcStart(L[Math.floor(Math.random()*L.length)],{x:car.x+rt.x*34,y:car.y+rt.y*34});}
  /* 👥 live race with another player */
  const START={x:1650,y:1200,h:-Math.PI/2};
  function duelInvite(){if(!window.raceSend){speakAr("الاتصال غير متاح الآن");return;}const L=TXD().filter(d=>Math.hypot(d.z.x+d.z.w/2-START.x,d.z.y+d.z.h/2-START.y)>800);if(!L.length)return;
    const d=L[Math.floor(Math.random()*L.length)];DU={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),role:"host",destK:d.k,stage:"inviting"};
    if(!window.raceSend({t:"inv",id:DU.id,dest:d.k,destAr:d.ar})){DU=null;speakAr("الاتصال غير متاح الآن");return;}tone(800,.1);rcShow();
    const id=DU.id;setTimeout(()=>{if(DU&&DU.id===id&&DU.stage==="inviting"){DU=null;RC.stage="wait";RC.wt=6;rcShow();}},60000);}
  function duelJoin(J){jobsOff("rc");RC.on=true;RC.min=false;RC.stage="duel";jobBtn("#rdRaceB",true,"#8e24aa","#e1bee7","#fff","#4a148c");
    DU={id:J.id,role:"guest",other:J.host,otherName:J.hostName,destK:J.dest,stage:"ready"};rcShow();speakAr("سباق مع "+(J.hostName||"صديقك")+"! اخرج إلى الشارع");}
  function duelPlace(){const off=DU.role==="host"?-34:34;car={x:START.x,y:START.y+off,h:START.h};speed=0;RC.rx=START.x;RC.ry=START.y-off;RC.rh=START.h;}
  function duelMaybeGo(){if(DU&&DU.role==="host"&&DU.meRdy&&DU.themRdy&&DU.stage==="ready"){rcSend({t:"go"});duelGo();}}
  function duelGo(){const d=TXD().find(x=>x.k===DU.destK);if(!d){rcOff();return;}DU.stage="race";RC.dest=d;RC.fin=finOf(d);DU.d0=Math.hypot(START.x-RC.fin.cx,START.y-RC.fin.cy);RC.stage="count";RC.cnt=3.2;rcShow();
    speakAr(`السباق إلى ${d.ar}! ثلاثة، اثنان، واحد، انطلق!`);}
  function duelResult(){if(!DU)return;const nm=oName();
    if(DU.myFin!=null&&(DU.theirFin!=null||DU.waitOver)){const win=DU.theirFin==null||DU.myFin<=DU.theirFin;RC.stage="done";DU.stage="done";
      if(win){RC.wins++;stars+=6;pts(2);tone(900,.1);tone(1200,.12,.12);tone(1500,.14,.26);speakAr("مبروك! فزتَ على "+nm);}else{stars+=2;tone(400,.2);speakAr(nm+" فاز هذه المرّة! حاول مرّة ثانية");}
      try{window.__gameEv&&window.__gameEv("race",{win:win?1:0,duel:1});}catch(e){}
      RC.res=`${win?"🏆 <b>فزتَ على "+nm+"!</b>":"🥈 <b>"+nm+" فاز هذه المرّة</b>"}${TRL(win?"fuzta! mabruk!":"hawil marra thaniya!")}<div style="margin-top:6px">⏱️ وقتك: ${arN(Math.round(DU.myFin))} ث${DU.theirFin!=null?`<br>🧡 ${nm}: ${arN(Math.round(DU.theirFin))} ث`:""}</div><div style="font-size:20px;margin-top:4px">⭐ +${arN(win?6:2)}</div>`;
      rcEl.style.padding="10px 12px";rcShow();setTimeout(()=>{if(RC.on){DU=null;RC.stage="wait";RC.wt=8;rcShow();}},7000);}
    else if(DU.myFin!=null){RC.stage="done";RC.res=`🏁 <b>وصلتَ!</b> ⏱️ ${arN(Math.round(DU.myFin))} ث<div style="margin-top:6px">⏳ ننتظر ${nm}…</div>${TRL("wasalta! nantazir…")}`;rcShow();
      const id=DU.id;setTimeout(()=>{if(DU&&DU.id===id&&DU.theirFin==null){DU.waitOver=true;duelResult();}},45000);}
    else rcShow();}
  window.__raceMsg=p=>{if(!el.isConnected||done)return;if(!DU||p.id!==DU.id)return;
    if(p.t==="acc"&&DU.role==="host"&&DU.stage==="inviting"){DU.other=p.from;DU.otherName=p.name;DU.stage="ready";RC.stage="duel";tone(900,.1);speakAr((p.name||"صديقك")+" قبل السباق!");rcShow();}
    else if(p.from!==DU.other)return;
    else if(p.t==="rdy"){DU.themRdy=true;duelMaybeGo();}
    else if(p.t==="go"&&DU.role==="guest"&&DU.stage==="ready"){duelGo();}
    else if(p.t==="pos"){RC.rx=p.x;RC.ry=p.y;RC.rh=p.h;}
    else if(p.t==="fin"){DU.theirFin=p.time;if(DU.myFin==null){speakAr(oName()+" وصل! أسرِع");}duelResult();}
    else if(p.t==="quit"&&DU.stage!=="done"){speakAr(oName()+" خرج من السباق");DU=null;RC.stage="wait";RC.wt=8;rcShow();}};
  window.__raceJoinNow=J=>{if(!el.isConnected||done||!FREE)return false;duelJoin(J);return true;};
  function rcTick(dt){if(!RC.on||map.kind!=="world")return;
    if(DU&&DU.stage==="ready"){if(!DU.meRdy&&phase==="drive"){duelPlace();DU.meRdy=true;rcSend({t:"rdy"});rcShow();duelMaybeGo();if(DU.role==="guest")setTimeout(()=>{if(DU&&DU.stage==="ready")rcSend({t:"rdy"});},2500);}if(DU&&DU.meRdy)speed=0;return;}
    if(DU&&DU.stage==="inviting")return;
    if(RC.stage==="wait"){RC.wt-=dt;if(RC.wt<=0&&phase==="drive"&&!DU)rcNew();return;}
    if(RC.stage==="count"){speed=0;const c0=Math.ceil(RC.cnt);RC.cnt-=dt;const c1=Math.ceil(RC.cnt);if(c1!==c0){tone(c1<=0?1200:700,.18);rcShow();}if(RC.cnt<=0){RC.stage="go";RC.t0=performance.now();RC.reds0=reds;rcShow();}return;}
    if(RC.stage!=="go")return;
    if(DU){RC.st=(RC.st||0)-dt;if(RC.st<=0){RC.st=.12;rcSend({t:"pos",x:Math.round(car.x),y:Math.round(car.y),h:+car.h.toFixed(2)});}}
    else{RC.prog=Math.min(RC.len,RC.prog+RC.sp*dt);let d=RC.prog;
      for(let i=1;i<RC.path.length;i++){const a=RC.path[i-1],b=RC.path[i],sl=Math.hypot(b.x-a.x,b.y-a.y);if(d<=sl||i===RC.path.length-1){const f=sl?Math.min(1,d/sl):1;RC.rx=a.x+(b.x-a.x)*f;RC.ry=a.y+(b.y-a.y)*f;if(sl)RC.rh=Math.atan2(b.x-a.x,-(b.y-a.y));break;}d-=sl;}}
    if(Math.floor(performance.now()/500)!==RC.lt){RC.lt=Math.floor(performance.now()/500);rcShow();}
    const pen=(reds-RC.reds0)*5,myT=(performance.now()-RC.t0)/1000+pen;
    if(inR(car,RC.fin,4)){
      if(DU){DU.myFin=myT;rcSend({t:"fin",time:myT});RC.stage="done";duelResult();return;}
      const rvT=RC.len/RC.sp,win=myT<rvT;RC.stage="done";
      if(win){RC.wins++;stars+=5;pts(2);tone(900,.1);tone(1200,.12,.12);tone(1500,.14,.26);speakAr("مبروك! أنت الفائز في السباق!");try{window.__gameEv&&window.__gameEv("race",{win:1});}catch(e){}}
      else{stars+=1;tone(400,.2);speakAr("المنافس وصل قبلك! حاول مرّة ثانية");try{window.__gameEv&&window.__gameEv("race",{win:0});}catch(e){}}
      RC.res=`${win?"🏆 <b>فزتَ بالسباق!</b>":"🥈 <b>المنافس وصل أوّلاً</b>"}${TRL(win?"fuzta bil-sibaq! mabruk!":"al-munafis wasala awwalan")}<div style="margin-top:6px">⏱️ وقتك: ${arN(Math.round(myT))} ث ${pen?`(منها عقوبة ${arN(pen)} ث 🚦)`:""}<br>🧡 المنافس: ${arN(Math.round(rvT))} ث</div><div style="font-size:20px;margin-top:4px">⭐ +${arN(win?5:1)}</div>`;rcEl.style.padding="10px 12px";rcShow();
      setTimeout(()=>{if(RC.on){RC.stage="wait";RC.wt=6;rcShow();}},5000);}
    else if(!DU&&RC.prog>=RC.len&&!RC.said){RC.said=1;speakAr("المنافس وصل! أسرِع وأكمل السباق");}}

  /* 🚌 SCHOOL BUS: READ where each child is waiting, pick them up (say «اصعد/اصعدي يا …»), take them all to school */
  const KIDS=[["سارة","f","Sara"],["خالد","m","Khalid"],["نورة","f","Noura"],["فيصل","m","Faisal"],["ريم","f","Reem"],["عمر","m","Omar"],["لمى","f","Lama"],["يوسف","m","Yousef"],["جود","f","Jood"],["سلمان","m","Salman"]];
  var BUS={on:false,stage:"",kids:[],cur:null,hint:false,min:false,id:0,n:0};
  var busEl=document.createElement("div");busEl.hidden=true;busEl.style.cssText=cardCss+"background:#fffde7;border:3px solid #f9a825";
  function busOff(){BUS.on=false;BUS.stage="";busEl.hidden=true;jobBtn("#rdBusB",false,"#f9a825","#fff59d","#3e2723","#5d4037");}
  function busZone(k){return k.place.z;}
  function busShow(){if(!BUS.on){busEl.hidden=true;return;}busEl.hidden=false;
    if(BUS.min){busEl.style.padding="4px 6px";busEl.innerHTML=`<button id="buMax" style="border:0;border-radius:10px;padding:6px 10px;font:inherit;font-weight:900;background:#fff59d;cursor:pointer">🚌 الباص ▾</button>`;busEl.querySelector("#buMax").onclick=()=>{BUS.min=false;busShow();};return;}
    busEl.style.padding="10px 12px 10px 38px";let h="";
    if(BUS.stage==="kids"||BUS.stage==="school")h=`🚌 <b>باص المدرسة</b><div style="line-height:1.9;margin:6px 0;font-size:16px">${BUS.kids.map((k,i)=>`${k.in?"✅":"🚏"} ${arN(i+1)}) <b>${k.ar}</b> ${k.g==="f"?"👧":"👦"} — عند «${k.place.ar}»${TRL(k.en+" — ʿind «"+TRP(k.place)+"»")}`).join("")}</div>
      ${BUS.stage==="school"?`<div style="color:#1b5e20">🏫 الآن: خذ الأولاد إلى «المدرسة»!</div>${TRL("al-an: khudh al-awlad ila «al-madrasa»!")}`:`<button id="buHint" style="border:0;border-radius:10px;padding:5px 9px;font:inherit;background:${BUS.hint?"#e0e0e0":"#ffe082"};cursor:pointer">💡 ${BUS.hint?"السهم يدلّك":"السهم"}</button>`}`;
    else if(BUS.stage==="done")h=BUS.res;else h=`🚌 <b>باص المدرسة</b><div style="font-size:14px;margin-top:4px">${map.kind==="world"?"⏳ رحلة جديدة بعد قليل…":"🚗 اخرج إلى الشارع لتبدأ"}</div>`;
    busEl.innerHTML=h+xBtn("buX");busEl.querySelector("#buX").onclick=()=>{BUS.min=true;busShow();};const hb=busEl.querySelector("#buHint");if(hb)hb.onclick=()=>{BUS.hint=true;busShow();};}
  function busNew(){const P=TXD().filter(d=>d.k!=="airport"&&d.k!=="metro").sort(()=>Math.random()-.5).slice(0,3),K=KIDS.slice().sort(()=>Math.random()-.5).slice(0,3);if(P.length<3)return;
    BUS.kids=K.map((k,i)=>({ar:k[0],g:k[1],en:k[2],place:P[i],in:false}));BUS.stage="kids";BUS.hint=false;BUS.id++;busShow();
    speakAr(`صباح الخير يا كابتن! خذ ${BUS.kids.map(k=>k.ar).join(" و")} إلى المدرسة`);}
  function busTick(dt){if(!BUS.on||map.kind!=="world")return;
    if(BUS.stage==="wait"){BUS.wt-=dt;if(BUS.wt<=0&&phase==="drive")busNew();return;}
    if(phase!=="drive"||Math.abs(speed)>=8)return;
    if(BUS.stage==="kids"){const k=BUS.kids.find(k=>!k.in&&inR(car,busZone(k),25));if(k){BUS.cur=k;startTalk("bus");}}
    else if(BUS.stage==="school"&&map.school&&inR(car,map.school.lot,25))startTalk("busend");}
  function busTalkDone(kind){if(kind==="bus"){BUS.cur.in=true;stars++;tone(900,.08);if(BUS.kids.every(k=>k.in)){BUS.stage="school";speakAr("كلّ الأولاد في الباص. هيّا إلى المدرسة!");}busShow();return;}
    BUS.n++;stars+=5;pts(3);try{window.__gameEv&&window.__gameEv("bus");}catch(e){}tone(900,.1);tone(1200,.12,.12);tone(1500,.14,.26);
    BUS.stage="done";BUS.res=`🏫 <b>أوصلتَ الأولاد إلى المدرسة!</b><div style="font-size:20px;margin-top:6px">⭐ +${arN(5)} · رحلات: ${arN(BUS.n)}</div>`;busEl.style.padding="10px 12px";busShow();
    BUS.kids.forEach(k=>k.in=false);BUS.kids=[];setTimeout(()=>{if(BUS.on){BUS.stage="wait";BUS.wt=7;busShow();}},4000);}

  /* 🧽 CAR WASH + 🛠️ TUNING SHOP (where the petrol station used to be): talk to the worker, choose rims, a spoiler and neon lights */
  const MODK="rdMods:"+(o.name||"");var MODS=(()=>{try{return JSON.parse(localStorage.getItem(MODK)||"{}")||{};}catch(e){return {};}})();
  function saveMods(){try{localStorage.setItem(MODK,JSON.stringify(MODS));}catch(e){}}
  var WASH={done:false,bub:0};
  var bubEl=document.createElement("div");bubEl.style.cssText="position:absolute;inset:0;pointer-events:none;z-index:3;display:none;font-size:46px;overflow:hidden";
  function washBubbles(){bubEl.style.display="block";bubEl.innerHTML=Array.from({length:26},(_,i)=>`<span style="position:absolute;left:${(i*37)%100}%;top:${100+(i*13)%30}%;animation:rdbub ${2+(i%5)*.4}s ease-out ${(i%7)*.15}s forwards">${["🫧","🧼","💦","✨"][i%4]}</span>`).join("");
    if(!document.getElementById("rdbubCss")){const st=document.createElement("style");st.id="rdbubCss";st.textContent="@keyframes rdbub{to{transform:translateY(-130vh) rotate(40deg);opacity:0}}";document.head.appendChild(st);}
    tone(500,.5,0,"sine",.05);tone(650,.5,.3,"sine",.05);setTimeout(()=>{bubEl.style.display="none";bubEl.innerHTML="";},4200);}
  function washTick(){if(!FREE||map.kind!=="world"||!map.wash)return;const inZ=inR(car,map.wash.zone,15);if(!inZ){WASH.done=false;return;}
    if(!WASH.done&&phase==="drive"&&Math.abs(speed)<10){WASH.done=true;foodOrder=[];startTalk("wash");}}
  function washTalkDone(){foodOrder.forEach(p=>{if(typeof p!=="string")return;const [k,v]=p.split(":");if(k==="rim")MODS.rim=v;if(k==="sp")MODS.sp=v==="1";if(k==="neon")MODS.neon=v||null;});foodOrder=[];saveMods();stars+=2;
    try{window.__gameEv&&window.__gameEv("wash");}catch(e){}tone(900,.1);tone(1200,.12,.12);speakAr("سيّارتك الآن نظيفة وجميلة! مع السلامة");}

  /* 👥 GO TOGETHER: choose a friend and a place → the friend is asked → if they accept you both drive there.
     You see each other's car (or the person, after getting out), and inside the place you see each other walking. */
  var WT={on:false,stage:"",id:null,role:"",other:null,otherName:"",destK:null,dest:null,rx:0,ry:0,rh:0,rw:0,seen:0,st:0,at:0,arr:false,themArr:false,hint:false,min:false};
  var wtEl=document.createElement("div");wtEl.hidden=true;wtEl.style.cssText=cardCss+"left:auto;right:10px;background:#ede7f6;border:3px solid #5e35b1";
  const wtNm=k=>{try{return (PL_INFO[k]||{}).name||k;}catch(e){return k;}};
  const wtPlayers=()=>{try{return Object.keys(PL_INFO).filter(k=>k!==CUR);}catch(e){return [];}};
  function wtSend(p){try{return window.raceSend?window.raceSend(Object.assign({id:WT.id,to:WT.other},p)):false;}catch(e){return false;}}
  function wtSave(){window.__WITH=WT.on&&WT.stage==="go"?{id:WT.id,role:WT.role,other:WT.other,otherName:WT.otherName,destK:WT.destK,ts:Date.now()}:null;}
  function wtOff(silent){if(WT.on&&WT.id&&WT.other&&!silent)wtSend({t:"wquit"});WT.on=false;WT.stage="";WT.id=null;WT.arr=false;WT.themArr=false;WT.seen=0;wtEl.hidden=true;window.__WITH=null;jobBtn("#rdWithB",false,"#5e35b1","#d1c4e9","#fff","#311b92");}
  function wtShow(){if(!WT.on){wtEl.hidden=true;return;}wtEl.hidden=false;
    if(WT.min){wtEl.style.padding="4px 6px";wtEl.innerHTML=`<button id="wtMax" style="border:0;border-radius:10px;padding:6px 10px;font:inherit;font-weight:900;background:#d1c4e9;cursor:pointer">👥 ${WT.otherName||"مع صديق"} ▾</button>`;wtEl.querySelector("#wtMax").onclick=()=>{WT.min=false;wtShow();};return;}
    wtEl.style.padding="10px 12px 10px 38px";const bs="border:2px solid #5e35b1;border-radius:12px;padding:5px 9px;margin:3px;font:inherit;font-weight:900;background:#fff;cursor:pointer";let h="";
    if(WT.stage==="who")h=`👥 <b>مع مَن تذهب؟</b>${TRL("maʿa man tadh-hab?")}<div style="margin-top:6px">${wtPlayers().map(k=>`<button data-wk="${k}" style="${bs};font-size:18px">${wtNm(k)}</button>`).join("")||"—"}</div>`;
    else if(WT.stage==="where")h=`👥 <b>إلى أين نذهب مع ${WT.otherName}؟</b>${TRL("ila ayna nadh-hab?")}<div style="margin-top:6px;max-height:42vh;overflow:auto">${TXD().map(d=>`<button data-wd="${d.k}" style="${bs}">${d.e||""} ${d.ar}</button>`).join("")}</div>`;
    else if(WT.stage==="inviting")h=`📨 <b>أرسلتُ الطلب إلى ${WT.otherName}</b><div style="font-size:14px;margin-top:4px">⏳ ننتظر أن يوافق… إلى «${WT.dest?WT.dest.ar:""}»</div>${TRL("nantazir an yuwafiq")}`;
    else if(WT.stage==="go"){const d=WT.dest,nm=WT.otherName,live=WT.seen&&performance.now()-WT.seen<4000;
      h=`👥 <b>مع ${nm}</b> إلى «<b>${d?d.ar:""}</b>» ${d?d.e:""}${TRL("maʿa "+(((typeof PL_INFO!=="undefined"&&PL_INFO[WT.other])||{}).tr||"")+" ila «"+(TRP(d)||"")+"»")}<div style="font-size:14px;margin-top:6px">${WT.themArr?`✅ ${nm} وصل`:live?(WT.rw?`🚶 ${nm} يمشي`:`🚗 ${nm} في الطريق`):`⏳ ${nm}…`}</div><div style="font-size:14px">${WT.arr?"✅ وصلتَ! انزل وادخل المكان — ستريان بعضكما في الداخل 🚶":"🚗 اذهب إلى المكان"}</div>`+(WT.arr?"":WT.hint?`<div style="margin-top:4px">➡️ اتبع السهم</div>`:`<button id="wtHint" style="border:0;border-radius:10px;padding:5px 9px;font:inherit;font-weight:800;background:#d1c4e9;cursor:pointer;margin-top:6px">💡 ساعدني · Help</button>`);}
    h+=`<div style="margin-top:6px"><button id="wtEnd" style="border:0;border-radius:10px;padding:5px 9px;font:inherit;font-weight:800;background:#fff;cursor:pointer">✕ ${WT.stage==="go"?"أنهِ الرحلة":"إلغاء"}</button></div>`;
    wtEl.innerHTML=h+xBtn("wtX");wtEl.querySelector("#wtX").onclick=()=>{WT.min=true;wtShow();};
    wtEl.querySelector("#wtEnd").onclick=()=>{wtOff();tone(400,.08);};
    const hb=wtEl.querySelector("#wtHint");if(hb)hb.onclick=()=>{WT.hint=true;wtShow();};
    wtEl.querySelectorAll("[data-wk]").forEach(b=>b.onclick=()=>{WT.other=b.dataset.wk;WT.otherName=wtNm(WT.other);WT.stage="where";tone(800,.06);wtShow();});
    wtEl.querySelectorAll("[data-wd]").forEach(b=>b.onclick=()=>wtInvite(b.dataset.wd));}
  function wtInvite(k){const d=TXD().find(x=>x.k===k);if(!d||!window.raceSend){speakAr("الاتصال غير متاح الآن");return;}
    WT.id=Date.now().toString(36)+Math.random().toString(36).slice(2,6);WT.role="host";WT.destK=k;WT.dest=d;WT.stage="inviting";
    if(!wtSend({t:"winv",dest:k,destAr:d.ar,destE:d.e||""})){speakAr("الاتصال غير متاح الآن");WT.stage="who";wtShow();return;}tone(800,.1);wtShow();
    const id=WT.id;setTimeout(()=>{if(WT.on&&WT.id===id&&WT.stage==="inviting"){speakAr(WT.otherName+" لم يردّ الآن");WT.stage="who";WT.id=null;wtShow();}},60000);}
  function wtStart(J,role){const d=TXD().find(x=>x.k===J.dest);if(!d)return;WT.on=true;WT.stage="go";WT.role=role;WT.id=J.id;WT.other=J.other;WT.otherName=J.otherName||wtNm(J.other);WT.destK=J.dest;WT.dest=d;WT.arr=false;WT.themArr=false;WT.hint=false;WT.min=false;
    jobBtn("#rdWithB",true,"#5e35b1","#d1c4e9","#fff","#311b92");wtSave();wtShow();}
  function wtJoin(J){wtStart({id:J.id,other:J.host,otherName:J.hostName,dest:J.dest},"guest");if(WT.dest)speakAr(`هيّا نذهب مع ${WT.otherName} إلى ${WT.dest.ar}`);}
  function wtResume(){const W=window.__WITH;if(!W||Date.now()-W.ts>40*60e3){window.__WITH=null;return;}wtStart({id:W.id,other:W.other,otherName:W.otherName,dest:W.destK},W.role);}
  window.__withJoinNow=J=>{if(!el.isConnected||done||!FREE)return false;wtJoin(J);return true;};
  window.__withMsg=p=>{if(!el.isConnected||done||!WT.on||p.id!==WT.id||p.from!==WT.other)return;
    if(p.t==="wacc"&&WT.stage==="inviting"){WT.stage="go";WT.otherName=p.name||WT.otherName;wtSave();tone(900,.1);speakAr(`${WT.otherName} وافق! هيّا إلى ${WT.dest.ar}`);wtShow();}
    else if(p.t==="wpos"){const first=!WT.seen||performance.now()-WT.seen>4000;WT.rx=p.x;WT.ry=p.y;WT.rh=p.h;WT.rw=p.w?1:0;WT.seen=performance.now();if(first)wtShow();}
    else if(p.t==="warr"){if(!WT.themArr){WT.themArr=true;speakAr(`${WT.otherName} وصل إلى ${WT.dest?WT.dest.ar:""}`);wtShow();}}
    else if(p.t==="wquit"){speakAr(`${WT.otherName} أنهى الرحلة`);wtOff(true);}};
  function wtTick(dt){if(!WT.on||WT.stage!=="go"||map.kind!=="world")return;const w=phase==="walk"?1:0,Q=w?man:car;
    WT.st-=dt;if(WT.st<=0){WT.st=.2;wtSend({t:"wpos",x:Math.round(Q.x),y:Math.round(Q.y),h:+Q.h.toFixed(2),w});}
    WT.at-=dt;if(WT.at<=0){WT.at=5;wtSave();if(WT.arr)wtSend({t:"warr"});wtShow();}
    if(!WT.arr&&WT.dest&&WT.dest.z){const z=WT.dest.z,c={x:z.x+z.w/2,y:z.y+z.h/2};if(Math.hypot(Q.x-c.x,Q.y-c.y)<Math.max(z.w,z.h)/2+120){WT.arr=true;wtSend({t:"warr"});tone(900,.1);speakAr(`وصلت إلى ${WT.dest.ar}! انزل وادخل`);wtShow();}}}


  /* 🚓 POLICE CHASE: a red car is speeding through the city — chase it and catch it before the time runs out!
     The police radio tells you in Arabic where it turns: يميناً / يساراً / مستقيماً. */
  var CH={on:false,stage:"",path:[],len:0,d:0,sp:112,x:0,y:0,h:0,t0:0,tl:70,cnt:0,say:"",sayTr:"",lk:-1,wins:0,wt:0,lost:false,res:"",ut:0,min:false};
  var chEl=document.createElement("div");chEl.hidden=true;chEl.style.cssText=cardCss+"background:#ffebee;border:3px solid #c62828";
  function chOff(){CH.on=false;CH.stage="";chEl.hidden=true;jobBtn("#rdChaseB",false,"#c62828","#ffcdd2","#fff","#b71c1c");}
  function chNb(p,prev){const i=RD.indexOf(p.x),j=RD.indexOf(p.y),c=[];if(i<0||j<0)return [];
    [[i-1,j],[i+1,j],[i,j-1],[i,j+1]].forEach(([a,b])=>{if(a<0||b<0||a>=RD.length||b>=RD.length)return;const q={x:RD[a],y:RD[b]};if(prev&&q.x===prev.x&&q.y===prev.y)return;
      try{const L=world&&world.lights.find(l=>l.x===p.x&&l.y===p.y);if(L&&armBlocked(L,q.y===p.y?"h":"v",q.y===p.y?Math.sign(q.x-p.x):Math.sign(q.y-p.y)))return;}catch(e){}c.push(q);});return c;}
  function chExtend(n){for(let k=0;k<n;k++){const P=CH.path,p=P[P.length-1],prev=P.length>1?P[P.length-2]:null;let c=chNb(p,prev);if(!c.length)c=chNb(p,null);if(!c.length)return;P.push(c[Math.floor(Math.random()*c.length)]);}
    CH.len=0;for(let i=1;i<CH.path.length;i++)CH.len+=Math.hypot(CH.path[i].x-CH.path[i-1].x,CH.path[i].y-CH.path[i-1].y);}
  function chNew(){const near=v=>RD.reduce((a,r)=>Math.abs(r-v)<Math.abs(a-v)?r:a,RD[0]);const dx=Math.sin(car.h),dy=-Math.cos(car.h);let s,n0;
    if(Math.abs(dx)>Math.abs(dy)){const y=near(car.y),sg=Math.sign(dx)||1;s={x:car.x+sg*230,y};const cand=RD.filter(x=>sg>0?x>s.x+20:x<s.x-20);n0={x:cand.length?(sg>0?cand[0]:cand[cand.length-1]):near(s.x),y};}
    else{const x=near(car.x),sg=Math.sign(dy)||1;s={x,y:car.y+sg*230};const cand=RD.filter(y=>sg>0?y>s.y+20:y<s.y-20);n0={x,y:cand.length?(sg>0?cand[0]:cand[cand.length-1]):near(s.y)};}
    s.x=Math.max(60,Math.min(WW-60,s.x));s.y=Math.max(60,Math.min(WW-60,s.y));
    CH.path=[s,n0];chExtend(14);CH.d=0;CH.lk=0;CH.x=s.x;CH.y=s.y;CH.h=car.h;CH.sp=108+Math.min(24,CH.wins*4);CH.tl=70;CH.say="";CH.sayTr="";CH.lost=false;
    CH.stage="count";CH.cnt=3.2;chShow();tone(900,.12);tone(700,.12,.15);tone(900,.12,.3);speakAr("نداء إلى الشرطة! سيّارة حمراء مسرعة أمامك. اِلحقها!");}
  function chShow(){if(!CH.on){chEl.hidden=true;return;}chEl.hidden=false;
    if(CH.min){chEl.style.padding="4px 6px";chEl.innerHTML=`<button id="chMax" style="border:0;border-radius:10px;padding:6px 10px;font:inherit;font-weight:900;background:#ffcdd2;cursor:pointer">🚓 المطاردة ▾</button>`;chEl.querySelector("#chMax").onclick=()=>{CH.min=false;chShow();};return;}
    chEl.style.padding="8px 12px 8px 38px";let h="";
    if(CH.stage==="count")h=`<b style="font-size:20px;color:#b71c1c">🚨 ${["انطلق!","١","٢","٣"][Math.max(0,Math.ceil(CH.cnt))]||"٣"}</b> <span style="font-size:14px">اِلحق السيّارة الحمراء!</span>${TRL("ilhaq al-sayyara al-hamra'!")}`;
    else if(CH.stage==="go"){const left=Math.max(0,Math.ceil(CH.tl-(performance.now()-CH.t0)/1000)),dd=Math.round(Math.hypot(car.x-CH.x,car.y-CH.y)/10);
      h=`🚓 <b>اِلحق السيّارة الحمراء!</b> <span style="color:#b71c1c">⏱️ ${arN(left)}</span>${CH.say?`<div style="font-size:22px;color:#b71c1c;margin-top:4px">📻 ${CH.say}</div>${TRL(CH.sayTr)}`:""}<div style="font-size:13px;margin-top:2px">📏 ${arN(dd)} م${CH.lost?" · ➡️ اتبع السهم":""}</div>`;}
    else if(CH.stage==="done")h=CH.res;else h=`🚓 <b>المطاردة</b><div style="font-size:14px;margin-top:4px">${map.kind==="world"?"📻 ننتظر نداءً جديداً…":"🚗 اخرج إلى الشارع لتبدأ"}</div>`;
    chEl.innerHTML=h+xBtn("chX");chEl.querySelector("#chX").onclick=()=>{CH.min=true;chShow();};}
  function chEnd(win){CH.stage="done";const t=Math.round((performance.now()-CH.t0)/1000);
    if(win){CH.wins++;stars+=6;pts(2);tone(900,.1);tone(1200,.12,.12);tone(1500,.14,.26);speakAr("أمسكتَ السيّارة! أحسنت يا شرطي! الشرطة تشكرك");
      CH.res=`🚓 <b>أمسكتَها! 🎉</b>${TRL("amsaktaha! ahsant!")}<div style="margin-top:4px">⏱️ ${arN(t)} ث · ⭐ +${arN(6)}</div>`;}
    else{stars+=1;tone(400,.25);speakAr("هربت السيّارة! لا بأس، حاول مرّة ثانية");CH.res=`💨 <b>هربت السيّارة!</b>${TRL("harabat al-sayyara!")}<div style="margin-top:4px">حاول مرّة ثانية · ⭐ +${arN(1)}</div>`;}
    try{window.__gameEv&&window.__gameEv("chase",{win:win?1:0});}catch(e){}chShow();setTimeout(()=>{if(CH.on){CH.stage="wait";CH.wt=6;chShow();}},5000);}
  function chTick(dt){if(!CH.on||map.kind!=="world")return;
    if(CH.stage==="wait"){CH.wt-=dt;if(CH.wt<=0&&phase==="drive")chNew();return;}
    if(CH.stage==="count"){const c0=Math.ceil(CH.cnt);CH.cnt-=dt;if(Math.ceil(CH.cnt)!==c0)chShow();if(CH.cnt<=0){CH.stage="go";CH.t0=performance.now();chShow();}return;}
    if(CH.stage!=="go")return;
    CH.d+=CH.sp*dt;if(CH.len-CH.d<900)chExtend(6);
    let d=CH.d,k=1;for(;k<CH.path.length;k++){const a=CH.path[k-1],b=CH.path[k],sl=Math.hypot(b.x-a.x,b.y-a.y);if(d<=sl){const f=sl?d/sl:1;CH.x=a.x+(b.x-a.x)*f;CH.y=a.y+(b.y-a.y)*f;if(sl)CH.h=Math.atan2(b.x-a.x,-(b.y-a.y));break;}d-=sl;}
    /* the radio: when it reaches a crossing, say where it turns */
    if(k-1>CH.lk&&k>=2){CH.lk=k-1;const a=CH.path[k-2],b=CH.path[k-1],c=CH.path[k];if(a&&b&&c){const u={x:b.x-a.x,y:b.y-a.y},v={x:c.x-b.x,y:c.y-b.y},cr=u.x*v.y-u.y*v.x;
      if(cr>0){CH.say="انعطفت يميناً! ➡️";CH.sayTr="inʿatafat yaminan!";}else if(cr<0){CH.say="انعطفت يساراً! ⬅️";CH.sayTr="inʿatafat yasaran!";}else{CH.say="تسير مستقيماً ⬆️";CH.sayTr="tasir mustaqiman";}
      try{speakAr("السيّارة الحمراء "+CH.say.replace(/[➡️⬅️⬆️!]/g,""));}catch(e){}chShow();}}
    const dist=Math.hypot(car.x-CH.x,car.y-CH.y);CH.lost=dist>700;
    if(phase==="drive"&&dist<55){chEnd(true);return;}
    if((performance.now()-CH.t0)/1000>=CH.tl){chEnd(false);return;}
    CH.ut-=dt;if(CH.ut<=0){CH.ut=.5;chShow();}}


  /* 🕌 PRAYER TIME: the game calls a prayer (in order: الفجر، الظهر، العصر، المغرب، العشاء) — drive to the masjid, then answer a small question about the five prayers */
  const PRAY=[["الفجر","al-fajr","Fajr · dawn"],["الظهر","al-dhuhr","Dhuhr · noon"],["العصر","al-ʿasr","Asr · afternoon"],["المغرب","al-maghrib","Maghrib · sunset"],["العشاء","al-ʿishaʾ","Isha · night"]];
  var PR={on:false,stage:"",i:-1,wt:0,hint:false,min:false,res:"",q:null,n:0};
  var prEl=document.createElement("div");prEl.hidden=true;prEl.style.cssText=cardCss+"background:#e8f5e9;border:3px solid #2e7d32";
  const prMasjid=()=>TXD().find(d=>d.k==="masjid");
  function prOff(){PR.on=false;PR.stage="";prEl.hidden=true;jobBtn("#rdPrayB",false,"#2e7d32","#c8e6c9","#fff","#1b5e20");}
  function prNew(){PR.i=(PR.i+1)%5;PR.stage="go";PR.hint=false;PR.min=false;tone(660,.25);tone(880,.3,.3);prShow();speakAr(`حان وقت صلاة ${PRAY[PR.i][0]}! هيّا إلى المسجد`);}
  function prRow(){return `<div style="display:flex;gap:3px;flex-wrap:wrap;margin:6px 0">${PRAY.map((p,k)=>`<span style="border-radius:8px;padding:2px 6px;font-size:13px;${k===PR.i?"background:#2e7d32;color:#fff":"background:#fff;color:#1b5e20"}">${p[0]}</span>`).join("")}</div>`;}
  function prShow(){if(!PR.on){prEl.hidden=true;return;}prEl.hidden=false;
    if(PR.min){prEl.style.padding="4px 6px";prEl.innerHTML=`<button id="prMax" style="border:0;border-radius:10px;padding:6px 10px;font:inherit;font-weight:900;background:#c8e6c9;cursor:pointer">🕌 الصلاة ▾</button>`;prEl.querySelector("#prMax").onclick=()=>{PR.min=false;prShow();};return;}
    prEl.style.padding="10px 12px 10px 38px";let h="";const P=PRAY[Math.max(0,PR.i)],bs="border:2px solid #2e7d32;border-radius:12px;padding:6px 12px;margin:3px;font:inherit;font-weight:900;font-size:18px;background:#fff;cursor:pointer";
    if(PR.stage==="go")h=`🕌 <b>حان وقت صلاة «${P[0]}»</b>${TRL("hana waqt salat "+P[1])}<div style="font-size:12px;opacity:.75">${P[2]} — drive to the masjid</div>${prRow()}<div style="font-size:15px">🚗 اذهب إلى المسجد</div>`+(PR.hint?`<div style="margin-top:4px">➡️ اتبع السهم</div>`:`<button id="prHint" style="border:0;border-radius:10px;padding:5px 9px;font:inherit;font-weight:800;background:#c8e6c9;cursor:pointer;margin-top:6px">💡 ساعدني · Help</button>`);
    else if(PR.stage==="quiz"){const q=PR.q;h=`🕌 <b>وصلتَ إلى المسجد!</b>${TRL("wasalta ila al-masjid!")}<div style="font-size:17px;margin:6px 0">${q.ar}</div>${TRL(q.tr)}<div style="text-align:center">${q.opts.map(k=>`<button data-pq="${k}" style="${bs}">${PRAY[k][0]}<small style="display:block;font-size:11px;color:#1565c0;direction:ltr">${PRAY[k][1]}</small></button>`).join("")}</div>`;}
    else if(PR.stage==="done")h=PR.res;else h=`🕌 <b>أوقات الصلاة</b>${prRow()}<div style="font-size:14px">${map.kind==="world"?"⏳ ننتظر وقت الصلاة القادمة…":"🚗 اخرج إلى الشارع لتبدأ"}</div>`;
    prEl.innerHTML=h+xBtn("prX");prEl.querySelector("#prX").onclick=()=>{PR.min=true;prShow();};
    const hb=prEl.querySelector("#prHint");if(hb)hb.onclick=()=>{PR.hint=true;prShow();};
    prEl.querySelectorAll("[data-pq]").forEach(b=>b.onclick=()=>{const k=+b.dataset.pq;if(k===PR.q.ok){PR.n++;stars+=4;pts(1);tone(900,.1);tone(1200,.12,.12);speakAr(`أحسنت! ${PR.q.say}. تقبّل الله`);try{window.__gameEv&&window.__gameEv("pray",{p:PR.i});}catch(e){}
        PR.stage="done";PR.res=`🕌 <b>أحسنت! تقبّل الله 🤲</b>${TRL("ahsant! taqabbal Allah")}<div style="margin-top:4px">${PR.q.say}</div><div style="font-size:20px;margin-top:4px">⭐ +${arN(4)} · صلوات: ${arN(PR.n)}</div>`;prShow();setTimeout(()=>{if(PR.on){PR.stage="wait";PR.wt=25;prShow();}},6000);}
      else{tone(260,.25);speakAr("لا، حاول مرّة ثانية");b.disabled=true;b.style.opacity=".4";}});}
  function prQuiz(){const i=PR.i,t=Math.floor(Math.random()*3);let q;
    if(t===0&&i<4)q={ar:`ما الصلاة التي بعد «${PRAY[i][0]}»؟`,tr:"ma al-salat allati baʿd «"+PRAY[i][1]+"»?",ok:i+1,say:`بعد ${PRAY[i][0]} تأتي ${PRAY[i+1][0]}`};
    else if(t===1&&i>0)q={ar:`ما الصلاة التي قبل «${PRAY[i][0]}»؟`,tr:"ma al-salat allati qabl «"+PRAY[i][1]+"»?",ok:i-1,say:`قبل ${PRAY[i][0]} تأتي ${PRAY[i-1][0]}`};
    else{const W=[["أوّل صلاة في الصباح؟","awwal salat fi al-sabah?",0],["صلاة عند غروب الشمس؟","salat ʿinda ghurub al-shams?",3],["آخر صلاة في الليل؟","akhir salat fi al-layl?",4],["صلاة وقت الظهيرة؟","salat waqt al-dhahira?",1]][Math.floor(Math.random()*4)];q={ar:W[0],tr:W[1],ok:W[2],say:`هي صلاة ${PRAY[W[2]][0]}`};}
    const o=new Set([q.ok]);while(o.size<3)o.add(Math.floor(Math.random()*5));q.opts=[...o].sort(()=>Math.random()-.5);PR.q=q;}
  function prTick(dt){if(!PR.on||map.kind!=="world")return;
    if(PR.stage==="wait"){PR.wt-=dt;if(PR.wt<=0&&phase==="drive")prNew();return;}
    if(PR.stage==="go"){const M=prMasjid();if(!M||!M.z)return;const z=M.z,Q=phase==="walk"?man:car;if(Math.hypot(Q.x-(z.x+z.w/2),Q.y-(z.y+z.h/2))<Math.max(z.w,z.h)/2+110&&(phase==="walk"||Math.abs(speed)<12)){prQuiz();PR.stage="quiz";PR.min=false;prShow();speakAr(PR.q.ar);}}}

  /* 🗺️ READ THE ADDRESS: a WRITTEN clue says where to go (what the place is for, or what it is next to) — read it, find the place, drive there */
  const ADESC={restaurant:["المكان الذي نأكل فيه مع العائلة","al-makan alladhi na'kulu fihi","where we eat with the family"],souq:["المكان الذي نشتري منه الحليب والخبز","al-makan alladhi nashtari minhu al-halib","where we buy milk and bread"],
    masjid:["المكان الذي نصلّي فيه","al-makan alladhi nusalli fihi","where we pray"],doctor:["المكان الذي نذهب إليه عندما نمرض","nadh-habu ilayhi ʿindama namrad","where we go when we are ill"],
    pharmacy:["المكان الذي نشتري منه الدواء","nashtari minhu al-dawa'","where we buy medicine"],barber:["المكان الذي نقصّ فيه الشعر","naqussu fihi al-shaʿr","where we cut our hair"],
    airport:["المكان الذي نسافر منه بالطائرة","nusafiru minhu bil-ta'ira","where we fly from"],beach:["المكان الذي فيه البحر والرمل","fihi al-bahr wal-raml","where the sea and sand are"],
    park:["المكان الذي نلعب فيه بين الأشجار","nalʿabu fihi bayn al-ashjar","where we play among trees"],garden:["المكان الذي فيه الزهور والأشجار","fihi al-zuhur wal-ashjar","where the flowers and trees are"],
    metro:["المكان الذي نركب منه القطار","narkabu minhu al-qitar","where we take the train"],hotel:["المكان الذي ننام فيه عندما نسافر","nanamu fihi ʿindama nusafir","where we sleep when we travel"],
    food:["المكان الذي نأكل فيه الكبسة","na'kulu fihi al-kabsa","where we eat kabsa"]};
  var AD={on:false,stage:"",d:null,clue:null,hint:false,said:false,wt:0,n:0,min:false,res:"",wrong:""};
  var adEl=document.createElement("div");adEl.hidden=true;adEl.style.cssText=cardCss+"background:#e3f2fd;border:3px solid #1565c0";
  function adOff(){AD.on=false;AD.stage="";adEl.hidden=true;jobBtn("#rdAddrB",false,"#1565c0","#bbdefb","#fff","#0d47a1");}
  function adNew(){const L=TXD().filter(d=>d.z&&Math.hypot(d.z.x+d.z.w/2-car.x,d.z.y+d.z.h/2-car.y)>500&&(!AD.d||d.k!==AD.d.k));if(!L.length)return;const d=L[Math.floor(Math.random()*L.length)];AD.d=d;
    let c=ADESC[d.k];if(!c||Math.random()<.35){let b=null,bd=1e9;TXD().forEach(o=>{if(o.k===d.k||!o.z)return;const dd=Math.hypot(o.z.x+o.z.w/2-(d.z.x+d.z.w/2),o.z.y+o.z.h/2-(d.z.y+d.z.h/2));if(dd<bd){bd=dd;b=o;}});
      if(b)c=[`المكان الذي بجانب «${b.ar}» (وليس «${b.ar}» نفسه!)`,"al-makan alladhi bijanib «"+(TRP(b)||"")+"»",`the place next to ${TRP(b)||""}`];}
    AD.clue=c;AD.stage="go";AD.hint=false;AD.wrong="";AD.min=false;tone(800,.1);adShow();}
  function adShow(){if(!AD.on){adEl.hidden=true;return;}adEl.hidden=false;
    if(AD.min){adEl.style.padding="4px 6px";adEl.innerHTML=`<button id="adMax" style="border:0;border-radius:10px;padding:6px 10px;font:inherit;font-weight:900;background:#bbdefb;cursor:pointer">🗺️ العنوان ▾</button>`;adEl.querySelector("#adMax").onclick=()=>{AD.min=false;adShow();};return;}
    adEl.style.padding="10px 12px 10px 38px";let h="";
    if(AD.stage==="go"){const c=AD.clue;h=`🗺️ <b>اقرأ العنوان واذهب:</b><div style="font-size:19px;margin:6px 0;line-height:1.6;color:#0d47a1">${c[0]}</div>`+(AD.hint?`${TRL(c[1])}<div style="font-size:12px;opacity:.8">${c[2]}</div><div>➡️ اتبع السهم</div>`:"")+(AD.wrong?`<div style="color:#c62828;font-size:14px">${AD.wrong}</div>`:"")+
      `<div style="margin-top:6px"><button id="adSay" style="border:0;border-radius:10px;padding:5px 9px;font:inherit;font-weight:800;background:#bbdefb;cursor:pointer">🔊 اسمع</button> ${AD.hint?"":`<button id="adHint" style="border:0;border-radius:10px;padding:5px 9px;font:inherit;font-weight:800;background:#fff;cursor:pointer">💡 ساعدني</button>`}</div>`;}
    else if(AD.stage==="done")h=AD.res;else h=`🗺️ <b>اقرأ العنوان</b><div style="font-size:14px;margin-top:4px">${map.kind==="world"?"⏳ عنوان جديد بعد قليل…":"🚗 اخرج إلى الشارع لتبدأ"}</div>`;
    adEl.innerHTML=h+xBtn("adX");adEl.querySelector("#adX").onclick=()=>{AD.min=true;adShow();};
    const sb=adEl.querySelector("#adSay");if(sb)sb.onclick=()=>speakAr(AD.clue[0].replace(/[«»()!]/g," "));
    const hb=adEl.querySelector("#adHint");if(hb)hb.onclick=()=>{AD.hint=true;adShow();};}
  function adTick(dt){if(!AD.on||map.kind!=="world")return;
    if(AD.stage==="wait"){AD.wt-=dt;if(AD.wt<=0&&phase==="drive")adNew();return;}
    if(AD.stage!=="go"||!AD.d||!AD.d.z)return;const Q=phase==="walk"?man:car,slow=phase==="walk"||Math.abs(speed)<12;
    const inZ=d=>{const z=d.z;return z&&Math.hypot(Q.x-(z.x+z.w/2),Q.y-(z.y+z.h/2))<Math.max(z.w,z.h)/2+90;};
    if(slow&&inZ(AD.d)){AD.n++;const s=AD.hint?2:4;stars+=s;pts(1);tone(900,.1);tone(1200,.12,.12);speakAr(`أحسنت! هذا هو ${AD.d.ar}`);try{window.__gameEv&&window.__gameEv("addr",{k:AD.d.k});}catch(e){}
      AD.stage="done";AD.res=`🗺️ <b>أحسنت! وجدتَ «${AD.d.ar}» ${AD.d.e||""}</b>${TRL("ahsant! wajadta «"+(TRP(AD.d)||"")+"»")}<div style="font-size:20px;margin-top:4px">⭐ +${arN(s)} · عناوين: ${arN(AD.n)}</div>`;adShow();setTimeout(()=>{if(AD.on){AD.stage="wait";AD.wt=5;adShow();}},5000);return;}
    if(slow){const w=TXD().find(o=>o.k!==AD.d.k&&inZ(o));if(w&&AD.wrong.indexOf(w.ar)<0){AD.wrong=`✋ هذا «${w.ar}» — ليس هو. اقرأ العنوان مرّة ثانية`;tone(300,.2);speakAr(`هذا ${w.ar}. اقرأ العنوان مرّة ثانية`);adShow();}}}


  /* 🔧 GARAGE: now and then something goes wrong with the car (flat tyre, engine light, noisy brakes, weak battery).
     Drive to the garage 🔧 (next to the school), tell the mechanic what's wrong IN ARABIC, then thank him and pay. */
  const GPR=[{k:"tyre",e:"🛞",ar:"عندي إطار مثقوب",tr:"ʿindi itar mathqub",en:"I have a flat tyre",sign:"🛞 الإطار مثقوب! السيّارة بطيئة",cap:.55},
    {k:"engine",e:"🟠",ar:"ضوء المحرّك يضيء",tr:"daw' al-muharrik yudi'",en:"The engine light is on",sign:"🟠 ضوء المحرّك يضيء!",cap:.7},
    {k:"brake",e:"🔊",ar:"الفرامل تصدر صوتاً",tr:"al-faramil tusdir sawtan",en:"The brakes make a noise",sign:"🔊 صوت غريب من الفرامل!",cap:1},
    {k:"battery",e:"🔋",ar:"البطّاريّة ضعيفة",tr:"al-battariyya daʿifa",en:"The battery is weak",sign:"🔋 البطّاريّة ضعيفة! السيّارة تتعب",cap:.8}];
  var GR={prob:null,stage:"",dt:0,next:70+Math.random()*60,last:null,hint:false,min:false,opts:[],res:"",n:0,ft:0};
  var grEl=document.createElement("div");grEl.hidden=true;grEl.style.cssText=cardCss+"background:#eceff1;border:3px solid #546e7a";
  const grBusy=()=>{try{return RC.on||BUS.on||TECH.on||PR.on||AD.on||(WT&&WT.on);}catch(e){return false;}};
  function grShow(){if(!GR.prob&&GR.stage!=="done"){grEl.hidden=true;return;}grEl.hidden=false;const P=GR.prob||GR.last||GPR[0],bs="border:2px solid #546e7a;border-radius:12px;padding:6px 10px;margin:3px;font:inherit;font-weight:900;font-size:16px;background:#fff;cursor:pointer;display:block;width:100%";
    if(GR.min){grEl.style.padding="4px 6px";grEl.innerHTML=`<button id="grMax" style="border:0;border-radius:10px;padding:6px 10px;font:inherit;font-weight:900;background:#cfd8dc;cursor:pointer">⚠️ ${P.e} الورشة ▾</button>`;grEl.querySelector("#grMax").onclick=()=>{GR.min=false;grShow();};return;}
    grEl.style.padding="10px 12px 10px 38px";let h="";
    if(GR.stage==="broken")h=`⚠️ <b>${P.sign}</b>${TRL(P.tr)}<div style="font-size:15px;margin-top:6px">🔧 اذهب إلى <b>الورشة</b> بجانب المدرسة</div>${TRL("idhhab ila al-warsha")}`+(GR.hint?`<div style="margin-top:4px">➡️ اتبع السهم</div>`:`<button id="grHint" style="border:0;border-radius:10px;padding:5px 9px;font:inherit;font-weight:800;background:#cfd8dc;cursor:pointer;margin-top:6px">💡 ساعدني · Help</button>`);
    else if(GR.stage==="talk")h=`🧑‍🔧 <b>الميكانيكي:</b> «السلام عليكم! ما مشكلة سيّارتك؟»${TRL("al-salamu ʿalaykum! ma mushkilat sayyaratik?")}<div style="margin-top:6px">${GR.opts.map(k=>`<button data-gk="${k}" style="${bs}">${GPR[k].ar}<small style="display:block;font-size:11px;color:#1565c0;direction:ltr">${GPR[k].tr}</small></button>`).join("")}</div>`;
    else if(GR.stage==="fix")h=`🧑‍🔧 <b>«حاضر! دقيقة واحدة…»</b>${TRL("hadir! daqiqa wahida…")}<div style="font-size:30px;text-align:center;margin-top:6px">🔧🔩⚙️</div>`;
    else if(GR.stage==="pay")h=`🧑‍🔧 <b>«تمّ الإصلاح! الحساب خمسون ريالاً»</b>${TRL("tamma al-islah! al-hisab khamsun riyalan")}<div style="margin-top:6px"><button data-gp="1" style="${bs}">تفضّل، شكراً جزيلاً 😊<small style="display:block;font-size:11px;color:#1565c0;direction:ltr">tafaddal, shukran jazilan</small></button><button data-gp="0" style="${bs}">لا، لن أدفع<small style="display:block;font-size:11px;color:#1565c0;direction:ltr">la, lan adfaʿ</small></button></div>`;
    else if(GR.stage==="done")h=GR.res;
    grEl.innerHTML=h+xBtn("grX");grEl.querySelector("#grX").onclick=()=>{GR.min=true;grShow();};
    const hb=grEl.querySelector("#grHint");if(hb)hb.onclick=()=>{GR.hint=true;grShow();};
    grEl.querySelectorAll("[data-gk]").forEach(b=>b.onclick=()=>{const k=+b.dataset.gk;speakAr(GPR[k].ar);if(GPR[k].k===P.k){tone(900,.1);GR.stage="fix";GR.ft=3;grShow();setTimeout(()=>speakAr("حاضر! دقيقة واحدة"),900);}
      else{tone(260,.25);setTimeout(()=>speakAr("لا، أظنّ أنّ المشكلة شيء آخر. انظر جيّداً"),700);b.disabled=true;b.style.opacity=".4";}});
    grEl.querySelectorAll("[data-gp]").forEach(b=>b.onclick=()=>{if(b.dataset.gp==="1"){GR.n++;stars+=4;pts(1);tone(900,.1);tone(1200,.12,.12);speakAr("تفضّل، شكراً جزيلاً");setTimeout(()=>speakAr("العفو! قُد بأمان"),1600);try{window.__gameEv&&window.__gameEv("garage",{k:P.k});}catch(e){}
        GR.last=P;GR.prob=null;GR.stage="done";GR.res=`🔧 <b>السيّارة سليمة الآن! 🚗✨</b>${TRL("al-sayyara salima al-an!")}<div style="margin-top:4px">🧑‍🔧 «العفو! قُد بأمان»</div><div style="font-size:20px;margin-top:4px">⭐ +${arN(4)}</div>`;GR.next=160+Math.random()*140;grShow();setTimeout(()=>{if(GR.stage==="done"){GR.stage="";grShow();}},6000);}
      else{tone(260,.25);speakAr("لا يا صديقي، يجب أن ندفع ثمن الإصلاح");b.disabled=true;b.style.opacity=".4";}});}
  function grTick(dt){if(map.kind!=="world"||!FREE)return;
    if(GR.stage==="fix"){GR.ft-=dt;speed=0;if(GR.ft<=0){GR.stage="pay";grShow();speakAr("تمّ الإصلاح! الحساب خمسون ريالاً");}return;}
    if(!GR.prob){if(phase==="drive"&&Math.abs(speed)>40&&!grBusy()){GR.dt+=dt;if(GR.dt>=GR.next){GR.dt=0;let c=GPR.filter(p=>p!==GR.last);const P=c[Math.floor(Math.random()*c.length)];GR.prob=P;GR.stage="broken";GR.hint=false;GR.min=false;tone(400,.2);tone(300,.25,.22);grShow();speakAr("أوه! "+P.sign.replace(/[^\u0600-\u06FF ]/g,"")+". اذهب إلى الورشة");}}return;}
    if(GR.stage==="broken"&&map.garage&&inR(car,map.garage.zone,30)&&Math.abs(speed)<14){GR.stage="talk";GR.min=false;const o=new Set([GPR.indexOf(GR.prob)]);while(o.size<3)o.add(Math.floor(Math.random()*GPR.length));GR.opts=[...o].sort(()=>Math.random()-.5);grShow();speakAr("السلام عليكم! ما مشكلة سيّارتك؟");}}


  /* 🚧 going over a speed bump: fast = a big bump (speed cut) and «مطبّ! خفِّف السرعة»; slow = a soft bump */
  var bumpT=0;
  function bumpCheck(){if(map.kind!=="world"||!map.bumps)return;const now=performance.now();if(now<bumpT)return;const B=map.bumps.find(b=>car.x>b.x&&car.x<b.x+b.w&&car.y>b.y&&car.y<b.y+b.h);if(!B)return;bumpT=now+1200;
    if(kmh()>35){speed*=.45;tone(110,.14);tone(80,.16,.1);try{speakAr("مطبّ! خفِّف السرعة");}catch(e){}}else tone(220,.06);}
  /* 🏎️ RACE TRACK: drive to the desert circuit, 3 laps against the blue car, ⚡ nitro pads on the straights. Laps are called in Arabic. */
  var nitroT=0;
  /* 🏁 4 racers with you on the grid */
  const TRN=[["فهد","#e53935"],["نورة","#fdd835"],["سالم","#43a047"],["ريم","#8e24aa"]],TRK_ORD=["الأوّل","الثاني","الثالث","الرابع","الخامس","السادس","السابع"],TRK_ORDT=["al-awwal","al-thani","al-thalith","al-rabiʿ","al-khamis","al-sadis","al-sabiʿ"];
  var TR={hum:{},hi:{},lob:null,hiT:0,lbT:0,posT:0,racers:[],on:false,stage:"",lap:0,cp:0,t0:0,lt0:0,laps:[],ad:0,asp:290,cnt:0,ax:0,ay:0,ah:0,wins:0,best:0,res:"",min:false,ut:0,said:""};
  var trEl=document.createElement("div");trEl.hidden=true;trEl.style.cssText=cardCss+"background:#e1f5fe;border:3px solid #0277bd";
  const TRP_=(()=>{const P=[],add=(x,y)=>P.push({x,y});const {C1,C2,CY,R}=TRK;for(let x=3050;x>C1;x-=25)add(x,CY+R);for(let a=Math.PI/2;a<=Math.PI*1.5+1e-6;a+=Math.PI/30)add(C1+R*Math.cos(a),CY+R*Math.sin(a));
    for(let x=C1+25;x<C2;x+=25)add(x,CY-R);for(let a=-Math.PI/2;a<=Math.PI/2+1e-6;a+=Math.PI/30)add(C2+R*Math.cos(a),CY+R*Math.sin(a));for(let x=C2-25;x>3050;x-=25)add(x,CY+R);
    let s=0;P.forEach((p,i)=>{if(i)s+=Math.hypot(p.x-P[i-1].x,p.y-P[i-1].y);p.s=s;});P.len=s+Math.hypot(P[0].x-P[P.length-1].x,P[0].y-P[P.length-1].y);return P;})();
  const TCP=[{x:2450,y:750},{x:3050,y:500},{x:3650,y:750},{x:3050,y:1000}];
  const TSTART={x:3050,y:1000,h:-Math.PI/2};
  const TPADS=[{x:2850,y:1000},{x:2950,y:500},{x:3250,y:500}];
  const ORD=["الأولى","الثانية","الثالثة"],ORDT=["al-ula","al-thaniya","al-thalitha"];
  try{const b=+localStorage.getItem("rdBestLap:"+(o.name||""));if(b)TR.best=b;}catch(e){}
  function trOff(){TR.on=false;TR.stage="";trEl.hidden=true;jobBtn("#rdTrackB",false,"#0277bd","#b3e5fc","#fff","#01579b");}
  function trAt(d){d=((d%TRP_.len)+TRP_.len)%TRP_.len;let i=1;while(i<TRP_.length&&TRP_[i].s<d)i++;const a=TRP_[i-1],b=TRP_[i%TRP_.length],sl=(i<TRP_.length?b.s:TRP_.len)-a.s,f=sl?(d-a.s)/sl:0;return {x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f,h:Math.atan2(b.x-a.x,-(b.y-a.y))};}
  function trShow(){if(!TR.on){trEl.hidden=true;return;}trEl.hidden=false;
    if(TR.min){trEl.style.padding="4px 6px";trEl.innerHTML=`<button id="trMax" style="border:0;border-radius:10px;padding:6px 10px;font:inherit;font-weight:900;background:#b3e5fc;cursor:pointer">🏎️ الحلبة ▾</button>`;trEl.querySelector("#trMax").onclick=()=>{TR.min=false;trShow();};return;}
    trEl.style.padding="8px 12px 8px 38px";let h="";
    if(TR.stage==="goto")h=`🏎️ <b>حلبة السباق في الصحراء!</b>${TRL("halbat al-sibaq fi al-sahra'!")}${TR.lob&&TR.lob.start>Date.now()?`<div style="color:#c62828;font-size:15px;margin-top:4px">👥 ${TR.lob.hostName||""} ينتظرك! ⏳ ${arN(Math.ceil((TR.lob.start-Date.now())/1000))}</div>`:""}<div style="font-size:14px;margin-top:4px">🚗 اتبع السهم إلى خطّ البداية 🏁 ثم قِف</div>${TR.best?`<div style="font-size:13px">⭐ أفضل لفّة: ${arN(TR.best.toFixed(1))} ث</div>`:""}`;
    else if(TR.stage==="lobby"){const left=Math.max(0,Math.ceil(((TR.lob?TR.lob.start:0)-Date.now())/1000)),who=trOthers().map(k=>TR.hi[k].name||k).join("، ");h=`👥 <b>ننتظر أصدقاءك في الحلبة…</b>${TRL("nantazir asdiqa'ak")}<div style="font-size:14px;margin-top:4px">${who?"🏎️ "+who:""}</div><div style="font-size:22px;color:#01579b">⏳ ${arN(left)}</div>`;}
    else if(TR.stage==="count")h=`<b style="font-size:20px;color:#01579b">🏁 ${["انطلق!","١","٢","٣"][Math.max(0,Math.ceil(TR.cnt))]||"٣"}</b> <span style="font-size:13px">٣ لفّات · ⚡ نيترو على الطريق المستقيم</span>`;
    else if(TR.stage==="race"){const t=(performance.now()-TR.lt0)/1000,me=TR.lap*TRP_.len+trS(),rk=1+TR.racers.filter(r=>r.d>me).length+Object.values(TR.hum).filter(hh=>hh.fin||(performance.now()-(hh.seen||0)<4000&&hh.prog>me)).length,pos=`${(["🥇","🥈","🥉","4️⃣","5️⃣","6️⃣","7️⃣"][rk-1]||"🏁")} أنت ${TRK_ORD[rk-1]}`;
      h=`🏎️ <b>اللفّة ${ORD[Math.min(2,TR.lap)]}</b> <span style="font-size:13px">(${arN(Math.min(3,TR.lap+1))}/٣)</span> · ⏱️ ${arN(t.toFixed(1))}<div style="font-size:14px">${pos}${performance.now()<nitroT?" · ⚡ نيترو!":""}</div>${TR.said?`<div style="font-size:13px;color:#01579b">${TR.said}</div>`:""}`;}
    else if(TR.stage==="done")h=TR.res;
    trEl.innerHTML=h+xBtn("trX");trEl.querySelector("#trX").onclick=()=>{TR.min=true;trShow();};}
  function trS(){let bi=0,bd=1e12;for(let i=0;i<TRP_.length;i++){const p=TRP_[i],d=(p.x-car.x)**2+(p.y-car.y)**2;if(d<bd){bd=d;bi=i;}}return TRP_[bi].s;}
  const trSend=p=>{try{return window.raceSend&&window.raceSend(p);}catch(e){return false;}};
  const trOthers=()=>Object.keys(TR.hi).filter(k=>Date.now()-TR.hi[k].t<10000);
  function trGrid(){const ix=Math.max(0,["ib","by","mh"].indexOf(typeof CUR!=="undefined"?CUR:""));car={x:TSTART.x,y:TSTART.y+[28,-28,0][ix%3],h:TSTART.h};speed=0;}
  /* 👥 everyone who is at the race track at the same time races together (live) */
  window.__trMsg=p=>{if(!el.isConnected||done||!TR.on)return;const k=p.from;if(!k)return;
    if(p.t==="trhi"){TR.hi[k]={t:Date.now(),name:p.name};}
    else if(p.t==="trlob"){TR.hi[k]={t:Date.now(),name:p.name};if((TR.stage==="goto"||TR.stage==="lobby")&&p.start>Date.now()&&(!TR.lob||p.id===TR.lob.id||p.start<TR.lob.start)){const nw=!TR.lob||TR.lob.id!==p.id;TR.lob={id:p.id,start:p.start,host:k,hostName:p.name};if(nw){speakAr(`${p.name||"صديقك"} في الحلبة! تعال بسرعة إلى خطّ البداية`);trShow();}}}
    else if(p.t==="trpos"&&TR.lob&&p.id===TR.lob.id){TR.hum[k]=Object.assign(TR.hum[k]||{},{name:p.name,x:p.x,y:p.y,h:p.h,prog:p.prog,seen:performance.now()});}
    else if(p.t==="trfin"&&TR.lob&&p.id===TR.lob.id){TR.hum[k]=Object.assign(TR.hum[k]||{name:p.name},{fin:true,ftime:p.time});speakAr(`${p.name||"صديقك"} وصل إلى النهاية!`);}};
  function trStart(){trGrid();TR.hum={};gear="D";try{setGearUI();}catch(e){}TR.ad=0;TR.racers=TRN.map((n,k)=>{const r={name:n[0],col:n[1],d:-60-k*55,off:k%2?28:-28,sp:0,base:0,x:0,y:0,h:0};return r;});TR.lap=0;TR.cp=0;TR.laps=[];TR.said="";
    TR.asp=285+Math.min(45,TR.wins*12);TR.racers.forEach((r,k)=>{r.base=TR.asp-40+k*22+Math.random()*16;r.sp=r.base;const a=trAt(r.d);r.h=a.h;r.x=a.x+Math.cos(a.h)*r.off;r.y=a.y+Math.sin(a.h)*r.off;});TR.stage="count";TR.cnt=3.2;trShow();speakAr("استعدّ! ثلاث لفّات. ثلاثة، اثنان، واحد، انطلق!");}
  function trTick(dt){if(!TR.on||map.kind!=="world")return;
    TR.hiT-=dt;if(TR.hiT<=0&&(TR.stage==="goto"||TR.stage==="lobby")){TR.hiT=2;trSend({t:"trhi"});}
    if(TR.stage==="goto"){if(TR.lob){TR.ut-=dt;if(TR.ut<=0){TR.ut=.5;trShow();}}
      if(Math.hypot(car.x-TSTART.x,car.y-TSTART.y)<130&&Math.abs(speed)<25&&phase==="drive"){
        if(TR.lob&&TR.lob.start>Date.now()+300){TR.stage="lobby";trGrid();trShow();}
        else if(trOthers().length){TR.lob={id:Date.now().toString(36)+Math.random().toString(36).slice(2,5),start:Date.now()+8000,host:CUR};TR.lbT=0;TR.stage="lobby";trGrid();trShow();speakAr("ننتظر أصدقاءك… السباق يبدأ بعد قليل");}
        else{TR.lob=null;trStart();}}return;}
    if(TR.stage==="lobby"){speed=0;if(TR.lob&&TR.lob.host===CUR){TR.lbT-=dt;if(TR.lbT<=0){TR.lbT=1;trSend({t:"trlob",id:TR.lob.id,start:TR.lob.start});}}
      if(!TR.lob||Date.now()>=TR.lob.start)trStart();else{TR.ut-=dt;if(TR.ut<=0){TR.ut=.5;trShow();}}return;}

    if(TR.stage==="count"){speed=0;const c0=Math.ceil(TR.cnt);TR.cnt-=dt;if(Math.ceil(TR.cnt)!==c0){tone(Math.ceil(TR.cnt)<=0?1200:700,.18);trShow();}if(TR.cnt<=0){TR.stage="race";TR.t0=TR.lt0=performance.now();trShow();}return;}
    if(TR.stage!=="race")return;
    TR.racers.forEach(r=>{if(Math.random()<dt*.5)r.sp=r.base*(.9+Math.random()*.2);r.d+=r.sp*dt;const a=trAt(r.d);r.h=a.h;r.x=a.x+Math.cos(a.h)*r.off;r.y=a.y+Math.sin(a.h)*r.off;});TR.ad=Math.max(...TR.racers.map(r=>r.d));
    if(TR.lob){TR.posT-=dt;if(TR.posT<=0){TR.posT=.2;trSend({t:"trpos",id:TR.lob.id,x:Math.round(car.x),y:Math.round(car.y),h:+car.h.toFixed(2),prog:Math.round(TR.lap*TRP_.len+trS())});}}
    if(TPADS.some(p=>Math.abs(car.x-p.x)<38&&Math.abs(car.y-p.y)<60)&&performance.now()>nitroT-1500){nitroT=performance.now()+1800;tone(500,.08);tone(900,.12,.08);try{speakAr("نيترو!");}catch(e){}}
    if(performance.now()<nitroT&&gear==="D"&&keys.g)speed=Math.min(480,speed+420*dt);
    const C=TCP[TR.cp];if(Math.hypot(car.x-C.x,car.y-C.y)<150){TR.cp++;if(TR.cp>=TCP.length){TR.cp=0;const lt=(performance.now()-TR.lt0)/1000;TR.laps.push(lt);TR.lt0=performance.now();TR.lap++;
        if(!TR.best||lt<TR.best){TR.best=lt;try{localStorage.setItem("rdBestLap:"+(o.name||""),String(lt.toFixed(2)));}catch(e){}}
        if(TR.lap>=3){trEnd();return;}TR.said=`⏱️ اللفّة ${ORD[TR.lap-1]}: ${arN(lt.toFixed(1))} ث`;tone(900,.12);speakAr(TR.lap===2?"اللفّة الأخيرة! أسرِع!":"اللفّة الثانية!");}}
    TR.ut-=dt;if(TR.ut<=0){TR.ut=.3;trShow();}}
  function trEnd(){const total=TR.laps.reduce((a,b)=>a+b,0),rk=1+TR.racers.filter(r=>r.d>=3*TRP_.len).length+Object.values(TR.hum).filter(hh=>hh.fin).length,win=rk===1,prize=[8,5,3,2,2,2,2][rk-1]||2;if(TR.lob)trSend({t:"trfin",id:TR.lob.id,time:+total.toFixed(1)});TR.stage="done";
    stars+=prize;if(win){TR.wins++;pts(2);tone(900,.1);tone(1200,.12,.12);tone(1500,.14,.26);speakAr("مبروك! أنت الأوّل! بطل الحلبة!");}else{pts(rk<=3?1:0);tone(rk<=3?800:500,.2);speakAr(`أحسنت! أنت ${TRK_ORD[rk-1]}. حاول مرّة ثانية لتكون الأوّل`);}
    try{window.__gameEv&&window.__gameEv("track",{win:win?1:0,t:Math.round(total)});}catch(e){}
    TR.res=`${win?"🏆 <b>أنت الأوّل! بطل الحلبة!</b>":`${(["🥇","🥈","🥉","4️⃣","5️⃣","6️⃣","7️⃣"][rk-1]||"🏁")} <b>أنت ${TRK_ORD[rk-1]}!</b>`}${TRL(win?"anta al-awwal! batal al-halba!":"anta "+TRK_ORDT[rk-1]+"!")}<div style="margin-top:4px;font-size:14px">${TR.laps.map((t,i)=>`لفّة ${arN(i+1)}: ${arN(t.toFixed(1))} ث`).join(" · ")}</div><div style="font-size:13px">⭐ أفضل لفّة: ${arN(TR.best.toFixed(1))} ث</div><div style="font-size:20px;margin-top:4px">⭐ +${arN(prize)}</div>`;trShow();
    setTimeout(()=>{if(TR.on&&TR.stage==="done"){TR.stage="goto";TR.lob=null;TR.hum={};trShow();}},7000);}

  /* 🛫 RAMPS: desert ramps for big jumps («قفزة رائعة!»), and 🚀 launch ramps on some town roads that fly you to another part of the city (not during a race) */
  var JMP={on:false,t:0,T:0,H:0,h:0,x0:0,y0:0,fly:null,cool:0,said:0};
  function rampHit(R){const dx=Math.sin(car.h),dy=-Math.cos(car.h),rx=Math.sin(R.h),ry=-Math.cos(R.h);return Math.abs(car.x-R.x)<R.w/2+4&&Math.abs(car.y-R.y)<R.d/2+4&&(dx*rx+dy*ry)>.6&&speed>40;}
  function jumpTick(dt){if(map.kind!=="world"||!map.ramps)return;JMP.cool-=dt;
    if(JMP.fly){const F=JMP.fly;F.t+=dt;const f=Math.min(1,F.t/F.T),e=f<.5?2*f*f:1-Math.pow(-2*f+2,2)/2;car.x=F.x0+(F.x1-F.x0)*e;car.y=F.y0+(F.y1-F.y0)*e;let dh=F.h1-F.h0;while(dh>Math.PI)dh-=2*Math.PI;while(dh<-Math.PI)dh+=2*Math.PI;car.h=F.h0+dh*e;JMP.h=Math.sin(Math.PI*f)*F.H;speed=200;
      if(f>=1){JMP.fly=null;JMP.h=0;JMP.cool=1.5;tone(160,.12);tone(110,.15,.1);speakAr(`وصلت إلى ${F.to}!`);}return;}
    if(JMP.on){JMP.t+=dt;const f=JMP.t/JMP.T;JMP.h=Math.max(0,Math.sin(Math.PI*f)*JMP.H);if(f>=1){JMP.on=false;JMP.h=0;JMP.cool=.6;tone(140,.12);tone(100,.15,.08);const m2=Math.round(Math.hypot(car.x-JMP.x0,car.y-JMP.y0)/10);if(m2>=6){speakAr(`قفزة رائعة! ${m2} متراً`);if(performance.now()>JMP.said){JMP.said=performance.now()+8000;stars++;}}}return;}
    if(JMP.cool>0)return;
    for(const R of map.ramps){if(!rampHit(R))continue;
      if(R.to){if(typeof RC!=="undefined"&&RC.on)continue;JMP.fly={x0:car.x,y0:car.y,x1:R.to.x,y1:R.to.y,h0:car.h,h1:R.to.h,t:0,T:2.6,H:170,to:R.to.ar};tone(500,.1);tone(800,.15,.1);speakAr(`انطلق! إلى ${R.to.ar}`);return;}
      if(Math.abs(speed)<90)continue;JMP.on=true;JMP.t=0;JMP.T=.45+Math.min(1.1,speed/450);JMP.H=22+speed/7;JMP.x0=car.x;JMP.y0=car.y;tone(400,.08);tone(700,.1,.08);return;}}

  /* 💰 TREASURE HUNT: an Arabic treasure map in 3 steps (go to a place → read a riddle → walk to the ❌ and DIG). Finding it = +70 points */
  var TH={on:false,stage:"",steps:[],i:0,spot:null,hint:false,min:false,res:"",n:0,warn:0};
  var thEl=document.createElement("div");thEl.hidden=true;thEl.style.cssText=cardCss+"background:#fff8e1;border:3px solid #ff8f00";
  function thOff(){TH.on=false;TH.stage="";thEl.hidden=true;jobBtn("#rdTreasB",false,"#ff8f00","#ffe0b2","#fff","#e65100");}
  function thNew(){const L=TXD().filter(d=>d.z).sort(()=>Math.random()-.5);if(L.length<3)return;const [A,B,C]=L;const dB=(typeof ADESC!=="undefined"&&ADESC[B.k])||null;
    TH.steps=[{d:A,ar:`اذهب إلى «${A.ar}» ${A.e||""}`,tr:"idhhab ila «"+(TRP(A)||"")+"»",en:"Go to "+(TRP(A)||"")},
      {d:B,ar:dB?`الخطوة الثانية: اذهب إلى ${dB[0]}`:`الخطوة الثانية: اذهب إلى «${B.ar}»`,tr:dB?dB[1]:"idhhab ila «"+(TRP(B)||"")+"»",en:dB?dB[2]:"Go to "+(TRP(B)||"")},
      {d:C,ar:`الكنز قرب «${C.ar}»! انزل من السيّارة وامشِ إلى العلامة ❌ ثم احفر ⛏️`,tr:"al-kanz qurb «"+(TRP(C)||"")+"»! inzil wa-imshi ila al-ʿalama",en:"The treasure is near "+(TRP(C)||"")+" — get out, walk to the ❌ and dig"}];
    const z=C.z;TH.spot={x:z.x+z.w-30,y:z.y+z.h/2};TH.i=0;TH.stage="go";TH.hint=false;TH.min=false;tone(700,.1);tone(900,.1,.12);thShow();speakAr("خريطة الكنز! "+TH.steps[0].ar.replace(/[«»]/g," "));}
  function thShow(){if(!TH.on){thEl.hidden=true;return;}thEl.hidden=false;
    if(TH.min){thEl.style.padding="4px 6px";thEl.innerHTML=`<button id="thMax" style="border:0;border-radius:10px;padding:6px 10px;font:inherit;font-weight:900;background:#ffe0b2;cursor:pointer">💰 الكنز ▾</button>`;thEl.querySelector("#thMax").onclick=()=>{TH.min=false;thShow();};return;}
    thEl.style.padding="10px 12px 10px 38px";let h="";const S=TH.steps[TH.i];
    if(TH.stage==="go"||TH.stage==="final"){const near=TH.stage==="final"&&TH.spot&&phase==="walk"&&Math.hypot(man.x-TH.spot.x,man.y-TH.spot.y)<40;
      h=`🗺️ <b>خريطة الكنز — الخطوة ${arN(TH.i+1)} من ٣</b><div style="font-size:18px;margin:6px 0;line-height:1.6;color:#e65100">${S.ar}</div>`+(TH.hint?`${TRL(S.tr)}<div style="font-size:12px;opacity:.8">${S.en}</div><div>➡️ اتبع السهم</div>`:"")+
        (near?`<button id="thDig" style="border:0;border-radius:12px;padding:8px 14px;font:inherit;font-weight:900;font-size:20px;background:#ff8f00;color:#fff;cursor:pointer;margin-top:4px">⛏️ احفر!</button>`:"")+
        `<div style="margin-top:6px"><button id="thSay" style="border:0;border-radius:10px;padding:5px 9px;font:inherit;font-weight:800;background:#ffe0b2;cursor:pointer">🔊 اسمع</button> ${TH.hint?"":`<button id="thHint" style="border:0;border-radius:10px;padding:5px 9px;font:inherit;font-weight:800;background:#fff;cursor:pointer">💡 ساعدني</button>`}</div>`;}
    else if(TH.stage==="done")h=TH.res;else h=`💰 <b>صيد الكنز</b><div style="font-size:14px;margin-top:4px">${map.kind==="world"?"⏳ خريطة جديدة بعد قليل…":"🚗 اخرج إلى الشارع لتبدأ"}</div>`;
    thEl.innerHTML=h+xBtn("thX");thEl.querySelector("#thX").onclick=()=>{TH.min=true;thShow();};
    const sb=thEl.querySelector("#thSay");if(sb)sb.onclick=()=>speakAr(S.ar.replace(/[«»❌⛏️!]/g," "));
    const hb=thEl.querySelector("#thHint");if(hb)hb.onclick=()=>{TH.hint=true;thShow();};
    const db=thEl.querySelector("#thDig");if(db)db.onclick=()=>{TH.n++;pts(70);tone(600,.1);tone(900,.12,.12);tone(1300,.16,.26);try{window.confetti&&confetti(60);}catch(e){}speakAr("وجدتَ الكنز! مبروك! سبعون نقطة");try{window.__gameEv&&window.__gameEv("treasure");}catch(e){}
      TH.stage="done";TH.dug=TH.spot;TH.res=`💰 <b>وجدتَ الكنز! 🎉</b>${TRL("wajadta al-kanz!")}<div style="font-size:26px;text-align:center">🪙💎👑💎🪙</div><div style="font-size:20px;margin-top:4px">🏆 +${arN(70)} نقطة · كنوز: ${arN(TH.n)}</div>`;thShow();setTimeout(()=>{if(TH.on){TH.stage="wait";TH.wt=6;TH.dug=null;thShow();}},7000);};}
  function thTick(dt){if(!TH.on||map.kind!=="world")return;
    if(TH.stage==="wait"){TH.wt-=dt;if(TH.wt<=0&&phase==="drive")thNew();return;}
    if(TH.stage==="go"){const z=TH.steps[TH.i].d.z,Q=phase==="walk"?man:car;if(Math.hypot(Q.x-(z.x+z.w/2),Q.y-(z.y+z.h/2))<Math.max(z.w,z.h)/2+90&&(phase==="walk"||Math.abs(speed)<12)){TH.i++;TH.hint=false;tone(900,.1);if(TH.i>=2)TH.stage="final";thShow();speakAr("أحسنت! "+TH.steps[TH.i].ar.replace(/[«»❌⛏️]/g," "));}return;}
    if(TH.stage==="final"){const d=Math.hypot((phase==="walk"?man:car).x-TH.spot.x,(phase==="walk"?man:car).y-TH.spot.y);if(phase==="drive"&&d<120&&performance.now()>TH.warn){TH.warn=performance.now()+8000;speakAr("انزل من السيّارة وامشِ إلى العلامة");}
      const k=phase==="walk"&&d<40?1:0;if(k!==TH.nk){TH.nk=k;thShow();}}}
  /* 🕳️ SECRET TUNNELS: three hidden holes beside the roads lead to secret places — a treasure cave, an underground football pitch, a robot lab */
  var TN={cool:0,open:false};
  const TNDEF={cave:()=>({name:"💎 كهف الكنز السرّي",floors:[{name:"الكهف",w:18,d:16,floor:"#5d4037",wall:"#3e2723",rooms:[],props:[["emo","💎",-6,-5,1,1],["emo","💎",6,-6,1.2,1],["emo","🕯️",-7,4,.8,1.2],["emo","🕯️",7,4,.8,1.2],["emo","🦇",0,-6,.9,2.6],["emo","🪨",-4,0,1.4],["emo","🪨",5,1,1.2],
      ["obj","lamp","🔦",-5,5,.8,"المصباح"],["obj","oldmap","🗺️",5,4,.9,"الخريطة القديمة"],["obj","chest","💰",0,-5,1.2,"صندوق الكنز"],["sign","💎 كهف الكنز",0,-7.85,0,2.4,"#4e342e"]],npcs:[]}],
      goals:[["obj","lamp","خذ المصباح 🔦"],["obj","oldmap","اقرأ الخريطة القديمة 🗺️"],["obj","chest","افتح صندوق الكنز 💰"]]}),
    stadium:()=>({name:"⚽ الملعب السرّي تحت الأرض",floors:[{name:"الملعب",w:22,d:18,floor:"#2e7d32",wall:"#263238",rooms:[],props:[["box",0,-8.2,5,.6,2.4,"#fafafa"],["box",0,8.2,5,.6,2.4,"#fafafa"],["emo","🏟️",-9,0,1.2,2],["emo","📣",9,0,1,2],["emo","🏳️",-9,-7,.8,1.5],
      ["obj","ball","⚽",0,2,.8,"الكرة"],["obj","goal","🥅",0,-7,1.4,"المرمى"],["obj","cup","🏆",8,6,1,"الكأس"],["sign","⚽ الملعب السرّي",0,-8.85,0,2.6,"#1b5e20"]],npcs:[]}],
      goals:[["obj","ball","خذ الكرة ⚽"],["obj","goal","سدِّد في المرمى! قووول 🥅"],["obj","cup","ارفع الكأس 🏆"]]}),
    lab:()=>({name:"🤖 مختبر الروبوتات السرّي",floors:[{name:"المختبر",w:18,d:16,floor:"#cfd8dc",wall:"#90a4ae",rooms:[],props:[["box",-6,-6,4,1.4,1,"#546e7a"],["box",6,-6,4,1.4,1,"#546e7a"],["emo","⚙️",-6,-6,.7,1.4],["emo","🔋",6,-6,.7,1.4],["emo","🛰️",-7,5,1,2],["emo","🔬",7,5,.9,1.4],
      ["obj","pc","💻",-3,-6,.9,"الحاسوب"],["obj","redbtn","🔴",3,-6,.7,"الزرّ الأحمر"],["obj","robot","🤖",0,0,1.4,"الروبوت"],["sign","🤖 مختبر الروبوتات",0,-7.85,0,2.6,"#37474f"]],npcs:[]}],
      goals:[["obj","pc","شغِّل الحاسوب 💻"],["obj","redbtn","اضغط الزرّ الأحمر 🔴"],["obj","robot","سلِّم على الروبوت 🤖"]]})};
  function tnTick(dt){if(map.kind!=="world"||!map.tunnels||TN.open)return;TN.cool-=dt;if(TN.cool>0)return;const Q=phase==="walk"?man:car;
    const T0=map.tunnels.find(q=>Math.hypot(Q.x-q.x,Q.y-q.y)<26);if(!T0||!window.PLACE3D)return;
    TN.open=true;speed=0;["g","b","l","r"].forEach(k=>keys[k]=0);tone(300,.15);tone(500,.2,.15);speakAr("وجدتَ نفقاً سرّياً! هيّا ننزل");
    const ov=document.createElement("div");ov.style.cssText="position:absolute;inset:0;z-index:99;background:#000";el.appendChild(ov);window.__P3OV=1;
    setTimeout(()=>{try{PLACE3D.open({el:ov,def:TNDEF[T0.k](),place:"secret_"+T0.k,g:o.g,name:o.name,nameTr:o.nameTr,tone:tone,onDone:r=>{window.__P3OV=0;try{ov.remove();}catch(e){}TN.open=false;TN.cool=4;
      if(r&&r.done){stars+=5;speakAr("أحسنت! اكتشفتَ المكان السرّي!");}if(phase==="walk"){man.x=T0.out.x;man.y=T0.out.y;}else{car={x:T0.out.x,y:T0.out.y,h:T0.out.h};speed=0;}}});}catch(e){window.__P3OV=0;ov.remove();TN.open=false;TN.cool=4;}},500);}
  /* 💦 WATER FIGHT: spray water at your friends' cars (and the traffic for practice) — 90 seconds, whoever soaks the most wins */
  var WF={on:false,stage:"",t0:0,T:90,score:0,wet:0,spray:0,cool:0,oth:{},hitT:{},aiT:{},st:0,msg:"",mt:0,min:false,res:""};
  var wfEl=document.createElement("div");wfEl.hidden=true;wfEl.style.cssText=cardCss+"background:#e0f7fa;border:3px solid #00acc1";
  const wfSend=p=>{try{return window.raceSend&&window.raceSend(p);}catch(e){return false;}};
  function wfOff(){WF.on=false;WF.stage="";wfEl.hidden=true;jobBtn("#rdWaterB",false,"#00acc1","#b2ebf2","#fff","#006064");}
  function wfStart(){WF.stage="play";WF.t0=performance.now();WF.score=0;WF.wet=0;WF.res="";WF.hitT={};WF.aiT={};tone(800,.1);speakAr("حرب الماء! رُشّ أصدقاءك والسيّارات. معك تسعون ثانية!");wfShow();}
  function wfLive(){return Object.keys(WF.oth).filter(k=>performance.now()-WF.oth[k].seen<2500);}
  function wfShow(){if(!WF.on){wfEl.hidden=true;return;}wfEl.hidden=false;
    if(WF.min){wfEl.style.padding="4px 6px";wfEl.innerHTML=`<button id="wfMax" style="border:0;border-radius:10px;padding:6px 10px;font:inherit;font-weight:900;background:#b2ebf2;cursor:pointer">💦 ${arN(WF.score)} ▾</button><button id="wfSpray2" style="border:0;border-radius:10px;padding:6px 10px;font:inherit;font-weight:900;background:#00acc1;color:#fff;cursor:pointer;margin-inline-start:4px">💦 رُشّ!</button>`;wfEl.querySelector("#wfMax").onclick=()=>{WF.min=false;wfShow();};wfEl.querySelector("#wfSpray2").onpointerdown=e=>{e.preventDefault();wfSpray();};return;}
    wfEl.style.padding="8px 12px 8px 38px";let h="";
    if(WF.stage==="play"){const left=Math.max(0,Math.ceil(WF.T-(performance.now()-WF.t0)/1000)),L=wfLive();
      h=`💦 <b>حرب الماء!</b> ⏱️ ${arN(left)}<div style="font-size:15px;margin-top:2px">💧 رشّاتك: <b>${arN(WF.score)}</b> · 🥶 تبلّلتَ: ${arN(WF.wet)}</div>${L.map(k=>`<div style="font-size:13px">👤 ${WF.oth[k].name||k}: ${arN(WF.oth[k].score||0)}</div>`).join("")}${WF.msg&&performance.now()<WF.mt?`<div style="font-size:14px;color:#006064">${WF.msg}</div>`:""}
        <button id="wfSpray" style="border:0;border-radius:14px;padding:10px 18px;font:inherit;font-weight:900;font-size:22px;background:#00acc1;color:#fff;cursor:pointer;margin-top:6px;width:100%">💦 رُشّ!</button>${TRL("rushsh!")}`;}
    else if(WF.stage==="done")h=WF.res+`<button id="wfAgain" style="border:0;border-radius:12px;padding:8px 12px;font:inherit;font-weight:900;background:#00acc1;color:#fff;cursor:pointer;margin-top:6px">🔄 العب مرّة ثانية</button>`;
    wfEl.innerHTML=h+xBtn("wfX");wfEl.querySelector("#wfX").onclick=()=>{WF.min=true;wfShow();};
    const sp=wfEl.querySelector("#wfSpray");if(sp)sp.onpointerdown=e=>{e.preventDefault();wfSpray();};const ag=wfEl.querySelector("#wfAgain");if(ag)ag.onclick=()=>wfStart();}
  function wfSpray(){if(WF.stage!=="play"||WF.cool>0)return;WF.spray=.8;WF.cool=1.1;tone(1200,.06);tone(900,.08,.05);}
  window.__wfMsg=p=>{if(!el.isConnected||done)return;const k=p.from;if(!k)return;
    if(p.t==="wfhi"){WF.oth[k]=Object.assign(WF.oth[k]||{},{name:p.name,x:p.x,y:p.y,h:p.h,score:p.score,s:p.s,seen:performance.now()});}
    else if(p.t==="wfhit"&&WF.on&&WF.stage==="play"&&!(p.to&&typeof CUR!=="undefined"&&CUR&&p.to!==CUR)){WF.wet++;WF.msg=`💦 ${p.name||"صديقك"} رشّك بالماء!`;WF.mt=performance.now()+2500;tone(300,.15);try{speakAr(`${p.name||"صديقك"} رشّك!`);}catch(e){}wfShow();}};
  function wfTick(dt){if(!WF.on||map.kind!=="world")return;WF.cool-=dt;
    WF.st-=dt;if(WF.st<=0){WF.st=.25;const Q=phase==="walk"?man:car;wfSend({t:"wfhi",x:Math.round(Q.x),y:Math.round(Q.y),h:+Q.h.toFixed(2),score:WF.score,s:WF.spray>0?1:0});}
    if(WF.stage!=="play")return;
    if(WF.spray>0){WF.spray-=dt;const fx=Math.sin(car.h),fy=-Math.cos(car.h),inCone=(x,y)=>{const dx=x-car.x,dy=y-car.y,d=Math.hypot(dx,dy);return d>10&&d<180&&(dx*fx+dy*fy)/d>.88;},now=performance.now();
      wfLive().forEach(k=>{const q=WF.oth[k];if(inCone(q.x,q.y)&&now>(WF.hitT[k]||0)){WF.hitT[k]=now+900;WF.score+=3;wfSend({t:"wfhit",to:k});WF.msg=`💦 رششتَ ${q.name||k}! +٣`;WF.mt=now+2000;tone(1500,.08);wfShow();}});
      (map.ai||[]).forEach((a,i)=>{try{const ap=aiPos(a);if(inCone(ap.x,ap.y)&&now>(WF.aiT[i]||0)){WF.aiT[i]=now+1500;WF.score+=1;WF.msg="💦 رششتَ سيّارة! +١";WF.mt=now+1500;wfShow();}}catch(e){}});}
    if((performance.now()-WF.t0)/1000>=WF.T){WF.stage="done";const L=wfLive(),best=L.reduce((b,k)=>Math.max(b,WF.oth[k].score||0),-1),win=WF.score>=best;
      if(win){stars+=5;tone(900,.1);tone(1200,.12,.12);speakAr("أنت الفائز في حرب الماء!");}else{stars+=2;speakAr("انتهت حرب الماء! حاول مرّة ثانية");}
      try{window.__gameEv&&window.__gameEv("waterfight",{win:win?1:0,score:WF.score});}catch(e){}
      WF.res=`💦 <b>${win?"🏆 أنت الفائز!":"انتهت حرب الماء!"}</b>${TRL(win?"anta al-fa'iz!":"intahat harb al-ma'!")}<div style="font-size:15px;margin-top:4px">💧 رشّاتك: ${arN(WF.score)}${L.map(k=>` · 👤 ${WF.oth[k].name||k}: ${arN(WF.oth[k].score||0)}`).join("")}</div><div style="font-size:20px;margin-top:4px">⭐ +${arN(win?5:2)}</div>`;wfShow();}
    else{WF.ut=(WF.ut||0)-dt;if(WF.ut<=0){WF.ut=.5;wfShow();}}}

  /* 🌉 BRIDGE: a one-way flyover — drive up the ramp, along the deck between the rails (you can't fall off), and down the other side next to the race track */
  var BRG={on:false,h:0,B:null,bump:0,warn:0};
  function brPrep(B){if(B.segs)return;let cum=0;B.segs=[];for(let i=0;i<B.pts.length-1;i++){const a=B.pts[i],b=B.pts[i+1],L=Math.hypot(b.x-a.x,b.y-a.y);B.segs.push({a,L,ux:(b.x-a.x)/L,uy:(b.y-a.y)/L,c:cum,hd:Math.atan2(b.x-a.x,-(b.y-a.y))});cum+=L;}B.len=cum;}
  function brProj(B,x,y){brPrep(B);let best=null;B.segs.forEach((g,i)=>{let t=(x-g.a.x)*g.ux+(y-g.a.y)*g.uy;if(i>0)t=Math.max(0,t);if(i<B.segs.length-1)t=Math.min(g.L,t);const fx=g.a.x+g.ux*t,fy=g.a.y+g.uy*t,d=(x-fx)*(-g.uy)+(y-fy)*g.ux,ad=Math.hypot(x-fx,y-fy);if(!best||ad<best.ad)best={s:g.c+t,d,ad,fx,fy,g};});return best;}
  function brH(B,s){const RL=B.RL||170;return Math.max(0,B.H*Math.min(1,s/RL,(B.len-s)/RL));}
  function brTick(dt){if(map.kind!=="world"||!map.bridges||phase!=="drive")return;
    const fx=Math.sin(car.h),fy=-Math.cos(car.h),sg=speed>=0?1:-1,racing=typeof TR!=="undefined"&&TR&&TR.on&&(TR.stage==="race"||TR.stage==="count");
    if(!BRG.on){for(const B of map.bridges){const p=brProj(B,car.x,car.y);if(p.ad>38)continue;const vd=(fx*p.g.ux+fy*p.g.uy)*sg;
        if(B.two&&p.s>B.len-45&&p.s<B.len+6&&vd<-.5&&Math.abs(speed)>5){if(racing)continue;BRG.on=true;BRG.rev=true;BRG.B=B;BRG.h=brH(B,p.s);tone(500,.08);tone(800,.1,.08);try{say(`🌉 الجسر إلى «${B.from}»`,"The bridge to "+B.ftr,3000);}catch(e){}try{speakAr("الجسر إلى "+B.from);}catch(e){}return;}
        if(p.s>-6&&p.s<45&&vd>.5&&Math.abs(speed)>5){if(racing)continue;BRG.on=true;BRG.rev=false;BRG.B=B;BRG.h=brH(B,p.s);tone(500,.08);tone(800,.1,.08);try{say(`🌉 الجسر إلى «${B.to}» — اتّجاه واحد`,"The bridge to "+B.tr+" — one way",3000);}catch(e){}try{speakAr("الجسر إلى "+B.to);}catch(e){}return;}
        if(p.s>B.len-45&&p.s<B.len+8&&vd<-.3&&Math.abs(speed)>2&&!racing&&!B.two){const g=B.segs[B.segs.length-1];car.x=g.a.x+g.ux*(g.L+50);car.y=g.a.y+g.uy*(g.L+50);speed=0;
          if(performance.now()>BRG.warn){BRG.warn=performance.now()+4000;tone(250,.15);try{say("⛔ ممنوع الدخول! الجسر باتّجاه واحد","No entry! The bridge is one way",3000);}catch(e){}try{speakAr("ممنوع الدخول! الجسر باتّجاه واحد");}catch(e){}}}}
      return;}
    const B=BRG.B,p=brProj(B,car.x,car.y);
    if(p.s<-4){BRG.on=false;BRG.h=0;if(BRG.rev){tone(700,.1);tone(1000,.12,.1);try{say(`🌉 وصلتَ إلى «${B.from}»!`,"You arrived at "+B.ftr+"!",3000);}catch(e){}try{speakAr("وصلتَ إلى "+B.from+"!");}catch(e){}}return;}
    if(p.s>=B.len){BRG.on=false;BRG.h=0;tone(700,.1);tone(1000,.12,.1);try{say(`🌉 وصلتَ إلى «${B.to}»!`,"You arrived at "+B.tr+"!",3000);}catch(e){}try{speakAr("وصلتَ إلى "+B.to+"!");}catch(e){}return;}
    const W=B.W||24;if(p.ad>W){car.x=p.fx+(car.x-p.fx)/p.ad*W;car.y=p.fy+(car.y-p.fy)/p.ad*W;speed*=.94;if(performance.now()>BRG.bump){BRG.bump=performance.now()+700;tone(160,.06);}}
    BRG.h=brH(B,p.s);}

  /* ⚠️ FLASHING AMBER: only SOME signals (the 4 middle-edge crossings), at random times, blink amber for a while */
  var FLS={wt:15+Math.random()*40,L:null,left:0};
  function flashTick(dt){const ls=world.lights,pool=[1,3,5,7].map(i=>ls[i]).filter(Boolean);
    if(FLS.L){FLS.left-=dt;if(FLS.left<=0){FLS.L.fl=false;FLS.L=null;FLS.wt=30+Math.random()*60;}return;}
    FLS.wt-=dt;if(FLS.wt<=0){const c=pool.filter(L=>!L.br);if(!c.length){FLS.wt=10;return;}FLS.L=c[Math.floor(Math.random()*c.length)];FLS.L.fl=true;FLS.left=25+Math.random()*20;}}
  /* 🪧 read the road signs aloud as you pass them; too fast near a speed sign → «خفِّف السرعة» */
  function signTick(){if(map.kind!=="world"||!map.signs||phase!=="drive")return;map.signs.forEach(S=>{const d=Math.hypot(car.x-S.x,car.y-S.y);if(d>320){S.said=0;return;}
    if(d<110&&!S.said){S.said=1;let t=S.say;if(S.lim&&kmh()>S.lim+5)t+=". خفِّف السرعة!";try{if(!speechSynthesis.speaking)speakAr(t);}catch(e){}}});}
  /* 🔧 SIGNAL FIXER: a signal breaks somewhere — READ where it is, drive there, then fix it by putting the colour WORDS in order */
  var TECH={on:false,stage:"",L:null,last:null,n:0,min:false,hint:false,got:[],opts:[],near:null};
  var techEl=document.createElement("div");techEl.hidden=true;techEl.style.cssText=cardCss+"background:#fbe9e7;border:3px solid #ff7043";
  const TCOL=[["أحمر","ahmar","#e53935"],["أصفر","asfar","#fdd835"],["أخضر","akhdar","#43a047"]];
  function techOff(){TECH.on=false;TECH.stage="";if(TECH.L)TECH.L.br=false;TECH.L=null;techEl.hidden=true;jobBtn("#rdTechB",false,"#ff7043","#ffccbc","#fff","#bf360c");}
  function techNear(L){let b=null,bd=1e9;freeDests().forEach(d=>{if(!d.z||d.k==="home"||d.k==="desert")return;const dd=Math.hypot(d.z.x+d.z.w/2-L.x,d.z.y+d.z.h/2-L.y);if(dd<bd){bd=dd;b=d;}});return b;}
  function techShow(){if(!TECH.on){techEl.hidden=true;return;}techEl.hidden=false;
    if(TECH.min){techEl.style.padding="4px 6px";techEl.innerHTML=`<button id="teMax" style="border:0;border-radius:10px;padding:6px 10px;font:inherit;font-weight:900;background:#ffccbc;cursor:pointer">🔧 الفنّي ▾</button>`;techEl.querySelector("#teMax").onclick=()=>{TECH.min=false;techShow();};return;}
    techEl.style.padding="10px 12px 10px 38px";let h="";const bs="border:2px solid #5d4037;border-radius:12px;padding:6px 12px;margin:3px;font:inherit;font-weight:900;font-size:18px;background:#fff;cursor:pointer";
    if(TECH.stage==="go"){const d=TECH.near;h=`🔧 <b>إشارة معطّلة!</b><div style="font-size:17px;margin:6px 0;line-height:1.7">اذهب إلى التقاطع قرب «<b>${d?d.ar:""}</b>» ${d?d.e:""}</div>${TRL("idhhab ila at-taqatuʿ qurb «"+(TRP(d)||"")+"»")}<div style="font-size:12px;opacity:.75;margin-top:2px">A signal is broken — go to the crossing near that place.</div>`+(TECH.hint?`<div style="margin-top:4px">➡️ اتبع السهم</div>`:`<button id="teHint" style="border:0;border-radius:10px;padding:5px 9px;font:inherit;font-weight:800;background:#ffccbc;cursor:pointer;margin-top:6px">💡 ساعدني · Help</button>`);}
    else if(TECH.stage==="fix"){h=`🔧 <b>أصلِح الإشارة!</b><div style="font-size:16px;margin:4px 0">رتِّب الألوان: من الأعلى إلى الأسفل</div>${TRL("rattib al-alwan: min al-aʿla ila al-asfal")}
      <div style="display:flex;flex-direction:column;align-items:center;gap:4px;background:#263238;border-radius:12px;padding:8px;margin:6px auto;width:120px">${[0,1,2].map(i=>{const k=TECH.got[i];return k!=null?`<div style="width:100%;border-radius:10px;padding:4px 0;text-align:center;background:${TCOL[k][2]};color:${k===1?"#3e2723":"#fff"}">${TCOL[k][0]}</div>`:`<div style="width:100%;border-radius:10px;padding:4px 0;text-align:center;background:#455a64;color:#90a4ae">${["١","٢","٣"][i]}</div>`;}).join("")}</div>
      <div style="text-align:center">${TECH.opts.filter(k=>TECH.got.indexOf(k)<0).map(k=>`<button data-tc="${k}" style="${bs}">${TCOL[k][0]}<small style="display:block;font-size:11px;color:#1565c0;direction:ltr">${TCOL[k][1]}</small></button>`).join("")}</div>`;}
    else if(TECH.stage==="done")h=TECH.res;else h=`🔧 <b>فنّي الإشارات</b><div style="font-size:14px;margin-top:4px">${map.kind==="world"?"⏳ مهمّة جديدة بعد قليل…":"🚗 اخرج إلى الشارع لتبدأ"}</div>`;
    techEl.innerHTML=h+xBtn("teX");techEl.querySelector("#teX").onclick=()=>{TECH.min=true;techShow();};
    const hb=techEl.querySelector("#teHint");if(hb)hb.onclick=()=>{TECH.hint=true;techShow();};
    techEl.querySelectorAll("[data-tc]").forEach(b=>b.onclick=()=>{const k=+b.dataset.tc;if(k===TECH.got.length){TECH.got.push(k);tone(700+k*200,.1);speakAr(TCOL[k][0]);if(TECH.got.length===3)techFixed();else techShow();}else{tone(260,.25);speakAr("لا، حاول مرّة ثانية");}});}
  function techNew(){const ls=world.lights.filter(L=>!L.fl&&L!==TECH.last),far=ls.filter(L=>Math.hypot(L.x-car.x,L.y-car.y)>500),P=far.length?far:ls;if(!P.length)return;
    const L=P[Math.floor(Math.random()*P.length)];L.br=true;TECH.L=L;TECH.near=techNear(L);TECH.stage="go";TECH.hint=false;TECH.min=false;techShow();
    speakAr(`يا فنّي! في إشارة معطّلة قرب ${TECH.near?TECH.near.ar:"هنا"}`);}
  function techTick(dt){if(!TECH.on||map.kind!=="world")return;
    if(TECH.stage==="wait"){TECH.wt-=dt;if(TECH.wt<=0&&phase==="drive")techNew();return;}
    if(TECH.stage==="go"&&TECH.L&&phase==="drive"&&Math.abs(speed)<10&&Math.hypot(car.x-TECH.L.x,car.y-TECH.L.y)<RW2+130){TECH.stage="fix";TECH.got=[];TECH.opts=[0,1,2].sort(()=>Math.random()-.5);TECH.min=false;techShow();speakAr("وصلت! رتِّب ألوان الإشارة من الأعلى إلى الأسفل");}}
  function techFixed(){if(TECH.L)TECH.L.br=false;TECH.last=TECH.L;TECH.L=null;TECH.n++;stars+=5;pts(3);try{window.__gameEv&&window.__gameEv("tech");}catch(e){}tone(900,.1);tone(1200,.12,.12);tone(1500,.14,.26);
    setTimeout(()=>speakAr("ممتاز! الإشارة تعمل الآن. شكراً يا فنّي"),700);TECH.stage="done";TECH.res=`🚦 <b>أصلحتَ الإشارة!</b>${TRL("aslahta al-ishara!")}<div style="font-size:20px;margin-top:6px">⭐ +${arN(5)} · إشارات: ${arN(TECH.n)}</div>`;techShow();
    setTimeout(()=>{if(TECH.on){TECH.stage="wait";TECH.wt=7;techShow();}},4500);}

  /* 🎆🌙 NIGHT & EID: lanterns and «عيد مبارك» arches on the streets; fireworks in the sky at night */
  var FW={t:2};
  function jobsBind(){
    ["#rdTaxiB","#rdDelB","#rdEmB"].forEach(id=>{const x=el.querySelector(id);if(x){const oc=x.onclick;x.onclick=function(){if(RC.on)rcOff();if(BUS.on)busOff();if(TECH.on)techOff();if(CH.on)chOff();if(PR.on)prOff();if(AD.on)adOff();if(TR.on)trOff();if(TH.on)thOff();if(WF.on)wfOff();return oc&&oc.apply(this,arguments);};}});
    const rb=el.querySelector("#rdRaceB");if(rb)rb.onclick=()=>{if(RC.on){rcOff();tone(400,.08);return;}jobsOff("rc");RC.on=true;RC.min=false;RC.stage="wait";RC.wt=2;jobBtn("#rdRaceB",true,"#8e24aa","#e1bee7","#fff","#4a148c");tone(900,.08);rcShow();};
    const bb=el.querySelector("#rdBusB");if(bb)bb.onclick=()=>{if(BUS.on){busOff();tone(400,.08);return;}jobsOff("bus");BUS.on=true;BUS.min=false;BUS.stage="wait";BUS.wt=2;jobBtn("#rdBusB",true,"#f9a825","#fff59d","#3e2723","#5d4037");tone(900,.08);busShow();};
    const cb=el.querySelector("#rdChaseB");if(cb)cb.onclick=()=>{if(CH.on){chOff();tone(400,.08);return;}jobsOff("ch");CH.on=true;CH.min=false;CH.stage="wait";CH.wt=1.5;jobBtn("#rdChaseB",true,"#c62828","#ffcdd2","#fff","#b71c1c");tone(900,.08);chShow();};
    const thb=el.querySelector("#rdTreasB");if(thb)thb.onclick=()=>{if(TH.on){thOff();tone(400,.08);return;}jobsOff("th");TH.on=true;TH.min=false;TH.stage="wait";TH.wt=1;jobBtn("#rdTreasB",true,"#ff8f00","#ffe0b2","#fff","#e65100");tone(900,.08);thShow();};
    const wfb=el.querySelector("#rdWaterB");if(wfb)wfb.onclick=()=>{if(WF.on){wfOff();tone(400,.08);return;}jobsOff("wf");WF.on=true;WF.min=false;jobBtn("#rdWaterB",true,"#00acc1","#b2ebf2","#fff","#006064");wfStart();};
    const tkb=el.querySelector("#rdTrackB");if(tkb)tkb.onclick=()=>{if(TR.on){trOff();tone(400,.08);return;}jobsOff("tr");TR.on=true;TR.min=false;TR.stage="goto";jobBtn("#rdTrackB",true,"#0277bd","#b3e5fc","#fff","#01579b");tone(900,.08);trShow();speakAr("هيّا إلى حلبة السباق في الصحراء!");};
    const pb=el.querySelector("#rdPrayB");if(pb)pb.onclick=()=>{if(PR.on){prOff();tone(400,.08);return;}jobsOff("pr");PR.on=true;PR.min=false;PR.stage="wait";PR.wt=1.5;jobBtn("#rdPrayB",true,"#2e7d32","#c8e6c9","#fff","#1b5e20");tone(900,.08);prShow();};
    const ab=el.querySelector("#rdAddrB");if(ab)ab.onclick=()=>{if(AD.on){adOff();tone(400,.08);return;}jobsOff("ad");AD.on=true;AD.min=false;AD.stage="wait";AD.wt=1;jobBtn("#rdAddrB",true,"#1565c0","#bbdefb","#fff","#0d47a1");tone(900,.08);adShow();};
    const wb=el.querySelector("#rdWithB");if(wb)wb.onclick=()=>{if(WT.on){wtOff();tone(400,.08);return;}WT.on=true;WT.stage="who";WT.min=false;jobBtn("#rdWithB",true,"#5e35b1","#d1c4e9","#fff","#311b92");tone(900,.08);wtShow();};
    const tb=el.querySelector("#rdTechB");if(tb)tb.onclick=()=>{if(TECH.on){techOff();tone(400,.08);return;}jobsOff("tech");TECH.on=true;TECH.min=false;TECH.stage="wait";TECH.wt=2;jobBtn("#rdTechB",true,"#ff7043","#ffccbc","#fff","#bf360c");tone(900,.08);techShow();};
    const w=el.querySelector(".rdw");[rcEl,busEl,bubEl,techEl,wtEl,chEl,prEl,adEl,grEl,trEl,thEl,wfEl].forEach(x=>w.appendChild(x));
    if(window.__raceJoin){const J=window.__raceJoin;window.__raceJoin=null;setTimeout(()=>duelJoin(J),300);}
    if(window.__withJoin){const J=window.__withJoin;window.__withJoin=null;setTimeout(()=>wtJoin(J),400);}else if(window.__WITH&&FREE)setTimeout(wtResume,400);}

  let deserted=false,campSaid=false,goal=o.goal||null,pickPrev=null,pickMsg="",pickAsked=!!o.goal;
  function freeDests(){const w=world||worldMap(o);return w.places.map(p=>({k:p.k,e:p.e,ar:p.ar,tr:"",z:p.lot})).concat([
    {k:"food",e:"🍚",ar:"مطعم كبسة الخير",z:w.food.order},{k:"wash",e:"🧽",ar:"مغسلة السيّارات",z:w.wash.zone},{k:"school",e:"🏫",ar:"المدرسة",z:w.school.lot},{k:"work",e:"🏢",ar:"العمل",z:w.lot},(()=>{const mv=window.__house&&w.villas?w.villas.find(v=>v.id===window.__house):null;return mv?{k:"home",e:"🏡",ar:"بيتي",z:mv.lot}:{k:"home",e:"🏠",ar:o.homeAr||"البيت",z:w.tunnel};})(),{k:"desert",e:"🏜️",ar:"الصحراء",z:w.desert.camp}]);}
  const DTR={hotel:"funduq al-riyad",metro:"mitru al-riyad",restaurant:"al-matʿam",souq:"al-subirmarkit",masjid:"al-masjid",doctor:"al-ʿiyada",pharmacy:"al-saydaliyya",barber:"al-hallaq",airport:"al-matar",beach:"al-shati'",park:"al-hadiqa",fuel:"mahattat al-banzin",food:"matʿam kabsat al-khayr",work:"al-ʿamal",home:"al-bayt",desert:"al-sahra'",wash:"maghsalat al-sayyarat",school:"al-madrasa"};
  const TRP=d=>(d&&(DTR[d.k]||d.tr))||"";const TRL=t=>t?`<div style="font-size:13px;color:#1565c0;direction:ltr;text-align:left;font-weight:700">${t}</div>`:"";
  function openPick(){if(phase==="talk"||phase==="lift"||done)return;if(phase!=="pick"){pickPrev=phase;phase="pick";}speed=0;Object.keys(keys).forEach(k=>keys[k]=0);drawPick();setTimeout(()=>speakAr("إلى أين تريد أن تذهب؟"),200);}
  function closePick(){pickEl.hidden=true;if(phase==="pick")phase=pickPrev||"drive";}
  function setGoal(d){goal=d.k;pickMsg="";tone(900,.08);tone(1200,.1,.1);
    if(d.k==="fuel"&&!STOPS.some(x=>x.k==="fuel"&&!x.done)){STOPS.push({k:"fuel"});fuel=Math.min(fuel,.3);}
    if(d.k==="food"&&!STOPS.some(x=>x.k==="food"&&!x.done))STOPS.push({k:"food",stage:0});
    closePick();say(`🧭 هيّا إلى ${d.ar} ${d.e} — اتبع السهم الأصفر!`,`Let's go to ${d.k} — follow the yellow arrow!`,4000);}
  function drawPick(){const L=freeDests();pickEl.hidden=false;
    pickEl.innerHTML=`<div class="tkbox"><div class="tktitle">📍 إلى أين ${GN("تريد","تريدين")} أن ${GN("تذهب","تذهبي")}؟ · Where do you want to go?</div>
      <div class="pkgrid">${L.map(d=>`<button data-pk="${d.k}" class="${goal===d.k?"on":""}"><span>${d.e}</span>${d.ar}<small>${DTR[d.k]||""}</small></button>`).join("")}</div>
      ${SRC?`<div class="tkbtns"><button class="tkmic" id="pkMic">🎤 قُل: «أريد أن أذهب إلى المسجد»</button></div>`:""}<div class="tkheard">${pickMsg}</div>
      <div class="tkbtns"><button class="tkhear" id="pkClose">${goal?"✓ تابع القيادة":"🚗 قيادة بلا هدف"}</button></div></div>`;
    pickEl.querySelectorAll("[data-pk]").forEach(b=>b.onclick=()=>{const d=L.find(x=>x.k===b.dataset.pk);if(d)setGoal(d);});
    const c=pickEl.querySelector("#pkClose");if(c)c.onclick=closePick;
    const m=pickEl.querySelector("#pkMic");if(m)m.onclick=()=>{m.classList.add("on");m.textContent="👂 أسمعك… قُل اسم المكان";
      listenAr((alts,err)=>{if(phase!=="pick")return;if(err&&err!=="no-speech"&&!alts){pickMsg="🎤 الميكروفون لا يعمل — اختر بالضغط";drawPick();return;}
        const H=(alts||[]).map(norm).join(" | ");let found=null;
        for(const d of L){const ws=norm(d.ar).split(" ").map(strip).filter(w=>w.length>1);if(ws.length&&ws.every(w=>H.split(/[ |]+/).some(h=>wMatch(h,w)))){found=d;break;}}
        if(found){spoken++;try{window.onArSpoke&&window.onArSpoke();}catch(e){}stars++;setGoal(found);say(`✅ ممتاز! هيّا إلى ${found.ar} ${found.e}`,"Great! Let's go!",3500);}
        else{pickMsg=(alts&&alts[0])?`👂 سمعتُ: «${alts[0]}» — قُل اسم مكان من القائمة 🙂`:"👂 لم أسمعك — تكلّم بصوت أعلى 🙂";drawPick();}});};}
  if(FREE){const gb=el.querySelector("#rdGoB");if(gb)gb.onclick=openPick;el.querySelector(".rdw").appendChild(txEl);el.querySelector(".rdw").appendChild(dlEl);["emEl","radEl","wxEl","dhEl"].forEach(n=>{});el.querySelector(".rdw").appendChild(emEl);el.querySelector(".rdw").appendChild(radEl);el.querySelector(".rdw").appendChild(wxEl);el.querySelector(".rdw").appendChild(dhEl);
    const dbb=el.querySelector("#rdDelB");if(dbb)dbb.onclick=()=>{DL.on=!DL.on;dbb.style.background=DL.on?"#fb8c00":"#ffcc80";tone(DL.on?900:400,.08);
      if(DL.on){if(TX.on){TX.on=false;TX.pass=null;TX.inCar=false;txShow();const tb2=el.querySelector("#rdTaxiB");if(tb2)tb2.style.background="#fdd835";}DL.stage="pick";DL.min=false;dlShow();}else{DL.stage="";dlShow();}};
    const tb=el.querySelector("#rdTaxiB");if(tb)tb.onclick=()=>{TX.on=!TX.on;tb.style.background=TX.on?"#ff8f00":"#fdd835";tone(TX.on?900:400,.08);
      if(TX.on&&DL.on){DL.on=false;DL.stage="";dlShow();const db=el.querySelector("#rdDelB");if(db)db.style.background="#ffcc80";}
      if(TX.on){if(map.kind!=="world"){say("🚕 اخرج من الموقف أوّلاً ثمّ ابدأ","Drive out of the car park first");}say("🚕 أنت سائق تاكسي! اتبع السهم الأصفر إلى الراكب 🙋","You're a taxi driver! Follow the arrow to the passenger",4000);txSpawn();}else{TX.pass=null;TX.inCar=false;txShow();}};
    emBind();jobsBind();}

  /* ---------- boarding ---------- */
  let bstep=0;const BSTEPS=[["🚗 اركب السيّارة","Get in the car (Enter)"],["🔒 اربط حزام الأمان","Fasten your seatbelt"],["🔑 شغّل السيّارة","Start the car"]];
  const myCarPos=()=>map.kind==="deck"?map.mine:map.lotMine;
  function boardNext(){if(phase==="drive"||phase==="lift")return;
    if(phase==="walk"){const mc=myCarPos();if(!mc||Math.hypot(man.x-mc.x,man.y-mc.y)>85)return;phase="board";bstep=1;tone(500,.08);tone(300,.1,.1);}
    else{bstep++;tone(bstep===1?900:700,.08);if(bstep>=BSTEPS.length){startDriving();return;}}
    const b=BSTEPS[bstep];boardEl.innerHTML=`${b[0]}<small>${b[1]}</small>`;boardEl.hidden=false;}
  boardEl.onclick=boardNext;
  function startDriving(){if(SA&&!pickAsked){pickAsked=true;setTimeout(openPick,1500);}phase="drive";boardEl.hidden=true;const mc=myCarPos();car={x:mc.x,y:mc.y,h:mc.h};speed=0;gear="P";setGearUI();
    tone(110,.4,0,"sawtooth",.06);tone(170,.4,.3,"sawtooth",.05);if(walkOut){walkOut=false;say("🔑 رجعتَ إلى السيّارة! ضع الناقل على D وانطلق 🚗","Back in the car — put it in D and go!",4000);return;}
    say("🔑 السيّارة تعمل! الناقل على P. سيّارتك أمام الجدار — ضع الناقل على R وارجع للخلف ↩️","The car is on! It's in P. Put it in R and back out of the bay",6000);}
  /* ---------- the basement lift (airport / metro): B → G ---------- */
  function baseLift(){const pl=map.base;phase="lift";Object.keys(keys).forEach(k=>keys[k]=0);tone(700,.06);tone(900,.08,.08);
    say(`🛗 ادخل المصعد… أنت في القبو B`,`Into the lift — you're at B`,2000);window.__fromB=1;donePlace=pl.k;setTimeout(finish,900);}
  /* ---------- the car-park lift: you must go to the floor where your car is ---------- */
  let liftAt=0,liftBusy=false,liftTries=0;
  function liftUI(m,cls){const fl=liftAt===0?"G":"P"+liftAt;
    liftEl.innerHTML=`<div class="rlbox"><div class="rldisp" id="rlD">${fl}</div><div class="rlmsg ${cls||""}">${m}</div>
      <div class="rlkeys">${[6,5,4,3,2,1,0].map(n=>`<button data-lf="${n}" ${liftBusy?"disabled":""}>${n?"P"+n:"G"}<small>${n?ARD(n):"الأرضي"}</small></button>`).join("")}</div></div>`;
    liftEl.querySelectorAll("[data-lf]").forEach(b=>b.onclick=()=>pressLift(+b.dataset.lf,b));}
  function pressLift(n,b){if(liftBusy)return;tone(900,.05);if(n===liftAt)return;liftBusy=true;liftTries++;b.classList.add("lit");liftEl.querySelectorAll("[data-lf]").forEach(x=>x.disabled=true);
    const d=liftEl.querySelector("#rlD");const step=()=>{if(done)return;if(liftAt===n){tone(1200,.08);tone(1500,.1,.12);arrived(n);return;}liftAt+=n>liftAt?1:-1;d.textContent=liftAt===0?"G":"P"+liftAt;tone(500,.03);setTimeout(step,480);};setTimeout(step,450);}
  function arrived(n){liftBusy=false;
    if(n===PF){if(liftTries===1){stars++;}
      liftUI(`✅ وصلتَ إلى الطابق ${FLAR[n]} (P${n})! هنا سيّارتك 🚗<small>You reached P${n} — your car is here!</small>`,"rlok");
      setTimeout(()=>{if(done)return;liftEl.hidden=true;phase="walk";say("🚶 امشِ إلى سيّارتك (⬆️ للمشي، ⬅️➡️ للدوران)","Walk to your car (↑ to walk, ←/→ to turn)",4000);},1500);}
    else liftUI(n===0?`🙈 هذا الطابق الأرضي! سيّارتك في الطابق ${FLAR[PF]} (P${PF}).<small>This is the ground floor. Your car is on P${PF}.</small>`:`🙈 هذا الطابق ${FLAR[n]} (P${n})! سيّارتك ليست هنا. اضغط زرّ طابق سيّارتك.<small>This is P${n} — your car isn't here. Press your car's floor.</small>`,"rlbad");}
  /* ---------- loading maps ---------- */
  let deckF=0;
  function loadDeck(f,spawn){deckF=f;map=deckMap(f,dir,PF,o);if(spawn==="drive"){car={x:map.spawnDrive.x,y:map.spawnDrive.y,h:map.spawnDrive.h};}else if(spawn==="ramp"){car={x:600,y:220,h:-Math.PI/2};speed=Math.min(Math.abs(speed),90)*.6;}
    say(`🅿️ الطابق ${FLAR[f]} (P${f})`,`Car-park floor P${f}`,2200);tone(700,.06);}
  function loadBase(pl){map=deckMap(1,"in",1,Object.assign({},o,{base:1}));map.base=pl;car={x:600,y:220,h:-Math.PI/2};speed=0;tone(500,.1);
    say(`⬇️ مواقف ${pl.ar} في القبو! اركن في المكان الأزرق وضع الناقل على P`,`${pl.k} parking is in the basement — park in the blue bay and put it on P`,4500);}
  let world=null;
  function loadWorld(spawn){if(!world)world=worldMap(o);map=world;if(spawn==="out"){car={x:map.spawnOut.x,y:map.spawnOut.y,h:map.spawnOut.h};}}
  const SA=FREE&&o.startAt?o.startAt:null;const SAV=SA&&/^villa:/.test(SA)?SA.slice(6):null;
  if(SA){loadWorld();const VV=SAV&&map.villas?map.villas.find(v=>v.id===SAV):null;const pl=VV?{lot:VV.lot,bld:VV.bld}:map.places.find(p=>p.k===SA)||(SA==="work"?{lot:map.lot,bld:map.dest}:null)||map.places[0];const L=pl.lot,B=pl.bld,cx=L.x+L.w/2,cy=L.y+L.h/2,bx=B.x+B.w/2,by=B.y+B.h/2;
    map.lotMine={x:cx,y:cy,h:Math.atan2(bx-cx,-(by-cy))};const ey=by>cy?L.y+L.h-10:L.y+10;man={x:cx+60,y:ey,h:Math.atan2(cx-(cx+60),-(cy-ey))};phase="walk";leftCP=true;
    say(o.goal?`🚶 امشِ إلى سيّارتك، ثمّ قُد إلى ${o.homeAr||"البيت"} 🏠`:"🚶 امشِ إلى سيّارتك، ثمّ اختر مكاناً جديداً 📍","Walk back to your car",4000);}
  else if(dir==="out"){loadDeck(PF);man={x:50,y:210,h:Math.PI/2};phase="lift";liftEl.hidden=false;
    liftUI(`🛗 سيّارتك في الطابق ${FLAR[PF]} (P${PF}).<br>اضغط زرّ الطابق الذي فيه سيّارتك!<small>Your car is on floor P${PF}. Press the button for your car's floor!</small>`);}
  else{loadWorld();const L=map.lot;man={x:L.x+40,y:L.y+150,h:Math.PI/2};phase="walk";
    say(`🚶 امشِ إلى سيّارتك. اليوم ستركنها في الطابق ${FLAR[PF]} (P${PF})`,`Walk to your car. Today you'll park on floor P${PF}`,5000);}
  /* ---------- collisions ---------- */
  function solidList(){const s=map.solids.slice();if(map.kind==="world"&&map.gate&&map.gate.open<1)s.push(map.gate);
    if(map.kind==="deck"&&phase!=="drive"&&map.mine)s.push({x:map.mine.x-15,y:map.mine.y-26,w:30,h:52});
    if(map.kind==="world"&&phase!=="drive"&&(dir==="in"||SA||walkOut))s.push({x:map.lotMine.x-15,y:map.lotMine.y-26,w:30,h:52});return s;}
  function hitAt(x,y,r){if(map.kind==="world"&&outTown(x,y,0)){if(duneHit(x,y,r))return true;if(camels.some(c=>Math.hypot(c.x-x,c.y-y)<r+16))return true;}return solidList().some(s=>x+r>s.x&&x-r<s.x+s.w&&y+r>s.y&&y-r<s.y+s.h);}
  /* 🐪 camels: a small herd that always walks around somewhere near you in the desert */
  const camels=[];function camelSpot(near){for(let k=0;k<40;k++){const a=Math.random()*Math.PI*2,d=near?300+Math.random()*500:700+Math.random()*500,x=car.x+Math.cos(a)*d,y=car.y+Math.sin(a)*d;if(outTown(x,y,80)&&!duneHit(x,y,30)&&!inTrkBox(x,y))return {x,y};}return null;}
  function camelUpdate(dt){if(map.kind!=="world")return;const me=inCar()?car:man,out=outTown(me.x,me.y,-200);
    if(!camels.length){const D=map.desert;if(D)for(let k=0;k<10;k++)camels.push({x:D.camp.x-200+((k*173)%600),y:D.road.y+(k%2?1:-1)*(150+(k*97)%380),h:k*1.3,sp:14+(k%3)*5,turn:1+k%4,walk:k,rest:0});}
    camels.forEach(c=>{if(inTrkBox(c.x,c.y)){const p=camelSpot(false);if(p&&!inTrkBox(p.x,p.y)){c.x=p.x;c.y=p.y;}else c.y=1320+Math.random()*150;}if(Math.hypot(c.x-me.x,c.y-me.y)>1700&&out){const p=camelSpot(false);if(p){c.x=p.x;c.y=p.y;}}
      c.turn-=dt;if(c.turn<0){c.turn=3+Math.random()*5;c.rest=Math.random()<.3?2+Math.random()*3:0;c.h+=(Math.random()-.5)*2.2;}
      if(c.rest>0){c.rest-=dt;return;}
      const nx=c.x+Math.sin(c.h)*c.sp*dt,ny=c.y-Math.cos(c.h)*c.sp*dt;
      if(!outTown(nx,ny,40)||duneHit(nx,ny,22)||inTrkBox(nx,ny)||Math.hypot(nx-car.x,ny-car.y)<60){c.h+=Math.PI*(.6+Math.random()*.6);return;}
      c.x=nx;c.y=ny;c.walk+=dt*c.sp*.16;});}
  /* ---------- intersections: lights + indicators ---------- */
  const xs={};               // per light: {in, h0, ax}
  /* which signal is yours: the inner lane (next to the centre line) is the RIGHT-turn lane → right arrow;
     the outer lane goes straight → straight arrow, or LEFT (with the left indicator on) → left signal */
  function myLane(L,ax){const d=ax==="h"?car.y-L.y:car.x-L.x;return Math.abs(d)<RW2/2?"r":"s";}
  const mySg=ax=>{const fx=Math.sin(car.h),fy=-Math.cos(car.h);return ax==="h"?(fx>0?-1:1):(fy<0?1:-1);};
  /* which arrow is yours: right lane → ➡️ (if you can turn right there), left indicator → ⬅️, otherwise ⬆️; a blocked way never has an arrow */
  function laneKind(L,ax,lane){lane=lane||myLane(L,ax);const sg=mySg(ax);if(lane==="r"&&canGo(L,ax,sg,"r"))return "r";if(ind===-1&&canGo(L,ax,sg,"l"))return "l";if(canGo(L,ax,sg,"s"))return "s";if(canGo(L,ax,sg,"l"))return "l";return "r";}
  function laneLight(L,ax,lane){const sg=mySg(ax);if(!hasHead(L,ax,sg))return "g";const k=laneKind(L,ax,lane);return k==="l"?leftState(L,ax,sg):sigState(L,ax,k,sg);}
  const laneName=(L,ax)=>{const k=laneKind(L,ax);return k==="r"?" (مسار اليمين ➡️)":k==="l"?" (اليسار ⬅️)":"";};
  function crossCheck(){if(typeof JMP!=="undefined"&&(JMP.on||JMP.fly))return;if(typeof BRG!=="undefined"&&BRG.on)return;if(map.kind!=="world")return;
    map.lights.forEach((L,i)=>{const inside=Math.abs(car.x-L.x)<RW2&&Math.abs(car.y-L.y)<RW2;const st=xs[i]||(xs[i]={in:false});
      {const dd=Math.hypot(car.x-L.x,car.y-L.y);if(dd>420){st.fls=0;st.brs=0;}else if(dd<260){if(L.fl&&!st.fls){st.fls=1;speakAr("انتبه! الإشارة صفراء تومض. خفِّف السرعة");}if(L.br&&!st.brs){st.brs=1;speakAr("الإشارة معطّلة! انتبه للسيّارات");}}}
      const ax=Math.abs(Math.sin(car.h))>Math.abs(Math.cos(car.h))?"h":"v";
      if(!inside)st.lane=myLane(L,ax);
      if(inside&&!st.in){st.in=true;st.h0=car.h;st.ind0=ind;
        if(Math.abs(speed)>20){const s=laneLight(L,ax,st.lane);if(s==="r"){reds++;pts(-5);}else{stars++;pts(1);}}}
      else if(!inside&&st.in){st.in=false;let dh=car.h-st.h0;while(dh>Math.PI)dh-=2*Math.PI;while(dh<-Math.PI)dh+=2*Math.PI;
        if(Math.abs(dh)>0.9&&speed>0){const need=dh>0?1:-1;if(ind===need||st.ind0===need){stars++;pts(1);tone(1100,.07);say("✅ أحسنت! أشّرتَ قبل أن تلفّ 💡","Great — you signalled before turning!");}else{noSig++;pts(-2);tone(300,.12);say(`⚠️ استعمل الإشارة قبل أن تلفّ! (${need<0?"Q يسار":"E يمين"})`,"Use your indicator before turning!");}
          ind=0;el.querySelectorAll(".rdctl .ind").forEach(b=>b.classList.remove("on"));}}
      // waiting properly at a red light, just before the crossing
      const near=!inside&&Math.abs(car.x-L.x)<RW2+90&&Math.abs(car.y-L.y)<RW2+90;
      if(near&&Math.abs(speed)<4&&laneLight(L,ax)==="r"&&!st.waited&&onRoadXY(car.x,car.y)){st.waited=true;stars++;pts(1);}
      if(!near&&!inside)st.waited=false;});}
  /* ---------- update ---------- */
  function update(dt){
    if(world)world.lights.forEach(L=>{L.t=(L.t+dt)%LCYC;});if(world&&FREE){try{flashTick(dt);}catch(e){}}
    if(world)aiUpdate(dt);try{camelUpdate(dt);}catch(e){}if(FREE){try{dhubTick(dt);wxTick(dt);}catch(e){}}
    if(hitCool>0)hitCool-=dt;if(bump>0)bump-=dt;
    if(phase==="lift"||phase==="board"||phase==="talk"||phase==="pick"){return;}
    const steer=(keys.r?1:0)-(keys.l?1:0);
    if(phase==="tolift"){man.h+=steer*2.6*dt;const v=keys.g?95:keys.b?-50:0;const nx=man.x+Math.sin(man.h)*v*dt,ny=man.y-Math.cos(man.h)*v*dt;
      if(!hitAt(nx,man.y,9))man.x=nx;if(!hitAt(man.x,ny,9))man.y=ny;
      const L=map.lift;if(L&&Math.hypot(man.x-(L.x+L.w/2),man.y-(L.y+L.h/2))<55)baseLift();return;}
    if(phase==="walk"&&walkOut&&map.kind==="world"){const zb=(L)=>[{x:L.x-RW2,y:L.y-RW2-22,w:RW2*2,h:20},{x:L.x-RW2,y:L.y+RW2+2,w:RW2*2,h:20},{x:L.x-RW2-22,y:L.y-RW2,w:20,h:RW2*2},{x:L.x+RW2+2,y:L.y-RW2,w:20,h:RW2*2}];
      let inZ=null;map.lights.forEach((L,li)=>zb(L).forEach((z,zi)=>{if(man.x>z.x&&man.x<z.x+z.w&&man.y>z.y&&man.y<z.y+z.h)inZ={L,key:li+"_"+zi};}));
      if(inZ&&inZ.key!==walkZone){const ps=pedState(inZ.L);if(ps==="g"){stars++;pts(1);try{window.__gameEv&&window.__gameEv("zebra");}catch(_){}}
        else{reds++;pts(-3);try{window.__gameEv&&window.__gameEv("redwalk");}catch(_){}}}
      walkZone=inZ?inZ.key:null;
      if(!inZ){let near2=false;map.lights.forEach(L=>{if(Math.abs(man.x-L.x)<RW2+40&&Math.abs(man.y-L.y)<RW2+40&&pedState(L)!=="g")near2=true;});if(near2&&!walkWaitSaid){walkWaitSaid=true;}if(!near2)walkWaitSaid=false;}}
    if(phase==="walk"){man.h+=steer*2.6*dt;const v=keys.g?95:keys.b?-50:0;const nx=man.x+Math.sin(man.h)*v*dt,ny=man.y-Math.cos(man.h)*v*dt;
      if(!hitAt(nx,man.y,9))man.x=nx;if(!hitAt(man.x,ny,9))man.y=ny;
      const mc=myCarPos();const near=mc&&Math.hypot(man.x-mc.x,man.y-mc.y)<85;
      if(near){if(boardEl.hidden){bstep=0;boardEl.innerHTML=`${BSTEPS[0][0]}<small>${BSTEPS[0][1]}</small>`;boardEl.hidden=false;}}else boardEl.hidden=true;if(FREE&&map.kind==="world"){try{thTick(dt);tnTick(dt);wfTick(dt);}catch(e){}}return;}
    if(phase!=="drive")return;
    /* --- gear: P never moves, R: ⬆️ goes back, D: ⬆️ goes forward --- */
    const offRoad=map.kind==="world"&&!BRG.on&&!onRoadXY(car.x,car.y)&&!onTrackXY(car.x,car.y)&&!inR(car,map.lot)&&!inR(car,map.tunnel);
    const maxF=map.kind==="deck"?150:offRoad?190:(typeof nitroT!=="undefined"&&performance.now()<nitroT?480:360),maxR=100;
    if(gear==="P"){speed=0;if((keys.g||steer)&&performance.now()>pHint){pHint=performance.now()+3500;say("🅿️ الناقل على P — السيّارة لن تتحرّك! ضع الناقل على D أو R","It's in Park — it won't move! Choose D or R");tone(250,.08);}}
    else{const sg=gear==="D"?1:-1,mx=(gear==="D"?maxF:maxR)*(typeof GR!=="undefined"&&GR&&GR.prob?GR.prob.cap:1);
      if(keys.b){try{if(GR&&GR.prob&&GR.prob.k==="brake"&&Math.abs(speed)>40&&Math.random()<dt*4)tone(1900,.05);}catch(e){}const dv=520*dt;speed=Math.abs(speed)<=dv?0:speed-Math.sign(speed)*dv;}
      else if(keys.g){speed+=sg*(Math.abs(speed)<200?230:150)*dt;}
      else{const dv=70*dt;speed=Math.abs(speed)<=dv?0:speed-Math.sign(speed)*dv;}
      if(sg*speed>mx)speed=sg*Math.max(mx,Math.abs(speed)-300*dt);   // slow down gently, e.g. when going onto the grass
      if(sg*speed<-40)speed+=sg*200*dt;}
    if(offRoad&&!grassSaid&&Math.abs(speed)>60){grassSaid=true;say("🌱 أنت تقود خارج الطريق — هذا مسموح، لكنّ السيّارة أبطأ","Off-road driving is allowed — but it's slower");}
    if(!offRoad)grassSaid=false;
    if(!(JMP.on||JMP.fly))car.h+=steer*dt*Math.max(-1,Math.min(1,speed/(Math.abs(speed)<120?55:110)))*(Math.abs(speed)>250?1.9:2.3);/* 🔄 slow = a much tighter turn, so U-turns fit on the road */   // a little gentler at top speed so it stays easy to steer
    const nx=car.x+Math.sin(car.h)*speed*dt,ny=car.y-Math.cos(car.h)*speed*dt;
    let blocked=false;if(BRG.on){car.x=nx;car.y=ny;}else if(JMP.on||JMP.fly){if(!JMP.fly){car.x=nx;car.y=ny;}}else{if(!hitAt(nx,car.y,14))car.x=nx;else blocked=true;if(!hitAt(car.x,ny,14))car.y=ny;else blocked=true;}
    try{if(!JMP.on&&!JMP.fly&&!BRG.on)bumpCheck();}catch(e){}try{if(!BRG.on)jumpTick(dt);}catch(e){}try{brTick(dt);}catch(e){}
    if(map.kind==="world"&&!JMP.on&&!JMP.fly&&!BRG.on)map.ai.forEach(a=>{const ap=aiPos(a);if(Math.hypot(ap.x-car.x,ap.y-car.y)<34){blocked=true;const dx=car.x-ap.x,dy=car.y-ap.y,d=Math.hypot(dx,dy)||1;car.x+=dx/d*4;car.y+=dy/d*4;}});
    if(blocked){if(Math.abs(speed)>70&&hitCool<=0){hits++;pts(-2);hitCool=1.2;bump=.4;tone(150,.2);say("💥 اصطدمتَ! خفّف السرعة وانتبه","You crashed! Slow down and be careful");}speed*=-0.25;}
    /* --- the barrier opens when you stop near it --- */
    if(map.kind==="world"){const gt=map.gate,gd=Math.hypot(car.x-(gt.x+4),car.y-(gt.y+45));
      if(gt.open<1&&gd<95){if(Math.abs(speed)<25){gt.open=Math.min(1,gt.open+dt*1.1);if(gt.open>=1){tone(1400,.08);say("🎫 فُتح الحاجز! تابع","Barrier open — go!");}}}
      else if(gt.open>=1&&gd>220)gt.open=0;}
    crossCheck();adventureTick(dt);if(phase!=="drive")return;
    /* --- moving between floors / leaving the car park --- */
    if(map.kind==="deck"&&map.ramp&&map.ramp.street&&inR(car,map.ramp)&&car.x>map.ramp.x+map.ramp.w*.82){const B2=map.base;loadWorld();const L2=B2.lot,bx=B2.bld.x+B2.bld.w/2,by=B2.bld.y+B2.bld.h/2,lx=L2.x+L2.w/2,ly=L2.y+L2.h/2;car={x:lx,y:ly,h:Math.atan2(-(bx-lx),(by-ly))};speed=0;parked=false;tone(600,.08);}
    else if(map.kind==="deck"&&map.ramp&&inR(car,map.ramp)&&car.x>map.ramp.x+map.ramp.w*.82){
      if(dir==="out"){if(deckF===1){loadWorld("out");speed=0;if(FREE&&!pickAsked){pickAsked=true;setTimeout(openPick,600);}say("🚧 هذا حاجز الموقف — قف قليلاً ليُفتح","The car-park barrier — stop so it opens",3500);}else loadDeck(deckF-1,"ramp");}
      else loadDeck(deckF+1,"ramp");}
    if(dir==="in"&&map.kind==="world"&&car.x<140&&inR(car,map.tunnel)){if(pending().length){car.x=200;speed=0;say(`✋ أوّلاً: ${pending()[0].k==="fuel"?"⛽ عبّئ البنزين":"🍚 خذ طلبك من مطعم كبسة الخير"} — اتبع السهم`,"First finish your stop — follow the arrow",3500);}else loadDeck(1,"drive");}
    if(FREE){try{txDirs();dlCheck();emCheck(dt);rcTick(dt);busTick(dt);washTick();techTick(dt);signTick();wtTick(dt);chTick(dt);prTick(dt);adTick(dt);grTick(dt);trTick(dt);thTick(dt);tnTick(dt);wfTick(dt);}catch(e){}
      }
    if(FREE){if(TX.on&&!TX.pass&&!TX.inCar&&map.kind==="world"&&!TX.wait){TX.wait=1;setTimeout(()=>{TX.wait=0;if(!TX.pass&&!TX.inCar)txSpawn();},3600);}txCheck();}
    /* 🏜️ the desert: say hello once, and a star for reaching the camp */
    if(map.kind==="world"&&map.desert){const D=map.desert;if(outTown(car.x,car.y,20)&&!deserted){deserted=true;try{window.__gameEv&&window.__gameEv("desert");}catch(_){}tone(700,.1);tone(900,.12,.12);say("🏜️ أنت في الصحراء! انتبه للكثبان والجِمال 🐪","You're in the desert — watch out for dunes and camels!",4500);speakAr("أنت في الصحراء");}
      if(!campSaid&&inR(car,D.camp)){campSaid=true;try{window.__gameEv&&window.__gameEv("camp");}catch(_){}stars+=2;tone(900,.1);tone(1200,.12,.12);say("⛺ وصلتَ إلى مخيّم الصحراء! ⭐⭐","You reached the desert camp!",4000);speakAr("وصلت إلى مخيم الصحراء");if(goal==="desert")goal=null;}}
    /* --- parking: in the right place, stopped, and the gear on P --- */
    huntCheck();if(phase!=="drive")return;
    if(FREE&&map.kind==="world"&&!parked&&map.villas&&distW>150&&!TX.inCar&&!(DL.on&&(DL.stage==="go"||DL.stage==="ask"))){const mh=window.__house||null,hunt=!mh;
      const vv=map.villas.find(v=>(inR(car,v.lot,45)||inR(car,v.plot,8))&&(v.id===mh||(hunt&&v.forSale)));
      if(vv&&gear==="P"&&Math.abs(speed)<4){parked=true;stars++;tone(900,.1);tone(1200,.12,.12);tone(1500,.14,.26);speakAr(vv.id===mh?"وصلت إلى بيتك":"هذا بيتك الجديد! مبروك");donePlace="villa:"+vv.id;window.__fromB=0;setTimeout(finish,1300);}}
    if(FREE&&map.kind==="world"&&!parked&&distW>250&&!TX.inCar&&!TX.drop&&!(DL.on&&(DL.stage==="go"||DL.stage==="ask"))&&!DL.drop){const pl=map.places.find(p=>inR(car,p.lot))||(inR(car,map.lot)?{k:"work",e:map.dest.e,ar:"العمل"}:null);
      if(pl&&(pl.k==="metro"||pl.k==="airport")){loadBase(pl);return;}   /* stop this frame here: the map is now the basement (no tunnel) */
      else if(pl&&gear==="P"){parked=true;stars++;tone(900,.1);tone(1200,.12,.12);say(`🅿️ ركنتَ في موقف ${pl.ar}! هيّا ندخل ${pl.e}`,`Parked at the ${pl.k} — let's go in!`,3000);donePlace=pl.k;setTimeout(finish,1500);}
      if(car.x>300)leftCP=true;
      if(leftCP&&!window.__house&&car.x<140&&inR(car,map.tunnel)){parked=true;donePlace="home";say("🏠 رجعتَ إلى موقف العمارة!","Back at the building",2500);setTimeout(finish,1200);}}
    if(FREE&&map.kind==="deck"&&map.base&&!parked&&map.target&&inR(car,map.target)&&gear==="P"){parked=true;stars++;tone(900,.1);tone(1200,.12,.12);speed=0;
      say(`🅿️ ركنتَ في القبو! انزل من السيّارة وامشِ إلى المصعد 🛗 (على اليسار)`,`Parked! Get out and walk to the lift (on the left)`,4500);
      map.mine={x:car.x,y:car.y,h:car.h};man={x:car.x,y:car.y-62,h:-Math.PI/2};phase="tolift";}
    const zone=FREE?null:dir==="out"?(map.kind==="world"&&!pending().length?map.lot:null):(map.kind==="deck"&&deckF===PF?map.target:null);
    if(zone&&inR(car,zone)&&!parked){if(gear==="P"){parked=true;stars++;tone(900,.1);tone(1200,.12,.12);
        say(dir==="out"?"🅿️ ركنتَ السيّارة ووضعتَ الناقل على P! 👏":`🅿️ ركنتَ سيّارتك في P${PF} ووضعتَ الناقل على P! 👏`,dir==="out"?"Parked, gear in P!":`Parked on P${PF}, gear in P!`,3000);setTimeout(finish,1500);}}
  }
  /* ---------- other cars (drive on the left, stop at red lights and behind you) ---------- */
  function lanePt(ax,road,d,p){return ax==="h"?{x:p,y:road-d*35}:{x:road+d*35,y:p};}
  function aiPos(a){if(a.arc){const A=a.arc,t=A.t,u=1-t,x=u*u*A.P0.x+2*u*t*A.C.x+t*t*A.P1.x,y=u*u*A.P0.y+2*u*t*A.C.y+t*t*A.P1.y,dx=2*u*(A.C.x-A.P0.x)+2*t*(A.P1.x-A.C.x),dy=2*u*(A.C.y-A.P0.y)+2*t*(A.P1.y-A.C.y);return {x,y,h:Math.atan2(dx,-dy)};}
    const off=a.ax==="h"?-a.d*35:a.d*35;return a.ax==="h"?{x:a.p,y:a.road+off,h:a.d>0?Math.PI/2:-Math.PI/2}:{x:a.road+off,y:a.p,h:a.d>0?Math.PI:0};}
  function aiUpdate(dt){const m=world;m.ai.forEach(a=>{let go=true;
    /* the next crossing ahead: pick where to go early (indicator on!), never into a blocked road, then obey THAT arrow */
    if(!a.arc)RD.forEach(c=>{const stopAt=c-a.d*(RW2+18),dist=(stopAt-a.p)*a.d;if(dist>-RW2&&dist<220){const L=m.lights.find(L=>(a.ax==="h"?L.x===c&&L.y===a.road:L.y===c&&L.x===a.road));if(!L)return;const sg=-a.d;
        if(a.tc!==c){a.tc=c;const opt=["s","r","l"].filter(k=>canGo(L,a.ax,sg,k,1));a.turn=opt.indexOf("s")>=0&&Math.random()<.55?"s":opt[Math.floor(Math.random()*opt.length)]||"s";}
        if(dist>0&&dist<30){const st=a.turn==="l"?leftState(L):sigState(L,a.ax,a.turn==="r"?"r":"s",sg);if(st!=="g"&&!L.fl&&!L.br)go=false;}}});
    if(map===world&&phase==="drive"){const ap=aiPos(a),fx=Math.sin(ap.h),fy=-Math.cos(ap.h),dx=car.x-ap.x,dy=car.y-ap.y,ahead=dx*fx+dy*fy,side=Math.abs(dx*fy-dy*fx);if(ahead>0&&ahead<75&&side<26)go=false;if(EM&&EM.on&&(EM.stage==="go"||EM.stage==="hosp")&&Math.hypot(dx,dy)<210)go=false;}
    if(go){
      if(a.arc){const A=a.arc;A.t+=a.sp*.8*dt/A.len;if(A.t>=1){a.ax=A.a2;a.road=A.c;a.d=A.s2;a.p=A.pex;a.arc=null;a.tc=null;a.turn=null;}}
      else{const old=a.p;a.p+=a.d*a.sp*dt;
        /* turning: from the edge of the crossing, drive a smooth curve onto the other road */
        if(a.tc!=null&&a.turn&&a.turn!=="s"){const pe=a.tc-a.d*RW2;if((old-pe)*(a.p-pe)<=0){const [a2,s2]=exitArm(a.ax,-a.d,a.turn),pex=a.road+s2*RW2,P0=lanePt(a.ax,a.road,a.d,pe),P1=lanePt(a2,a.tc,s2,pex),C=a.ax==="h"?{x:P1.x,y:P0.y}:{x:P0.x,y:P1.y};
          a.arc={P0,C,P1,t:0,len:(Math.hypot(C.x-P0.x,C.y-P0.y)+Math.hypot(P1.x-C.x,P1.y-C.y))*.85,a2,s2,c:a.tc,pex};}}
        else if(a.tc!=null&&(a.p-a.tc)*a.d>RW2){a.tc=null;a.turn=null;}
        if(a.p>WW+60)a.p=-60;if(a.p<-60)a.p=WW+60;}}
    a.stop=!go;a.ind=a.turn==="l"?-1:a.turn==="r"?1:0;});}
  function finish(){if(done)return;cleanup();setTimeout(()=>o.onDone&&o.onDone({stars,hits,reds,noSig,place:donePlace,spoken}),400);}
  const cleanup=()=>{try{setFull(false);}catch(e){}widened.forEach(([pp,a,b])=>{pp.style.maxWidth=a;pp.style.width=b;});widened.length=0;done=true;removeEventListener("keydown",KD);removeEventListener("keyup",KU);};
  /* ---------- drawing ---------- */
  const emo={};const twUrl=e=>{try{const ZWJ=String.fromCharCode(0x200d),VS=String.fromCharCode(0xfe0f);return `https://cdn.jsdelivr.net/gh/jdecked/twemoji@15.1.0/assets/72x72/${twemoji.convert.toCodePoint(e.indexOf(ZWJ)<0?e.split(VS).join(""):e)}.png`;}catch(_){return null;}};
  const img=e=>{if(emo[e]!==undefined)return emo[e];emo[e]=null;const u=twUrl(e);if(u){const im=new Image();im.crossOrigin="anonymous";im.onload=()=>{emo[e]=im;};im.src=u;}return null;};
  let camH=0;
  /* draw something upright on the screen at a world point (labels, emoji) */
  const upright=(x,y,fn)=>{g.save();g.translate(x,y);g.rotate(camH);fn();g.restore();};
  const emoji=(e,x,y,sz)=>upright(x,y,()=>{const im=img(e);if(im)g.drawImage(im,-sz/2,-sz/2,sz,sz);else{g.font=`${sz*.85}px sans-serif`;g.textAlign="center";g.textBaseline="middle";g.fillText(e,0,0);}});
  const label=(t,x,y,sz,col,bg)=>upright(x,y,()=>{g.font=`900 ${sz}px "Noto Sans Arabic",Tahoma,sans-serif`;g.textAlign="center";g.textBaseline="middle";if(bg){const w=g.measureText(t).width+14;g.fillStyle=bg;g.fillRect(-w/2,-sz*.75,w,sz*1.5);}g.fillStyle=col||"#fff";g.fillText(t,0,0);});
  function carShape(x,y,h,col,opts){opts=opts||{};g.save();g.translate(x,y);g.rotate(h);const w=26,l=48;
    g.fillStyle="#0004";g.fillRect(-w/2+2,-l/2+3,w,l);g.fillStyle=col;g.beginPath();g.roundRect?g.roundRect(-w/2,-l/2,w,l,7):g.rect(-w/2,-l/2,w,l);g.fill();
    g.fillStyle="#263238cc";g.fillRect(-w/2+3,-l/2+9,w-6,10);g.fillRect(-w/2+4,l/2-14,w-8,7);
    g.fillStyle="#fff59d";g.fillRect(-w/2+2,-l/2,6,3);g.fillRect(w/2-8,-l/2,6,3);
    g.fillStyle=opts.brake?"#ff1744":"#b71c1c";g.fillRect(-w/2+2,l/2-3,7,3);g.fillRect(w/2-9,l/2-3,7,3);
    if(opts.rev){g.fillStyle="#fff";g.fillRect(-3,l/2-3,6,3);}
    if(opts.ind&&Math.floor(performance.now()/350)%2===0){g.fillStyle="#ffab00";g.shadowColor="#ffab00";g.shadowBlur=10;const sx=opts.ind<0?-w/2-2:w/2-4;g.fillRect(sx,-l/2+1,6,6);g.fillRect(sx,l/2-7,6,6);g.shadowBlur=0;}
    g.restore();}
  function drawDeck(m){g.fillStyle="#616161";g.fillRect(0,0,m.W,m.H);
    g.strokeStyle="#fff";g.lineWidth=3;for(let row=0;row<2;row++)for(let i=0;i<=(row?6:7);i++){const by=row?330:20;g.beginPath();g.moveTo(BAYX(i),by);g.lineTo(BAYX(i),by+90);g.stroke();}(m.bayList||[]).forEach(b=>label(b.apt?(b.mine?"🏠 ":"")+arN(b.apt):"زوّار",b.x+30,b.row?b.y+14:b.y+76,b.apt?20:14,b.mine?"#ffd600":"#fff"));
    g.strokeStyle="#ffd54f";g.setLineDash([24,18]);g.beginPath();g.moveTo(30,220);g.lineTo(630,220);g.stroke();g.setLineDash([]);
    label(`P${m.f}`,380,220,64,"#ffffff33");
    if(m.ramp){const r=m.ramp;g.fillStyle="#9e9e9e";g.fillRect(r.x,r.y,r.w,r.h);g.fillStyle="#ffd54f";for(let k=0;k<r.h;k+=28)g.fillRect(r.x,r.y+k,r.w,12);label(r.txt,r.x+r.w/2,r.y+r.h/2-12,22,"#fff","#1565c0");label(r.en,r.x+r.w/2,r.y+r.h/2+18,13,"#fff","#1565c0");}
    if(m.target){const t=m.target,blink=Math.floor(performance.now()/500)%2;g.fillStyle=blink?"#1e88e5aa":"#42a5f566";g.fillRect(t.x,t.y,t.w,t.h);g.strokeStyle="#fff";g.lineWidth=3;g.strokeRect(t.x,t.y,t.w,t.h);label("🅿️ مكانك",t.x+t.w/2,t.y+t.h/2,15,"#fff","#0d47a1");}
    const lf=m.lift;g.fillStyle="#b0bec5";g.fillRect(lf.x,lf.y,lf.w+6,lf.h);label("🛗",lf.x+24,lf.y+lf.h/2,22,"#000");
    m.solids.forEach(s=>{if(s.k==="wall"){g.fillStyle="#37474f";g.fillRect(s.x,s.y,s.w,s.h);}else if(s.k==="pillar"){g.fillStyle="#bdbdbd";g.fillRect(s.x,s.y,s.w,s.h);g.fillStyle="#ffd54f";g.fillRect(s.x,s.y+s.h-4,s.w,4);}else if(s.k==="car")carShape(s.x+s.w/2,s.y+s.h/2,0,s.col);});
    if(m.mine&&phase!=="drive"){carShape(m.mine.x,m.mine.y,m.mine.h,CARC);label(`⬇ سيّارتك`,m.mine.x,m.mine.y+44,14,"#3e2723","#ffd54f");}}
  /* a real traffic light (Malaysian style): black box, yellow edge, red on top, amber, green at the bottom — always upright on screen */
  function trafficLight(x,y,st){upright(x,y,()=>{const w=20,h=54,bt=-h-14;
    g.fillStyle="#0005";g.beginPath();g.ellipse(0,2,9,4,0,0,7);g.fill();
    g.fillStyle="#455a64";g.fillRect(-2,bt+h,4,14);
    g.fillStyle="#212121";g.beginPath();g.roundRect?g.roundRect(-w/2,bt,w,h,5):g.rect(-w/2,bt,w,h);g.fill();g.strokeStyle="#ffd600";g.lineWidth=2;g.stroke();
    [["r","#ff1744","#4a1010"],["a","#ffab00","#4a3300"],["g","#00e676","#0b3d1f"]].forEach((c,i)=>{const on=st===c[0],cy=bt+9+i*18;
      g.fillStyle=on?c[1]:c[2];if(on){g.shadowColor=c[1];g.shadowBlur=14;}g.beginPath();g.arc(0,cy,6.5,0,7);g.fill();g.shadowBlur=0;
      if(on){g.fillStyle="#ffffff88";g.beginPath();g.arc(-2,cy-2,2,0,7);g.fill();}});});}
  function drawWorld(m){if(m.desert){const me=inCar()?car:man;g.fillStyle="#e9c98b";g.fillRect(me.x-3000,me.y-3000,6000,6000);
      const ci=Math.floor(me.x/DCELL),cj=Math.floor(me.y/DCELL);g.fillStyle="#dcb46f";for(let i=ci-6;i<=ci+6;i++)for(let j=cj-6;j<=cj+6;j++){const d=duneCell(i,j);if(d){g.beginPath();g.ellipse(d.x,d.y,d.rx,d.ry,0,0,7);g.fill();}}}
    g.fillStyle="#7cb342";g.fillRect(-40,-40,m.W+80,m.H+80);
    if(m.desert){const D=m.desert;camels.forEach(c=>emoji("🐪",c.x,c.y,42));(dhubs||[]).forEach(d=>{if(d.st!=="hide")emoji("🦎",d.x,d.y,20);});g.fillStyle="#a1887f";g.fillRect(D.road.x0,D.road.y-45,D.road.x1-D.road.x0,90);RD.forEach(q=>{g.fillRect(-1540,q-RW2,1540,RW2*2);g.fillRect(WW,q-RW2,1540,RW2*2);g.fillRect(q-RW2,-1540,RW2*2,1540);g.fillRect(q-RW2,WW,RW2*2,1540);});g.fillStyle="#d7b479";g.fillRect(D.camp.x,D.camp.y,D.camp.w,D.camp.h);label("🏜️ مخيّم الصحراء",D.camp.x+D.camp.w/2,D.camp.y+D.camp.h/2,18,"#fff","#8d6e63");}
    g.fillStyle="#689f38";for(let x=0;x<m.W;x+=120)for(let y=(x/120)%2*60;y<m.H;y+=120)g.fillRect(x,y,60,60);
    g.fillStyle="#546e7a";RD.forEach(r=>{g.fillRect(0,r-RW2,m.W,RW2*2);g.fillRect(r-RW2,0,RW2*2,m.H);});
    g.strokeStyle="#fff";g.lineWidth=3;g.setLineDash([26,22]);RD.forEach(r=>{g.beginPath();g.moveTo(0,r);g.lineTo(m.W,r);g.stroke();g.beginPath();g.moveTo(r,0);g.lineTo(r,m.H);g.stroke();});g.setLineDash([]);
    m.lights.forEach(L=>{g.fillStyle="#546e7a";g.fillRect(L.x-RW2,L.y-RW2,RW2*2,RW2*2);
      /* only the light for YOUR direction, on your side (Malaysia drives on the left), stop line across your lane only */
      const me=inCar()?car:man,fx=Math.sin(me.h),fy=-Math.cos(me.h),ax=Math.abs(fx)>Math.abs(fy)?"h":"v",s=ax==="h"?(fx>0?-1:1):(fy<0?1:-1),st=lightLamp(L,ax,s);if(!hasHead(L,ax,s))return;
      g.fillStyle="#fff";
      if(ax==="v")g.fillRect(s>0?L.x-RW2:L.x,L.y+s*(RW2+4)-(s<0?6:0),RW2,6);else g.fillRect(L.x+s*(RW2+4)-(s<0?6:0),s<0?L.y-RW2:L.y,6,RW2);
      const px=ax==="v"?L.x+(s>0?-RW2-22:RW2+22):L.x+s*(RW2+22),py=ax==="v"?L.y+s*(RW2+22):L.y+(s<0?-RW2-22:RW2+22);
      trafficLight(px,py,st);});
    (m.signs||[]).forEach(S=>label(S.ar,S.x,S.y,12,S.col,S.bg));
    if(TX.pass&&!TX.inCar){emoji("🙋",TX.pass.x,TX.pass.y,44);label("🚕 تاكسي!",TX.pass.x,TX.pass.y-36,14,"#3e2723","#fdd835");}
    /* destination car park */
    const lt=m.lot;g.fillStyle="#78909c";g.fillRect(lt.x,lt.y,lt.w,lt.h);g.strokeStyle="#fff";g.lineWidth=3;for(let i=0;i<=6;i++){g.beginPath();g.moveTo(lt.x+12+i*64,lt.y+10);g.lineTo(lt.x+12+i*64,lt.y+90);g.stroke();}
    label("🅿️ موقف — اركن هنا وضع الناقل على P",lt.x+lt.w/2,lt.y+lt.h-60,16,"#fff","#0d47a1");
    /* places and their car parks */
    m.places.forEach(p=>{const L=p.lot;g.fillStyle="#78909c";g.fillRect(L.x,L.y,L.w,L.h);g.strokeStyle="#fff";g.lineWidth=3;for(let x=L.x+10;x<L.x+L.w;x+=50){g.beginPath();g.moveTo(x,L.y+6);g.lineTo(x,L.y+L.h*.55);g.stroke();}
      if(p.k==="beach"){g.fillStyle="#fff59d";g.fillRect(p.bld.x,p.bld.y,p.bld.w,p.bld.h);g.fillStyle="#4fc3f7";g.fillRect(p.bld.x,p.bld.y+p.bld.h*.6,p.bld.w,p.bld.h*.4);}
      if(p.k==="park"){g.fillStyle="#9ccc65";g.fillRect(p.bld.x,p.bld.y,p.bld.w,p.bld.h);}
      label(`🅿️ ${p.e} موقف ${p.ar}`,L.x+L.w/2,L.y+L.h-22,15,"#fff",FREE?"#0d47a1":"#455a64cc");});
    /* ⛽ petrol station */
    const F=m.fuel,pulse=.5+.5*Math.sin(performance.now()/250),fp=pending().some(x=>x.k==="fuel");
    
    
    label("⛽ محطة البنزين",F.x+F.w/2+30,F.y+18,17,"#fff","#c62828");if(fp)label("قِف هنا 🎤",F.zone.x+F.zone.w/2,F.zone.y+F.zone.h/2,15,"#3e2723","#ffd600");
    /* 🍔 drive-thru */
    const D=m.food,fd=pending().find(x=>x.k==="food");g.fillStyle="#78909c";g.fillRect(1412,560,96,340);g.fillStyle="#fff";for(let y=575;y<890;y+=40)g.fillRect(1458,y,4,20);
    [[D.order,"🎤 اطلب هنا",fd&&!fd.stage],[D.win,"🪟 النافذة",fd&&fd.stage]].forEach(([z,t,on])=>{g.strokeStyle=on?`rgba(255,214,0,${.5+pulse*.5})`:"#ffd60066";g.lineWidth=4;g.setLineDash([12,8]);g.strokeRect(z.x,z.y,z.w,z.h);g.setLineDash([]);label(t,z.x+z.w/2,z.y+z.h/2,14,"#3e2723",on?"#ffd600":"#ffffffaa");});
    emoji("📋",1395,810,34);
    /* 👮 police check */
    if(police.active&&!police.done){const P2=police,kx=P2.ax==="h"?P2.x:P2.r+P2.d*60,ky=P2.ax==="h"?P2.r-P2.d*60:P2.y,blink=Math.floor(performance.now()/250)%2;
      carShape(kx+(P2.ax==="h"?P2.d*40:0),ky+(P2.ax==="v"?P2.d*40:0),P2.ax==="h"?(P2.d>0?Math.PI/2:-Math.PI/2):(P2.d>0?Math.PI:0),"#eceff1");
      g.fillStyle=blink?"#2962ff":"#ff1744";g.shadowColor=g.fillStyle;g.shadowBlur=16;g.beginPath();g.arc(kx+(P2.ax==="h"?P2.d*40:0),ky+(P2.ax==="v"?P2.d*40:0),7,0,7);g.fill();g.shadowBlur=0;
      emoji("👮",kx-(P2.ax==="h"?P2.d*20:0),ky-(P2.ax==="v"?P2.d*20:0),40);
      for(let k=-1;k<=1;k++){const cx=P2.ax==="h"?P2.x+P2.d*70+k*0:P2.x+k*22,cy=P2.ax==="h"?P2.y+k*22:P2.y+P2.d*70;g.fillStyle="#ff6d00";g.beginPath();g.moveTo(cx,cy-9);g.lineTo(cx-7,cy+7);g.lineTo(cx+7,cy+7);g.fill();}
      g.strokeStyle=`rgba(255,214,0,${.5+pulse*.5})`;g.lineWidth=3;g.beginPath();g.arc(P2.x,P2.y,60,0,7);g.stroke();}
    /* car park building + tunnel + barrier */
    g.fillStyle="#546e7a";g.fillRect(m.tunnel.x,m.tunnel.y,m.tunnel.w,m.tunnel.h);
    const gt=m.gate;g.save();g.translate(gt.x+4,gt.y);g.rotate(-gt.open*1.4);for(let k=0;k<9;k++){g.fillStyle=k%2?"#fff":"#e53935";g.fillRect(-4,k*10,8,10);}g.restore();g.fillStyle="#37474f";g.fillRect(gt.x-2,gt.y-8,12,10);
    (m.villas||[]).forEach(v=>{const P=v.plot;g.fillStyle="#d7ccc8";g.fillRect(P.x,P.y,P.w,P.h);g.fillStyle="#bcaaa4";g.fillRect(v.lot.x,v.lot.y,v.lot.w,v.lot.h);g.fillStyle=v.col;g.fillRect(v.bld.x,v.bld.y,v.bld.w,v.bld.h);g.strokeStyle="#8d6e63";g.lineWidth=2;g.strokeRect(v.bld.x,v.bld.y,v.bld.w,v.bld.h);
      const mine=window.__house===v.id;label(mine?"🏡 بيتي":v.forSale&&!window.__house?"🏡 للبيع":v.ar||"🏠",v.bld.x+v.bld.w/2,v.bld.y+v.bld.h/2,14,"#3e2723",mine?"#ffd54f":v.forSale&&!window.__house?"#a5d6a7":"#ffffffcc");});
    m.solids.forEach(s=>{if(s.k==="fence"||s.k==="villa"){return;}if(s.k==="vwall"){g.fillStyle="#a1887f";g.fillRect(s.x,s.y,s.w,s.h);return;}
      else if(s.k==="dune"){g.fillStyle="#dcb46f";g.beginPath();g.ellipse(s.x+s.w/2,s.y+s.h/2,s.w/2,s.h/2,0,0,7);g.fill();}
      else if(s.k==="camel")emoji("🐪",s.x+14,s.y+10,40);else if(s.k==="tent")emoji("⛺",s.x+s.w/2,s.y+s.h/2,60);else if(s.k==="dpalm")emoji("🌴",s.x+10,s.y+10,44);
      else if(s.k==="barrier"){for(let q=0;q<Math.max(s.w,s.h);q+=14){g.fillStyle=(q/14)%2?"#fff":"#e53935";if(s.w>s.h)g.fillRect(s.x+q,s.y,14,s.h);else g.fillRect(s.x,s.y+q,s.w,14);}label("🚧 طريق مسدود",s.x+s.w/2,s.y+s.h/2,14,"#fff","#c62828");}
      else if(s.k==="cp"){g.fillStyle="#90a4ae";g.fillRect(s.x,s.y,s.w,s.h);g.strokeStyle="#455a64";g.lineWidth=3;g.strokeRect(s.x,s.y,s.w,s.h);}
      else if(s.k==="bld"){g.fillStyle=s.col;g.fillRect(s.x,s.y,s.w,s.h);g.strokeStyle="#0003";g.lineWidth=3;g.strokeRect(s.x,s.y,s.w,s.h);emoji(s.e,s.x+s.w/2,s.y+s.h/2,46);}
      else if(s.k==="dest"){g.fillStyle="#fff3e0";g.fillRect(s.x,s.y,s.w,s.h);g.strokeStyle="#ef6c00";g.lineWidth=5;g.strokeRect(s.x,s.y,s.w,s.h);emoji(m.dest.e,s.x+s.w/2,s.y+s.h/2-10,90);if(m.dest.ar)label(m.dest.ar,s.x+s.w/2,s.y+s.h-30,22,"#bf360c");}
      else if(s.k==="tree")emoji("🌳",s.x+14,s.y+14,38);
      else if(s.k==="plc"){if(!s.low){g.fillStyle=s.col;g.fillRect(s.x,s.y,s.w,s.h);g.strokeStyle="#0004";g.lineWidth=4;g.strokeRect(s.x,s.y,s.w,s.h);}emoji(s.e,s.x+s.w/2,s.y+s.h/2-(s.low?0:12),s.low?50:64);if(!s.low)label(s.ar,s.x+s.w/2,s.y+s.h-26,18,"#263238");}
      else if(s.k==="fshop"){g.fillStyle="#ffebee";g.fillRect(s.x,s.y,s.w,s.h);g.strokeStyle="#c62828";g.lineWidth=3;g.strokeRect(s.x,s.y,s.w,s.h);emoji("🏪",s.x+s.w/2,s.y+s.h/2,30);}
      else if(s.k==="pump"){g.fillStyle="#d32f2f";g.fillRect(s.x,s.y,s.w,s.h);emoji("⛽",s.x+s.w/2,s.y-10,22);}
      else if(s.k==="food"){g.fillStyle="#fff8e1";g.fillRect(s.x,s.y,s.w,s.h);g.strokeStyle="#ff8f00";g.lineWidth=5;g.strokeRect(s.x,s.y,s.w,s.h);emoji("🍚",s.x+s.w/2,s.y+s.h/2-12,70);label("مطعم كبسة الخير",s.x+s.w/2,s.y+s.h-24,18,"#e65100");}
      else if(s.k==="car")carShape(s.x+s.w/2,s.y+s.h/2,0,s.col);});
    label("🅿️ موقف العمارة",m.cp.x+m.cp.w/2,m.cp.y+50,16,"#fff","#1565c0");
    if((dir==="in"||SA||walkOut)&&phase!=="drive"){carShape(m.lotMine.x,m.lotMine.y,m.lotMine.h||0,CARC);label("⬇ سيّارتك",m.lotMine.x,m.lotMine.y+44,14,"#3e2723","#ffd54f");}
    m.ai.forEach(a=>{const p=aiPos(a);carShape(p.x,p.y,p.h,a.col,{brake:a.stop,ind:a.ind});});}
  function target(){if(FREE&&map.kind==="world"&&TH&&TH.on&&TH.hint&&(TH.stage==="go"||TH.stage==="final")){if(TH.stage==="final"&&TH.spot)return {x:TH.spot.x,y:TH.spot.y};const z=TH.steps[TH.i].d.z;return {x:z.x+z.w/2,y:z.y+z.h/2};}if(FREE&&map.kind==="world"&&TR&&TR.on&&TR.stage==="goto")return {x:3050,y:1000};if(FREE&&map.kind==="world"&&GR&&GR.prob&&GR.stage==="broken"&&GR.hint&&map.garage){const z=map.garage.zone;return {x:z.x+z.w/2,y:z.y+z.h/2};}if(FREE&&map.kind==="world"&&PR&&PR.on&&PR.stage==="go"&&PR.hint){const M=prMasjid();if(M&&M.z)return {x:M.z.x+M.z.w/2,y:M.z.y+M.z.h/2};}if(FREE&&map.kind==="world"&&AD&&AD.on&&AD.stage==="go"&&AD.hint&&AD.d&&AD.d.z)return {x:AD.d.z.x+AD.d.z.w/2,y:AD.d.z.y+AD.d.z.h/2};if(FREE&&map.kind==="world"&&CH&&CH.on&&CH.stage==="go"&&CH.lost)return {x:CH.x,y:CH.y};if(FREE&&map.kind==="world"&&WT&&WT.on&&WT.stage==="go"&&WT.hint&&!WT.arr&&WT.dest&&WT.dest.z)return {x:WT.dest.z.x+WT.dest.z.w/2,y:WT.dest.z.y+WT.dest.z.h/2};if(FREE&&map.kind==="world"&&TECH&&TECH.on&&TECH.stage==="go"&&TECH.L&&TECH.hint)return {x:TECH.L.x,y:TECH.L.y};if(FREE&&map.kind==="world"&&RC&&RC.on&&RC.stage==="go"&&RC.fin){return {x:RC.fin.cx,y:RC.fin.cy};}if(FREE&&map.kind==="world"&&BUS&&BUS.on){if(BUS.stage==="school"&&map.school){const z=map.school.lot;return {x:z.x+z.w/2,y:z.y+z.h/2};}if(BUS.stage==="kids"){if(!BUS.hint)return null;const k=BUS.kids.find(k=>!k.in);if(k){const z=k.place.z;return {x:z.x+z.w/2,y:z.y+z.h/2};}}return null;}if(FREE&&EM&&EM.on&&map.kind==="world"&&EM.stage){if(EM.stage==="hosp"&&EM.hosp){const z=EM.hosp.lot;return {x:z.x+z.w/2,y:z.y+z.h/2};}if(EM.stage==="go"&&EM.hint){const z=EM.dest.z;return {x:z.x+z.w/2,y:z.y+z.h/2};}return null;}if(FREE&&map.kind==="world"&&window.__houseHunt&&!window.__house&&map.villas&&!TX.inCar){let b=null,bd=1e9;map.villas.filter(v=>v.forSale).forEach(v=>{const d=Math.hypot(v.lot.x+v.lot.w/2-car.x,v.lot.y+v.lot.h/2-car.y);if(d<bd){bd=d;b=v;}});if(b)return {x:b.lot.x+b.lot.w/2,y:b.lot.y+b.lot.h/2};}
    if(FREE&&DL.on&&map.kind==="world"){if(DL.stage==="pick"){const z=map.food.win;return {x:z.x+z.w/2,y:z.y+z.h/2};}if(DL.stage==="go")return DL.hint?{x:DL.dest.z.x+DL.dest.z.w/2,y:DL.dest.z.y+DL.dest.z.h/2}:null;return null;}if(FREE&&TX.on&&map.kind==="world"){if(TX.pass&&!TX.inCar)return {x:TX.pass.x,y:TX.pass.y};if(TX.inCar)return TX.hint?{x:TX.dest.z.x+TX.dest.z.w/2,y:TX.dest.z.y+TX.dest.z.h/2}:null;}if(FREE&&map.kind==="world"&&!(police.active&&!police.done)&&!pending().length){if(!goal)return null;const d=freeDests().find(x=>x.k===goal);if(!d)return null;if(goal==="home"){if(window.__house&&map.villas){const mv=map.villas.find(v=>v.id===window.__house);if(mv)return {x:mv.lot.x+mv.lot.w/2,y:mv.lot.y+mv.lot.h/2};}return {x:map.tunnel.x+30,y:map.tunnel.y+45};}return {x:d.z.x+d.z.w/2,y:d.z.y+d.z.h/2};}if(map.kind==="world"){if(police.active&&!police.done)return {x:police.x,y:police.y};const p=pending()[0];if(p){const z=p.k==="fuel"?map.fuel.zone:(p.stage?map.food.win:map.food.order);return {x:z.x+z.w/2,y:z.y+z.h/2};}}
    if(map.base&&phase==="tolift"&&map.lift)return {x:map.lift.x+20,y:map.lift.y+30};
    if(map.base&&map.target)return {x:map.target.x+26,y:map.target.y+41};
    if(dir==="out")return map.kind==="deck"?(map.ramp?{x:map.ramp.x+50,y:map.ramp.y+100}:null):{x:map.lot.x+map.lot.w/2,y:map.lot.y+map.lot.h/2};
    return map.kind==="deck"?(map.ramp?{x:map.ramp.x+50,y:map.ramp.y+100}:map.target?{x:map.target.x+26,y:map.target.y+41}:null):{x:map.tunnel.x+30,y:map.tunnel.y+45};}
  function inCar(){return phase==="drive"||phase==="talk"||phase==="hunt"||(phase==="pick"&&pickPrev==="drive");}
  /* ---------- 🔍 homework: the sign hunt — find the signs on the list and read each one aloud ---------- */
  const HUNT=(o.hunt||[]).slice(0,8),huntFound=new Set(o.huntFound||[]),huntEl=el.querySelector("#rdHunt"),huntL=el.querySelector("#rdHuntL");
  function huntZone(k){const w=world||worldMap(o);if(k==="garden")return w.garden;const d=freeDests().find(x=>x.k===k);if(!d)return null;const p=w.places.find(x=>x.k===k);return p?{x:Math.min(p.lot.x,p.bld.x),y:Math.min(p.lot.y,p.bld.y),w:Math.max(p.lot.x+p.lot.w,p.bld.x+p.bld.w)-Math.min(p.lot.x,p.bld.x),h:Math.max(p.lot.y+p.lot.h,p.bld.y+p.bld.h)-Math.min(p.lot.y,p.bld.y)}:d.z;}
  function huntList(){if(!HUNT.length){huntL.hidden=true;return;}huntL.hidden=false;huntL.innerHTML=`🔍 صيد اللوحات ${ARD(huntFound.size)}/${ARD(HUNT.length)}<br>`+HUNT.map(h=>`${huntFound.has(h.k)?"✅":"⬜"} ${h.e||""} ${h.ar}`).join("<br>");}
  function huntCheck(){if(!HUNT.length||phase!=="drive"||map.kind!=="world")return;for(const h of HUNT){if(huntFound.has(h.k))continue;const z=huntZone(h.k);if(!z)continue;const M=75;
      if(car.x>z.x-M&&car.x<z.x+z.w+M&&car.y>z.y-M&&car.y<z.y+z.h+M){openHunt(h);return;}}}
  function openHunt(h){phase="hunt";speed=0;tone(900,.08);tone(1200,.1,.1);let tries=0;
    const draw=(m,cls)=>{huntEl.innerHTML=`<div style="font-size:15px;font-weight:900">🔍 وجدتَ لوحة من قائمتك!</div><div style="font-size:30px;font-weight:900;margin:6px 0;background:#1565c0;color:#fff;border-radius:12px;padding:6px 14px;display:inline-block">${h.e||""} ${h.ar}</div>
      <div style="font-size:14px">🗣️ اقرأ اللوحة بصوت عالٍ<small style="display:block;opacity:.7">Read the sign out loud</small></div>${m?`<div class="${cls||""}" style="margin:6px 0;font-weight:800">${m}</div>`:""}
      <div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin-top:6px"><button data-hu="spk">🔊 اسمع</button><button data-hu="mic" style="background:#e53935;color:#fff">🎤 اقرأها</button>${tries>=1||!SRC?`<button data-hu="ok" style="background:#43a047;color:#fff">✅ قرأتها</button>`:""}</div>`;
      huntEl.querySelectorAll("button").forEach(b=>{b.style.cssText+=";border:0;border-radius:12px;padding:8px 14px;font:inherit;font-weight:900;cursor:pointer";b.onclick=()=>act(b.dataset.hu);});};
    const win=()=>{huntFound.add(h.k);stars++;huntEl.hidden=true;phase="drive";huntList();try{o.onHunt&&o.onHunt(h.k,[...huntFound]);}catch(e){}
      if(huntFound.size>=HUNT.length){tone(800,.1);tone(1000,.1,.12);tone(1300,.15,.24);say("🎉 أحسنت! وجدتَ كلّ اللوحات وقرأتها!","You found and read all the signs!",6000);try{o.onHuntDone&&o.onHuntDone();}catch(e){}}
      else say(`✅ أحسنت! بقي ${ARD(HUNT.length-huntFound.size)} — ابحث عن اللوحات الأخرى`,"Great! Find the other signs",4000);};
    const act=a=>{if(a==="spk"){speakAr(h.ar);return;}if(a==="ok"){win();return;}
      if(a==="mic"){draw("🎙️ أسمعك… اقرأ الآن","");listenAr((alts,err)=>{if(phase!=="hunt")return;tries++;if(err||!alts){draw(err==="nosr"?"اضغط «✅ قرأتها» بعد أن تقرأها بصوت عالٍ":"لم أسمعك جيّداً، حاول مرّة أخرى 🙂","");return;}
        let best=0;alts.forEach(x=>{const r=scoreSay(x,h.ar);if(r.sc>best)best=r.sc;});if(best>=.5){tone(900,.08);tone(1200,.1,.1);draw("🌟 ممتاز! قراءة صحيحة","");setTimeout(win,900);}else draw("قريب! اسمع 🔊 وحاول مرّة أخرى 💪","");});}};
    huntEl.hidden=false;draw("","");setTimeout(()=>speakAr("وجدت لوحة! اقرأها بصوت عال"),200);}
  setTimeout(huntList,50);
  /* 🚶 free drive: get out of the car, walk around and pet the street cats 🐱 */
  let walkOut=false,catList=[],petNear=null,walkZone=null,walkWaitSaid=false;const outEl=el.querySelector("#rdOut"),petEl=el.querySelector("#rdPet"),petted=new Set();
  function getOut(){if(!FREE||map.kind!=="world"||phase!=="drive")return;if(Math.abs(speed)>3){say("✋ أوقف السيّارة أوّلاً","Stop the car first",2000);return;}
    speed=0;gear="P";setGearUI();map.lotMine={x:car.x,y:car.y,h:car.h};walkOut=true;const sx=Math.cos(car.h),sy=Math.sin(car.h);man={x:car.x+sx*34,y:car.y+sy*34,h:car.h};phase="walk";tone(500,.08);tone(300,.1,.1);
    say("🚶 نزلتَ من السيّارة! امشِ (⬆️ ⬅️ ➡️) وابحث عن القطط 🐱 — ارجع إلى سيّارتك لتركبها","You got out — walk around and find the cats!",5000);}
  outEl.onclick=getOut;
  function petCat(){const q=petNear;if(!q)return;try{window.__gameEv&&window.__gameEv("cat");}catch(_){}q.petT=performance.now()+1600;tone(700,.12);tone(950,.15,.15);tone(800,.12,.32);const k=catList.indexOf(q);
    const lines=["مياو! 🐱 القطّة سعيدة","القطّة تحبّك! 💛","مياو مياو! 😺","القطّة ناعمة جدّاً! 🐈"];say(`${lines[Math.floor(Math.random()*lines.length)]}`,"Meow! The cat is happy",2500);
    if(!petted.has(k)){petted.add(k);stars++;}try{speakAr("ما أجمل القطّة!");}catch(e){}}
  petEl.onclick=petCat;
  /* 🚪 on foot you can walk into ANY place in the city */
  const enterEl=el.querySelector("#rdEnter");let placeNear=null;
  function enterPlace(){const pl=placeNear;if(!pl)return;tone(800,.06);tone(1000,.08,.08);say(`🚪 تدخل ${pl.ar} ${pl.e}`,`Going into ${pl.ar}`,1500);donePlace=pl.k;window.__fromB=0;setTimeout(finish,500);}
  enterEl.onclick=enterPlace;
  function outUI(){outEl.hidden=!(FREE&&map.kind==="world"&&phase==="drive"&&Math.abs(speed)<3);
    placeNear=null;if(phase==="walk"&&walkOut&&map.kind==="world"){const M=28;placeNear=map.places.find(pl=>[pl.lot,pl.bld].some(r=>r&&man.x>r.x-M&&man.x<r.x+r.w+M&&man.y>r.y-M&&man.y<r.y+r.h+M))||null;}
    enterEl.hidden=!placeNear;if(placeNear){const t=`🚪 ادخل ${placeNear.ar} ${placeNear.e}<small style="display:block;font-size:11px;opacity:.85">Go in (Enter)</small>`;if(enterEl._t!==t){enterEl._t=t;enterEl.innerHTML=t;}}
    petNear=null;if(phase==="walk"&&walkOut){let best=40;catList.forEach(q=>{const p=q.g.position,d=Math.hypot(p.x-man.x,p.z-man.y);if(d<best){best=d;petNear=q;}});}petEl.hidden=!petNear;}
  function render(){
    const me=inCar()?car:man;camH=me.h;
    if(R3&&R3.ok){try{R3.draw(me);g.clearRect(0,0,W,H);}catch(e){console.warn("3D off",e);R3.ok=false;el.querySelector(".rdw").classList.remove("r3");}}
    if(!(R3&&R3.ok)){
    g.fillStyle=map.kind==="deck"?"#263238":"#7cb342";g.fillRect(0,0,W,H);
    g.save();const sh=bump>0?Math.sin(bump*50)*4:0;g.translate(W/2+sh,H*.66);g.rotate(-me.h);g.translate(-me.x,-me.y);
    if(map.kind==="deck")drawDeck(map);else drawWorld(map);
    if(inCar())carShape(car.x,car.y,car.h,CARC,{brake:keys.b||gear==="P",rev:gear==="R",ind});
    else if(phase!=="lift"){g.fillStyle="#0003";g.beginPath();g.arc(man.x,man.y+3,11,0,7);g.fill();emoji("🧍",man.x,man.y,30);g.save();g.translate(man.x,man.y);g.rotate(man.h);g.fillStyle="#ffd54f";g.beginPath();g.moveTo(0,-22);g.lineTo(-6,-14);g.lineTo(6,-14);g.fill();g.restore();}
    g.restore();}
    /* HUD */
    if(phase==="drive"){g.fillStyle="#000a";g.fillRect(10,H-74,150,62);g.fillStyle="#fff";g.font="900 24px monospace";g.textAlign="left";g.textBaseline="alphabetic";g.fillText(String(kmh()).padStart(2," ")+" km/h",18,H-44);
      g.font="900 18px monospace";["P","R","D"].forEach((c,i)=>{g.fillStyle=gear===c?(c==="P"?"#ff5252":c==="R"?"#ffab40":"#69f0ae"):"#78909c";g.fillText(c,20+i*24,H-20);});g.font="700 13px sans-serif";g.fillStyle="#fff";g.fillText(`⭐${stars} 🎤${spoken}`,92,H-20);
      if(false){g.fillStyle="#000a";g.fillRect(10,10,130,30);g.font="16px sans-serif";g.textAlign="left";g.fillText("⛽",16,31);g.fillStyle="#455a64";g.fillRect(42,18,90,14);g.fillStyle=fuel<.25?"#ff1744":fuel<.5?"#ffab00":"#00e676";g.fillRect(42,18,90*fuel,14);}}
    if(map.kind==="deck"){g.fillStyle="#1565c0";g.fillRect(W-110,H-74,100,62);g.fillStyle="#fff";g.font="900 28px sans-serif";g.textAlign="center";g.fillText(map.base?"B1":`P${map.f}`,W-60,H-38);g.font="700 12px sans-serif";g.fillText("car park floor",W-60,H-20);}
    else{/* mini map */const s=120/WW,mx=W-132,my=H-132;g.fillStyle="#33691ecc";g.fillRect(mx,my,120,120);g.fillStyle="#90a4ae";RD.forEach(r=>{g.fillRect(mx,my+r*s-3,120,6);g.fillRect(mx+r*s-3,my,6,120);});
      g.fillStyle="#42a5f5";g.fillRect(mx+map.cp.x*s,my+map.cp.y*s,map.cp.w*s,map.cp.h*s);g.fillStyle="#ffa726";g.fillRect(mx+map.dest.x*s,my+map.dest.y*s,map.dest.w*s,(map.lot.y+map.lot.h-map.dest.y)*s);
      if(FREE)map.places.forEach(p=>{g.fillStyle="#fff";g.font="10px sans-serif";g.textAlign="center";g.fillText(p.e,mx+(p.lot.x+p.lot.w/2)*s,my+(p.lot.y+p.lot.h/2)*s+4);});pending().forEach(p=>{const z=p.k==="fuel"?map.fuel.zone:(p.stage?map.food.win:map.food.order);g.fillStyle="#ffd600";g.beginPath();g.arc(mx+(z.x+z.w/2)*s,my+(z.y+z.h/2)*s,4,0,7);g.fill();});if(police.active&&!police.done){g.fillStyle="#2962ff";g.beginPath();g.arc(mx+police.x*s,my+police.y*s,4,0,7);g.fill();}
      g.save();g.translate(mx+me.x*s,my+me.y*s);g.rotate(me.h);g.fillStyle="#ff1744";g.beginPath();g.moveTo(0,-7);g.lineTo(-5,5);g.lineTo(5,5);g.fill();g.restore();g.strokeStyle="#fff";g.lineWidth=2;g.strokeRect(mx,my,120,120);}
    const tg=target();if(tg&&phase==="drive"){const a=Math.atan2(tg.x-me.x,-(tg.y-me.y))-me.h,d=Math.hypot(tg.x-me.x,tg.y-me.y);
      g.save();g.translate(W-60,64);g.fillStyle="#000a";g.beginPath();g.arc(0,0,40,0,7);g.fill();g.rotate(a);g.fillStyle="#ffd54f";g.beginPath();g.moveTo(0,-30);g.lineTo(-14,6);g.lineTo(-5,4);g.lineTo(-5,22);g.lineTo(5,22);g.lineTo(5,4);g.lineTo(14,6);g.closePath();g.fill();g.restore();
      g.fillStyle="#fff";g.font="800 13px sans-serif";g.textAlign="center";g.fillText(`${ARD(Math.round(d/10))} م`,W-60,122);}
    const m=performance.now()<msgT?msg:autoMsg();if(msgEl.innerHTML!==m)msgEl.innerHTML=m;msgEl.style.display=m?"block":"none";}
  function autoMsg(){
    if(phase==="lift")return "";
    if(phase==="tolift")return "🛗 امشِ إلى المصعد على اليسار (⬆️ للمشي، ⬅️➡️ للدوران)<small>Walk to the lift on the left</small>";
    if(phase==="walk"){const mc=myCarPos();if(mc&&Math.hypot(man.x-mc.x,man.y-mc.y)<85)return "🚗 وصلتَ إلى سيّارتك! اضغط «اركب السيّارة» أو Enter<small>You reached your car — press Get in / Enter</small>";
      return "🚶 امشِ إلى سيّارتك (⬆️ للمشي، ⬅️➡️ للدوران)<small>Walk to your blue car</small>";}
    if(phase==="board")return "🚗 جلستَ في السيّارة — اتبع الخطوات<small>You're in the car — follow the steps</small>";
    if(map.kind==="world"){/* (no traffic-light hints on approach — the lights themselves are the hint) */
      if(police.active&&!police.done)return "🚨👮 الشرطة! قِف بجانب الشرطي (S) لتتكلّم معه<small>Police! Stop next to the officer to talk</small>";
      const pd=pending()[0];if(pd){const z=pd.k==="fuel"?map.fuel.zone:(pd.stage?map.food.win:map.food.order),near=inR(car,z,90);
        if(pd.k==="fuel")return near?"⛽ قِف داخل المربّع الأصفر بجانب المضخّة<small>Stop inside the yellow box</small>":"⛽ البنزين قليل! قُد إلى محطة البنزين — اتبع السهم الأصفر<small>Low fuel! Drive to the petrol station</small>";
        if(!pd.stage)return near?"🎤 قِف عند لوحة الطلب واطلب أكلك بصوتك<small>Stop at the order board and order with your voice</small>":"😋 أنت جائع! قُد إلى مطعم كبسة الخير 🍚 (درايف ثرو) — اتبع السهم<small>You're hungry! Drive to the Kabsat Al-Khair rice drive-thru</small>";
        return "🪟 قُد إلى النافذة وقِف لتأخذ طلبك<small>Drive to the window and stop</small>";}
      const gt=map.gate;if(gt.open<1&&Math.hypot(car.x-gt.x,car.y-(gt.y+45))<150)return "🚧 الحاجز — قِف قليلاً ليُفتح<small>Barrier — stop so it opens</small>";
      if(FREE){const pl=map.places.find(p=>inR(car,p.lot,30));if(pl)return gear==="P"?"":`🅿️ موقف ${pl.ar} ${pl.e} — قِف داخله وضع الناقل على P لتدخل<small>Stop in the ${pl.k} car park and put it in P to go in</small>`;
        if(goal){const d=freeDests().find(x=>x.k===goal);if(d)return `🧭 إلى ${d.ar} ${d.e} — اتبع السهم الأصفر، ثمّ اركن وضع الناقل على P<small>Follow the yellow arrow to the ${goal}</small>`;}
        return "🚗 قيادة حرّة! اضغط «📍 إلى أين؟» لتختار مكاناً، أو قُد واركن في أيّ موقف<small>Free drive! Tap «Where to?» to choose a place</small>";}
      if(dir==="out"&&inR(car,map.lot,60))return gear==="P"?"":"🅿️ هذا الموقف! قِف داخله وضع الناقل على P<small>Stop inside the car park and put the gear in P</small>";
      if(dir==="out")return `🧭 قُد إلى ${map.dest.e} — اتبع السهم الأصفر. تستطيع القيادة في أيّ مكان!<small>Drive to the ${map.dest.e} — follow the yellow arrow. You can drive anywhere!</small>`;
      return `🧭 ارجع إلى موقف العمارة 🅿️ — اتبع السهم الأصفر<small>Drive back to the building car park — follow the yellow arrow</small>`;}
    if(map.kind==="deck"&&map.base)return map.target&&inR(car,map.target)&&gear!=="P"?"🅿️ أنت في مكانك! ضع الناقل على P<small>You're in the bay — put the gear in P</small>":`⬇️ قبو مواقف ${map.base.ar} — اركن في المكان الأزرق<small>Basement car park — park in the blue bay</small>`;
    if(map.kind==="deck"){if(dir==="in"&&deckF===PF)return map.target&&inR(car,map.target)&&gear!=="P"?"🅿️ أنت في مكانك! ضع الناقل على P<small>You're in your bay — put the gear in P</small>":`🅿️ هذا الطابق ${FLAR[PF]} — اركن في المكان الأزرق<small>Park in the blue bay on P${PF}</small>`;
      if(dir==="in")return `⬆ اصعد إلى الطابق ${FLAR[PF]} (P${PF}) — اتبع السهم<small>Drive up to floor P${PF}</small>`;
      if(gear==="P")return "🅿️ الناقل على P — اختر R لترجع أو D لتسير<small>In Park — choose R to reverse or D to drive</small>";
      return deckF===1?"🚪 قُد إلى المخرج (السهم الأصفر)<small>Drive to the exit</small>":"⬇ قُد إلى المنحدر لتنزل (السهم الأصفر)<small>Drive to the ramp to go down</small>";}
    return "";}
  /* ======================= 🎥 3D view (three.js) — camera behind the car; the 2D game logic is unchanged ======================= */
  let R3=null;
  const THREE_URL="https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
  (window.__rd3=window.__rd3||import(THREE_URL)).then(T=>{if(done)return;try{R3=make3D(T);el.querySelector(".rdw").classList.add("r3");}catch(e){console.warn("3D init failed",e);R3=null;}}).catch(e=>console.warn("three.js not loaded",e));
  function make3D(T){
    const ren=new T.WebGLRenderer({canvas:glc,antialias:true,powerPreference:"high-performance"});ren.setPixelRatio(Math.min(2,window.devicePixelRatio||1));
    const scene=new T.Scene(),cam=new T.PerspectiveCamera(62,W/H,1,5000);
    const hemi=new T.HemisphereLight(0xffffff,0x5d7a3a,1.05);scene.add(hemi);const sun=new T.DirectionalLight(0xffffff,.9);sun.position.set(400,900,300);scene.add(sun);
    const MC={},mat=(c,o)=>{const k=c+JSON.stringify(o||{});return MC[k]||(MC[k]=new T.MeshLambertMaterial(Object.assign({color:c},o||{})));};
    const BOX=new T.BoxGeometry(1,1,1),PLN=new T.PlaneGeometry(1,1);
    const box=(w,h,d,c,x,y,z,par,o)=>{const m=new T.Mesh(BOX,typeof c==="string"||typeof c==="number"?mat(c,o):c);m.scale.set(w,h,d);m.position.set(x,y,z);(par||stat).add(m);return m;};
    const flat=(w,d,c,x,z,y,par,o)=>{const m=new T.Mesh(PLN,c&&c.isMaterial?c:mat(c,o));m.scale.set(w,d,1);m.rotation.x=-Math.PI/2;m.position.set(x,y||.5,z);(par||stat).add(m);return m;};
    const ctex=(w,h,fn)=>{const c=document.createElement("canvas");c.width=w;c.height=h;fn(c.getContext("2d"),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;};
    const TXC={};const label=(text,o)=>{o=o||{};const key=text+JSON.stringify(o);let tex=TXC[key];
      if(!tex){tex=TXC[key]=ctex(512,128,(x,w,h)=>{x.font=`900 ${o.fs||64}px "Noto Sans Arabic",Tahoma,"Segoe UI Emoji",sans-serif`;x.textAlign="center";x.textBaseline="middle";
        if(o.bg){const tw=Math.min(w-8,x.measureText(text).width+40);x.fillStyle=o.bg;x.beginPath();x.roundRect?x.roundRect((w-tw)/2,10,tw,h-20,24):x.rect((w-tw)/2,10,tw,h-20);x.fill();}
        x.fillStyle=o.col||"#fff";x.fillText(text,w/2,h/2+4);});}
      const sp=new T.Sprite(new T.SpriteMaterial({map:tex,transparent:true,depthWrite:false}));const s=o.size||60;sp.scale.set(s*4,s,1);return sp;};
    const emo=(e,size)=>{const key="E"+e;let tex=TXC[key];if(!tex)tex=TXC[key]=ctex(128,128,(x,w,h)=>{x.font='100px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';x.textAlign="center";x.textBaseline="middle";x.fillText(e,w/2,h/2+6);});
      const sp=new T.Sprite(new T.SpriteMaterial({map:tex,transparent:true,depthWrite:false}));sp.scale.set(size,size,1);return sp;};
    /* a little car: body, cabin, windows, lights */
    const glass=mat("#263238"),tyre=mat("#212121"),head=new T.MeshBasicMaterial({color:"#fff59d"});
    /* 🌗 day & night: shared materials that switch on after sunset (lamp pools, headlight beams), and stars */
    const beamTex=ctex(64,128,(x,w,h)=>{const g=x.createLinearGradient(0,h,0,0);g.addColorStop(0,"rgba(255,246,200,.95)");g.addColorStop(1,"rgba(255,246,200,0)");x.fillStyle=g;x.beginPath();x.moveTo(w*.38,h);x.lineTo(w*.62,h);x.lineTo(w,0);x.lineTo(0,0);x.closePath();x.fill();});
    const poolTex=ctex(64,64,(x,w,h)=>{const g=x.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);g.addColorStop(0,"rgba(255,224,130,.9)");g.addColorStop(1,"rgba(255,224,130,0)");x.fillStyle=g;x.fillRect(0,0,w,h);});
    const DN={pool:new T.MeshBasicMaterial({map:poolTex,transparent:true,depthWrite:false,opacity:0}),beam:new T.MeshBasicMaterial({map:beamTex,transparent:true,depthWrite:false,opacity:0}),bulb:null,last:0,hm:-1};
    DN.pool.visible=DN.beam.visible=false;
    {const N=700,P=new Float32Array(N*3);for(let i=0;i<N;i++){const a=Math.random()*Math.PI*2,e=Math.random()*1.3+.12,r=2600;P[i*3]=Math.cos(a)*Math.cos(e)*r;P[i*3+1]=Math.sin(e)*r;P[i*3+2]=Math.sin(a)*Math.cos(e)*r;}
      const gG=new T.BufferGeometry();gG.setAttribute("position",new T.BufferAttribute(P,3));DN.stars=new T.Points(gG,new T.PointsMaterial({color:"#ffffff",size:2.2,sizeAttenuation:false,fog:false,transparent:true,opacity:0}));DN.stars.visible=false;scene.add(DN.stars);}
    const C_DAY=new T.Color("#9ddcff"),C_NIGHT=new T.Color("#0b1433"),C_DUSK=new T.Color("#ff9a5c"),C_TMP=new T.Color(),C_DUST=new T.Color("#c9a26b"),C_RAIN=new T.Color("#5f6f80");
    const sstep=(a,b,v)=>{const t=Math.min(1,Math.max(0,(v-a)/(b-a)));return t*t*(3-2*t);};
    function dayNight(m,me){if(m.kind!=="world"){DN.stars.visible=false;DN.pool.visible=DN.beam.visible=false;hemi.intensity=1.05;sun.intensity=.9;return;}
      const now=performance.now(),dt=DN.last?Math.min(1,(now-DN.last)/1000):0;DN.last=now;window.__gameHour=(gameHour()+dt/30)%24;const hr=window.__gameHour;   /* 1 game hour = 30 seconds */
      const f=sstep(5,7,hr)*(1-sstep(17.5,19.5,hr)),nt=1-f,dusk=Math.max(0,1-Math.abs(hr-6.2)/1.3)+Math.max(0,1-Math.abs(hr-18.4)/1.3);
      DN.nt=nt;C_TMP.copy(C_NIGHT).lerp(C_DAY,f).lerp(C_DUSK,Math.min(.55,dusk*.55));if(scene.background&&scene.background.isColor)scene.background.copy(C_TMP);if(scene.fog)scene.fog.color.copy(C_TMP);if(WX&&WX.amt>.01&&WX.vis!=="sun"){C_TMP.lerp(WX.vis==="rain"?C_RAIN:C_DUST,Math.min(.85,WX.amt*.85));if(scene.background&&scene.background.isColor)scene.background.copy(C_TMP);if(scene.fog){scene.fog.color.copy(C_TMP);scene.fog.near=700-620*WX.amt;scene.fog.far=2300-(WX.vis==="rain"?1500:1900)*WX.amt;}}else if(scene.fog&&scene.fog.near!==700){scene.fog.near=700;scene.fog.far=2300;}
      hemi.intensity=.2+.85*f;sun.intensity=.05+.85*f;sun.color.setRGB(1,1-.25*dusk,1-.45*dusk);const sa=(hr-6)/12*Math.PI;sun.position.set(Math.cos(sa)*900,Math.max(80,Math.sin(sa)*900),300);
      DN.pool.visible=nt>.05;DN.pool.opacity=.55*nt;DN.beam.visible=nt>.1;DN.beam.opacity=.55*nt;if(DN.bulb)DN.bulb.color.set(nt>.35?"#fff59d":"#e0e0e0");head.color.set(nt>.35?"#ffffff":"#fff59d");
      if(WX&&WX.amt>.3){DN.beam.visible=true;DN.beam.opacity=Math.max(DN.beam.opacity,.5*WX.amt);hemi.intensity*=1-.3*WX.amt;sun.intensity*=1-.6*WX.amt;}DN.stars.visible=nt>.3&&!(WX&&WX.amt>.3);DN.stars.material.opacity=Math.min(1,(nt-.3)*2);DN.stars.position.copy(cam.position);
      const hm=Math.floor(hr*60);if(hm!==DN.hm&&clockEl){DN.hm=hm;const H=Math.floor(hr),M=Math.floor((hr-H)*60),h12=((H+11)%12)+1;const ph=dusk>.4?(H<12?["🌅","شروق · Sunrise"]:["🌇","غروب · Sunset"]):f>.5?["☀️","نهار · Day"]:["🌙","ليل · Night"];clockEl.innerHTML=`${wxIcon()}${ph[0]} ${h12}:${String(M).padStart(2,"0")} ${H<12?"ص":"م"}<small style="display:block;font-size:10px;opacity:.7">${ph[1]}</small>`;}}
    /* 🚘 number plate texture (cached): Arabic numbers + letters on top, English below, a blue KSA strip on the right */
    const PTX={};let plSeed=1;
    function plateTex(p){const k=p.n+p.l.join();if(PTX[k])return PTX[k];return PTX[k]=ctex(256,104,(x,w,h)=>{x.fillStyle="#fff";x.fillRect(0,0,w,h);x.strokeStyle="#111";x.lineWidth=6;x.strokeRect(3,3,w-6,h-6);
        x.fillStyle="#1565c0";x.fillRect(w-44,6,38,h-12);x.fillStyle="#fff";x.font="bold 15px sans-serif";x.textAlign="center";x.fillText("KSA",w-25,h-16);x.fillText("🇸🇦",w-25,32);
        x.fillStyle="#111";x.beginPath();x.moveTo(6,h/2);x.lineTo(w-46,h/2);x.lineWidth=2;x.stroke();x.textAlign="center";x.textBaseline="middle";
        x.font='900 36px "Noto Sans Arabic",Tahoma,sans-serif';x.fillText(plateAr(p),(w-46)/2,h*.27);x.font="900 34px Arial,sans-serif";x.fillText(plateEn(p),(w-46)/2,h*.76);});}
    function addPlates(gr,p){gr.userData.plates=[-1,1].map(e=>{const pm=new T.Mesh(PLN,new T.MeshBasicMaterial({map:plateTex(p)}));pm.scale.set(14,5.6,1);pm.position.set(0,6,e*24.45);if(e<0)pm.rotation.y=Math.PI;gr.add(pm);return pm;});}
    function carMesh(col,own,plate){const gr=new T.Group(),c=own?new T.MeshLambertMaterial({color:col}):mat(col);gr.userData.body=c;addPlates(gr,plate||plateOf(plSeed++*7919));
      box(26,10,48,c,0,8,0,gr);box(22,9,24,c,0,17,2,gr);box(22.4,6,.6,glass,0,17,-10.3,gr);box(22.4,6,.6,glass,0,17,14.3,gr);box(.6,6,20,glass,11.2,17,2,gr);box(.6,6,20,glass,-11.2,17,2,gr);
      [[-12,-15],[12,-15],[-12,15],[12,15]].forEach(([x,z])=>{const w=new T.Mesh(new T.CylinderGeometry(5,5,4,14),tyre);w.rotation.z=Math.PI/2;w.position.set(x,5,z);gr.add(w);});
      box(6,3,.6,head,-8,9,-24.2,gr);box(6,3,.6,head,8,9,-24.2,gr);{const bm=new T.Mesh(PLN,DN.beam);bm.scale.set(44,100,1);bm.rotation.x=-Math.PI/2;bm.position.set(0,1.1,-74);gr.add(bm);}
      gr.userData.brake=[box(6,3,.6,new T.MeshBasicMaterial({color:"#7f0000"}),-8,9,24.2,gr),box(6,3,.6,new T.MeshBasicMaterial({color:"#7f0000"}),8,9,24.2,gr)];
      gr.userData.ind=[box(4,4,4,new T.MeshBasicMaterial({color:"#5d4037"}),-13,10,-22,gr),box(4,4,4,new T.MeshBasicMaterial({color:"#5d4037"}),13,10,-22,gr),box(4,4,4,new T.MeshBasicMaterial({color:"#5d4037"}),-13,10,22,gr),box(4,4,4,new T.MeshBasicMaterial({color:"#5d4037"}),13,10,22,gr)];
      return gr;}
    /* ===== 3D extras: 🧽 car wash · 🏫 school · 🌙 Eid lanterns & arches · 🎆 fireworks · 🏁 rival · 🚌 children · 🛠️ your car mods ===== */
    let fw3=[],fwLast=0;
    function extrasBuild(m){fw3=[];if(m.kind!=="world")return;
      if(m.wash){const W=m.wash,B=W.bld,Z=W.zone;flat(Z.w+20,Z.h+10,"#90a4ae",Z.x+Z.w/2,Z.y+Z.h/2,.45);box(B.w+8,5,B.h+8,"#1565c0",B.x+B.w/2,37,B.y+B.h/2);
        const wl=label("🧽 مغسلة السيّارات · 🛠️ تعديل",{bg:"#0277bd",fs:50});wl.position.set(B.x+B.w/2,62,B.y+B.h/2);wl.scale.set(150,30,1);stat.add(wl);
        const zf=flat(Z.w,Z.h,new T.MeshBasicMaterial({color:"#4fc3f7",transparent:true,opacity:.45}),Z.x+Z.w/2,Z.y+Z.h/2,.9);zf.userData.wash=1;fw3.zone=zf;
        [0,1,2].forEach(i=>{const b=emo(["🫧","🧼","🫧"][i],26);b.position.set(B.x+25+i*30,48,B.y+B.h+2);stat.add(b);});}
      if(m.school){const S2=m.school,B=S2.bld,L=S2.lot;flat(L.w+10,L.h+10,"#bcaaa4",L.x+L.w/2,L.y+L.h/2,.45);
        const sl=label("🏫 المدرسة",{bg:"#e65100",fs:58});sl.position.set(B.x+B.w/2,70,B.y+B.h/2);sl.scale.set(110,30,1);stat.add(sl);
        box(2,70,2,"#9e9e9e",B.x+8,35,B.y+B.h+8);const fl=emo("🇸🇦",22);fl.position.set(B.x+20,64,B.y+B.h+8);stat.add(fl);
        [0,1,2,3].forEach(i=>{const w=box(16,10,.6,"#4fc3f7",B.x+22+i*30,30,B.y+B.h+.6);});}
      /* 🏮 lanterns along the streets + 🌙 «عيد مبارك» arches */
      RD.forEach(r=>{for(let a=150;a<WW;a+=300){if(RD.some(c=>Math.abs(a-c)<RW2+40))continue;[[a,r-RW2-10],[r+RW2+10,a]].forEach(([x,z],q)=>{box(2,40,2,"#5d4037",x,20,z);const ln=emo(q?"🏮":"🌙",18);ln.position.set(x,46,z);stat.add(ln);});}});
      [["h",1200,760],["v",1200,760],["h",300,1650],["v",300,1650]].forEach(([ax,r,a])=>{const p1=ax==="h"?[a,r-RW2-4]:[r-RW2-4,a],p2=ax==="h"?[a,r+RW2+4]:[r+RW2+4,a];
        [p1,p2].forEach(([x,z])=>box(5,74,5,"#ffd54f",x,37,z));const mx=(p1[0]+p2[0])/2,mz=(p1[1]+p2[1])/2;box(ax==="h"?5:RW2*2+8,5,ax==="h"?RW2*2+8:5,"#ffd54f",mx,74,mz);
        const al=label("🌙 عيد مبارك · Eid Mubarak ✨",{bg:"#4a148c",fs:54});al.position.set(mx,84,mz);al.scale.set(160,30,1);stat.add(al);
        for(let k=-2;k<=2;k++){const st=emo(["⭐","🌟","✨"][(k+3)%3],14);st.position.set(mx+(ax==="h"?0:k*26),66,mz+(ax==="h"?k*26:0));stat.add(st);}});
      /* 🎆 a small pool of firework bursts */
      for(let k=0;k<7;k++){const N=70,g=new T.BufferGeometry(),pos=new Float32Array(N*3),dirs=new Float32Array(N*3);for(let i=0;i<N;i++){const u=Math.random()*2-1,th=Math.random()*Math.PI*2,s=Math.sqrt(1-u*u);dirs[i*3]=s*Math.cos(th);dirs[i*3+1]=u;dirs[i*3+2]=s*Math.sin(th);}
        g.setAttribute("position",new T.BufferAttribute(pos,3));const pm=new T.Points(g,new T.PointsMaterial({color:"#ffffff",size:3.2,sizeAttenuation:false,transparent:true,opacity:0,depthWrite:false,fog:false}));pm.visible=false;pm.frustumCulled=false;pm.userData={dirs,age:9,life:2.2,cx:0,cy:0,cz:0,sp:90};dyn.add(pm);fw3.push(pm);}}
    function extras3(m,t){const dt=fwLast?Math.min(.1,(t-fwLast)/1000):0;fwLast=t;if(!me3)return;const U=me3.userData;
      /* 🛠️ mods on your own car */
      if(!U.mods){const g=new T.Group();me3.add(g);const rimM=new T.MeshBasicMaterial({color:"#cfd8dc"});const rims=[[-13.2,-15],[13.2,-15],[-13.2,15],[13.2,15]].map(([x,z])=>{const r=new T.Mesh(new T.CylinderGeometry(3,3,.8,12),rimM);r.rotation.z=Math.PI/2;r.position.set(x+(x<0?-.6:.6),5,z);g.add(r);return r;});
        const sp=new T.Group();box(24,1.6,6,"#212121",0,25,21,sp);box(1.6,5,1.6,"#212121",-8,22.5,21,sp);box(1.6,5,1.6,"#212121",8,22.5,21,sp);g.add(sp);
        const ne=new T.Mesh(PLN,new T.MeshBasicMaterial({color:"#2979ff",transparent:true,opacity:.55,depthWrite:false}));ne.scale.set(36,60,1);ne.rotation.x=-Math.PI/2;ne.position.set(0,.7,0);g.add(ne);U.mods={rimM,rims,sp,ne};}
      {const M=U.mods,R={gold:"#ffc107",black:"#212121",silver:"#cfd8dc"};M.rims.forEach(r=>r.visible=!!(MODS&&MODS.rim));if(MODS&&MODS.rim)M.rimM.color.set(R[MODS.rim]||"#cfd8dc");M.sp.visible=!!(MODS&&MODS.sp);
        M.ne.visible=!!(MODS&&MODS.neon)&&m.kind!=="deck";if(M.ne.visible){M.ne.material.color.set(MODS.neon);M.ne.material.opacity=.35+.25*Math.sin(t/300);}}
      /* 🚌 the school-bus look */
      const busOn=!!(BUS&&BUS.on)&&!(EM&&EM.on);const bc=U.body;if(bc){if(busOn){if(bc.__c0==null)bc.__c0=bc.color.getHex();bc.color.set("#fbc02d");}else if(!(EM&&EM.on)&&bc.__c0!=null){bc.color.setHex(bc.__c0);bc.__c0=null;}}
      if(!U.busL){const bl=label("🚌 باص المدرسة",{bg:"#f9a825",col:"#3e2723",fs:54});bl.position.set(0,40,0);bl.scale.set(70,18,1);me3.add(bl);U.busL=bl;}U.busL.visible=busOn;
      /* 🏁 the rival */
      if(!U.rival){const rv=carMesh("#ff6f00",0,plateOf(777));const rl=label("🧡 المنافس",{bg:"#ff6f00",fs:54});rl.position.set(0,40,0);rl.scale.set(60,16,1);rv.add(rl);rv.visible=false;dyn.add(rv);U.rival=rv;}
      {const on=!!(RC&&RC.on&&(RC.stage==="count"||RC.stage==="go"||(DU&&DU.stage==="ready"&&DU.themRdy))&&m.kind==="world");U.rival.visible=on;if(on){U.rival.position.set(RC.rx,0,RC.ry);U.rival.rotation.y=-RC.rh;}}
      /* 💦 water spray + friends' cars in the water fight · 💰 treasure ❌ */
      try{U.wsp=U.wsp||[];const spr=(id,x,y,h,on)=>{let g=U.wsp[id];if(!g){g=new T.Group();for(let i=0;i<7;i++){const s=emo("💦",16+i*2);s.position.set(0,14,-(22+i*24));g.add(s);}dyn.add(g);U.wsp[id]=g;}g.visible=on;if(on){g.position.set(x,0,y);g.rotation.y=-h;g.children.forEach((s,i)=>{s.position.x=Math.sin(performance.now()/90+i)*4;s.position.y=12+Math.sin(performance.now()/120+i*2)*3;});}};
        spr("me",car.x,car.y,car.h,!!(WF&&WF.on&&WF.spray>0&&m.kind==="world"&&inCar()));
        U.wfc=U.wfc||{};const won=!!(WF&&WF.on&&m.kind==="world");Object.keys(WF.oth||{}).forEach(k=>{const q=WF.oth[k];if(!U.wfc[k]){const cm=carMesh("#00bcd4",0,plateOf(800));const l6=label("💦 "+(q.name||k),{bg:"#00acc1",fs:54});l6.position.set(0,40,0);l6.scale.set(60,16,1);cm.add(l6);dyn.add(cm);U.wfc[k]=cm;}
          const v=won&&performance.now()-(q.seen||0)<2500;U.wfc[k].visible=v;if(v){U.wfc[k].position.set(q.x,0,q.y);U.wfc[k].rotation.y=-q.h;}spr("o"+k,q.x,q.y,q.h,v&&!!q.s);});
        if(!U.thX){U.thX=emo("❌",30);dyn.add(U.thX);U.thC=emo("💰",36);dyn.add(U.thC);}const tv=!!(TH&&TH.on&&TH.stage==="final"&&TH.spot&&m.kind==="world");U.thX.visible=tv&&Math.hypot(car.x-TH.spot.x,car.y-TH.spot.y)<600;if(tv)U.thX.position.set(TH.spot.x,6+Math.sin(performance.now()/300)*2,TH.spot.y);
        U.thC.visible=!!(TH&&TH.on&&TH.stage==="done"&&TH.dug);if(U.thC.visible)U.thC.position.set(TH.dug.x,14+Math.sin(performance.now()/200)*4,TH.dug.y);}catch(e){}
      /* 🏎️ the blue car on the race track */
      try{const ton=!!(TR&&TR.on&&(TR.stage==="race"||TR.stage==="count"||TR.stage==="done")&&m.kind==="world");U.trcs=U.trcs||[];
        if(ton)TR.racers.forEach((r,k)=>{if(!U.trcs[k]){const cm=carMesh(r.col,0,plateOf(300+k));const l4=label("🏎️ "+r.name,{bg:r.col,fs:54});l4.position.set(0,40,0);l4.scale.set(60,16,1);cm.add(l4);dyn.add(cm);U.trcs[k]=cm;}});
        U.trcs.forEach((cm,k)=>{const r=TR.racers[k];cm.visible=ton&&!!r;if(ton&&r){cm.position.set(r.x,0,r.y);cm.rotation.y=-r.h;}});
        U.trh=U.trh||{};Object.keys(TR.hum).forEach(k=>{const hh=TR.hum[k];if(!U.trh[k]){const cm=carMesh("#ff6d00",0,plateOf(700));const l5=label("👤 "+(hh.name||k),{bg:"#ff6d00",fs:54});l5.position.set(0,40,0);l5.scale.set(60,16,1);cm.add(l5);dyn.add(cm);U.trh[k]=cm;}});
        Object.keys(U.trh).forEach(k=>{const hh=TR.hum[k],cm=U.trh[k],v=!!(ton&&hh&&performance.now()-(hh.seen||0)<4000);cm.visible=v;if(v){cm.position.set(hh.x,0,hh.y);cm.rotation.y=-hh.h;}});}catch(e){}
      /* 🚓 the red car you are chasing */
      try{const con=!!(CH&&CH.on&&(CH.stage==="go"||CH.stage==="count")&&m.kind==="world");if(con&&!U.chc){U.chc=carMesh("#d50000",0,plateOf(999));const l3=label("🚨 اِلحقها!",{bg:"#d50000",fs:54});l3.position.set(0,40,0);l3.scale.set(60,16,1);U.chc.add(l3);dyn.add(U.chc);}
        if(U.chc){U.chc.visible=con;if(con){U.chc.position.set(CH.x,0,CH.y);U.chc.rotation.y=-CH.h;}}}catch(e){}
      /* 👥 your friend: their car while they drive, the person when they get out */
      try{const won=!!(WT&&WT.on&&WT.stage==="go"&&WT.seen&&performance.now()-WT.seen<4000&&m.kind==="world");
        if(won&&!U.pc){U.pc=carMesh("#5e35b1",0,plateOf(555));const l1=label("👥 "+(WT.otherName||""),{bg:"#5e35b1",fs:54});l1.position.set(0,40,0);l1.scale.set(60,16,1);U.pc.add(l1);dyn.add(U.pc);
          U.pm=typeof personMesh==="function"?personMesh():emo("🧍",30);const l2=label("👥 "+(WT.otherName||""),{bg:"#5e35b1",fs:54});l2.position.set(0,48,0);l2.scale.set(60,16,1);U.pm.add(l2);dyn.add(U.pm);}
        if(U.pc){U.pc.visible=won&&!WT.rw;U.pm.visible=won&&!!WT.rw;if(won){const o3=WT.rw?U.pm:U.pc;o3.position.set(WT.rx,0,WT.ry);o3.rotation.y=-WT.rh;}}}catch(e){}/* 🏁 the finish line (on the road, in front of the place) */if(!U.finG){const g=new T.Group();for(let i=0;i<4;i++)for(let j=0;j<4;j++){const q=flat(RW2/2,RW2/2,(i+j)%2?"#212121":"#fafafa",-RW2+RW2/4+i*RW2/2,-RW2+RW2/4+j*RW2/2,.95,g);}[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>{box(3,60,3,"#fafafa",a*RW2,30,b*RW2,g);const fl=emo("🏁",22);fl.position.set(a*RW2,66,b*RW2);g.add(fl);});const fl2=label("🏁 خطّ النهاية · khatt al-nihaya",{bg:"#6a1b9a",fs:54});fl2.position.set(0,78,0);fl2.scale.set(140,28,1);g.add(fl2);g.visible=false;dyn.add(g);U.finG=g;}{const fon=!!(RC&&RC.on&&RC.fin&&(RC.stage==="count"||RC.stage==="go")&&m.kind==="world");U.finG.visible=fon;if(fon)U.finG.position.set(RC.fin.cx,0,RC.fin.cy);}
      /* 🚌 children waiting at their stops (with their names) */
      if(U.kidsId!==(BUS?BUS.id:0)){(U.kid3||[]).forEach(k=>dyn.remove(k));U.kid3=[];U.kidsId=BUS?BUS.id:0;
        if(BUS&&BUS.kids)BUS.kids.forEach(k=>{const g=new T.Group(),p=personMesh();p.scale.set(.72,.72,.72);g.add(p);const nl=label(`${k.g==="f"?"👧":"👦"} ${k.ar}`,{bg:k.g==="f"?"#ec407a":"#1e88e5",fs:56});nl.position.set(0,46,0);nl.scale.set(56,18,1);g.add(nl);g.userData.k=k;dyn.add(g);U.kid3.push(g);});}
      (U.kid3||[]).forEach((g,i)=>{const k=g.userData.k,z=k.place.z;g.visible=!!(BUS&&BUS.on&&BUS.stage==="kids"&&!k.in&&m.kind==="world");if(g.visible){g.position.set(z.x+z.w/2+(i-1)*10,0,z.y+z.h/2);g.rotation.y=t/900+i;g.children[1].position.y=46+Math.sin(t/220+i)*2;}});
      if(fw3.zone)fw3.zone.material.opacity=.3+.2*Math.sin(t/250);
      /* 🎆 fireworks at night */
      if(m.kind==="world"&&fw3.length){const night=(DN.nt||0)>.55;FW.t-=dt;
        if(night&&FW.t<=0){FW.t=.5+Math.random()*1.1;const f=fw3.find(p=>p.userData.age>=p.userData.life);if(f){const a=Math.random()*Math.PI*2,d=200+Math.random()*450,U2=f.userData;U2.cx=car.x+Math.cos(a)*d;U2.cz=car.y+Math.sin(a)*d;U2.cy=220+Math.random()*170;U2.age=0;U2.sp=70+Math.random()*50;
          f.material.color.setHSL(Math.random(),1,.6);f.visible=true;}}
        fw3.forEach(p=>{const U2=p.userData;if(U2.age>=U2.life){p.visible=false;return;}U2.age+=dt;const a=U2.age,pos=p.geometry.attributes.position.array,D=U2.dirs;
          for(let i=0;i<pos.length;i+=3){pos[i]=U2.cx+D[i]*U2.sp*a;pos[i+1]=U2.cy+D[i+1]*U2.sp*a-18*a*a;pos[i+2]=U2.cz+D[i+2]*U2.sp*a;}p.geometry.attributes.position.needsUpdate=true;p.material.opacity=Math.max(0,1-a/U2.life);});}}
/* 🦎 a 3D dhub (Uromastyx): flat sandy-yellow body, round head, four splayed legs, a thick spiky tail; plus its burrow */
    const dhC=mat("#d4a84f"),dhD=mat("#8d6e3f"),dhY=mat("#e9c46a");
    function dhubMesh(){const gr=new T.Group(),body=new T.Mesh(new T.SphereGeometry(1,14,10),dhY);body.scale.set(4.6,2.4,8);body.position.set(0,3,0);gr.add(body);
      const back=new T.Mesh(new T.SphereGeometry(1,12,8),dhC);back.scale.set(3.6,1.4,6.4);back.position.set(0,4.6,.4);gr.add(back);
      const head=new T.Group();head.position.set(0,4.2,-8.2);gr.add(head);const hd=new T.Mesh(new T.SphereGeometry(1,12,10),dhY);hd.scale.set(2.8,2.2,3.4);head.add(hd);
      [-1.5,1.5].forEach(x=>{const e=new T.Mesh(new T.SphereGeometry(.45,8,6),mat("#212121"));e.position.set(x,.8,-2.2);head.add(e);});
      const tail=new T.Group();tail.position.set(0,3,7);gr.add(tail);for(let i=0;i<5;i++){const s=new T.Mesh(new T.SphereGeometry(1,10,8),i%2?dhC:dhD);const r=2.3-i*.38;s.scale.set(r,r*.8,2.2);s.position.set(0,0,i*3.2);tail.add(s);
        const sp=new T.Mesh(new T.ConeGeometry(.6,1.6,6),dhD);sp.position.set(0,r*.75,i*3.2);tail.add(sp);}
      const legs=[[-4.2,-4.5],[4.2,-4.5],[-4.2,4.5],[4.2,4.5]].map(([x,z])=>{const g=new T.Group();g.position.set(x,2.2,z);box(4,1.6,1.8,dhC,x<0?-1.8:1.8,-.6,0,g);gr.add(g);return g;});
      gr.userData={legs,tail,head};
      const hole=new T.Group();const mound=new T.Mesh(new T.SphereGeometry(1,16,8,0,Math.PI*2,0,Math.PI/2),mat("#d9b26f"));mound.scale.set(14,4,11);hole.add(mound);
      const pit=new T.Mesh(new T.CircleGeometry(4.5,16),new T.MeshBasicMaterial({color:"#3e2723"}));pit.rotation.x=-Math.PI/2;pit.position.set(0,4.1,-2);hole.add(pit);gr.userData.hole=hole;
      gr.scale.set(1.25,1.25,1.25);return gr;}
    /* 🐪 a 3D camel: body, hump, long neck, head, four legs that swing when it walks */
    const DUNE_G=new T.SphereGeometry(1,22,12,0,Math.PI*2,0,Math.PI/2),DUNE_M=mat("#e2bd78");
    const camC=mat("#c69c6d"),camD=mat("#a47b4f");
    function camelMesh(){const gr=new T.Group(),body=new T.Mesh(new T.SphereGeometry(1,16,12),camC);body.scale.set(9,9,19);body.position.set(0,30,0);gr.add(body);
      const hump=new T.Mesh(new T.SphereGeometry(1,14,10),camC);hump.scale.set(7,8,9);hump.position.set(0,39,2);gr.add(hump);
      const neck=new T.Group();neck.position.set(0,32,-15);gr.add(neck);const nk=box(5,22,6,camC,0,10,-3,neck);nk.rotation.x=-.5;
      const head=new T.Group();head.position.set(0,21,-9);neck.add(head);box(6,6,12,camC,0,0,-3,head);box(5,4,4,camD,0,-1,-10,head);
      [-2.2,2.2].forEach(x=>{const e=new T.Mesh(new T.SphereGeometry(.9,8,6),mat("#212121"));e.position.set(x,1.8,-5);head.add(e);box(1.4,3,1.4,camD,x,4,0,head);});
      const legs=[];[[-5,-12],[5,-12],[-5,12],[5,12]].forEach(([x,z])=>{const lg=new T.Group();lg.position.set(x,26,z);box(3.4,26,3.4,camC,0,-13,0,lg);box(4,2.5,5,camD,0,-25.5,-.6,lg);gr.add(lg);legs.push(lg);});
      const tail=box(1.5,9,1.5,camD,0,28,19.5,gr);tail.rotation.x=.4;gr.userData={legs,neck};return gr;}
    function personMesh(){const gr=new T.Group();box(10,16,7,mat("#1e88e5"),0,16,0,gr);const hd=new T.Mesh(new T.SphereGeometry(5.5,14,10),mat("#ffcc80"));hd.position.set(0,29,0);gr.add(hd);
      box(4,12,4,mat("#37474f"),-3,4,0,gr);box(4,12,4,mat("#37474f"),3,4,0,gr);box(3,3,3,mat("#ffd54f"),0,30,-6,gr);return gr;}
    const arrowTex=(()=>{const C={};return k=>C[k]||(C[k]=ctex(64,64,(x,w,h)=>{x.fillStyle="#000";x.beginPath();x.arc(32,32,31,0,7);x.fill();x.fillStyle="#fff";x.strokeStyle="#fff";x.lineWidth=9;x.lineCap="round";
      if(k==="dot"){x.beginPath();x.arc(32,32,24,0,7);x.fill();}
      else if(k==="up"){x.beginPath();x.moveTo(32,52);x.lineTo(32,20);x.stroke();x.beginPath();x.moveTo(16,28);x.lineTo(32,9);x.lineTo(48,28);x.closePath();x.fill();}
      else if(k==="left"){x.beginPath();x.moveTo(52,32);x.lineTo(20,32);x.stroke();x.beginPath();x.moveTo(28,16);x.lineTo(9,32);x.lineTo(28,48);x.closePath();x.fill();}
      else{x.beginPath();x.moveTo(12,32);x.lineTo(44,32);x.stroke();x.beginPath();x.moveTo(36,16);x.lineTo(55,32);x.lineTo(36,48);x.closePath();x.fill();}}));})();
    const pedTex=(()=>{const C={};return k=>C[k]||(C[k]=ctex(64,96,(x,w,h)=>{x.fillStyle="#0a0a0a";x.fillRect(0,0,w,h);const c=k==="g"?"#00ff7f":k==="r"?"#ff2d2d":"#3a3a3a";if(k!=="off"){x.shadowColor=c;x.shadowBlur=14;}x.fillStyle=c;x.strokeStyle=c;x.lineCap="round";x.lineWidth=10;
      x.beginPath();x.arc(32,16,8,0,7);x.fill();if(k==="g"){x.beginPath();x.moveTo(32,28);x.lineTo(30,56);x.moveTo(30,56);x.lineTo(18,82);x.moveTo(30,56);x.lineTo(44,80);x.moveTo(31,36);x.lineTo(16,50);x.moveTo(31,36);x.lineTo(46,48);x.stroke();}
      else{x.beginPath();x.moveTo(32,28);x.lineTo(32,60);x.moveTo(32,60);x.lineTo(26,86);x.moveTo(32,60);x.lineTo(38,86);x.moveTo(32,34);x.lineTo(20,58);x.moveTo(32,34);x.lineTo(44,58);x.stroke();}}));})();
    const roadArrowTex=(()=>{const C={};return k=>C[k]||(C[k]=ctex(64,128,(x,w,h)=>{x.clearRect(0,0,w,h);x.fillStyle="#fafafa";x.strokeStyle="#fafafa";x.lineWidth=10;x.lineCap="butt";
      if(k==="up"){x.beginPath();x.moveTo(32,124);x.lineTo(32,40);x.stroke();x.beginPath();x.moveTo(12,46);x.lineTo(32,8);x.lineTo(52,46);x.closePath();x.fill();}
      else{x.beginPath();x.moveTo(20,124);x.lineTo(20,52);x.quadraticCurveTo(20,36,36,36);x.stroke();x.beginPath();x.moveTo(34,16);x.lineTo(62,36);x.lineTo(34,56);x.closePath();x.fill();}}));})();
    const arrowFlat=k=>{const m=new T.Mesh(new T.PlaneGeometry(18,36),new T.MeshBasicMaterial({map:roadArrowTex(k),transparent:true}));m.rotation.x=-Math.PI/2;return m;};
    function lightMesh(has){has=has||{s:1,r:1,l:1};const gr=new T.Group(),poleM=mat("#3a3f44"),boxM=mat("#2b2f33"),ringM=mat("#111315"),visM=new T.MeshLambertMaterial({color:"#1d2023",side:T.DoubleSide});
      /* like a real signal: a LONG vertical pole, a horizontal arm, and the box sitting on the end of the arm (dark grey, a hood over every lamp) */
      box(4.2,100,4.2,poleM,0,50,0,gr);box(5.5,3,5.5,poleM,0,100.5,0,gr);
      const lamps=new Array(9).fill(null);
      const head=(cols,bx,by,armY,kinds,below)=>{const w=cols*12+4,h=40;
        if(below==="side"){}else if(below){const top=by+h/2;box(3.4,armY-1.6-top,3.4,poleM,bx,(armY-1.6+top)/2,0,gr);}else{box(Math.abs(bx)+2,3.2,3.2,poleM,bx/2,armY,0,gr);box(3.4,by-h/2-armY,3.4,poleM,bx,(armY+by-h/2)/2,0,gr);}
        box(w,h,10,boxM,bx,by,0,gr);box(w+.6,h+.6,.6,mat("#1f2225"),bx,by,-5.2,gr);
        kinds.forEach(([k,base],ci)=>{const xx=bx+(cols===2?(ci?6:-6):0);for(let ri=0;ri<3;ri++){const yy=by+12.5-ri*12.5;
          const rg=new T.Mesh(new T.CircleGeometry(5.3,24),ringM);rg.position.set(xx,yy,5.15);gr.add(rg);
          const m=new T.Mesh(new T.CircleGeometry(4.5,24),new T.MeshBasicMaterial({map:arrowTex(k),color:"#333"}));m.position.set(xx,yy,5.3);gr.add(m);lamps[base+ri]=m;
          const vs=new T.Mesh(new T.CylinderGeometry(5.4,5.4,5,18,1,true,-Math.PI/2,Math.PI),visM);vs.rotation.x=-Math.PI/2;vs.position.set(xx,yy,7.6);gr.add(vs);}});};
      const kinds=[has.s?["up",0]:null,has.r?["right",3]:null].filter(Boolean);
      /* ⬆️➡️ on the long top arm, out over the road */
      const BX=kinds.length===2?40:34;if(kinds.length)head(kinds.length,BX,94,72,kinds);else box(BX+2,3.2,3.2,poleM,BX/2,72,0,gr);
      /* ⬅️ the LEFT signal: its own box on its own (lower, shorter) arm, over the left lane */
      /* ⏱️ the COUNTDOWN display on the arm, between the pole and the signal box */
      if(kinds.length){const cv=document.createElement("canvas");cv.width=cv.height=64;const tx=new T.CanvasTexture(cv);
        box(2.4,6,2.4,poleM,15,75,0,gr);box(18,18,6,boxM,15,87,0,gr);const sc=new T.Mesh(new T.PlaneGeometry(15,15),new T.MeshBasicMaterial({map:tx}));sc.position.set(15,87,3.1);gr.add(sc);
        gr.userData.cd={cv,ctx:cv.getContext("2d"),tx,key:"",kind:has.s?"s":"r"};}
      /* ⬅️ the LEFT signal on its OWN short pole, to the left of the tall pole */
      if(has.l){box(3.4,42,3.4,poleM,-26,21,0,gr);box(6,2,6,poleM,-26,1,0,gr);box(5,2.4,5,poleM,-26,42.5,0,gr);head(1,-26,63,0,[["left",6]],"side");}
      gr.userData.lamps=lamps;return gr;}
    let stat=new T.Group(),dyn=new T.Group();scene.add(stat,dyn);let builtFor=null,mine=null,me3=null,man3=null,aiM=[],lightM=[],pedM=[],stopM=[],zoneM={},police3=null,gateP=null,target3=null,metro3=null,peds=[],taxiM=null,sand3=null,duneM=new Map(),camel3=[],dhub3=[];
    function clear(gr){while(gr.children.length){const c=gr.children.pop();c.traverse&&c.traverse(o=>{if(o.material&&o.material.map&&!Object.values(TXC).includes(o.material.map))o.material.map.dispose();});}}
    function build(m){clear(stat);clear(dyn);peds=[];aiM=[];lightM=[];pedM=[];stopM=[];zoneM={};police3=null;gateP=null;target3=null;metro3=null;taxiM=null;sand3=null;duneM=new Map();camel3=[];dhub3=[];
      me3=carMesh(CARC,1,getPlate());dyn.add(me3);{const bar=new T.Group(),rr=box(9,3.5,5,new T.MeshBasicMaterial({color:"#ff1744"}),-5,23.5,2,bar),bb=box(9,3.5,5,new T.MeshBasicMaterial({color:"#2962ff"}),5,23.5,2,bar);bar.userData={rr,bb};bar.visible=false;me3.add(bar);me3.userData.emBar=bar;const f1=emo("🔥",70),f2=emo("🆘",54);f1.visible=f2.visible=false;dyn.add(f1);dyn.add(f2);me3.userData.emF=[f1,f2];}man3=personMesh();dyn.add(man3);mine=carMesh(CARC,1,getPlate());dyn.add(mine);onPlate=()=>{const t=plateTex(getPlate());[me3,mine].forEach(c=>c&&c.userData.plates.forEach(pm=>pm.material.map=t));};
      if(m.kind==="deck"){scene.background=new T.Color("#263238");scene.fog=new T.Fog("#263238",500,1300);
        {const r=m.ramp;if(r&&r.dy<0){/* floor with a hole where the ramp goes DOWN */flat(r.x,m.H,"#616161",r.x/2,m.H/2,0);flat(m.W-r.x-r.w,m.H,"#616161",(r.x+r.w+m.W)/2,m.H/2,0);flat(r.w,r.y,"#616161",r.x+r.w/2,r.y/2,0);flat(r.w,m.H-r.y-r.h,"#616161",r.x+r.w/2,(r.y+r.h+m.H)/2,0);
          box(r.w,40,4,"#37474f",r.x+r.w/2,-20,r.y);box(r.w,40,4,"#37474f",r.x+r.w/2,-20,r.y+r.h);box(4,40,r.h,"#263238",r.x+r.w,-20,r.y+r.h/2);flat(r.w,r.h,"#212121",r.x+r.w/2,r.y+r.h/2,-40);}
          else flat(m.W,m.H,"#616161",m.W/2,m.H/2,0);}
        for(let row=0;row<2;row++)for(let i=0;i<=(row?6:7);i++)flat(3,90,"#ffffff",BAYX(i),(row?330:20)+45,.6);
        (m.bayList||[]).forEach(b=>{const t=b.apt?(b.mine?"🏠 ":"")+arN(b.apt):"زوّار",tx=label(t,{fs:b.apt?92:64,col:b.mine?"#ffd600":"#ffffff"}).material.map;
          const pm=flat(64,18,new T.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false}),b.x+30,b.row?b.y+12:b.y+80,.66);if(b.row)pm.rotation.z=Math.PI;
          const ws=label(t,{bg:b.mine?"#f9a825":"#1565c0",fs:84});ws.position.set(b.x+30,40,b.row?b.y+86:b.y+4);ws.scale.set(42,14,1);stat.add(ws);});
        for(let x=40;x<620;x+=42)flat(24,3,"#ffd54f",x+12,220,.6);
        const fl=label(`P${m.f}`,{fs:110,col:"#ffffff55"});fl.position.set(380,2,220);fl.scale.set(220,55,1);stat.add(fl);
        if(m.ramp){const r=m.ramp,rt=ctex(128,128,(x,w,h)=>{x.fillStyle="#9e9e9e";x.fillRect(0,0,w,h);x.fillStyle="#ffd54f";for(let k=0;k<h;k+=32)x.fillRect(0,k,w,14);});rt.wrapS=rt.wrapT=T.RepeatWrapping;rt.repeat.set(1,3);
          /* 🛣️ a REAL ramp: a slope you drive up (or down), with yellow-black kerbs and arrows */
          const dy=r.dy||0,L=Math.hypot(r.w,dy),ang=Math.atan2(dy,r.w),slope=new T.Mesh(BOX,new T.MeshLambertMaterial({map:rt}));slope.scale.set(L,1.4,r.h-8);slope.position.set(r.x+r.w/2,dy/2,r.y+r.h/2);slope.rotation.z=ang;stat.add(slope);
          [r.y+5,r.y+r.h-5].forEach(z=>{const kb=new T.Mesh(BOX,mat("#fdd835"));kb.scale.set(L,4,3);kb.position.set(r.x+r.w/2,dy/2+2.6,z);kb.rotation.z=ang;stat.add(kb);});
          const ar2=label(dy<0?"⬇️ ⬇️":"⬆️ ⬆️",{fs:90});const ap=new T.Mesh(PLN,new T.MeshBasicMaterial({map:ar2.material.map,transparent:true,depthWrite:false}));ap.scale.set(60,30,1);ap.rotation.x=-Math.PI/2;ap.rotation.z=Math.PI/2;
          const ag=new T.Group();ag.add(ap);ag.position.set(r.x+r.w/2,dy/2+1.2,r.y+r.h/2);ag.rotation.z=ang;stat.add(ag);
          const lb=label(r.txt,{bg:"#1565c0",fs:54});lb.position.set(r.x+r.w/2,Math.max(36,dy+40),r.y+r.h/2);lb.scale.set(150,38,1);stat.add(lb);}
        if(m.target){zoneM.target=flat(m.target.w,m.target.h,new T.MeshBasicMaterial({color:"#1e88e5",transparent:true,opacity:.5}),m.target.x+m.target.w/2,m.target.y+m.target.h/2,.8);
          const lb=label("🅿️ مكانك",{bg:"#0d47a1",fs:56});lb.position.set(m.target.x+26,30,m.target.y+41);lb.scale.set(120,30,1);stat.add(lb);}
        const wallM=new T.MeshLambertMaterial({color:"#37474f",transparent:true,opacity:.45});
        m.solids.forEach(s=>{if(s.k==="wall")box(s.w,40,s.h,wallM,s.x+s.w/2,20,s.y+s.h/2);else if(s.k==="pillar"){box(s.w,40,s.h,"#bdbdbd",s.x+s.w/2,20,s.y+s.h/2);box(s.w+1,6,s.h+1,"#ffd54f",s.x+s.w/2,3,s.y+s.h/2);}
          else if(s.k==="car"){const c=carMesh(s.col,0,s.plate);c.position.set(s.x+s.w/2,0,s.y+s.h/2);stat.add(c);}});
        box(2,30,44,"#b0bec5",21,15,210);const le=emo("🛗",18);le.position.set(23,36,210);stat.add(le);
        if(m.base){box(3,34,40,"#90a4ae",22,17,210);box(3.4,30,2,"#37474f",22.5,15,210);const ll=label(`🛗 المصعد ← ${m.base.ar}`,{bg:"#2e7d32",fs:54});ll.position.set(40,50,210);ll.scale.set(130,33,1);stat.add(ll);}}
      else{scene.background=new T.Color("#9ddcff");scene.fog=new T.Fog("#9ddcff",700,2300);
        const gt=ctex(256,256,(x,w,h)=>{x.fillStyle="#7cb342";x.fillRect(0,0,w,h);for(let i=0;i<900;i++){x.fillStyle=Math.random()<.5?"#73a83c":"#86bd4c";x.fillRect(Math.random()*w,Math.random()*h,3,3);}});gt.wrapS=gt.wrapT=T.RepeatWrapping;gt.repeat.set(30,30);
        flat(m.desert?m.W+120:m.W+1600,m.desert?m.H+120:m.H+1600,new T.MeshLambertMaterial({map:gt}),m.W/2,m.H/2,-.3);
        if(m.desert){const D=m.desert,st2=ctex(256,256,(x,w,h)=>{x.fillStyle="#e9c98b";x.fillRect(0,0,w,h);for(let i=0;i<900;i++){x.fillStyle=Math.random()<.5?"#e0bb78":"#f2d9a2";x.fillRect(Math.random()*w,Math.random()*h,3,2);}x.strokeStyle="#d9b06a";x.lineWidth=2;for(let y=10;y<h;y+=28){x.beginPath();x.moveTo(0,y);for(let xx=0;xx<=w;xx+=16)x.lineTo(xx,y+Math.sin(xx/20+y)*4);x.stroke();}});
          st2.wrapS=st2.wrapT=T.RepeatWrapping;st2.repeat.set(30,30);sand3=flat(6000,6000,new T.MeshLambertMaterial({map:st2}),WW/2,WW/2,-.36);
          flat(D.road.x1-D.road.x0,90,"#a1887f",(D.road.x0+D.road.x1)/2,D.road.y,.38);RD.forEach(q=>{[[-750,q,1500,RW2*2],[WW+750,q,1500,RW2*2],[q,-750,RW2*2,1500],[q,WW+750,RW2*2,1500]].forEach(([x,z,w,d])=>{flat(w,d,"#a1887f",x,z,.38);});});for(let x=D.road.x0+30;x<D.road.x1;x+=60)flat(26,3,"#efebe9",x,D.road.y,.42);
          flat(D.camp.w,D.camp.h,"#d7b479",D.camp.x+D.camp.w/2,D.camp.y+D.camp.h/2,.36);
          const fire=emo("🔥",40);fire.position.set(D.camp.x+D.camp.w/2,16,D.camp.y+D.camp.h/2);stat.add(fire);
          [[RD[2]+RW2+40,D.road.y-70,"🏜️ إلى الصحراء"],[WW+60,D.road.y-70,"🏜️ أهلاً بك في الصحراء"],[D.camp.x+D.camp.w/2,D.camp.y-20,"⛺ مخيّم الصحراء"]].forEach(([x,z,t])=>{box(3,40,3,"#6d4c41",x,20,z);const lb=label(t,{bg:"#8d6e63",fs:50});lb.position.set(x,52,z);lb.scale.set(150,34,1);stat.add(lb);});}   /* grass BELOW the roads (0 meant .5 = on top of them) */
        const rt=ctex(256,64,(x,w,h)=>{x.fillStyle="#4f5b62";x.fillRect(0,0,w,h);for(let i=0;i<500;i++){x.fillStyle=Math.random()<.5?"#56636a":"#48535a";x.fillRect(Math.random()*w,Math.random()*h,2,2);}
          x.fillStyle="#fafafa";x.fillRect(0,29,w,2.5);x.fillRect(0,33,w,2.5);x.fillStyle="#ffffff";x.fillRect(0,3,w,2);x.fillRect(0,h-5,w,2);});rt.wrapS=T.RepeatWrapping;rt.repeat.set(m.W/240,1);
        const rm=new T.MeshLambertMaterial({map:rt});
        RD.forEach(r=>{flat(m.W,RW2*2,rm,m.W/2,r,.4);const v=flat(m.W,RW2*2,rm,r,m.H/2,.45);v.rotation.z=Math.PI/2;});
        /* 🪧 road signs: a pole, the Arabic sign, and the reading underneath */
        (m.signs||[]).forEach(S=>{const g2=new T.Group();box(2.2,44,2.2,mat("#9e9e9e"),0,22,0,g2);const a=label(S.ar,{bg:S.bg,col:S.col,fs:58,size:15});a.position.set(0,52,0);g2.add(a);
          const b=label(S.tr,{bg:"rgba(255,255,255,.9)",col:"#1565c0",fs:34,size:9});b.position.set(0,40,0);g2.add(b);g2.position.set(S.x,0,S.y);stat.add(g2);});
        /* 🏎️ the race track: asphalt, red/white kerbs, start line, ⚡ nitro pads, a sign */
        if(m.kind==="world"){try{const K=TRK,g4=new T.Group(),W2=K.HW*2,sq=34;flat(K.C2-K.C1+20,W2,"#455a64",(K.C1+K.C2)/2,K.CY+K.R,.45,g4);flat(K.C2-K.C1+20,W2,"#455a64",(K.C1+K.C2)/2,K.CY-K.R,.45,g4);
          [[K.C1,Math.PI/2],[K.C2,-Math.PI/2]].forEach(([cx,a0])=>{for(let a=a0;a<=a0+Math.PI+1e-6;a+=Math.PI/32)for(let rr=K.R-K.HW+sq/2;rr<K.R+K.HW;rr+=sq-4)flat(sq,sq,"#455a64",cx+rr*Math.cos(a),K.CY+rr*Math.sin(a),.45,g4);
            let k=0;for(let a=a0;a<=a0+Math.PI+1e-6;a+=Math.PI/40,k++){[K.R-K.HW+5,K.R+K.HW-5].forEach(rr=>flat(14,14,k%2?"#e53935":"#fafafa",cx+rr*Math.cos(a),K.CY+rr*Math.sin(a),.5,g4));}});
          for(let x=K.C1,k=0;x<=K.C2;x+=20,k++)[K.CY+K.R-K.HW+5,K.CY+K.R+K.HW-5,K.CY-K.R-K.HW+5,K.CY-K.R+K.HW-5].forEach(z=>flat(20,10,k%2?"#e53935":"#fafafa",x,z,.5,g4));
          for(let i=0;i<10;i++)for(let r=0;r<2;r++)flat(15,15,(i+r)%2?"#212121":"#fafafa",3050-7.5+r*15,K.CY+K.R-K.HW+7.5+i*15,.55,g4);
          [{x:2850,y:1000},{x:2950,y:500},{x:3250,y:500}].forEach(p=>{flat(70,110,"#00e5ff",p.x,p.y,.56,g4);const lp=label("⚡ نيترو",{bg:"#00b8d4",fs:50});lp.position.set(p.x,14,p.y);lp.scale.set(60,15,1);g4.add(lp);});
          box(4,60,4,"#37474f",2990,30,1095,g4);box(4,60,4,"#37474f",3110,30,1095,g4);const ls=label("🏎️ حلبة الرياض · halbat al-riyad",{bg:"#0277bd",fs:50});ls.position.set(3050,66,1095);ls.scale.set(170,30,1);g4.add(ls);stat.add(g4);}catch(e){}}
        /* 🕳️ secret tunnel holes (dark, a little hidden) */
        (m.tunnels||[]).forEach(q=>{flat(30,30,"#1b1b1b",q.x,q.y,.62);const s=emo("🕳️",18);s.position.set(q.x,5,q.y);stat.add(s);});
        /* 🌉 the bridge: a deck in short tilted pieces, a rail on each side, pillars, and signs */
        (m.bridges||[]).forEach(B=>{try{brPrep(B);const STEP=20,HW=B.HW||40;for(let s=0;s<B.len;s+=STEP){const sm=Math.min(B.len,s+STEP),mid=(s+sm)/2,p0=(()=>{for(const g of B.segs)if(mid<=g.c+g.L+1e-6)return g;return B.segs[B.segs.length-1];})(),tt=mid-p0.c,x=p0.a.x+p0.ux*tt,z=p0.a.y+p0.uy*tt,h=brH(B,mid),sl=(brH(B,sm)-brH(B,s))/(sm-s),ry=Math.PI/2-p0.hd,rz=Math.atan(sl),Ln=(sm-s)/Math.cos(rz)+1;
            const dk=box(Ln,3,HW*2,"#9e9e9e",x,h+1.5,z);dk.rotation.y=ry;dk.rotation.z=rz;
            [-1,1].forEach(sd=>{const nx=Math.cos(p0.hd)*sd*(HW-2),nz=Math.sin(p0.hd)*sd*(HW-2);const rl=box(Ln,7,3,(Math.floor(s/STEP)%2)?"#e53935":"#fafafa",x+nx,h+6,z+nz);rl.rotation.y=ry;rl.rotation.z=rz;});
            if(h>12&&Math.floor(s/STEP)%5===2)box(10,h,10,"#78909c",x,h/2,z);}
          const a=B.pts[0],e=B.pts[B.pts.length-1];const l1=label("🌉 الجسر إلى «"+B.to+"» · al-jisr ila "+B.tr,{bg:"#1565c0",fs:50});l1.position.set(a.x,48,a.y);l1.scale.set(170,30,1);stat.add(l1);
          const l2=B.two?label("🌉 الجسر إلى «"+B.from+"» · al-jisr ila "+B.ftr,{bg:"#1565c0",fs:50}):label("⛔ ممنوع الدخول · no entry",{bg:"#c62828",fs:50});l2.position.set(e.x,B.two?48:40,e.y);l2.scale.set(B.two?170:120,B.two?30:24,1);stat.add(l2);}catch(er){}});
        /* 🛫 ramps: a tilted plank (wood in the desert, orange 🚀 in town, with where it flies you) */
        (m.ramps||[]).forEach(R=>{const th=R.to?.36:.3,hz=Math.abs(Math.sin(R.h))>.7,lift=R.len/2*Math.sin(th);const rp=box(hz?R.len:R.wid,3,hz?R.wid:R.len,R.to?"#ff6f00":"#8d6e63",R.x,lift,R.y);
          if(hz)rp.rotation.z=Math.sin(R.h)>0?th:-th;else rp.rotation.x=Math.cos(R.h)>0?th:-th;
          if(R.to){const lr=label("🚀 إلى «"+R.to.ar+"»",{bg:"#ff6f00",fs:50});lr.position.set(R.x,40,R.y);lr.scale.set(110,24,1);stat.add(lr);}else{const lr=label("🛫 قفزة!",{bg:"#6d4c41",fs:50});lr.position.set(R.x,34,R.y);lr.scale.set(70,18,1);stat.add(lr);}});
        /* 🚧 speed bumps: a low yellow hump with black stripes */
        (m.bumps||[]).forEach(B=>{const g3=new T.Group(),hz=B.ax==="h",n=6;box(B.w,3,B.h,"#fdd835",B.x+B.w/2,1.5,B.y+B.h/2,g3);for(let i=0;i<n;i+=2){if(hz)box(B.w+.2,3.2,B.h/n,"#212121",B.x+B.w/2,1.6,B.y+B.h/n*(i+.5),g3);else box(B.w/n,3.2,B.h+.2,"#212121",B.x+B.w/n*(i+.5),1.6,B.y+B.h/2,g3);}stat.add(g3);});
        m.lights.forEach(L=>{flat(RW2*2,RW2*2,"#4f5b62",L.x,L.y,.6);
          /* 4 FIXED signal heads, one for each road coming into the crossing, each facing its own drivers (they don't turn with you) */
          const heads=[["h",-1],["h",1],["v",-1],["v",1]].filter(([ax,sg])=>hasHead(L,ax,sg)).map(([ax,sg])=>{const lm=lightMesh({s:canGo(L,ax,sg,"s"),r:canGo(L,ax,sg,"r"),l:canGo(L,ax,sg,"l")});const px=ax==="v"?L.x+(sg>0?-RW2-22:RW2+22):L.x+sg*(RW2+22),py=ax==="v"?L.y+sg*(RW2+22):L.y+(sg<0?-RW2-22:RW2+22);
            lm.position.set(px,0,py);lm.rotation.y=ax==="h"?Math.atan2(sg,0):Math.atan2(0,sg);dyn.add(lm);return {lm,ax,sg};});{const wr=emo("🔧",44);wr.position.set(L.x,125,L.y);wr.visible=false;dyn.add(wr);heads.wr=wr;}lightM.push(heads);
          /* 🚶 pedestrian signals: one at each corner, facing across each zebra crossing */
          const pd=[],E2=RW2+16,Z2=RW2+12,O2=11,spots=[];[-1,1].forEach(sd=>{[-1,1].forEach(en=>{spots.push([L.x+en*E2,L.y+sd*(Z2-O2),en>0?-Math.PI/2:Math.PI/2]);spots.push([L.x+sd*(Z2-O2),L.y+en*E2,en>0?Math.PI:0]);});});
          spots.forEach(([x,y,ry])=>{{const g2=new T.Group();box(2.4,32,2.4,mat("#455a64"),0,16,0,g2);box(14,20,4,mat("#212121"),0,40,0,g2);box(15,21,3.6,mat("#ffd600"),0,40,0,g2);
            [2.15,-2.15].forEach(zz=>{const sc=new T.Mesh(new T.PlaneGeometry(12,18),new T.MeshBasicMaterial({map:pedTex("r"),side:T.DoubleSide}));sc.position.set(0,40,zz);if(zz<0)sc.rotation.y=Math.PI;g2.add(sc);pd.push(sc);});
            const glowB=new T.Mesh(new T.SphereGeometry(1.6,8,6),new T.MeshBasicMaterial({color:"#ff1744"}));glowB.position.set(0,52,0);g2.add(glowB);pd.push(glowB);g2.position.set(x,0,y);g2.rotation.y=ry;dyn.add(g2);}});pedM.push(pd);
          /* ➡️ right-turn lane before each signal: the inner lane of your side, with arrows painted on the road */
          [["h",-1],["h",1],["v",-1],["v",1]].forEach(([ax,sg])=>{if(armBlocked(L,ax,sg))return;const cS=canGo(L,ax,sg,"s"),cR=canGo(L,ax,sg,"r");const st0=RW2+6,len=170;if(cR)for(let k=0;k<len;k+=22){const a=st0+k;if(ax==="h"){flat(12,2.4,"#fafafa",L.x+sg*(a+6),L.y+(sg<0?-RW2/2:RW2/2),.62);}else{flat(2.4,12,"#fafafa",L.x+(sg>0?-RW2/2:RW2/2),L.y+sg*(a+6),.62);}}
            [45,125].forEach(d=>{const a=st0+d;const turn=arrowFlat("turn"),str=arrowFlat("up");const inner=ax==="h"?[L.x+sg*a,L.y+(sg<0?-RW2/4:RW2/4)]:[L.x+(sg>0?-RW2/4:RW2/4),L.y+sg*a],outer=ax==="h"?[L.x+sg*a,L.y+(sg<0?-RW2*3/4:RW2*3/4)]:[L.x+(sg>0?-RW2*3/4:RW2*3/4),L.y+sg*a];
              const heading=ax==="h"?(sg<0?-Math.PI/2:Math.PI/2):(sg>0?0:Math.PI);if(!cS){str.scale.x=-1;str.material.map=roadArrowTex("turn");}const both=cR?[[turn,inner],[str,outer]]:[[cS?str:turn,outer]];if(!cR&&!cS){turn.scale.x=-1;}
              both.forEach(([mm,pp])=>{mm.position.set(pp[0],.66,pp[1]);mm.rotation.z=heading;stat.add(mm);});});});const sl=flat(RW2,6,new T.MeshBasicMaterial({color:"#ffffff"}),L.x,L.y,.8,dyn);stopM.push(sl);});
        /* 🚶 a real street: pavements and kerbs, zebra crossings, street lamps, palm trees and people walking */
        {const SW=16,swM=mat("#d7ccc8"),kbM=mat("#9e9e9e"),zb=mat("#fafafa");
          RD.forEach(r=>[-1,1].forEach(sd=>{const o=r+sd*(RW2+SW/2);flat(m.W,SW,swM,m.W/2,o,.3);flat(SW,m.H,swM,o,m.H/2,.31);
            box(m.W,2.5,2.5,kbM,m.W/2,1.2,r+sd*(RW2+1));box(2.5,2.5,m.H,kbM,r+sd*(RW2+1),1.2,m.H/2);}));
          m.lights.forEach(L=>{for(let k=-RW2+8;k<=RW2-8;k+=13){[-1,1].forEach(sd=>{flat(16,6,zb,L.x+sd*(RW2+12),L.y+k,.65);flat(6,16,zb,L.x+k,L.y+sd*(RW2+12),.65);});}});
          const blocked=(x,z)=>m.solids.some(s=>s.k!=="tree"&&x>s.x-8&&x<s.x+s.w+8&&z>s.y-8&&z<s.y+s.h+8)||m.places.some(p=>[p.lot,p.bld].some(r=>x>r.x-6&&x<r.x+r.w+6&&z>r.y-6&&z<r.y+r.h+6))||[m.lot,m.cp,m.tunnel,m.fuel,m.food].some(r=>x>r.x-6&&x<r.x+r.w+6&&z>r.y-6&&z<r.y+r.h+6)||(m.metro&&Math.abs(z-m.metro.y)<16);
          const lampM=mat("#37474f"),bulb=DN.bulb=DN.bulb||new T.MeshBasicMaterial({color:"#e0e0e0"}),trunkM=mat("#8d6e63"),leafM=mat("#2e7d32");
          const palm=(x,z)=>{const tr=new T.Mesh(new T.CylinderGeometry(1.6,2.6,38,7),trunkM);tr.position.set(x,19,z);stat.add(tr);
            for(let k=0;k<6;k++){const lf=box(22,1.5,5,leafM,x,38,z);lf.rotation.y=k*Math.PI/3;lf.rotation.z=-.35;lf.position.x=x+Math.cos(k*Math.PI/3)*9;lf.position.z=z-Math.sin(k*Math.PI/3)*9;}};
          const lamp=(x,z,ax,sd)=>{box(2,52,2,lampM,x,26,z);const ox=ax==="h"?0:-sd*9,oz=ax==="h"?-sd*9:0;box(ax==="h"?2:18,2,ax==="h"?18:2,lampM,x+ox/2,52,z+oz/2);box(5,3,5,bulb,x+ox,50,z+oz);const pl=new T.Mesh(PLN,DN.pool);pl.scale.set(70,70,1);pl.rotation.x=-Math.PI/2;pl.position.set(x+ox*2.5,.72,z+oz*2.5);stat.add(pl);};
          let n=0;RD.forEach(r=>[-1,1].forEach(sd=>{const o=r+sd*(RW2+SW+5);for(let q=70;q<m.W-40;q+=130){if(RD.some(c=>Math.abs(q-c)<RW2+40))continue;n++;
            if(!blocked(q,o))(n%2?palm(q,o):lamp(q,o,"h",sd));if(!blocked(o,q))(n%2?lamp(o,q,"v",sd):palm(o,q));}}));
          /* the garden */
          const GD=m.garden;if(GD){flat(GD.w,GD.h,"#8bc34a",GD.x+GD.w/2,GD.y+GD.h/2,.55);flat(GD.w-12,20,"#e0c9a6",GD.x+GD.w/2,GD.y+GD.h/2,.6);flat(20,GD.h-12,"#e0c9a6",GD.x+GD.w/2,GD.y+GD.h/2,.61);
            const hd=mat("#33691e");m.solids.filter(s=>s.k==="hedge"&&!s.fount).forEach(s=>box(s.w,10,s.h,hd,s.x+s.w/2,5,s.y+s.h/2));
            const cx=GD.x+GD.w/2,cz=GD.y+GD.h/2,bs=new T.Mesh(new T.CylinderGeometry(24,26,7,24),mat("#bdbdbd"));bs.position.set(cx,3.5,cz);stat.add(bs);
            const wt=new T.Mesh(new T.CylinderGeometry(21,21,1,24),new T.MeshLambertMaterial({color:"#4fc3f7",transparent:true,opacity:.85}));wt.position.set(cx,7,cz);stat.add(wt);
            const cl=new T.Mesh(new T.CylinderGeometry(3,4,16,10),mat("#e0e0e0"));cl.position.set(cx,14,cz);stat.add(cl);const bw=new T.Mesh(new T.CylinderGeometry(9,4,4,14),mat("#e0e0e0"));bw.position.set(cx,23,cz);stat.add(bw);
            const jet=new T.Mesh(new T.ConeGeometry(4,14,10),new T.MeshBasicMaterial({color:"#b3e5fc",transparent:true,opacity:.8}));jet.position.set(cx,32,cz);stat.add(jet);
            [[34,30],[GD.w-34,30],[34,GD.h-30],[GD.w-34,GD.h-30],[90,GD.h-36],[GD.w-90,36]].forEach(([dx,dz])=>{const tr=new T.Mesh(new T.CylinderGeometry(3,4,20,8),mat("#6d4c41"));tr.position.set(GD.x+dx,10,GD.y+dz);stat.add(tr);const fo=new T.Mesh(new T.SphereGeometry(17,12,10),mat(dx<GD.w/2?"#388e3c":"#43a047"));fo.position.set(GD.x+dx,33,GD.y+dz);stat.add(fo);});
            const bench=(x,z,r)=>{const g2=new T.Group();box(26,2,8,"#8d6e63",0,8,0,g2);box(26,8,2,"#8d6e63",0,13,-4,g2);box(2,8,8,"#424242",-11,4,0,g2);box(2,8,8,"#424242",11,4,0,g2);g2.position.set(x,0,z);g2.rotation.y=r;stat.add(g2);};
            bench(cx-70,cz-24,0);bench(cx+70,cz-24,0);bench(cx-70,cz+24,Math.PI);bench(cx+70,cz+24,Math.PI);
            ["🌷","🌼","🌸","🌺","🌻"].forEach((f,i)=>{for(let k=0;k<4;k++){const e=emo(f,13);e.position.set(GD.x+22+((i*53+k*67)%(GD.w-44)),7,GD.y+16+((i*37+k*41)%(GD.h-32)));stat.add(e);}});
            const kd=emo("🛝",30);kd.position.set(GD.x+GD.w-50,16,GD.y+GD.h-60);stat.add(kd);
            const gl=label("🌳 حديقة الحيّ",{bg:"#2e7d32",fs:56});gl.position.set(cx,58,GD.y+4);gl.scale.set(130,33,1);stat.add(gl);}
          /* people: men in thobes, women in abayas, children */
          const skin=["#ffcc80","#d7a574","#a1887f","#ffe0b2"],kidC=["#e53935","#1e88e5","#fdd835","#43a047","#8e24aa","#fb8c00"];
          /* smooth rounded 3D people (capsules + spheres): men in thobes, women in abayas, people in casual clothes, children */
          const walker=i=>{const g2=new T.Group(),ty=i%4,sk=mat(skin[i%4]),K=20;
            const C=(r,len,c,x,y,z,par)=>{const m=new T.Mesh(new T.CapsuleGeometry(r*K,len*K,5,12),typeof c==="string"?mat(c):c);m.position.set(x*K,y*K,z*K);(par||g2).add(m);return m;};
            const Sp=(r,c,x,y,z,sy)=>{const m=new T.Mesh(new T.SphereGeometry(r*K,14,10),typeof c==="string"?mat(c):c);m.position.set(x*K,y*K,z*K);if(sy)m.scale.y=sy;g2.add(m);return m;};
            const Cy=(r1,r2,h,c,y)=>{const m=new T.Mesh(new T.CylinderGeometry(r1*K,r2*K,h*K,16),mat(c));m.position.y=y*K;g2.add(m);return m;};
            const sole=["#ce93d8","#7e57c2","#ef5350","#26a69a"][i%4];let legs=[];
            const shoe=(sx,par)=>{const sh=new T.Mesh(new T.SphereGeometry(.1*K,12,8),mat("#fafafa"));sh.scale.set(1,.62,1.55);sh.position.set(sx*K,.06*K,-.05*K);(par||g2).add(sh);return sh;};
            const top=["#ffffff","#f48fb1","#e53935","#1e88e5","#fdd835","#43a047"][i%6],pants=["#7e57c2","#43a047","#5c6bc0","#1e88e5"][i%4];
            if(ty===0){Cy(.21,.27,1.12,"#fafafa",.64);legs=[shoe(-.1),shoe(.1)];}
            else if(ty===1){Cy(.2,.29,1.15,"#212121",.62);legs=[shoe(-.1),shoe(.1)];}
            else{legs=[-1,1].map(sd=>{const lg=new T.Group();lg.position.set(sd*.1*K,.78*K,0);g2.add(lg);C(.085,.56,pants,0,-.38,0,lg);const sh=shoe(0,lg);sh.position.y=-.72*K;return lg;});}
            C(.2,.32,ty===0?"#fafafa":ty===1?"#212121":top,0,1.08,0).scale.z=.74;
            [-1,1].forEach(sd=>{const a=new T.Group();a.position.set(sd*.27*K,1.3*K,0);a.rotation.z=sd*.12;g2.add(a);C(.065,.4,ty===0?"#fafafa":ty===1?"#212121":top,0,-.25,0,a);const h=new T.Mesh(new T.SphereGeometry(.07*K,10,8),sk);h.position.y=-.52*K;a.add(h);});
            Sp(.2,sk,0,1.63,0,1.07);Sp(.024,"#3e2723",-.07,1.66,-.18,1.3);Sp(.024,"#3e2723",.07,1.66,-.18,1.3);Sp(.03,sk,0,1.6,-.2);
            if(ty===0){const gc=i%2?"#c62828":"#fafafa";Sp(.215,gc,0,1.66,.01,1.02);const fl=new T.Mesh(new T.BoxGeometry(.44*K,.35*K,.3*K),mat(gc));fl.position.set(0,1.45*K,.06*K);g2.add(fl);const ig=new T.Mesh(new T.TorusGeometry(.17*K,.025*K,6,18),mat("#212121"));ig.rotation.x=Math.PI/2;ig.position.y=1.78*K;g2.add(ig);}
            else if(ty===1){Sp(.218,"#212121",0,1.64,.02,1.05);const fl=new T.Mesh(new T.BoxGeometry(.42*K,.3*K,.3*K),mat("#212121"));fl.position.set(0,1.38*K,.02*K);g2.add(fl);const fc=new T.Mesh(new T.CircleGeometry(.15*K,18),sk);fc.position.set(0,1.6*K,-.208*K);fc.rotation.y=Math.PI;g2.add(fc);}
            else{Sp(.218,["#3e2723","#212121","#fbc02d","#5d4037"][i%4],0,1.7,.025,.72);}
            if(ty===3)g2.scale.setScalar(.7);
            g2.userData.legs=legs;return g2;};
          peds=[];for(let i=0;i<34;i++){const r=RD[i%3],ax=i%2?"h":"v",sd=(Math.floor(i/2)%2)?1:-1,g2=walker(i);dyn.add(g2);
            peds.push({g:g2,r,ax,off:r+sd*(RW2+SW/2)+(i%3-1)*3,p0:(i*397)%2300+50,sp:(ty=>ty===2?34:24)(i%3)+(i%5)*2,dir:(i*7)%3?1:-1});}
          /* 🐈 street cats: some stroll on the pavement, some sit and look around */
          const catCols=[["#ff9800","#ffe0b2"],["#9e9e9e","#eeeeee"],["#fafafa","#ffccbc"],["#212121","#424242"],["#8d6e63","#d7ccc8"],["#ffb74d","#fff3e0"]];
          const cat=(i)=>{const g2=new T.Group(),[c1,c2]=catCols[i%6],m1=mat(c1),m2=mat(c2);box(5,4,11,m1,0,4.5,0,g2);box(4,1.5,8,m2,0,2.7,0,g2);
            const hd=box(5,4.5,4.5,m1,0,7.5,-6.5,g2);[-1,1].forEach(sd=>{const e=new T.Mesh(new T.ConeGeometry(1.1,2.2,4),m1);e.position.set(sd*1.5,10.6,-6.5);g2.add(e);});
            box(1,1,.3,"#33691e",-1.2,8,-8.8,g2);box(1,1,.3,"#33691e",1.2,8,-8.8,g2);box(.9,.6,.3,"#f48fb1",0,6.8,-8.8,g2);
            const tl=box(1.2,1.2,8,m1,0,7,8.5,g2);tl.rotation.x=-.7;const legs=[[-1.6,-3.6],[1.6,-3.6],[-1.6,3.6],[1.6,3.6]].map(([x,z])=>box(1.3,3,1.3,m1,x,1.5,z,g2));
            g2.userData.legs=legs;g2.userData.tail=tl;return g2;};
          for(let i=0;i<14;i++){const r=RD[(i+1)%3],ax=i%2?"v":"h",sd=i%4<2?1:-1,g2=cat(i);g2.scale.setScalar(.85);dyn.add(g2);const off=r+sd*(RW2+SW-3);
            if(i%3===0){const p=((i*523)%2200)+100;if(ax==="h")g2.position.set(p,0,off);else g2.position.set(off,0,p);g2.rotation.y=i;peds.push({g:g2,sit:1,ph:i});}
            else peds.push({g:g2,cat:1,r,ax,off,p0:(i*613)%2300+50,sp:14+(i%4)*4,dir:i%5<2?-1:1,span:120+(i%3)*60});}
          setTimeout(()=>{catList=peds.filter(q=>q.cat||q.sit);},0);
          if(GD){[[GD.x+60,GD.y+150],[GD.x+GD.w-70,GD.y+60],[GD.x+GD.w/2+40,GD.y+GD.h/2+30]].forEach(([x,z],k)=>{const g2=cat(k+2);g2.scale.setScalar(.85);g2.position.set(x,0,z);g2.rotation.y=k*2;dyn.add(g2);peds.push({g:g2,sit:1,ph:k*3});});}
          taxiM=walker(4);taxiM.visible=false;{const ts=label("🙋 تاكسي!",{bg:"#f9a825",fs:54});ts.position.set(0,62,0);ts.scale.set(80,22,1);taxiM.add(ts);}dyn.add(taxiM);
          if(GD){for(let i=0;i<5;i++){const g2=walker(i+40);dyn.add(g2);peds.push({g:g2,ring:i,cx:GD.x+GD.w/2,cz:GD.y+GD.h/2,R:40+(i%3)*14,sp:.25+(i%2)*.1});}}}
        const lt=m.lot;flat(lt.w,lt.h,"#78909c",lt.x+lt.w/2,lt.y+lt.h/2,.5);for(let i=0;i<=6;i++)flat(3,80,"#ffffff",lt.x+12+i*64,lt.y+50,.6);
        const ll=label("🅿️ اركن هنا وضع الناقل على P",{bg:"#0d47a1",fs:46});ll.position.set(lt.x+lt.w/2,40,lt.y+lt.h-40);ll.scale.set(150,38,1);stat.add(ll);
        const F=m.fuel;
        flat(96,340,"#78909c",1460,730,.5);
        zoneM.fuel=flat(F.zone.w,F.zone.h,new T.MeshBasicMaterial({color:"#ffd600",transparent:true,opacity:.45}),F.zone.x+F.zone.w/2,F.zone.y+F.zone.h/2,.9);
        zoneM.order=flat(m.food.order.w,m.food.order.h,new T.MeshBasicMaterial({color:"#ffd600",transparent:true,opacity:.45}),m.food.order.x+35,m.food.order.y+40,.9);
        zoneM.win=flat(m.food.win.w,m.food.win.h,new T.MeshBasicMaterial({color:"#ffd600",transparent:true,opacity:.45}),m.food.win.x+35,m.food.win.y+40,.9);
        const ob=label("🎤 اطلب هنا",{bg:"#ffd600",col:"#3e2723",fs:54});ob.position.set(1395,34,810);ob.scale.set(96,24,1);stat.add(ob);const wb=label("🪟 النافذة",{bg:"#ffd600",col:"#3e2723",fs:54});wb.position.set(1505,34,670);wb.scale.set(88,22,1);stat.add(wb);
        {/* 🛣️ the car-park ENTRANCE / EXIT ramp: up from the street into the car park, down when you leave */
          const TN=m.tunnel,x0=135,x1=TN.x+TN.w,rl=x1-x0,L=Math.hypot(rl,24),ang=-Math.atan2(24,rl),cz=TN.y+TN.h/2;
          flat(x0-TN.x,TN.h,"#455a64",(TN.x+x0)/2,cz,24.2);
          const sl=new T.Mesh(BOX,mat("#607d8b"));sl.scale.set(L,1.4,TN.h-6);sl.position.set(x0+rl/2,12,cz);sl.rotation.z=ang;stat.add(sl);
          const und=new T.Mesh(BOX,mat("#37474f"));und.scale.set(rl,24,TN.h-8);und.position.set(x0+rl/2,0,cz);stat.add(und);
          [TN.y+4,TN.y+TN.h-4].forEach(z=>{const kb=new T.Mesh(BOX,mat("#fdd835"));kb.scale.set(L,5,4);kb.position.set(x0+rl/2,15,z);kb.rotation.z=ang;stat.add(kb);
            const wl=new T.Mesh(BOX,mat("#90a4ae"));wl.scale.set(rl,20,3);wl.position.set(x0+rl/2,10,z+(z<cz?-3:3));stat.add(wl);});
          [0,1].forEach(k=>{const lb2=label(k?"⬇️":"⬆️",{fs:90});const ap=new T.Mesh(PLN,new T.MeshBasicMaterial({map:lb2.material.map,transparent:true,depthWrite:false}));ap.scale.set(30,30,1);ap.rotation.x=-Math.PI/2;
            const g2=new T.Group();g2.add(ap);const xx=x0+rl*(k?.72:.38);g2.position.set(xx,24*(x1-xx)/rl+1.6,cz+(k?-22:22));g2.rotation.z=ang;stat.add(g2);});
          box(2,40,TN.h-6,"#1a1a1a",TN.x+1.5,44,cz);
          const sg=label("🅿️ ⬆ مدخل الموقف · ⬇ المخرج",{bg:"#1565c0",fs:54});sg.position.set(x0+20,62,cz);sg.scale.set(150,28,1);stat.add(sg);}
        gateP=new T.Group();gateP.position.set(m.gate.x+4,12+24*Math.max(0,(m.tunnel.x+m.tunnel.w-m.gate.x-4)/(m.tunnel.x+m.tunnel.w-135)),m.gate.y);stat.add(gateP);const arm=new T.Group();gateP.add(arm);
        for(let k=0;k<9;k++)box(6,5,10,k%2?"#ffffff":"#e53935",0,0,5+k*10,arm);box(10,24,10,"#37474f",m.gate.x+4,12,m.gate.y-6);
        const H2={bld:s=>45+((s.x*7+s.y*3)%55),cp:()=>70,dest:()=>85,fshop:()=>32,washb:()=>34,schoolb:()=>46,pump:()=>24,food:()=>48,fence:()=>12};
        (m.villas||[]).forEach(v=>{const P=v.plot,B=v.bld,mine=window.__house===v.id,sale=v.forSale&&!window.__house,wallC=mat("#e6d5b8"),capC=mat("#bcaaa4");
            flat(P.w-6,P.h-6,"#d7ccc8",P.x+P.w/2,P.y+P.h/2,.34);flat(v.lot.w,v.lot.h,"#9e9e9e",v.lot.x+v.lot.w/2,v.lot.y+v.lot.h/2,.38);
            m.solids.filter(q=>q.k==="vwall"&&q.vid===v.id).forEach(q=>{box(q.w,14,q.h,wallC,q.x+q.w/2,7,q.y+q.h/2);box(q.w+1,2,q.h+1,capC,q.x+q.w/2,15,q.y+q.h/2);});
            const hc=mat(v.col);box(B.w,34,B.h,hc,B.x+B.w/2,17,B.y+B.h/2);box(B.w+3,4,B.h+3,mat("#d7ccc8"),B.x+B.w/2,36,B.y+B.h/2);
            const up=v.road==="h"?{x:B.x+B.w*.62,z:B.y+B.h/2+(v.sd>0?B.h*.18:-B.h*.18),w:B.w*.55,d:B.h*.55}:{x:B.x+B.w/2+(v.sd>0?B.w*.18:-B.w*.18),z:B.y+B.h*.62,w:B.w*.55,d:B.h*.55};
            box(up.w,16,up.d,hc,up.x,46,up.z);box(up.w+3,3,up.d+3,mat("#d7ccc8"),up.x,55.5,up.z);
            /* door and windows on the side that faces the road */
            const tr=v.toRoad,fx=v.door.x+tr.x*.8,fz=v.door.y+tr.y*.8,ry=tr.x?(tr.x>0?Math.PI/2:-Math.PI/2):(tr.y>0?0:Math.PI);
            const face=(w,h,col,ox,oy)=>{const pm=new T.Mesh(PLN,new T.MeshBasicMaterial({color:col}));pm.scale.set(w,h,1);pm.position.set(fx+(tr.y?ox:0),oy,fz+(tr.x?ox:0));pm.rotation.y=ry;stat.add(pm);};
            face(12,20,"#6d4c41",0,10);[-36,-20,20,36].forEach(o=>face(10,9,"#4fc3f7",o,18));
            [[8,4],[86,4]].forEach(([u0])=>{});
            const pc=v.road==="h"?{x:P.x+P.w-30,z:v.sd>0?P.y+30:P.y+P.h-30}:{x:v.sd>0?P.x+30:P.x+P.w-30,z:P.y+P.h-30};box(4,46,4,"#8d6e63",pc.x,23,pc.z);const lf=new T.Mesh(new T.ConeGeometry(18,12,7),mat("#43a047"));lf.position.set(pc.x,50,pc.z);stat.add(lf);
            const tx=mine?"🏡 بيتي":sale?"🏡 للبيع — مجاناً":v.ar;if(tx){const lb=label(tx,{bg:mine?"#f9a825":sale?"#2e7d32":"#6d4c41",fs:54});lb.position.set(v.lot.x+v.lot.w/2,34,v.lot.y+v.lot.h/2);lb.scale.set(mine||sale?110:90,26,1);stat.add(lb);}});
          m.solids.forEach(s=>{const cx=s.x+s.w/2,cz=s.y+s.h/2;if(s.k==="villa"||s.k==="vwall")return;
          if(s.k==="dune"){const dn=new T.Mesh(new T.SphereGeometry(1,18,10,0,Math.PI*2,0,Math.PI/2),mat("#e2bd78"));dn.scale.set(s.w/2,s.r*.45,s.h/2);dn.position.set(cx,-.2,cz);stat.add(dn);return;}
          if(s.k==="camel"){const e=emo("🐪",52);e.position.set(cx,24,cz);stat.add(e);return;}
          if(s.k==="tent"){const tn=new T.Mesh(new T.ConeGeometry(Math.max(s.w,s.h)*.62,46,4),mat("#a1887f"));tn.rotation.y=Math.PI/4;tn.position.set(cx,23,cz);stat.add(tn);box(14,20,1,"#4e342e",cx,10,s.y+s.h+2);return;}
          if(s.k==="dpalm"){box(5,60,5,"#8d6e63",cx,30,cz);const lf=new T.Mesh(new T.ConeGeometry(26,16,7),mat("#43a047"));lf.position.set(cx,64,cz);stat.add(lf);return;}
          if(s.k==="barrier"){const long=Math.max(s.w,s.h),n=Math.floor(long/14);for(let q=0;q<n;q++){const col=q%2?"#fafafa":"#e53935",o=-long/2+7+q*14;if(s.w>s.h)box(14,12,4,col,s.x+7+q*14,22,cz);else box(4,12,14,col,cx,22,s.y+7+q*14);}
            [-1,1].forEach(e=>{const lx=s.w>s.h?cx+e*(long/2-4):cx,lz=s.w>s.h?cz:cz+e*(long/2-4);box(4,26,4,"#455a64",lx,13,lz);});
            const sg2=label("🚧 طريق مسدود",{bg:"#c62828",fs:54});sg2.position.set(cx,44,cz);sg2.scale.set(90,24,1);stat.add(sg2);return;}
          if(s.k==="plc"){if(s.low){const e=emo(s.e,60);e.position.set(cx,34,cz);stat.add(e);return;}
            const hp=s.e==="🕌"?60:s.e==="✈️"?55:s.e==="🏨"?170:50;box(s.w,hp,s.h,s.col,cx,hp/2,cz);box(s.w+2,3,s.h+2,"#eceff1",cx,hp+1.5,cz);if(s.e==="🏨"){for(let y=18;y<hp-6;y+=16){box(s.w+1.5,6,s.h+1.5,"#5d7a99",cx,y,cz);}box(60,30,8,"#8d6e63",cx,15,s.y-2);}
            if(s.e==="🕌"){const dm=new T.Mesh(new T.SphereGeometry(40,20,14,0,Math.PI*2,0,Math.PI/2),mat("#43a047"));dm.position.set(cx,hp,cz);stat.add(dm);box(14,110,14,"#e8f5e9",s.x+18,55,s.y+18);const tp=new T.Mesh(new T.ConeGeometry(10,24,10),mat("#43a047"));tp.position.set(s.x+18,122,s.y+18);stat.add(tp);}
            const e=emo(s.e,70);e.position.set(cx,hp+(s.e==="🕌"?75:40),cz);stat.add(e);const l=label(s.ar,{bg:"#263238",fs:58});l.position.set(cx,hp+14,cz);l.scale.set(140,35,1);stat.add(l);return;}
          if(s.lm==="kingdom"){const gl="#78909c",H=300;box(s.w,H*.72,s.h,gl,cx,H*.36,cz);
            for(let y=20;y<H*.72;y+=24)box(s.w+1,2,s.h+1,"#cfd8dc",cx,y,cz);
            [-1,1].forEach(sd=>{const pr=box(s.w*.32,H*.32,s.h*.8,gl,cx+sd*s.w*.34,H*.72+H*.16,cz);pr.rotation.z=-sd*.12;});
            box(s.w*.5,6,s.h*.5,"#eceff1",cx,H*.94,cz);const l=label("برج المملكة 🏙️",{bg:"#37474f",fs:56});l.position.set(cx,H*1.08,cz);l.scale.set(150,38,1);stat.add(l);return;}
          if(s.lm==="faisal"){const tw=new T.Mesh(new T.ConeGeometry(s.w*.62,270,4),mat("#90a4ae"));tw.rotation.y=Math.PI/4;tw.position.set(cx,135,cz);stat.add(tw);
            const gb=new T.Mesh(new T.SphereGeometry(16,20,14),new T.MeshStandardMaterial({color:"#ffd54f",metalness:.6,roughness:.25,emissive:"#5d4000"}));gb.position.set(cx,195,cz);stat.add(gb);
            const sp=new T.Mesh(new T.CylinderGeometry(1,2,50,6),mat("#eceff1"));sp.position.set(cx,295,cz);stat.add(sp);const l=label("برج الفيصليّة 🌐",{bg:"#37474f",fs:56});l.position.set(cx,330,cz);l.scale.set(150,38,1);stat.add(l);return;}
          if(s.k==="tree"){const tr=new T.Mesh(new T.CylinderGeometry(3,4,18,8),mat("#6d4c41"));tr.position.set(cx,9,cz);stat.add(tr);const fo=new T.Mesh(new T.SphereGeometry(16,12,10),mat("#2e7d32"));fo.position.set(cx,30,cz);stat.add(fo);return;}
          if(s.k==="car"){const c=carMesh(s.col,0,s.plate||plateOf(Math.round(s.x*7+s.y*13)));c.position.set(cx,0,cz);stat.add(c);return;}
          if(s.k==="hedge"||s.k==="fence")return;
          const hgt=(H2[s.k]||(()=>30))(s),col=s.k==="bld"?s.col:s.k==="cp"?"#90a4ae":s.k==="dest"?"#fff3e0":s.k==="fshop"?"#ffebee":s.k==="pump"?"#d32f2f":s.k==="food"?"#fff8e1":s.k==="fence"?"#5d4037":s.k==="washb"?"#81d4fa":s.k==="schoolb"?"#ffcc80":"#9e9e9e";
          box(s.w,hgt,s.h,col,cx,hgt/2,cz);if(s.k!=="fence"&&s.k!=="pump")box(s.w+2,3,s.h+2,"#00000033"===col?"#455a64":"#cfd8dc",cx,hgt+1.5,cz);
          if(s.k==="bld"&&s.e){const e=emo(s.e,50);e.position.set(cx,hgt+30,cz);stat.add(e);}
          if(s.k==="dest"){const e=emo(m.dest.e,90);e.position.set(cx,hgt+55,cz);stat.add(e);if(m.dest.ar){const l=label(m.dest.ar,{bg:"#bf360c",fs:60});l.position.set(cx,hgt+20,cz);l.scale.set(150,38,1);stat.add(l);}}
          if(s.k==="food"){const e=emo("🍚",70);e.position.set(cx,hgt+40,cz);stat.add(e);const l=label("مطعم كبسة الخير",{bg:"#2e7d32",fs:56});l.position.set(cx,hgt+16,cz);l.scale.set(170,33,1);stat.add(l);}
          if(s.k==="pump"){const e=emo("⛽",24);e.position.set(cx,hgt+14,cz);stat.add(e);}});
        m.places.forEach(p=>{const L=p.lot,B2=p.bld;flat(L.w,L.h,"#78909c",L.x+L.w/2,L.y+L.h/2,.5);for(let x=L.x+10;x<L.x+L.w;x+=50)flat(3,L.h*.5,"#ffffff",x,L.y+L.h*.3,.6);
          const sg=label(p.k==="metro"||p.k==="airport"?`⬇️ ${p.e} مدخل قبو ${p.ar}`:`🅿️ ${p.e} موقف ${p.ar}`,{bg:FREE?"#0d47a1":"#455a64",fs:50});sg.position.set(L.x+L.w/2,34,L.y+L.h/2);sg.scale.set(150,38,1);stat.add(sg);
          if(p.k==="beach"){flat(B2.w,B2.h*.6,"#fff59d",B2.x+B2.w/2,B2.y+B2.h*.3,.5);flat(B2.w,B2.h*.4,new T.MeshLambertMaterial({color:"#4fc3f7",transparent:true,opacity:.9}),B2.x+B2.w/2,B2.y+B2.h*.8,.6);[0,1,2].forEach(i=>{const u=emo("⛱️",36);u.position.set(B2.x+50+i*80,20,B2.y+30);stat.add(u);});}
          if(p.k==="park"){flat(B2.w,B2.h,"#9ccc65",B2.x+B2.w/2,B2.y+B2.h/2,.5);[[40,30],[120,70],[200,30],[230,90]].forEach(([dx,dz])=>{const tr=new T.Mesh(new T.CylinderGeometry(3,4,18,8),mat("#6d4c41"));tr.position.set(B2.x+dx,9,B2.y+dz);stat.add(tr);const fo=new T.Mesh(new T.SphereGeometry(16,12,10),mat("#2e7d32"));fo.position.set(B2.x+dx,30,B2.y+dz);stat.add(fo);});const sl=emo("🛝",34);sl.position.set(B2.x+120,20,B2.y+30);stat.add(sl);}});
        if(m.metro){const M2=m.metro,y=M2.y,L=M2.x1-M2.x0;box(L,6,22,"#cfd8dc",(M2.x0+M2.x1)/2,62,y);box(L,3,3,"#455a64",(M2.x0+M2.x1)/2,66.5,y-6);box(L,3,3,"#455a64",(M2.x0+M2.x1)/2,66.5,y+6);
          for(let x=M2.x0;x<=M2.x1;x+=150)box(8,60,8,"#b0bec5",x,30,y);
          metro3=new T.Group();for(let k=0;k<3;k++){const cr=new T.Group();box(60,20,18,"#fafafa",0,0,0,cr);box(60,5,18.5,"#7b1fa2",0,-5,0,cr);for(let w=-24;w<=24;w+=12)box(8,7,18.6,"#263238",w,4,0,cr);cr.position.set(-k*64,78,0);metro3.add(cr);}
          metro3.position.set(M2.x0+100,0,y);dyn.add(metro3);const ml=label("🚇 مترو الرياض",{bg:"#6a1b9a",fs:54});ml.position.set(1660,120,y);ml.scale.set(140,35,1);stat.add(ml);}
        const cl=label("🅿️ موقف العمارة",{bg:"#1565c0",fs:54});cl.position.set(m.cp.x+m.cp.w/2,96,m.cp.y+m.cp.h/2);cl.scale.set(140,35,1);stat.add(cl);
        m.ai.forEach((a,k)=>{const c=carMesh(a.col,0,plateOf(500+k));dyn.add(c);aiM.push(c);});
        police3=new T.Group();const pc=carMesh("#eceff1");pc.userData.isP=1;police3.add(pc);const siren=box(14,4,6,new T.MeshBasicMaterial({color:"#2962ff"}),0,24,2,pc);pc.userData.siren=siren;
        const off=emo("👮",44);off.position.set(0,26,0);police3.add(off);police3.userData={pc,off,cones:[0,1,2].map(()=>{const c=new T.Mesh(new T.ConeGeometry(5,14,10),mat("#ff6d00"));police3.add(c);return c;})};dyn.add(police3);}
      target3=new T.Group();const ring=new T.Mesh(new T.TorusGeometry(26,3,8,30),new T.MeshBasicMaterial({color:"#ffd600"}));ring.rotation.x=Math.PI/2;target3.add(ring);const arw=new T.Mesh(new T.ConeGeometry(10,22,4),new T.MeshBasicMaterial({color:"#ffd600"}));arw.rotation.x=Math.PI;arw.position.y=46;target3.add(arw);target3.userData.arw=arw;dyn.add(target3);
      try{extrasBuild(m);}catch(e){console.warn("extrasBuild",e);}builtFor=m;camSnap=true;}
    const setCar=(gr,x,y,h)=>{gr.position.set(x,0,y);gr.rotation.y=-h;};
    let camSnap=true;const cp=new T.Vector3(),lk=new T.Vector3();
    function draw(me){const m=map;if(builtFor!==m||(m.kind==="deck"&&builtFor.f!==m.f))build(m);
      const cw=glc.clientWidth|0,ch=glc.clientHeight|0;if(cw&&ch&&(glc.width!==Math.round(cw*ren.getPixelRatio())||glc.height!==Math.round(ch*ren.getPixelRatio()))){ren.setSize(cw,ch,false);cam.aspect=cw/ch;cam.updateProjectionMatrix();}try{dayNight(m,me);}catch(e){}
      const t=performance.now(),blink=Math.floor(t/350)%2===0;
      /* player */
      try{outUI();}catch(e){}me3.visible=inCar();man3.visible=!inCar()&&phase!=="lift";try{extras3(m,t);}catch(e){}
      if(me3.visible){setCar(me3,car.x,car.y,car.h);if(m.kind==="deck"&&m.ramp&&inR(car,m.ramp)){const pr=Math.max(0,Math.min(1,(car.x-m.ramp.x)/m.ramp.w));me3.position.y=(m.ramp.dy||0)*pr;}else if(m.kind==="world"&&m.tunnel&&inR(car,m.tunnel)){const x1=m.tunnel.x+m.tunnel.w;me3.position.y=24*Math.max(0,Math.min(1,(x1-car.x)/(x1-135)));}else me3.position.y=BRG.on?BRG.h:(JMP.on||JMP.fly)?JMP.h:0;me3.userData.brake.forEach(b=>b.material.color.set(keys.b||gear==="P"?"#ff1744":gear==="R"?"#ffffff":"#7f0000"));{const eb=me3.userData.emBar,on=!!(EM&&EM.on&&EM.veh);if(eb){eb.visible=on;if(on){const ph=Math.floor(performance.now()/170)%2;eb.userData.rr.material.color.set(ph?"#ff1744":"#4a0000");eb.userData.bb.material.color.set(ph?"#0d1b4a":"#2962ff");}}const bc=me3.userData.body;if(bc){if(on){if(bc.__c0==null)bc.__c0=bc.color.getHex();bc.color.set(EM.veh==="fire"?"#c62828":"#fafafa");}else if(bc.__c0!=null&&!(BUS&&BUS.on)){bc.color.setHex(bc.__c0);bc.__c0=null;}}const F=me3.userData.emF;if(F){const sh=on&&EM.stage==="go"&&EM.dest&&m.kind==="world";F[0].visible=!!(sh&&EM.veh==="fire");F[1].visible=!!(sh&&EM.veh!=="fire");if(sh){const z=EM.dest.z,fz=F[EM.veh==="fire"?0:1];fz.position.set(z.x+z.w/2,62+6*Math.sin(performance.now()/150),z.y+z.h/2);}}}
        me3.userData.ind.forEach((b,i)=>{const side=i%2?1:-1;b.material.color.set(ind===side&&blink?"#ffab00":"#5d4037");});}
      if(man3.visible){man3.position.set(man.x,0,man.y);man3.rotation.y=-man.h;}
      const mc=!inCar()?(m.kind==="deck"?m.mine:(dir==="in"||SA||walkOut?m.lotMine:null)):null;mine.visible=!!mc;if(mc)setCar(mine,mc.x,mc.y,mc.h||0);
      if(zoneM.target)zoneM.target.material.opacity=Math.floor(t/500)%2?.6:.3;
      if(m.kind==="world"){
        peds.forEach((q,i)=>{if(q.petT){const on=q.petT>performance.now();q.g.position.y=on?Math.abs(Math.sin(t/110))*5:0;if(on&&q.g.userData.tail)q.g.userData.tail.rotation.y=Math.sin(t/60)*.9;if(!on)q.petT=0;}
          if(q.sit){const u=q.g.userData;if(u.tail)u.tail.rotation.y=Math.sin(t/400+q.ph)*.6;q.g.rotation.y+=Math.sin(t/2500+q.ph)*.002;return;}
          const sw=Math.sin(t/140+i)*.6;if(q.g.userData.legs){const L=q.g.userData.legs;L[0].rotation.x=sw;L[1].rotation.x=-sw;if(L[2]){L[2].rotation.x=-sw;L[3].rotation.x=sw;}}
          if(q.cat){if(q.g.userData.tail)q.g.userData.tail.rotation.y=Math.sin(t/300+i)*.4;const ph=(q.sp*t/1000)%(2*q.span),d=ph<q.span?ph:2*q.span-ph,fw=ph<q.span?q.dir:-q.dir,pp=q.p0+q.dir*d;
            if(q.ax==="h"){q.g.position.set(pp,0,q.off);q.g.rotation.y=fw>0?-Math.PI/2:Math.PI/2;}else{q.g.position.set(q.off,0,pp);q.g.rotation.y=fw>0?Math.PI:0;}return;}
          if(q.ring!==undefined){const a=t/1000*q.sp+q.ring*1.26;q.g.position.set(q.cx+Math.cos(a)*q.R,0,q.cz+Math.sin(a)*q.R*.7);q.g.rotation.y=-a;return;}
          const dtp=q.lt?Math.min(.1,(t-q.lt)/1000):0;q.lt=t;if(q.pp==null)q.pp=q.p0;
          let nx=q.pp+q.dir*q.sp*dtp;if(nx>2350)nx=50;if(nx<50)nx=2350;
          /* 🚶 wait at the zebra crossing while the pedestrian signal is red */
          const zone=c=>Math.abs(nx-c)<RW2+10,inside=c=>Math.abs(q.pp-c)<RW2+10;let wait=false;
          RD.forEach(c=>{if(zone(c)&&!inside(c)){const Lx=m.lights.find(L=>q.ax==="h"?(L.x===c&&L.y===q.r):(L.y===c&&L.x===q.r));if(Lx&&pedState(Lx)!=="g")wait=true;}});
          if(!wait)q.pp=nx;q.wait=wait;if(wait&&q.g.userData.legs)q.g.userData.legs.forEach(l=>l.rotation.x=0);const pp=q.pp;
          if(q.ax==="h"){q.g.position.set(pp,0,q.off);q.g.rotation.y=q.dir>0?-Math.PI/2:Math.PI/2;}else{q.g.position.set(q.off,0,pp);q.g.rotation.y=q.dir>0?Math.PI:0;}});
        if(metro3&&m.metro){const M2=m.metro,L=M2.x1-M2.x0-200,p=(t/30)%(2*L),x=p<L?p:2*L-p;metro3.position.x=M2.x0+130+x;metro3.rotation.y=p<L?0:Math.PI;}
        m.ai.forEach((a,i)=>{const p=aiPos(a);setCar(aiM[i],p.x,p.y,p.h);aiM[i].userData.brake.forEach(b=>b.material.color.set(a.stop?"#ff1744":"#7f0000"));aiM[i].userData.ind.forEach((b,k)=>{const side=k%2?1:-1;b.material.color.set(a.ind===side&&Math.floor(performance.now()/350)%2===0?"#ffab00":"#5d4037");});});
        const fx=Math.sin(me.h),fy=-Math.cos(me.h),ax=Math.abs(fx)>Math.abs(fy)?"h":"v",sg=ax==="h"?(fx>0?-1:1):(fy<0?1:-1);
        m.lights.forEach((L,i)=>{const pl=pedLamp(L);(pedM[i]||[]).forEach(sc=>{const k=pl===""?"off":pl;if(sc.userData.k!==k){sc.userData.k=k;if(sc.geometry.type==="SphereGeometry"){sc.material.color.set(k==="g"?"#00e676":k==="r"?"#ff1744":"#333333");}else{sc.material.map=pedTex(k);sc.material.needsUpdate=true;}}});});
        m.lights.forEach((L,i)=>{if(lightM[i].wr){lightM[i].wr.visible=!!L.br;if(L.br)lightM[i].wr.position.y=125+Math.sin(performance.now()/300)*6;}lightM[i].forEach(H=>{const st=lightLamp(L,H.ax,H.sg),sr=lampOf(L,H.ax,"r",H.sg),sl=leftLamp(L,H.ax,H.sg);H.lm.userData.lamps.forEach((lp,k)=>{if(!lp)return;const want=k<3?st:k<6?sr:sl,ki=k%3,on=want===["r","a","g"][ki];lp.material.color.set(on?["#ff1744","#ffab00","#00e676"][ki]:["#3a1414","#3a2c08","#0f2e1c"][ki]);lp.scale.setScalar(on?1.12:1);});
          const cd=H.lm.userData.cd;if(cd){const st=sigState(L,H.ax,cd.kind,H.sg),rem=apRemain(L,H.ax,H.sg,cd.kind),col=st==="g"?"#00e676":st==="a"?"#ffab00":"#ff1744";
            const odd=L.fl||L.br,show=!odd&&((st==="r"&&rem<=10)||(st==="g"&&rem<=5)),txt=odd?"":show?String(Math.max(1,Math.ceil(rem))):(Math.floor(L.t)%2?"L":"R"),key=st+txt;
            if(key!==cd.key){cd.key=key;const g=cd.ctx;g.fillStyle="#0b0b0b";g.fillRect(0,0,64,64);g.fillStyle=col;g.shadowColor=col;g.shadowBlur=8;
              if(show){const SEG=["abcdef","bc","abged","abgcd","fgbc","afgcd","afgedc","abc","abcdefg","abcdfg"],th=5,dw=22,dh=46,y0=9;
                const seg=(x0,s,on)=>{g.fillStyle=on?col:"#1f1f1f";g.shadowBlur=on?8:0;const w=dw,h2=dh/2,R={a:[x0+th,y0,w-2*th,th],g:[x0+th,y0+h2-th/2,w-2*th,th],d:[x0+th,y0+dh-th,w-2*th,th],f:[x0,y0+th,th,h2-th*1.5],b:[x0+w-th,y0+th,th,h2-th*1.5],e:[x0,y0+h2+th/2,th,h2-th*1.5],c:[x0+w-th,y0+h2+th/2,th,h2-th*1.5]}[s];g.fillRect(R[0],R[1],R[2],R[3]);};
                const n=Math.min(99,+txt),tens=n>=10?Math.floor(n/10):-1,ones=n%10;[[6,tens],[36,ones]].forEach(([x0,dg])=>"abcdefg".split("").forEach(s=>seg(x0,s,dg>=0&&SEG[dg].indexOf(s)>=0)));}else if(txt){g.fillRect(txt==="R"?38:10,29,16,6);}
              g.shadowBlur=0;cd.tx.needsUpdate=true;}}});
          const sl=stopM[i];if(ax==="v"){sl.scale.set(RW2,6,1);sl.position.set(sg>0?L.x-RW2/2:L.x+RW2/2,.8,L.y+sg*(RW2+4));}else{sl.scale.set(6,RW2,1);sl.position.set(L.x+sg*(RW2+4),.8,sg<0?L.y-RW2/2:L.y+RW2/2);}});
        const pend=pending();zoneM.fuel.visible=pend.some(x=>x.k==="fuel");const fd=pend.find(x=>x.k==="food");zoneM.order.visible=!!(fd&&!fd.stage);zoneM.win.visible=!!(fd&&fd.stage);
        [zoneM.fuel,zoneM.order,zoneM.win].forEach(z=>z.material.opacity=.3+.25*Math.sin(t/250));
        if(gateP)gateP.children[0].rotation.x=-m.gate.open*1.4;
        const P2=police,pv=police3;pv.visible=P2.active&&!P2.done;
        if(pv.visible){const kx=P2.ax==="h"?P2.x+P2.d*40:P2.r+P2.d*60,ky=P2.ax==="h"?P2.r-P2.d*60:P2.y+P2.d*40;pv.position.set(0,0,0);setCar(pv.userData.pc,kx,ky,P2.ax==="h"?(P2.d>0?Math.PI/2:-Math.PI/2):(P2.d>0?Math.PI:0));
          pv.userData.pc.userData.siren.material.color.set(blink?"#2962ff":"#ff1744");const ox=P2.ax==="h"?P2.x-P2.d*20:P2.r+P2.d*45,oy=P2.ax==="h"?P2.r-P2.d*45:P2.y-P2.d*20;pv.userData.off.position.set(ox,26,oy);
          pv.userData.cones.forEach((c,k)=>{const cx=P2.ax==="h"?P2.x+P2.d*75:P2.x+(k-1)*22,cy=P2.ax==="h"?P2.y+(k-1)*22:P2.y+P2.d*75;c.position.set(cx,7,cy);});}}
      /* where to go: a floating yellow ring */
      if(m.kind==="world"&&m.desert){if(sand3){sand3.position.x=Math.round(me.x/200)*200;sand3.position.z=Math.round(me.y/200)*200;}
        const ci=Math.floor(me.x/DCELL),cj=Math.floor(me.y/DCELL),RR=7,keep=new Set();
        if(outTown(me.x,me.y,-(RR+1)*DCELL))for(let i=ci-RR;i<=ci+RR;i++)for(let j=cj-RR;j<=cj+RR;j++){const key=i+","+j;keep.add(key);if(duneM.has(key))continue;const d=duneCell(i,j);let mm=null;
          if(d){mm=new T.Mesh(DUNE_G,DUNE_M);mm.scale.set(d.rx*1.15,d.r*.5,d.ry*1.15);mm.position.set(d.x,-.3,d.y);dyn.add(mm);}duneM.set(key,mm);}
        duneM.forEach((mm,key)=>{if(!keep.has(key)){if(mm)dyn.remove(mm);duneM.delete(key);}});
        while(camel3.length<camels.length){const c3=camelMesh();dyn.add(c3);camel3.push(c3);}while(dhub3.length<(dhubs||[]).length){const d3=dhubMesh();dyn.add(d3);dyn.add(d3.userData.hole);dhub3.push(d3);}(dhubs||[]).forEach((d,k)=>{const d3=dhub3[k];d3.userData.hole.position.set(d.bx,.6,d.by);d3.visible=d.st!=="hide";d3.position.set(d.x,0,d.y);d3.rotation.y=-d.h;const sw=d.st==="bask"?0:Math.sin(d.bob)*.6;d3.userData.legs.forEach((lg,q)=>lg.rotation.y=(q===0||q===3)?sw:-sw);d3.userData.tail.rotation.y=Math.sin(d.bob*.7)*.35;d3.userData.head.position.y=4.2+(d.st==="bask"?Math.max(0,Math.sin(t/260+k*2))*1.2:0);});
        camels.forEach((c,k)=>{const c3=camel3[k];c3.position.set(c.x,0,c.y);c3.rotation.y=-c.h;const sw=c.rest>0?0:Math.sin(c.walk*2.2)*.42;c3.userData.legs.forEach((lg,q)=>lg.rotation.x=(q===0||q===3)?sw:-sw);c3.userData.neck.rotation.x=c.rest>0?.35+Math.sin(t/600+k)*.1:Math.sin(c.walk*2.2)*.06;});}
      if(taxiM){taxiM.visible=!!(TX.pass&&!TX.inCar&&m.kind==="world");if(taxiM.visible){taxiM.position.set(TX.pass.x,0,TX.pass.y);taxiM.rotation.y=Math.atan2(car.x-TX.pass.x,car.y-TX.pass.y);}}
      const tg=phase==="drive"?target():null;target3.visible=!!tg;if(tg){target3.position.set(tg.x,1,tg.y);target3.userData.arw.position.y=46+Math.sin(t/200)*6;target3.rotation.y=t/700;}
      /* chase camera */
      const walking=!inCar(),deck=m.kind==="deck",onBr=typeof BRG!=="undefined"&&BRG.on,bh=onBr?BRG.h:0,dist=walking?62:deck?92:onBr?70:118,hgt=walking?34:deck?44:onBr?bh+170:58;   /* 🌉 on a bridge: look from high above */
      const fx=Math.sin(me.h),fz=-Math.cos(me.h),sh=bump>0?Math.sin(bump*50)*3:0;
      /* don't put the camera inside a building/wall: come closer instead */
      let dd=dist;if(!onBr)for(let k=10;k<=dist;k+=6){const px=me.x-fx*k,py=me.y-fz*k;if(hitAt(px,py,6)||(!(m.desert&&outTown(px,py,0))&&(px<4||py<4||px>(m.XW||m.W)-4||py>m.H-4))){dd=Math.max(14,k-10);break;}}
      const hh=hgt*(.55+.45*dd/dist),tx=me.x-fx*dd+sh,tz=me.y-fz*dd;
      if(camSnap){cp.set(tx,hh,tz);camSnap=false;}else{const k=dd<dist?.35:.12;cp.x+=(tx-cp.x)*k;cp.y+=(hh-cp.y)*k;cp.z+=(tz-cp.z)*k;}
      cam.position.copy(cp);lk.set(me.x+fx*(walking?30:onBr?20:55),walking?14:onBr?bh:10,me.y+fz*(walking?30:onBr?20:55));cam.lookAt(lk);
      ren.render(scene,cam);}
    return {ok:true,draw,recolor:c=>{[me3,mine].forEach(g=>{if(g&&g.userData.body)g.userData.body.color.set(c);});}};}
  function loop(now){if(done)return;if(!el.isConnected){cleanup();return;}const dt=Math.min(.05,(now-last)/1000);last=now;update(dt);render();requestAnimationFrame(loop);}
  render();requestAnimationFrame(loop);
  return {_tx:()=>TX,_man:(x,y,h)=>{man={x,y,h};},_dbg:(x,y,h)=>{phase="drive";boardEl.hidden=true;liftEl.hidden=true;if(!map||map.kind!=="world")loadWorld();car={x,y,h};gear="D";setGearUI();},_talk:k=>{if(!map||map.kind!=="world")loadWorld();startTalk(k);},_okTalk:()=>{if(talk&&talk.state!=="good")passStep(false);},stop:cleanup,state:()=>({talk:talk&&talk.kind,stops:pending().map(x=>x.k+(x.stage||"")),police:police.on&&!police.done,spoken,fuel:+fuel.toFixed(2),h:car.h,mx:Math.round(man.x),my:Math.round(man.y),mh:+man.h.toFixed(2),phase,gear,map:map.kind,floor:map.kind==="deck"?deckF:0,x:Math.round(car.x),y:Math.round(car.y),speed:kmh(),done,stars,hits,reds,PF})};
}
window.ROADDRIVE={_world:worldMap,getCarColor,open,pickerHtml,bindPicker,getFloor,setFloor,FLAR};
})();
