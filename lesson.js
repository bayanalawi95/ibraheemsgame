/* =====================================================================
   lesson.js — 📊 lesson report · 📖 words of the day · 🕵️📱🧩🧳 new homework types
   Loaded right after the main game script (uses its globals: PL, CUR, PL_INFO, saveHome, P, ar, esc, SB …).
   ===================================================================== */
var NEWHW={},NEWHW_FORM=null,NEWHW_KEEP=null,NEWHW_TASKS=null,statMiss=function(){},statOk=function(){};
(function(){
"use strict";
const $$=id=>document.getElementById(id);
const me=()=>(typeof CUR!=="undefined"&&CUR&&PL&&PL[CUR])?CUR:null;
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const say=t=>{try{window.ARSPEAK&&ARSPEAK.speakAr(t);}catch(e){}};
const beep=(ok)=>{try{if(ok){tone(900,.08);tone(1200,.1,.1);}else tone(240,.18);}catch(e){}};
const G2=(m,f)=>CUR==="by"?f:m;
const nm=()=>(PL_INFO[CUR]||{}).name||"";
/* Arabic normalising (same idea as the game's speech matching) */
const AN=t=>String(t||"").replace(/[\u064B-\u0652\u0670\u0640]/g,"").replace(/[أإآٱ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي").replace(/[^\u0621-\u064A ]/g," ").replace(/\s+/g," ").trim();
const AW=w=>AN(w).replace(/^(و|ف|ب|ل)?(ال)/,"");
/* Riyadh date / time */
const DAY=(d)=>new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Riyadh",year:"numeric",month:"2-digit",day:"2-digit"}).format(d||new Date());
function RNOW(){const p={};new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Riyadh",hour:"2-digit",minute:"2-digit",weekday:"short",hour12:false}).formatToParts(new Date()).forEach(x=>p[x.type]=x.value);return {h:+p.hour%24,m:+p.minute,wd:p.weekday};}
const dayAr=d=>{try{return new Date(d+"T12:00:00").toLocaleDateString("ar",{weekday:"long",day:"numeric",month:"long"});}catch(e){return d;}};

/* ============================ 📈 TRACKER ============================ */
let dirty=false,lastInput=Date.now();["pointerdown","keydown","touchstart","wheel"].forEach(ev=>addEventListener(ev,()=>{lastInput=Date.now();},{passive:true,capture:true}));
function sday(k){k=k||me();if(!k)return null;const p=PL[k];p.stat=p.stat||{};const S2=p.stat,d=DAY();
  if(!S2[d]){S2[d]={t:{},m:[],w:{},ok:{},wok:{}};const ks=Object.keys(S2).sort();while(ks.length>14)delete S2[ks.shift()];}return S2[d];}
statMiss=function(kind,x,n){const d=sday();if(!d)return;d.m.push({k:kind,x:String(x==null?"":x).slice(0,90),n:n||1,t:Date.now()});if(d.m.length>250)d.m.splice(0,d.m.length-250);dirty=true;};
statOk=function(kind){const d=sday();if(!d)return;d.ok[kind]=(d.ok[kind]||0)+1;dirty=true;};
window.statMiss=statMiss;window.statOk=statOk;
function statWok(arw){const d=sday();if(!d)return;d.wok[arw]=(d.wok[arw]||0)+1;dirty=true;}
const ROUTE_AR={"DriveAnywhere/QiyadaHurra":"🚗 القيادة الحرّة","Work/Amal":"🏢 الذهاب إلى العمل","Taxi/Taksi":"🚕 مشهد التاكسي","Uber/UberAlRiyadh":"🚙 أوبر","Travel/Fanadiq":"🏨 حجز الفندق","Home/HajzShaqqa":"🏠 حجز شقّة",
  "TV/AkhbarWaTaqs":"📺 الأخبار والطقس","Shop/Kashir":"🧾 الكاشير","Shop/Matjari":"🏪 متجري","Phone/Mukalama":"📞 المكالمات","Errands/Mishwar":"🛍️ المشاوير","Report/Taqrir":"📝 تقرير الدرس","Games/Hurub":"🏃 لعبة الهروب","Games/Imsak":"🎯 لعبة الإمساك",
  "Games/Harakat":"🤸 الحركات","Games/Ajala":"🎡 العجلة","Home/Raqam":"🔢 رقم الشقّة","Life/Munasaba":"🎉 مناسبة","Life/WasfatAlJadda":"🍲 وصفة الجدّة","Life/Tawari":"🚨 الطوارئ","Homework/Wajibat":"📚 الواجبات","Home/Shaqqati":"🏠 شقّتي",
  "Building/Misad":"🛗 المصعد","Building/Ziyara":"🚪 زيارة الجيران","Main/Imara":"🏢 العمارة (اللعبة الرئيسية)","Life/Rukhsa":"🪪 اختبار رخصة القيادة","Words/Kalimat":"📖 كلمات اليوم","Home/Bayti":"🏡 بيتي (الفيلا)","Home/Duyuf":"☕ الضيوف في المجلس","Homework/mission":"🕵️ واجب: مهمّة سرّية","Homework/chat":"📱 واجب: رسائل الشخصيات",
  "Homework/wgame":"🧩 واجب: ألعاب الكلمات","Homework/bag":"🧳 واجب: القائمة والحقيبة","Homework/quiz":"🧩 واجب: اختبار كلمات","Homework/say":"🎤 واجب: جمل بصوته","Homework/voice":"🎙️ واجب: رسالة صوتية","Homework/hunt":"🔍 واجب: صيد اللوحات","Homework/role":"🎭 واجب: مهمّة تمثيل",
  "Places/Matar":"✈️ المطار","Places/Masjid":"🕌 المسجد","Places/Iyada":"🏥 العيادة","Places/Saydaliyya":"💊 الصيدليّة","Places/Hallaq":"💈 الحلّاق","Places/Matam":"🍽️ المطعم","Places/Souq":"🛒 السوق","Places/Shati":"🏖️ الشاطئ","Places/HadiqatAlMarah":"🌳 حديقة المرح",
  "Places/MetroAlRiyadh":"🚇 المترو","Places/Funduq":"🏨 الفندق","Places/Tayyara":"✈️ الطائرة","Places/SalatAlWusul":"🛬 صالة الوصول","Places/Amal":"🏢 العمل","Places/Mall":"🛍️ المول","Places/Bareed":"📮 البريد","Places/HadiqatAlHayawan":"🦁 حديقة الحيوان","Places/Barr":"🏜️ البرّ","Places/Boulevard":"🎡 البوليفارد"};
const routeAr=r=>ROUTE_AR[r]||("🎮 "+r.replace(/^[^/]*\//,""));
function curRoute(){let r="";try{r=window.__route?window.__route():"";}catch(e){}if(!r)r="Main/Imara";
  if(r==="Homework/Wajibat"&&typeof HWV!=="undefined"&&HWV.view==="task"){try{const x=(PL[CUR].hw||[]).find(y=>y.id===HWV.id);const t=x&&x.tasks[HWV.ti];if(t)r="Homework/"+t.t;}catch(e){}}return r;}
setInterval(()=>{if(!me()||document.visibilityState!=="visible"||Date.now()-lastInput>120000)return;if($$("login")&&$$("login").offsetParent)return;
  const d=sday();if(!d)return;const r=curRoute();d.t[r]=(d.t[r]||0)+5;d.first=d.first||Date.now();d.last=Date.now();dirty=true;},5000);
setInterval(()=>{if(dirty&&me()){dirty=false;try{saveHome();}catch(e){}}},45000);
addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden"&&dirty&&me()){dirty=false;try{saveHome();}catch(e){}}});
/* 🗣️ what the microphone heard, and how well each sentence went */
window.__arHeard=alts=>{const d=sday();if(!d||!alts||!alts[0])return;AN(alts[0]).split(" ").filter(w=>w.length>1).forEach(w=>{d.w[w]=(d.w[w]||0)+1;});
  const ks=Object.keys(d.w);if(ks.length>450){ks.sort((a,b)=>d.w[a]-d.w[b]).slice(0,ks.length-450).forEach(k=>delete d.w[k]);}dirty=true;};
let SG=null;function sgFlush(){if(!SG)return;const g=SG;SG=null;clearTimeout(g.to);if(g.best<.45)statMiss("say",g.tg);else statOk("say");}
window.__arScored=(target,sc)=>{const now=Date.now();if(!SG||now-SG.t>1500){sgFlush();SG={t:now,best:sc,tg:target};}else if(sc>SG.best){SG.best=sc;SG.tg=target;}SG.t=now;clearTimeout(SG.to);SG.to=setTimeout(sgFlush,1600);};
/* 🎮 game events (drive.js / places3d.js) */
window.__gameEv=(k,d)=>{d=d||{};if(k==="dirwrong")statMiss("dir",d.want||"");else if(k==="dlwrong")statMiss("deliver",d.q||"");else if(k==="taxiwrong")statMiss("taxi",`أراد ${d.want} — ذهب إلى ${d.got}`);else if(k==="redwalk")statMiss("redwalk","");else if(k==="radiowrong")statMiss("radio",d.q||"");else statOk(k);missionCheck(k,d);};
try{const ro=ROADDRIVE.open;ROADDRIVE.open=function(o){const od=o&&o.onDone;if(o)o.onDone=function(r){try{if(r){if(r.reds)statMiss("red","",r.reds);if(r.hits)statMiss("hit","",r.hits);if(r.noSig)statMiss("nosig","",r.noSig);}}catch(e){}return od&&od.apply(this,arguments);};return ro.apply(this,arguments);};}catch(e){}
try{const _la=logAct;logAct=function(kind,data,k){const r=_la.apply(this,arguments);try{if(!k||k===CUR)missionCheck("log",{kind,data:data||{}});}catch(e){}return r;};}catch(e){}
try{const _gp=goPlace3D;goPlace3D=function(k){try{missionCheck("visit",{k});}catch(e){}return _gp.apply(this,arguments);};}catch(e){}
try{const _lo=licOpen,_lc=licClose;licOpen=function(){window.__routeX="Life/Rukhsa";return _lo.apply(this,arguments);};licClose=function(){window.__routeX=null;return _lc.apply(this,arguments);};setTimeout(()=>{const lb=$$("licB");if(lb)lb.onclick=licOpen;},500);}catch(e){}

/* ============================ 🕵️ SECRET CITY MISSION ============================ */
const PLC=[["masjid","🕌","المسجد"],["airport","✈️","المطار"],["beach","🏖️","الشاطئ"],["park","🌳","حديقة المرح"],["barber","💈","الحلّاق"],["doctor","🏥","العيادة"],["pharmacy","💊","الصيدليّة"],["restaurant","🍽️","المطعم"],["hotel","🏨","الفندق"],["metro","🚇","مترو الرياض"]];
const MSTEPS={cat:{e:"🐱",ar:"انزل من السيّارة وربِّت على قطّة في الشارع",en:"Get out of the car and pet a cat",ev:"cat"},
  taxi:{e:"🚕",ar:"اضغط «تاكسي» وأوصل راكباً إلى المكان الذي يريده",en:"Be a taxi driver and take a passenger where they want",ev:"taxi"},
  camp:{e:"⛺",ar:"اخرج من المدينة إلى الصحراء ووصِّل السيّارة إلى المخيّم",en:"Drive out to the desert camp",ev:"camp"},
  zebra:{e:"🚶",ar:"امشِ على ممرّ المشاة عندما يكون الرجل أخضر",en:"Walk over a zebra crossing on the green man",ev:"zebra"},
  flight:{e:"✈️",ar:"سافر بالطائرة واهبط في مدينة أخرى",en:"Fly the plane and land in another city",ev:"flight"},
  licence:{e:"🪪",ar:"انجح في اختبار رخصة القيادة",en:"Pass the driving licence test",log:"licence"},
  emerg:{e:"🚑",ar:"اضغط «طوارئ» وأنقذ شخصاً بسيّارة الإسعاف أو الإطفاء",en:"Press Emergency and save someone with the ambulance or fire truck",ev:"emergency"},
  radio:{e:"📻",ar:"شغّل الراديو في السيّارة وأجب عن سؤال المذيع",en:"Turn on the car radio and answer the presenter's question",ev:"radio"},
  dhub:{e:"🦎",ar:"اذهب إلى الصحراء، انزل من السيّارة وابحث عن ضَبّ",en:"In the desert, get out of the car and find a dhub lizard",ev:"dhub"},
  guests:{e:"☕",ar:"استقبل الضيوف في المجلس وقدّم لهم القهوة والتمر",en:"Welcome guests in the majlis and serve coffee and dates",log:"guests"}};
PLC.forEach(([k,e,a])=>MSTEPS["p_"+k]={e,ar:`اذهب إلى ${a} واركن في موقفه`,en:`Go to the ${k} and park there`,place:k});
function stepHit(st,kind,d){if(st.ev)return kind===st.ev;if(st.log)return kind==="log"&&d.kind===st.log;
  if(st.place)return (kind==="log"&&d.kind==="drive"&&((d.data||{}).ok||[]).includes(st.place))||(kind==="visit"&&d.k===st.place);return false;}
function missionCheck(kind,d){const k=me();if(!k)return;let ch=false;(PL[k].hw||[]).forEach(h=>{if(h.sub)return;h.ans=h.ans||{};h.tasks.forEach((t,i)=>{if(t.t!=="mission")return;const a=h.ans[i]=h.ans[i]||{};a.done=a.done||[];
  t.steps.forEach(sk=>{const st=MSTEPS[sk];if(!st||a.done.includes(sk))return;if(stepHit(st,kind,d)){a.done.push(sk);ch=true;setTimeout(()=>{try{pop("🕵️",`✅ ${st.e} ${st.ar}`);addStars(1);}catch(e){}},600);}});});});
  if(ch){try{saveHome();hwBadge();}catch(e){}}}
NEWHW.mission={lbl:t=>["🕵️","مهمّة سرّية في المدينة",`${ar(t.steps.length)} خطوات`],done:(t,a)=>(a.done||[]).length>=t.steps.length,
  html:(t,a)=>{const D=a.done||[];return `<div style="background:linear-gradient(135deg,#263238,#37474f);color:#fff;border-radius:16px;padding:12px;text-align:center"><div style="font-size:2.4rem">🕵️‍♂️📜</div>
      <b style="font-size:1.25rem">${P("مهمّة سرّية!","muhimma sirriyya!")}</b><div style="opacity:.85;font-size:.9rem">${P("اقرأ التعليمات ونفّذها في المدينة. اللعبة تعرف متى تنجح! 😉","")}<br><small>Read each order and do it in the city — the game ticks it off by itself.</small></div></div>
    ${t.steps.map((sk,i)=>{const st=MSTEPS[sk]||{e:"❓",ar:sk,en:""},ok=D.includes(sk);return `<div class="hwrow" style="display:flex;align-items:center;gap:8px;${ok?"background:#e8f5e9":""}"><span style="font-size:1.7rem">${ok?"✅":st.e}</span>
      <span style="flex:1"><span class="ar" style="${ok?"text-decoration:line-through;opacity:.6":""}">${ar(i+1)}. ${esc(st.ar)}</span><small class="mEn" style="display:none;color:#607d8b"><br>${esc(st.en)}</small></span>
      <button data-spk="${esc(st.ar)}" style="border:0;border-radius:10px;padding:6px 9px;cursor:pointer">🔊</button><button class="mHelp" style="border:0;border-radius:10px;padding:6px 9px;cursor:pointer">❓</button></div>`;}).join("")}
    ${D.length>=t.steps.length?`<div class="win center">🎉 ${P("أنجزتَ المهمّة السرّية! أنت عميل ممتاز 🕶️","anjazta al-muhimma!")}</div>`:`<div class="tog center"><button class="big huge" id="mGo">🚗 ${P("انطلق إلى المدينة","intaliq")}</button></div>`}`;},
  bind:(o,t,a)=>{o.querySelectorAll(".mHelp").forEach(b=>b.onclick=()=>{const e=b.parentNode.querySelector(".mEn");if(e)e.style.display=e.style.display==="none"?"inline":"none";});
    const g=o.querySelector("#mGo");if(g)g.onclick=()=>{closeHW();startFreeDrive();};},
  report:(t,a)=>`<div class="win">${t.steps.map(sk=>`${(a&&a.done||[]).includes(sk)?"✅":"⬜"} ${(MSTEPS[sk]||{}).e||""} ${esc((MSTEPS[sk]||{}).ar||sk)}`).join("<br>")}</div>`};

/* ============================ 📱 MESSAGES FROM THE CHARACTERS ============================ */
const W=(npc,ok,bad,why)=>({npc,ok,bad,why});
const CHAT=[
  {who:["💂","أبو سعد — حارس العمارة"],end:"📦 أخذتَ الصندوق… ماذا في داخله؟ تابع في الواجب القادم!",m:N=>[
    W(`السلام عليكم يا ${N}! 👋`,"وعليكم السلام يا أبو سعد!","تصبح على خير 🌙","😄 لكنّنا في الصباح يا بطل!"),
    W("وصل لك صندوق كبير 📦 عند باب العمارة. هل تنتظر شيئاً؟","لا، لا أنتظر شيئاً! 😮","أنا جوعان 🍔","🤔 وما علاقة الجوع بالصندوق؟"),
    W("غريب! الصندوق ثقيل، ومكتوب عليه: «افتحه في الطابق العاشر» 🔟","سآتي الآن لآخذه","الطابق العاشر في البحر؟ 🌊","😂 لا! في عمارتنا طبعاً!"),
    W("ممتاز. أنا أنتظرك عند المصعد 🛗","شكراً يا أبو سعد! 🙏","لا أحبّ المصاعد","😅 لكنّ عمارتنا كلّها مصاعد!")]},
  {who:["🧕","أمّ خالد — الجارة"],end:"🏜️ الخريطة تقول: الصحراء… تابع في الواجب القادم!",m:N=>[
    W(`صباح الخير يا ${N}! سمعتُ أنّ عندك صندوقاً غريباً 📦`,"صباح النور! نعم، صندوق ثقيل","مساء الخير","😄 الآن صباح يا حبيبي!"),
    W("هل فتحته؟ ماذا وجدتَ فيه؟","وجدتُ خريطة ومفتاحاً 🗺️🔑","وجدتُ فيلاً 🐘","😮 فيل في صندوق؟! انظر مرّة ثانية!"),
    W("خريطة؟! ماذا عليها؟","عليها جمل ونخلة 🐪🌴","عليها بيتزا 🍕","😂 بيتزا على خريطة؟ مضحك!"),
    W("جمل ونخلة… هذا يعني الصحراء! 🏜️ اذهب إليها بالسيّارة","فكرة رائعة! سأذهب","لا أعرف القيادة","🚗 لكنّك سائق ممتاز!")]},
  {who:["👳","أبو ناصر — راعي الإبل"],end:"✈️ السرّ عند الكابتن… تابع في الواجب القادم!",m:N=>[
    W("أهلاً وسهلاً في المخيّم! أنا أبو ناصر، راعي الإبل 🐪","أهلاً يا أبو ناصر! تشرّفنا","أنا جمل 🐪","😂 لا، أنت إنسان!"),
    W("هل تريد قهوة أو حليب إبل؟ ☕🥛","حليب إبل من فضلك","أريد آيس كريم 🍦","😄 لا يوجد آيس كريم في الصحراء!"),
    W("تفضّل! ماذا تفعل هنا؟","أبحث عن كنز. عندي خريطة ومفتاح 🗝️","أنا نائم 😴","😴 لكنّك تكلّمني!"),
    W("الكنز؟ سمعتُ أنّ الكابتن في المطار يعرف السرّ ✈️","سأذهب إلى المطار","المطار تحت الماء","🌊 لا، المطار في المدينة!")]},
  {who:["🧑‍✈️","الكابتن"],end:"🎫 معك بطاقة الصعود… تابع في الواجب القادم!",m:N=>[
    W(`مرحباً يا ${N}! أبو ناصر قال لي إنّك تبحث عن كنز 😃`,"نعم يا كابتن! هل تعرف أين هو؟","لا، أبحث عن حذائي 👟","👟 حذاؤك؟ لكنّ أبو ناصر قال كنز!"),
    W("الكنز في مدينة بعيدة. لكن أوّلاً: ما لون الطائرة؟","لونها أبيض ✈️","لونها أخضر مثل الضفدع 🐸","😂 لا! طائرتنا ليست ضفدعاً!"),
    W("صحيح! متى تريد أن تسافر؟","غداً في الصباح 🌅","أمس","⏰ لا يمكننا السفر أمس!"),
    W("ممتاز. خذ بطاقة الصعود 🎫 وانتظرني عند البوّابة","شكراً يا كابتن! أنا متحمّس","لا أريد السفر","🤔 لكنّ الكنز ينتظرك!")]},
  {who:["💁‍♀️","موظّفة الفندق"],end:"🔑 الغرفة ٣٠٧… تابع في الواجب القادم!",m:N=>[
    W("أهلاً بك في فندق القمر 🌙! الكابتن ترك لك رسالة","أهلاً! ماذا قال الكابتن؟","أنا لا أحبّ القمر","🌙 لكنّ القمر جميل!"),
    W("قال: «افتح الغرفة رقم ٣٠٧ بالمفتاح» 🔑","في أيّ طابق الغرفة؟","أين الصحراء؟","🏜️ لا، نحن الآن في الفندق!"),
    W("في الطابق الثالث. المصعد هناك 🛗","حسناً، شكراً جزيلاً!","سأطير إلى الطابق الثالث 🦅","😂 لا تطِر! اركب المصعد.")]},
  {who:["💂","أبو سعد — حارس العمارة"],end:"🏆 انتهت المغامرة! أنت بطل العمارة.",m:N=>[
    W(`${N}! ماذا وجدتَ في الغرفة ٣٠٧؟ 😮`,"وجدتُ صندوقاً صغيراً فيه ذهب ✨","وجدتُ سريراً فقط 🛏️","🛏️ انظر تحت السرير!"),
    W("ذهب؟! ماذا ستفعل به؟","سأشتري هدايا لعائلتي وأصدقائي 🎁","سآكله 😋","😂 الذهب لا يُؤكل!"),
    W("ما أجملك! أنت بطل العمارة 🏆","شكراً يا أبو سعد! كانت مغامرة رائعة","أنا تعبان، تصبح على خير","😄 انتظر، لم ننتهِ بعد!")]}];
function chatMsgs(t){const c=CHAT[t.ch%CHAT.length];return c.m(nm());}
NEWHW.chat={lbl:t=>["📱","رسائل من "+(CHAT[t.ch%CHAT.length].who[1]),`الحلقة ${ar(t.ch%CHAT.length+1)} من ${ar(CHAT.length)}`],done:(t,a)=>!!a.done,
  html:()=>`<div id="chatBox"></div>`,
  bind:(o,t,a,x)=>{const box=o.querySelector("#chatBox"),c=CHAT[t.ch%CHAT.length],M=chatMsgs(t);a.i=a.i||0;a.wrong=a.wrong||0;let tmp=null,typing=false,opts=null;
    const bub=(txt,mine,cls)=>`<div style="display:flex;justify-content:${mine?"flex-start":"flex-end"};margin:5px 0"><div class="${cls||""}" style="max-width:78%;padding:8px 11px;border-radius:14px;${mine?"background:#dcf8c6;border-top-right-radius:4px":"background:#fff;border-top-left-radius:4px"};box-shadow:0 1px 2px #0002;font-weight:700;font-size:1.05rem;line-height:1.6;${cls==="bad"?"opacity:.7;text-decoration:line-through":""}">${txt}${!mine?` <button data-spk="${esc(txt.replace(/<[^>]+>/g,""))}" style="border:0;background:none;cursor:pointer">🔊</button>`:""}</div></div>`;
    function draw(){let h="";for(let k=0;k<a.i&&k<M.length;k++){h+=bub(esc(M[k].npc),false)+bub(esc(M[k].ok),true);}
      if(!a.done&&a.i<M.length){if(typing)h+=`<div style="text-align:end;color:#607d8b;font-size:.9rem;margin:4px">${esc(c.who[1].split(" — ")[0])} يكتب… ✍️</div>`;else{h+=bub(esc(M[a.i].npc),false);if(tmp)h+=bub(esc(tmp[0]),true,"bad")+bub(esc(tmp[1]),false);}}
      if(a.done)h+=`<div class="win center" style="margin-top:8px">${esc(c.end)}</div>`;
      if(!opts&&!a.done&&a.i<M.length)opts=shuffle([[M[a.i].ok,1],[M[a.i].bad,0]]);
      box.innerHTML=`<div style="max-width:430px;margin:0 auto;border-radius:22px;overflow:hidden;border:6px solid #263238;background:#ece5dd">
        <div style="background:#075e54;color:#fff;padding:8px 12px;display:flex;align-items:center;gap:8px"><span style="font-size:1.7rem;background:#fff2;border-radius:50%;width:40px;height:40px;display:flex;align-items:center;justify-content:center">${c.who[0]}</span><b>${esc(c.who[1])}</b><small style="margin-inline-start:auto;opacity:.8">${typing?"يكتب…":"متّصل الآن"}</small></div>
        <div id="chatLog" style="padding:8px 10px;max-height:330px;overflow:auto;direction:rtl">${h}</div>
        ${!a.done&&!typing&&a.i<M.length?`<div style="background:#f0f0f0;padding:8px;display:grid;gap:6px">${opts.map((p,k)=>`<button data-cr="${k}" style="border:0;border-radius:18px;padding:9px 12px;background:#fff;font:inherit;font-weight:800;cursor:pointer;text-align:start;box-shadow:0 1px 3px #0002">💬 ${esc(p[0])}</button>`).join("")}</div>`:""}</div>
        <div class="hint center" style="margin-top:6px"><small>${P("اقرأ الرسالة واختر الردّ المناسب 📩","")} · Read the message and pick the right reply</small></div>`;
      const lg=box.querySelector("#chatLog");if(lg)lg.scrollTop=lg.scrollHeight;
      box.querySelectorAll("[data-spk]").forEach(b=>b.onclick=()=>say(b.dataset.spk));
      box.querySelectorAll("[data-cr]").forEach(b=>b.onclick=()=>{const p=opts[+b.dataset.cr];
        if(p[1]){beep(1);tmp=null;opts=null;a.i++;try{saveHome();}catch(e){}if(a.i>=M.length){a.done=true;try{addStars(3);yay();confetti(50);saveHome();hwBadge();}catch(e){}draw();return;}
          typing=true;draw();setTimeout(()=>{typing=false;draw();say(M[a.i].npc);},900);}
        else{beep(0);a.wrong++;statMiss("chat",p[0]);tmp=[p[0],M[a.i].why];draw();}});}
    draw();if(!a.done&&a.i<M.length)setTimeout(()=>say(M[a.i].npc),300);},
  report:(t,a)=>`<div class="win">${a&&a.done?"✅ "+P("أنهى المحادثة","")+"":"⬜ "+ar((a&&a.i)||0)+" / "+ar(chatMsgs(t).length)} · ❌ ${ar((a&&a.wrong)||0)} ${P("ردود خاطئة","")}</div>`};

/* ============================ 🧩 WORD GAMES (today's words) ============================ */
function wordsFromText(txt){return String(txt||"").split("\n").map(l=>l.trim()).filter(Boolean).map(l=>{const p=l.split("|").map(x=>x.trim());let a=p[0]||"",e="";const m=a.match(/^(\S+)\s+(.+)$/);if(m&&/\p{Extended_Pictographic}/u.test(m[1])){e=m[1];a=m[2];}
  return {e,ar:a,tr:p.length>2?p[1]:"",en:p.length>2?p[2]:(p[1]||"")};}).filter(w=>w.ar);}
const wordsToText=L=>(L||[]).map(w=>`${w.e?w.e+" ":""}${w.ar} | ${w.tr||""} | ${w.en||""}`).join("\n");
const letters=w=>Array.from(String(w).replace(/[\u064B-\u0652\u0670\u0640]/g,"").trim().replace(/\s+/g," "));
/* mount the three mini games in a box. a = saved progress {st,...}; onSave() after each change; onEnd() when all done */
function wgMount(box,words,a,onSave,onEnd){words=words.slice(0,6);a.st=a.st||0;let sel=null,M=null,li=a.li||0,pos=0,rnd=0,score=0,falling=null;
  const save=()=>{try{onSave&&onSave();}catch(e){}};const head=(n,t2,en)=>`<div style="display:flex;justify-content:center;gap:6px;margin-bottom:6px">${["🃏","🔤","🎯"].map((e,k)=>`<span style="padding:3px 10px;border-radius:10px;background:${k<a.st?"#c8e6c9":k===a.st?"#fff59d":"#eceff1"}">${k<a.st?"✅":e}</span>`).join("")}</div><h3 style="margin:4px 0">${t2}</h3><div class="hint center"><small>${en}</small></div>`;
  const card=(w)=>`${w.e?`<div style="font-size:2rem">${w.e}</div>`:""}<div style="font-size:.95rem;color:#37474f">${esc(w.en||"")}</div>`;
  function draw(){
    if(a.st===0){/* 🃏 match the Arabic word with its picture/meaning */
      if(!M)M=shuffle(words.flatMap((w,i)=>[{i,ty:"a"},{i,ty:"m"}])).map(c=>Object.assign(c,{ok:false}));
      box.innerHTML=head(0,"🃏 "+P("طابِق الكلمة مع معناها","tabiq al-kalima"),"Match each Arabic word with its meaning")+`<div style="display:grid;grid-template-columns:repeat(${words.length>4?4:3},1fr);gap:8px">${M.map((c,k)=>`<button data-mc="${k}" style="min-height:84px;border-radius:14px;border:3px solid ${c.ok?"#43a047":sel===k?"#1e88e5":"#cfd8dc"};background:${c.ok?"#e8f5e9":"#fff"};font:inherit;font-weight:900;cursor:pointer;font-size:${c.ty==="a"?"1.35rem":"1rem"}">${c.ty==="a"?esc(words[c.i].ar):card(words[c.i])}</button>`).join("")}</div>`;
      box.querySelectorAll("[data-mc]").forEach(b=>b.onclick=()=>{const k=+b.dataset.mc,c=M[k];if(c.ok)return;if(c.ty==="a")say(words[c.i].ar);if(sel==null){sel=k;draw();return;}if(sel===k){sel=null;draw();return;}
        const c0=M[sel];if(c0.i===c.i&&c0.ty!==c.ty){c0.ok=c.ok=true;beep(1);statWok(AW(words[c.i].ar));sel=null;if(M.every(x=>x.ok)){a.st=1;save();setTimeout(draw,600);}draw();}
        else{beep(0);statMiss("word",words[(c0.ty==="a"?c0:c).i].ar);b.style.borderColor="#e53935";const s0=sel;sel=null;setTimeout(draw,450);}});}
    else if(a.st===1){/* 🔤 build the word from its letters */
      const L2=words.filter(w=>letters(w.ar).length<=11).slice(0,4);if(!L2.length){a.st=2;save();draw();return;}if(li>=L2.length){a.st=2;a.li=0;save();draw();return;}
      const w=L2[li],ls=letters(w.ar);if(!M||M.w!==w){M={w,tiles:shuffle(ls.map((ch,k)=>({ch,k,used:false})))};pos=0;}
      box.innerHTML=head(1,"🔤 "+P("رتّب الحروف لتكتب الكلمة","rattib al-huruf"),`Tap the letters in order · word ${li+1} of ${L2.length}`)+`<div class="center" style="text-align:center">${card(w)}<button data-spk="${esc(w.ar)}" style="border:0;border-radius:10px;padding:5px 10px;cursor:pointer;margin:4px">🔊</button>
        <div style="font-size:2.1rem;font-weight:900;min-height:52px;letter-spacing:2px;color:#1a237e;direction:rtl">${esc(ls.slice(0,pos).join(""))}<span style="color:#cfd8dc">${ls.slice(pos).map(c=>c===" "?"  ":"_").join("")}</span></div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;direction:rtl">${M.tiles.map((tl,k)=>`<button data-lt="${k}" ${tl.used?"disabled":""} style="width:52px;height:52px;border-radius:12px;border:3px solid #ffb300;background:${tl.used?"#eee":"#fff8e1"};font:inherit;font-size:1.6rem;font-weight:900;cursor:pointer;opacity:${tl.used?.3:1}">${tl.ch===" "?"<small style=\"font-size:.7rem\">مسافة<br>␣</small>":esc(tl.ch)}</button>`).join("")}</div></div>`;
      box.querySelectorAll("[data-spk]").forEach(b=>b.onclick=()=>say(b.dataset.spk));
      box.querySelectorAll("[data-lt]").forEach(b=>b.onclick=()=>{const tl=M.tiles[+b.dataset.lt];if(tl.used)return;if(tl.ch===ls[pos]){tl.used=true;pos++;beep(1);if(pos>=ls.length){statWok(AW(w.ar));say(w.ar);li++;a.li=li;save();setTimeout(()=>{M=null;draw();},800);}draw();}
        else{beep(0);statMiss("spell",w.ar);b.animate([{transform:"translateX(-6px)"},{transform:"translateX(6px)"},{transform:"none"}],{duration:280});}});}
    else if(a.st===2){/* 🎯 catch the falling word */
      const R=Math.min(6,Math.max(4,words.length));if(rnd>=R){a.st=3;save();draw();return;}
      const w=words[rnd%words.length],ch=shuffle([w].concat(shuffle(words.filter(x=>x!==w)).slice(0,2)));
      box.innerHTML=head(2,"🎯 "+P("أمسِك الكلمة الصحيحة قبل أن تسقط!","amsik al-kalima"),`Catch the right word before it falls! · ${rnd+1} / ${R}`)+`<div style="text-align:center;font-size:1.2rem;font-weight:900">${card(w)}</div>
        <div id="wgSky" style="position:relative;height:250px;border-radius:16px;background:linear-gradient(#bbdefb,#e3f2fd);overflow:hidden;margin-top:6px">${ch.map((x,k)=>`<button data-fw="${k}" style="position:absolute;top:-50px;left:${8+k*31}%;width:28%;padding:10px 4px;border-radius:14px;border:3px solid #fff;background:#ff8a65;color:#fff;font:inherit;font-size:1.3rem;font-weight:900;cursor:pointer;animation:wgfall ${5+k*.6}s linear ${k*.35}s forwards">${esc(x.ar)}</button>`).join("")}<div style="position:absolute;bottom:0;left:0;right:0;height:16px;background:#8d6e63"></div></div>`;
      let over=false;const fin=ok=>{if(over)return;over=true;clearTimeout(falling);if(ok){score++;beep(1);statWok(AW(w.ar));say(w.ar);}else{beep(0);statMiss("word",w.ar);}rnd++;setTimeout(draw,ok?500:900);};
      falling=setTimeout(()=>fin(false),7200);
      box.querySelectorAll("[data-fw]").forEach(b=>b.onclick=()=>{const x=ch[+b.dataset.fw];b.style.animationPlayState="paused";b.style.background=x===w?"#43a047":"#e53935";fin(x===w);});}
    else{box.innerHTML=`<div class="win center"><div style="font-size:3rem">🏆</div><b>${P("أكملتَ ألعاب الكلمات الثلاث!","akmalta alʿab al-kalimat!")}</b></div>`;if(!a.done){a.done=true;save();try{onEnd&&onEnd();}catch(e){}}}}
  draw();return ()=>clearTimeout(falling);}
if(!document.getElementById("wgCss")){const c=document.createElement("style");c.id="wgCss";c.textContent="@keyframes wgfall{to{top:200px}}";document.head.appendChild(c);}
NEWHW.wgame={lbl:t=>["🧩","ألعاب الكلمات",`${ar(t.words.length)} كلمات · 🃏🔤🎯`],done:(t,a)=>!!a.done,html:()=>`<div id="wgBox" style="text-align:center"></div>`,
  bind:(o,t,a)=>{wgMount(o.querySelector("#wgBox"),t.words,a,()=>{try{saveHome();hwBadge();}catch(e){}},()=>{try{addStars(3);yay();confetti(50);saveHome();hwBadge();}catch(e){}});},
  report:(t,a)=>`<div class="win">${a&&a.done?"✅ "+P("أكمل الألعاب الثلاث",""):"⬜ "+P("المرحلة","")+" "+ar(((a&&a.st)||0)+1)+" / ٣"}<br><small>${t.words.map(w=>esc(w.ar)).join(" · ")}</small></div>`};

/* ============================ 🧳 THE LIST AND THE BAG ============================ */
const BAGS={travel:{e:"🧳",ar:"حقيبة السفر",intro:"غداً سفر! ضع في الحقيبة ما في القائمة فقط ✈️",items:[["🪥","فرشاة أسنان","toothbrush"],["🕶️","نظّارة شمسيّة","sunglasses"],["🛂","جواز السفر","passport"],["👕","قميص","shirt"],["🩴","شبشب","flip-flops"],["📱","جوّال","phone"],["🔌","شاحن","charger"],["🧴","كريم شمس","sun cream"],["📚","كتاب","book"],["🧢","قبّعة","cap"],["🧦","جوارب","socks"],["🧸","دبدوب","teddy bear"]]},
  shop:{e:"🧺",ar:"سلّة التسوّق",intro:"أمّي أرسلت لك قائمة المشتريات 🛒 خذ ما فيها فقط!",items:[["🍎","تفّاح","apples"],["🥛","حليب","milk"],["🍞","خبز","bread"],["🥚","بيض","eggs"],["🧀","جبن","cheese"],["🍌","موز","bananas"],["🍚","رز","rice"],["🍗","دجاج","chicken"],["🥕","جزر","carrots"],["🍅","طماطم","tomatoes"],["💧","ماء","water"],["🍯","عسل","honey"]]},
  school:{e:"🎒",ar:"حقيبة المدرسة",intro:"جهّز حقيبة المدرسة لغد 📚 ضع ما في القائمة فقط",items:[["✏️","قلم رصاص","pencil"],["📏","مسطرة","ruler"],["📓","دفتر","notebook"],["🖍️","ألوان","crayons"],["✂️","مقصّ","scissors"],["🧮","آلة حاسبة","calculator"],["🍱","علبة الطعام","lunch box"],["🥤","قارورة ماء","water bottle"],["📘","كتاب","book"],["🎨","فرشاة رسم","paintbrush"],["🖊️","قلم","pen"],["📐","مثلّث","set square"]]},
  barr:{e:"🏕️",ar:"رحلة إلى البرّ",intro:"نذهب إلى البرّ مع العائلة 🏜️ ماذا نأخذ؟ اقرأ القائمة",items:[["⛺","خيمة","tent"],["🔦","مصباح","torch"],["🪵","حطب","firewood"],["☕","قهوة","coffee"],["🍉","بطّيخ","watermelon"],["🧊","ثلج","ice"],["🪁","طائرة ورقيّة","kite"],["🧥","جاكيت","jacket"],["🎲","ألعاب","games"],["🥾","حذاء مشي","hiking boots"],["🧯","طفّاية","fire extinguisher"],["🍫","شوكولاتة","chocolate"]]}};
function bagMount(box,t,a,onSave,onEnd){const B=BAGS[t.theme]||BAGS.travel,want=t.items.map(i=>B.items[i]).filter(Boolean);a.in=a.in||[];a.wrong=a.wrong||0;let showEn=false,msg="";
  const others=B.items.filter((_,i)=>!t.items.includes(i)),pool=a.pool||(a.pool=shuffle(t.items.concat(shuffle(B.items.map((_,i)=>i).filter(i=>!t.items.includes(i))).slice(0,Math.min(6,others.length)))));
  function draw(){const done=want.every(w=>a.in.includes(w[1]));
    box.innerHTML=`<div class="hint center">${esc(B.intro)}</div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:flex-start;justify-content:center">
        <div style="background:#fffde7;border:2px dashed #fbc02d;border-radius:12px;padding:10px 14px;min-width:170px;direction:rtl;text-align:right;box-shadow:2px 3px 0 #f9a82533">
          <b>📝 ${P("القائمة","al-qa'ima")}</b> <button id="bgSpk" style="border:0;background:none;cursor:pointer">🔊</button>
          ${want.map(w=>`<div style="font-size:1.25rem;font-weight:800;${a.in.includes(w[1])?"text-decoration:line-through;color:#9e9e9e":""}">${a.in.includes(w[1])?"✅":"▫️"} ${esc(w[1])}${showEn?` <small style="color:#607d8b">${esc(w[2])}</small>`:""}</div>`).join("")}
          <button id="bgEn" style="border:0;border-radius:8px;padding:3px 8px;margin-top:4px;cursor:pointer;font:inherit;font-size:.8rem">❓ English</button></div>
        <div style="text-align:center"><div style="font-size:4.2rem;line-height:1">${B.e}</div><div style="min-height:34px;font-size:1.6rem;max-width:180px">${a.in.map(n=>(B.items.find(x=>x[1]===n)||[""])[0]).join("")}</div><small>${esc(B.ar)}</small></div></div>
      <div style="display:grid;grid-template-columns:repeat(${pool.length>8?5:4},1fr);gap:8px;margin-top:10px">${pool.map(i=>{const it=B.items[i],inb=a.in.includes(it[1]);return `<button data-bi="${i}" ${inb||done?"disabled":""} style="font-size:2.3rem;padding:8px 0;border-radius:14px;border:3px solid #cfd8dc;background:${inb?"#eceff1":"#fff"};cursor:pointer;opacity:${inb?.25:1}">${it[0]}</button>`;}).join("")}</div>
      <div class="hint center" style="min-height:22px">${msg||`<small>${P("اقرأ القائمة واضغط على الأشياء لتضعها في","")} ${esc(B.ar)} · Read the list and tap the right things</small>`}</div>
      ${done?`<div class="win center">🎉 ${P("ممتاز! كلّ ما في القائمة صار في","")} ${esc(B.ar)}!</div>`:""}`;
    box.querySelector("#bgSpk").onclick=()=>say(want.map(w=>w[1]).join("، "));box.querySelector("#bgEn").onclick=()=>{showEn=!showEn;draw();};
    box.querySelectorAll("[data-bi]").forEach(b=>b.onclick=()=>{const it=B.items[+b.dataset.bi];if(want.some(w=>w[1]===it[1])){a.in.push(it[1]);beep(1);say(it[1]);statWok(AW(it[1]));msg=`✅ ${it[0]} ${esc(it[1])}`;
        if(want.every(w=>a.in.includes(w[1]))){a.done=true;try{onEnd&&onEnd();}catch(e){}}try{onSave&&onSave();}catch(e){}draw();}
      else{beep(0);a.wrong++;statMiss("bag",it[1]);msg=`❌ ${it[0]} ${P("ليس في القائمة!","laysa fi al-qa'ima!")} ${P("اقرأ مرّة ثانية 📝","")}`;try{onSave&&onSave();}catch(e){}draw();
        const bb=box.querySelector(`[data-bi="${b.dataset.bi}"]`);if(bb)bb.animate([{transform:"rotate(-12deg)"},{transform:"rotate(12deg)"},{transform:"none"}],{duration:350});}});}
  draw();}
NEWHW.bag={lbl:t=>{const B=BAGS[t.theme]||BAGS.travel;return [B.e,"القائمة و"+B.ar,`${ar(t.items.length)} أشياء`];},done:(t,a)=>!!a.done,html:()=>`<div id="bagBox"></div>`,
  bind:(o,t,a)=>bagMount(o.querySelector("#bagBox"),t,a,()=>{try{saveHome();hwBadge();}catch(e){}},()=>{try{addStars(2);yay();confetti(40);}catch(e){}}),
  report:(t,a)=>{const B=BAGS[t.theme]||BAGS.travel;return `<div class="win">${a&&a.done?"✅":"⬜"} ${t.items.map(i=>B.items[i]?B.items[i][0]+" "+esc(B.items[i][1]):"").join(" · ")}<br><small>❌ ${ar((a&&a.wrong)||0)} ${P("أشياء خطأ","")}</small></div>`;}};

/* ============================ ✍️ TEACHER FORM for the new homework ============================ */
function chatNext(st){return ((PL[CUR].hwT||[]).filter(h=>h.to===st).reduce((n,h)=>n+h.tasks.filter(t=>t.t==="chat").length,0))%CHAT.length;}
function todayWords(){const W2=(PL.by&&PL.by.dw)||{},ks=Object.keys(W2).filter(k=>k<=DAY()).sort();return ks.length?W2[ks[ks.length-1]]:[];}
try{const _nd=hwNewDraft;hwNewDraft=function(st){const d=_nd(st);const tw=todayWords();
  Object.assign(d,{useSay:false,useVoice:false,useRole:false,useHunt:false,useQuiz:false,useMission:true,useChat:true,useWg:true,useBag:true,
    mission:shuffle(["cat","taxi","camp","zebra","emerg","radio","dhub","guests","p_masjid","p_beach","p_park","p_barber","p_hotel"]).slice(0,4),chat:chatNext(st),wwords:tw.length>=3?wordsToText(tw):d.words,bag:shuffle(Object.keys(BAGS))[0]});return d;};}catch(e){}
NEWHW_FORM=function(d){const box=(id,on,lab)=>`<label class="sec"><input type="checkbox" id="${id}" ${on?"checked":""} style="width:auto"> ${lab}</label>`;
  return `<div style="background:#f3e5f5;border-radius:14px;padding:6px 10px;margin-top:8px"><b>✨ ${P("واجبات ممتعة (بدون تسجيل صوت)","")}</b>
    ${box("hwUseMission",d.useMission,"🕵️ مهمّة سرّية في المدينة")}<div class="hwtabs">${Object.entries(MSTEPS).map(([k,s])=>`<label style="border:2px solid #cfd8dc;border-radius:10px;padding:4px 8px;background:#fff;cursor:pointer;font-weight:800;font-size:.85rem"><input type="checkbox" data-ms="${k}" ${(d.mission||[]).includes(k)?"checked":""} style="width:auto"> ${s.e} ${esc(s.ar)}</label>`).join("")}</div>
    ${box("hwUseChat",d.useChat,"📱 رسائل من الشخصيات (قصّة تكمل كلّ يوم)")}<select id="hwChatSel">${CHAT.map((c,i)=>`<option value="${i}" ${i===d.chat?"selected":""}>الحلقة ${ar(i+1)}: ${c.who[0]} ${esc(c.who[1])}</option>`).join("")}</select>
    ${box("hwUseWg",d.useWg,"🧩 ألعاب الكلمات (طابِق · رتّب الحروف · أمسِك الكلمة)")}<textarea id="hwWg" placeholder="🍎 تفّاح | tuffah | apples — كلمة في كلّ سطر (٣ على الأقل)">${esc(d.wwords||"")}</textarea>
    ${box("hwUseBag",d.useBag,"🧳 اقرأ القائمة وجهّز الحقيبة")}<select id="hwBagSel">${Object.entries(BAGS).map(([k,b])=>`<option value="${k}" ${k===d.bag?"selected":""}>${b.e} ${b.ar}</option>`).join("")}</select></div>`;};
NEWHW_KEEP=function(o,d){const v=id=>{const e=o.querySelector("#"+id);return e?(e.type==="checkbox"?e.checked:e.value):"";};
  Object.assign(d,{useMission:v("hwUseMission"),mission:[...o.querySelectorAll("[data-ms]")].filter(c=>c.checked).map(c=>c.dataset.ms),useChat:v("hwUseChat"),chat:+v("hwChatSel")||0,useWg:v("hwUseWg"),wwords:v("hwWg"),useBag:v("hwUseBag"),bag:v("hwBagSel")||"travel"});};
NEWHW_TASKS=function(d,tasks){
  if(d.useMission){if(!(d.mission||[]).length)return "اختاري خطوة واحدة على الأقل للمهمّة السرّية.";tasks.push({t:"mission",steps:d.mission.slice(0,6)});}
  if(d.useChat)tasks.push({t:"chat",ch:d.chat||0});
  if(d.useWg){const w=wordsFromText(d.wwords).slice(0,6);if(w.length<3)return "ألعاب الكلمات تحتاج ٣ كلمات على الأقل.";tasks.push({t:"wgame",words:w});}
  if(d.useBag){const B=BAGS[d.bag]||BAGS.travel;tasks.push({t:"bag",theme:d.bag in BAGS?d.bag:"travel",items:shuffle(B.items.map((_,i)=>i)).slice(0,5)});}
  return null;};

/* ============================ 📖 WORDS OF THE DAY ============================ */
let DW={open:false,date:DAY(),play:false,msg:"",data:null};
const dwBox=()=>{let b=$$("dwBox");if(!b){b=document.createElement("div");b.id="dwBox";b.className="overlay";b.hidden=true;b.style.zIndex=75;document.body.appendChild(b);}return b;};
async function teacherRow(id){id=id||"by";if(!SB)return PL[id]||{};try{const r=await SB.from("tower_players").select("data").eq("id",id).maybeSingle();if(r&&r.data&&r.data.data){if(CUR===id)return PL[id];return r.data.data;}}catch(e){}return PL[id]||{};}
async function openWords(own){DW.own=typeof own==="string"&&own?own:"by";DW.open=true;DW.play=false;DW.msg="";window.__routeX="Words/Kalimat";const b=dwBox();b.hidden=false;b.innerHTML=`<div class="homecard"><div class="hint center">⏳</div></div>`;
  const row=await teacherRow(DW.own);DW.data=row.dw||{};if(!(CUR===DW.own)){const ks=Object.keys(DW.data).filter(k=>k<=DAY()).sort();DW.date=ks.length?ks[ks.length-1]:DAY();}else DW.date=DW.date||DAY();drawWords();}
function closeWords(){DW.open=false;window.__routeX=null;dwBox().hidden=true;dwBox().innerHTML="";}
function drawWords(){const b=dwBox(),T=(CUR===(DW.own||"by")),F=CUR==="by",OWN=(PL_INFO[DW.own||"by"]||{}).name||"بيان",L=(DW.data||{})[DW.date]||[],days=Object.keys(DW.data||{}).sort().reverse().slice(0,10);
  let h=`<div class="homecard" style="max-width:640px"><div class="homehead"><h2>📖 ${P("كلمات اليوم","kalimat al-yawm")}</h2><button id="dwX">✕</button></div>`;
  if(DW.play){h+=`<div class="tog"><button id="dwBack">→ ${P("الكلمات","al-kalimat")}</button></div><div id="dwGame" style="text-align:center"></div></div>`;b.innerHTML=h;
    b.querySelector("#dwX").onclick=closeWords;b.querySelector("#dwBack").onclick=()=>{DW.play=false;drawWords();};
    wgMount(b.querySelector("#dwGame"),L,{},null,()=>{try{addStars(2);yay();confetti(40);}catch(e){}});return;}
  h+=`<div class="hwtabs">${days.map(d=>`<button data-dd="${d}" class="${d===DW.date?"on":""}">${esc(dayAr(d))}</button>`).join("")}${T&&!days.includes(DAY())?`<button data-dd="${DAY()}" class="${DW.date===DAY()?"on":""}">➕ ${P("اليوم","al-yawm")}</button>`:""}</div>`;
  if(T){h+=`<div class="hwed"><div class="hint">✍️ ${P(F?"اكتبي كلمة في كلّ سطر:":"اكتب كلمة في كلّ سطر:","")} <b dir="ltr">🍎 تفّاح | tuffah | apples</b> <small>(${P("الرمز اختياري","")})</small></div>
      <textarea id="dwTxt" style="min-height:160px">${esc(wordsToText(L))}</textarea><div class="tog center"><button class="big huge" id="dwSave">💾 ${P(F?"احفظي كلمات":"احفظ كلمات","")} ${esc(dayAr(DW.date))}</button></div>${DW.msg?`<div class="alert">${DW.msg}</div>`:""}</div>`;}
  if(L.length)h+=`<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:10px;margin-top:10px">${L.map(w=>`<div style="background:#fff;border:3px solid #ffe082;border-radius:16px;padding:10px;text-align:center">
      ${w.e?`<div style="font-size:2.4rem">${w.e}</div>`:""}<div style="font-size:1.7rem;font-weight:900;color:#1a237e">${esc(w.ar)}</div>${w.tr?`<div style="color:#6d4c41;font-style:italic" dir="ltr">${esc(w.tr)}</div>`:""}<div style="color:#37474f;font-weight:700" dir="ltr">${esc(w.en||"")}</div>
      <button data-spk="${esc(w.ar)}" style="border:0;border-radius:10px;padding:5px 12px;margin-top:4px;cursor:pointer;background:#e3f2fd">🔊</button></div>`).join("")}</div>
      ${L.length>=3?`<div class="tog center" style="margin-top:10px"><button class="big huge" id="dwPlay">🎮 ${P("العب بكلمات اليوم","ilʿab bi-kalimat al-yawm")}</button></div>`:""}`;
  else h+=`<div class="hint center" style="margin-top:12px">${T?P("لا توجد كلمات لهذا اليوم بعد.",""):P(`لا توجد كلمات من ${OWN} بعد 🙂`,"")}</div>`;
  b.innerHTML=h+`</div>`;b.querySelector("#dwX").onclick=closeWords;
  b.querySelectorAll("[data-dd]").forEach(x=>x.onclick=()=>{DW.date=x.dataset.dd;DW.msg="";drawWords();});b.querySelectorAll("[data-spk]").forEach(x=>x.onclick=()=>say(x.dataset.spk));
  const pl=b.querySelector("#dwPlay");if(pl)pl.onclick=()=>{DW.play=true;drawWords();};
  const sv=b.querySelector("#dwSave");if(sv)sv.onclick=()=>{const w=wordsFromText(b.querySelector("#dwTxt").value).slice(0,20);const ME=PL[CUR];ME.dw=ME.dw||{};if(w.length)ME.dw[DW.date]=w;else delete ME.dw[DW.date];
    const ks=Object.keys(ME.dw).sort();while(ks.length>40)delete ME.dw[ks.shift()];DW.data=ME.dw;try{saveHome();}catch(e){}DW.msg=`✅ ${P("حُفظت","")} ${ar(w.length)} ${P(F?"كلمات — سيراها الطلّاب الآن 📖":"كلمات — ستراها "+((PL_INFO.by||{}).name||"بيان")+" الآن 📖","")}`;try{yay();}catch(e){}drawWords();};}

/* ============================ 📊 LESSON REPORT ============================ */
let RP={st:null,date:DAY(),rows:null};
const rpBox=()=>{let b=$$("rpBox");if(!b){b=document.createElement("div");b.id="rpBox";b.className="overlay";b.hidden=true;b.style.zIndex=76;document.body.appendChild(b);}return b;};
async function loadRows(){const ids=hwStudents().concat(["by"]);const out={};ids.forEach(k=>out[k]=PL[k]);if(SB){try{const r=await SB.from("tower_players").select("id,data").in("id",ids);(r.data||[]).forEach(x=>{if(x.data&&x.id!==CUR)out[x.id]=x.data;});}catch(e){}}return out;}
async function openReport(){if(!(CUR==="by"))return;RP.st=RP.st||hwStudents()[0];const b=rpBox();b.hidden=false;b.innerHTML=`<div class="homecard"><div class="hint center">⏳ ${P("أجمع التقرير…","")}</div></div>`;RP.rows=await loadRows();drawReport();}
function closeReport(){rpBox().hidden=true;rpBox().innerHTML="";}
const MISS={red:["🚦","قطع الإشارة الحمراء بالسيّارة"],hit:["💥","اصطدام بالسيّارة"],nosig:["↪️","لفّ بدون إشارة (الغمّاز)"],redwalk:["🚶","عبر الشارع والرجل أحمر"],taxi:["🚕","أوصل الراكب إلى مكان خطأ"],say:["🗣️","جمل صعب نطقها"],word:["🧩","معاني كلمات أخطأ فيها"],
  spell:["🔤","تهجئة (ترتيب الحروف)"],sign:["🪧","لوحات الطريق"],chat:["📱","ردود خاطئة في الرسائل"],bag:["🧳","أخذ شيئاً ليس في القائمة"],radio:["📻","لم يفهم خبر الراديو"],dir:["🧭","لم يتبع اتجاه الراكب (يمين/يسار)"],deliver:["🍚","أخطأ في قراءة طلب التوصيل"]};
function rpData(row,date){const d=((row||{}).stat||{})[date]||{t:{},m:[],w:{},ok:{},wok:{}};const tot=Object.values(d.t).reduce((a,b)=>a+b,0);
  const acts=Object.entries(d.t).sort((a,b)=>b[1]-a[1]);const mk={};(d.m||[]).forEach(x=>{const g=mk[x.k]=mk[x.k]||{n:0,ex:{}};g.n+=x.n||1;if(x.x)g.ex[x.x]=(g.ex[x.x]||0)+(x.n||1);});
  const miss=Object.entries(mk).sort((a,b)=>b[1].n-a[1].n);const words=Object.entries(d.w||{}).sort((a,b)=>b[1]-a[1]);return {d,tot,acts,miss,words};}
const mins=s=>s<60?`${ar(Math.round(s))} ث`:`${ar(Math.round(s/60))} د`;
const hhmm=ts=>{try{return new Date(ts).toLocaleTimeString("ar",{timeZone:"Asia/Riyadh",hour:"numeric",minute:"2-digit"});}catch(e){return "";}};
function drawReport(){const b=rpBox(),st=RP.st,row=RP.rows[st]||{},I=PL_INFO[st]||{},days=Object.keys(row.stat||{}).sort().reverse();if(!days.includes(RP.date)&&days.length&&RP.date!==DAY())RP.date=days[0];
  const R=rpData(row,RP.date),dw=((RP.rows.by||PL.by||{}).dw||{})[RP.date]||[],said=new Set(R.words.map(w=>AW(w[0]))),played=R.d.wok||{};
  const top=R.acts[0],topMiss=R.miss[0],maxA=top?top[1]:1;
  const HW=(PL.by.hwT||[]).filter(h=>h.to===st&&DAY(new Date(h.ts))===RP.date);
  const tips=[];if(topMiss){const k=topMiss[0];if(k==="say")tips.push("تدرّبوا على نطق: "+Object.keys(topMiss[1].ex).slice(0,3).join("، "));else if(k==="word"||k==="spell")tips.push("راجعوا الكلمات: "+Object.keys(topMiss[1].ex).slice(0,5).join("، "));else if(k==="red"||k==="redwalk")tips.push("ذكّريه بقواعد الإشارة: الأحمر قف 🛑");else if(k==="taxi")tips.push("تدريب استماع: أسماء الأماكن في المدينة");else if(k==="chat"||k==="bag")tips.push("قراءة جمل قصيرة بصوت عالٍ مع الشرح");}
  const unused=dw.filter(w=>!said.has(AW(w.ar))&&!played[AW(w.ar)]);if(unused.length)tips.push("كلمات اليوم التي لم يستعملها: "+unused.map(w=>w.ar).join("، "));
  let h=`<div class="homecard" style="max-width:720px"><div class="homehead"><h2>📊 ${P("تقرير الدرس","taqrir al-dars")}</h2><button id="rpX">✕</button></div>
    <div class="hwtabs">${hwStudents().map(k=>`<button data-rs="${k}" class="${k===st?"on":""}">${PL_INFO[k].e} ${PL_INFO[k].name}</button>`).join("")}</div>
    <div class="hwtabs">${[DAY()].concat(days.filter(d=>d!==DAY())).slice(0,8).map(d=>`<button data-rd="${d}" class="${d===RP.date?"on":""}">${esc(d===DAY()?"اليوم":dayAr(d))}</button>`).join("")}</div>
    <div style="background:linear-gradient(135deg,#e3f2fd,#f3e5f5);border-radius:16px;padding:12px;text-align:center"><div style="font-size:1.3rem;font-weight:900">${I.e||""} ${esc(I.name||st)} — ${esc(dayAr(RP.date))}</div>
      <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:8px">
        <div class="rpk">⏱️<b>${mins(R.tot)}</b><small>مدّة اللعب</small></div>
        <div class="rpk">🎮<b>${top?esc(routeAr(top[0])):"—"}</b><small>أكثر شيء لعبه</small></div>
        <div class="rpk">❌<b>${topMiss?MISS[topMiss[0]]?MISS[topMiss[0]][0]+" "+MISS[topMiss[0]][1]:topMiss[0]:"لا أخطاء 🎉"}</b><small>أكثر شيء غلط فيه</small></div>
        <div class="rpk">🗣️<b>${ar(R.words.reduce((a,w)=>a+w[1],0))}</b><small>كلمة قالها</small></div></div>
      ${R.d.first?`<small>${P("من","")} ${hhmm(R.d.first)} ${P("إلى","")} ${hhmm(R.d.last)}</small>`:""}</div>`;
  h+=`<h3>🎮 ${P("ماذا لعب وكم من الوقت","")}</h3>${R.acts.length?R.acts.slice(0,10).map(([r,s])=>`<div style="display:flex;align-items:center;gap:8px;margin:4px 0"><span style="width:48%;font-weight:800">${esc(routeAr(r))}</span><span style="flex:1;background:#eceff1;border-radius:8px;height:16px;overflow:hidden"><span style="display:block;height:100%;width:${Math.max(4,s/maxA*100)}%;background:#42a5f5"></span></span><span style="width:52px;text-align:end">${mins(s)}</span></div>`).join(""):`<div class="hint">${P("لا يوجد لعب مسجّل في هذا اليوم.","")}</div>`}`;
  h+=`<h3>❌ ${P("الأخطاء","al-akhta'")}</h3>${R.miss.length?R.miss.map(([k,g],i)=>`<div class="hwrow" style="${i===0?"border:2px solid #ef5350":""}"><b>${MISS[k]?MISS[k][0]+" "+MISS[k][1]:k}</b> — ${ar(g.n)} ${P("مرّة","")}${Object.keys(g.ex).length?`<div><small>${Object.entries(g.ex).sort((a,b)=>b[1]-a[1]).slice(0,8).map(([x,n])=>`${esc(x)}${n>1?` (×${ar(n)})`:""}`).join(" · ")}</small></div>`:""}</div>`).join(""):`<div class="win">🎉 ${P("لا أخطاء مسجّلة","")}</div>`}`;
  h+=`<h3>🗣️ ${P("الكلمات التي قالها بصوته","")}</h3>${R.words.length?`<div style="display:flex;flex-wrap:wrap;gap:6px">${R.words.slice(0,45).map(([w,n])=>`<span style="background:#e8f5e9;border-radius:10px;padding:3px 9px;font-weight:800">${esc(w)}${n>1?` <small>×${ar(n)}</small>`:""}</span>`).join("")}</div>`:`<div class="hint">${P("لم يستعمل الميكروفون في هذا اليوم.","")}</div>`}`;
  h+=`<h3>📖 ${P("كلمات اليوم","")}</h3>${dw.length?dw.map(w=>{const s1=said.has(AW(w.ar)),p1=played[AW(w.ar)];return `<span style="display:inline-block;margin:3px;padding:4px 10px;border-radius:10px;background:${s1?"#c8e6c9":p1?"#fff9c4":"#ffebee"};font-weight:800">${s1?"🗣️":p1?"🎮":"⬜"} ${esc(w.ar)} <small dir="ltr">${esc(w.en||"")}</small></span>`;}).join("")+`<div><small>🗣️ ${P("قالها","")} · 🎮 ${P("لعب بها","")} · ⬜ ${P("لم يستعملها","")}</small></div>`:`<div class="hint">${P("لم تُضيفي كلمات لهذا اليوم.","")} <button id="rpDw" style="border:0;border-radius:8px;padding:3px 8px;cursor:pointer">📖 ${P("أضيفي","")}</button></div>`}`;
  h+=`<h3>📚 ${P("الواجب","")}</h3>${HW.length?HW.map(x=>`<div class="hwrow">${esc(x.title)} — <span class="hwst ${hwStatus(x)[0]}">${hwStatus(x)[1]}</span></div>`).join(""):`<div class="hint">${P("لم يُرسَل واجب في هذا اليوم.","")}</div>`}`;
  if(tips.length)h+=`<h3>💡 ${P("اقتراح للدرس القادم","")}</h3>${tips.map(t=>`<div class="hwrow">${esc(t)}</div>`).join("")}`;
  h+=`<div class="tog center" style="margin-top:10px"><button id="rpCopy">📋 ${P("انسخي التقرير","")}</button><button id="rpRe">🔄 ${P("تحديث","")}</button><button id="rpHw">✍️ ${P("واجب جديد","")}</button></div></div>`;
  b.innerHTML=h;b.querySelector("#rpX").onclick=closeReport;
  b.querySelectorAll("[data-rs]").forEach(x=>x.onclick=()=>{RP.st=x.dataset.rs;drawReport();});b.querySelectorAll("[data-rd]").forEach(x=>x.onclick=()=>{RP.date=x.dataset.rd;drawReport();});
  b.querySelector("#rpRe").onclick=openReport;b.querySelector("#rpHw").onclick=()=>{closeReport();HWV.st=st;openHW();try{HWV.draft=hwNewDraft(st);HWV.view="new";hwDraw();}catch(e){}};
  const dd=b.querySelector("#rpDw");if(dd)dd.onclick=()=>{closeReport();DW.date=RP.date;openWords();};
  b.querySelector("#rpCopy").onclick=()=>{const txt=[`📊 تقرير درس ${I.name||st} — ${dayAr(RP.date)}`,`⏱️ مدّة اللعب: ${mins(R.tot)}`,`🎮 أكثر شيء لعبه: ${top?routeAr(top[0]):"—"}`,
      `🎮 الأنشطة: ${R.acts.slice(0,6).map(([r,s])=>routeAr(r)+" "+mins(s)).join("، ")}`,`❌ الأخطاء: ${R.miss.map(([k,g])=>(MISS[k]?MISS[k][1]:k)+" ("+g.n+")"+(Object.keys(g.ex).length?": "+Object.keys(g.ex).slice(0,4).join("، "):"")).join(" | ")||"لا أخطاء"}`,
      `🗣️ كلمات قالها: ${R.words.slice(0,25).map(w=>w[0]).join("، ")}`,dw.length?`📖 كلمات اليوم: ${dw.map(w=>(said.has(AW(w.ar))?"✅":"⬜")+w.ar).join("، ")}`:"",tips.length?`💡 ${tips.join(" — ")}`:""].filter(Boolean).join("\n");
    try{navigator.clipboard.writeText(txt);pop("📋","نُسخ التقرير");}catch(e){}};}
if(!$$("rpCss")){const c=document.createElement("style");c.id="rpCss";c.textContent=".rpk{background:#fff;border-radius:14px;padding:8px 12px;min-width:120px;display:flex;flex-direction:column;align-items:center;gap:2px;box-shadow:0 2px 6px #0001}.rpk b{font-size:1.05rem}.rpk small{color:#607d8b}";document.head.appendChild(c);}

/* buttons (📖 for everyone, 📊 for the teacher) + open the report by itself at the end of the lesson (Mon–Thu 11:20) */
function addButtons(){const a=$$("hwB")||$$("advB");if(!a)return;
  if(!$$("dwB")){a.insertAdjacentHTML("afterend",`<button id="dwB" class="big advb">📖 ${P("كلمات اليوم","kalimat al-yawm")}</button>`);$$("dwB").onclick=()=>openWords();}
  let r=$$("rpB");if(!r){$$("dwB").insertAdjacentHTML("afterend",`<button id="rpB" class="big advb" hidden>📊 ${P("تقرير الدرس","taqrir al-dars")}</button>`);r=$$("rpB");r.onclick=openReport;}
  r.hidden=!(me()&&(CUR==="by"));}
setInterval(addButtons,1500);setTimeout(addButtons,400);
setInterval(()=>{if(!me()||!(CUR==="by"))return;const n=RNOW();if(["Mon","Tue","Wed","Thu"].indexOf(n.wd)<0)return;const mm=n.h*60+n.m;if(mm<11*60+20||mm>12*60)return;
  const k="rpShown_"+DAY();try{if(localStorage.getItem(k))return;localStorage.setItem(k,"1");}catch(e){}RP.date=DAY();openReport();},30000);
/* 🅿️ the drive needs your apartment number (your car is parked in your apartment's bay) */
/* 🪪 driver points (0–100), shown on the licence */
let ptsT=null;window.__drvPtsGet=()=>{try{const v=PL[CUR].drv;return typeof v==="number"?v:80;}catch(e){return 80;}};
window.__drvPts=(v)=>{try{PL[CUR].drv=v;clearTimeout(ptsT);ptsT=setTimeout(()=>{try{saveHome();}catch(e){}},4000);}catch(e){}};
try{Object.defineProperty(window,"__myApt",{configurable:true,get(){try{const h=PL[CUR].home;return (h.f-1)*4+h.s+1;}catch(e){return 0;}}});}catch(e){}
window.LESSON={openReport,openWords,wgMount,bagMount,MSTEPS,CHAT,BAGS};
})();
