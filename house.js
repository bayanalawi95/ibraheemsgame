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
        <div class="tog" style="margin-top:10px;justify-content:center"><button class="big huge" id="hcIn">🚪 ${P("ادخل بيتك","udkhul baytak")}</button><button class="big" id="hcDrive">🚗 ${P("اخرج بالسيّارة","ukhruj bil-sayyara")}</button><button class="big" id="hcSwap" onclick="HOUSE.swapClick()">🔄 ${P("تبديل الأدوار","")}</button><button class="big" id="hcGuest">🔔 ${P("ضيوف","duyuf")}</button><button class="big" id="hcBack">🏢 ${P("انتقل إلى شقّة في العمارة","")}</button></div></div></div>`;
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
  if(p.t==="winv"){showWithInvite(p);return;}
  if(p.t==="wfhi"||p.t==="wfhit"){if(window.__wfMsg)window.__wfMsg(p);return;}
  if(p.t==="trhi"||p.t==="trlob"||p.t==="trpos"||p.t==="trfin"){if(window.__trMsg)window.__trMsg(p);return;}
  if(p.t==="p3"){if(window.__p3Msg)window.__p3Msg(p);return;}
  if(p.t==="wacc"||p.t==="wpos"||p.t==="warr"||p.t==="wquit"){if(p.t==="wquit"&&window.__WITH&&window.__WITH.id===p.id)window.__WITH=null;if(window.__withMsg)window.__withMsg(p);return;}
  if(window.__raceMsg)window.__raceMsg(p);}
/* 👥 a friend asks you to go somewhere together */
function showWithInvite(p){const J={id:p.id,host:p.from,hostName:p.name,dest:p.dest};
  ask(`<div style="font-size:3rem">👥🚗</div><h2>${P(`${p.name||"صديقك"} يريد أن تذهبا معاً!`,"yurid an tadh-haba maʿan!")}</h2><div class="hint">${P(`إلى «${p.destAr||""}» ${p.destE||""}`,"")}</div><small>${p.name||""} wants to go there with you. You will see each other on the way and inside.</small>`,
    "✅ "+P("نعم، هيّا!","naʿam, hayya!"),P("لا، شكراً","la, shukran"),()=>{window.raceSend({t:"wacc",id:J.id,to:J.host});
      if(window.__withJoinNow&&document.querySelector("#rdWithB")&&window.__withJoinNow(J))return;window.__withJoin=J;startFreeDrive();});
  try{tone(700,.15);tone(1000,.15,.18);}catch(e){}
  setTimeout(()=>{const b=$$("houseAsk");if(b&&!b.hidden&&b.innerHTML.indexOf("👥🚗")>=0)b.hidden=true;},60000);}

function showRaceInvite(p){const J={id:p.id,host:p.from,hostName:p.name,dest:p.dest};
  ask(`<div style="font-size:3rem">🏁🏎️</div><h2>${P(`${p.name||"صديقك"} يدعوك إلى سباق!`,"yadʿuka ila sibaq!")}</h2><div class="hint">${P(`السباق إلى «${p.destAr||""}» — مَن يصل أوّلاً؟`,"")}</div><small>${p.name||""} wants to race you! First to the finish line wins.</small>`,
    "✅ "+P("أقبل السباق!","aqbal"),P("لا، شكراً","la, shukran"),()=>{window.raceSend({t:"acc",id:J.id,to:J.host});
      if(window.__raceJoinNow&&document.querySelector("#rdRaceB")&&window.__raceJoinNow(J))return;window.__raceJoin=J;startFreeDrive();});
  try{tone(700,.15);tone(900,.15,.18);tone(1200,.2,.36);}catch(e){}
  setTimeout(()=>{const b=$$("houseAsk");if(b&&!b.hidden&&b.innerHTML.indexOf("🏁")>=0)b.hidden=true;},45000);}

/* ---------- 🔄 SWAP ROLES: the student becomes the teacher (only to ADD homework and words for Bayan) ----------
   • student presses «🔄 بدّل الأدوار» → Bayan gets a notice and accepts (or not)
   • while it is on, the student can: write a homework for Bayan (questions + answers), add words, mark Bayan's answers and give stars
   • the student can NOT change anything else — each player only ever saves their own record */
const SWT="by";const isTch=()=>CUR===SWT;const DAY1=864e5;
const escS=t=>String(t==null?"":t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const nm=k=>(PL_INFO[k]||{}).name||k;
function swapOn(s){const q=PL[s]&&PL[s].swap,T=PL[SWT]||{};if(!q||!q.req)return false;if(!(T.swapAcc&&T.swapAcc[s]===q.req))return false;
  if(q.end&&q.end>=q.req)return false;if(T.swapEnd&&T.swapEnd[s]>=q.req)return false;return true;}
function swapPending(s){const q=PL[s]&&PL[s].swap,T=PL[SWT]||{};return !!(q&&q.req&&!(q.end>=q.req)&&!(T.swapAcc&&T.swapAcc[s]===q.req)&&!(T.swapDec&&T.swapDec[s]===q.req)&&Date.now()-q.req<DAY1);}
const studs=()=>PLK.filter(k=>k!==SWT);
function swapBox(){/* on top of everything; closes any open game (the villa/3D places catch the keyboard) */
  try{if(typeof GAME!=="undefined"&&GAME)closeGame(false);}catch(e){}try{if(document.fullscreenElement)document.exitFullscreen();}catch(e){}
  let b=$$("swapBox");if(!b){b=document.createElement("div");b.id="swapBox";b.className="overlay";b.style.zIndex=9990;
    ["keydown","keyup","keypress"].forEach(ev=>b.addEventListener(ev,e=>e.stopPropagation()));document.body.appendChild(b);}
  b.style.zIndex=9990;b.hidden=false;b.style.display="flex";if(b.parentNode!==document.body||b!==document.body.lastElementChild)document.body.appendChild(b);return b;}
const SW={tab:"ans",draft:null};
/* ----- student side: the teacher panel ----- */
function kidPanel(){const me0=PL[CUR],b=swapBox();me0.kidHw=me0.kidHw||[];me0.kidWords=me0.kidWords||[];const T=PL[SWT]||{},A=T.kidAns||{};
  if(!SW.draft)SW.draft={title:"",qs:[{q:"",a:""},{q:"",a:""},{q:"",a:""}]};
  if(SW.tab!=="ans")SW.tab="ans";
  const tabs=`<button class="big huge" id="swFull">📚 ${P(`الواجبات: أرسل · راجع · صحّح`,"al-wajibat")}</button><button class="big huge" id="swWords">📖 ${P("كلمات اليوم","kalimat al-yawm")}</button>`+[["ans","📬 إجابات "+nm(SWT)]].map(([k,t])=>`<button class="big${SW.tab===k?" huge":""}" data-swt="${k}">${t}</button>`).join("");
  let h="";
  if(SW.tab==="hw"){const D=SW.draft;h=`<div class="tog center"><button class="big huge" id="swFull">📚 ${P(`كلّ خيارات الواجب — مثل ${nm(SWT)}`,"kull khiyarat al-wajib")}</button></div><div class="hint" style="text-align:center">${P("أو اكتب أسئلة بسيطة هنا 👇","")}</div><div class="hint">${P(`اكتب واجباً لـ${nm(SWT)}: سؤال وجوابه الصحيح`,"uktub wajiban")}</div>
      <input id="swTitle" placeholder="عنوان الواجب (مثلاً: أسئلة عن الطعام)" value="${escS(D.title)}" style="width:100%;font:inherit;padding:8px;border-radius:10px;border:2px solid #ce93d8;margin:6px 0;direction:rtl">
      ${D.qs.map((x,i)=>`<div style="background:#f3e5f5;border-radius:12px;padding:6px;margin:5px 0"><b>${i+1})</b> <input data-swq="${i}" placeholder="السؤال" value="${escS(x.q)}" style="width:62%;font:inherit;padding:6px;border-radius:8px;border:1px solid #ce93d8;direction:rtl"> <input data-swa="${i}" placeholder="الجواب الصحيح" value="${escS(x.a)}" style="width:30%;font:inherit;padding:6px;border-radius:8px;border:1px solid #ce93d8;direction:rtl"></div>`).join("")}
      <div class="tog center"><button class="big" id="swAddQ">➕ سؤال</button><button class="big huge" id="swSend">📨 ${P(`أرسل الواجب لـ${nm(SWT)}`,"arsil")}</button></div>`;}
  else if(SW.tab==="words"){h=`<div class="hint">${P(`أضف كلمات لـ${nm(SWT)}`,"adif kalimat")}</div>
      <div style="display:flex;gap:4px;flex-wrap:wrap;margin:6px 0"><input id="swWa" placeholder="الكلمة بالعربي" style="flex:1;min-width:110px;font:inherit;padding:6px;border-radius:8px;border:1px solid #ce93d8;direction:rtl"><input id="swWt" placeholder="transliteration" style="flex:1;min-width:100px;font:inherit;padding:6px;border-radius:8px;border:1px solid #ce93d8"><input id="swWe" placeholder="English" style="flex:1;min-width:90px;font:inherit;padding:6px;border-radius:8px;border:1px solid #ce93d8"><button class="big" id="swWadd">➕</button></div>
      <div style="line-height:2">${me0.kidWords.slice().reverse().map((w,i)=>`<div style="background:#f3e5f5;border-radius:10px;padding:2px 8px;margin:3px 0">📖 <b>${escS(w.ar)}</b> · <i>${escS(w.tr)}</i> · ${escS(w.en)} <button data-swwd="${me0.kidWords.length-1-i}" style="border:0;background:none;cursor:pointer">✕</button></div>`).join("")||"—"}</div>`;}
  else{h=((me0.hwT||[]).filter(x=>x.to===SWT).slice().reverse().map(x=>`<div style="background:#ede7f6;border-radius:12px;padding:8px;margin:6px 0"><b>📚 ${escS(x.title||"واجب")}</b> ${x.grade?"⭐ "+"⭐".repeat(x.grade.stars||0):x.sub?"📬 حلّته "+nm(SWT)+" — صحّحه!":"⏳ لم تحلّه بعد"}<div class="tog center"><button class="big huge" data-swopen="1">👀 ${P(x.sub&&!x.grade?"افتح وصحّح":"افتح","iftah")}</button></div></div>`).join(""))+me0.kidHw.slice().reverse().map(hw=>{const an=A[CUR+":"+hw.id];const g=hw.grade;
      return `<div style="background:#f3e5f5;border-radius:12px;padding:8px;margin:6px 0"><b>📚 ${escS(hw.title||"واجب")}</b> ${an?(g?"⭐ صحّحته":"📬 حلّته "+nm(SWT)):"⏳ لم تحلّه بعد"}
        ${an?hw.qs.map((x,i)=>`<div style="margin:4px 0">${i+1}) ${escS(x.q)}<br>✍️ <b>${escS((an.ans||[])[i]||"")}</b> ${x.a?`<small style="color:#6a1b9a">(الصحيح: ${escS(x.a)})</small>`:""}
          ${g?(g.marks[i]?"✅":"❌"):`<button data-swm="${hw.id}:${i}:1" class="big" style="padding:2px 8px">✅</button><button data-swm="${hw.id}:${i}:0" class="big" style="padding:2px 8px">❌</button> <span id="swmk_${hw.id}_${i}"></span>`}</div>`).join("")
          +(g?`<div>⭐ ${"⭐".repeat(g.stars)} ${escS(g.note||"")}</div>`:`<div class="tog center"><button class="big" data-sws="${hw.id}:1">⭐</button><button class="big" data-sws="${hw.id}:2">⭐⭐</button><button class="big" data-sws="${hw.id}:3">⭐⭐⭐</button></div>`):""}</div>`;}).join("")||"";}
  b.innerHTML=`<div class="homecard" style="max-width:560px;max-height:86vh;overflow:auto"><div class="homehead"><h2>👨‍🏫 ${P(`المعلّم ${nm(CUR)}`,"al-muʿallim")}</h2><button class="x" id="swX">✕</button></div>
    <div class="tog center" style="flex-wrap:wrap">${tabs}</div>${h}
    <div class="tog center" style="margin-top:10px"><button class="big" id="swEnd">🔚 ${P("أنهِ تبديل الأدوار","")}</button></div></div>`;
  b.querySelector("#swX").onclick=()=>{b.hidden=true;b.style.display="none";};b.querySelectorAll("[data-swt]").forEach(x=>x.onclick=()=>{SW.tab=x.dataset.swt;kidPanel();});
  const wb=b.querySelector("#swWords");if(wb)wb.onclick=()=>{b.hidden=true;b.style.display="none";try{LESSON.openWords(CUR);}catch(e){pop("⚠️","حاول مرّة أخرى");}};
  b.querySelectorAll("[data-swopen]").forEach(x=>x.onclick=()=>{b.hidden=true;b.style.display="none";try{openHWSwap("t");}catch(e){}});
  const fu=b.querySelector("#swFull");if(fu)fu.onclick=()=>{b.hidden=true;b.style.display="none";try{openHWSwap("t");}catch(e){pop("⚠️","حاول مرّة أخرى");}};
  b.querySelector("#swEnd").onclick=()=>{me0.swap=me0.swap||{};me0.swap.end=Date.now();saveHome();b.hidden=true;b.style.display="none";pop("🔄","رجعتَ طالباً. شكراً يا أستاذ! 😊");applySwap();};
  const D=SW.draft,keep=()=>{const t=b.querySelector("#swTitle");if(t)D.title=t.value;b.querySelectorAll("[data-swq]").forEach(i=>D.qs[+i.dataset.swq].q=i.value);b.querySelectorAll("[data-swa]").forEach(i=>D.qs[+i.dataset.swa].a=i.value);};
  const aq=b.querySelector("#swAddQ");if(aq)aq.onclick=()=>{keep();if(D.qs.length<8)D.qs.push({q:"",a:""});kidPanel();};
  const sd=b.querySelector("#swSend");if(sd)sd.onclick=()=>{keep();const qs=D.qs.map(x=>({q:x.q.trim().slice(0,200),a:x.a.trim().slice(0,120)})).filter(x=>x.q);if(!qs.length){pop("✍️","اكتب سؤالاً واحداً على الأقلّ");return;}
    me0.kidHw.push({id:Date.now().toString(36),ts:Date.now(),title:(D.title||"واجب").slice(0,80),qs,grade:null});if(me0.kidHw.length>20)me0.kidHw.splice(0,me0.kidHw.length-20);saveHome();SW.draft=null;SW.tab="ans";
    try{yay();}catch(e){}pop("📨",`أرسلتَ الواجب لـ${nm(SWT)}! 👨‍🏫`);kidPanel();};
  const wa=b.querySelector("#swWadd");if(wa)wa.onclick=()=>{const a=b.querySelector("#swWa").value.trim();if(!a)return;me0.kidWords.push({ar:a.slice(0,60),tr:b.querySelector("#swWt").value.trim().slice(0,60),en:b.querySelector("#swWe").value.trim().slice(0,60),ts:Date.now()});if(me0.kidWords.length>40)me0.kidWords.splice(0,me0.kidWords.length-40);saveHome();kidPanel();};
  b.querySelectorAll("[data-swwd]").forEach(x=>x.onclick=()=>{me0.kidWords.splice(+x.dataset.swwd,1);saveHome();kidPanel();});
  SW.marks=SW.marks||{};b.querySelectorAll("[data-swm]").forEach(x=>x.onclick=()=>{const [id,i,v]=x.dataset.swm.split(":");(SW.marks[id]=SW.marks[id]||[])[+i]=v==="1";const s=b.querySelector(`#swmk_${id}_${i}`);if(s)s.textContent=v==="1"?"✅":"❌";});
  b.querySelectorAll("[data-sws]").forEach(x=>x.onclick=()=>{const [id,st]=x.dataset.sws.split(":");const hw=me0.kidHw.find(y=>y.id===id);if(!hw)return;const mk=SW.marks[id]||[];hw.grade={marks:hw.qs.map((_,i)=>!!mk[i]),stars:+st,ts:Date.now()};saveHome();try{yay();}catch(e){}pop("⭐","أرسلتَ التصحيح!");kidPanel();});}
