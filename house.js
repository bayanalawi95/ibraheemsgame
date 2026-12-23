/* =====================================================================
   house.js — 🏡 your own house in the city
   • «🏡 بيت في المدينة»: leave your apartment, drive to a villa «للبيع», park there (P) → it is yours (free)
   • after that the building is gone from your screen: the game opens YOUR villa (3D, walkable), your things come with you
   • you can move back to an apartment in the building at any time
   Loaded after the main game script and lesson.js.
   ===================================================================== */
(function(){
"use strict";
const $$=id=>document.getElementById(id);
const me=()=>(typeof CUR!=="undefined"&&CUR&&PL&&PL[CUR])?CUR:null;
const HS=()=>me()?(PL[CUR].house||null):null;
const ARD=n=>String(n).replace(/\d/g,d=>"٠١٢٣٤٥٦٧٨٩"[d]);
try{Object.defineProperty(window,"__house",{configurable:true,get(){const h=HS();return h?h.id:null;}});}catch(e){}
try{Object.defineProperty(window,"__houseHunt",{configurable:true,get(){return !!(me()&&PL[CUR].houseMove&&!HS());}});}catch(e){}

function itemsEmo(){try{const seen=[];((PL[CUR].home||{}).items||[]).forEach(x=>{const e=(FURN[x.i]||["📦"])[0];if(seen.indexOf(e)<0)seen.push(e);});return seen;}catch(e){return [];}}
const gen=()=>CUR==="by"?"f":"m";

/* ---------- 🏡 inside your villa (3D) ---------- */
function openVilla(){if(!HS()||!window.PLACE3D||!PLACE3D.villa)return;const o=$("gameBox");if(GAME)closeGame(false);GAME={kind:"place3d"};window.__routeX="Home/Bayti";
  o.innerHTML=`<div class="gcard commcard">${gHead("🏡","بيتي — "+HS().ar,"bayti")}<div id="p3Box"></div></div>`;o.hidden=false;gBind(o);
  const x=o.querySelector("#gX");if(x){const oc=x.onclick;x.onclick=()=>{window.__routeX=null;oc&&oc();};}
  PLACE3D.open({el:$("p3Box"),place:"villa",def:PLACE3D.villa({name:PL_INFO[CUR].name,items:itemsEmo()}),g:gen(),name:PL_INFO[CUR].name,nameTr:PL_INFO[CUR].tr,tone,
    onDone:function(r){window.__routeX=null;if(r&&r.stars)addStars(r.stars);try{logAct("home",{s:(r&&r.stars)||0});}catch(e){}
      closeGame(false);const h=HS();if(h)setTimeout(()=>startFreeDrive("villa:"+h.id),300);}});}

/* ---------- ☕ guests in the majlis (for everyone: villa or apartment) ---------- */
function openGuests(){if(!me()||!window.PLACE3D||!PLACE3D.guests)return;const o=$("gameBox");if(GAME)closeGame(false);GAME={kind:"place3d"};window.__routeX="Home/Duyuf";
  o.innerHTML=`<div class="gcard commcard">${gHead("☕","ضيوف في المجلس","duyuf fil-majlis")}<div id="p3Box"></div></div>`;o.hidden=false;gBind(o);
  const x=o.querySelector("#gX");if(x){const oc=x.onclick;x.onclick=()=>{window.__routeX=null;oc&&oc();};}
  try{tone(880,.25);tone(660,.35,.3);}catch(e){}
  PLACE3D.open({el:$("p3Box"),place:"guests",def:PLACE3D.guests({name:PL_INFO[CUR].name}),g:gen(),name:PL_INFO[CUR].name,nameTr:PL_INFO[CUR].tr,tone,
    onDone:function(r){window.__routeX=null;if(r&&r.stars)addStars(r.stars);try{logAct("guests",{s:(r&&r.stars)||0});}catch(e){}
      if(r&&r.done){try{confetti(50);pop("☕",`ضيافة رائعة! الضيوف فرحوا كثيراً 😊 +${ARD((r&&r.stars)||0)} ⭐`);}catch(e){}}closeGame(false);}});}

/* ---------- a small yes/no card ---------- */
function ask(html,yes,no,onYes){let b=$$("houseAsk");if(!b){b=document.createElement("div");b.id="houseAsk";b.className="overlay";b.style.zIndex=80;document.body.appendChild(b);}
  b.innerHTML=`<div class="homecard" style="max-width:460px;text-align:center">${html}<div class="tog center" style="margin-top:12px"><button class="big huge" id="haYes">${yes}</button><button class="big" id="haNo">${no}</button></div></div>`;b.hidden=false;
  b.querySelector("#haNo").onclick=()=>{b.hidden=true;};b.querySelector("#haYes").onclick=()=>{b.hidden=true;onYes();};}

function startMove(){const H0=PL[CUR].home||{},apt=H0.f?((H0.f-1)*4+H0.s+1):0;
  ask(`<div style="font-size:3rem">🏢 ➜ 🏡</div><h2>${P("تريد بيتاً في المدينة؟","turid baytan fil-madina?")}</h2>
    <div class="hint">${apt?P(`ستغادر شقّتك رقم ${ARD(apt)} في العمارة.`,""):""} ${P("أغراضك كلّها ستنتقل معك إلى البيت الجديد 📦","")}<br>${P("بعدها قُد بالسيّارة إلى بيت مكتوب عليه «🏡 للبيع» واركن فيه وضع الناقل على P — ويصبح بيتك! (مجاناً)","")}</div>
    <small>You'll leave your apartment. Then drive to a house that says «للبيع», park there and press P — it becomes yours (free).</small>`,
    "✅ "+P("نعم، أغادر الشقّة","naʿam"),P("لا","la"),()=>{PL[CUR].houseMove=true;try{saveHome();}catch(e){}try{render();}catch(e){}
      setTimeout(()=>{try{pop("🚗","قُد إلى بيت «للبيع» — اتبع السهم الأصفر 🏡");}catch(e){}startFreeDrive();},300);});}
function backToBuilding(){ask(`<div style="font-size:3rem">🏡 ➜ 🏢</div><h2>${P("تنتقل إلى شقّة في العمارة؟","")}</h2><div class="hint">${P("ستترك بيتك وترجع إلى شقّتك في عمارة المصاعد الثلاثة. أغراضك تنتقل معك.","")}</div><small>Move back to your apartment in the building.</small>`,
  "🏢 "+P("نعم، أنتقل","naʿam"),P("لا، أبقى في بيتي","la"),()=>{delete PL[CUR].house;delete PL[CUR].houseMove;try{saveHome();render();pop("🏢","رجعتَ إلى شقّتك في العمارة!");}catch(e){}});}

/* when the drive ends at a villa: claim it (while moving) or go inside (your own) */
function onVilla(id){const h=HS();
  if(!h&&PL[CUR].houseMove){const n=+id.slice(1);PL[CUR].house={id,ar:"فيلا "+ARD(n),since:Date.now()};delete PL[CUR].houseMove;try{saveHome();logAct("house",{id});}catch(e){}
    setTimeout(()=>{try{confetti(80);yay();pop("🏡",`مبروك! «فيلا ${ARD(n)}» صارت بيتك! أغراضك انتقلت معك 📦`);}catch(e){}try{render();}catch(e){}openVilla();},500);return;}
  if(!h&&!PL[CUR].houseMove){const n=+id.slice(1);/* parked at a house «للبيع» without pressing the button first: ask now */
    setTimeout(()=>ask(`<div style="font-size:3rem">🏢 ➜ 🏡</div><h2>${P(`تريد «فيلا ${ARD(n)}» بيتاً لك؟`,"turid hadha al-bayt?")}</h2><div class="hint">${P("ستغادر شقّتك في العمارة، وأغراضك كلّها تنتقل معك 📦 (مجاناً)","")}</div><small>Leave your apartment and move into this house (free)?</small>`,
      "✅ "+P("نعم، هذا بيتي!","naʿam"),P("لا","la"),()=>{PL[CUR].houseMove=true;onVilla(id);}),450);
    const b=$$("houseAsk");setTimeout(()=>{const nb=$$("haNo");if(nb){const oc=nb.onclick;nb.onclick=()=>{oc&&oc();startFreeDrive("villa:"+id);};}},500);return;}
  if(h&&h.id===id)setTimeout(openVilla,450);}
try{const ro=ROADDRIVE.open;ROADDRIVE.open=function(o){if(o&&o.dir==="free"){const od=o.onDone;o.onDone=function(r){const res=od?od.apply(this,arguments):undefined;try{if(r&&typeof r.place==="string"&&r.place.indexOf("villa:")===0)onVilla(r.place.slice(6));}catch(e){}return res;};}return ro.apply(this,arguments);};}catch(e){}
/* free drive starts at your villa when you live in one */
try{const _sfd=startFreeDrive;startFreeDrive=function(a){const h=HS();if(h&&(typeof a!=="string"||!a))return _sfd.call(this,"villa:"+h.id);return _sfd.apply(this,arguments);};}catch(e){}

/* ---------- the main screen: your house instead of the building ---------- */
function applyHouse(){if(!me())return;const h=HS();
  ["scene","panel","castWrap"].forEach(id=>{const e=$$(id);if(e)e.style.display=h?"none":"";});
  let card=$$("houseCard");
  if(h){if(!card){card=document.createElement("section");card.id="houseCard";card.className="panel";const sc=$$("scene");sc.parentNode.insertBefore(card,sc);}card.style.display="";
    const n=((PL[CUR].home||{}).items||[]).length;
    card.innerHTML=`<div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap;justify-content:center;text-align:center">
      <div style="font-size:6rem;line-height:1;filter:drop-shadow(0 6px 8px #0003)">🏡</div>
      <div><h2 style="margin:4px 0">${P("بيتي","bayti")} — ${h.ar}</h2><div class="hint">${P(`تسكن في بيتك في المدينة · ${ARD(n)} قطعة أثاث معك`,`${n} pieces of furniture`)}</div>
        <div class="tog" style="margin-top:10px;justify-content:center"><button class="big huge" id="hcIn">🚪 ${P("ادخل بيتك","udkhul baytak")}</button><button class="big" id="hcDrive">🚗 ${P("اخرج بالسيّارة","ukhruj bil-sayyara")}</button><button class="big" id="hcGuest">🔔 ${P("ضيوف","duyuf")}</button><button class="big" id="hcBack">🏢 ${P("انتقل إلى شقّة في العمارة","")}</button></div></div></div>`;
    card.querySelector("#hcIn").onclick=openVilla;card.querySelector("#hcDrive").onclick=()=>startFreeDrive();card.querySelector("#hcBack").onclick=backToBuilding;card.querySelector("#hcGuest").onclick=openGuests;}
  else if(card)card.style.display="none";
  const hb=$$("homeB");if(hb&&h)hb.innerHTML="🏡 بيتي";
  const hi=$$("homeInfo");if(hi&&h)hi.innerHTML=P(`🏡 ${h.ar} · بيتك في المدينة`,"bayti");
  let bb=$$("houseB");if(!bb&&hb){hb.insertAdjacentHTML("afterend",`<button id="houseB" class="big advb"></button>`);bb=$$("houseB");bb.onclick=()=>{if(PL[CUR].houseMove)startFreeDrive();else startMove();};}
  let gb=$$("guestB");const anchor=bb||hb;if(!gb&&anchor){anchor.insertAdjacentHTML("afterend",`<button id="guestB" class="big advb">🔔 ضيوف في المجلس</button>`);gb=$$("guestB");gb.onclick=openGuests;}
  if(bb){bb.style.display=h?"none":"";bb.innerHTML=PL[CUR].houseMove?"🏡 "+P("أكمل الانتقال — قُد إلى بيت «للبيع»",""):"🏡 "+P("بيت في المدينة","bayt fil-madina");}}
try{const _r=render;render=function(){const x=_r.apply(this,arguments);try{applyHouse();}catch(e){}return x;};}catch(e){}
/* "🏠 my apartment" opens your villa when you have one */
setTimeout(()=>{const hb=$$("homeB");if(hb)hb.addEventListener("click",e=>{if(HS()){e.stopImmediatePropagation();e.preventDefault();openVilla();}},true);
  const fb=$$("freeB");if(fb)fb.onclick=()=>startFreeDrive();},300);
/* when you live in a house, the game opens it straight away (once per visit) */
const opened={};setInterval(()=>{if(!me()||!HS()||opened[CUR])return;const lg=$$("login");if(lg&&lg.offsetParent)return;if(typeof GAME!=="undefined"&&GAME)return;opened[CUR]=1;try{applyHouse();}catch(e){}openVilla();},1200);
setInterval(()=>{try{applyHouse();}catch(e){}},2500);
/* ---------- 🏁 live race between two players: invitations + positions over Supabase broadcast ---------- */
let RCH=null;
function raceCh(){if(RCH)return RCH;try{if(typeof SB==="undefined"||!SB)return null;RCH=SB.channel("tower-race",{config:{broadcast:{self:false}}}).on("broadcast",{event:"race"},({payload:p})=>{try{onRace(p);}catch(e){}}).subscribe();}catch(e){RCH=null;}return RCH;}
setInterval(raceCh,1500);
window.raceSend=p=>{const c=raceCh();if(!c||!me())return false;try{c.send({type:"broadcast",event:"race",payload:Object.assign({from:CUR,name:(PL_INFO[CUR]||{}).name||""},p)}).catch(()=>{});}catch(e){return false;}return true;};
function onRace(p){if(!p||!me()||p.from===CUR)return;if(p.to&&p.to!==CUR)return;
  if(p.t==="inv"){showRaceInvite(p);return;}
  if(window.__raceMsg)window.__raceMsg(p);}
function showRaceInvite(p){const J={id:p.id,host:p.from,hostName:p.name,dest:p.dest};
  ask(`<div style="font-size:3rem">🏁🏎️</div><h2>${P(`${p.name||"صديقك"} يدعوك إلى سباق!`,"yadʿuka ila sibaq!")}</h2><div class="hint">${P(`السباق إلى «${p.destAr||""}» — مَن يصل أوّلاً؟`,"")}</div><small>${p.name||""} wants to race you! First to the finish line wins.</small>`,
    "✅ "+P("أقبل السباق!","aqbal"),P("لا، شكراً","la, shukran"),()=>{window.raceSend({t:"acc",id:J.id,to:J.host});
      if(window.__raceJoinNow&&document.querySelector("#rdRaceB")&&window.__raceJoinNow(J))return;window.__raceJoin=J;startFreeDrive();});
  try{tone(700,.15);tone(900,.15,.18);tone(1200,.2,.36);}catch(e){}
  setTimeout(()=>{const b=$$("houseAsk");if(b&&!b.hidden&&b.innerHTML.indexOf("🏁")>=0)b.hidden=true;},45000);}

window.HOUSE={openVilla,startMove,backToBuilding,openGuests};
})();