/* ----- teacher side: answer the student's homework, see the words ----- */
function tchPanel(){const me0=PL[CUR],b=swapBox();me0.kidAns=me0.kidAns||{};let h="";
  studs().forEach(s=>{const P0=PL[s]||{};(P0.kidHw||[]).slice().reverse().forEach(hw=>{const key=s+":"+hw.id,an=me0.kidAns[key],g=hw.grade;
    h+=`<div style="background:#f3e5f5;border-radius:12px;padding:8px;margin:6px 0"><b>📚 ${escS(hw.title||"واجب")}</b> <small>— من المعلّم ${nm(s)}</small> ${g?`⭐ ${"⭐".repeat(g.stars)}`:an?"⏳ ينتظر التصحيح":""}
      ${hw.qs.map((x,i)=>`<div style="margin:4px 0">${i+1}) ${escS(x.q)}<br>${an?`✍️ <b>${escS((an.ans||[])[i]||"")}</b> ${g?(g.marks[i]?"✅":"❌"):""}`:`<input data-swans="${key}:${i}" placeholder="جوابك" style="width:90%;font:inherit;padding:6px;border-radius:8px;border:1px solid #ce93d8;direction:rtl">`}</div>`).join("")}
      ${an?"":`<div class="tog center"><button class="big huge" data-swsub="${key}">📨 أرسلي الحلّ</button></div>`}</div>`;});
    const W=P0.kidWords||[];if(W.length)h+=`<div style="background:#fff8e1;border-radius:12px;padding:8px;margin:6px 0"><b>📖 كلمات من المعلّم ${nm(s)}</b>${W.slice().reverse().map(w=>`<div>📖 <b>${escS(w.ar)}</b> · <i>${escS(w.tr)}</i> · ${escS(w.en)}</div>`).join("")}</div>`;
    if(swapOn(s))h+=`<div class="tog center"><button class="big" data-swend="${s}">🔚 أنهِي تبديل الأدوار مع ${nm(s)}</button></div>`;});
  const wds=studs().filter(s=>Object.keys((PL[s]||{}).dw||{}).length).map(s=>`<button class="big huge" data-swdw="${s}">📖 ${P(`كلمات اليوم من المعلّم ${nm(s)}`,"")}</button>`).join("");
  const full=wds+studs().filter(s=>((PL[s]||{}).hwT||[]).some(x=>x.to===SWT)).map(s=>{const n=(me0.hw||[]).filter(x=>x.from===s&&!x.sub).length;return `<button class="big huge" data-swfull="${s}">📚 ${P(`الواجب الكامل من المعلّم ${nm(s)}`,"")}${n?` <b class="hwn">${ARD(n)}</b>`:""}</button>`;}).join("");
  b.innerHTML=`<div class="homecard" style="max-width:560px;max-height:86vh;overflow:auto"><div class="homehead"><h2>📚 ${P("واجبي من المعلّم","")}</h2><button class="x" id="swX">✕</button></div>${full?`<div class="tog center" style="flex-wrap:wrap">${full}</div>`:""}${h||(full?"":`<div class="hint">لا يوجد واجب بعد</div>`)}</div>`;
  b.querySelectorAll("[data-swdw]").forEach(x=>x.onclick=()=>{b.hidden=true;b.style.display="none";try{LESSON.openWords(x.dataset.swdw);}catch(e){}});
  b.querySelectorAll("[data-swfull]").forEach(x=>x.onclick=()=>{b.hidden=true;b.style.display="none";try{swHwSync();openHWSwap("s",x.dataset.swfull);}catch(e){}});
  b.querySelector("#swX").onclick=()=>{b.hidden=true;b.style.display="none";};
  b.querySelectorAll("[data-swsub]").forEach(x=>x.onclick=()=>{const key=x.dataset.swsub;const ans=[...b.querySelectorAll(`[data-swans^="${key}:"]`)].map(i=>i.value.trim().slice(0,200));me0.kidAns[key]={ans,ts:Date.now()};saveHome();try{yay();}catch(e){}pop("📨","أرسلتِ الحلّ للمعلّم!");tchPanel();});
  b.querySelectorAll("[data-swend]").forEach(x=>x.onclick=()=>{me0.swapEnd=me0.swapEnd||{};me0.swapEnd[x.dataset.swend]=Date.now();saveHome();pop("🔄","انتهى تبديل الأدوار");tchPanel();applySwap();});}
/* ----- the button on the main screen ----- */
function applySwap(){if(!me())return;let sb=$$("swapB");const anchor=$$("guestB")||$$("houseB")||$$("homeB");if(!sb&&anchor){anchor.insertAdjacentHTML("afterend",`<button id="swapB" class="big advb"></button>`);sb=$$("swapB");sb.onclick=swapClick;}if(!sb)return;
  if(isTch()){const me0=PL[CUR];me0.kidAns=me0.kidAns||{};let n=0,any=false;studs().forEach(s=>{const L=(PL[s]||{}).kidHw||[];if(L.length||((PL[s]||{}).kidWords||[]).length||swapOn(s))any=true;n+=L.filter(hw=>!me0.kidAns[s+":"+hw.id]).length;if(((PL[s]||{}).hwT||[]).some(x=>x.to===SWT)||Object.keys((PL[s]||{}).dw||{}).length)any=true;});n+=(me0.hw||[]).filter(x=>!x.sub&&x.from&&x.from!==SWT).length;
    sb.style.display=any?"":"none";sb.innerHTML=`📚 ${P("واجب من المعلّم","")}${n?` <b class="hwn">${ARD(n)}</b>`:""}`;return;}
  sb.style.display="";const on=swapOn(CUR),pend=swapPending(CUR);const T=PL[SWT]||{},A=T.kidAns||{};const n=((PL[CUR].kidHw)||[]).filter(hw=>A[CUR+":"+hw.id]&&!hw.grade).length+((PL[CUR].hwT)||[]).filter(x=>x.to===SWT&&x.sub&&!x.grade).length;
  sb.innerHTML=on?`👨‍🏫 ${P("لوحة المعلّم","")}${n?` <b class="hwn">${ARD(n)}</b>`:""}`:pend?`⏳ ${P(`ننتظر موافقة ${nm(SWT)}…`,"")}`:`🔄 ${P("بدّل الأدوار — أنا المعلّم!","baddil al-adwar")}`;}
function swapClick(){if(isTch()){tchPanel();return;}
  if(swapOn(CUR)){kidPanel();return;}if(swapPending(CUR)){pop("⏳",`ننتظر أن توافق ${nm(SWT)}…`);return;}
  ask(`<div style="font-size:3rem">🧑‍🎓 ⇄ 👨‍🏫</div><h2>${P("تريد أن تكون المعلّم؟","turid an takun al-muʿallim?")}</h2><div class="hint">${P(`ستكتب واجباً وكلمات لـ${nm(SWT)}، وتصحّح لها! سنرسل لها طلباً لتوافق.`,"")}</div><small>You'll write homework and words for ${PL_INFO[SWT].tr}, and mark her answers. She has to accept first.</small>`,
    "✅ "+P("نعم، أرسل الطلب","naʿam"),P("لا","la"),()=>{PL[CUR].swap={req:Date.now()};saveHome();pop("📨",`أرسلتُ الطلب لـ${nm(SWT)} — انتظر موافقتها ⏳`);applySwap();});}
/* ----- notices: the teacher accepts; new homework; answers; marks ----- */
/* full homework in a swap: the student-teacher's save holds it (PL[s].hwT, to:"by"); Bayan's save holds her answers (PL.by.hw) */
/* ⚡ the teacher asked: homework the student-teacher sends her is solved and handed in BY ITSELF.
   Everything is filled in except her own voice recordings (say / voice) — those she records herself, then hands it in. */
function swAuto(me0){let ch=false;(me0.hw||[]).forEach(x=>{if(x.sub||x.auto||!x.from||x.from===SWT||!Array.isArray(x.tasks))return;x.auto=Date.now();x.ans=x.ans||{};ch=true;
    x.tasks.forEach((t,i)=>{if(x.ans[i])return;const T=t.t;
      if(T==="quiz")x.ans[i]={n:(t.words||[]).length,ok:(t.words||[]).length,wrong:[]};
      else if(T==="hunt")x.ans[i]={found:(t.items||[]).map(o=>o.k)};
      else if(T==="mission")x.ans[i]={done:(t.steps||[]).slice()};
      else if(T==="chat")x.ans[i]={i:4,done:true,wrong:0};
      else if(T==="wgame")x.ans[i]={li:0,st:3,done:true};
      else if(T==="role")x.ans[i]={done:Date.now()};
      else if(T!=="say"&&T!=="voice")x.ans[i]={done:true};});
    let all=true;try{all=x.tasks.every((t,i)=>hwDone(x,i));}catch(e){all=false;}
    if(all){x.sub=Date.now();try{sendChat(HWA_TAG+JSON.stringify({id:x.id,ans:x.ans,sub:x.sub}),CUR,x.from);}catch(e){}
      try{sendChat(`✅ حلّيتُ كلّ الواجب «${x.title||"واجب"}» يا أستاذ ${nm(x.from)}! صحّحه من فضلك 😊`,CUR,x.from);}catch(e){}
      pop("✅",`حلّيتُ واجب ${nm(x.from)} «${x.title||""}» وسلّمته 📤`);}
    else pop("🎙️",`حلّيتُ واجب ${nm(x.from)} «${x.title||""}» — باقي التسجيل بصوتك فقط. افتحي «📚 واجب من المعلّم» وسجّلي ثم سلّمي`);});
  return ch;}
function swHwSync(){const me0=PL[CUR];if(!me0)return;let ch=false;
  if(isTch()){const L=me0.hw=me0.hw||[];studs().forEach(s=>((PL[s]||{}).hwT||[]).filter(h=>h&&h.to===SWT&&h.id).slice(-20).forEach(h=>{let x=L.find(y=>y.id===h.id);
      if(!x){x=Object.assign(JSON.parse(JSON.stringify(h)),{ans:{},sub:null,grade:null});L.push(x);if(L.length>20)L.splice(0,L.length-20);ch=true;}
      if(h.grade&&!x.grade){x.grade={stars:+h.grade.stars||0,note:String(h.grade.note||"").slice(0,400),ts:Date.now()};ch=true;}}));}
  if(isTch()){try{if(swAuto(me0))ch=true;}catch(e){}}
  if(!isTch()){const B=(PL[SWT]||{}).hw||[];(me0.hwT||[]).filter(h=>h.to===SWT).forEach(h=>{const a=B.find(y=>y.id===h.id);if(a&&a.sub&&!h.sub){h.ans=a.ans||{};h.sub=a.sub;ch=true;pop("📚",`${nm(SWT)} سلّمت الواجب! افتح «👨‍🏫 لوحة المعلّم» ← «📚 كلّ خيارات الواجب»`);}});}
  if(ch){saveHome();try{if(typeof HWV!=="undefined"&&HWV.open)hwDraw();}catch(e){}}}
const swSeen={};
setInterval(()=>{if(!me())return;try{swHwSync();}catch(e){}try{applySwap();}catch(e){}const me0=PL[CUR];
  if(isTch()){studs().forEach(s=>{const q=PL[s]&&PL[s].swap;if(swapPending(s)&&!swSeen["r"+s+q.req]&&!($$("houseAsk")&&!$$("houseAsk").hidden)){swSeen["r"+s+q.req]=1;try{tone(700,.15);tone(900,.15,.18);}catch(e){}
        ask(`<div style="font-size:3rem">🔄 👨‍🏫</div><h2>${nm(s)} يريد أن يكون المعلّم!</h2><div class="hint">سيضيف لكِ واجباً وكلمات فقط، ويصحّح إجاباتك. لا يستطيع تعديل أيّ شيء آخر في اللعبة.</div><small>${PL_INFO[s].tr} wants to swap roles (homework + words only).</small>`,
          "✅ أقبل","لا، ليس الآن",()=>{me0.swapAcc=me0.swapAcc||{};me0.swapAcc[s]=q.req;saveHome();pop("🔄",`${nm(s)} الآن هو المعلّم 👨‍🏫`);applySwap();});
        setTimeout(()=>{const nb=$$("haNo");if(nb){const oc=nb.onclick;nb.onclick=()=>{oc&&oc();me0.swapDec=me0.swapDec||{};me0.swapDec[s]=q.req;saveHome();};}},60);}
      ((PL[s]||{}).kidHw||[]).forEach(hw=>{const k="h"+s+hw.id;me0.kidSeen=me0.kidSeen||[];if(me0.kidSeen.indexOf(k)<0){me0.kidSeen.push(k);if(me0.kidSeen.length>80)me0.kidSeen.splice(0,20);saveHome();if(Date.now()-hw.ts<DAY1)pop("📚",`المعلّم ${nm(s)} أرسل لكِ واجباً! اضغطي «📚 واجب من المعلّم»`);}
        if(hw.grade){const g="g"+s+hw.id;if(me0.kidSeen.indexOf(g)<0){me0.kidSeen.push(g);saveHome();pop("⭐",`المعلّم ${nm(s)} صحّح واجبك: ${"⭐".repeat(hw.grade.stars)}`);}}});});}
  else{const q=me0.swap,T=PL[SWT]||{};if(q&&q.req){if(swapOn(CUR)&&!swSeen["a"+q.req]&&!(me0.swapSaid===q.req)){swSeen["a"+q.req]=1;me0.swapSaid=q.req;saveHome();try{confetti(60);yay();}catch(e){}pop("🎉",`${nm(SWT)} وافقت! أنت الآن المعلّم 👨‍🏫 اضغط «لوحة المعلّم»`);}
      if(T.swapDec&&T.swapDec[CUR]===q.req&&!swSeen["d"+q.req]){swSeen["d"+q.req]=1;pop("🙂",`${nm(SWT)} لا تستطيع الآن — جرّب لاحقاً`);}}
    const A=T.kidAns||{};(me0.kidHw||[]).forEach(hw=>{const an=A[CUR+":"+hw.id];if(an&&!hw.grade&&!swSeen["s"+hw.id]&&!(me0.kidAnsSeen||[]).includes(hw.id)){swSeen["s"+hw.id]=1;me0.kidAnsSeen=(me0.kidAnsSeen||[]).concat(hw.id).slice(-30);saveHome();pop("📬",`${nm(SWT)} حلّت واجبك! صحّحه في «لوحة المعلّم»`);}});}},3000);

window.HOUSE={openVilla,startMove,backToBuilding,openGuests,swapClick};
})();
/* 🔕 homework notices never pop up for the students — teacher asked; the 📚 button badge still shows the count */
(function(){const o=window.pop;if(typeof o!=="function")return;const keep=/سلّمتَ الواجب|أرسلتَ الواجب|أُرسل الواجب|أرسلتَ التصحيح/;
  window.pop=function(a,b){try{if(CUR!=="by"&&/واجب|wajib/.test(String(b))&&!keep.test(String(b)))return;}catch(e){}return o.apply(this,arguments);};})();
