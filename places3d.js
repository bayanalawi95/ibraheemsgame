/* 🏢 PLACE3D — walk inside real places in 3D (first person).
   PLACE3D.open({el, place:"doctor"|"work"|"airport"|"masjid"|"souq"|"restaurant"|"pharmacy"|"barber"|"beach"|"park",
                 g:"m"|"f", name, nameTr, tone, onDone({place,stars,spoken,bought,done})})
   - walk with W/S or ↑/↓, turn with A/D or ←/→ (or drag with the mouse / finger), E or click to talk / use
   - people talk with you: answer with your voice 🎤 (Arabic speech recognition from drive.js), or ✓
   - hospital, office and airport have lifts between floors
   - leave through the entrance door 🚪 to go back to your car                                           */
(function(){
const THREE_URL="https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
const ARD=n=>String(n).replace(/[0-9]/g,d=>"٠١٢٣٤٥٦٧٨٩"[d]);
const FLN=["الأرضي","الأوّل","الثاني","الثالث","الرابع","الخامس","السادس","السابع","الثامن","التاسع","العاشر"];
const css=`.p3stagemode .p3ctl,.p3stagemode .p3keyshelp,.p3stagemode .p3hud,.p3stagemode .p3fl,.p3stagemode .p3cross,.p3stagemode .p3msg,.p3stagemode .p3prompt,.p3stagemode .p3ov,.p3stagemode .p3bag{display:none!important}
.p3stagemode .p3w{margin:0 auto 6px;pointer-events:none}.p3stagemode .p3w canvas{aspect-ratio:16/7!important;border-radius:14px}
.p3w{position:relative;max-width:min(1180px,98vw,112vh);margin:6px auto;user-select:none;-webkit-user-select:none}
.p3w canvas{width:100%;display:block;border-radius:16px;background:#cfd8dc;touch-action:none;aspect-ratio:16/9}
.p3hud{position:absolute;top:8px;right:8px;background:#263238e6;color:#fff;border-radius:12px;padding:6px 12px;font-weight:800;font-size:15px;max-width:46%;line-height:1.45;pointer-events:none}.p3hud small{display:block;color:#b2dfdb;font-weight:600;font-size:12px}
.p3fl{position:absolute;top:8px;left:8px;background:#1565c0;color:#fff;border-radius:12px;padding:6px 12px;font-weight:900;font-size:15px;pointer-events:none;text-align:center}.p3fl small{display:block;font-size:11px;font-weight:700;color:#bbdefb}
.p3msg{position:absolute;top:58px;left:50%;transform:translateX(-50%);background:#2e7d32ee;color:#fff;border-radius:12px;padding:6px 14px;font-weight:800;pointer-events:none;text-align:center;max-width:70%}.p3msg small{display:block;font-weight:600;font-size:12px;color:#c8e6c9}
.p3prompt{position:absolute;bottom:14px;left:50%;transform:translateX(-50%);background:#ffd600;color:#3e2723;border:0;border-radius:14px;padding:10px 18px;font-weight:900;font-size:17px;box-shadow:0 4px 12px #0006;cursor:pointer;animation:p3p 1s infinite}@keyframes p3p{50%{transform:translateX(-50%) scale(1.05)}}.p3prompt small{display:block;font-size:12px;font-weight:700}
.p3cross{position:absolute;left:50%;top:50%;width:14px;height:14px;margin:-7px 0 0 -7px;pointer-events:none;opacity:.6}.p3cross:before,.p3cross:after{content:"";position:absolute;background:#fff;box-shadow:0 0 2px #000}.p3cross:before{left:6px;top:0;width:2px;height:14px}.p3cross:after{top:6px;left:0;height:2px;width:14px}
.p3ov{position:absolute;inset:0;border-radius:16px;background:#000a;display:flex;align-items:center;justify-content:center;z-index:4;padding:6px}
.p3box{background:#fff;border-radius:14px;width:min(580px,98%);padding:8px 12px;box-shadow:0 6px 20px #0008;max-height:96%;overflow:auto}
.p3t{font-weight:900;text-align:center;font-size:14px;color:#455a64;margin-bottom:4px}
.p3npc{display:flex;gap:8px;align-items:center;background:#e3f2fd;border-radius:12px;padding:5px 8px}.p3npc .e{font-size:34px}.p3npc .a{font-size:18px;font-weight:900;line-height:1.4}.p3box small{display:block;color:#607d8b;font-size:11.5px;font-weight:600;line-height:1.3}
.p3spk{border:0;background:#fff;border-radius:50%;width:38px;height:38px;font-size:18px;cursor:pointer;box-shadow:0 1px 3px #0003;flex:none}
.p3you{margin-top:6px;background:#fff8e1;border-radius:12px;padding:6px 8px;text-align:center}.p3you b{color:#e65100}
.p3opts{display:flex;flex-wrap:wrap;gap:5px;justify-content:center;margin:4px 0}.p3opts button{border:2px solid #ffcc80;background:#fff;border-radius:12px;padding:4px 9px;font-size:14px;font-weight:800;cursor:pointer}.p3opts button.on{background:#ffe0b2!important;border-color:#ef6c00!important;color:#3e2723!important}
.p3line{font-size:20px;font-weight:900;margin:3px 0;line-height:1.4}.p3line .ok{color:#2e7d32;background:#c8e6c9;border-radius:6px;padding:0 3px}
.p3btns{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin:5px 0}.p3btns button{border:0;border-radius:14px;padding:8px 14px;font-size:16px;font-weight:900;cursor:pointer;box-shadow:0 2px 5px #0003}
.p3mic{background:#e53935;color:#fff}.p3mic.on{background:#43a047;animation:p3p2 1s infinite}@keyframes p3p2{50%{transform:scale(1.07)}}.p3hear{background:#e3f2fd}.p3ok{background:#c8e6c9}
.p3heard{font-size:13px;font-weight:800;min-height:16px}.p3heard.good{color:#2e7d32}.p3heard.bad{color:#c62828}
.p3lbar{position:absolute;left:50%;top:62px;transform:translateX(-50%);background:#263238e6;color:#fff;border-radius:14px;padding:8px 12px;display:flex;gap:10px;align-items:center;font-weight:800;max-width:94%;z-index:3}.p3lbar small{display:block;font-weight:500;font-size:11px;opacity:.85}.p3lbar button{background:#e53935;color:#fff;border:none;border-radius:10px;padding:8px 10px;font-weight:800;cursor:pointer}
.p3fly{top:auto!important;bottom:8px;font-size:13px;padding:5px 10px}.p3fly button{padding:5px 8px;font-size:12px}
.p3dest{max-width:640px!important}.p3dtabs{display:flex;gap:6px;justify-content:center;margin:6px 0}.p3dtabs button{border:2px solid #cfd8dc;background:#fff;border-radius:12px;padding:6px 12px;font:inherit;font-weight:800;cursor:pointer}.p3dtabs button.on{background:#e3f2fd;border-color:#1e88e5}
.p3cuts{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:8px;max-height:52vh;overflow:auto}.p3cuts button{border:2px solid #e1bee7;background:#fff;border-radius:14px;padding:6px;cursor:pointer;font:inherit;display:grid;justify-items:center;gap:2px}.p3cuts button:hover{border-color:#8e24aa;background:#f3e5f5}.p3cimg{width:78px;height:78px;background:#e3f2fd;border-radius:50%;overflow:hidden}.p3cuts b{font-size:15px}.p3cuts small{font-size:10px;color:#607d8b}.p3cuts i{font-style:normal;color:#6a1b9a;font-weight:800;font-size:12px}.p3mirror{width:150px;height:150px;margin:6px auto;border:8px solid #90caf9;border-radius:50%;background:#e3f2fd;overflow:hidden}
.p3mline{display:flex;justify-content:space-between;align-items:flex-start;position:relative;margin:10px 4px 6px;direction:rtl}.p3mline:before{content:"";position:absolute;top:8px;left:4%;right:4%;height:5px;background:#7b1fa2;border-radius:3px}.p3ms{display:grid;justify-items:center;gap:3px;width:12%;position:relative;z-index:1}.p3ms i{width:16px;height:16px;border-radius:50%;background:#fff;border:4px solid #7b1fa2}.p3ms span{font-size:10px;text-align:center;line-height:1.2;font-weight:700}.p3ms.want i{background:#ffd600}.p3ms.at i{background:#e53935;transform:scale(1.5)}.p3ms.want span{color:#6a1b9a;font-weight:900}
.p3addr{background:#fff8e1;border:2px dashed #ffb300;border-radius:12px;padding:10px;margin:6px 0;font-size:16px}.p3fld{display:grid;grid-template-columns:150px 1fr;align-items:center;gap:8px;margin:5px 0;font-weight:800}.p3fld small{display:block;font-weight:400;color:#78909c;font-size:10px}.p3fld input{padding:8px;border:2px solid #90caf9;border-radius:10px;font:inherit;font-size:16px}
.p3dq{width:100%;box-sizing:border-box;padding:8px 12px;border:2px solid #90caf9;border-radius:12px;font:inherit;font-size:15px;margin:4px 0}.p3dnone{grid-column:1/-1;text-align:center;padding:14px;color:#607d8b}.p3dtabs{flex-wrap:wrap}.p3dtabs button{font-size:12px;padding:5px 8px!important}
.p3dgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(105px,1fr));gap:6px;max-height:46vh;overflow:auto;padding:2px}.p3dgrid button{border:2px solid #e0e0e0;background:#fff;border-radius:12px;padding:6px 4px;cursor:pointer;font:inherit;display:grid;justify-items:center;gap:1px}.p3dgrid button:hover{border-color:#ffb300;background:#fff8e1}.p3dgrid span{font-size:28px}.p3dgrid b{font-size:15px}.p3dgrid small{font-size:10px;color:#607d8b}
.p3lift{background:#cfd8dc;border:6px solid #455a64;border-radius:14px;padding:12px 16px;text-align:center;box-shadow:inset 0 0 0 3px #eceff1;max-width:94%}
.p3disp{display:inline-block;background:#111;color:#ff5252;font:900 30px monospace;border-radius:8px;padding:2px 18px;min-width:70px;margin-bottom:6px}
.p3keys{display:flex;flex-direction:column-reverse;gap:8px;align-items:center}.p3keys button{border:3px solid #78909c;border-radius:14px;min-width:230px;padding:8px 12px;font-weight:900;font-size:16px;background:#eceff1;cursor:pointer}.p3keys button small{display:block;font-size:11px;color:#607d8b}.p3keys button.cur{background:#fff59d;border-color:#f9a825}
.p3ride{position:absolute;inset:0;border-radius:16px;background:#263238;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;z-index:5;font-weight:900;font-size:20px}
.p3ctl{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;margin-top:6px;direction:ltr}.p3ctl button{border:0;border-radius:12px;padding:12px 4px;font-size:20px;font-weight:900;background:#fff;box-shadow:0 2px 5px #0003;cursor:pointer;touch-action:none}.p3ctl button small{display:block;font-size:11px;font-weight:700;color:#607d8b}.p3ctl .go{background:#c8e6c9}.p3ctl .tk{background:#fff59d}.p3ctl .ex{background:#ffcdd2}.p3ctl button.down{filter:brightness(.85)}
.p3keyshelp{text-align:center;font-size:12px;color:#607d8b;margin-top:4px}
.p3bag{position:absolute;bottom:8px;left:8px;background:#fffde7;border-radius:12px;padding:4px 10px;font-weight:800;font-size:15px;box-shadow:0 2px 6px #0004;pointer-events:none}`;
let cssDone=false;function addCss(){if(cssDone)return;cssDone=true;const s=document.createElement("style");s.textContent=css;document.head.appendChild(s);}

/* ======================= where you can fly (chosen at the check-in desk) ======================= */
/* every country you can fly to (from Riyadh): region|ISO|country|city|city (English)|currency|currency per 1 US dollar (approximate) */
const CTRY="A|AE|الإمارات|دبي|Dubai|درهم إماراتي|3.67;A|EG|مصر|القاهرة|Cairo|جنيه مصري|48;A|JO|الأردن|عمّان|Amman|دينار أردني|0.71;A|QA|قطر|الدوحة|Doha|ريال قطري|3.64;A|KW|الكويت|الكويت|Kuwait City|دينار كويتي|0.31;A|OM|عُمان|مسقط|Muscat|ريال عماني|0.385;A|BH|البحرين|المنامة|Manama|دينار بحريني|0.376;A|MA|المغرب|مرّاكش|Marrakesh|درهم مغربي|9.2;A|TN|تونس|تونس|Tunis|دينار تونسي|2.95;A|DZ|الجزائر|الجزائر|Algiers|دينار جزائري|132;A|LY|ليبيا|طرابلس|Tripoli|دينار ليبي|5.4;A|SD|السودان|الخرطوم|Khartoum|جنيه سوداني|600;A|IQ|العراق|بغداد|Baghdad|دينار عراقي|1310;A|SY|سوريا|دمشق|Damascus|ليرة سورية|13000;A|LB|لبنان|بيروت|Beirut|ليرة لبنانية|89500;A|PS|فلسطين|رام الله|Ramallah|شيكل|3.6;A|YE|اليمن|صنعاء|Sanaa|ريال يمني|535;A|SO|الصومال|مقديشو|Mogadishu|شلن صومالي|570;A|DJ|جيبوتي|جيبوتي|Djibouti|فرنك جيبوتي|178;A|KM|جزر القمر|موروني|Moroni|فرنك قمري|420;A|MR|موريتانيا|نواكشوط|Nouakchott|أوقية|40;S|AF|أفغانستان|كابول|Kabul|أفغاني|70;S|AM|أرمينيا|يريفان|Yerevan|درام|390;S|AZ|أذربيجان|باكو|Baku|مانات|1.7;S|BD|بنغلاديش|دكا|Dhaka|تاكا|122;S|BT|بوتان|تيمفو|Thimphu|نغولتروم|87;S|BN|بروناي|بندر سري بكاوان|Bandar Seri Begawan|دولار بروناي|1.3;S|KH|كمبوديا|بنوم بنه|Phnom Penh|ريال كمبودي|4000;S|CN|الصين|بكين|Beijing|يوان|7.2;S|GE|جورجيا|تبليسي|Tbilisi|لاري|2.7;S|IN|الهند|نيودلهي|New Delhi|روبية هندية|87;S|ID|إندونيسيا|جاكرتا|Jakarta|روبية إندونيسية|16300;S|IR|إيران|طهران|Tehran|ريال إيراني|1000000;S|JP|اليابان|طوكيو|Tokyo|ين|150;S|KZ|كازاخستان|أستانا|Astana|تينغ|520;S|KG|قيرغيزستان|بيشكك|Bishkek|سوم|87;S|LA|لاوس|فيينتيان|Vientiane|كيب|21600;S|MY|ماليزيا|كوالالمبور|Kuala Lumpur|رينغيت|4.3;S|MV|جزر المالديف|ماليه|Malé|روفية|15.4;S|MN|منغوليا|أولان باتور|Ulaanbaatar|توغريك|3550;S|MM|ميانمار|نايبيداو|Naypyidaw|كيات|2100;S|NP|نيبال|كاتماندو|Kathmandu|روبية نيبالية|139;S|KP|كوريا الشمالية|بيونغ يانغ|Pyongyang|وون كوري شمالي|900;S|KR|كوريا الجنوبية|سيول|Seoul|وون|1380;S|PK|باكستان|إسلام آباد|Islamabad|روبية باكستانية|282;S|PH|الفلبين|مانيلا|Manila|بيزو فلبيني|57;S|SG|سنغافورة|سنغافورة|Singapore|دولار سنغافوري|1.3;S|LK|سريلانكا|كولومبو|Colombo|روبية سريلانكية|300;S|TJ|طاجيكستان|دوشنبه|Dushanbe|سوموني|10;S|TH|تايلاند|بانكوك|Bangkok|بات|33;S|TL|تيمور الشرقية|ديلي|Dili|دولار|1;S|TR|تركيا|إسطنبول|Istanbul|ليرة تركية|41;S|TM|تركمانستان|عشق آباد|Ashgabat|مانات تركمانستاني|3.5;S|UZ|أوزبكستان|طشقند|Tashkent|سوم أوزبكي|12500;S|VN|فيتنام|هانوي|Hanoi|دونغ|26000;E|AL|ألبانيا|تيرانا|Tirana|ليك|85;E|AD|أندورا|أندورا لا فيلا|Andorra la Vella|يورو|0.86;E|AT|النمسا|فيينا|Vienna|يورو|0.86;E|BY|بيلاروسيا|مينسك|Minsk|روبل بيلاروسي|3;E|BE|بلجيكا|بروكسل|Brussels|يورو|0.86;E|BA|البوسنة والهرسك|سراييفو|Sarajevo|مارك بوسني|1.68;E|BG|بلغاريا|صوفيا|Sofia|يورو|0.86;E|HR|كرواتيا|زغرب|Zagreb|يورو|0.86;E|CY|قبرص|نيقوسيا|Nicosia|يورو|0.86;E|CZ|التشيك|براغ|Prague|كرونة تشيكية|21;E|DK|الدنمارك|كوبنهاغن|Copenhagen|كرونة دنماركية|6.4;E|EE|إستونيا|تالين|Tallinn|يورو|0.86;E|FI|فنلندا|هلسنكي|Helsinki|يورو|0.86;E|FR|فرنسا|باريس|Paris|يورو|0.86;E|DE|ألمانيا|برلين|Berlin|يورو|0.86;E|GR|اليونان|أثينا|Athens|يورو|0.86;E|VA|الفاتيكان|الفاتيكان|Vatican City|يورو|0.86;E|HU|المجر|بودابست|Budapest|فورنت|340;E|IS|آيسلندا|ريكيافيك|Reykjavik|كرونة آيسلندية|122;E|IE|أيرلندا|دبلن|Dublin|يورو|0.86;E|IT|إيطاليا|روما|Rome|يورو|0.86;E|LV|لاتفيا|ريغا|Riga|يورو|0.86;E|LI|ليختنشتاين|فادوز|Vaduz|فرنك سويسري|0.8;E|LT|ليتوانيا|فيلنيوس|Vilnius|يورو|0.86;E|LU|لوكسمبورغ|لوكسمبورغ|Luxembourg|يورو|0.86;E|MT|مالطا|فاليتا|Valletta|يورو|0.86;E|MD|مولدوفا|كيشيناو|Chisinau|ليو مولدوفي|17;E|MC|موناكو|موناكو|Monaco|يورو|0.86;E|ME|الجبل الأسود|بودغوريتسا|Podgorica|يورو|0.86;E|NL|هولندا|أمستردام|Amsterdam|يورو|0.86;E|MK|مقدونيا الشمالية|سكوبيه|Skopje|دينار مقدوني|53;E|NO|النرويج|أوسلو|Oslo|كرونة نرويجية|10.2;E|PL|بولندا|وارسو|Warsaw|زلوتي|3.65;E|PT|البرتغال|لشبونة|Lisbon|يورو|0.86;E|RO|رومانيا|بوخارست|Bucharest|ليو روماني|4.4;E|RU|روسيا|موسكو|Moscow|روبل|80;E|SM|سان مارينو|سان مارينو|San Marino|يورو|0.86;E|RS|صربيا|بلغراد|Belgrade|دينار صربي|101;E|SK|سلوفاكيا|براتيسلافا|Bratislava|يورو|0.86;E|SI|سلوفينيا|ليوبليانا|Ljubljana|يورو|0.86;E|ES|إسبانيا|مدريد|Madrid|يورو|0.86;E|SE|السويد|ستوكهولم|Stockholm|كرونة سويدية|9.6;E|CH|سويسرا|جنيف|Geneva|فرنك سويسري|0.8;E|UA|أوكرانيا|كييف|Kyiv|هريفنيا|41.5;E|GB|بريطانيا|لندن|London|جنيه إسترليني|0.75;F|AO|أنغولا|لواندا|Luanda|كوانزا|915;F|BJ|بنين|كوتونو|Cotonou|فرنك أفريقي|565;F|BW|بوتسوانا|غابورون|Gaborone|بولا|13.5;F|BF|بوركينا فاسو|واغادوغو|Ouagadougou|فرنك أفريقي|565;F|BI|بوروندي|بوجمبورا|Bujumbura|فرنك بوروندي|2970;F|CV|الرأس الأخضر|برايا|Praia|إسكودو|95;F|CM|الكاميرون|ياوندي|Yaounde|فرنك أفريقي|565;F|CF|أفريقيا الوسطى|بانغي|Bangui|فرنك أفريقي|565;F|TD|تشاد|نجامينا|NDjamena|فرنك أفريقي|565;F|CG|الكونغو|برازافيل|Brazzaville|فرنك أفريقي|565;F|CD|الكونغو الديمقراطية|كينشاسا|Kinshasa|فرنك كونغولي|2850;F|CI|ساحل العاج|أبيدجان|Abidjan|فرنك أفريقي|565;F|GQ|غينيا الاستوائية|مالابو|Malabo|فرنك أفريقي|565;F|ER|إريتريا|أسمرة|Asmara|ناكفا|15;F|SZ|إسواتيني|مبابان|Mbabane|ليلانغيني|17.8;F|ET|إثيوبيا|أديس أبابا|Addis Ababa|بر|140;F|GA|الغابون|ليبرفيل|Libreville|فرنك أفريقي|565;F|GM|غامبيا|بانجول|Banjul|دالاسي|72;F|GH|غانا|أكرا|Accra|سيدي|12;F|GN|غينيا|كوناكري|Conakry|فرنك غيني|8650;F|GW|غينيا بيساو|بيساو|Bissau|فرنك أفريقي|565;F|KE|كينيا|نيروبي|Nairobi|شلن كيني|129;F|LS|ليسوتو|ماسيرو|Maseru|لوتي|17.8;F|LR|ليبيريا|مونروفيا|Monrovia|دولار ليبيري|200;F|MG|مدغشقر|أنتاناناريفو|Antananarivo|أرياري|4450;F|MW|ملاوي|ليلونغوي|Lilongwe|كواشا ملاوية|1750;F|ML|مالي|باماكو|Bamako|فرنك أفريقي|565;F|MU|موريشيوس|بورت لويس|Port Louis|روبية موريشيوسية|45;F|MZ|موزمبيق|مابوتو|Maputo|متكال|64;F|NA|ناميبيا|ويندهوك|Windhoek|دولار ناميبي|17.8;F|NE|النيجر|نيامي|Niamey|فرنك أفريقي|565;F|NG|نيجيريا|أبوجا|Abuja|نايرا|1530;F|RW|رواندا|كيغالي|Kigali|فرنك رواندي|1440;F|ST|ساو تومي وبرينسيب|ساو تومي|Sao Tome|دوبرا|21;F|SN|السنغال|داكار|Dakar|فرنك أفريقي|565;F|SC|سيشل|فيكتوريا|Victoria|روبية سيشلية|14.5;F|SL|سيراليون|فريتاون|Freetown|ليون|22700;F|ZA|جنوب أفريقيا|كيب تاون|Cape Town|راند|17.8;F|SS|جنوب السودان|جوبا|Juba|جنيه جنوب سوداني|4500;F|TZ|تنزانيا|دار السلام|Dar es Salaam|شلن تنزاني|2500;F|TG|توغو|لومي|Lome|فرنك أفريقي|565;F|UG|أوغندا|كمبالا|Kampala|شلن أوغندي|3600;F|ZM|زامبيا|لوساكا|Lusaka|كواشا زامبية|24;F|ZW|زيمبابوي|هراري|Harare|دولار|1;N|AG|أنتيغوا وباربودا|سانت جونز|St Johns|دولار شرق الكاريبي|2.7;N|BS|الباهاما|ناساو|Nassau|دولار باهامي|1;N|BB|باربادوس|بريدجتاون|Bridgetown|دولار باربادوسي|2;N|BZ|بليز|بلموبان|Belmopan|دولار بليزي|2;N|CA|كندا|تورونتو|Toronto|دولار كندي|1.38;N|CR|كوستاريكا|سان خوسيه|San Jose|كولون|505;N|CU|كوبا|هافانا|Havana|بيزو كوبي|120;N|DM|دومينيكا|روسو|Roseau|دولار شرق الكاريبي|2.7;N|DO|الدومينيكان|سانتو دومينغو|Santo Domingo|بيزو دومينيكاني|62;N|SV|السلفادور|سان سلفادور|San Salvador|دولار|1;N|GD|غرينادا|سانت جورجز|St Georges|دولار شرق الكاريبي|2.7;N|GT|غواتيمالا|غواتيمالا|Guatemala City|كتزال|7.7;N|HT|هايتي|بورت أو برنس|Port-au-Prince|غورد|131;N|HN|هندوراس|تيغوسيغالبا|Tegucigalpa|لمبيرا|26;N|JM|جامايكا|كينغستون|Kingston|دولار جامايكي|160;N|MX|المكسيك|مكسيكو سيتي|Mexico City|بيزو مكسيكي|18.5;N|NI|نيكاراغوا|ماناغوا|Managua|كوردوبا|36.7;N|PA|بنما|بنما|Panama City|دولار|1;N|KN|سانت كيتس ونيفيس|باستير|Basseterre|دولار شرق الكاريبي|2.7;N|LC|سانت لوسيا|كاستريس|Castries|دولار شرق الكاريبي|2.7;N|VC|سانت فنسنت والغرينادين|كينغستاون|Kingstown|دولار شرق الكاريبي|2.7;N|TT|ترينيداد وتوباغو|بورت أوف سبين|Port of Spain|دولار ترينيدادي|6.8;N|US|أمريكا|نيويورك|New York|دولار|1;L|AR|الأرجنتين|بوينس آيرس|Buenos Aires|بيزو أرجنتيني|1400;L|BO|بوليفيا|لاباز|La Paz|بوليفيانو|6.9;L|BR|البرازيل|ريو دي جانيرو|Rio de Janeiro|ريال برازيلي|5.4;L|CL|تشيلي|سانتياغو|Santiago|بيزو تشيلي|950;L|CO|كولومبيا|بوغوتا|Bogota|بيزو كولومبي|4000;L|EC|الإكوادور|كيتو|Quito|دولار|1;L|GY|غيانا|جورجتاون|Georgetown|دولار غياني|209;L|PY|باراغواي|أسونسيون|Asuncion|غواراني|7300;L|PE|بيرو|ليما|Lima|سول|3.5;L|SR|سورينام|باراماريبو|Paramaribo|دولار سورينامي|38;L|UY|الأوروغواي|مونتيفيديو|Montevideo|بيزو أوروغواي|40;L|VE|فنزويلا|كاراكاس|Caracas|بوليفار|200;O|AU|أستراليا|سيدني|Sydney|دولار أسترالي|1.53;O|FJ|فيجي|سوفا|Suva|دولار فيجي|2.25;O|KI|كيريباتي|تاراوا|Tarawa|دولار أسترالي|1.53;O|MH|جزر مارشال|ماجورو|Majuro|دولار|1;O|FM|ميكرونيزيا|باليكير|Palikir|دولار|1;O|NR|ناورو|يارين|Yaren|دولار أسترالي|1.53;O|NZ|نيوزيلندا|أوكلاند|Auckland|دولار نيوزيلندي|1.7;O|PW|بالاو|نجيرولمود|Ngerulmud|دولار|1;O|PG|بابوا غينيا الجديدة|بورت مورسبي|Port Moresby|كينا|4.1;O|WS|ساموا|آبيا|Apia|تالا|2.75;O|SB|جزر سليمان|هونيارا|Honiara|دولار جزر سليمان|8.4;O|TO|تونغا|نوكوالوفا|Nukualofa|بانغا|2.35;O|TV|توفالو|فونافوتي|Funafuti|دولار أسترالي|1.53;O|VU|فانواتو|بورت فيلا|Port Vila|فاتو|120";
const REG={A:["🌙","الدول العربيّة","🌴"],S:["🏯","آسيا","🌳"],E:["🏰","أوروبا","🌳"],F:["🦁","أفريقيا","🌴"],N:["🗽","أمريكا الشماليّة","🌴"],L:["🦜","أمريكا الجنوبيّة","🌴"],O:["🏝️","أوقيانوسيا","🌴"]};
const ROMA={"ا":"a","أ":"a","إ":"i","آ":"a","ب":"b","ت":"t","ث":"th","ج":"j","ح":"h","خ":"kh","د":"d","ذ":"dh","ر":"r","ز":"z","س":"s","ش":"sh","ص":"s","ض":"d","ط":"t","ظ":"z","ع":"ʿ","غ":"gh","ف":"f","ق":"q","ك":"k","ل":"l","م":"m","ن":"n","ه":"h","ة":"a","و":"u","ي":"i","ى":"a","ء":"'","ئ":"'","ؤ":"'"," ":" "};
const rom=t=>String(t).split(" ").map(w=>{let o="",x=w;if(x.startsWith("ال")&&x.length>3){o="al-";x=x.slice(2);}return o+[...x].map((c,i)=>i===0&&c==="ي"?"y":i===0&&c==="و"?"w":(ROMA[c]!==undefined?ROMA[c]:"")).join("");}).join(" ");
const sig2=v=>{if(v<1)return 1;if(v<20)return Math.round(v);const p=Math.pow(10,Math.floor(Math.log10(v))-1);return Math.round(v/p)*p;};
const flagOf=c=>String.fromCodePoint(...[...c].map(x=>0x1F1E6+x.charCodeAt(0)-65));
let ENN=null;try{ENN=new Intl.DisplayNames(["en"],{type:"region"});}catch(e){}
const DESTS={};CTRY.split(";").forEach(r=>{const [rg,iso,cty,city,cityEn,cur,usd]=r.split("|");const n=sig2(+usd*26.67),fare=sig2(n*.4),fmt=x=>x.toLocaleString("ar-EG");
  DESTS[iso.toLowerCase()]={ar:city,tr:rom(city),en:cityEn,cty,ctyTr:rom(cty),ctyEn:(ENN&&ENN.of(iso))||iso,e:flagOf(iso),tree:REG[rg][2],cur,curTr:rom(cur),curEn:"the money of "+((ENN&&ENN.of(iso))||iso),n,amt:fmt(n)+" "+cur,amtTr:n+" "+rom(cur),fare:fmt(fare)+" "+cur,reg:rg};});
let TRIP_DEST="ae";const DST=()=>DESTS[TRIP_DEST]||DESTS.ae;

/* ======================= the places (data) =======================
   floor: {name, w, d, out(outdoor), floor, wall, rooms:[{x,z,w,d,door,label,lift}], props:[...], npcs:[{id,e,name,x,z}]}
   props: ["box",x,z,w,d,h,col] · ["emo",e,x,z,size,y] · ["sign",text,x,z,ry,y,bg] · ["carpet",x,z,w,d,col] · ["chairs",x,z,n,ry]
          ["table",x,z] · ["tree",x,z] · ["water",x,z,w,d] · ["shelf",x,z,len,items] · ["obj",id,e,x,z,size,label]           */
const RICE=[["🍚","كبسة دجاج","kabsat dajaj",22],["🍛","مندي لحم","mandi lahm",30],["🍚","رز بخاري","ruzz bukhari",20],["🍛","برياني","biryani",24],["🍚","مضغوط دجاج","madghut dajaj",21],["🍲","مقلوبة","maqluba",25]];
const DRINKS=[["🥛","لبن","laban",3],["🧃","عصير برتقال","ʿasir burtuqal",4],["💧","ماء","ma'",1]];
let SHOP=[["🍎 فواكه وخضار",[["🍎","تفّاح"],["🍌","موز"],["🍊","برتقال"],["🍇","عنب"],["🥕","جزر"],["🍅","طماطم"]]],["🥛 ألبان ومخبز",[["🥛","حليب"],["🧀","جبن"],["🥚","بيض"],["🧈","زبدة"],["🍞","خبز"],["🥐","كرواسون"]]],
  ["🧃 مشروبات وحلويات",[["🧃","عصير"],["💧","ماء"],["☕","قهوة"],["🍵","شاي"],["🍪","بسكويت"],["🍫","شوكولاتة"]]],["🧼 تنظيف ورز",[["🧼","صابون"],["🧻","مناديل"],["🪥","فرشاة أسنان"],["🧴","شامبو"],["🍚","رز"],["🧂","ملح"]]]];
const PRICE={"تفّاح":5,"موز":4,"برتقال":3,"عنب":6,"جزر":2,"طماطم":2,"حليب":6,"جبن":9,"بيض":8,"زبدة":7,"خبز":3,"كرواسون":4,"عصير":4,"ماء":1,"قهوة":12,"شاي":7,"بسكويت":3,"شوكولاتة":4,"صابون":4,"مناديل":6,"فرشاة أسنان":5,"شامبو":12,"رز":15,"ملح":1};
const LIFT=(x,z,door)=>({x,z,w:2.4,d:2.4,door:door||"e",label:"🛗 المصعد",lift:1});
function PLACES(){return {
  doctor:{name:"🏥 مستشفى المدينة",floors:[
    {name:"الاستقبال",w:22,d:18,floor:"#eceff1",wall:"#e0f2f1",rooms:[{x:7.5,z:-5.5,w:6,d:6,door:"w",label:"💊 الصيدليّة"},LIFT(-9.3,-6.8),{x:-8.6,z:1.5,w:3.8,d:4,door:"e",label:"🚻 دورة المياه"}],
      props:[["box",0,-3,4.6,1,1.1,"#90a4ae"],["sign","🛎️ الاستقبال",0,-5.2,0,2.7,"#00796b"],["sign","🏥 مستشفى المدينة",0,-8.9,0,2.5,"#00695c"],["chairs",3.2,3,5,Math.PI],["chairs",3.2,5,5,Math.PI],["emo","🪴",-3,-8.3,1.2],["emo","🪴",10,8.2,1.2],["emo","📺",-4,-8.85,1.1,2.2],["emo","🚰",-5.5,-8.4,.9],["box",9,-7.4,4,.8,1.1,"#80cbc4"]],
      npcs:[{id:"recep",e:"👩‍💼",name:"موظّفة الاستقبال",x:0,z:-4},{id:"pharm",e:"🧑‍⚕️",name:"الصيدلي",x:9,z:-8.2},{id:"old",e:"👴",name:"رجل ينتظر",x:5.6,z:3.9}]},
    {name:"الممرّضة والأشعّة",w:22,d:18,floor:"#e3f2fd",wall:"#e0f2f1",rooms:[{x:-1.5,z:-5.5,w:6,d:6,door:"s",label:"🌡️ غرفة الممرّضة"},{x:6.5,z:-5.5,w:6,d:6,door:"s",label:"🩻 الأشعّة"},LIFT(-9.3,-6.8)],
      props:[["chairs",2,3,6,Math.PI],["emo","⚖️",-3.5,-7.5,1],["emo","🩻",6.5,-7.6,2.2],["box",6.5,-6.8,2.2,1,.8,"#b0bec5"],["emo","🪴",10,8,1.2],["sign","الطابق الأوّل",-6.8,-8.9,0,2.5,"#1565c0"]],
      npcs:[{id:"nurse",e:"👩‍⚕️",name:"الممرّضة",x:-1.5,z:-6.6},{id:"xray",e:"🧑‍🔬",name:"فنّي الأشعّة",x:5,z:-6.6}]},
    {name:"عيادة الطبيب",w:22,d:18,floor:"#f1f8e9",wall:"#e0f2f1",rooms:[{x:-1,z:-5.5,w:7,d:6,door:"s",label:"🩺 عيادة الطبيب"},{x:7,z:-5.5,w:5,d:6,door:"s",label:"🧸 عيادة الأطفال"},{x:4.5,z:5,w:9,d:5,door:"n",label:"🛏️ غرفة المرضى"},LIFT(-9.3,-6.8)],
      props:[["box",-2.6,-7.6,2,1,.8,"#8d6e63"],["box",-2.6,-6.6,.5,.5,.5,"#37474f"],["bed",1.6,-6.8,0],["emo","🧸",7.5,-7.5,.9],["bed",1.5,6,Math.PI],["bed",4.5,6,Math.PI],["bed",7.5,6,Math.PI],["emo","🩺",-2.6,-7.6,.4,.95],["emo","💉",-2,-7.6,.35,.95],["sign","الطابق الثاني",-6.8,-8.9,0,2.5,"#1565c0"]],
      npcs:[{id:"doctor",e:"👨‍⚕️",name:"الطبيب",x:-1,z:-6.9},{id:"sick",e:"🤒",name:"مريض",x:3,z:4.3}]}],
    goals:[["npc","recep","كلّم موظّفة الاستقبال 🛎️"],["npc","nurse","اركب المصعد 🛗 إلى الطابق الأوّل وكلّم الممرّضة 🌡️"],["npc","doctor","اصعد إلى الطابق الثاني — عيادة الطبيب 🩺"],["npc","pharm","انزل إلى الصيدليّة 💊 في الطابق الأرضي وخذ الدواء"]]},
  work:{name:"🏢 شركة المدينة",floors:[
    {name:"المدخل",w:20,d:16,floor:"#cfd8dc",wall:"#eceff1",rooms:[LIFT(-8.3,-5.8)],
      props:[["box",0,-2,3.6,1,1.1,"#546e7a"],["sign","🏢 شركة المدينة",0,-7.9,0,2.5,"#37474f"],["box",5.5,3,3,1,.5,"#8d6e63"],["box",5.5,2.4,3,.3,1,"#6d4c41"],["emo","🪴",8.5,-7,1.3],["emo","🪴",-3,-7.3,1.3],["emo","🕒",3,-7.95,1,2.3]],
      npcs:[{id:"guard",e:"💂",name:"حارس الأمن",x:0,z:-3}]},
    {name:"المكاتب",w:20,d:16,floor:"#d7ccc8",wall:"#eceff1",rooms:[LIFT(-8.3,-5.8)],
      props:[["desk",-1,-4],["desk",2.5,-4],["desk",6,-4],["desk",-1,0],["desk",2.5,0],["desk",6,0],["emo","🖨️",8.5,4,1],["emo","☕",-5,4,.9],["box",-5,4,1.2,.6,.9,"#795548"],["sign","الطابق الأوّل — المكاتب",-4,-7.9,0,2.5,"#1565c0"]],
      npcs:[{id:"sara",e:"👩‍💻",name:"سارة (زميلتك)",x:2.5,z:1.1},{id:"ali",e:"👨‍💻",name:"علي",x:6,z:-2.9}]},
    {name:"المدير",w:20,d:16,floor:"#bcaaa4",wall:"#eceff1",rooms:[{x:4,z:-4,w:7,d:6,door:"s",label:"👔 مكتب المدير"},{x:-3,z:-4,w:6,d:6,door:"s",label:"📊 غرفة الاجتماعات"},LIFT(-8.3,-5.8)],
      props:[["box",4,-5,2.4,1.1,.8,"#5d4037"],["box",-3,-4.5,3.2,1.6,.75,"#8d6e63"],["emo","📊",-3,-6.9,1.2,1.8],["emo","🏆",6.5,-6.6,.8,1.4],["sign","الطابق الثاني",3,6.9,Math.PI,2.5,"#1565c0"]],
      npcs:[{id:"boss",e:"👨‍💼",name:"المدير",x:4,z:-6}]}],
    goals:[["npc","guard","سلّم على حارس الأمن 💂"],["npc","sara","اركب المصعد 🛗 إلى الطابق الأوّل وكلّم زميلتك سارة"],["npc","boss","اصعد إلى الطابق الثاني — مكتب المدير 👔"]]},
  airport:{name:"✈️ مطار الملك خالد الدولي",bsmt:1,floors:[
    {name:"صالة المغادرة",w:34,d:24,floor:"#e6e8eb",wall:"#f4f6f8",win:1,noExit:1,rooms:[LIFT(-14.8,-9.8)],
      props:[["dec","fids",0,-11.8,0],
        ["dec","counter",-7,-6,0,3.4],["dec","counter",0,-6,0,3.4],["dec","counter",7,-6,0,3.4],
        
        ["sign","✈️ السعوديّة · SAUDIA",-7,-5.62,0,.62,"#00695c"],["sign","✈️ طيران ناس · flynas",0,-5.62,0,.62,"#283593"],["sign","✈️ طيران أديل · flyadeal",7,-5.62,0,.62,"#00838f"],
        ["sign","🧳 تسجيل الحقائب · Check-in",-11,-11.85,0,3.2,"#1565c0"],
        ["box",-2.2,-3.3,.08,.9,.08,"#9e9e9e"],["box",2.2,-3.3,.08,.9,.08,"#9e9e9e"],["box",0,-3.3,4.4,.05,.04,"#c62828",.9],
        ["box",11,2,.3,.6,2.4,"#78909c"],["box",13,2,.3,.6,2.4,"#78909c"],["box",12,2,2.3,.6,.25,"#78909c",2.3],["box",9,2.1,2,.7,.9,"#37474f"],["box",9,2.1,2.2,.05,.06,"#212121",.9],["sign","🛃 التفتيش الأمني",12,1.65,0,2.9,"#c62828"],["dec","counter",8,-3.2,0,2.6],["sign","🛂 الجوازات · Passport control",8,-2.82,0,2.4,"#4a148c"],
        ["dec","pillar",-6,3,0],["dec","pillar",6,3,0],["dec","pillar",-6,9,0],["dec","pillar",6,9,0],
        ["dec","counter",14,9.5,Math.PI/2,2.6],["sign","☕ مقهى المطار",15.8,9.5,-Math.PI/2,2.6,"#6d4c41"],["emo","☕",14,9.5,0.55,1.425],["emo","🥐",14,10.3,0.45,1.375],
        ["dec","plant",-16,10,0],["dec","plant",-16,4,0],["dec","plant",16,-4,0],
        ["chairs",-11,5,5,0],["chairs",-11,7,5,Math.PI],
        ["emo","🧳",-9.5,4.6,0.7,0.35],["emo","🧳",-12.6,7.6,0.7,0.35],["emo","🧍‍♂️",-3,6,1.7,0.85],["emo","🧳",-2.5,6.2,0.7,0.35],["emo","🚶‍♀️",3,7,1.7,0.85],["emo","🧳",3.6,7,0.7,0.35],
        ["emo","👨‍👩‍👧",-4,-1.8,1.6,0.8],["emo","🧳",-3.2,-1.6,0.7,0.35],["emo","🧔",4.5,-1.8,1.6,0.8],["emo","🛄",5.2,-1.6,0.7,0.35],
        ["sign","📢 نرجو مراقبة الشاشات · Please watch the screens",-9,11.85,Math.PI,2.6,"#37474f"],["sign","🛗 المصعد: B موقف السيّارات · ١ البوّابات",-14.8,-8.1,0,2.4,"#2e7d32"]],
      npcs:[{id:"agent",e:"👩‍✈️",name:"موظّفة الطيران",x:0,z:-7.1},{id:"passp",e:"👨‍💼",name:"موظّف الجوازات",x:8,z:-4.3},{id:"police",e:"👮",name:"ضابط التفتيش",x:12.2,z:3.2},
        {id:"w1",e:"🧔",name:"مسافر ينتظر",x:-12,z:5.6,sit:1},{id:"w2",e:"🧕",name:"مسافرة مع حقيبتها",x:-9,z:-1.5},{id:"w3",e:"👴",name:"رجل كبير مسافر",x:9,z:8}]},
    {name:"البوّابات",w:34,d:24,floor:"#d5d9de",wall:"#eef3f8",win:1,rooms:[LIFT(-14.8,-9.8)],
      props:[["chairs",-5,1,7,0],["chairs",-5,3,7,Math.PI],["chairs",-5,6,7,0],["chairs",-5,8,7,Math.PI],["chairs",7,4,5,0],["chairs",7,6,5,Math.PI],
        ["dec","counter",0,-7,0,3],["sign","🚪 البوّابة ٣ · Gate 3",0,-9.6,0,2.8,"#1565c0"],["dec","fids",-8.5,-11.8,0,1],
        ["emo","✈️",4,-15,7,3.2],["emo","✈️",-10,-17,5,4.2],["emo","🛫",13,-18,4,9],
        ["obj","board","🛫",5,-9.9,1.3,"ممرّ الصعود إلى الطائرة"],["sign","🛫 الصعود إلى الطائرة · Boarding",5,-10.8,0,2.9,"#2e7d32"],
        ["dec","counter",13,8.5,Math.PI/2,3],["sign","🛍️ السوق الحرّة · Duty Free",15.8,8.5,-Math.PI/2,2.7,"#6a1b9a"],["emo","🧴",13,8,0.5,1.4],["emo","🍫",13,9,0.5,1.4],["emo","🧸",13,9.6,0.5,1.4],
        ["dec","plant",-16,10,0],["dec","plant",16,-3,0],["dec","pillar",-11,0,0],["dec","pillar",11,0,0],
        ["emo","🧳",-2.2,1.6,0.7,0.35],["emo","👨‍👧",2.5,9,1.6,0.8],["emo","🚶",-12,9,1.7,0.85],["emo","🧳",-11.4,9,0.7,0.35],["emo","👩‍💻",-6,1.1,1.2,0.6]],
      npcs:[{id:"gate",e:"🧑‍✈️",name:"موظّف البوّابة",x:0,z:-7.9},{id:"trav",e:"🧕",name:"مسافرة",x:7,z:4.6,sit:1},{id:"w4",e:"👦",name:"ولد ينتظر الطائرة",x:-3,z:6.6,sit:1}]}],
    goals:[["npc","agent","سجّل حقيبتك عند موظّفة الطيران 🧳"],["npc","passp","اذهب إلى الجوازات 🛂 وقُل اسمك ووجهتك"],["npc","police","مُرّ من التفتيش 🛃 وكلّم الضابط"],["npc","gate","اركب المصعد 🛗 إلى البوّابات وكلّم موظّف البوّابة"],["obj","board","اذهب إلى ممرّ الصعود 🛫 وادخل الطائرة"]],next:"plane"},
  masjid:{name:"🕌 المسجد",floors:[
    {name:"المسجد",w:22,d:20,floor:"#e0e0e0",wall:"#fffde7",rooms:[{x:7.5,z:6,w:6,d:5,door:"w",label:"🚰 مكان الوضوء"}],
      props:[["carpet",0,-3.5,20,11,"#2e7d32"],["rows",0,-3.5,20,11],["box",0,-9.65,2.6,.5,3,"#c8a165"],["sign","🕌",0,-9.35,0,3.4,"#2e7d32"],["box",2.6,-8.9,1.2,1.4,1.2,"#8d6e63"],["box",2.6,-8.4,1.2,.5,.6,"#8d6e63"],
        ["box",-6,-9.6,2.4,.5,1.4,"#6d4c41"],["emo","📖",-6,-9.4,.7,1.6],["emo","💡",0,-3,1,3.3],["emo","💡",-5,-3,1,3.3],["emo","💡",5,-3,1,3.3],["obj","shoes","👟",-6,7.6,1.1,"رفّ الأحذية"],["box",-6,8.3,3,.6,1.1,"#8d6e63"],
        ["obj","wudu","🚰",8.6,7.5,1,"صنبور الوضوء"],["obj","pray","🧎",0,-7.2,1,"الصفّ الأوّل"]],
      npcs:[{id:"imam",e:"👳",name:"الإمام",x:-1.8,z:-8.3},{id:"man",e:"🧔",name:"مصلٍّ",x:5,z:-1.5}]}],
    goals:[["obj","shoes","اخلع حذاءك وضعه في الرفّ 👟"],["obj","wudu","توضّأ في مكان الوضوء 🚰"],["npc","imam","سلّم على الإمام 👳"],["obj","pray","قِف في الصفّ الأوّل وصلِّ 🧎"]]},
  souq:{name:"🛒 السوبرماركت",floors:[
    {name:"السوبرماركت",w:26,d:20,floor:"#fafafa",wall:"#fff8e1",rooms:[],
      props:[["shelf",-8,-3,9,0],["shelf",-3,-3,9,1],["shelf",2,-3,9,2],["shelf",7,-3,9,3],["box",-6,5,2.6,1,1,"#90a4ae"],["box",-1,5,2.6,1,1,"#90a4ae"],["sign","💳 الكاشير",-3.5,7.2,Math.PI,2.7,"#c62828"],["emo","🛒",9,7.5,1.3],["emo","🛒",10,7.8,1.3],["sign","🛒 سوبرماركت المدينة",0,-9.9,0,2.6,"#6a1b9a"]],
      npcs:[{id:"cash",e:"👩‍💼",name:"الكاشيرة",x:-6,z:5.9},{id:"worker",e:"🧑‍🔧",name:"موظّف السوبرماركت",x:-0.5,z:-6.5}]}],
    goals:[["buy",3,"خذ ٣ أشياء: انقر على المنتجات في الرفوف 🧺"],["npc","cash","ادفع عند الكاشيرة 💳"]]},
  restaurant:{name:"🍚 مطعم الرز",floors:[
    {name:"المطعم",w:20,d:16,floor:"#bcaaa4",wall:"#ffe0b2",rooms:[],
      props:[["table",-5,0],["table",0,0],["table",5,0],["table",-5,4],["table",5,4],["box",0,-6.5,8,1,1.1,"#8d6e63"],["sign","🍚 كبسة · مندي · بخاري · برياني · مضغوط · مقلوبة",0,-7.9,0,2.6,"#bf360c"],["emo","🍲",-2.5,-6.8,.9,1.4],["emo","🔥",2.5,-6.8,.9,1.4],["box",7.5,-5.5,1.6,1.2,1.1,"#6d4c41"],["emo","🪴",-9,7,1.2],["obj","table","🪑",0,4,1,"اجلس هنا"]],
      npcs:[{id:"waiter",e:"🤵",name:"النادل",x:-1,z:-5.4},{id:"cashier",e:"🧑‍💼",name:"الكاشير",x:7.5,z:-6.6}]}],
    goals:[["npc","waiter","اطلب طبق الرز من النادل 🤵"],["obj","table","اجلس على الطاولة وكُل 🪑"],["npc","cashier","ادفع الحساب عند الكاشير 🧾"]]},
  pharmacy:{name:"💊 الصيدليّة",floors:[
    {name:"الصيدليّة",w:14,d:12,floor:"#e0f2f1",wall:"#ffffff",rooms:[],
      props:[["box",0,-3,4.6,1,1.1,"#4db6ac"],["box",-6.3,-1,.8,6,2.2,"#b2dfdb"],["box",6.3,-1,.8,6,2.2,"#b2dfdb"],["emo","💊",-5.8,-2,.7,1.4],["emo","🧴",-5.8,0,.7,1.4],["emo","🩹",5.8,-2,.7,1.4],["emo","🌡️",5.8,0,.7,1.4],["sign","💊 صيدليّة الشفاء",0,-5.9,0,2.4,"#00796b"]],
      npcs:[{id:"ph",e:"🧑‍⚕️",name:"الصيدلانيّ",x:0,z:-4}]}],
    goals:[["npc","ph","اطلب الدواء من الصيدلانيّ 💊"]]},
  barber:{name:"💈 الحلّاق",floors:[
    {name:"محلّ الحلاقة",w:14,d:12,floor:"#fafafa",wall:"#e3f2fd",rooms:[],
      props:[["sign","🪞",-3.5,-5.9,0,1.8,"#90caf9"],["sign","🪞",0,-5.9,0,1.8,"#90caf9"],["sign","🪞",3.5,-5.9,0,1.8,"#90caf9"],["emo","💺",-3.5,-4.8,1.3],["emo","💺",3.5,-4.8,1.3],["obj","chair","💺",0,-4.8,1.3,"كرسي الحلاقة"],["chairs",-3,3.6,4,Math.PI],["emo","💈",6.3,-5.5,1.4],["sign","💈 صالون الأناقة",0,5.9,Math.PI,2.5,"#c62828"],
        ["box",3.8,2.6,1.4,.8,.75,"#8d6e63"],["obj","catalog","📖",3.8,2.6,.6,"كتالوج القصّات"],["sign","📖 اختر قصّتك",3.8,5.9,Math.PI,2.3,"#6a1b9a"],["emo","🪴",6,4.8,1.1],["emo","📺",-6.6,0,1,1.9]],
      npcs:[{id:"barb",e:"💇‍♂️",name:"الحلّاق",x:1.4,z:-3.8},{id:"w1",e:"🧔",name:"زبون ينتظر",x:-4.05,z:3.6,sit:1},{id:"w2",e:"👦",name:"ولد ينتظر",x:-2.65,z:3.6,sit:1},{id:"w3",e:"👴",name:"رجل كبير",x:-6.2,z:-1.5}]}],
    goals:[["obj","catalog","اقرأ كتالوج القصّات 📖 واختر قصّة"],["npc","barb","قُل للحلّاق القصّة التي اخترتها ✂️"],["obj","chair","اجلس على كرسي الحلاقة 💺"],["npc","barb","ادفع للحلّاق واشكره 💵"]]},
  beach:{name:"🏖️ الشاطئ",floors:[
    {name:"الشاطئ",w:40,d:30,out:1,floor:"#ffe0a3",rooms:[],
      props:[["water",0,-11,40,8],["emo","⛱️",-8,-2,2.4],["emo","⛱️",3,-3,2.4],["emo","⛱️",12,-1,2.4],["emo","🏰",-2,1,1.2],["emo","🐚",6,3,.6],["emo","⛵",6,-16,3,1.6],["box",9.5,-4.5,1.4,1.4,2.4,"#ffffff"],["emo","🏊",9.5,-4.5,1.4,3.2],["box",-12,2,1.6,1,1,"#ff8a65"],["emo","🍦",-12,2,1,1.6],["emo","🌴",-17,-3,4],["emo","🌴",17,-3,4]],
      npcs:[{id:"ice",e:"🧑‍🍳",name:"بائع الآيس كريم",x:-12,z:3.2},{id:"guard",e:"🏊",name:"المنقذ",x:8,z:-4},{id:"kid",e:"👧",name:"بنت تلعب",x:-1,z:2.2}]}],
    goals:[["npc","ice","اشترِ آيس كريم 🍦"],["npc","guard","اسأل المنقذ عن البحر 🏊"]]},
  plane:{name:"✈️ الطائرة — الرياض ← "+DST().ar,after:"fly",floors:[
    {name:"داخل الطائرة",w:6,d:26,floor:"#3949ab",wall:"#eceff1",plane:1,noExit:1,rooms:[{x:0,z:-11,w:6,d:4,door:"s",label:"🧑‍✈️ قمرة القيادة"}],
      props:[["chairs",-1.75,-7.0,2,0],["chairs",1.75,-7.0,2,0],["chairs",-1.75,-5.4,2,0],["chairs",1.75,-5.4,2,0],["chairs",-1.75,-3.8,2,0],["chairs",1.75,-3.8,2,0],["chairs",-1.75,-2.2,2,0],["chairs",1.75,-2.2,2,0],["chairs",-1.75,-0.6,2,0],["chairs",1.75,-0.6,2,0],["chairs",-1.75,1.0,2,0],["chairs",1.75,1.0,2,0],["chairs",-1.75,2.6,2,0],["chairs",1.75,2.6,2,0],["chairs",-1.75,4.2,2,0],["chairs",1.75,4.2,2,0],["chairs",-1.75,5.8,2,0],["chairs",1.75,5.8,2,0],["chairs",-1.75,7.4,2,0],["chairs",1.75,7.4,2,0],["chairs",-1.75,9.0,2,0],["chairs",1.75,9.0,2,0],["box",-2.55,1,.8,17,.45,"#cfd8dc",2.2],["box",2.55,1,.8,17,.45,"#cfd8dc",2.2],["sign","✈️ الرياض ← "+DST().ar,-1.9,-8.85,0,2.3,"#0d47a1"],
        ["box",0,-12.5,5.6,.8,.95,"#263238"],["box",-.9,-11.4,.7,.7,.5,"#5d4037"],["box",.9,-11.4,.7,.7,.5,"#5d4037"],["obj","pilot","💺",-.9,-11.3,.7,"مقعد الطيّار"],["emo","🕹️",-.9,-12.2,.35,1.05],["emo","🕹️",.9,-12.2,.35,1.05]],
      npcs:[{id:"stew",e:"👩‍✈️",name:"المضيفة",x:-.7,z:8.2},{id:"capt",e:"🧑‍✈️",name:"الكابتن",x:.9,z:-10.2}]}],
    goals:[["npc","stew","أعطِ المضيفة بطاقة الصعود 🎫"],["npc","capt","ادخل قمرة القيادة وكلّم الكابتن 🧑‍✈️"],["obj","pilot","اجلس في مقعد الطيّار وقُد الطائرة ✈️"]]},
  arrivals:{name:"🛬 مطار "+DST().ar+" — الوصول",next:"hotels",floors:[
    {name:"صالة الوصول",w:28,d:20,floor:"#eceff1",wall:"#fff3e0",noExit:1,rooms:[],
      props:[["box",-7,-4,8,2.2,.7,"#455a64"],["emo","🧳",-9.5,-4,.8,1.1],["emo","💼",-8,-4.3,.7,1.05],["emo","🧳",-5,-3.8,.8,1.1],["obj","bag","🧳",-6.6,-2.4,.9,"حقيبتك"],["sign","🧳 سير الحقائب — الرحلة ٣٠٤",-8,-9.85,0,2.7,"#0d47a1"],
        ["box",5.5,-6,3.2,1,1.1,"#00897b"],["sign","💱 صرف العملات",5.5,-9.85,0,2.7,"#00695c"],["sign","أهلاً بكم في "+DST().ar+" "+DST().e,-1.2,-9.85,0,3.1,"#ef6c00"],
        ["box",11.5,2,1,3.2,1.1,"#fbc02d"],["sign","🚕 حجز تاكسي",13.85,2,-Math.PI/2,2.7,"#f57f17"],["emo",DST().tree,-13,8,2.2],["emo",DST().tree,13,8,2.2],["chairs",-2,5,5,0]],
      npcs:[{id:"exch",e:"🧑‍💼",name:"موظّف الصرافة",x:5.5,z:-7},{id:"taxitk",e:"👨‍💼",name:"موظّف التاكسي",x:12.6,z:2},{id:"porter",e:"🧑‍🔧",name:"عامل المطار",x:-2.5,z:-3}]}],
    goals:[["obj","bag","خذ حقيبتك من سير الحقائب 🧳"],["npc","exch","اصرف الريالات إلى دراهم 💱"],["npc","taxitk","احجز تاكسي إلى الفندق 🚕"]]},
  newapt:{name:"🏢 عمارة اللؤلؤة — شقّتك الجديدة",final:1,floors:[
    {name:"المدخل",w:18,d:14,floor:"#d7ccc8",wall:"#fffde7",rooms:[LIFT(-7.3,-4.8)],
      props:[["box",3,-4,3,1,1.1,"#6d4c41"],["sign","🏢 عمارة اللؤلؤة",3,-6.85,0,2.7,"#6d4c41"],["emo","📬",-3,-6.6,.9,1.3],["emo","🪴",7.5,-6,1.3],["emo","🪴",-3.5,5.5,1.3]],
      npcs:[{id:"door",e:"💂",name:"حارس العمارة",x:3,z:-5}]},
    {name:"الطابق الأوّل",w:18,d:14,floor:"#c5cae9",wall:"#fffde7",rooms:[LIFT(-7.3,-4.8),{x:3,z:-4,w:5,d:5,door:"s",label:"🚪 شقّة ١٠١"}],props:[["sign","الطابق الأوّل",3,6.85,Math.PI,2.5,"#1565c0"],["emo","🪴",7.5,5.5,1.2]]},
    {name:"الطابق الثاني",w:18,d:14,floor:"#c5cae9",wall:"#fffde7",rooms:[LIFT(-7.3,-4.8),{x:2.5,z:-2,w:10,d:9,door:"s",label:"🏠 شقّتك ٢٠١"}],
      props:[["obj","aptdoor","🔑",2.5,3.4,.7,"باب شقّتك"],["bed",6,-5.3,0],["box",3.2,-6,1.2,.6,1.8,"#8d6e63"],["sign","🛏️ غرفة النوم",6,-6.35,0,2.5,"#3949ab"],["sign","🍳 المطبخ",-1,-6.35,0,2.5,"#ef6c00"],
        ["box",-1,-5.9,3,.8,1,"#eceff1"],["emo","🍳",-1.6,-5.9,.5,1.25],["emo","🚰",-.6,-5.9,.5,1.25],["emo","🧊",1,-6,1.2],["box",-1,-1.5,2.4,.9,.5,"#6d4c41"],["emo","🛋️",-1,-.9,1.3],["emo","📺",-1,1.8,1,1.2],["emo","🛁",7,1.5,1.2],["emo","🚽",5.8,1.8,.8],["obj","bagdown","🧳",4.3,-5.3,.8,"ضع الحقيبة هنا"]]}],
    goals:[["npc","door","سلّم على حارس العمارة 💂"],["obj","aptdoor","اركب المصعد 🛗 إلى الطابق الثاني وافتح باب شقّتك 🔑"],["obj","bagdown","ادخل شقّتك وضع حقيبتك في غرفة النوم 🧳"]]},
  metro:{name:"🚇 مترو الرياض — محطّة العليا",after:"metro",bsmt:1,floors:[
    {name:"صالة المحطّة",w:20,d:16,floor:"#eceff1",wall:"#ede7f6",rooms:[LIFT(-8.3,-5.8)],
      props:[["sign","🚇 مترو الرياض",0,-7.85,0,2.9,"#6a1b9a"],["box",3.5,-6.9,1.2,.8,1.6,"#7b1fa2"],["obj","ticket","🎫",3.5,-6.2,.7,"آلة التذاكر"],["sign","🎫 التذاكر",3.5,-7.85,0,2.4,"#4a148c"],
        ["box",-1,-1,.3,1.6,1,"#9e9e9e"],["box",1,-1,.3,1.6,1,"#9e9e9e"],["box",-3,-1,.3,1.6,1,"#9e9e9e"],["sign","🗺️ خريطة المترو",7.5,-7.85,0,2.6,"#1565c0"],["chairs",3,4.5,4,Math.PI],["emo","🪴",-8.5,6,1.2],["sign","🛗 إلى الرصيف",-8.3,-3.2,0,2.6,"#2e7d32"]],
      npcs:[{id:"mstaff",e:"🧑‍💼",name:"موظّف المحطّة",x:-1.8,z:-4},{id:"w1",e:"🧕",name:"مسافرة",x:2.3,z:4.5,sit:1},{id:"w2",e:"👨‍💼",name:"موظّف مسافر",x:4.4,z:4.5,sit:1}]},
    {name:"الرصيف",w:20,d:16,floor:"#cfd8dc",wall:"#ede7f6",rooms:[LIFT(-8.3,-5.8)],
      props:[["box",3,-7,13,1.6,2.6,"#fafafa"],["box",3,-6.15,13,.06,.35,"#7b1fa2",1],["box",3,-6.1,1.6,.1,2.1,"#455a64"],["obj","train","🚇",3,-5.5,.9,"باب القطار"],
        ["box",3,-4.9,14,.25,.03,"#ffd600"],["sign","🚇 القطار إلى المطار",3,-7.85,0,3.3,"#6a1b9a"],["chairs",1,4.5,5,Math.PI]],
      npcs:[{id:"w3",e:"👦",name:"ولد مع أبيه",x:-2,z:3}]}],
    train:{name:"🚇 داخل قطار مترو الرياض",train:1,w:3.4,d:18,floor:"#efe4cf",wall:"#f4f1ea",noExit:1,rooms:[],
      props:[["dec","mseat2",-1.18,-6.6,0],["dec","mseat2",1.18,-6.6,0],["dec","mseat2",-1.18,-2.2,0],["dec","mseat2",1.18,-2.2,0],["dec","mseat2",-1.18,2.2,Math.PI],["dec","mseat2",1.18,2.2,Math.PI],["dec","mseat2",-1.18,6.6,Math.PI],["dec","mseat2",1.18,6.6,Math.PI],["dec","ypole",0,-4.4,0],["dec","ypole",0,4.4,0],["dec","pole",.55,0,0],["dec","pole",-.55,0,0],["dec","pole",.55,-8,0],["dec","pole",-.55,8,0]],
      npcs:[{id:"w1",e:"🧔",name:"راكب",x:1.42,z:6.6,sit:1},{id:"w2",e:"👦",name:"ولد",x:.94,z:6.6,sit:1},{id:"w3",e:"🧕",name:"راكبة",x:-1.42,z:-6.6,sit:1}]},
    goals:[["npc","mstaff","اسأل موظّف المحطّة كيف تركب المترو 🗺️"],["obj","ticket","اشترِ تذكرة من الآلة 🎫"],["obj","train","اركب المصعد 🛗 إلى الرصيف وادخل القطار 🚇"]]},
  mall:{name:"🛍️ مول الرياض — محلّ الملابس",floors:[
    {name:"محلّ الملابس",w:20,d:16,floor:"#efe6d2",wall:"#fafafa",rooms:[{x:7.5,z:-5,w:4,d:4,door:"w",label:"🚪 غرفة القياس"}],
      props:[["pat","marble",0,0,20,16,5,4],["sign","👕 أزياء الرياض",-2,-7.85,0,2.8,"#ad1457"],["dec","rack",-5,-4,0,"#e53935"],["dec","rack",-5,0,0,"#1e88e5"],["dec","rack",-1.5,-4,0,"#43a047"],["dec","rack",-1.5,0,0,"#212121"],
        ["obj","rack","👕",-3.2,-2,.8,"رفّ الملابس"],["dec","counter",3,4.6,Math.PI,3.2],["sign","💳 الكاشير",3,7.85,Math.PI,2.6,"#4a148c"],["dec","plant",-8.8,7,0],["dec","plant",8.8,7,0],["emo","🧥",-8.6,-4,1.2],["emo","👗",-8.6,-1,1.2],["emo","👟",-8.6,2,.9],["obj","fitroom","🪞",8.3,-5.5,.8,"المرآة"],["dec","sofa",4,-.5,-Math.PI/2,"#ad1457"]],
      npcs:[{id:"seller",e:"👨‍💼",name:"البائع",x:-3.2,z:2.6},{id:"cashier",e:"👩‍💼",name:"الكاشير",x:3,z:5.6},{id:"w1",e:"🧕",name:"متسوّقة",x:-6.6,z:3.8},{id:"w2",e:"👦",name:"ولد يتسوّق",x:4,z:.4,sit:1}]}],
    goals:[["obj","rack","اختر ملابس من الرفّ 👕 (النوع والمقاس واللون)"],["npc","seller","اسأل البائع عن المقاس واللون 🗣️"],["obj","fitroom","جرّبها في غرفة القياس 🚪🪞"],["npc","cashier","ادفع عند الكاشير 💳"]]},
  post:{name:"📮 مكتب البريد",floors:[
    {name:"مكتب البريد",w:16,d:12,floor:"#eceff1",wall:"#fff8e1",rooms:[],
      props:[["dec","counter",0,-3.8,0,5],["sign","📮 البريد السعودي",0,-5.85,0,2.7,"#c62828"],["emo","⚖️",1.6,-3.8,.5,1.3],["emo","📦",-1.8,-3.8,.6,1.35],["box",-6,-4.6,1.4,1.2,1.4,"#8d6e63"],["emo","📦",-6,-4.6,.8,1.8],["emo","📮",6.6,4.6,1.4],
        ["box",4.5,1,1.6,.7,.8,"#90a4ae"],["obj","form","✍️",4.5,1,.6,"استمارة العنوان"],["sign","✍️ اكتب العنوان هنا",4.5,5.85,Math.PI,2.5,"#1565c0"],["chairs",-3,3.8,4,Math.PI],["dec","plant",7.2,-5.2,0]],
      npcs:[{id:"clerk",e:"🧑‍💼",name:"موظّف البريد",x:0,z:-4.7},{id:"w1",e:"👴",name:"رجل ينتظر",x:-4.05,z:3.8,sit:1},{id:"w2",e:"👩‍💼",name:"امرأة ترسل رسالة",x:-1.5,z:1}]}],
    goals:[["obj","form","اكتب العنوان على استمارة الطرد ✍️"],["npc","clerk","أرسل الطرد عند الموظّف 📦"]]},
  zoo:{name:"🦁 حديقة الحيوان",floors:[
    {name:"حديقة الحيوان",out:1,w:32,d:26,floor:"#9ccc65",wall:"#6d4c41",rooms:[],
      props:[["dec","pen",-9,-7,0,"🦁"],["dec","pen",0,-7,0,"🐘"],["dec","pen",9,-7,0,"🦒"],["dec","pen",-9,4,Math.PI,"🐒"],["dec","pen",9,4,Math.PI,"🐪"],
        ["obj","zlion","📋",-9,-3.6,.8,"لوحة الأسد"],["obj","zele","📋",0,-3.6,.8,"لوحة الفيل"],["obj","zgir","📋",9,-3.6,.8,"لوحة الزرافة"],["obj","zmon","📋",-9,.6,.8,"لوحة القرد"],["obj","zcam","📋",9,.6,.8,"لوحة الجمل"],
        ["sign","🦁 حديقة حيوان الرياض",0,12.85,Math.PI,3,"#2e7d32"],["tree",-14,10],["tree",14,10],["tree",-14,-1],["tree",14,-1],["chairs",0,6,3,Math.PI],["emo","🍦",4,9,1]],
      npcs:[{id:"keeper",e:"👨‍🌾",name:"حارس الحديقة",x:0,z:2},{id:"w1",e:"👧",name:"بنت تزور الحديقة",x:-4,z:7},{id:"w2",e:"👨‍💼",name:"أب مع أولاده",x:5,z:7}]}],
    goals:[["npc","keeper","سلّم على حارس الحديقة 👨‍🌾"],["obj","zlion","اقرأ لوحة الأسد 🦁"],["obj","zele","اقرأ لوحة الفيل 🐘"],["obj","zgir","اقرأ لوحة الزرافة 🦒"]]},
  desert:{name:"🏜️ رحلة البرّ — مخيّم في الصحراء",floors:[
    {name:"البرّ",out:1,night:1,w:34,d:28,floor:"#d9b77a",wall:"#c49a5a",rooms:[],
      props:[["dec","dune",-10,-8,0],["dec","dune",11,-9,0],["dec","dune",-12,8,0],["dec","dune",12,9,0],["dec","tent",-4,-3,0],["obj","tent","⛺",-4,-.8,.8,"الخيمة"],["dec","fire",2,0,0],["obj","fire","🪵",2,1,.7,"الحطب"],
        ["emo","🐪",8,-3,2.2],["box",-9,3,2.2,4,1.6,"#eceff1"],["emo","🚙",-9,3,2,1.9],["dec","sky",0,0,0],["obj","stars","🔭",5,4,.9,"التلسكوب"],["box",-1,2.6,2.6,.8,.15,"#8e1b1b"],["emo","🫖",-1,2.6,.5,.4]],
      npcs:[{id:"guide",e:"🧔",name:"المرشد",x:0,z:3.2},{id:"w1",e:"👦",name:"ولد في الرحلة",x:4,z:2.5}]}],
    goals:[["npc","guide","سلّم على المرشد 🧔"],["obj","tent","انصب الخيمة ⛺"],["obj","fire","أشعل النار 🔥"],["obj","stars","انظر إلى السماء وتعلّم الكلمات ✨"]]},
  boulevard:{name:"🎡 بوليفارد الرياض",floors:[
    {name:"البوليفارد",out:1,night:1,w:34,d:26,floor:"#37474f",wall:"#263238",rooms:[],
      props:[["dec","kiosk",-9,-6,0,"#e65100","🌯 شاورما"],["dec","kiosk",-3,-6,0,"#fbc02d","🌽 ذرة"],["dec","kiosk",3,-6,0,"#6d4c41","☕ كرك"],["dec","kiosk",9,-6,0,"#ec407a","🍦 آيس كريم"],
        ["dec","wheel",0,-10.5,0],["obj","wheel","🎡",4,-9,1,"العجلة الدوّارة"],["dec","lights",0,0,0],["dec","fountain",0,3,0],["sign","🎡 بوليفارد الرياض",0,12.85,Math.PI,3.2,"#6a1b9a"],["chairs",-8,6,4,Math.PI],["chairs",8,6,4,Math.PI]],
      npcs:[{id:"k1",e:"🧑‍🍳",name:"بائع الشاورما",x:-9,z:-6.9},{id:"k2",e:"👨‍🌾",name:"بائع الذرة",x:-3,z:-6.9},{id:"k3",e:"🧔",name:"بائع الكرك",x:3,z:-6.9},{id:"k4",e:"👩‍💼",name:"بائعة الآيس كريم",x:9,z:-6.9},{id:"w1",e:"👨‍💼",name:"زائر",x:-6,z:2},{id:"w2",e:"👧",name:"بنت مع أهلها",x:6,z:2}]}],
    goals:[["npc","k1","اطلب عشاء من كشك الشاورما 🌯"],["npc","k3","اشترِ مشروباً من كشك الكرك ☕"],["obj","wheel","اركب العجلة الدوّارة 🎡"]]},
  park:{name:"🌳 حديقة المرح",floors:[
    {name:"حديقة المرح",w:44,d:34,out:1,floor:"#8bc34a",rooms:[],
      props:[["pat","runner",0,0,3,32,1,8,.02],["pat","runner",0,0,42,3,8,1,.021],
        ["tree",-18,-13],["tree",-12,-14],["tree",12,-14],["tree",18,-12],["tree",-19,4],["tree",19,6],["tree",-17,13],["tree",17,14],["tree",-6,14],
        ["dec","swing",-11,-7,0],["obj","swing","🎢",-11,-5.4,.9,"الأرجوحة"],
        ["dec","slide",-3,-9,0],["obj","slide","🛝",-3,-6.2,.9,"الزحليقة"],
        ["dec","goal",14,-8,0],["obj","ball","⚽",14,-2.5,.55,"الكرة"],
        ["water",9,8,7,5],["emo","🦆",8,7.2,.7,.3],["emo","🦆",10.4,8.6,.7,.3],["emo","🦆",7.4,9.4,.6,.3],["obj","ducks","🍞",9,4.6,.6,"أطعم البطّ"],
        ["dec","icecart",-10,7,Math.PI/2],
        ["dec","fountain",0,0,0],
        ["box",-14,1,2.6,.6,.5,"#8d6e63"],["box",5,-12,2.6,.6,.5,"#8d6e63"],
        ["emo","🎈",-6,3,.9,2.6],["emo","🎈",-4.8,3.3,.9,2.9],["emo","🎈",-5.4,2.6,.9,2.4],["obj","balloons","🎈",-5.4,4.2,.7,"البالونات"],
        ["emo","🌷",-3,12,.6],["emo","🌼",3,12,.6],["emo","🌸",-2,13,.6],["emo","🌻",4,13,.7],["emo","🦋",6,-3,.6,2],["emo","🦋",-8,10,.5,2.3],["emo","🐦",12,-13,.6,4.2],
        ["emo","🧺",15,10,.8],["emo","🪁",-16,-2,1.4,5.5],["sign","🌳 حديقة المرح · Fun Park",0,-16.8,0,3.2,"#2e7d32"]],
      npcs:[{id:"kid",e:"👦",name:"يوسف",x:-1.5,z:-6.2},{id:"ice",e:"🧑‍🍳",name:"بائع الآيس كريم",x:-11.4,z:7},{id:"gard",e:"👨‍🌾",name:"البستاني",x:3,z:11},
        {id:"w1",e:"👧",name:"بنت تلعب",x:-12,z:-4},{id:"w2",e:"👵",name:"جدّة على المقعد",x:-14,z:1.6,sit:1},{id:"w3",e:"👨",name:"أب مع ابنه",x:12,z:-3}]}],
    goals:[["obj","swing","اركب الأرجوحة 🎢"],["npc","kid","كلّم يوسف 👦 والعبا على الزحليقة"],["obj","slide","انزل من الزحليقة 🛝 — ويييي!"],["obj","ball","اركل الكرة ⚽ في المرمى"],
      ["npc","ice","اشترِ آيس كريم 🍦 من البائع"],["obj","ducks","أطعم البطّ 🦆 في البحيرة"],["obj","balloons","اختر البالون باللون الصحيح 🎈"],["npc","gard","اسأل البستاني عن الزهور 🌷"]]}};}

/* a hotel with any number of floors; your room is on a random floor */
function HOTEL(h){const N=Math.max(3,Math.min(11,h.floors||5)),rf=h.rf||(1+Math.floor(Math.random()*(N-1))),num=rf*100+2,nm=h.name||"الفندق";
  const fl=[{name:"الاستقبال",w:20,d:16,floor:"#efe6d2",wall:"#f3e9d2",rooms:[LIFT(-8.3,-5.8)],
    props:[["pat","marble",0,0,20,16,5,4],["pat","rug",-3.5,2.4,5,3.4,1,1,.02],["dec","counter",2,-5.3,0,4.4],["box",2,-7.7,6,.25,2.6,"#5d4037",.0],["sign","🛎️ "+nm,2,-7.5,0,2.75,"#4e342e"],["dec","bellc",4.6,-5.3,0],
      ["dec","pillar",-4.5,-2.2,0],["dec","pillar",4.5,-2.2,0],["dec","pillar",-4.5,4.6,0],["dec","pillar",4.5,4.6,0],["dec","chand",0,0,0],["dec","chand",0,5,0],
      ["dec","sofa",-3.5,.9,Math.PI,"#6d1b1b"],["dec","sofa",-3.5,3.9,0,"#6d1b1b"],["dec","ctable",-3.5,2.4,0],["dec","lamp",-5.9,.9,0],["dec","lamp",-1.1,3.9,0],
      ["dec","cart",-7.5,4.8,.4],["dec","plant",8.8,-7.2,0],["dec","plant",-6.4,-7.2,0],["dec","plant",8.8,7,0],["dec","plant",-8.8,7,0],["emo","🕰️",6.5,-7.85,.9,2.3],["dec","sofa",6.5,3.5,-Math.PI/2,"#37474f"]],
    npcs:[{id:"hrecep",e:"🤵",name:"موظّف الاستقبال",x:2,z:-6.2},{id:"w1",e:"🧑‍✈️",name:"حامل الحقائب",x:-6.6,z:4.2},{id:"w2",e:"👩‍💼",name:"نزيلة في الفندق",x:6.5,z:2.8,sit:1}]}];
  for(let f=1;f<N;f++){const rooms=[LIFT(-8.3,-5.8)],props=[["pat","runner",0,0,18,2.4,9,1],["sign","الطابق "+FLN[f],3,7.85,Math.PI,2.5,"#4e342e"],["dec","plant",8.8,6.8,0],["dec","plant",-8.8,6.8,0],["dec","chand",0,3.5,0],
      ["dec","sconce",-.15,-1.4,0],["dec","sconce",4.55,-1.4,0],["dec","sconce",9.2,-1.4,0],["dec","sofa",3,6.9,Math.PI,"#5d4037"]];
    [-2.5,2.2,6.9].forEach((x,i)=>{const mine=f===rf&&i===1;rooms.push({x,z:-4.5,w:4.4,d:6,door:"s",label:mine?"🔑 غرفتك "+ARD(num):"🚪 "+ARD(f*100+i+1)});
      props.push(["pat","wood",x,-4.5,4.2,5.8,2,3],["dec","dbed",x+.5,-6,0],["dec","nstand",x-.65,-6.9,0],["dec","nstand",x+1.65,-6.9,0],["dec","window",x+.5,-7.36,0],["dec","wardrobe",x-1.8,-3,Math.PI/2],["dec","tvw",x+2.06,-5.4,-Math.PI/2],["pat","rug",x+.5,-4.1,2.2,1.4,1,1,.02]);
      if(mine)props.push(["obj","myroom","🛏️",x-.6,-4.3,.7,"غرفتك "+ARD(num)],["dec","desk",x+1.5,-2.6,Math.PI],["emo","🍫",x-.65,-6.9,.3,.7]);});
    fl.push({name:"الطابق "+FLN[f],w:20,d:16,floor:"#3e2a2a",wall:"#f3e9d2",rooms,props});}
  return {name:"🏨 "+nm,after:"bookapt",hotel:{name:nm,num,rf,nights:h.nights||0},floors:fl,goals:[["npc","hrecep","سجّل الدخول في الاستقبال 🛎️"],["obj","myroom","اركب المصعد 🛗 إلى الطابق "+FLN[rf]+" وادخل غرفتك "+ARD(num)+" 🔑"]]};}

/* ✂️ haircut catalogue: [key, Arabic, transliteration, English, price, hair type] */
const CUTS=[["short","قصّة قصيرة","qassa qasira","short cut",25,"short"],["fade","قصّة التدريج","qassat al-tadrij","fade",35,"fade"],["buzz","حلاقة صفر","hilaqat sifr","buzz cut",20,"buzz"],["long","قصّة طويلة","qassa tawila","long hair",30,"long"],
  ["curly","قصّة كيرلي","qassa kirli","curly cut",40,"curly"],["fringe","قصّة مع غُرّة","qassa maʿa ghurra","cut with a fringe",30,"fringe"],["spiky","قصّة سبايكي","qassa sbayki","spiky hair",35,"spiky"],["side","فرق على الجنب","farq ʿala al-janb","side parting",30,"side"]];
function hairSVG(t,col){col=col||"#3e2723";const face='<circle cx="50" cy="56" r="26" fill="#f1c27d"/><circle cx="24" cy="58" r="5" fill="#e0ac69"/><circle cx="76" cy="58" r="5" fill="#e0ac69"/><circle cx="41" cy="56" r="3" fill="#263238"/><circle cx="59" cy="56" r="3" fill="#263238"/><path d="M41 68 Q50 75 59 68" stroke="#8d4a3c" stroke-width="3" fill="none"/>';
  const H={short:`<path d="M24 52 Q24 26 50 26 Q76 26 76 52 Q70 38 50 37 Q30 38 24 52Z" fill="${col}"/>`,
    fade:`<path d="M26 50 Q26 30 50 30 Q74 30 74 50 L70 44 Q50 40 30 44Z" fill="${col}" opacity=".45"/><path d="M32 40 Q34 20 50 19 Q66 20 68 40 Q58 33 50 33 Q42 33 32 40Z" fill="${col}"/>`,
    buzz:`<path d="M24 52 Q24 28 50 28 Q76 28 76 52 Q70 40 50 39 Q30 40 24 52Z" fill="${col}" opacity=".35"/>`,
    long:`<path d="M22 80 Q16 30 50 24 Q84 30 78 80 L72 80 Q74 44 50 38 Q26 44 28 80Z" fill="${col}"/>`,
    curly:[30,40,50,60,70,36,64,50].map((x,i)=>`<circle cx="${x}" cy="${i<5?32:i<7?24:20}" r="9" fill="${col}"/>`).join("")+`<path d="M24 50 Q26 36 34 34 L30 52Z M76 50 Q74 36 66 34 L70 52Z" fill="${col}"/>`,
    fringe:`<path d="M24 54 Q22 26 50 25 Q78 26 76 54 Q74 42 70 46 L66 40 L60 47 L54 40 L48 47 L42 40 L36 47 L30 41Z" fill="${col}"/>`,
    spiky:`<path d="M26 48 L28 30 L34 40 L38 18 L44 36 L50 14 L56 36 L62 18 L66 40 L72 30 L74 48 Q50 36 26 48Z" fill="${col}"/>`,
    side:`<path d="M24 52 Q22 26 46 25 L44 34 Q30 40 24 52Z" fill="${col}"/><path d="M48 25 Q78 26 76 52 Q72 36 50 35 Q46 34 48 25Z" fill="${col}"/><path d="M44 25 L42 36" stroke="#f1c27d" stroke-width="2"/>`};
  return `<svg viewBox="0 0 100 100" width="100%" height="100%">${face}${H[t]||H.short}</svg>`;}

/* small talk with people you meet (optional — talk to them only if you want) */
const CHAT_POOL=(G)=>[
  [{npc:L("السلام عليكم! هل تحبّ كرة القدم؟","as-salamu ʿalaykum! hal tuhibbu kurat al-qadam?","Hello! Do you like football?"),opts:[L("نعم، أحبّها كثيراً!","naʿam, uhibbuha kathiran!","Yes, I love it!"),L("قليلاً.","qalilan.","A little.")]},
   {npc:L("أنا أشجّع الهلال. وأنت؟","ana ushajjiʿ al-hilal. wa anta?","I support Al-Hilal. And you?"),opts:[L("أنا أشجّع النصر!","ana ushajjiʿ al-nasr!","I support Al-Nassr!"),L("أنا أشجّع الهلال أيضاً!","ana ushajjiʿ al-hilal aydan!","Al-Hilal too!"),L("أنا أشجّع الاتّحاد!","ana ushajjiʿ al-ittihad!","I support Al-Ittihad!")]},
   {npc:L("ما شاء الله! بالتوفيق لفريقك.","ma sha' allah! bil-tawfiq li-fariqak.","Good luck to your team!"),opts:[L("شكراً، ولفريقك أيضاً!","shukran, wa li-fariqak aydan!","Thanks, and yours too!")]}],
  [{npc:L("الجوّ حارّ اليوم، صح؟","al-jaww harr al-yawm, sah?","It's hot today, right?"),opts:[L("نعم، حارّ جداً!","naʿam, harr jiddan!","Yes, very hot!"),L("لا، الجوّ جميل.","la, al-jaww jamil.","No, the weather is nice.")]},
   {npc:L("أنا أحبّ الشتاء. وأنت؟","ana uhibbu al-shita'. wa anta?","I love winter. And you?"),opts:[L("أنا أحبّ الصيف.","ana uhibbu al-sayf.","I love summer."),L("أنا أحبّ الشتاء أيضاً.","ana uhibbu al-shita' aydan.","I love winter too.")]}],
  [{npc:L("مرحباً! في أيّ صفّ أنت؟","marhaban! fi ayy saff anta?","Hi! What grade are you in?"),opts:[L("أنا في الصفّ الثالث.","ana fi al-saff al-thalith.","I'm in third grade."),L("أنا في الصفّ الرابع.","ana fi al-saff al-rabiʿ.","I'm in fourth grade.")]},
   {npc:L("أنا أحبّ الرياضيّات. ما مادّتك المفضّلة؟","ana uhibbu al-riyadiyyat. ma maddatuk al-mufaddala?","I love maths. What's your favourite subject?"),opts:[L("أحبّ العلوم.","uhibbu al-ʿulum.","I love science."),L("أحبّ اللغة العربيّة!","uhibbu al-lugha al-ʿarabiyya!","I love Arabic!"),L("أحبّ الرياضة.","uhibbu al-riyada.","I love PE.")]}],
  [{npc:L("هل تلعب ألعاب الفيديو؟","hal talʿab alʿab al-fidyu?","Do you play video games?"),opts:[L("نعم، ألعب ماينكرافت!","naʿam, alʿab mainkraft!","Yes, I play Minecraft!"),L("نعم، ألعب روبلوكس!","naʿam, alʿab roblox!","Yes, I play Roblox!")]},
   {npc:L("رائع! أنا ألعب فيفا مع أخي.","ra'iʿ! ana alʿab fifa maʿa akhi.","Cool! I play FIFA with my brother."),opts:[L("فيفا لعبة حلوة!","fifa luʿba hilwa!","FIFA is a fun game!")]}],
  [{npc:L("ماذا ستقصّ اليوم؟","madha sataqussu al-yawm?","What haircut are you getting today?"),opts:[L("سأختار من الكتالوج.","sa'akhtar min al-katalug.","I'll choose from the catalogue.")]},
   {npc:L("قصّة التدريج حلوة! أنا دائماً أختارها.","qassat al-tadrij hilwa! ana da'iman akhtaruha.","The fade is nice! I always choose it."),opts:[L("فكرة جميلة، شكراً!","fikra jamila, shukran!","Nice idea, thanks!")]}],
  [{npc:L("مرحباً يا بطل! من أين أنت؟","marhaban ya batal! min ayna anta?","Hello champ! Where are you from?"),opts:[L("أنا من الرياض.","ana min al-riyad.","I'm from Riyadh."),L("أنا من ماليزيا، وأسكن هنا.","ana min maliziya, wa askun huna.","I'm from Malaysia, and I live here.")]},
   {npc:L("أهلاً وسهلاً! عربيّتك ممتازة!","ahlan wa sahlan! ʿarabiyyatuk mumtaza!","Welcome! Your Arabic is excellent!"),opts:[L("شكراً! أنا أتعلّم كلّ يوم.","shukran! ana ataʿallam kull yawm.","Thanks! I learn every day.")]}]];
let CHATS_NOW=null;const CHATS=(G)=>CHATS_NOW||(CHATS_NOW=(a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;})(CHAT_POOL(G).slice()));

/* ======================= conversations ======================= */
const L=(a,t,e,x)=>({ar:a,tr:t,en:e,alt:x||[]});
function TALKS(G,ctx){const N=ctx.name||"إبراهيم",NT=ctx.nameTr||"ibrahim";return {
  recep:[{npc:L("أهلاً وسهلاً في المستشفى! كيف أساعدك؟","ahlan wa sahlan fi al-mustashfa! kayfa usaʿiduk?","Welcome to the hospital! How can I help?"),opts:[L("السلام عليكم، أنا مريض.","al-salamu ʿalaykum, ana marid.","Hello, I'm ill."),L("أريد أن أرى الطبيب.","uridu an ara al-tabib.","I want to see the doctor.")]},
    {npc:L("ما اسمك؟","ma ismuk?","What's your name?"),opts:[L(`اسمي ${N}.`,`ismi ${NT}.`,`My name is ${NT}.`)]},
    {npc:L("ماذا يؤلمك؟","madha yu'limuk?","What hurts?"),opts:[L("عندي ألم في بطني.","ʿindi alam fi batni.","My tummy hurts."),L("عندي ألم في رأسي.","ʿindi alam fi ra'si.","I have a headache."),L("عندي ألم في أسناني.","ʿindi alam fi asnani.","My teeth hurt.")]},
    {npc:L(`حسناً. ${G("اذهب","اذهبي")} أوّلاً إلى الممرّضة في الطابق الأوّل. المصعد هناك.`,"hasanan. idhhab awwalan ila al-mumarrida fi al-tabiq al-awwal.","OK. First go to the nurse on the first floor. The lift is over there."),opts:[L("شكراً جزيلاً!","shukran jazilan!","Thank you very much!")]}],
  nurse:[{npc:L(`مرحباً! ${G("تفضّل","تفضّلي")}. سأقيس حرارتك.`,"marhaban! sa'aqisu hararatak.","Hello! I'll take your temperature."),opts:[L("حسناً، تفضّلي.","hasanan, tafaddali.","OK, go ahead.")]},
    {npc:L(`حرارتك ثمانية وثلاثون. هل ${G("تشعر","تشعرين")} بالتعب؟`,"hararatuk thamaniya wa thalathun. hal tashʿur bil-taʿab?","Your temperature is 38. Do you feel tired?"),opts:[L("نعم، أنا تعبان قليلاً.","naʿam, ana taʿban qalilan.","Yes, I'm a bit tired."),L("لا، أنا بخير.","la, ana bi-khayr.","No, I'm fine.")]},
    {npc:L(`${G("اصعد","اصعدي")} إلى الطابق الثاني، الطبيب ينتظرك.`,"isʿad ila al-tabiq al-thani, al-tabib yantaziruk.","Go up to the second floor, the doctor is waiting."),opts:[L("شكراً، سأصعد بالمصعد.","shukran, sa'asʿadu bil-misʿad.","Thanks, I'll take the lift.")]}],
  doctor:[{npc:L(`أهلاً ${N}! ${G("اجلس","اجلسي")}. ماذا يؤلمك؟`,`ahlan ${NT}! madha yu'limuk?`,"Hello! Sit down. What hurts?"),opts:[L("عندي ألم في بطني يا دكتور.","ʿindi alam fi batni ya duktur.","My tummy hurts, doctor."),L("رأسي يؤلمني يا دكتور.","ra'si yu'limuni ya duktur.","My head hurts, doctor.")]},
    {npc:L("منذ متى؟","mundhu mata?","Since when?"),opts:[L("منذ يومين.","mundhu yawmayn.","For two days."),L("منذ أمس.","mundhu ams.","Since yesterday.")]},
    {npc:L(`${G("افتح","افتحي")} فمك وقُل: آآآ.`,"iftah famak wa qul: aaa.","Open your mouth and say: aaah."),opts:[L("آآآ.","aaa.","Aaah.",["ا","اه","اااا"])]},
    {npc:L(`لا تقلق، ستكون بخير. هذه الوصفة، خذ الدواء من الصيدليّة في الطابق الأرضي.`,"la taqlaq, satakunu bi-khayr. hadhihi al-wasfa.","Don't worry, you'll be fine. Here's the prescription — get the medicine downstairs."),opts:[L("شكراً يا دكتور.","shukran ya duktur.","Thank you, doctor.")]}],
  pharm:[{npc:L("أهلاً! هل معك وصفة؟","ahlan! hal maʿaka wasfa?","Hello! Do you have a prescription?"),opts:[L("نعم، هذه الوصفة من الطبيب.","naʿam, hadhihi al-wasfa min al-tabib.","Yes, here's the prescription from the doctor.")]},
    {npc:L(`${G("تفضّل","تفضّلي")} الدواء. حبّة بعد الأكل، مرّتين في اليوم.`,"tafaddal al-dawa'. habba baʿda al-akl, marratayn fi al-yawm.","Here's the medicine. One pill after food, twice a day."),opts:[L("شكراً! كم السعر؟","shukran! kam al-siʿr?","Thanks! How much?")]},
    {npc:L("خمسة عشر ريالاً. سلامتك!","khamsata ʿashara riyalan. salamtak!","15 riyals. Get well soon!"),opts:[L("تفضّل. الله يسلّمك!","tafaddal. allah yusallimak!","Here you go. Thank you!")]}],
  old:[{npc:L("السلام عليكم يا بُنيّ. هل أنت مريض؟","al-salamu ʿalaykum ya bunayy. hal anta marid?","Hello son. Are you ill?"),opts:[L("وعليكم السلام. نعم، قليلاً.","wa ʿalaykum al-salam. naʿam, qalilan.","Hello. Yes, a little.")]},{npc:L("سلامتك! الله يشفيك.","salamtak! allah yashfik.","Get well soon!"),opts:[L("شكراً يا عمّ.","shukran ya ʿamm.","Thank you, uncle.")]}],
  xray:[{npc:L("هنا غرفة الأشعّة. هل عندك موعد؟","huna ghurfat al-ashiʿʿa. hal ʿindaka mawʿid?","This is the X-ray room. Do you have an appointment?"),opts:[L("لا، أنا أبحث عن الممرّضة.","la, ana abhathu ʿan al-mumarrida.","No, I'm looking for the nurse.")]}],
  sick:[{npc:L("مرحباً… أنا مريض منذ أسبوع.","marhaban… ana marid mundhu usbuʿ.","Hi… I've been ill for a week."),opts:[L("سلامتك! الله يشفيك.","salamtak! allah yashfik.","Get well soon!")]}],
  guard:ctx.place==="beach"?[{npc:L("أهلاً! أنا المنقذ. هل تريد أن تسبح؟","ahlan! ana al-munqidh. hal turidu an tasbah?","Hi! I'm the lifeguard. Do you want to swim?"),opts:[L("نعم! هل البحر هادئ اليوم؟","naʿam! hal al-bahr hadi' al-yawm?","Yes! Is the sea calm today?")]},
      {npc:L("البحر هادئ، لكن لا تسبح بعيداً.","al-bahr hadi', lakin la tasbah baʿidan.","It's calm, but don't swim far."),opts:[L("حسناً، شكراً!","hasanan, shukran!","OK, thanks!")]}]
    :[{npc:L(`صباح الخير! ${G("بطاقتك","بطاقتكِ")} من فضلك.`,"sabah al-khayr! bitaqatuk min fadlak.","Good morning! Your card, please."),opts:[L("صباح النور! تفضّل البطاقة.","sabah al-nur! tafaddal al-bitaqa.","Good morning! Here's my card.")]},
      {npc:L("شكراً. مكتبك في الطابق الأوّل.","shukran. maktabuk fi al-tabiq al-awwal.","Thanks. Your office is on the first floor."),opts:[L("شكراً، سأركب المصعد.","shukran, sa'arkabu al-misʿad.","Thanks, I'll take the lift.")]}],
  sara:[{npc:L(`صباح الخير ${N}! كيف حالك اليوم؟`,`sabah al-khayr ${NT}! kayfa haluk al-yawm?`,"Good morning! How are you today?"),opts:[L("صباح النور! أنا بخير، والحمد لله.","sabah al-nur! ana bi-khayr, wal-hamdu lillah.","Good morning! I'm fine, thank God.")]},
    {npc:L(`هل ${G("تريد","تريدين")} قهوة أم شاياً؟`,"hal turid qahwa am shayan?","Would you like coffee or tea?"),opts:[L("شاي من فضلك.","shay min fadlik.","Tea, please."),L("قهوة من فضلك.","qahwa min fadlik.","Coffee, please."),L("لا، شكراً.","la, shukran.","No, thanks.")]},
    {npc:L(`المدير يريدك في الطابق الثاني!`,"al-mudir yuriduk fi al-tabiq al-thani!","The boss wants you on the second floor!"),opts:[L("حسناً، سأصعد الآن.","hasanan, sa'asʿadu al-an.","OK, I'll go up now.")]}],
  ali:[{npc:L("مرحباً! أنا مشغول بالتقرير.","marhaban! ana mashghul bil-taqrir.","Hi! I'm busy with the report."),opts:[L("الله يعطيك العافية!","allah yuʿtik al-ʿafiya!","Keep it up!")]}],
  boss:[{npc:L(`أهلاً ${N}! ${G("تفضّل","تفضّلي")} ${G("اجلس","اجلسي")}.`,`ahlan ${NT}! tafaddal ijlis.`,"Hello! Please sit down."),opts:[L("شكراً يا أستاذ.","shukran ya ustadh.","Thank you, sir.")]},
    {npc:L(`هل ${G("أنهيتَ","أنهيتِ")} التقرير؟`,"hal anhayta al-taqrir?","Did you finish the report?"),opts:[L("نعم، أنهيتُ التقرير.","naʿam, anhaytu al-taqrir.","Yes, I finished the report."),L("ليس بعد، سأنهيه اليوم.","laysa baʿd, sa'unhihi al-yawm.","Not yet, I'll finish it today.")]},
    {npc:L("ممتاز! شغلك جميل. شكراً لك.","mumtaz! shughluk jamil. shukran lak.","Excellent! Good work. Thank you."),opts:[L("العفو! مع السلامة.","al-ʿafw! maʿa al-salama.","You're welcome! Goodbye.")]}],
  agent:[{npc:L("أهلاً! إلى أين تسافر اليوم؟","ahlan! ila ayna tusafiru al-yawm?","Hello! Where are you flying today?"),opts:[L(`أسافر إلى ${DST().cty}.`,`usafiru ila ${DST().ctyTr}.`,`I'm flying to ${DST().ctyEn}.`,[`الى ${DST().cty}`,DST().cty,DST().ar])]},
    {npc:L(`جواز سفرك من فضلك.`,"jawaz safarik min fadlak.","Your passport, please."),opts:[L("تفضّلي الجواز.","tafaddali al-jawaz.","Here's my passport.")]},
    {npc:L("كم حقيبة معك؟","kam haqiba maʿak?","How many bags do you have?"),opts:[L("حقيبة واحدة.","haqiba wahida.","One bag."),L("حقيبتان.","haqibatan.","Two bags.")]},
    {npc:L("هذه بطاقة الصعود. البوّابة ثلاثة في الطابق الأوّل.","hadhihi bitaqat al-suʿud. al-bawwaba thalatha fi al-tabiq al-awwal.","Here's your boarding pass. Gate 3, first floor."),opts:[L("شكراً جزيلاً!","shukran jazilan!","Thank you very much!")]}],
  police:[{npc:L("ضع حقيبتك هنا وامشِ من البوّابة.","daʿ haqibataka huna wamshi min al-bawwaba.","Put your bag here and walk through the gate."),opts:[L("حسناً.","hasanan.","OK.")]},{npc:L("ممتاز، كلّ شيء تمام. رحلة سعيدة!","mumtaz, kull shay' tamam. rihla saʿida!","Great, all fine. Have a good trip!"),opts:[L("شكراً، مع السلامة.","shukran, maʿa al-salama.","Thanks, goodbye.")]}],
  gate:[{npc:L("بطاقة الصعود من فضلك.","bitaqat al-suʿud min fadlak.","Boarding pass, please."),opts:[L("تفضّل بطاقة الصعود.","tafaddal bitaqat al-suʿud.","Here's my boarding pass.")]},{npc:L("مقعدك رقم اثنا عشر. رحلة سعيدة!","maqʿaduk raqm ithna ʿashar. rihla saʿida!","Your seat is 12. Have a nice flight!"),opts:[L("شكراً! أنا متحمّس جداً.","shukran! ana mutahammis jiddan.","Thanks! I'm very excited.")]}],
  w1:CHATS(G,N,NT)[0],w2:CHATS(G,N,NT)[1],w3:CHATS(G,N,NT)[2],
  seller:()=>{const c=ctx.clo&&ctx.clo();if(!c)return [{npc:L(`أهلاً! ${G("اختر","اختاري")} ملابس من الرفّ أوّلاً 👕`,"ahlan! ikhtar malabis min al-raff awwalan.","Hi! Pick some clothes from the rack first."),opts:[L("حسناً!","hasanan!","OK!")]}];
    return [{npc:L("أهلاً وسهلاً! كيف أساعدك؟","ahlan wa sahlan! kayfa usaʿiduk?","Welcome! How can I help?"),opts:[L(`هل عندك ${c.ar} ${c.col} مقاس ${c.size}؟`,`hal ʿindak ${c.tr} ${c.colTr} maqas ${c.sizeTr}?`,`Do you have a ${c.colEn} ${c.en} in ${c.sizeEn}?`)]},
      {npc:L(`نعم، عندنا! ${G("تفضّل","تفضّلي")}. غرفة القياس هناك.`,"naʿam, ʿindana! tafaddal. ghurfat al-qiyas hunak.","Yes, we do! Here you are. The fitting room is over there."),opts:[L("شكراً جزيلاً!","shukran jazilan!","Thank you very much!")]}];},
  cashier:()=>{const c=ctx.clo&&ctx.clo();return [{npc:L("أهلاً! هل هذا كلّ شيء؟","ahlan! hal hadha kull shay'?","Hi! Is that everything?"),opts:[L("نعم. كم السعر من فضلك؟","naʿam. kam al-siʿr min fadlak?","Yes. How much is it, please?")]},
    {npc:L(`السعر ${ARD(c?c.p:50)} ريالاً.`,`al-siʿr ${c?c.p:50} riyalan.`,`It's ${c?c.p:50} riyals.`),opts:[L("تفضّل البطاقة.","tafaddal al-bitaqa.","Here's my card.")]},{npc:L("شكراً! مبروك عليك.","shukran! mabruk ʿalayk.","Thanks! Enjoy it."),opts:[L("الله يبارك فيك. مع السلامة!","allah yubarik fik. maʿa al-salama!","Thank you. Goodbye!")]}];},
  clerk:()=>{const a=ctx.addr&&ctx.addr();if(!a)return [{npc:L(`أهلاً! ${G("اكتب","اكتبي")} العنوان على الاستمارة أوّلاً ✍️`,"ahlan! uktub al-ʿunwan ʿala al-istimara awwalan.","Hi! Write the address on the form first."),opts:[L("حسناً!","hasanan!","OK!")]}];
    return [{npc:L("السلام عليكم! كيف أساعدك؟","as-salamu ʿalaykum! kayfa usaʿiduk?","Hello! How can I help?"),opts:[L(`أريد أن أرسل هذا الطرد إلى ${a.city}.`,`uridu an ursila hadha al-tard ila ${a.cityTr}.`,`I want to send this parcel to ${a.cityEn}.`)]},
      {npc:L(`حسناً. الطرد يزن كيلوين. السعر خمسة وعشرون ريالاً.`,"hasanan. al-tard yazin kilawayn. al-siʿr khamsa wa ʿishrun riyalan.","OK. The parcel weighs 2 kilos. It costs 25 riyals."),opts:[L("تفضّل. متى يصل؟","tafaddal. mata yasil?","Here you are. When will it arrive?")]},
      {npc:L(`يصل إلى ${a.name} بعد ثلاثة أيّام إن شاء الله.`,"yasil baʿda thalathat ayyam in sha' allah.","It will arrive in three days, God willing."),opts:[L("شكراً جزيلاً!","shukran jazilan!","Thank you very much!")]}];},
  keeper:[{npc:L("أهلاً بك في حديقة الحيوان! أيّ حيوان تحبّ؟","ahlan bika fi hadiqat al-hayawan! ayy hayawan tuhibb?","Welcome to the zoo! Which animal do you like?"),opts:[L("أحبّ الأسد!","uhibbu al-asad!","I love the lion!"),L("أحبّ الفيل!","uhibbu al-fil!","I love the elephant!"),L("أحبّ الزرافة!","uhibbu al-zarafa!","I love the giraffe!")]},
    {npc:L(`رائع! ${G("اقرأ","اقرئي")} اللوحات أمام كلّ حيوان لتعرف معلومات عنه.`,"ra'iʿ! iqra' al-lawhat amama kull hayawan.","Great! Read the boards in front of each animal to learn about it."),opts:[L("حاضر، شكراً!","hadir, shukran!","Sure, thanks!")]}],
  guide:[{npc:L("أهلاً بك في البرّ! الجوّ جميل الليلة، صح؟","ahlan bika fi al-barr! al-jaww jamil al-layla, sah?","Welcome to the desert! The weather's lovely tonight, right?"),opts:[L("نعم، الجوّ بارد وجميل!","naʿam, al-jaww barid wa jamil!","Yes, it's cool and nice!")]},
    {npc:L(`${G("ساعدني","ساعديني")}: ${G("انصب","انصبي")} الخيمة، ثمّ ${G("أشعل","أشعلي")} النار، ثمّ ${G("انظر","انظري")} إلى النجوم بالتلسكوب.`,"saʿidni: unsub al-khayma, thumma ashʿil al-nar, thumma unzur ila al-nujum.","Help me: pitch the tent, light the fire, then look at the stars."),opts:[L("حاضر! هيّا بنا.","hadir! hayya bina.","OK! Let's go.")]}],
  k1:[{npc:L("أهلاً! ماذا تطلب؟","ahlan! madha tatlub?","Hi! What would you like?"),opts:[L("شاورما دجاج من فضلك.","shawirma dajaj min fadlak.","A chicken shawarma, please."),L("شاورما لحم من فضلك.","shawirma lahm min fadlak.","A meat shawarma, please.")]},
    {npc:L("مع بطاطس؟","maʿa batatis?","With fries?"),opts:[L("نعم، مع بطاطس.","naʿam, maʿa batatis.","Yes, with fries."),L("لا، شكراً.","la, shukran.","No, thanks.")]},{npc:L("خمسة عشر ريالاً من فضلك.","khamsata ʿashara riyalan min fadlak.","15 riyals, please."),opts:[L("تفضّل. شكراً!","tafaddal. shukran!","Here you are. Thanks!")]}],
  k2:[{npc:L("ذرة حارّة! تريد ذرة بالجبن أو بالزبدة؟","dhura harra! turid dhura bil-jubn aw bil-zubda?","Hot corn! With cheese or butter?"),opts:[L("بالجبن من فضلك.","bil-jubn min fadlak.","With cheese, please."),L("بالزبدة من فضلك.","bil-zubda min fadlak.","With butter, please.")]},{npc:L("عشرة ريالات.","ʿasharat riyalat.","10 riyals."),opts:[L("تفضّل!","tafaddal!","Here you are!")]}],
  k3:[{npc:L("أهلاً! كرك ساخن؟","ahlan! karak sakhin?","Hi! Hot karak tea?"),opts:[L("نعم، كوب كرك من فضلك.","naʿam, kub karak min fadlak.","Yes, a cup of karak, please."),L("أريد عصير برتقال من فضلك.","uridu ʿasir burtuqal min fadlak.","I'd like orange juice, please.")]},{npc:L("صغير أو كبير؟","saghir aw kabir?","Small or large?"),opts:[L("كبير من فضلك.","kabir min fadlak.","Large, please."),L("صغير من فضلك.","saghir min fadlak.","Small, please.")]},{npc:L("ثمانية ريالات.","thamaniyat riyalat.","8 riyals."),opts:[L("تفضّل، شكراً!","tafaddal, shukran!","Here you are, thanks!")]}],
  k4:[{npc:L("آيس كريم بارد! أيّ نكهة؟","ays krim barid! ayy nakha?","Cold ice cream! Which flavour?"),opts:[L("فراولة من فضلك.","farawla min fadlak.","Strawberry, please."),L("شوكولاتة من فضلك.","shukulata min fadlak.","Chocolate, please."),L("مانجو من فضلك.","manju min fadlak.","Mango, please.")]},{npc:L("سبعة ريالات.","sabʿat riyalat.","7 riyals."),opts:[L("تفضّلي، شكراً!","tafaddali, shukran!","Here you are, thanks!")]}],
  mstaff:[{npc:L("أهلاً وسهلاً! كيف أساعدك؟","ahlan wa sahlan! kayfa usaʿiduk?","Welcome! How can I help?"),opts:[L("كيف أركب المترو من فضلك؟","kayfa arkabu al-mitru min fadlak?","How do I take the metro, please?")]},
    {npc:L(`${G("اشترِ","اشتري")} تذكرة من الآلة، ثمّ ${G("اركب","اركبي")} المصعد إلى الرصيف.`,"ishtari tadhkira min al-ala, thumma irkab al-misʿad ila al-rasif.","Buy a ticket from the machine, then take the lift to the platform."),opts:[L("شكراً جزيلاً!","shukran jazilan!","Thank you very much!")]}],
  abufahad:[{npc:L(`السلام عليكم يا ${N}! كيف حالك؟ 😊`,`al-salamu ʿalaykum ya ${NT}! kayfa haluk?`,"Peace be upon you! How are you?"),opts:[L("وعليكم السلام! أهلاً وسهلاً، تفضّلوا!","wa ʿalaykum al-salam! ahlan wa sahlan, tafaddalu!","And upon you peace! Welcome, come in!"),L("وعليكم السلام! حيّاكم الله، تفضّلوا!","wa ʿalaykum al-salam! hayyakum allah, tafaddalu!","And upon you peace! Welcome, please come in!")]},
    {npc:L("الله يحيّيك! بيتكم جميل ما شاء الله 🏡","allah yuhayyik! baytukum jamil ma sha' allah","Thank you! Your home is lovely, mashallah."),opts:[L("شكراً! تفضّل اجلس في المجلس.","shukran! tafaddal ijlis fil-majlis.","Thanks! Please sit in the majlis.")]}],
  umsara:[{npc:L("القهوة لذيذة جدّاً! من صنعها؟ ☕","al-qahwa ladhidha jiddan! man sanaʿaha?","The coffee is delicious! Who made it?"),opts:[L("أنا صنعتُها!","ana sanaʿtuha!","I made it!"),L("أمّي صنعتها.","ummi sanaʿatha.","My mum made it.")]},
    {npc:L(`ما شاء الله! وكيف المدرسة يا ${N}؟`,`ma sha' allah! wa kayfa al-madrasa ya ${NT}?`,"Mashallah! And how is school?"),opts:[L("المدرسة جميلة، الحمد لله.","al-madrasa jamila, al-hamdu lillah.","School is nice, thank God."),L("أحبّ درس العربي!","uhibbu dars al-ʿarabi!","I love Arabic class!")]},
    {npc:L("شكراً على الضيافة! يجب أن نذهب الآن 👋","shukran ʿala al-diyafa! yajibu an nadhhab al-an","Thanks for your hospitality! We have to go now."),opts:[L("مع السلامة! زورونا مرّة ثانية.","maʿa al-salama! zuruna marra thaniya.","Goodbye! Visit us again."),L("في أمان الله! نوّرتونا.","fi aman allah! nawwartuna.","Goodbye! It was lovely to have you.")]}],
  fahad:[{npc:L("هل عندك ألعاب؟ 🎮","hal ʿindak alʿab?","Do you have any games?"),opts:[L("نعم! تعال نلعب معاً.","naʿam! taʿal nalʿab maʿan.","Yes! Come, let's play together.")]},
    {npc:L("يلّا! أنا أحبّ كرة القدم ⚽ وأنت؟","yalla! ana uhibbu kurat al-qadam, wa anta?","Let's go! I love football — and you?"),opts:[L("وأنا أيضاً! هيّا نلعب.","wa ana aydan! hayya nalʿab.","Me too! Let's play."),L("أنا أحبّ السيّارات أكثر!","ana uhibbu al-sayyarat akthar!","I like cars more!")]}],
  mum:[{npc:L(`أهلاً يا ${N}! نوّرت البيت 😊 كيف كان يومك؟`,`ahlan ya ${NT}! nawwarta al-bayt. kayfa kana yawmuk?`,"Welcome home! How was your day?"),opts:[L("الحمد لله، كان يومي جميلاً!","al-hamdu lillah, kana yawmi jamilan!","Thank God, my day was lovely!"),L("كان يوماً متعباً قليلاً","kana yawman mutʿiban qalilan","It was a bit tiring.")]},
    {npc:L("الغداء جاهز بعد قليل 🍚 هل أنت جائع؟","al-ghada' jahiz baʿda qalil. hal anta ja'iʿ?","Lunch is nearly ready. Are you hungry?"),opts:[L("نعم، أنا جائع جدّاً!","naʿam, ana ja'iʿ jiddan!","Yes, I'm very hungry!"),L("لا، شكراً، أكلتُ قبل قليل","la, shukran, akaltu qabla qalil","No thanks, I ate a little while ago.")]},
    {npc:L("حسناً يا حبيبي. اذهب واغسل يديك 🧼","hasanan ya habibi. idhhab waghsil yadayk.","OK dear. Go and wash your hands."),opts:[L("حاضر يا أمّي ❤️","hadir ya ummi","OK, Mum!")]}],
  dad:[{npc:L(`السلام عليكم يا ${N}! تعال اجلس معي في المجلس ☕`,`al-salamu ʿalaykum ya ${NT}! taʿal ijlis maʿi fil-majlis.`,"Come and sit with me in the majlis."),opts:[L("وعليكم السلام يا أبي!","wa ʿalaykum al-salam ya abi!","Hello Dad!")]},
    {npc:L("هل أعجبك بيتنا الجديد؟ 🏡","hal aʿjabaka baytuna al-jadid?","Do you like our new house?"),opts:[L("نعم! أحبّ غرفتي وغرفة الألعاب","naʿam! uhibbu ghurfati wa ghurfat al-alʿab","Yes! I love my room and the games room."),L("نعم، والسطح جميل جدّاً","naʿam, wal-sath jamil jiddan","Yes, and the roof is really nice.")]}],
  passp:[{npc:L("السلام عليكم! جواز السفر من فضلك. ما اسمك؟","al-salamu ʿalaykum! jawaz al-safar min fadlak. ma ismuk?","Hello! Your passport, please. What's your name?"),opts:[L(`وعليكم السلام. اسمي ${N}.`,`wa ʿalaykum al-salam. ismi ${NT}.`,`Hello. My name is ${NT}.`)]},
    {npc:L(`أهلاً ${N}! إلى أين ${G("أنتَ مسافر","أنتِ مسافرة")}؟`,`ahlan ${NT}! ila ayna anta musafir?`,"Where are you travelling to?"),opts:[L(`أنا ${G("مسافر","مسافرة")} إلى ${DST().ar}.`,`ana musafir ila ${DST().tr}.`,`I'm travelling to ${DST().en}.`)]},
    {npc:L(`ممتاز. تفضّل جوازك — ختمتُه لك 🛂. رحلة سعيدة إلى ${DST().ar}!`,`mumtaz. tafaddal jawazak — khatamtuhu lak. rihla saʿida!`,"Great. Here's your passport — stamped. Have a good trip!"),opts:[L("شكراً جزيلاً!","shukran jazilan!","Thank you very much!")]}],
  stew:[{npc:L("أهلاً وسهلاً على متن الطائرة! بطاقة الصعود من فضلك.","ahlan wa sahlan ʿala matn al-ta'ira! bitaqat al-suʿud min fadlak.","Welcome aboard! Boarding pass, please."),opts:[L("تفضّلي بطاقة الصعود.","tafaddali bitaqat al-suʿud.","Here's my boarding pass.")]},
    {npc:L(`شكراً! وقت الطعام 🍽️ — ${G("تريد","تريدين")} دجاجاً أم لحماً؟`,"shukran! waqt al-taʿam — turid dajajan am lahman?","Thanks! Meal time — chicken or meat?"),opts:[L("دجاج من فضلك 🍗","dajaj min fadlik.","Chicken, please."),L("لحم من فضلك 🥩","lahm min fadlik.","Meat, please.")]},
    {npc:L("تفضّل وجبتك مع عصير برتقال 🧃. بالعافية!","tafaddal wajbataka maʿa ʿasir burtuqal. bil-ʿafiya!","Here's your meal with orange juice. Enjoy!"),opts:[L("شكراً، يبدو لذيذاً!","shukran, yabdu ladhidhan!","Thanks, it looks delicious!")]},
    {npc:L(`شكراً! الكابتن يريد أن يراك في قمرة القيادة.`,"shukran! al-kabtin yuridu an yarak fi qumrat al-qiyada.","Thanks! The captain wants to see you in the cockpit."),opts:[L("حقّاً؟ رائع! سأذهب الآن.","haqqan? ra'iʿ! sa'adhhabu al-an.","Really? Great! I'll go now.")]}],
  capt:[{npc:L(`أهلاً ${N}! أنا الكابتن. هل تحبّ الطائرات؟`,`ahlan ${NT}! ana al-kabtin. hal tuhibbu al-ta'irat?`,"Hello! I'm the captain. Do you like planes?"),opts:[L("نعم، أحبّ الطائرات كثيراً!","naʿam, uhibbu al-ta'irat kathiran!","Yes, I love planes!")]},
    {npc:L(`قبل أن نطير: ${G("خذ","خذي")} الميكروفون 🎤 ${G("واقرأ","واقرئي")} الإعلان للركّاب بصوت عالٍ!`,"qabla an natir: khudh al-mikrufun wa-iqra' al-iʿlan lil-rukkab bi-sawt ʿalin!","Before we fly: take the microphone and read the announcement to the passengers out loud!"),opts:[L(`سيّداتي وسادتي، أهلاً بكم في رحلتنا إلى ${DST().ar}.`,`sayyidati wa sadati, ahlan bikum fi rihlatina ila ${DST().tr}.`,`Ladies and gentlemen, welcome to our flight to ${DST().en}.`)]},
    {npc:L("ممتاز! والآن الجملة الثانية:","mumtaz! wal-an al-jumla al-thaniya:","Great! Now the second sentence:"),opts:[L("اربطوا الأحزمة من فضلكم.","irbitu al-ahzima min fadlikum.","Please fasten your seatbelts.")]},
    {npc:L("رائع! كلّ الركّاب سمعوك 👏 وربطوا الأحزمة.","ra'iʿ! kull al-rukkab samiʿuk wa rabatu al-ahzima.","Great! All the passengers heard you and fastened their seatbelts."),opts:[L("الحمد لله! هيّا نطير.","al-hamdu lillah! hayya natir.","Great! Let's fly.")]},
    {npc:L(`اليوم ${G("أنتَ","أنتِ")} الطيّار! ${G("اجلس","اجلسي")} في مقعد الطيّار وقُد الطائرة إلى ${DST().ar}.`,`al-yawm anta al-tayyar! ijlis fi maqʿad al-tayyar wa qud al-ta'ira ila ${DST().tr}.`,`Today YOU are the pilot! Sit in the pilot's seat and fly the plane to ${DST().en}.`),opts:[L("حاضر يا كابتن! أنا جاهز.","hadir ya kabtin! ana jahiz.","Yes, captain! I'm ready.")]}],
  porter:[{npc:L("حمداً لله على السلامة! حقيبتك على السير هناك.","hamdan lillah ʿala al-salama! haqibatuk ʿala al-sayr hunak.","Welcome! Your bag is on the belt over there."),opts:[L("شكراً جزيلاً!","shukran jazilan!","Thank you very much!")]}],
  exch:[{npc:L("أهلاً! كيف أساعدك؟","ahlan! kayfa usaʿiduk?","Hello! How can I help?"),opts:[L(`أريد أن أصرف مئة ريال سعودي إلى ${DST().cur} من فضلك.`,`uridu an asrifa mi'at riyal suʿudi ila ${DST().curTr} min fadlak.`,`I'd like to change 100 Saudi riyals into ${DST().curEn}, please.`)]},
    {npc:L(`حاضر. مئة ريال سعودي تساوي ${DST().amt} تقريباً. تفضّل نقودك.`,`hadir. mi'at riyal tusawi ${DST().amtTr} taqriban. tafaddal nuqudak.`,`Sure. 100 riyals is about ${DST().n} ${DST().curEn}. Here's your money.`),opts:[L("شكراً جزيلاً!","shukran jazilan!","Thank you very much!")]}],
  taxitk:[{npc:L(`مرحباً! إلى أين ${G("تريد","تريدين")} أن ${G("تذهب","تذهبي")}؟`,"marhaban! ila ayna turidu an tadhhab?","Hello! Where would you like to go?"),opts:[L("أريد تاكسي إلى الفندق من فضلك.","uridu taksi ila al-funduq min fadlak.","I'd like a taxi to the hotel, please.")]},
    {npc:L(`بكلّ سرور! أيّ فندق؟ ${G("اختر","اختاري")} من القائمة، والتاكسي ينتظرك في الخارج.`,"bi-kull surur! ayy funduq? ikhtar min al-qa'ima.","With pleasure! Which hotel? Choose from the list — the taxi is waiting outside."),opts:[L("حسناً، شكراً!","hasanan, shukran!","OK, thanks!")]}],
  hrecep:[{npc:L(`أهلاً وسهلاً في ${(ctx.hotel||{}).name||"الفندق"}! هل عندك حجز؟`,"ahlan wa sahlan fi al-funduq! hal ʿindaka hajz?","Welcome to the hotel! Do you have a booking?"),opts:[L(`نعم، عندي حجز باسم ${N}.`,`naʿam, ʿindi hajz bi-ism ${NT}.`,`Yes, I have a booking under ${NT}.`)]},
    {npc:L("مرحباً بك! كم ليلة ستبقى معنا؟","marhaban bik! kam layla satabqa maʿana?","Welcome! How many nights will you stay?"),opts:(()=>{const O={1:L("ليلة واحدة من فضلك.","layla wahida min fadlak.","One night, please."),2:L("ليلتين من فضلك.","laylatayn min fadlak.","Two nights, please."),10:L("عشرة أيّام من فضلك.","ʿasharat ayyam min fadlak.","Ten days, please.",["عشره ايام","عشر ايام"])},n=(ctx.hotel||{}).nights;return O[n]?[O[n]]:[O[1],O[2],O[10]];})()},
    {npc:L(`${(ctx.hotel||{}).nights===10?"تمّ حجزك لعشرة أيّام. ":""}هذا مفتاح غرفتك رقم ${ARD((ctx.hotel||{}).num||302)}، في الطابق ${FLN[(ctx.hotel||{}).rf||3]}. المصعد هناك.`,`hadha miftah ghurfatik raqm ${(ctx.hotel||{}).num||302}.`,`Here's the key to room ${(ctx.hotel||{}).num||302}. The lift is over there.`),opts:[L("شكراً جزيلاً!","shukran jazilan!","Thank you very much!")]}],
  door:[{npc:L("أهلاً وسهلاً! أنت الساكن الجديد؟","ahlan wa sahlan! anta al-sakin al-jadid?","Welcome! Are you the new resident?"),opts:[L(`نعم، أنا ${N}. شقّتي في الطابق الثاني.`,`naʿam, ana ${NT}. shaqqati fi al-tabiq al-thani.`,`Yes, I'm ${NT}. My flat is on the second floor.`)]},
    {npc:L("مبروك البيت الجديد! المصعد هناك.","mabruk al-bayt al-jadid! al-misʿad hunak.","Congratulations on the new home! The lift is over there."),opts:[L("الله يبارك فيك، شكراً!","allah yubarik fik, shukran!","Thank you!")]}],
  trav:[{npc:L("مرحباً! إلى أين تسافر؟","marhaban! ila ayna tusafir?","Hi! Where are you going?"),opts:[L(`أنا مسافر إلى ${DST().ar}.`,`ana musafir ila ${DST().tr}.`,`I'm travelling to ${DST().en}.`)]}],
  imam:[{npc:L("السلام عليكم ورحمة الله.","al-salamu ʿalaykum wa rahmatu allah.","Peace and mercy of Allah be upon you."),opts:[L("وعليكم السلام ورحمة الله وبركاته.","wa ʿalaykum al-salamu wa rahmatu allah wa barakatuh.","And peace, mercy and blessings upon you.")]},
    {npc:L("ما شاء الله! هل تأتي إلى المسجد كثيراً؟","ma sha' allah! hal ta'ti ila al-masjid kathiran?","Masha'Allah! Do you come to the mosque often?"),opts:[L("نعم، أصلّي هنا يوم الجمعة.","naʿam, usalli huna yawm al-jumuʿa.","Yes, I pray here on Fridays."),L("نعم، مع أبي.","naʿam, maʿa abi.","Yes, with my dad.")]},
    {npc:L("بارك الله فيك. الصلاة بعد قليل.","baraka allahu fik. al-salat baʿda qalil.","May Allah bless you. Prayer is soon."),opts:[L("وفيك بارك الله.","wa fika baraka allah.","And you too.")]}],
  man:[{npc:L("السلام عليكم!","al-salamu ʿalaykum!","Peace be upon you!"),opts:[L("وعليكم السلام!","wa ʿalaykum al-salam!","And peace be upon you!")]}],
  worker:[{npc:L(`أهلاً! هل ${G("تبحث","تبحثين")} عن شيء؟`,"ahlan! hal tabhathu ʿan shay'?","Hi! Are you looking for something?"),opts:[L("أين الحليب من فضلك؟","ayna al-halib min fadlak?","Where's the milk, please?"),L("أين الفواكه من فضلك؟","ayna al-fawakih min fadlak?","Where's the fruit, please?")]},
    {npc:L("في الرفّ الثاني، هناك.","fi al-raff al-thani, hunak.","On the second shelf, over there."),opts:[L("شكراً جزيلاً!","shukran jazilan!","Thanks a lot!")]}],
  cash:()=>{const B=ctx.bag(),tot=B.reduce((a,x)=>a+x.p*x.q,0),T=ARD(tot);return [{npc:L(`أهلاً! ${B.length?B.map(x=>x.e).join(" "):"🧺"} — هل هذا كلّ شيء؟`,"ahlan! hal hadha kull shay'?","Hi! Is that everything?"),opts:[L("نعم، هذا كلّ شيء.","naʿam, hadha kull shay'.","Yes, that's everything.")]},
    {npc:L(`المجموع ${T} ريالاً. نقداً أم بطاقة؟`,`al-majmuʿ ${tot} riyalan. naqdan am bitaqa?`,`That's ${tot} riyals. Cash or card?`),opts:[L("بالبطاقة، تفضّلي.","bil-bitaqa, tafaddali.","By card, here you are."),L("نقداً، تفضّلي.","naqdan, tafaddali.","Cash, here you are.")]},
    {npc:L("شكراً لك! هذه الفاتورة. مع السلامة!","shukran lak! hadhihi al-fatura. maʿa al-salama!","Thank you! Here's the receipt. Goodbye!"),opts:[L("شكراً، مع السلامة.","shukran, maʿa al-salama.","Thanks, goodbye.")]}];},
  waiter:()=>{const R=ctx.menu;return [{npc:L(`أهلاً وسهلاً في مطعم الرز! ماذا ${G("تطلب","تطلبين")}؟`,"ahlan wa sahlan fi matʿam al-ruzz! madha tatlub?","Welcome to the rice restaurant! What would you like?"),
      opts:R.map(r=>L(`أريد ${r[1]} من فضلك.`,`uridu ${r[2]} min fadlak.`,`I'd like ${r[2]}, please.`)),pick:R.map(r=>["dish",r])},
    {npc:L(`وماذا ${G("تشرب","تشربين")}؟`,"wa madha tashrab?","And to drink?"),opts:DRINKS.map(d=>L(`${d[1]} من فضلك.`,`${d[2]} min fadlak.`,`${d[2]}, please.`)),pick:DRINKS.map(d=>["drink",d])},
    {npc:L(`حاضر! ${G("تفضّل","تفضّلي")} ${G("اجلس","اجلسي")} على الطاولة، الأكل يأتي بعد قليل.`,"hadir! tafaddal ijlis ʿala al-tawila.","Sure! Please sit at the table, the food is coming."),opts:[L("شكراً!","shukran!","Thanks!")]}];},
  cashier:()=>{const d=ctx.order.dish||RICE[0],k=ctx.order.drink||DRINKS[0],tot=d[3]+k[3];return [{npc:L("هل كان الأكل لذيذاً؟","hal kana al-akl ladhidhan?","Was the food tasty?"),opts:[L("نعم، الرز كان لذيذاً جداً!","naʿam, al-ruzz kana ladhidhan jiddan!","Yes, the rice was very tasty!")]},
    {npc:L(`${d[0]} ${d[1]} و${k[0]} ${k[1]}: المجموع ${ARD(tot)} ريالاً.`,`al-majmuʿ ${tot} riyalan.`,`That's ${tot} riyals.`),opts:[L("تفضّل، بالبطاقة.","tafaddal, bil-bitaqa.","Here you are, by card."),L("تفضّل، نقداً.","tafaddal, naqdan.","Here you are, cash.")]},
    {npc:L("شكراً لزيارتكم! نوّرتونا.","shukran li-ziyaratikum! nawwartuna.","Thanks for coming!"),opts:[L("الله ينوّر عليك، مع السلامة!","allah ynawwir ʿalayk, maʿa al-salama!","Thank you, goodbye!")]}];},
  ph:[{npc:L("أهلاً! كيف أساعدك؟","ahlan! kayfa usaʿiduk?","Hello! How can I help?"),opts:[L("عندي صداع. أريد دواء من فضلك.","ʿindi sudaʿ. uridu dawa' min fadlak.","I have a headache. I need medicine, please."),L("عندي زكام. أريد دواء من فضلك.","ʿindi zukam. uridu dawa' min fadlak.","I have a cold. I need medicine, please.")]},
    {npc:L(`${G("خذ","خذي")} هذا الدواء: حبّة كلّ ثماني ساعات.`,"khudh hadha al-dawa': habba kull thamani saʿat.","Take this: one pill every 8 hours."),opts:[L("شكراً! كم السعر؟","shukran! kam al-siʿr?","Thanks! How much?")]},
    {npc:L("عشرة ريالات. سلامتك!","ʿashrat riyalat. salamtak!","10 riyals. Get well soon!"),opts:[L("الله يسلّمك. مع السلامة!","allah yusallimak. maʿa al-salama!","Thank you. Goodbye!")]}],
  barb:()=>{const c=ctx.cut&&ctx.cut();if(ctx.goal&&ctx.goal()>=3&&c)return [{npc:L(`انتهينا! ما رأيك في ${c[1]}؟`,`intahayna! ma ra'yuk fi ${c[2]}?`,`All done! What do you think of your ${c[3]}?`),opts:[L("رائعة! شكراً جزيلاً.","ra'iʿa! shukran jazilan.","Great! Thank you very much."),L("جميلة جداً! أعجبتني.","jamila jiddan! aʿjabatni.","Very nice! I like it.")]},
      {npc:L(`الحمد لله! الحساب ${ARD(c[4])} ريالاً.`,`al-hamdu lillah! al-hisab ${c[4]} riyalan.`,`Great! That's ${c[4]} riyals.`),opts:[L("تفضّل. مع السلامة!","tafaddal. maʿa al-salama!","Here you are. Goodbye!")]}];
    if(!c)return [{npc:L(`أهلاً! ${G("اختر","اختاري")} قصّة من الكتالوج أوّلاً 📖`,"ahlan! ikhtar qassa min al-katalug awwalan.","Hi! Choose a haircut from the catalogue first."),opts:[L("حسناً!","hasanan!","OK!")]}];
    return [{npc:L(`أهلاً! ${G("تفضّل","تفضّلي")}. كيف ${G("تريد","تريدين")} شعرك اليوم؟`,"ahlan! kayfa turidu shaʿrak al-yawm?","Welcome! How do you want your hair today?"),opts:[L(`أريد ${c[1]} من فضلك.`,`uridu ${c[2]} min fadlak.`,`I'd like a ${c[3]}, please.`)]},
      {npc:L(`${c[1]}؟ اختيار ممتاز! ${G("اجلس","اجلسي")} على الكرسي.`,`${c[2]}? ikhtiyar mumtaz! ijlis ʿala al-kursi.`,"Great choice! Sit on the chair."),opts:[L("حسناً، شكراً.","hasanan, shukran.","OK, thanks.")]}];},
  barbOld:[{npc:L("","",""),opts:[L("","","")]},
    {npc:L(`حاضر! ${G("اجلس","اجلسي")} على الكرسي.`,"hadir! ijlis ʿala al-kursi.","Sure! Sit on the chair."),opts:[L("حسناً، شكراً.","hasanan, shukran.","OK, thanks.")]}],
  ice:[{npc:L("آيس كريم بارد! أيّ نكهة تريد؟","ays krim barid! ayy nakha turid?","Cold ice cream! Which flavour?"),opts:[L("فراولة من فضلك.","farawla min fadlak.","Strawberry, please."),L("شوكولاتة من فضلك.","shukulata min fadlak.","Chocolate, please."),L("فانيلا من فضلك.","fanila min fadlak.","Vanilla, please.")]},
    {npc:L(`${G("تفضّل","تفضّلي")}! ثلاثة ريالات.`,"tafaddal! thalathat riyalat.","Here you go! 3 riyals."),opts:[L("تفضّل، شكراً!","tafaddal, shukran!","Here you are, thanks!")]}],
  kid:ctx.place==="beach"?[{npc:L("مرحباً! أنا أبني قلعة من الرمل!","marhaban! ana abni qalʿa min al-raml!","Hi! I'm building a sandcastle!"),opts:[L("ما شاء الله! قلعة جميلة.","ma sha' allah! qalʿa jamila.","Wow! A beautiful castle.")]}]
    :[{npc:L(`مرحباً! ما اسمك؟`,"marhaban! ma ismuk?","Hi! What's your name?"),opts:[L(`اسمي ${N}. وأنت؟`,`ismi ${NT}. wa anta?`,`My name is ${NT}. And you?`)]},
      {npc:L("اسمي يوسف. هل تريد أن نلعب على الزحليقة؟","ismi yusuf. hal turidu an nalʿaba ʿala al-zuhliqa?","I'm Yusuf. Shall we play on the slide?"),opts:[L("نعم! هيّا نلعب!","naʿam! hayya nalʿab!","Yes! Let's play!")]}],
  ice:[{npc:L("أهلاً! آيس كريم بارد! أيّ نكهة تريد؟","ahlan! ays krim barid! ayy nakha turid?","Hi! Cold ice cream! Which flavour?"),opts:[L("أريد فراولة، من فضلك. 🍓","uridu farawla, min fadlak.","Strawberry, please."),L("أريد شوكولاتة، من فضلك. 🍫","uridu shukulata, min fadlak.","Chocolate, please."),L("أريد فانيلا، من فضلك. 🍦","uridu fanila, min fadlak.","Vanilla, please.")]},
    {npc:L("اختيار رائع! تفضّل، بخمسة ريالات. 🍦","ikhtiyar ra'iʿ! tafaddal, bi-khamsat riyalat.","Great choice! Here you go — five riyals."),opts:[L("تفضّل، شكراً جزيلاً!","tafaddal, shukran jazilan!","Here you are, thanks a lot!")]}],
  gard:[{npc:L("أهلاً! أنا أسقي الزهور.","ahlan! ana asqi al-zuhur.","Hi! I'm watering the flowers."),opts:[L("ما اسم هذه الزهرة؟","ma ism hadhihi al-zahra?","What's this flower called?")]},{npc:L("هذه وردة، وتلك زهرة صفراء.","hadhihi warda, wa tilka zahra safra'.","This is a rose, and that one is a yellow flower."),opts:[L("جميلة جداً! شكراً.","jamila jiddan! shukran.","Very pretty! Thanks.")]}]};}
const OBJ_TXT={dates:["🌴 قدّمتُ التمر للضيوف: «تفضّلوا التمر!»","I served the dates: \"Please have some dates!\""],bell:["🔔 دينغ دونغ! الضيوف وصلوا — افتح الباب","Ding dong! The guests are here."],mybed:["🛏️ آه… سريري مريح! استرحتُ قليلاً 😴","My bed is comfy — I rested a bit."],fridge:["🧊 فتحتُ الثلّاجة وأخذتُ عصير برتقال 🧃","I opened the fridge and took an orange juice."],roofv:["🌇 ما أجمل المدينة من السطح! أرى الأبراج والشوارع","The city looks great from the roof!"],coffee:["☕ صببتُ القهوة في الفنجان للضيوف","I poured coffee for the guests."],
  swing:["🎢 ويييي! أتأرجح إلى الأعلى وإلى الأسفل!","Wheee! Up and down on the swing!"],slide:["🛝 ويييي! نزلتُ من الزحليقة بسرعة!","Wheee! Down the slide!"],ball:["⚽ هدف! ركلتُ الكرة في المرمى! 🥅","GOAL!"],
  ducks:["🦆 أطعمتُ البطّ الخبز. البطّ يقول: كواك كواك!","You fed the ducks — quack quack!"],balloons:["🎈 أحسنت! عرفتَ الألوان كلّها!","You know all the colours!"],shoes:["👟 خلعتَ حذاءك ووضعته في الرفّ.","Shoes off, on the rack."],wudu:["🚰 توضّأتَ. الماء بارد ومنعش!","You made wudu."],pray:["🧎 وقفتَ في الصفّ الأوّل وصلّيت. تقبّل الله!","You prayed in the first row."],
  rack:["👕",""],form:["✍️",""],fitroom:["🪞 جرّبتَها… المقاس مناسب تماماً! 😃","You tried it on — it fits perfectly!"],tent:["⛺ نصبتَ الخيمة! أحسنت","You pitched the tent!"],fire:["🔥 أشعلتَ النار… ما أدفأها!","You lit the fire — so warm!"],wheel:["🎡 ركبتَ العجلة الدوّارة… انظر إلى الرياض من فوق! 🌃","You rode the Ferris wheel — look at Riyadh from above!"],stars:["✨",""],
  train:["🚇 دخلتَ القطار ووجدتَ مقعداً. اربط… لا، امسك العمود! 😄","You got on the train!"],ticket:["🎫",""],catalog:["📖",""],
  board:["🛫 مشيتَ في ممرّ الصعود… ودخلتَ الطائرة! ✈️","You walked down the jet bridge into the plane!"],pilot:["💺 جلستَ في مقعد الطيّار. اربط الحزام! 🧑‍✈️","You're in the pilot's seat. Seatbelt on!"],
  bag:["🧳 أخذتَ حقيبتك من السير. ممتاز!","You took your bag from the belt."],myroom:["🛏️ دخلتَ غرفتك في الفندق. غرفة جميلة!","You're in your hotel room."],aptdoor:["🔑 فتحتَ باب شقّتك الجديدة!","You opened the door of your new flat!"],bagdown:["🧳 وضعتَ حقيبتك في غرفة النوم. أهلاً بك في بيتك!","Bag in the bedroom — welcome home!"],
  table:["🪑 جلستَ على الطاولة… وجاء الأكل! بالعافية 😋","You sat down — the food arrived!"],chair:["💺 جلستَ… والحلّاق قصّ شعرك! شكلك رائع ✂️😎","Haircut done — looking great!"]};

/* ======================= engine ======================= */
/* a different destination every time you come to the airport (not always Dubai) */
const rndDest=(not)=>{const ks=Object.keys(DESTS).filter(k=>k!=="sa"&&k!=="il"&&!(not||[]).includes(k));return ks[Math.floor(Math.random()*ks.length)]||"ae";};
let FIDS_ROWS=null;
function open(o){addCss();if(o.place==="airport"){TRIP_DEST=rndDest([TRIP_DEST]);const ks=[];for(let i=0;i<5;i++)ks.push(rndDest([TRIP_DEST,...ks]));FIDS_ROWS=ks.map(k=>DESTS[k].ar);}
  const el=o.el,tone=o.tone||(()=>{}),G=(m,f)=>o.g==="f"?f:m,place=o.place,STG=o.stage||null,P0=o.def||(place==="hotel"?HOTEL(o.hotel||{}):PLACES()[place]);let stgTalk=0;if(STG)el.classList.add("p3stagemode");if(!P0){o.onDone&&o.onDone({place,stars:0,spoken:0,bought:[],done:false});return {stop(){}};}
  el.innerHTML=`<div class="p3w"><canvas></canvas><div class="p3cross"></div><div class="p3fl" id="p3Fl"></div><div class="p3hud" id="p3Hud"></div><div class="p3msg" id="p3Msg" hidden></div><div class="p3bag" id="p3Bag" hidden></div>
    <button class="p3prompt" id="p3Pr" hidden></button><div class="p3ov" id="p3Ov" hidden></div></div>
    <div class="p3ctl"><button data-k="l">↩️<small>لفّ يسار A</small></button><button class="go" data-k="f">⬆️<small>امشِ W</small></button><button data-k="b">⬇️<small>ارجع S</small></button><button data-k="r">↪️<small>لفّ يمين D</small></button><button class="tk" data-k="t">💬<small>كلّم / استعمل E</small></button><button class="ex" data-k="x">🚪<small>اخرج</small></button></div>
    <div class="p3keyshelp">⬆️⬇️ W S امشِ · ⬅️➡️ A D لفّ (أو اسحب بالماوس) · E أو انقر على الشخص لتكلّمه · 🛗 ادخل المصعد لتختار الطابق</div>`;
  const cv=el.querySelector("canvas"),$=id=>el.querySelector("#"+id),hud=$("p3Hud"),flEl=$("p3Fl"),msgEl=$("p3Msg"),prEl=$("p3Pr"),ov=$("p3Ov"),bagEl=$("p3Bag");
  const widened=[];if(!STG)try{let pp=el.parentElement;for(let i=0;pp&&pp!==document.body&&i<6;i++,pp=pp.parentElement){const mw=getComputedStyle(pp).maxWidth;if(mw&&mw!=="none"&&parseFloat(mw)<1100){widened.push([pp,pp.style.maxWidth,pp.style.width]);pp.style.maxWidth="min(1200px,99vw)";pp.style.width="min(1200px,99vw)";break;}}}catch(e){}
  /* state */
  let atB=!!((o.fromB||window.__fromB)&&P0.bsmt);try{delete window.__fromB;}catch(e){}
  let done=false,T=null,fi=0,P={x:0,z:0,yaw:0},keys={},goalI=0,stars=0,spoken=0,talk=null,mode="walk",msgT=0,inLiftShown=false,near=null,bag=[],order={},sitDone=false,objDone={},talked={};
  let CUT=null,CLO=null,ADDR=null;const ctx={cut:()=>CUT,clo:()=>CLO,addr:()=>ADDR,goal:()=>goalI,name:o.name,nameTr:o.nameTr,place,hotel:P0.hotel,bag:()=>bag,menu:shuffle(RICE.slice()).slice(0,3),order};
  CHATS_NOW=null;let TK=TALKS(G,ctx);const goals=P0.goals;
  /* 👥 going together: see your friend walking in the same place */
  const PEER={p:null,last:0,st:0,m:null,lb:null,said:0};window.__p3Msg=p=>{const W=window.__WITH;if(done||!W||p.from!==W.other)return;PEER.p=p;PEER.last=performance.now();};

  /* the supermarket sells only things you need at home — 4 random sections, 6 random items each, different every visit */
  if(place==="souq"&&window.HOME_NEEDS){SHOP=shuffle(HOME_NEEDS.sections.slice()).slice(0,4).map(sc=>[sc[0]+" "+sc[1],shuffle(sc[3].slice()).slice(0,6).map(it=>{PRICE[it[1]]=it[4];return [it[0],it[1]];})]);}
  function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
  const say=(a,e,ms)=>{msgEl.innerHTML=`${a}<small>${e||""}</small>`;msgEl.hidden=false;msgT=performance.now()+(ms||3200);};
  const curGoal=()=>goals[goalI]||null;
  function goalDone(kind,id){const g=curGoal();if(!g)return;if(g[0]===kind&&(kind==="buy"||g[1]===id)){goalI++;stars++;setTimeout(drawHud,0);tone(900,.08);tone(1200,.1,.1);if(goalI>=goals.length){if(P0.next){say("✅ أحسنت! هيّا إلى الخطوة التالية…","Well done! On to the next step…",3000);setTimeout(()=>finish(P0.next),2600);}else if(P0.after==="fly"){}else if(P0.after==="metro"){setTimeout(metroRide,1500);}else if(P0.after==="bookapt"){setTimeout(bookApt,1800);}
      else if(P0.final){say("🎉 مبروك! وصلتَ إلى شقّتك الجديدة!","Congratulations — you're home!",7000);try{window.confetti&&confetti(100);}catch(e){}setTimeout(()=>speakAr("مبروك! وصلت إلى شقّتك الجديدة"),600);}
      else{say("✅ أحسنت! أنهيتَ كلّ شيء هنا. اخرج من الباب 🚪 إلى سيّارتك","All done! Leave through the door to your car",5000);try{window.confetti&&confetti(40);}catch(e){}}}else say(`🎯 ${goals[goalI][2]}`,"Next task",4000);}}
  function drawHud(){const g=curGoal();hud.innerHTML=g?`🎯 ${g[2]}${g[0]==="buy"?` (${ARD(bag.reduce((a,x)=>a+x.q,0))}/${ARD(g[1])})`:""}<small>${P0.name} · ${ARD(goalI)}/${ARD(goals.length)} ⭐</small>`:`✅ أحسنت! اخرج من الباب 🚪<small>${P0.name} — all done</small>`;
    const F=R.curF||P0.floors[fi];flEl.innerHTML=F.train?`${F.name}`:P0.floors.length>1?`🛗 الطابق ${FLN[fi]}<small>${F.name}</small>`:`${F.name}`;
    if(place==="souq"){bagEl.hidden=false;bagEl.textContent=`🧺 ${bag.map(x=>x.e+(x.q>1?"×"+x.q:"")).join(" ")||"فارغة"}`;}}
  /* controls */
  const KD=e=>{if(STG)return;const t=e.target;if(t&&(t.tagName==="INPUT"||t.tagName==="TEXTAREA"))return;const c=e.code;let u=true;
    if(mode==="talk"){if((c==="Space"||c==="Enter")&&!e.repeat){micPress();e.preventDefault();}return;}
    if(mode==="fly"){if(c==="KeyW"||c==="ArrowUp")keys.f=1;else if(c==="KeyS"||c==="ArrowDown")keys.b=1;else if(c==="KeyA"||c==="ArrowLeft")keys.l=1;else if(c==="KeyD"||c==="ArrowRight")keys.r=1;else return;e.preventDefault();return;}
    if(mode==="sit"){if(["KeyW","ArrowUp","KeyS","ArrowDown","KeyE","Enter"].includes(c)&&!e.repeat){standUp();e.preventDefault();}return;}
    if(mode==="walk"&&/^Digit\d$/.test(c)&&R.lift){const f=+c.slice(5);const L2=R.lift;if(f<P0.floors.length&&P.x>L2.x1&&P.x<L2.x2&&P.z>L2.z1&&P.z<L2.z2){pressFl(f,R.clicks.find(o=>o.userData.fl===f));return;}}
    if(mode!=="walk")return;
    if(c==="KeyW"||c==="ArrowUp")keys.f=1;else if(c==="KeyS"||c==="ArrowDown")keys.b=1;else if(c==="KeyA"||c==="ArrowLeft")keys.l=1;else if(c==="KeyD"||c==="ArrowRight")keys.r=1;else if((c==="KeyE"||c==="Enter")&&!e.repeat)use();else u=false;if(u)e.preventDefault();};
  const KU=e=>{const c=e.code;if(c==="KeyW"||c==="ArrowUp")keys.f=0;if(c==="KeyS"||c==="ArrowDown")keys.b=0;if(c==="KeyA"||c==="ArrowLeft")keys.l=0;if(c==="KeyD"||c==="ArrowRight")keys.r=0;};
  addEventListener("keydown",KD);addEventListener("keyup",KU);
  el.querySelectorAll(".p3ctl button").forEach(b=>{const k=b.dataset.k;if("flbr".includes(k)){const on=e=>{e.preventDefault();if(mode==="sit"){standUp();return;}keys[k]=1;b.classList.add("down");},off=()=>{keys[k]=0;b.classList.remove("down");};b.addEventListener("pointerdown",on);b.addEventListener("pointerup",off);b.addEventListener("pointerleave",off);b.addEventListener("pointercancel",off);}
    else b.onclick=()=>{if(k==="t")use();if(k==="x")askExit();};});
  let drag=null;cv.addEventListener("pointerdown",e=>{drag={x:e.clientX,y:e.clientY,moved:0};});addEventListener("pointermove",e=>{if(!drag||(mode!=="walk"&&mode!=="sit"))return;const dx=e.clientX-drag.x;drag.x=e.clientX;drag.moved+=Math.abs(dx);P.yaw-=dx*.006;});
  addEventListener("pointerup",PU);function PU(e){if(drag&&drag.moved<6&&mode==="walk"&&e.target===cv)clickAt(e);drag=null;}
  prEl.onclick=()=>use();
  /* ---------- 3D ---------- */
  let R=null;
  (window.__rd3=window.__rd3||import(THREE_URL)).then(Tm=>{if(done)return;T=Tm;try{R=init3D();buildFloor(0,true);requestAnimationFrame(loop);}catch(e){console.error(e);hud.textContent="⚠️ 3D error";}}).catch(e=>{hud.textContent="⚠️ لم يتحمّل العرض ثلاثي الأبعاد — تحقّق من الإنترنت";});
  function init3D(){const ren=new T.WebGLRenderer({canvas:cv,antialias:true});ren.setPixelRatio(Math.min(2,devicePixelRatio||1));
    const scene=new T.Scene(),cam=new T.PerspectiveCamera(70,16/9,.05,300);cam.rotation.order="YXZ";
    scene.add(new T.HemisphereLight(0xffffff,0xb0b0b0,1.1));scene.add(new T.AmbientLight(0xffffff,.55));const d=new T.DirectionalLight(0xffffff,.55);d.position.set(5,12,4);scene.add(d);
    return {ren,scene,cam,grp:null,solids:[],clicks:[],npcs:[],objs:[],lift:null,exit:null,MC:{},TX:{}};}
  const mat=(c,o2)=>{const k=c+JSON.stringify(o2||{});return R.MC[k]||(R.MC[k]=new T.MeshLambertMaterial(Object.assign({color:c},o2||{})));};
  const ctex=(w,h,fn)=>{const c=document.createElement("canvas");c.width=w;c.height=h;fn(c.getContext("2d"),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;};
  function textTex(text,bg,fg){const k="T"+text+bg+fg;return R.TX[k]||(R.TX[k]=ctex(1024,160,(x,w,h)=>{if(bg){x.fillStyle=bg;x.beginPath();x.roundRect?x.roundRect(0,0,w,h,30):x.rect(0,0,w,h);x.fill();}x.fillStyle=fg||"#fff";let fs=92;x.font=`900 ${fs}px "Noto Sans Arabic",Tahoma,"Segoe UI Emoji",sans-serif`;while(x.measureText(text).width>w-40&&fs>30){fs-=6;x.font=`900 ${fs}px "Noto Sans Arabic",Tahoma,"Segoe UI Emoji",sans-serif`;}x.textAlign="center";x.textBaseline="middle";x.fillText(text,w/2,h/2+6);}));}
  function priceTag(name,pr){const k="PT"+name+pr;return R.TX[k]||(R.TX[k]=ctex(300,72,(x,w,h)=>{x.fillStyle="#ffeb3b";x.fillRect(0,0,w,h);x.fillStyle="#263238";x.textBaseline="middle";x.direction="rtl";
    x.font='800 28px "Noto Sans Arabic",Tahoma';x.textAlign="right";x.fillText(name.length>12?name.slice(0,12):name,w-10,h/2+2);x.textAlign="left";x.font='900 30px "Noto Sans Arabic",Tahoma';x.fillText(ARD(pr)+" ر.س",10,h/2+2);}));}
  function emoTex(e){const k="E"+e;if(R.TX[k])return R.TX[k];const t=ctex(160,160,(x,w,h)=>{x.font='128px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';x.textAlign="center";x.textBaseline="middle";x.fillText(e,w/2,h/2+8);});
    try{const cps=[...e].map(c=>c.codePointAt(0)),hz=cps.includes(0x200d),code=cps.filter(c=>hz||c!==0xfe0f).map(c=>c.toString(16)).join("-");const img=new Image();img.crossOrigin="anonymous";
      img.onload=()=>{const c=t.image;if(!c||!c.getContext)return;const x=c.getContext("2d");x.clearRect(0,0,c.width,c.height);x.drawImage(img,10,10,c.width-20,c.height-20);t.needsUpdate=true;};img.src="https://cdn.jsdelivr.net/gh/jdecked/twemoji@15.1.0/assets/72x72/"+code+".png";}catch(er){}
    return R.TX[k]=t;}
  const sprite=(tex,w,h)=>{const s=new T.Sprite(new T.SpriteMaterial({map:tex,transparent:true,depthWrite:false}));s.scale.set(w,h,1);return s;};
  function box(w,h,d,c,x,y,z,solid){const m=new T.Mesh(new T.BoxGeometry(w,h,d),typeof c==="string"?mat(c):c);m.position.set(x,y,z);R.grp.add(m);if(solid)R.solids.push({x1:x-w/2,x2:x+w/2,z1:z-d/2,z2:z+d/2});return m;}
  function flat(w,d,c,x,z,y){const m=new T.Mesh(new T.PlaneGeometry(w,d),typeof c==="string"?mat(c):c);m.rotation.x=-Math.PI/2;m.position.set(x,y||0,z);R.grp.add(m);return m;}
  function sign(text,x,z,ry,y,bg){const tex=textTex(text,bg||"#1565c0");const w=Math.min(6,1+text.length*.18);const m=new T.Mesh(new T.PlaneGeometry(w,w*160/1024),new T.MeshBasicMaterial({map:tex,transparent:true}));m.position.set(x,y||2.4,z);m.rotation.y=ry||0;R.grp.add(m);return m;}
  function wallSeg(x1,z1,x2,z2,F,h){const t=.18;h=h||3.2;if(x1===x2){const zc=(z1+z2)/2,l=Math.abs(z2-z1);if(l<.01)return;box(t,h,l,F.wallM,x1,h/2,zc,true);}else{const xc=(x1+x2)/2,l=Math.abs(x2-x1);if(l<.01)return;box(l,h,t,F.wallM,xc,h/2,z1,true);}}
  /* a wall side with an optional door gap in the middle */
  function side(ax,c,a,b,gap,F){if(!gap){ax==="x"?wallSeg(a,c,b,c,F):wallSeg(c,a,c,b,F);return;}const m=(a+b)/2,g=gap/2;
    if(ax==="x"){wallSeg(a,c,m-g,c,F);wallSeg(m+g,c,b,c,F);box(gap,.5,.18,F.wallM,m,2.95,c);}else{wallSeg(c,a,c,m-g,F);wallSeg(c,m+g,c,b,F);box(.18,.5,gap,F.wallM,c,2.95,m);}}
  function buildFloor(n,first){const SRC=n==="train"?P0.train:P0.floors[n];if(n!=="train")fi=n;const F=Object.assign({},SRC);R.curF=SRC;R.mwin=null;if(R.grp){R.scene.remove(R.grp);}R.grp=new T.Group();R.scene.add(R.grp);R.solids=[];R.clicks=[];R.npcs=[];R.objs=[];R.seats=[];R.lift=null;
    const W=F.w,D=F.d;F.wallM=mat(F.wall||"#eeeeee");
    R.scene.background=new T.Color(F.night?"#0b1530":F.out?"#90caf9":"#263238");R.scene.fog=F.night?null:F.out?new T.Fog("#90caf9",30,90):null;
    flat(W+(F.out?60:0),D+(F.out?60:0),F.floor,0,0,0);
    if(!F.out){const ceil=flat(W,D,"#fafafa",0,0,3.2);ceil.rotation.x=Math.PI/2;
      for(let x=-W/2+3;x<W/2;x+=5)for(let z=-D/2+3;z<D/2;z+=5){const lp=new T.Mesh(new T.PlaneGeometry(1.4,.5),new T.MeshBasicMaterial({color:"#ffffff"}));lp.rotation.x=Math.PI/2;lp.position.set(x,3.18,z);R.grp.add(lp);}
      if(F.win){const wm=F.wallM;F.wallM=new T.MeshLambertMaterial({color:"#b3e5fc",transparent:true,opacity:.35});side("x",-D/2,-W/2,W/2,0,F);F.wallM=wm;}else side("x",-D/2,-W/2,W/2,0,F);side("z",-W/2,-D/2,D/2,0,F);side("z",W/2,-D/2,D/2,0,F);side("x",D/2,-W/2,W/2,n===0&&!F.noExit?2.4:0,F);
      if(F.win){const sky=new T.Mesh(new T.PlaneGeometry(80,30),new T.MeshBasicMaterial({color:"#90caf9"}));sky.position.set(0,5,-D/2-12);R.grp.add(sky);const tar=flat(80,20,"#78909c",0,-D/2-10,-.01);}
      if(n===0&&!F.noExit){const dm=new T.MeshLambertMaterial({color:"#b3e5fc",transparent:true,opacity:.45});box(1.1,2.6,.06,dm,-1.75,1.3,D/2-.02);box(1.1,2.6,.06,dm,1.75,1.3,D/2-.02);sign("🚪 الخروج إلى السيّارة",0,D/2-.15,Math.PI,2.9,"#2e7d32");R.exit={x:0,z:D/2-.6};}}
    else{R.solids.push({x1:-W/2-1,x2:W/2+1,z1:-D/2-1,z2:-D/2},{x1:-W/2-1,x2:-W/2,z1:-D/2,z2:D/2},{x1:W/2,x2:W/2+1,z1:-D/2,z2:D/2});R.exit={x:0,z:D/2-1};const car=new T.Group();R.grp.add(car);
      const cb=new T.Mesh(new T.BoxGeometry(1.8,.9,4),mat("#1565c0"));cb.position.set(0,.6,D/2+2.5);R.grp.add(cb);const ct=new T.Mesh(new T.BoxGeometry(1.6,.7,2),mat("#1565c0"));ct.position.set(0,1.3,D/2+2.3);R.grp.add(ct);
      const sg=sprite(textTex("🚗 سيّارتك — اخرج من هنا","#2e7d32"),3.2,.5);sg.position.set(0,2.4,D/2-.5);R.grp.add(sg);R.solids.push({x1:-W/2,x2:W/2,z1:D/2+.4,z2:D/2+1});}
    (F.rooms||[]).forEach(r=>{const x1=r.x-r.w/2,x2=r.x+r.w/2,z1=r.z-r.d/2,z2=r.z+r.d/2,gap=r.lift?2:1.3;
      side("x",z1,x1,x2,r.door==="n"?gap:0,F);side("x",z2,x1,x2,r.door==="s"?gap:0,F);side("z",x1,z1,z2,r.door==="w"?gap:0,F);side("z",x2,z1,z2,r.door==="e"?gap:0,F);
      if(r.lift){flat(r.w-.2,r.d-.2,"#90a4ae",r.x,r.z,.01);R.lift={x1:x1+.15,x2:x2-.15,z1:z1+.15,z2:z2-.15,cx:r.x,cz:r.z};const pm=new T.MeshLambertMaterial({color:"#b0bec5",metalness:.4});
        const ox=r.door==="e"?x2:r.door==="w"?x1:r.x,oz=r.door==="s"?z2:r.door==="n"?z1:r.z;if(r.door==="e"||r.door==="w"){box(.06,2.6,.5,pm,ox,1.3,r.z-1.1);box(.06,2.6,.5,pm,ox,1.3,r.z+1.1);}else{box(.5,2.6,.06,pm,r.x-1.1,1.3,oz);box(.5,2.6,.06,pm,r.x+1.1,1.3,oz);}
        const ry=r.door==="e"?Math.PI/2:r.door==="w"?-Math.PI/2:r.door==="n"?Math.PI:0,off=.12;sign("🛗 المصعد",ox+(r.door==="e"?off:r.door==="w"?-off:0),oz+(r.door==="s"?off:r.door==="n"?-off:0),ry,3.05,"#455a64");
        liftCab(r,F);}
      else if(r.label){const ry=r.door==="s"?0:r.door==="n"?Math.PI:r.door==="e"?Math.PI/2:-Math.PI/2,ox=r.door==="e"?x2+.12:r.door==="w"?x1-.12:r.x,oz=r.door==="s"?z2+.12:r.door==="n"?z1-.12:r.z;sign(r.label,ox,oz,ry,3.0,"#00695c");}});
    (F.props||[]).forEach(p=>prop(p,F));
    if(F.plane)planeExtras(F);
    if(F.train)trainExtras(F);
    (F.npcs||[]).forEach(nn=>{const s=human(nn.e);s.position.set(nn.x,nn.sit?-.42:0,nn.z);if(nn.sit)R.seats=R.seats.filter(st=>Math.hypot(st.x-nn.x,st.z-nn.z)>.3);s.rotation.y=Math.atan2(-(P.x-nn.x),-(P.z-nn.z));R.grp.add(s);
      const hb=new T.Mesh(new T.BoxGeometry(.7,1.9,.7),new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));hb.position.set(nn.x,.95,nn.z);hb.userData={npc:nn.id};R.grp.add(hb);R.clicks.push(hb);
      const lb=sprite(textTex(nn.name,"#263238cc"),1.9,.3);lb.position.set(nn.x,2.05,nn.z);R.grp.add(lb);R.npcs.push(Object.assign({s,lb},nn));R.solids.push({x1:nn.x-.35,x2:nn.x+.35,z1:nn.z-.35,z2:nn.z+.35});});
    if(first){const D2=P0.floors[0].d;P={x:0,z:D2/2-(P0.floors[0].out?2.2:2.8),yaw:0};if(STG&&STG.cam)P=Object.assign({},STG.cam);
      if(atB&&R.lift){const r=(P0.floors[0].rooms||[]).find(x=>x.lift);P={x:R.lift.cx,z:R.lift.cz,yaw:r&&r.door==="w"?Math.PI/2:r&&r.door==="s"?Math.PI:r&&r.door==="n"?0:-Math.PI/2};
        setTimeout(()=>{if(done)return;say("🛗 أنت في نفس المصعد في القبو (B). اضغط زرّ G لتصعد إلى الصالة","You're in the lift at B. Press G to go up",6000);speakAr("اضغط زرّ جي لتصعد");},900);}}
    drawHud();}
  function prop(p,F){const k=p[0];
    if(k==="box"){box(p[3],p[5],p[4],p[6],p[1],(p[7]||0)+p[5]/2,p[2],!p[7]);}
    else if(k==="emo"&&/^(👨‍👩‍👧|👨‍👧|👨‍👩‍👦)$/u.test(p[1])){/* a family: real 3D people */[["🧔",-.35,0],["🧕",.3,0],["👦",0,.35]].forEach(([e,dx,dz],i)=>{const h=human(e);h.position.set(p[2]+dx,0,p[3]+dz);h.rotation.y=Math.PI+(i-1)*.4;R.grp.add(h);});}
    else if(k==="emo"&&/^(🧍|🚶|🧔|🧕|👴|👵|👦|👧|🧒|👨|👩|🧑|👮|💂|🙋|🧏)/u.test(p[1])&&p[4]>=.9){const h=human(p[1].replace(/\u200d.*$/u,"")||p[1]);h.position.set(p[2],0,p[3]);h.rotation.y=Math.PI+((p[2]*7+p[3]*3)%3-1)*.6;R.grp.add(h);}
    else if(k==="emo"){const s=sprite(emoTex(p[1]),p[4],p[4]);if(p[1]==="🦆")s.userData.duck=1;s.position.set(p[2],p[5]!=null?p[5]:p[4]/2,p[3]);R.grp.add(s);}
    else if(k==="sign")sign(p[1],p[2],p[3],p[4],p[5],p[6]);
    else if(k==="carpet")flat(p[3],p[4],p[5],p[1],p[2],.01);
    else if(k==="rows"){for(let z=p[2]-p[4]/2+1.2;z<p[2]+p[4]/2;z+=1.4)flat(p[3],.06,"#a5d6a7",p[1],z,.02);}
    else if(k==="chairs"){for(let i=0;i<p[3];i++){const x=p[1]-(p[3]-1)*.35+i*.7;box(.5,.45,.5,"#5c6bc0",x,.22,p[2],true);box(.5,.5,.08,"#3949ab",x,.7,p[2]+(p[4]?-.22:.22));R.seats.push({x,z:p[2],yaw:p[4]?Math.PI:0});}}
    else if(k==="table"){box(1.4,.75,1,"#8d6e63",p[1],.375,p[2],true);[[-1,0],[1,0]].forEach(([a])=>{box(.45,.45,.45,"#6d4c41",p[1]+a*1,.22,p[2],true);R.seats.push({x:p[1]+a*1,z:p[2],yaw:a<0?-Math.PI/2:Math.PI/2});});}
    else if(k==="desk"){box(1.6,.75,.8,"#90a4ae",p[1],.375,p[2],true);const s=sprite(emoTex("💻"),.5,.5);s.position.set(p[1],1,p[2]);R.grp.add(s);box(.5,.5,.5,"#37474f",p[1],.25,p[2]+.7,true);}
    else if(k==="bed")bed3d(p[1],p[2],p[3]);
    else if(k==="dec")dec(p[1],p[2],p[3],p[4],p[5],p[6]);
    else if(k==="pat"){const m=flat(p[4],p[5],new T.MeshLambertMaterial({map:patTex(p[1]).clone?(()=>{const t=patTex(p[1]).clone();t.needsUpdate=true;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(p[6]||1,p[7]||1);return t;})():patTex(p[1])}),p[2],p[3],p[8]||.012);}
    else if(k==="tree"){const tr=new T.Mesh(new T.CylinderGeometry(.2,.28,2.2,8),mat("#6d4c41"));tr.position.set(p[1],1.1,p[2]);R.grp.add(tr);const fo=new T.Mesh(new T.SphereGeometry(1.4,14,10),mat("#2e7d32"));fo.position.set(p[1],2.8,p[2]);R.grp.add(fo);R.solids.push({x1:p[1]-.4,x2:p[1]+.4,z1:p[2]-.4,z2:p[2]+.4});}
    else if(k==="water"){const m=flat(p[3],p[4],new T.MeshLambertMaterial({color:"#29b6f6",transparent:true,opacity:.9}),p[1],p[2],.03);R.solids.push({x1:p[1]-p[3]/2,x2:p[1]+p[3]/2,z1:p[2]-p[4]/2,z2:p[2]+p[4]/2});}
    else if(k==="shelf"){const [_,x,z,len,ci]=p,cat=SHOP[ci],n=cat[1].length,cw=len/n;
      box(.5,2.2,len,"#8d6e63",x,1.1,z,true);R.solids.push({x1:x-.7,x2:x+.7,z1:z-len/2,z2:z+len/2});
      for(let lv=0;lv<3;lv++)box(1.3,.05,len,"#d7ccc8",x,.35+lv*.7,z);
      [-1,1].forEach(sd=>{const sg=new T.Mesh(new T.PlaneGeometry(Math.min(3.4,len*.6),.55),new T.MeshBasicMaterial({map:textTex(cat[0],"#1565c0")}));sg.position.set(x+sd*.27,2.55,z);sg.rotation.y=sd>0?Math.PI/2:-Math.PI/2;R.grp.add(sg);
        cat[1].forEach((it,i)=>{const cz=z-len/2+cw/2+i*cw,pr=PRICE[it[1]]||5;
          for(let lv=0;lv<3;lv++)for(let kk=0;kk<3;kk++){const s=sprite(emoTex(it[0]),.48,.48);s.position.set(x+sd*.5,.62+lv*.7,cz-.5+kk*.5);s.userData={prod:{e:it[0],ar:it[1],p:pr}};R.grp.add(s);R.clicks.push(s);}
          const tg=new T.Mesh(new T.PlaneGeometry(Math.min(1.45,cw*.92),.34),new T.MeshBasicMaterial({map:priceTag(it[1],pr)}));tg.position.set(x+sd*.66,.2,cz);tg.rotation.y=sd>0?Math.PI/2:-Math.PI/2;R.grp.add(tg);});});}
    else if(k==="obj"){const s=sprite(emoTex(p[2]),p[5],p[5]);s.position.set(p[3],p[5]/2+.1,p[4]);s.userData={obj:p[1]};R.grp.add(s);R.clicks.push(s);const lb=sprite(textTex(p[6],"#ef6c00cc"),1.7,.27);lb.position.set(p[3],p[5]+.35,p[4]);R.grp.add(lb);R.objs.push({id:p[1],x:p[3],z:p[4],s,label:p[6]});}}
  /* ---------- 3D people (instead of flat pictures) ---------- */
  const LOOK={"👵":{top:"#5d4037",pants:"#5d4037",hijab:"#eeeeee",f:1},"👨‍🚒":{top:"#c62828",pants:"#263238",cap:"#fdd835"},"🧑‍🔧":{top:"#1565c0",pants:"#1565c0",cap:"#1565c0"},"👷":{top:"#ff9800",pants:"#37474f",cap:"#fdd835"},"👨‍⚕️":{top:"#ffffff",coat:1,pants:"#455a64",hair:"#3e2723",steth:1},"👩‍⚕️":{top:"#81d4fa",pants:"#81d4fa",hijab:"#ffffff",f:1},"🧑‍⚕️":{top:"#ffffff",coat:1,shirt:"#43a047",pants:"#37474f",hair:"#212121"},
    "👩‍💼":{top:"#1a237e",pants:"#1a237e",hijab:"#5d4037",f:1},"👴":{thobe:"#f5f5f5",hair:"#bdbdbd",ghutra:1,beard:"#e0e0e0"},"🧑‍🔬":{top:"#ffffff",coat:1,pants:"#263238",hair:"#4e342e"},"🤒":{top:"#90caf9",pants:"#90caf9",hair:"#3e2723"},
    "💂":{top:"#212121",pants:"#212121",cap:"#212121"},"👩‍💻":{top:"#ad1457",pants:"#37474f",hijab:"#4a148c",f:1},"👨‍💻":{top:"#1976d2",pants:"#37474f",hair:"#212121"},"👨‍💼":{top:"#263238",pants:"#263238",tie:"#c62828",hair:"#212121"},
    "👩‍✈️":{top:"#0d47a1",pants:"#0d47a1",hijab:"#0d47a1",f:1},"🧑‍✈️":{top:"#0d47a1",pants:"#0d47a1",cap:"#0d47a1"},"👮":{top:"#1a237e",pants:"#1a237e",cap:"#1a237e"},"🧕":{thobe:"#212121",hijab:"#212121",f:1},
    "👳":{thobe:"#ffffff",turban:"#ffffff",beard:"#5d4037"},"🧔":{thobe:"#ffffff",ghutra:1,beard:"#3e2723"},"🧑‍🔧":{top:"#ef6c00",pants:"#1565c0",cap:"#ef6c00"},"🤵":{top:"#212121",pants:"#212121",tie:"#212121",shirt:"#ffffff",hair:"#212121"},
    "🧑‍💼":{top:"#455a64",pants:"#263238",tie:"#1565c0",hair:"#212121"},"💇‍♂️":{top:"#212121",pants:"#37474f",hair:"#6d4c41"},"🧑‍🍳":{top:"#ffffff",pants:"#424242",chef:1},"🏊":{top:"#d32f2f",pants:"#ffd600",hair:"#212121"},
    "👧":{top:"#ec407a",pants:"#7e57c2",hair:"#4e342e",kid:1,f:1,long:1},"👦":{top:"#43a047",pants:"#1565c0",hair:"#3e2723",kid:1},"👨‍🌾":{top:"#2e7d32",pants:"#5d4037",straw:1}};
  function human(e){const hsh=[...e].reduce((a,c)=>a+c.codePointAt(0),0),L=LOOK[e]||{top:["#ffffff","#f48fb1","#e53935","#1e88e5","#fdd835","#43a047","#fb8c00","#ce93d8"][hsh%8],pants:["#7e57c2","#43a047","#5c6bc0","#37474f","#1e88e5"][hsh%5],hair:["#3e2723","#212121","#fbc02d","#5d4037"][hsh%4]},g=new T.Group(),sk=mat(["#f1c27d","#e0ac69","#ffdbac","#c68642","#f1c27d"][[...e].length%5]);
    const B=(w,h,d,c,x,y,z,par)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),typeof c==="string"?mat(c):c);m.position.set(x,y,z);(par||g).add(m);return m;};
    const S=(r,c,x,y,z,sx,sy,sz)=>{const m=new T.Mesh(new T.SphereGeometry(r,16,12),typeof c==="string"?mat(c):c);m.position.set(x,y,z);if(sx)m.scale.set(sx,sy,sz);g.add(m);return m;};
    /* smooth, rounded cartoon people (capsule limbs, round head, sneakers) — like modern 3D character art */
    const C=(r,len,c,x,y,z,par,sx,sz)=>{const m=new T.Mesh(new T.CapsuleGeometry(r,len,6,14),typeof c==="string"?mat(c):c);m.position.set(x,y,z);if(sx)m.scale.set(sx,1,sz||sx);(par||g).add(m);return m;};
    const sole=["#ce93d8","#7e57c2","#ef5350","#26a69a","#ffa726"][e.length%5];
    const shoe=sx=>{const sh=new T.Mesh(new T.SphereGeometry(.1,14,10),mat("#fafafa"));sh.scale.set(1,.62,1.55);sh.position.set(sx,.06,-.05);g.add(sh);B(.19,.025,.3,sole,sx,.012,-.05);B(.1,.012,.05,sole,sx,.1,-.16);};
    if(L.thobe){const th=new T.Mesh(new T.CylinderGeometry(.21,.27,1.12,20),mat(L.thobe));th.position.set(0,.64,0);g.add(th);shoe(-.1);shoe(.1);}
    else if(L.hijab&&L.f&&!L.pants){const ab=new T.Mesh(new T.CylinderGeometry(.2,.28,1.12,20),mat(L.top||"#212121"));ab.position.set(0,.62,0);g.add(ab);shoe(-.1);shoe(.1);}
    else{C(.085,.62,L.pants,-.1,.45,0);C(.085,.62,L.pants,.1,.45,0);shoe(-.1);shoe(.1);}
    C(.2,.34,L.top||L.thobe,0,1.08,0,null,1.05,.72);
    if(L.coat){const ct=new T.Mesh(new T.CylinderGeometry(.215,.24,.42,18),mat(L.top));ct.position.set(0,.72,0);ct.scale.z=.75;g.add(ct);if(L.shirt)B(.12,.42,.02,L.shirt,0,1.12,-.15);}
    if(L.tie){B(.16,.44,.02,L.shirt||"#ffffff",0,1.12,-.15);B(.05,.36,.025,L.tie,0,1.1,-.16);}
    const arm=(sx)=>{const a=new T.Group();a.position.set(sx*.27,1.3,0);a.rotation.z=sx*.12;g.add(a);C(.065,.42,L.top||L.thobe,0,-.26,0,a);const hd=new T.Mesh(new T.SphereGeometry(.07,12,10),sk);hd.position.set(0,-.55,0);a.add(hd);return a;};
    g.userData.arms=[arm(-1),arm(1)];const nk=new T.Mesh(new T.CylinderGeometry(.06,.07,.12,12),sk);nk.position.set(0,1.42,0);g.add(nk);
    const head=S(.2,sk,0,1.63,0,1,1.07,.98);S(.045,sk,-.2,1.62,0);S(.045,sk,.2,1.62,0);S(.03,sk,0,1.6,-.2);
    S(.024,"#3e2723",-.07,1.66,-.18,1,1.3,1);S(.024,"#3e2723",.07,1.66,-.18,1,1.3,1);B(.07,.014,.01,"#a1574a",0,1.54,-.192);
    if(L.hijab){S(.215,L.hijab,0,1.63,.015,1,1.05,1);B(.42,.3,.3,L.hijab,0,1.36,.01);const face=new T.Mesh(new T.CircleGeometry(.15,20),sk);face.position.set(0,1.6,-.205);g.add(face);S(.024,"#3e2723",-.06,1.64,-.215,1,1.3,1);S(.024,"#3e2723",.06,1.64,-.215,1,1.3,1);B(.07,.016,.01,"#a1574a",0,1.54,-.22);}
    else if(L.turban){S(.21,L.turban,0,1.72,0,1,.6,1);}
    else if(L.ghutra){S(.215,"#ffffff",0,1.66,.01,1,1.02,1);B(.44,.35,.3,"#ffffff",0,1.45,.04);const ig=new T.Mesh(new T.TorusGeometry(.17,.025,8,20),mat("#212121"));ig.rotation.x=Math.PI/2;ig.position.set(0,1.78,0);g.add(ig);const face=new T.Mesh(new T.CircleGeometry(.15,20),sk);face.position.set(0,1.6,-.205);g.add(face);S(.028,"#212121",-.06,1.64,-.215);S(.028,"#212121",.06,1.64,-.215);}
    else{S(.218,L.hair||"#3e2723",0,1.7,.025,1.02,.72,1.03);B(.3,.07,.06,L.hair||"#3e2723",0,1.77,-.17);if(L.long)B(.36,.38,.12,L.hair,0,1.5,.14);}
    if(L.beard)B(.24,.12,.08,L.beard,0,1.5,-.15);
    if(L.cap){const c=new T.Mesh(new T.CylinderGeometry(.21,.21,.1,16),mat(L.cap));c.position.set(0,1.82,0);g.add(c);B(.24,.03,.14,L.cap,0,1.78,-.18);}
    if(L.chef){const c=new T.Mesh(new T.CylinderGeometry(.17,.15,.3,16),mat("#ffffff"));c.position.set(0,1.92,0);g.add(c);}
    if(L.straw){const c=new T.Mesh(new T.CylinderGeometry(.34,.34,.03,20),mat("#d7b56d"));c.position.set(0,1.8,0);g.add(c);const t=new T.Mesh(new T.CylinderGeometry(.18,.2,.15,16),mat("#d7b56d"));t.position.set(0,1.88,0);g.add(t);}
    if(L.steth){const st=new T.Mesh(new T.TorusGeometry(.13,.015,6,20,Math.PI),mat("#263238"));st.position.set(0,1.32,-.14);st.rotation.z=Math.PI;g.add(st);S(.035,"#90a4ae",0,1.12,-.15);}
    if(L.kid)g.scale.setScalar(.72);return g;}
  /* lift cab that looks like the building's apartment lifts: steel walls, mirror, handrail, floor display and a round-button panel */
  function btnTex(f,on){const k="B"+f+on;return R.TX[k]||(R.TX[k]=ctex(96,96,(x,w,h)=>{x.fillStyle=on?"#ffd54f":"#eceff1";if(on){x.shadowColor="#ffeb3b";x.shadowBlur=18;}x.beginPath();x.arc(w/2,h/2,40,0,7);x.fill();x.shadowBlur=0;x.lineWidth=5;x.strokeStyle=on?"#ff6f00":"#90a4ae";x.stroke();x.fillStyle="#263238";x.font=`900 40px "Noto Sans Arabic",Tahoma`;x.textAlign="center";x.textBaseline="middle";x.fillText(f<0?"B":f===0?"G":ARD(f),w/2,h/2+3);}));}
  function dispTex(t){return ctex(256,96,(x,w,h)=>{x.fillStyle="#111";x.fillRect(0,0,w,h);x.fillStyle="#ffab00";x.font=`900 64px "Noto Sans Arabic",Tahoma`;x.textAlign="center";x.textBaseline="middle";x.fillText(t,w/2,h/2+4);});}
  function liftCab(r,F){const dx=r.door==="e"?1:r.door==="w"?-1:0,dz=r.door==="s"?1:r.door==="n"?-1:0,lx=-dz,lz=dx,hw=r.w/2-.14;
    const at=(a,b)=>[r.x+dx*a+lx*b,r.z+dz*a+lz*b];const steel=new T.MeshLambertMaterial({color:"#cfd8dc",side:T.DoubleSide});const pl=(w,h,m,x,y,z,ry)=>{const o=new T.Mesh(new T.PlaneGeometry(w,h),m);o.position.set(x,y,z);o.rotation.y=ry;R.grp.add(o);return o;};
    const ryF=Math.atan2(dx,dz);   // facing toward the door (out)
    flat(r.w-.3,r.d-.3,"#6d4c41",r.x,r.z,.02);
    const bk=at(-hw,0);pl(r.w-.3,2.5,steel,bk[0],1.25,bk[1],ryF);                       // back wall
    const s1=at(0,hw),s2=at(0,-hw);pl(r.d-.3,2.5,steel,s1[0],1.25,s1[1],Math.atan2(-lx,-lz));pl(r.d-.3,2.5,steel,s2[0],1.25,s2[1],Math.atan2(lx,lz));
    const mr=at(-hw+.01,0);pl(1.5,1.3,new T.MeshBasicMaterial({color:"#d6eef8"}),mr[0],1.55,mr[1],ryF);
    const hr=at(-hw+.08,0);const rail=box(dz?1.9:.05,.05,dz?.05:1.9,new T.MeshLambertMaterial({color:"#ffd54f"}),hr[0],.95,hr[1]);
    const cl=new T.Mesh(new T.PlaneGeometry(r.w-.3,r.d-.3),new T.MeshBasicMaterial({color:"#fafafa",side:T.DoubleSide}));cl.rotation.x=Math.PI/2;cl.position.set(r.x,2.55,r.z);R.grp.add(cl);
    const lp=new T.Mesh(new T.PlaneGeometry(1.2,.4),new T.MeshBasicMaterial({color:"#fffde7",side:T.DoubleSide}));lp.rotation.x=Math.PI/2;lp.position.set(r.x,2.54,r.z);R.grp.add(lp);
    const lab=atB?"B":fi?ARD(fi):"G";const din=at(hw-.02,0);pl(.8,.3,new T.MeshBasicMaterial({map:dispTex(lab)}),din[0],2.3,din[1],ryF+Math.PI);   // display inside, above the doors
    const dout=at(hw+.2,0);pl(.9,.34,new T.MeshBasicMaterial({map:dispTex(lab)}),dout[0],2.75,dout[1],ryF);                                   // display outside
    const lt=at(hw+.15,0);box(dz?2.4:.15,.25,dz?.15:2.4,new T.MeshLambertMaterial({color:"#90a4ae"}),lt[0],2.36,lt[1]);
    /* sliding doors parked open on each side */
    [1,-1].forEach(sd=>{const p=at(hw+.05,sd*1.45);box(dz?.9:.06,2.2,dz?.06:.9,new T.MeshLambertMaterial({color:"#cfd8dc"}),p[0],1.1,p[1]);});
    /* button panel on the right-hand wall, next to the doors */
    const FLS=(P0.bsmt?[-1]:[]).concat(P0.floors.map((_,i)=>i)),n=FLS.length,rows=Math.ceil(n/2),ph=Math.max(.75,rows*.17+.42),pc=at(hw-.62,hw-.02),py=.95+ph/2;
    box(dz?.04:.62,ph,dz?.62:.04,new T.MeshLambertMaterial({color:"#37474f"}),pc[0],py,pc[1]);
    const ryP=Math.atan2(-lx,-lz);   // panel faces +l (into the cab); columns run along the door axis
    for(let k=0;k<n;k++){const f=FLS[k],col=k%2,row=Math.floor(k/2);const a=hw-.62+(col?-.13:.13),q=at(a,hw-.045);const b=pl(.2,.2,new T.MeshBasicMaterial({map:btnTex(f,atB?f===-1:f===fi),transparent:true}),q[0],1.11+row*.17,q[1],ryP);b.userData={fl:f};R.clicks.push(b);}
    const bq=at(hw-.62,hw-.045);const bell=pl(.2,.2,new T.MeshBasicMaterial({map:ctex(96,96,(x,w,h)=>{x.fillStyle="#e53935";x.beginPath();x.arc(w/2,h/2,40,0,7);x.fill();x.font='52px "Segoe UI Emoji","Noto Color Emoji"';x.textAlign="center";x.textBaseline="middle";x.fillText("🔔",w/2,h/2+4);}),transparent:true}),bq[0],py+ph/2-.14,bq[1],ryP);bell.userData={bell:1};R.clicks.push(bell);}
  /* hotel-style furniture built from 3D shapes */
  function patTex(kind){const k="P"+kind;return R.TX[k]||(R.TX[k]=ctex(256,256,(x,w,h)=>{
    if(kind==="marble"){x.fillStyle="#f5f1ea";x.fillRect(0,0,w,h);x.strokeStyle="#d8cfc0";x.lineWidth=2;for(let i=0;i<=4;i++){x.beginPath();x.moveTo(i*64,0);x.lineTo(i*64,h);x.moveTo(0,i*64);x.lineTo(w,i*64);x.stroke();}x.strokeStyle="rgba(150,140,125,.35)";x.lineWidth=1.5;for(let i=0;i<14;i++){x.beginPath();let a=Math.random()*w,b=Math.random()*h;x.moveTo(a,b);for(let j=0;j<4;j++){a+=Math.random()*60-30;b+=Math.random()*60-30;x.lineTo(a,b);}x.stroke();}}
    else if(kind==="rug"){x.fillStyle="#8e1b1b";x.fillRect(0,0,w,h);x.strokeStyle="#d4af37";x.lineWidth=10;x.strokeRect(14,14,w-28,h-28);x.lineWidth=3;x.strokeRect(34,34,w-68,h-68);x.fillStyle="#d4af37";x.beginPath();x.moveTo(w/2,60);x.lineTo(w-60,h/2);x.lineTo(w/2,h-60);x.lineTo(60,h/2);x.closePath();x.globalAlpha=.5;x.fill();}
    else if(kind==="runner"){x.fillStyle="#5d1a2b";x.fillRect(0,0,w,h);x.fillStyle="#c9a227";x.fillRect(0,18,w,8);x.fillRect(0,h-26,w,8);for(let i=0;i<8;i++){x.beginPath();x.arc(i*32+16,h/2,9,0,7);x.fill();}}
    else if(kind==="mseat"){x.fillStyle="#a7a9ab";x.fillRect(0,0,w,h);x.fillStyle="#e6e6e6";for(let i=0;i<16;i++)for(let j=0;j<16;j++)if((i*7+j*3)%5<3){x.beginPath();x.moveTo(i*16+8,j*16+3);x.lineTo(i*16+13,j*16+12);x.lineTo(i*16+3,j*16+12);x.closePath();x.fill();}}
    else if(kind==="wood"){x.fillStyle="#6d4c41";x.fillRect(0,0,w,h);x.strokeStyle="rgba(0,0,0,.18)";for(let i=0;i<30;i++){x.beginPath();x.moveTo(0,i*9);x.bezierCurveTo(w/3,i*9+6,w*2/3,i*9-6,w,i*9);x.stroke();}}}));}
  function dec(type,x,z,ry,a,lbl){const g=new T.Group();g.position.set(x,0,z);g.rotation.y=ry||0;R.grp.add(g);
    const B=(w,h,d,c,px,py,pz)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),typeof c==="string"?mat(c):c);m.position.set(px,py,pz);g.add(m);return m;};
    const C=(rt,rb,h,c,px,py,pz,seg)=>{const m=new T.Mesh(new T.CylinderGeometry(rt,rb,h,seg||16),typeof c==="string"?mat(c):c);m.position.set(px,py,pz);g.add(m);return m;};
    const glow=c=>new T.MeshBasicMaterial({color:c});const gold=new T.MeshStandardMaterial({color:"#d4af37",metalness:.7,roughness:.3});
    const solid=(w,d)=>{const cs=Math.abs(Math.cos(ry||0))>.5;const W=cs?w:d,D=cs?d:w;R.solids.push({x1:x-W/2,x2:x+W/2,z1:z-D/2,z2:z+D/2});};
    if(type==="sofa"){const c=a||"#5d4037";B(2,.42,.85,c,0,.25,0);B(2,.55,.18,c,0,.62,.34);B(.18,.35,.85,c,-.95,.55,0);B(.18,.35,.85,c,.95,.55,0);B(.85,.12,.6,"#efebe9",-.47,.52,-.05);B(.85,.12,.6,"#efebe9",.47,.52,-.05);B(.35,.3,.12,"#c9a227",-.6,.75,.2);solid(2,.9);}
    else if(type==="ctable"){B(1.1,.06,.6,new T.MeshStandardMaterial({color:"#cfe8f3",transparent:true,opacity:.6}),0,.42,0);[[-.5,-.25],[.5,-.25],[-.5,.25],[.5,.25]].forEach(([a2,b])=>C(.02,.02,.42,gold,a2,.21,b,6));B(.3,.12,.2,"#2e7d32",0,.5,0);solid(1.1,.6);}
    else if(type==="pillar"){C(.32,.32,3.2,"#f3eee6",0,1.6,0,20);C(.42,.42,.18,gold,0,.09,0);C(.42,.42,.18,gold,0,3.1,0);solid(.8,.8);}
    else if(type==="chand"){C(.02,.02,.6,gold,0,2.9,0,6);const rg=new T.Mesh(new T.TorusGeometry(.55,.04,8,24),gold);rg.rotation.x=Math.PI/2;rg.position.y=2.55;g.add(rg);
      for(let i=0;i<8;i++){const an=i/8*Math.PI*2;const b2=new T.Mesh(new T.SphereGeometry(.07,10,8),glow("#fff8e1"));b2.position.set(Math.cos(an)*.55,2.62,Math.sin(an)*.55);g.add(b2);const cr=new T.Mesh(new T.ConeGeometry(.04,.22,6),new T.MeshStandardMaterial({color:"#e1f5fe",transparent:true,opacity:.7}));cr.position.set(Math.cos(an)*.4,2.38,Math.sin(an)*.4);cr.rotation.x=Math.PI;g.add(cr);}
      const cc=new T.Mesh(new T.ConeGeometry(.25,.5,12),new T.MeshStandardMaterial({color:"#e1f5fe",transparent:true,opacity:.75}));cc.rotation.x=Math.PI;cc.position.y=2.35;g.add(cc);}
    else if(type==="lamp"){C(.18,.22,.04,gold,0,.02,0);C(.025,.025,1.45,gold,0,.74,0,6);C(.16,.26,.32,glow("#fff3e0"),0,1.55,0);}
    else if(type==="tlamp"){C(.07,.09,.25,"#bcaaa4",0,.13,0);C(.1,.16,.2,glow("#fff3e0"),0,.35,0);}
    else if(type==="nstand"){B(.5,.5,.42,"#5d4037",0,.25,0);B(.42,.02,.02,gold,0,.36,-.22);g.position.y=0;const l=new T.Group();g.add(l);C(.06,.08,.22,"#bcaaa4",0,.61,0);C(.1,.15,.2,glow("#fff3e0"),0,.82,0);solid(.5,.42);}
    else if(type==="dbed"){B(1.7,.35,2.1,"#4e342e",0,.2,0);B(1.62,.22,2,"#ffffff",0,.48,0);B(1.66,.06,1.2,"#8e1b1b",0,.6,.35);B(1.66,.04,.25,"#d4af37",0,.62,-.15);B(.62,.16,.32,"#fafafa",-.4,.66,-.8);B(.62,.16,.32,"#fafafa",.4,.66,-.8);B(1.9,1.2,.12,"#6d4c41",0,.8,-1.08);B(1.6,.9,.04,"#a1887f",0,.95,-1.01);solid(1.8,2.2);}
    else if(type==="fids"){const sm=a?.55:1,cy=a?2.2:1.85;B(4.6*sm,2.15*sm,.12,"#111",0,cy,0);const rows=[[ "١٠:٣٠","SV 1453",DST().ar,"٣","يصعد الآن","#76ff03"],["١٠:٤٥","XY 207","جدّة","٥","في الموعد","#ffffff"],["١١:١٥","F3 112","الدمّام","٧","متأخّرة","#ff5252"],["١١:٤٠","SV 721","القاهرة","٢","في الموعد","#ffffff"],["١٢:٠٥","XY 563","إسطنبول","٩","في الموعد","#ffffff"],["١٢:٣٠","SV 1021","لندن","١١","مغلقة","#ffab00"]];
      if(FIDS_ROWS)FIDS_ROWS.forEach((c,i)=>{if(rows[i+1])rows[i+1][2]=c;});
      const tx=ctex(1024,512,(x,w,h)=>{x.fillStyle="#0b1a33";x.fillRect(0,0,w,h);x.fillStyle="#ffd600";x.fillRect(0,0,w,70);x.fillStyle="#0b1a33";x.font='900 40px "Noto Sans Arabic",Tahoma,sans-serif';x.textAlign="center";x.textBaseline="middle";x.fillText("✈️ المغادرة — DEPARTURES",w/2,36);
        x.font='700 26px "Noto Sans Arabic",Tahoma,sans-serif';x.fillStyle="#90caf9";["الوقت","الرحلة","الوجهة","البوّابة","الحالة"].forEach((t,i)=>x.fillText(t,w-90-i*200,95));
        rows.forEach((r,j)=>{const y=150+j*60;x.fillStyle=j%2?"#11264a":"#0e213f";x.fillRect(0,y-28,w,58);x.font='800 30px "Noto Sans Arabic",Tahoma,sans-serif';x.fillStyle="#ffd600";x.fillText(r[0],w-90,y);x.fillStyle="#fff";x.fillText(r[1],w-290,y);x.fillText(r[2],w-490,y);x.fillStyle="#ffd600";x.fillText(r[3],w-690,y);x.fillStyle=r[5];x.fillText(r[4],w-890,y);});});
      const sc=new T.Mesh(new T.PlaneGeometry(4.4*sm,2.0*sm),new T.MeshBasicMaterial({map:tx}));sc.position.set(0,cy,.065);g.add(sc);if(!a){B(.12,.8,.12,"#455a64",-1.6,.4,0);B(.12,.8,.12,"#455a64",1.6,.4,0);}}
    else if(type==="swing"){[-1.6,1.6].forEach(sx=>{const l1=C(.07,.07,3,"#e53935",sx,1.45,-.7);l1.rotation.x=.25;const l2=C(.07,.07,3,"#e53935",sx,1.45,.7);l2.rotation.x=-.25;});C(.08,.08,3.4,"#c62828",0,2.85,0).rotation.z=Math.PI/2;
      [-.7,.7].forEach(sx=>{const sw=new T.Group();sw.position.set(sx,2.8,0);g.add(sw);const r1=new T.Mesh(new T.CylinderGeometry(.015,.015,2,6),mat("#9e9e9e"));r1.position.set(-.22,-1,0);sw.add(r1);const r2=r1.clone();r2.position.x=.22;sw.add(r2);const st=new T.Mesh(new T.BoxGeometry(.55,.06,.3),mat(sx<0?"#fdd835":"#29b6f6"));st.position.y=-2;sw.add(st);(R.swings=R.swings||[]).push(sw);});}
    else if(type==="slide"){B(1.2,.08,1.2,"#1e88e5",0,2,-1.6);[-.55,.55].forEach(sx=>[-2.15,-1.05].forEach(sz=>C(.06,.06,2,"#90a4ae",sx,1,sz)));for(let k=0;k<5;k++)B(.9,.05,.18,"#ffb300",0,.35+k*.37,-2.3+k*.0);
      const sl=B(.9,.06,3.4,"#ef5350",0,1.05,.0);sl.rotation.x=-.62;B(.06,.25,3.4,"#c62828",-.45,1.15,0).rotation.x=-.62;B(.06,.25,3.4,"#c62828",.45,1.15,0).rotation.x=-.62;}
    else if(type==="goal"){[-2,2].forEach(sx=>C(.07,.07,2,"#fafafa",sx,1,0));C(.07,.07,4.1,"#fafafa",0,2,0).rotation.z=Math.PI/2;const nt=new T.Mesh(new T.PlaneGeometry(4,2),new T.MeshBasicMaterial({color:"#eeeeee",transparent:true,opacity:.35,side:T.DoubleSide}));nt.position.set(0,1,-.8);g.add(nt);}
    else if(type==="icecart"){B(1.6,.9,.9,"#ffffff",0,.75,0);B(1.7,.1,1,"#f48fb1",0,1.22,0);C(.04,.04,1.3,"#9e9e9e",0,1.9,0);const um=new T.Mesh(new T.ConeGeometry(1.1,.5,12,1,true),new T.MeshLambertMaterial({color:"#ec407a",side:T.DoubleSide}));um.position.y=2.6;g.add(um);
      [-.5,0,.5].forEach((dx,k)=>{const sc=new T.Mesh(new T.SphereGeometry(.13,10,8),mat(["#f48fb1","#6d4c41","#fff8e1"][k]));sc.position.set(dx,1.36,0);g.add(sc);});[-.5,.5].forEach(dx=>{const w=new T.Mesh(new T.CylinderGeometry(.22,.22,.08,14),mat("#424242"));w.rotation.x=Math.PI/2;w.position.set(dx,.25,.47);g.add(w);});}
    else if(type==="tvw"){B(1.2,.7,.05,"#111",0,1.55,0);B(1.1,.62,.01,glow("#1e3a5f"),0,1.55,.03);}
    else if(type==="window"){B(1.6,1.3,.03,glow(isNightW()?"#0d1b33":"#9fd3f7"),0,1.55,0);B(1.7,.06,.06,"#eceff1",0,2.22,.02);B(1.7,.06,.06,"#eceff1",0,.88,.02);B(.05,1.3,.05,"#eceff1",0,1.55,.03);B(.45,1.8,.06,"#c8b48a",-.95,1.45,.06);B(.45,1.8,.06,"#c8b48a",.95,1.45,.06);B(2.3,.1,.08,gold,0,2.38,.06);}
    else if(type==="desk"){B(1.1,.05,.55,patTex("wood")?new T.MeshLambertMaterial({map:patTex("wood")}):"#6d4c41",0,.75,0);[[-.5,-.22],[.5,-.22],[-.5,.22],[.5,.22]].forEach(([a2,b])=>B(.05,.75,.05,"#4e342e",a2,.37,b));B(.45,.45,.45,"#8d6e63",0,.23,.5);B(.45,.5,.06,"#8d6e63",0,.7,.72);solid(1.1,.8);}
    else if(type==="wardrobe"){B(1.1,2.1,.55,new T.MeshLambertMaterial({map:patTex("wood")}),0,1.05,0);B(.02,2,.01,"#3e2723",0,1.05,.28);B(.04,.25,.03,gold,-.08,1.1,.29);B(.04,.25,.03,gold,.08,1.1,.29);solid(1.1,.55);}
    else if(type==="plant"){C(.22,.16,.4,"#d7ccc8",0,.2,0);for(let i=0;i<6;i++){const lf=new T.Mesh(new T.SphereGeometry(.22,10,8),mat(i%2?"#2e7d32":"#388e3c"));lf.position.set(Math.cos(i)*.15,.62+i*.07,Math.sin(i*1.7)*.15);lf.scale.set(1,1.5,1);g.add(lf);}solid(.45,.45);}
    else if(type==="cart"){B(.9,.06,.5,gold,0,.12,0);C(.025,.025,1.4,gold,-.42,.8,0,6);C(.025,.025,1.4,gold,.42,.8,0,6);const tb=new T.Mesh(new T.TorusGeometry(.42,.025,6,16,Math.PI),gold);tb.position.y=1.5;g.add(tb);B(.6,.42,.3,"#1565c0",-.1,.38,0);B(.45,.32,.25,"#c62828",.15,.75,0);B(.35,.25,.2,"#2e7d32",-.05,1.03,0);solid(.9,.5);}
    else if(type==="counter"){const w=a||4;B(w,1.05,.7,new T.MeshLambertMaterial({map:patTex("wood")}),0,.53,0);B(w+.1,.06,.8,"#f5f1ea",0,1.08,0);B(w*.8,.06,.02,gold,0,.8,-.36);solid(w,.7);}
    else if(type==="sconce"){B(.12,.2,.06,gold,0,1.9,0);C(.06,.1,.14,glow("#fff3e0"),0,2.05,.06);}
    else if(type==="mseat2"){const pat=new T.MeshLambertMaterial({map:patTex("mseat")}),blue=mat("#1e9be0"),wh=mat("#f2f2f2"),chr=mat("#e3e7ea");
      [-.25,.25].forEach(dx=>{B(.46,.06,.46,pat,dx,.46,0);B(.5,.04,.5,wh,dx,.42,0);B(.46,.62,.07,pat,dx,.8,.22);B(.46,.16,.09,blue,dx,1.17,.22);B(.5,.05,.12,wh,dx,1.26,.22);});
      B(.04,.06,.4,chr,-.52,.66,0);B(.04,.06,.4,chr,.52,.66,0);B(.04,.24,.04,chr,-.52,.54,-.18);B(.04,.24,.04,chr,.52,.54,-.18);B(.95,.32,.06,"#e9e2d4",0,.24,.12);
      B(.02,1,.62,new T.MeshStandardMaterial({color:"#ffffff",transparent:true,opacity:.35}),(x>0?-1:1)*.5,1,-.1);solid(1,.55);
      [-.25,.25].forEach(dx=>{const c2=Math.cos(ry||0);R.seats.push({x:x+dx*c2,z:z,yaw:(ry||0)});});}
    else if(type==="pole"){const chr=mat("#e3e7ea");C(.025,.025,2.4,chr,0,1.2,0,10);}
    else if(type==="ypole"){const chr=mat("#e3e7ea");C(.03,.03,1.55,chr,0,.78,0,10);
      [0,2.1,4.2].forEach(an=>{const a2=new T.Vector3(0,1.55,0),b2=new T.Vector3(Math.cos(an)*.55,2.36,Math.sin(an)*.55),d=b2.clone().sub(a2);const m2=new T.Mesh(new T.CylinderGeometry(.022,.022,d.length(),8),chr);m2.position.copy(a2.clone().add(b2).multiplyScalar(.5));m2.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());g.add(m2);});
      B(.95,.24,.12,"#141414",0,2.12,0);const dm=new T.MeshBasicMaterial({map:R.mDispTex||(R.mDispTex=mDisp())});const p1=new T.Mesh(new T.PlaneGeometry(.88,.18),dm);p1.position.set(0,2.12,.065);g.add(p1);const p2=p1.clone();p2.position.z=-.065;p2.rotation.y=Math.PI;g.add(p2);}
    else if(type==="rack"){const chr=mat("#cfd8dc");C(.025,.025,1.6,chr,-.8,.8,0,8);C(.025,.025,1.6,chr,.8,.8,0,8);const bar=new T.Mesh(new T.CylinderGeometry(.02,.02,1.7,8),chr);bar.rotation.z=Math.PI/2;bar.position.y=1.6;g.add(bar);
      const cols=[a||"#e53935","#fafafa","#ffb300","#5e35b1","#00897b"];for(let i=0;i<7;i++){B(.06,.75,.5,cols[i%cols.length],-.65+i*.21,1.18,0);}solid(1.7,.6);}
    else if(type==="pen"){const fc=mat("#8d6e63");[[-3.2,0,6.4,.12],[3.2,0,6.4,.12]].forEach(()=>{});B(7,.9,.12,fc,0,.45,2.8);B(.12,.9,5.6,fc,-3.5,.45,0);B(.12,.9,5.6,fc,3.5,.45,0);B(7,.9,.12,fc,0,.45,-2.8);
      const gr=new T.Mesh(new T.PlaneGeometry(6.8,5.4),mat(a==="🐪"?"#d9b77a":"#7cb342"));gr.rotation.x=-Math.PI/2;gr.position.y=.01;g.add(gr);const sp=sprite(emoTex(a),2.6,2.6);sp.position.set(0,1.5,-.5);g.add(sp);
      R.solids.push({x1:x-3.6,x2:x+3.6,z1:z-2.9,z2:z+2.9});}
    else if(type==="dune"){const m2=new T.Mesh(new T.SphereGeometry(5,24,12),mat("#d1a865"));m2.scale.set(1,.28,.7);m2.position.y=-.2;g.add(m2);}
    else if(type==="tent"){const tn=new T.Mesh(new T.ConeGeometry(1.8,2.2,4),mat("#3e2723"));tn.position.y=1.1;tn.rotation.y=Math.PI/4;tn.visible=false;g.add(tn);R.tentM=tn;const pl2=sprite(emoTex("🧺"),.6,.6);pl2.position.set(0,.3,0);g.add(pl2);R.tentPile=pl2;solid(2.4,2.4);}
    else if(type==="fire"){for(let i=0;i<4;i++){const lg=new T.Mesh(new T.CylinderGeometry(.06,.06,.8,8),mat("#5d4037"));lg.rotation.z=Math.PI/2;lg.rotation.y=i*Math.PI/4;lg.position.y=.08;g.add(lg);}
      const fl=new T.Mesh(new T.ConeGeometry(.3,.8,10),new T.MeshBasicMaterial({color:"#ff9800"}));fl.position.y=.5;fl.visible=false;g.add(fl);const fl2=new T.Mesh(new T.ConeGeometry(.16,.5,10),new T.MeshBasicMaterial({color:"#ffeb3b"}));fl2.position.y=.45;fl2.visible=false;g.add(fl2);R.fireM=[fl,fl2];
      const pl=new T.PointLight("#ff9800",0,12);pl.position.y=1;g.add(pl);R.fireL=pl;solid(1,1);}
    else if(type==="sky"){for(let i=0;i<120;i++){const st=new T.Mesh(new T.SphereGeometry(.06+((i*7)%5)*.02,6,4),new T.MeshBasicMaterial({color:"#ffffff"}));const an=i*2.4,r=12+((i*13)%10);st.position.set(Math.cos(an)*r,9+((i*17)%9),Math.sin(an)*r);g.add(st);}
      const mn=new T.Mesh(new T.SphereGeometry(.9,20,14),new T.MeshBasicMaterial({color:"#fffde7"}));mn.position.set(-10,14,-12);g.add(mn);}
    else if(type==="kiosk"){B(3.4,2.2,1.6,a||"#e65100",0,1.1,-.6);B(3.6,.15,2.2,"#fafafa",0,2.3,-.3);B(3.2,1,.3,"#5d4037",0,.5,.35);const lb=sprite(textTex(lbl||"",a||"#e65100"),2.2,.45);lb.position.set(0,2.75,.1);g.add(lb);
      for(let i=0;i<6;i++){const b2=new T.Mesh(new T.SphereGeometry(.06,8,6),new T.MeshBasicMaterial({color:["#ffeb3b","#ff5252","#40c4ff"][i%3]}));b2.position.set(-1.5+i*.6,2.4,.8);g.add(b2);}solid(3.6,2);}
    else if(type==="wheel"){const wh=new T.Group();wh.position.y=7;g.add(wh);const rim=new T.Mesh(new T.TorusGeometry(5.5,.12,8,40),new T.MeshBasicMaterial({color:"#e040fb"}));wh.add(rim);
      for(let i=0;i<12;i++){const an=i/12*Math.PI*2;const sp2=new T.Mesh(new T.CylinderGeometry(.05,.05,5.5,6),mat("#eceff1"));sp2.position.set(Math.cos(an)*2.75,Math.sin(an)*2.75,0);sp2.rotation.z=an-Math.PI/2;wh.add(sp2);
        const cb=new T.Mesh(new T.BoxGeometry(.7,.6,.7),new T.MeshBasicMaterial({color:["#ffeb3b","#40c4ff","#ff5252","#69f0ae"][i%4]}));cb.position.set(Math.cos(an)*5.5,Math.sin(an)*5.5-.4,0);wh.add(cb);}
      B(.25,7,.25,"#90a4ae",-1.2,3.5,0).rotation.z=-.17;B(.25,7,.25,"#90a4ae",1.2,3.5,0).rotation.z=.17;R.wheelM=wh;}
    else if(type==="lights"){for(let i=0;i<40;i++){const b2=new T.Mesh(new T.SphereGeometry(.09,8,6),new T.MeshBasicMaterial({color:["#ffeb3b","#ff4081","#40c4ff","#69f0ae"][i%4]}));const t2=i/39;b2.position.set(-15+t2*30,3.2+Math.sin(t2*Math.PI*4)*.3,-2);g.add(b2);const b3=b2.clone();b3.position.z=7;g.add(b3);}}
    else if(type==="fountain"){C(1.6,1.8,.5,"#b0bec5",0,.25,0,24);const wt=new T.Mesh(new T.CylinderGeometry(1.45,1.45,.05,24),new T.MeshBasicMaterial({color:"#4fc3f7"}));wt.position.y=.5;g.add(wt);C(.15,.2,1.4,"#cfd8dc",0,.9,0);const jt=new T.Mesh(new T.ConeGeometry(.35,1.2,12),new T.MeshBasicMaterial({color:"#b3e5fc",transparent:true,opacity:.7}));jt.position.y=2;g.add(jt);solid(3.4,3.4);}
    else if(type==="bellc"){B(.5,1.1,.5,"#f5f1ea",0,.55,0);const bl=new T.Mesh(new T.SphereGeometry(.08,12,8,0,Math.PI*2,0,Math.PI/2),gold);bl.position.y=1.1;g.add(bl);}
    return g;}
  const isNightW=()=>{const h=new Date(Date.now()+3*3600e3).getUTCHours();return h<6||h>=18;};
  /* 🚇 metro car: displays, windows and doors */
  let MT={dest:"",next:"",at:0,want:0,moving:false};
  function mDisp(){const c=document.createElement("canvas");c.width=512;c.height=104;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.userData={c};drawMDisp(t);return t;}
  function drawMDisp(t){t=t||R.mDispTex;if(!t)return;const x=t.userData.c.getContext("2d");x.fillStyle="#0b0b0b";x.fillRect(0,0,512,104);x.fillStyle="#f5f5f5";x.font='700 46px "Noto Sans Arabic",Tahoma';x.textAlign="center";x.textBaseline="middle";
    x.direction="rtl";x.fillText(MT.next?MT.next:(MT.dest?"الوجهة: "+MT.dest:"مترو الرياض"),256,54);t.needsUpdate=true;}
  function mMap(){const c=document.createElement("canvas");c.width=1024;c.height=160;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.userData={c};drawMMap(t);return t;}
  function drawMMap(t){t=t||R.mMapTex;if(!t)return;const x=t.userData.c.getContext("2d"),N=STATIONS.length;x.fillStyle="#101820";x.fillRect(0,0,1024,160);x.strokeStyle="#29b6f6";x.lineWidth=8;x.beginPath();x.moveTo(60,60);x.lineTo(964,60);x.stroke();
    STATIONS.forEach((st,i)=>{const px=964-i*(904/(N-1));x.fillStyle=i===MT.at?"#ff5252":i===MT.want?"#ffd600":"#ffffff";x.beginPath();x.arc(px,60,i===MT.at?16:11,0,7);x.fill();x.fillStyle=i===MT.want?"#ffd600":"#cfd8dc";x.font='600 20px "Noto Sans Arabic",Tahoma';x.textAlign="center";x.fillText(st[0].length>12?st[0].slice(0,12)+"…":st[0],px,110);});t.needsUpdate=true;}
  function mWinTex(station){const c=document.createElement("canvas");c.width=1024;c.height=256;const x=c.getContext("2d");
    if(station){x.fillStyle="#d7d2c8";x.fillRect(0,0,1024,256);x.fillStyle="#bfb8aa";for(let i=0;i<1024;i+=128)x.fillRect(i,0,6,256);x.fillStyle="#7b1fa2";x.fillRect(220,40,584,90);x.fillStyle="#fff";x.font='800 54px "Noto Sans Arabic",Tahoma';x.textAlign="center";x.textBaseline="middle";x.fillText(station,512,86);x.fillStyle="#9e9e9e";x.fillRect(0,200,1024,56);}
    else{const n=isNightW();const g2=x.createLinearGradient(0,0,0,256);g2.addColorStop(0,n?"#06101f":"#7cc4ef");g2.addColorStop(1,n?"#1a2a44":"#e8f4fb");x.fillStyle=g2;x.fillRect(0,0,1024,256);
      for(let i=0;i<26;i++){const bw=24+((i*37)%50),bh=40+((i*53)%150),bx=i*40;x.fillStyle=n?"#22324d":"#b0a68f";x.fillRect(bx,256-bh-30,bw,bh);if(n){x.fillStyle="#ffd54f";for(let k=0;k<6;k++)x.fillRect(bx+4+(k%2)*10,256-bh-24+k*12,4,5);}}
      x.fillStyle=n?"#3a4a66":"#8d99a6";x.beginPath();x.moveTo(640,226);x.lineTo(660,40);x.lineTo(680,226);x.fill();x.fillStyle=n?"#22324d":"#a39b86";x.fillRect(0,226,1024,30);}
    const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;return t;}
  function trainExtras(F){const W=F.w,D=F.d,hw=W/2-.1;
    const cl=new T.Mesh(new T.PlaneGeometry(W,D),new T.MeshLambertMaterial({color:"#f7f5ef",side:T.DoubleSide}));cl.rotation.x=Math.PI/2;cl.position.set(0,2.42,0);R.grp.add(cl);
    [-1,1].forEach(sd=>{const ls=new T.Mesh(new T.PlaneGeometry(.22,D-.4),new T.MeshBasicMaterial({color:"#ffffff",side:T.DoubleSide}));ls.rotation.x=Math.PI/2;ls.position.set(sd*.95,2.41,0);R.grp.add(ls);
      const rail=new T.Mesh(new T.CylinderGeometry(.02,.02,D-.6,8),mat("#e3e7ea"));rail.rotation.x=Math.PI/2;rail.position.set(sd*.7,2.1,0);R.grp.add(rail);});
    const pp=new T.Mesh(new T.PlaneGeometry(.9,D-1),new T.MeshLambertMaterial({color:"#e7e3da",side:T.DoubleSide}));pp.rotation.x=Math.PI/2;pp.position.set(0,2.415,0);R.grp.add(pp);
    R.mwin=mWinTex(null);R.mwinSt=null;R.mWinMats=[];
    [-1,1].forEach(sd=>{[-6.6,-2.2,2.2,6.6].forEach(z=>{const m=new T.MeshBasicMaterial({map:R.mwin});R.mWinMats.push(m);const w2=new T.Mesh(new T.PlaneGeometry(1.5,.95),m);w2.position.set(sd*(hw-.012),1.45,z);w2.rotation.y=sd>0?-Math.PI/2:Math.PI/2;R.grp.add(w2);
        box(.02,.06,1.6,"#1c1c1c",sd*(hw-.02),1.95,z);box(.02,.06,1.6,"#1c1c1c",sd*(hw-.02),.95,z);});
      [-4.4,4.4].forEach(z=>{box(.06,2.1,1.5,"#efebe2",sd*(hw-.02),1.05,z);[-.36,.36].forEach(dz=>{box(.02,1,.42,"#2b3036",sd*(hw-.06),1.45,z+dz);box(.04,1.1,.035,"#5d4037",sd*(hw-.08),1.05,z+dz*.12);});box(.02,.02,1.4,"#ffd600",sd*(hw-.1),.012,z);
        box(.05,.24,.16,"#d32f2f",sd*(hw-.03),1.5,z+1);box(.05,.18,.16,"#d32f2f",sd*(hw-.03),1.2,z+1);
        const mm=new T.Mesh(new T.PlaneGeometry(1.2,.19),new T.MeshBasicMaterial({map:R.mMapTex||(R.mMapTex=mMap())}));mm.position.set(sd*(hw-.065),2.23,z);mm.rotation.y=sd>0?-Math.PI/2:Math.PI/2;R.grp.add(mm);box(.06,.24,1.28,"#151515",sd*(hw-.03),2.23,z);});});
    [-1,1].forEach(e=>{box(W,2.4,.1,"#eef0f1",0,1.2,e*(D/2-.06));const ww=new T.Mesh(new T.PlaneGeometry(.8,1.3),new T.MeshBasicMaterial({color:"#cfd8dc"}));ww.position.set(0,1.3,e*(D/2-.12));ww.rotation.y=e>0?Math.PI:0;R.grp.add(ww);});}
  function bed3d(x,z,ry){const g=new T.Group();g.position.set(x,0,z);g.rotation.y=ry||0;const B=(w,h,d,c,px,py,pz)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat(c));m.position.set(px,py,pz);g.add(m);};
    B(.95,.45,2,"#b0bec5",0,.25,0);B(.9,.15,1.9,"#ffffff",0,.55,0);B(.6,.12,.35,"#e3f2fd",0,.66,-.75);B(.88,.06,1.1,"#90caf9",0,.63,.35);B(.95,.7,.06,"#90a4ae",0,.6,-1);R.grp.add(g);R.solids.push({x1:x-.6,x2:x+.6,z1:z-1.05,z2:z+1.05});}

  /* ---------- movement & interaction ---------- */
  const hit=(x,z)=>R.solids.some(s=>x>s.x1-.28&&x<s.x2+.28&&z>s.z1-.28&&z<s.z2+.28);
  function update(dt){if(mode!=="walk")return;const rot=(keys.l?1:0)-(keys.r?1:0),mv=(keys.f?1:0)-(keys.b?1:0);P.yaw+=rot*2.1*dt;
    if(mv){const sp=3.1*mv*dt,nx=P.x-Math.sin(P.yaw)*sp,nz=P.z-Math.cos(P.yaw)*sp;if(!hit(nx,P.z))P.x=nx;if(!hit(P.x,nz))P.z=nz;}
    /* lift */
    const L2=R.lift;const inL=L2&&P.x>L2.x1&&P.x<L2.x2&&P.z>L2.z1&&P.z<L2.z2;if(inL&&!inLiftShown&&mode==="walk"){inLiftShown=true;if(P0.floors.length>1){liftBar(true);say("🛗 أنت في المصعد","Press a floor button on the panel",2500);}}if(!inL&&inLiftShown){inLiftShown=false;liftBar(false);}
    /* who/what is in front of me */
    near=null;let best=3.3;const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw);
    R.npcs.forEach(nn=>{const dx=nn.x-P.x,dz=nn.z-P.z,d=Math.hypot(dx,dz);if(d<best&&(dx*fx+dz*fz)/d>.5){best=d;near={t:"npc",id:nn.id,name:nn.name,e:nn.e};}});
    R.objs.forEach(ob=>{const dx=ob.x-P.x,dz=ob.z-P.z,d=Math.hypot(dx,dz);if(d<best&&(dx*fx+dz*fz)/d>.3){best=d;near={t:"obj",id:ob.id,name:ob.label,e:""};}});
    if(inL&&P0.floors.length>1&&mode==="walk")near={t:"lift"};
    if(!near&&R.seats){let bs=1.5;R.seats.forEach(st=>{const d=Math.hypot(st.x-P.x,st.z-P.z);if(d<bs){bs=d;near={t:"seat",seat:st};}});}
    if(!near&&R.exit&&Math.hypot(P.x-R.exit.x,P.z-R.exit.z)<1.6)near={t:"exit"};
    const pr=near?(near.t==="npc"?`💬 كلّم ${near.name} ${near.e}<small>Press E or tap to talk</small>`:near.t==="obj"?`👆 ${near.name}<small>Press E or tap</small>`:near.t==="seat"?`🪑 اجلس على الكرسي<small>Press E to sit</small>`:near.t==="lift"?"":`🚪 اخرج إلى السيّارة<small>Press E to leave</small>`):"";
    if(prEl.innerHTML!==pr)prEl.innerHTML=pr;prEl.hidden=!pr;}
  function use(){if(mode==="sit"){standUp();return;}if(mode!=="walk")return;if(!near)return;if(near.t==="seat"){sitDown(near.seat);return;}if(near.t==="lift"){liftBar(false);openLift();return;}if(near.t==="npc")startTalk(near.id);else if(near.t==="obj")useObj(near.id);else askExit();}
  let sitFrom=null;const SIT_MSG=[["🪑 جلستَ على الكرسي. قُل: «أنا أنتظر دوري.»","You sat down. Say: I'm waiting for my turn."],["🪑 جلستَ. استرح قليلاً 😌","You sat down. Have a rest."]];
  function sitDown(st){sitFrom={x:P.x,z:P.z};mode="sit";keys={};P.x=st.x;P.z=st.z;P.yaw=st.yaw;tone(500,.06);const m=SIT_MSG[place==="doctor"?0:1];say(m[0],m[1]+" — press E or ⬆️ to stand up",4000);
    prEl.innerHTML=`🧍 قُم<small>Press E to stand up</small>`;prEl.hidden=false;}
  function standUp(){if(mode!=="sit")return;mode="walk";if(sitFrom){P.x=sitFrom.x;P.z=sitFrom.z;}sitFrom=null;tone(700,.05);}
  function clickAt(e){if(!R)return;const r=cv.getBoundingClientRect(),v=new T.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),ray=new T.Raycaster();ray.setFromCamera(v,R.cam);ray.far=6;
    const h=ray.intersectObjects(R.clicks,false)[0];if(!h)return;const u=h.object.userData;if(u.fl!=null){pressFl(u.fl,h.object);return;}if(u.bell){tone(880,.15);tone(880,.15,.25);say("🔔 جرس الطوارئ!","Alarm bell",1500);return;}if(u.npc)startTalk(u.npc);else if(u.obj)useObj(u.obj);else if(u.prod)buy(u.prod,h.object);}
  function buy(pr,s){const g=curGoal();const n=bag.reduce((a,x)=>a+x.q,0);if(n>=8){say("🧺 السلّة ممتلئة! اذهب إلى الكاشيرة 💳","Basket full — go to the cashier");return;}
    const x=bag.find(b=>b.ar===pr.ar);if(x)x.q++;else bag.push({e:pr.e,ar:pr.ar,p:pr.p,q:1});speakAr(pr.ar);tone(800,.06);say(`🧺 ${pr.e} ${pr.ar} — ${ARD(pr.p)} ريال`,"Added to your basket",1800);
    if(g&&g[0]==="buy"&&bag.reduce((a,y)=>a+y.q,0)>=g[1])goalDone("buy");drawHud();}
  function openCatalog(){mode="exit";
    ov.innerHTML=`<div class="p3box p3dest"><div class="p3t">📖 كتالوج القصّات — ${G("اقرأ واختر","اقرئي واختاري")} قصّة!<small>Read the names and choose a haircut</small></div>
      <div class="p3cuts">${CUTS.map((c,i)=>`<button data-cut="${i}"><div class="p3cimg">${hairSVG(c[5])}</div><b>${c[1]}</b><small>${c[2]} · ${c[3]}</small><i>${ARD(c[4])} ريالاً</i></button>`).join("")}</div></div>`;ov.hidden=false;
    ov.querySelectorAll("[data-cut]").forEach(b=>b.onclick=()=>{CUT=CUTS[+b.dataset.cut];speakAr(CUT[1]);TK=TALKS(G,ctx);ov.hidden=true;mode="walk";say(`✂️ ${G("اخترتَ","اخترتِ")}: ${CUT[1]} — الآن ${G("قُل","قولي")} للحلّاق!`,`You chose: ${CUT[3]} — now tell the barber!`,3500);goalDone("obj","catalog");});}
  function haircutDone(){mode="exit";say("✂️ قصّ… قصّ… قصّ…","Snip snip…",2200);tone(1400,.03);setTimeout(()=>tone(1500,.03),300);setTimeout(()=>tone(1300,.03),600);
    setTimeout(()=>{const c=CUT||CUTS[0];ov.innerHTML=`<div class="p3box"><div class="p3t">🪞 شكلك الجديد!</div><div class="p3mirror">${hairSVG(c[5])}</div><div class="p3t">${c[1]}<small>${c[2]} · ${c[3]}</small></div>
      <div class="p3btns"><button class="p3ok" id="cutOk">😃 ${G("أعجبتني!","أعجبتني!")}<small>I like it!</small></button></div></div>`;ov.hidden=false;speakAr("هذا شكلك الجديد!");
      ov.querySelector("#cutOk").onclick=()=>{ov.hidden=true;mode="walk";say(`💵 ${G("ادفع","ادفعي")} للحلّاق ${G("واشكره","واشكريه")}`,"Now pay the barber",3000);};},2400);}
  /* 🎫 ticket machine and 🚇 the ride: read the station names and get off at the right one */
  const STATIONS=[["العليا","al-ʿulaya"],["برج المملكة","burj al-mamlaka"],["الفيصليّة","al-faysaliyya"],["المتحف الوطني","al-mathaf al-watani"],["قصر الحكم","qasr al-hukm"],["مركز الملك عبدالله المالي","markaz al-malik ʿabdullah al-mali"],["جامعة الملك سعود","jamiʿat al-malik suʿud"],["مطار الملك خالد","matar al-malik khalid"]];
  function openTicket(){mode="exit";const T2=[["🎫 تذكرة ساعتين","tadhkirat saʿatayn","2-hour ticket",4],["🎟️ تذكرة يوم كامل","tadhkirat yawm kamil","1-day ticket",10],["💳 تذكرة أسبوع","tadhkirat usbuʿ","1-week ticket",40]];
    ov.innerHTML=`<div class="p3box"><div class="p3t">🎫 آلة التذاكر — ${G("اقرأ واختر","اقرئي واختاري")} تذكرة<small>Read and choose a ticket</small></div><div class="p3btns" style="flex-direction:column">${T2.map((t,i)=>`<button class="p3ok" data-tk="${i}">${t[0]} — ${ARD(t[3])} ريالات<small>${t[1]} · ${t[2]}</small></button>`).join("")}</div></div>`;ov.hidden=false;
    ov.querySelectorAll("[data-tk]").forEach(b=>b.onclick=()=>{const t=T2[+b.dataset.tk];tone(900,.06);speakAr(t[0].replace(/^\S+ /,""));ov.hidden=true;mode="walk";say(`✅ ${G("اشتريتَ","اشتريتِ")} ${t[0]}. الآن ${G("اركب","اركبي")} المصعد إلى الرصيف 🛗`,"Ticket bought — take the lift to the platform",3500);goalDone("obj","ticket");});}
  function metroRide(){mode="exit";let tm=null;const N2=STATIONS.length;let dir=1;
    const setWin=st=>{if(!R.mWinMats)return;const t=st?mWinTex(st):R.mwin;R.mWinMats.forEach(m=>{m.map=t;m.needsUpdate=true;});};
    const bar=(msg,canExit)=>{let b=el.querySelector("#mtBar");if(!b){b=document.createElement("div");b.id="mtBar";b.className="p3lbar p3fly";el.querySelector(".p3w").appendChild(b);}
      b.innerHTML=`<span>${msg}</span><button id="mtOut" ${canExit?"":"disabled style='opacity:.4'"}>🚪 انزل هنا</button>`;const o2=b.querySelector("#mtOut");if(o2&&canExit)o2.onclick=getOff;};
    const upd=()=>{drawMDisp();drawMMap();};
    const getOff=()=>{clearTimeout(tm);const at=MT.at;if(at===MT.want){stars+=2;spoken++;MT.moving=false;try{window.confetti&&confetti(60);}catch(e){}speakAr("أحسنت! وصلت إلى محطة "+STATIONS[at][0]);const b=el.querySelector("#mtBar");if(b)b.remove();
        ov.innerHTML=`<div class="p3box"><div class="p3t">🎉 أحسنت! ${G("نزلتَ","نزلتِ")} في المحطّة الصحيحة: ${STATIONS[at][0]}</div><div class="p3btns"><button class="p3ok" id="mtEnd">✅ إنهاء الرحلة<small>Finish</small></button></div></div>`;ov.hidden=false;ov.querySelector("#mtEnd").onclick=()=>finish();}
      else{speakAr("هذه ليست محطتك! محطتك "+STATIONS[MT.want][0]);bar(`❌ هذه «${STATIONS[at][0]}». ${G("محطّتك","محطّتك")} «${STATIONS[MT.want][0]}»!`,false);tm=setTimeout(step,2500);}};
    const step=()=>{if(done)return;let nx=MT.at+dir;if(nx>=N2||nx<0){dir=-dir;nx=MT.at+dir;}MT.moving=true;setWin(null);MT.next="المحطّة القادمة: "+STATIONS[nx][0];upd();
      bar(`🚇 المحطّة القادمة: <b>${STATIONS[nx][0]}</b><small>Next station: ${STATIONS[nx][1]} · ${G("محطّتك","محطّتك")}: ${STATIONS[MT.want][0]}</small>`,false);speakAr("المحطة القادمة: "+STATIONS[nx][0]);tone(500,.08);
      tm=setTimeout(()=>{MT.at=nx;MT.moving=false;setWin(STATIONS[nx][0]);MT.next="";upd();tone(800,.06);setTimeout(()=>tone(650,.08),150);
        bar(`🔔 وصلنا إلى محطّة <b>${STATIONS[MT.at][0]}</b><small>We've arrived at ${STATIONS[MT.at][1]}</small>`,true);speakAr("وصلنا إلى محطة "+STATIONS[MT.at][0]);
        tm=setTimeout(()=>{if(MT.at===MT.want){speakAr("فاتتك المحطة!");say("😮 فاتتك محطّتك! سيعود القطار…","You missed your stop! The train will come back…",3000);}step();},7000);},4500);};
    ov.innerHTML=`<div class="p3box p3dest"><div class="p3t">🚇 إلى أين ${G("تريد","تريدين")} أن ${G("تذهب","تذهبي")}؟ ${G("اقرأ","اقرئي")} أسماء المحطّات!<small>Where do you want to go? Read the station names</small></div>
      <div class="p3cuts">${STATIONS.slice(1).map((st,i)=>`<button data-st="${i+1}"><b>${st[0]}</b><small>${st[1]}</small></button>`).join("")}</div></div>`;ov.hidden=false;
    ov.querySelectorAll("[data-st]").forEach(bt=>bt.onclick=()=>{MT={dest:"",next:"",at:0,want:+bt.dataset.st,moving:false};MT.dest=STATIONS[MT.want][0];speakAr("إلى "+MT.dest);ov.hidden=true;
      buildFloor("train");P.x=0;P.z=1.2;P.yaw=0;mode="walk";drawHud();setWin(STATIONS[0][0]);upd();
      say(`🚇 ${G("أنتَ","أنتِ")} داخل القطار! ${G("اجلس","اجلسي")} إن ${G("شئتَ","شئتِ")} 🪑`,"You're on the train! Take a seat if you like",3500);
      bar("🚪 الأبواب تُغلق… انتبه!",false);speakAr("الأبواب تغلق");tm=setTimeout(step,2500);});}
  const CLOTHES=[["👕","قميص","qamis","shirt",0,60],["👖","بنطلون","bantalun","trousers",0,90],["🥋","ثوب","thawb","thobe",0,120],["🧥","جاكيت","jakit","jacket",0,150],["🧢","قبّعة","qubbaʿa","cap",1,40],["🕶️","نظّارة شمسيّة","nazzara shamsiyya","sunglasses",1,70],["👟","حذاء رياضي","hidha' riyadi","trainers",0,180]];
  const COLS=[["#e53935","أحمر","حمراء","ahmar","hamra'","red"],["#1e88e5","أزرق","زرقاء","azraq","zarqa'","blue"],["#43a047","أخضر","خضراء","akhdar","khadra'","green"],["#212121","أسود","سوداء","aswad","sawda'","black"],["#fafafa","أبيض","بيضاء","abyad","bayda'","white"],["#fdd835","أصفر","صفراء","asfar","safra'","yellow"]];
  const SIZES=[["صغير","saghir","small","S"],["وسط","wasat","medium","M"],["كبير","kabir","large","L"]];
  function openClothes(){mode="exit";let it=null,sz=null,cl=null;
    const draw=()=>{const ready=it&&sz&&cl;const fem=it&&it[4];
      ov.innerHTML=`<div class="p3box p3dest"><div class="p3t">👕 ${G("اختر","اختاري")}: النوع، ثمّ المقاس، ثمّ اللون<small>Choose the item, then the size, then the colour</small></div>
        <div class="p3cuts">${CLOTHES.map((c,i)=>`<button data-it="${i}" style="${it===c?"border-color:#ad1457;background:#fce4ec":""}"><span style="font-size:30px">${c[0]}</span><b>${c[1]}</b><small>${c[2]} · ${c[3]}</small><i>${ARD(c[5])} ريالاً</i></button>`).join("")}</div>
        <div class="p3dtabs"><b style="align-self:center">📏 المقاس:</b>${SIZES.map((z2,i)=>`<button data-sz="${i}" class="${sz===z2?"on":""}">${z2[0]} (${z2[3]})</button>`).join("")}</div>
        <div class="p3dtabs"><b style="align-self:center">🎨 اللون:</b>${COLS.map((c,i)=>`<button data-cl="${i}" class="${cl===c?"on":""}" style="border-color:${c[0]}"><span style="display:inline-block;width:14px;height:14px;border-radius:50%;background:${c[0]};border:1px solid #999;vertical-align:middle"></span> ${fem?c[2]:c[1]}</button>`).join("")}</div>
        ${ready?`<div class="p3t">✅ ${it[1]} ${fem?cl[2]:cl[1]} — مقاس ${sz[0]}<small>${it[2]} ${fem?cl[4]:cl[3]} — maqas ${sz[1]}</small></div><div class="p3btns"><button class="p3ok" id="cloOk">👍 هذا ما أريده!<small>That's the one!</small></button></div>`:""}</div>`;ov.hidden=false;
      ov.querySelectorAll("[data-it]").forEach(b=>b.onclick=()=>{it=CLOTHES[+b.dataset.it];speakAr(it[1]);draw();});
      ov.querySelectorAll("[data-sz]").forEach(b=>b.onclick=()=>{sz=SIZES[+b.dataset.sz];speakAr(sz[0]);draw();});
      ov.querySelectorAll("[data-cl]").forEach(b=>b.onclick=()=>{cl=COLS[+b.dataset.cl];speakAr(it&&it[4]?cl[2]:cl[1]);draw();});
      const ok=ov.querySelector("#cloOk");if(ok)ok.onclick=()=>{const fem2=it[4];CLO={e:it[0],ar:it[1],tr:it[2],en:it[3],p:it[5],col:fem2?cl[2]:cl[1],colTr:fem2?cl[4]:cl[3],colEn:cl[5],size:sz[0],sizeTr:sz[1],sizeEn:sz[2]};TK=TALKS(G,ctx);ov.hidden=true;mode="walk";
        say(`👕 ${CLO.ar} ${CLO.col} مقاس ${CLO.size}. الآن ${G("اسأل","اسألي")} البائع!`,"Now ask the seller!",3500);goalDone("obj","rack");};};draw();}
  const ADDR_EX=[{name:"جدّتي",city:"جدّة",cityTr:"jidda",cityEn:"Jeddah",hay:"حيّ الروضة",house:"١٢"},{name:"عمّي خالد",city:"الدمّام",cityTr:"al-dammam",cityEn:"Dammam",hay:"حيّ الشاطئ",house:"٧"},{name:"صديقي سعد",city:"مكّة",cityTr:"makka",cityEn:"Makkah",hay:"حيّ العزيزيّة",house:"٢٥"},{name:"خالتي نورة",city:"أبها",cityTr:"abha",cityEn:"Abha",hay:"حيّ المنهل",house:"٣"}];
  function openForm(){mode="exit";const ex=ADDR_EX[Math.floor(Math.random()*ADDR_EX.length)];const F2=[["name","👤 اسم المستلم","ism al-mustalim"],["city","🏙️ المدينة","al-madina"],["hay","🏘️ الحيّ","al-hayy"],["house","🏠 رقم المنزل","raqm al-manzil"]];
    ov.innerHTML=`<div class="p3box p3dest"><div class="p3t">✍️ استمارة الطرد — ${G("انسخ","انسخي")} العنوان بالعربيّة<small>Copy the address in Arabic</small></div>
      <div class="p3addr">📦 ${G("أرسل","أرسلي")} الطرد إلى: <b>${ex.name}</b> — <b>${ex.city}</b> — <b>${ex.hay}</b> — منزل رقم <b>${ex.house}</b></div>
      ${F2.map(f=>`<label class="p3fld">${f[1]}<small>${f[2]}</small><input data-f="${f[0]}" dir="rtl" autocomplete="off"></label>`).join("")}<div class="p3t" id="fmMsg"></div><div class="p3btns"><button class="p3ok" id="fmOk">📮 أرسل<small>Done</small></button></div></div>`;ov.hidden=false;
    ov.querySelectorAll("input").forEach(i=>i.onkeydown=e=>e.stopPropagation());ov.querySelector("input").focus();
    const nm=t=>normA(String(t).replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/^(ال)?حي\s*/,"")).replace(/\s+/g,"");
    ov.querySelector("#fmOk").onclick=()=>{const v={};ov.querySelectorAll("[data-f]").forEach(i=>v[i.dataset.f]=i.value.trim());let bad=[];
      if(nm(v.name)!==nm(ex.name))bad.push("الاسم");if(nm(v.city)!==nm(ex.city))bad.push("المدينة");if(nm(v.hay)!==nm(ex.hay))bad.push("الحيّ");if(nm(v.house)!==nm(ex.house))bad.push("الرقم");
      if(bad.length){ov.querySelector("#fmMsg").innerHTML=`✏️ ${G("راجع","راجعي")}: ${bad.join("، ")}<small>Check the spelling and try again</small>`;tone(200,.15);return;}
      ADDR=ex;stars+=2;TK=TALKS(G,ctx);ov.hidden=true;mode="walk";speakAr("ممتاز! كتبت العنوان");say("✅ كتابة ممتازة! الآن أعطِ الطرد للموظّف 📦","Great writing! Now give the parcel to the clerk",3500);goalDone("obj","form");};}
  const ZOO={zlion:["🦁","الأسد","al-asad",["الأسد ملك الغابة.","يعيش الأسد في أفريقيا.","يأكل الأسد اللحم، وينام كثيراً في النهار."],["ماذا يأكل الأسد؟",["اللحم","العشب","الموز"],0]],
    zele:["🐘","الفيل","al-fil",["الفيل أكبر حيوان على اليابسة.","للفيل خرطوم طويل وأذنان كبيرتان.","يشرب الفيل الماء بخرطومه."],["بماذا يشرب الفيل الماء؟",["بخرطومه","بيديه","بذيله"],0]],
    zgir:["🦒","الزرافة","al-zarafa",["الزرافة أطول حيوان في العالم.","للزرافة رقبة طويلة جداً.","تأكل الزرافة أوراق الأشجار العالية."],["ماذا تأكل الزرافة؟",["أوراق الأشجار","السمك","اللحم"],0]],
    zmon:["🐒","القرد","al-qird",["القرد حيوان ذكيّ ونشيط.","يتسلّق القرد الأشجار بسرعة.","يحبّ القرد أكل الموز."],["ماذا يحبّ القرد أن يأكل؟",["الموز","الجبن","الخبز"],0]],
    zcam:["🐪","الجمل","al-jamal",["الجمل سفينة الصحراء.","يستطيع الجمل أن يعيش أيّاماً بلا ماء.","للجمل سنام على ظهره."],["أين يعيش الجمل؟",["في الصحراء","في البحر","في الثلج"],0]]};
  function openZoo(id){mode="exit";const z2=ZOO[id];const q=z2[4],ord=shuffle(q[1].map((t,i)=>[t,i]));
    ov.innerHTML=`<div class="p3box p3dest"><div class="p3t"><span style="font-size:44px">${z2[0]}</span> ${z2[1]}<small>${z2[2]} — ${G("اقرأ","اقرئي")} اللوحة بصوت عالٍ</small></div>
      <div class="p3addr" style="text-align:right;line-height:1.9">${z2[3].map(t=>`<div>• ${t}</div>`).join("")}</div><button class="p3ok" id="zH" style="margin:4px auto;display:block">🔊 اسمع</button>
      <div class="p3t">❓ ${q[0]}</div><div class="p3btns">${ord.map(([t,i])=>`<button class="p3ok" data-za="${i}">${t}</button>`).join("")}</div></div>`;ov.hidden=false;
    ov.querySelector("#zH").onclick=()=>speakAr(z2[3].join(" "));
    ov.querySelectorAll("[data-za]").forEach(b=>b.onclick=()=>{if(+b.dataset.za===q[2]){tone(900,.08);ov.hidden=true;mode="walk";stars++;say(`✅ صحيح! ${G("تعلّمتَ","تعلّمتِ")} عن ${z2[1]} ${z2[0]}`,"Correct!",2500);const g=curGoal();if(g&&g[0]==="obj"&&g[1]===id)goalDone("obj",id);}
      else{tone(200,.15);b.style.opacity=.4;b.disabled=true;speakAr("حاول مرة أخرى");}});}
  const DWORDS=[["⭐","نجمة","najma","star"],["🌙","قمر","qamar","moon"],["🏜️","كثيب رملي","kathib ramli","sand dune"],["⛺","خيمة","khayma","tent"],["🔥","نار","nar","fire"],["🐪","جمل","jamal","camel"],["🌌","سماء","samaʾ","sky"],["🪵","حطب","hatab","firewood"]];
  function openDesertWords(){mode="exit";let qi=0;const qs=shuffle(DWORDS.slice()).slice(0,3);
    const learn=()=>{ov.innerHTML=`<div class="p3box p3dest"><div class="p3t">✨ كلمات البرّ — ${G("اضغط","اضغطي")} على كلّ صورة واسمع<small>Tap each picture and listen</small></div>
      <div class="p3cuts">${DWORDS.map((w,i)=>`<button data-dw="${i}"><span style="font-size:34px">${w[0]}</span><b>${w[1]}</b><small>${w[2]} · ${w[3]}</small></button>`).join("")}</div><div class="p3btns"><button class="p3ok" id="dwGo">🎯 اختبرني!<small>Quiz me</small></button></div></div>`;ov.hidden=false;
      ov.querySelectorAll("[data-dw]").forEach(b=>b.onclick=()=>speakAr(DWORDS[+b.dataset.dw][1]));ov.querySelector("#dwGo").onclick=quiz;};
    const quiz=()=>{const w=qs[qi],opts=shuffle([w].concat(shuffle(DWORDS.filter(x=>x!==w)).slice(0,2)));
      ov.innerHTML=`<div class="p3box"><div class="p3t">❓ ما اسم هذه الصورة؟ (${ARD(qi+1)}/٣)</div><div style="font-size:70px;text-align:center">${w[0]}</div><div class="p3btns">${opts.map(o=>`<button class="p3ok" data-dq="${DWORDS.indexOf(o)}">${o[1]}</button>`).join("")}</div></div>`;
      ov.querySelectorAll("[data-dq]").forEach(b=>b.onclick=()=>{if(DWORDS[+b.dataset.dq]===w){tone(900,.08);speakAr(w[1]);qi++;if(qi>=3){ov.hidden=true;mode="walk";stars+=2;say("🌟 ممتاز! تعلّمتَ كلمات البرّ","Great — you learnt the desert words!",3000);goalDone("obj","stars");}else setTimeout(quiz,500);}else{tone(200,.15);b.disabled=true;b.style.opacity=.4;}});};
    learn();}
  /* 🌳 fun park effects */
  let PFX=null;function parkFx(id){PFX={id,t0:performance.now()};tone(700,.08);tone(1000,.1,.1);if(id==="ball"){const ob=R.objs.find(x=>x.id==="ball");if(ob)PFX.ball=ob.s;}if(id==="slide"){PFX.x0=P.x;PFX.z0=P.z;}}
  function openBalloons(){const C3=[["أحمر","ahmar","#e53935"],["أزرق","azraq","#1e88e5"],["أخضر","akhdar","#43a047"],["أصفر","asfar","#fdd835"],["بنفسجي","banafsaji","#8e24aa"],["برتقالي","burtuqali","#fb8c00"]];
    const asks=shuffle(C3.slice()).slice(0,3);let r=0;mode="exit";ov.hidden=false;
    const draw=(m)=>{const a=asks[r],opts=shuffle([a,...shuffle(C3.filter(x=>x!==a)).slice(0,3)]);
      ov.innerHTML=`<div class="p3box"><div class="p3t">🎈 ${ARD(r+1)}/٣ — خذ البالون <b>${a[0]}</b><small>khudh al-balun al-${a[1]} · Take the ${a[1]} balloon</small></div>${m?`<div class="hint">${m}</div>`:""}
        <div style="display:flex;gap:14px;justify-content:center;flex-wrap:wrap;margin:12px 0">${opts.map((o,i)=>`<button data-bc="${i}" style="border:0;background:none;cursor:pointer;font-size:0"><svg width="64" height="96" viewBox="0 0 64 96"><ellipse cx="32" cy="34" rx="26" ry="32" fill="${o[2]}"/><ellipse cx="22" cy="22" rx="6" ry="9" fill="#fff" opacity=".45"/><path d="M32 66 L28 72 L36 72 Z" fill="${o[2]}"/><path d="M32 72 Q26 82 34 96" stroke="#555" fill="none" stroke-width="2"/></svg></button>`).join("")}</div>
        <div class="p3btns"><button data-bc="spk">🔊 اسمع</button></div></div>`;
      ov.querySelectorAll("[data-bc]").forEach(b=>b.onclick=()=>{if(b.dataset.bc==="spk"){speakAr("خذ البالون ال"+a[0]);return;}const o=opts[+b.dataset.bc];
        if(o===a){tone(900,.08);tone(1200,.1,.1);r++;if(r>=asks.length){ov.hidden=true;mode="walk";const g=curGoal();if(g&&g[1]==="balloons"){objDone.balloons=1;say(OBJ_TXT.balloons[0],OBJ_TXT.balloons[1],4000);goalDone("obj","balloons");}try{window.confetti&&confetti(40);}catch(e){}return;}draw("✅ صحيح! التالي…");speakAr("صحيح! خذ البالون ال"+asks[r][0]);}
        else{tone(250,.15);draw(`🤔 هذا ${o[0]}! نريد ${a[0]}`);}});};
    draw("");setTimeout(()=>speakAr("خذ البالون ال"+asks[0][0]),300);}
  function useObj(id){if(id==="balloons"&&place==="park"){const g=curGoal();if(g&&g[1]==="balloons"){openBalloons();return;}}
    if(id==="rack"&&place==="mall"){const g=curGoal();if(g&&g[1]==="rack"){openClothes();return;}}
    if(id==="form"&&place==="post"){const g=curGoal();if(g&&g[1]==="form"){openForm();return;}}
    if(ZOO[id]&&place==="zoo"){openZoo(id);return;}
    if(id==="stars"&&place==="desert"){const g=curGoal();if(g&&g[1]==="stars"){openDesertWords();return;}}
    if(id==="tent"&&place==="desert"){const g=curGoal();if(g&&g[1]==="tent"&&R.tentM){R.tentM.visible=true;if(R.tentPile)R.tentPile.visible=false;}}
    if(id==="fire"&&place==="desert"){const g=curGoal();if(g&&g[1]==="fire"&&R.fireM){R.fireM.forEach(m=>m.visible=true);}}
    if(id==="fitroom"&&place==="mall"){const g=curGoal();if(g&&g[1]==="fitroom"&&CLO)bag.push({e:CLO.e,ar:CLO.ar+" "+CLO.col,q:1});}if(id==="ticket"&&place==="metro"){const g=curGoal();if(g&&g[1]==="ticket"){openTicket();return;}}if(id==="catalog"&&place==="barber"){const g=curGoal();if(g&&g[1]==="catalog"){openCatalog();return;}}const g=curGoal();if(g&&g[0]==="obj"&&g[1]===id){objDone[id]=1;const t=OBJ_TXT[id]||["✅",""];
      if(id==="table"&&order.dish){const ob=R.objs.find(x=>x.id==="table");if(ob){const f=sprite(emoTex(order.dish[0]),.6,.6);f.position.set(ob.x+.2,.95,ob.z-.6);R.grp.add(f);const dk=sprite(emoTex((order.drink||DRINKS[0])[0]),.4,.4);dk.position.set(ob.x-.4,.95,ob.z-.6);R.grp.add(dk);}}
      if(place==="park")parkFx(id);
      say(t[0],t[1],4200);goalDone("obj",id);if(id==="pilot")setTimeout(startFlight,900);if(id==="chair"&&place==="barber")setTimeout(haircutDone,1200);return;}
    if(objDone[id]){say("✓ "+(OBJ_TXT[id]||[""])[0],"",2500);return;}const need=g?g[2]:"";say(`أوّلاً: ${need}`,"Do the current task first",3000);}
  function askExit(){if(mode!=="walk")return;mode="exit";const left=goals.length-goalI;
    ov.innerHTML=`<div class="p3box"><div class="p3t">🚪 ${left?`بقيت ${ARD(left)} مهامّ هنا. هل ${G("تريد","تريدين")} الخروج؟`:`أحسنت! أنهيتَ كلّ شيء في ${P0.name}.`}</div>
      <div class="p3btns"><button class="p3ok" id="exYes">🚗 ${G("اخرج","اخرجي")} إلى السيّارة<small>Go back to the car</small></button>${left?`<button class="p3hear" id="exNo">↩️ ابقَ هنا<small>Stay</small></button>`:""}</div></div>`;ov.hidden=false;
    ov.querySelector("#exYes").onclick=finish;const no=ov.querySelector("#exNo");if(no)no.onclick=()=>{ov.hidden=true;mode="walk";};}
  /* ---------- ✈️ flying the plane ---------- */
  let FL=null,WS=null;
  const nightR=()=>{const h=new Date(Date.now()+3*3600e3).getUTCHours();return h<6||h>=18;};
  function winTex(){const n=nightR(),k="W"+n;return R.TX[k]||(R.TX[k]=ctex(64,96,(x,w,h)=>{x.fillStyle="#cfd8dc";x.fillRect(0,0,w,h);x.beginPath();x.roundRect?x.roundRect(8,8,w-16,h-16,22):x.rect(8,8,w-16,h-16);x.clip();
    if(n){x.fillStyle="#000";x.fillRect(0,0,w,h);x.fillStyle="#fff";[[20,30],[40,50],[30,70],[46,22]].forEach(([a,b])=>x.fillRect(a,b,2,2));}else{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,"#42a5f5");g.addColorStop(1,"#e3f2fd");x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle="#fff";x.beginPath();x.ellipse(32,60,18,8,0,0,7);x.fill();}}));}
  function planeExtras(F){const D=F.d;
    const PAX=["👴","🧕","👩‍💼","👨‍💼","👦","👧","🧔","👳","🧑‍💼","👨‍💻","👩‍💻","🤵"];let si=0;
    R.seats.slice().forEach(st=>{if(st.z>-8&&st.z<9.5&&((si++*7)%10)<5){const e=PAX[(si*5)%PAX.length],h=human(e);h.position.set(st.x,-.42,st.z-.05);h.rotation.y=0;if(LOOK[e]&&LOOK[e].kid)h.position.y=-.25;R.grp.add(h);R.seats.splice(R.seats.indexOf(st),1);}});
    for(let z=-7.4;z<=9.6;z+=.8)[-1,1].forEach(sd=>{const m=new T.Mesh(new T.PlaneGeometry(.42,.6),new T.MeshBasicMaterial({map:winTex()}));m.position.set(sd*2.89,1.45,z+.55);m.rotation.y=sd>0?-Math.PI/2:Math.PI/2;R.grp.add(m);});
    const c=document.createElement("canvas");c.width=512;c.height=200;const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;const ws=new T.Mesh(new T.PlaneGeometry(5.8,2.1),new T.MeshBasicMaterial({map:tx}));ws.position.set(0,1.4,-D/2+.1);R.grp.add(ws);WS={c,g:c.getContext("2d"),tx};drawWS(0);}
  function drawWS(now){if(!WS)return;const g=WS.g,w=512,h=200,f=FL||{alt:0,spd:0,bank:0,pitch:0,dist:0},night=nightR();
    g.save();g.fillStyle="#000";g.fillRect(0,0,w,h);const hy=h*.5+f.alt*h*.42-f.pitch*h*.5;g.translate(w/2,hy);g.rotate(-f.bank*.45);
    const gr=g.createLinearGradient(0,-h*1.4,0,0);if(night){gr.addColorStop(0,"#000");gr.addColorStop(1,"#0d1b33");}else{gr.addColorStop(0,"#1565c0");gr.addColorStop(1,"#bbdefb");}g.fillStyle=gr;g.fillRect(-w*1.5,-h*2.5,w*3,h*2.5);
    if(night){g.fillStyle="#fff";for(let i=0;i<70;i++){const x=((i*97)%640)-320,y=-((i*53)%200)-6,sz=i%7?1.5:2.6;g.fillRect(x,y,sz,sz);}g.fillStyle="#fffde7";g.beginPath();g.arc(160,-110,13,0,7);g.fill();}
    g.fillStyle=night?"#060606":"#d7b98a";g.fillRect(-w*1.5,0,w*3,h*2.5);
    if(night){g.fillStyle="#ffca28";for(let i=0;i<120;i++){const p=((i*0.137+f.dist*.15)%1),y=2+p*p*h*1.2,x=(((i*131)%900)-450)*(.3+p);g.fillRect(x,y,1.5+p*2,1.5+p*2);}}
    else{g.fillStyle="#c9a571";for(let i=0;i<9;i++){const p=((i/9+f.dist*.12)%1);g.fillRect(-w*1.5,p*p*h*1.2,w*3,1+p*4);}}
    if(f.alt<.4){const k=1-f.alt*2.5;g.save();g.scale(k,k);g.fillStyle=night?"#1c1c1c":"#555";g.beginPath();g.moveTo(-5,0);g.lineTo(5,0);g.lineTo(230,h*1.25);g.lineTo(-230,h*1.25);g.closePath();g.fill();
      for(let i=0;i<14;i++){const p=((i+(f.dist*3)%1)/14),y=p*p*h*1.25;g.fillStyle=night?"#fff59d":"#fff";const dw=1+p*9,dh=1+p*12;g.fillRect(-dw/2,y,dw,dh);if(night){g.fillStyle="#ffeb3b";g.fillRect(-5-p*225-2,y,3+p*3,3+p*3);g.fillRect(5+p*225-1,y,3+p*3,3+p*3);}}g.restore();}
    if(f.alt>.2){for(let i=0;i<7;i++){const x=((((i*173)-f.dist*90*(1+i%3))%760)+760)%760-380,y=-24-((i*37)%90)+f.alt*30;g.fillStyle=night?"rgba(60,60,80,.35)":"rgba(255,255,255,.9)";g.beginPath();g.ellipse(x,y,46+(i%3)*22,13+(i%2)*6,0,0,7);g.fill();}}
    g.restore();g.fillStyle="#263238";g.fillRect(w/2-5,0,10,h);WS.tx.needsUpdate=true;}
  function flyBar(html){let b=el.querySelector("#flyBar");if(!html){if(b)b.remove();return;}if(!b){b=document.createElement("div");b.id="flyBar";b.className="p3lbar p3fly";el.querySelector(".p3w").appendChild(b);}b.innerHTML=html;
    const m=b.querySelector("#flMic");if(m)m.onclick=()=>{m.textContent="👂 أسمعك…";A().listenAr((alts)=>{if(!FL||FL.ph!=="ready")return;const h=(alts||[]).join(" ");let best=0;(alts||[]).forEach(x=>{const r=A().scoreSay(x,"برج المراقبة نحن جاهزون للإقلاع");if(r.sc>best)best=r.sc;});
      if(best>=.45||/جاهز/.test(normA(h))){spoken++;stars++;try{window.onArSpoke&&onArSpoke();}catch(e){}FL.auto=1;say("🗼 «مسموح لكم بالإقلاع!» "+PRAISE[spoken%PRAISE.length],"Tower: cleared for take-off!",3000);speakAr("مسموح لكم بالإقلاع");}else m.textContent=h?`👂 «${h}» — مرّة أخرى`:"🎤 حاول مرّة أخرى";});};}
  function startFlight(){mode="fly";keys={};P.x=-.45;P.z=-11.5;P.yaw=0;prEl.hidden=true;R.grp.traverse(m=>{if(m.isSprite&&m.position.z<-9.4)m.visible=false;});FL={ph:"ready",spd:0,alt:0,bank:0,pitch:0,dist:0,t0:0,ann:0,hudT:0};
    say("🧑‍✈️ «أنت الطيّار! زِد السرعة لتُقلع.»","Hold ⬆️ / W to speed up and take off!",5000);speakAr("أنت الطيّار! زد السرعة لتقلع");
    flyBar(`<span>✈️ ${nightR()?"رحلة ليليّة 🌙":"رحلة نهاريّة ☀️"} — اضغط ⬆️ W باستمرار لتزيد السرعة<small>Hold ⬆️ / W to take off · ⬅️➡️ to turn</small></span>${SR()?`<button id="flMic">🎤 قُل: «برج المراقبة، نحن جاهزون للإقلاع»</button>`:""}`);}
  function flyUpdate(dt,now){const f=FL;if(!f)return;f.dist+=f.spd*dt*(1+f.alt);const tb=((keys.l?1:0)-(keys.r?1:0))*.8;f.bank+=(tb-f.bank)*Math.min(1,dt*2.5);
    if(f.ph==="ready"){if(keys.f||f.auto)f.spd=Math.min(1,f.spd+dt*.28);if(f.spd>=1){f.ph="climb";f.t0=now;tone(500,.3);say("🛫 أقلعنا! بسم الله","We're airborne!",3000);speakAr("أقلعنا! بسم الله");flyBar(`<span>🛫 نصعد فوق الغيوم!<small>⬅️➡️ لِفّ · ⬆️⬇️ ارفع وأنزل المقدّمة</small></span>`);}}
    else if(f.ph==="climb"){f.alt=Math.min(1,f.alt+dt*.26);f.pitch+=(.25-f.pitch)*Math.min(1,dt*2);if(f.alt>=1)f.ph="cruise";}
    else if(f.ph==="cruise"){const tp=(keys.f?.18:0)-(keys.b?.18:0);f.pitch+=(tp-f.pitch)*Math.min(1,dt*2);const el2=(now-f.t0)/1000;
      if(!f.ann&&el2>6){f.ann=1;say(nightR()?"🌙 الكابتن: «انظر إلى النجوم! نحن نطير في الليل.»":"☁️ الكابتن: «نحن الآن فوق الغيوم!»",nightR()?"Look at the stars!":"We're above the clouds!",4000);speakAr(nightR()?"انظر إلى النجوم! نحن نطير في الليل":"نحن الآن فوق الغيوم");}
      if(el2>15){f.ph="descend";say(`🛬 «سيّداتي وسادتي، نستعدّ للهبوط في ${DST().ar}.»`,`Preparing to land in ${DST().en}`,4000);speakAr("سيداتي وسادتي، نستعد للهبوط في "+DST().ar);flyBar(`<span>🛬 نهبط الآن… انظر إلى المدرج!<small>Landing…</small></span>`);}}
    else if(f.ph==="descend"){f.alt=Math.max(0,f.alt-dt*.26);f.pitch+=(-.12-f.pitch)*Math.min(1,dt*2);if(f.alt<=0){f.ph="roll";f.pitch=0;tone(180,.25);}}
    else if(f.ph==="roll"){f.spd=Math.max(0,f.spd-dt*.4);f.pitch*=.9;if(f.spd<=0){f.ph="landed";stars+=2;flyBar(null);try{window.confetti&&confetti(70);}catch(e){}
      say(`🎉 هبطنا بسلام في ${DST().ar}! الحمد لله على السلامة`,`We landed safely in ${DST().en}!`,4000);speakAr("هبطنا بسلام في "+DST().ar+"! الحمد لله على السلامة");try{window.__gameEv&&window.__gameEv("flight",{to:DST().ar});}catch(_){}setTimeout(()=>finish("arrivals"),3800);}}
    if(now>f.hudT){f.hudT=now+250;hud.innerHTML=`✈️ السرعة ${ARD(Math.round(f.spd*280))} كم/س · الارتفاع ${ARD(Math.round(f.alt*10000))} م<small>الرياض ← ${DST().ar} ${nightR()?"🌙":"☀️"}</small>`;}}
  /* ---------- 🏨 hotel → book a flat → get your car ---------- */
  function bookApt(){if(done)return;mode="exit";
    ov.innerHTML=`<div class="p3box"><div class="p3t">🛏️ ${G("أنتَ","أنتِ")} في غرفتك في الفندق. الآن ${G("ابحث","ابحثي")} عن شقّة تسكن فيها!</div><div class="p3btns"><button class="p3ok" id="bkA">🏠 احجز شقّة<small>Book a flat</small></button></div></div>`;ov.hidden=false;
    ov.querySelector("#bkA").onclick=()=>{stars++;finish("bookflat");};
    if(0)ov.querySelector("#bkA").onclick=()=>{tone(900,.08);tone(1200,.1,.1);speakAr("تم حجز شقتك! مبروك");
      ov.innerHTML=`<div class="p3box"><div class="p3t">✅ تمّ حجز شقّتك! 🎉</div><div class="p3npc"><span class="e">🏢</span><div style="flex:1"><div class="a">عمارة اللؤلؤة — الطابق الثاني، شقّة ٢٠١</div><small>Your flat: Al-Lu'lu'a building, 2nd floor, flat 201</small></div></div>
        <div class="p3btns"><button class="p3ok" id="bkC">🚗 استلم سيّارتك وقُد إلى شقّتك<small>Get your car and drive to your flat</small></button></div></div>`;
      ov.querySelector("#bkC").onclick=()=>{stars++;finish("drivehome");};};}
  /* ---------- lift ---------- */
  function pressFl(f,obj){if(mode!=="walk"&&mode!=="lift")return;const L2=R.lift;if(!(L2&&P.x>L2.x1-.3&&P.x<L2.x2+.3&&P.z>L2.z1-.3&&P.z<L2.z2+.3)){say("🛗 ادخل المصعد أوّلاً","Get in the lift first",1500);return;}
    if(obj&&obj.material){obj.material.map=btnTex(f,true);obj.material.needsUpdate=true;}tone(700,.05);liftBar(false);setTimeout(()=>ride(f),350);}
  function liftBar(on){let b=el.querySelector(".p3lbar");if(!on){if(b)b.remove();return;}if(b)return;b=document.createElement("div");b.className="p3lbar";
    b.innerHTML=`<span>🛗 ${"اضغط زرّ الطابق في اللوحة 👉"}<small>Tap a floor button on the panel · or press a number key</small></span>${SR()?`<button id="lbMic">🎤 قُل: «الطابق الأوّل من فضلك»</button>`:""}`;el.querySelector(".p3w").appendChild(b);
    const m=b.querySelector("#lbMic");if(m)m.onclick=()=>{m.textContent="👂 أسمعك…";A().listenAr((alts,err)=>{const h=(alts||[]).join(" ");let f=null;const nh=normA(h);
      P0.floors.forEach((F,i)=>{if(f!=null)return;const w=normA(FLN[i]).replace(/^ال/,"");if(nh.includes(w)||nh.includes(String(i)))f=i;});if(/ارض/.test(nh))f=0;
      if(f!=null&&f<P0.floors.length){spoken++;stars++;try{window.onArSpoke&&onArSpoke();}catch(e){}liftBar(false);ride(f);}else{m.textContent=h?`👂 «${h}» — مرّة أخرى`:"🎤 حاول مرّة أخرى";}});};}
  function openLift(){if(P0.floors.length<2)return;mode="lift";keys={};
    ov.innerHTML=`<div class="p3lift"><div class="p3disp">${fi?fi:"G"}</div><div style="font-weight:900;margin-bottom:6px">🛗 إلى أيّ طابق ${G("تريد","تريدين")} أن ${G("تذهب","تذهبي")}؟<small>Which floor?</small></div>
      <div class="p3keys">${P0.bsmt?`<button data-fl="-1">B — القبو<small>🚗 موقف السيّارات · Car park</small></button>`:""}${P0.floors.map((F,i)=>`<button data-fl="${i}" class="${i===fi?"cur":""}">${i?ARD(i):"G"} — الطابق ${FLN[i]}<small>${F.name}</small></button>`).join("")}</div>
      ${SR()?`<div class="p3btns"><button class="p3mic" id="lfMic">🎤 قُل: «الطابق الثاني من فضلك»</button></div>`:""}<div class="p3heard" id="lfH"></div>
      <div class="p3btns"><button class="p3hear" id="lfOut">🚶 اخرج من المصعد</button></div></div>`;ov.hidden=false;
    ov.querySelectorAll("[data-fl]").forEach(b=>b.onclick=()=>ride(+b.dataset.fl));ov.querySelector("#lfOut").onclick=()=>{ov.hidden=true;mode="walk";stepOut();};
    const m=ov.querySelector("#lfMic");if(m)m.onclick=()=>{m.classList.add("on");m.textContent="👂 أسمعك…";A().listenAr((alts,err)=>{if(mode!=="lift")return;const h=(alts||[]).join(" ");let f=null;
      const nh=normA(h);P0.floors.forEach((F,i)=>{if(f!=null)return;const w=normA(FLN[i]).replace(/^ال/,"");if(nh.includes(w)||nh.includes(String(i)))f=i;});if(/ارض/.test(nh))f=0;
      if(f!=null&&f<P0.floors.length){spoken++;stars++;try{window.onArSpoke&&onArSpoke();}catch(e){}ride(f);}else{const hh=ov.querySelector("#lfH");m.classList.remove("on");m.textContent="🎤 حاول مرّة أخرى";if(hh){hh.className="p3heard bad";hh.textContent=h?`👂 «${h}» — قُل مثلاً «الطابق الأوّل»`:"👂 لم أسمعك";}}});};}
  function stepOut(){const L2=R.lift;if(!L2)return;/* move one step out of the doors */const r=(P0.floors[fi].rooms||[]).find(x=>x.lift);if(!r)return;const dx=r.door==="e"?1.8:r.door==="w"?-1.8:0,dz=r.door==="s"?1.8:r.door==="n"?-1.8:0;P.x=r.x+dx;P.z=r.z+dz;P.yaw=r.door==="e"?-Math.PI/2:r.door==="w"?Math.PI/2:r.door==="s"?Math.PI:0;inLiftShown=false;}
  function ride(to){if(to===-1&&atB){say("🛗 أنت في القبو الآن (B). اضغط G لتصعد","You're already at B — press G",2500);mode="walk";ov.hidden=true;return;}
    if(atB&&to>=0){atB=false;mode="ride";ov.hidden=true;const rd=document.createElement("div");rd.className="p3ride";el.querySelector(".p3w").appendChild(rd);let f=-1;tone(600,.08);
      const tk=()=>{rd.innerHTML=`<div class="p3disp" style="font-size:44px">${f<0?"B":f?f:"G"} ⬆</div><div>🛗 ${f<0?"القبو — موقف السيّارات":"الطابق "+FLN[f]}</div>`;if(f===to){tone(1200,.1);tone(1500,.12,.12);buildFloor(to);setTimeout(()=>{rd.remove();mode="walk";stepOut();say(`🛗 الطابق ${FLN[to]} — ${P0.floors[to].name}`,`Floor ${to}`,3000);},700);return;}f++;setTimeout(tk,800);};tk();return;}
    if(to===-1){mode="ride";ov.hidden=true;const rd=document.createElement("div");rd.className="p3ride";el.querySelector(".p3w").appendChild(rd);let f=fi;tone(600,.08);
      const tk=()=>{rd.innerHTML=`<div class="p3disp" style="font-size:44px">${f<0?"B":f?f:"G"} ⬇</div><div>🛗 ${f<0?"القبو — موقف السيّارات":"الطابق "+FLN[f]}</div>`;if(f<0){tone(1200,.1);tone(1500,.12,.12);setTimeout(()=>{rd.remove();mode="walk";askExit();},800);return;}f--;setTimeout(tk,800);};tk();return;}
    if(to===fi){ov.hidden=true;mode="walk";stepOut();return;}mode="ride";ov.hidden=true;const rd=document.createElement("div");rd.className="p3ride";el.querySelector(".p3w").appendChild(rd);
    let f=fi;const dir=to>fi?1:-1;tone(600,.08);const tick=()=>{rd.innerHTML=`<div class="p3disp" style="font-size:44px">${f?f:"G"} ${dir>0?"⬆":"⬇"}</div><div>🛗 الطابق ${FLN[f]}</div>`;if(f===to){tone(1200,.1);tone(1500,.12,.12);buildFloor(to);setTimeout(()=>{rd.remove();mode="walk";stepOut();say(`🛗 الطابق ${FLN[to]} — ${P0.floors[to].name}`,`Floor ${to}`,3000);},700);return;}f+=dir;setTimeout(tick,800);};tick();}
  /* ---------- talking ---------- */
  const A=()=>window.ARSPEAK||{supported:false,listenAr:cb=>cb(null,"nosr"),scoreSay:()=>({sc:0,hit:[]}),speakAr:()=>{}};const SR=()=>A().supported;
  const speakAr=t=>{try{A().speakAr(t);}catch(e){}};
  const normA=t=>String(t||"").replace(/[ً-ْٰـ]/g,"").replace(/[أإآٱ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي");
  const PRAISE=["ممتاز! 🎉","صوتك رائع! 💪","أحسنت! ⭐","واضح جداً! 👏","يا بطل! 🦸"];
  let destPicked=false;
  function showDestPicker(then){mode="talk";keys={};prEl.hidden=true;let reg="A",q="";
    const draw=(keepFocus)=>{const qq=normA(q.trim()),ql=q.trim().toLowerCase();
      const L2=Object.entries(DESTS).filter(([k,d])=>qq||ql?(normA(d.cty).includes(qq)&&qq)||(normA(d.ar).includes(qq)&&qq)||(ql&&(d.ctyEn.toLowerCase().includes(ql)||d.en.toLowerCase().includes(ql))):d.reg===reg).sort((x,y)=>x[1].cty.localeCompare(y[1].cty,"ar"));
      ov.innerHTML=`<div class="p3box p3dest"><div class="p3t">🌍 ${G("اختر","اختاري")} الدولة التي ${G("تريد","تريدين")} أن ${G("تسافر","تسافري")} إليها! (${ARD(Object.keys(DESTS).length)} دولة)<small>Choose the country you want to fly to</small></div>
        <input class="p3dq" id="p3dq" placeholder="🔎 ابحث عن دولة… / search" value="${q.replace(/"/g,"")}">
        <div class="p3dtabs">${Object.entries(REG).map(([r,v])=>`<button data-rg="${r}" class="${r===reg&&!q?"on":""}">${v[0]} ${v[1]}</button>`).join("")}</div>
        <div class="p3dgrid">${L2.map(([k,d])=>`<button data-dk="${k}"><span>${d.e}</span><b>${d.cty}</b><small>${d.ar} · ${d.ctyEn}</small></button>`).join("")||`<div class="p3dnone">لا توجد دولة بهذا الاسم 🤔</div>`}</div></div>`;ov.hidden=false;
      try{window.twemoji&&twemoji.parse(ov,{base:"https://cdn.jsdelivr.net/gh/jdecked/twemoji@15.1.0/assets/",folder:"svg",ext:".svg"});}catch(e){}
      const inp=ov.querySelector("#p3dq");inp.oninput=()=>{q=inp.value;draw(true);};inp.onkeydown=e=>e.stopPropagation();if(keepFocus){inp.focus();inp.setSelectionRange(q.length,q.length);}
      ov.querySelectorAll("[data-rg]").forEach(b=>b.onclick=()=>{reg=b.dataset.rg;q="";tone(700,.04);draw();});
      ov.querySelectorAll("[data-dk]").forEach(b=>b.onclick=()=>{TRIP_DEST=b.dataset.dk;destPicked=true;const d=DST();tone(900,.08);tone(1200,.1,.1);speakAr(d.cty);
        TK=TALKS(G,ctx);say(`✈️ ${G("اخترتَ","اخترتِ")} ${d.cty} ${d.e} — الرحلة إلى ${d.ar}`,`You chose ${d.ctyEn} — flight to ${d.en}`,3500);setTimeout(then,500);});};draw();}
  function startTalk(id){if(id==="agent"&&place==="airport"&&!destPicked){showDestPicker(()=>startTalk(id));return;}let steps=TK[id];if(typeof steps==="function")steps=steps();if(!steps)return;const nn=R.npcs.find(x=>x.id===id)||{e:"🙂",name:""};const g=curGoal(),isGoal=g&&g[0]==="npc"&&g[1]===id;
    if(!isGoal&&g&&g[0]==="npc"&&talked[id]){steps=[{npc:L(`${G("اذهب","اذهبي")} الآن: ${g[2]}`,"","Go and do the current task"),opts:[L("حسناً، شكراً.","hasanan, shukran.","OK, thanks.")]}];}
    talk={id,e:nn.e,who:nn.name,steps,i:0,ch:0,tries:0,state:"idle",msg:"",isGoal};mode="talk";keys={};prEl.hidden=true;stepEnter();}
  function stepEnter(){const t=talk;t.ch=0;t.tries=0;t.state="idle";t.msg="";t.hit=null;drawTalk();setTimeout(()=>speakAr(t.steps[t.i].npc.ar),200);}
  function drawTalk(){const t=talk,st=t.steps[t.i],op=st.opts[t.ch];const words=op.ar.split(" ");const line=t.hit?words.map((w,i)=>t.hit[i]?`<span class="ok">${w}</span>`:w).join(" "):op.ar;const showOk=t.state!=="good"&&(!SR()||t.tries>=2||t.micOff);
    ov.innerHTML=`<div class="p3box"><div class="p3t">${t.e} ${t.who} · ${ARD(t.i+1)}/${ARD(t.steps.length)}</div>
      <div class="p3npc"><span class="e">${t.e}</span><div style="flex:1"><div class="a">${st.npc.ar}</div><small>${st.npc.tr}${st.npc.tr?" · ":""}${st.npc.en}</small></div><button class="p3spk" id="tkN">🔊</button></div>
      <div class="p3you"><b>🎤 دورك! قُل بصوتك:</b>${st.opts.length>1?`<div class="p3opts">${st.opts.map((x,i)=>`<button data-o="${i}" class="${i===t.ch?"on":""}">${x.ar}</button>`).join("")}</div>`:""}
        <div class="p3line">${line}</div>
        <div class="p3btns">${t.state==="good"?`<button class="p3ok" disabled>✅ ${PRAISE[(t.i+spoken)%PRAISE.length]}</button>`:`<button class="p3mic ${t.state==="listen"?"on":""}" id="tkM">${t.state==="listen"?"👂 أسمعك… تكلّم الآن":"🎤 اضغط وتكلّم"}</button><button class="p3hear" id="tkH">🔊 اسمع الجملة</button>${showOk?`<button class="p3ok" id="tkO">✓ قلتُها</button>`:""}`}</div>
        <div class="p3heard ${t.state==="good"?"good":t.msg?"bad":""}">${t.msg||""}</div><small>${op.tr} · ${op.en}</small></div></div>`;ov.hidden=false;
    ov.querySelectorAll("[data-o]").forEach(b=>b.onclick=()=>{if(t.state==="listen")return;t.ch=+b.dataset.o;t.hit=null;t.msg="";drawTalk();});
    const q=s=>ov.querySelector(s);if(q("#tkN"))q("#tkN").onclick=()=>speakAr(st.npc.ar);if(q("#tkH"))q("#tkH").onclick=()=>speakAr(op.ar);if(q("#tkM"))q("#tkM").onclick=micPress;if(q("#tkO"))q("#tkO").onclick=()=>pass(false);}
  function micPress(){const t=talk;if(!t||t.state==="listen"||t.state==="good")return;if(!SR()){t.msg="🎤 الميكروفون لا يعمل هنا — قُلها بصوت عالٍ ثمّ ✓";t.micOff=true;drawTalk();return;}
    try{speechSynthesis.cancel();}catch(e){}t.state="listen";t.msg="";drawTalk();
    A().listenAr((alts,err)=>{if(talk!==t)return;t.state="idle";if(err==="not-allowed"||err==="service-not-allowed"||err==="nosr"||err==="start"){t.micOff=true;t.msg="🎤 اسمح للمتصفّح باستخدام الميكروفون — أو قُلها واضغط ✓";drawTalk();return;}
      const op=t.steps[t.i].opts[t.ch],tg=[op.ar].concat(op.alt||[]);let best=0,hit=null,bh="";(alts||[]).forEach(h=>tg.forEach((x,xi)=>{const r=A().scoreSay(h,x);if(r.sc>best){best=r.sc;hit=xi===0?r.hit:null;bh=h;}}));
      t.tries++;if(best>=.5){t.hit=hit||op.ar.split(" ").map(()=>true);t.heard=bh;pass(true);return;}t.hit=hit;t.msg=bh?`👂 سمعتُ: «${bh}» — قريب! جرّب مرّة أخرى 💪`:"👂 لم أسمعك — تكلّم بصوت أعلى 🙂";tone(300,.1);drawTalk();});}
  function pass(v){const t=talk,st=t.steps[t.i];if(st.pick&&st.pick[t.ch]){const [k,val]=st.pick[t.ch];order[k]=val;if(k==="dest"){TRIP_DEST=val;say(`✈️ رحلتك إلى ${DST().ar} ${DST().e}`,`Your flight to ${DST().en}`,3000);}}
    if(v){spoken++;try{window.onArSpoke&&onArSpoke();}catch(e){}tone(900,.08);tone(1200,.1,.1);t.msg=`${PRAISE[(t.i+spoken)%PRAISE.length]} ${t.heard?"«"+t.heard+"»":""}`;}else t.msg="👍";t.state="good";drawTalk();
    setTimeout(()=>{if(talk!==t)return;t.i++;if(t.i<t.steps.length){stepEnter();return;}ov.hidden=true;mode="walk";const first=!talked[t.id];talked[t.id]=1;const id=t.id;talk=null;if(t.isGoal)goalDone("npc",id);else if(first&&/^w\d/.test(id)){stars++;say("👏 تكلّمتَ مع شخص جديد! +١ ⭐","You chatted with someone new!",2500);}},v?1200:500);}
  /* ---------- loop ---------- */
  let last=performance.now(),bob=0;
  function loop(now){if(done)return;if(!el.isConnected){cleanup();return;}const dt=Math.min(.05,(now-last)/1000);last=now;update(dt);
    const cw=cv.clientWidth|0,ch=cv.clientHeight|0,pr=R.ren.getPixelRatio();if(cw&&ch&&(cv.width!==Math.round(cw*pr)||cv.height!==Math.round(ch*pr))){R.ren.setSize(cw,ch,false);R.cam.aspect=cw/ch;R.cam.updateProjectionMatrix();}
    if(mode==="walk"&&(keys.f||keys.b))bob+=dt*9;if(mode==="fly")flyUpdate(dt,now);if(R.wheelM)R.wheelM.rotation.z+=dt*.15;if(R.fireM&&R.fireM[0].visible){const k2=1+Math.sin(now/90)*.15;R.fireM[0].scale.set(k2,1+Math.sin(now/70)*.2,k2);if(R.fireL)R.fireL.intensity=2.5+Math.sin(now/60)*.6;}if(R.mwin&&MT.moving){R.mwin.offset.x+=dt*.35;}if(R.curF&&R.curF.train&&MT.moving){R.cam.position.x+=Math.sin(now/90)*.002;}if(WS&&(mode==="fly"||!(Math.floor(now/250)%4)))drawWS(now);
    const shk=mode==="fly"&&FL?Math.sin(now/28)*.006*(FL.alt<.05?FL.spd:.3):0;
    let fxY=0,fxZ=0;if(PFX){const e=(now-PFX.t0)/1000;
      if(PFX.id==="swing"&&e<4){fxY=Math.sin(e*3.2)*.45-.3;fxZ=Math.cos(e*3.2)*.6;if(R.swings)R.swings.forEach((sw,k)=>sw.rotation.x=Math.sin(e*3.2+k)*.5);}
      else if(PFX.id==="slide"&&e<1.6){fxY=.9-e*.6;fxZ=e*1.6;}
      else if(PFX.id==="ball"&&PFX.ball&&e<1.4){PFX.ball.position.z=-2.5-e*4.4;PFX.ball.position.y=.4+Math.sin(e/1.4*Math.PI)*1.4;}
      else if(PFX.id==="ducks"&&e<3){R.grp.children.forEach(c=>{if(c.userData&&c.userData.duck)c.position.y=.3+Math.abs(Math.sin(e*6+c.position.x))*.25;});}
      else if(e>4.5)PFX=null;}
    R.cam.position.set(P.x,(mode==="sit"?1.12:mode==="fly"?1.25:1.6)+Math.sin(bob)*.03+shk+fxY,P.z+fxZ);R.cam.rotation.y=P.yaw;R.cam.rotation.x=mode==="fly"?.02:-.05;R.cam.rotation.z=mode==="fly"&&FL?FL.bank*.12:0;
    R.npcs.forEach((nn,i)=>{const dx=P.x-nn.x,dz=P.z-nn.z,d=Math.hypot(dx,dz);if(d<7){const want=Math.atan2(-dx,-dz);let df=want-nn.s.rotation.y;while(df>Math.PI)df-=2*Math.PI;while(df<-Math.PI)df+=2*Math.PI;nn.s.rotation.y+=df*Math.min(1,dt*4);}
      nn.s.position.y=(nn.sit?-.42:0)+Math.sin(now/700+i)*.01;const A2=nn.s.userData.arms;if(A2){const tk=(talk&&talk.id===nn.id)||(STG&&stgTalk>now&&i===0);A2[1].rotation.x=tk?Math.sin(now/180)*.5-.3:Math.sin(now/900+i)*.06;A2[0].rotation.x=-Math.sin(now/900+i)*.06;}});
        try{const W=window.__WITH;if(W&&!STG&&window.raceSend){PEER.st-=dt;if(PEER.st<=0){PEER.st=.15;window.raceSend({t:"p3",to:W.other,id:W.id,place,fi,x:+P.x.toFixed(2),z:+P.z.toFixed(2),yaw:+P.yaw.toFixed(2)});}}
      const q=PEER.p,vis=!!(W&&q&&q.place===place&&q.fi===fi&&now-PEER.last<4000);
      if(vis&&!PEER.m){PEER.m=human(W.other==="by"?"🧕":"👦");R.scene.add(PEER.m);PEER.lb=sprite(textTex("👥 "+(W.otherName||""),"#5e35b1dd"),1.9,.3);R.scene.add(PEER.lb);}
      if(PEER.m){PEER.m.visible=vis;PEER.lb.visible=vis;if(vis){PEER.m.position.set(q.x,0,q.z);PEER.m.rotation.y=q.yaw;PEER.lb.position.set(q.x,2.05,q.z);if(!PEER.said){PEER.said=1;say(`👥 ${W.otherName||""} هنا معك!`,"Your friend is here!",3500);}}}}catch(e){}
    if(performance.now()>msgT)msgEl.hidden=true;R.ren.render(R.scene,R.cam);requestAnimationFrame(loop);}
  function finish(nx){if(done)return;cleanup();const next=typeof nx==="string"?nx:null;setTimeout(()=>o.onDone&&o.onDone({place,stars,spoken,next,bought:place==="souq"&&goalI>=goals.length?bag.map(x=>({e:x.e,ar:x.ar,q:x.q})):[],done:goalI>=goals.length}),200);}
  /* 📢 airport announcements (chime + voice) */
  let annT=null;if(place==="airport"){let ai=0;const ANN=()=>[[`نداءٌ للمسافرين على الرحلة إلى ${DST().ar}: يُرجى التوجّه إلى البوّابة رقم ثلاثة.`,`Passengers flying to ${DST().en||DST().ar}, please go to gate 3.`],
      ["نرجو من المسافرين عدم ترك حقائبهم دون مراقبة.","Please do not leave your bags unattended."],[`بدأ الصعود إلى الطائرة المتّجهة إلى ${(FIDS_ROWS||["جدّة"])[0]} من البوّابة رقم خمسة.`,"Boarding has started at gate 5."],
      [`الرحلة المتّجهة إلى ${(FIDS_ROWS||[0,"الدمّام"])[1]} متأخّرة. نعتذر عن التأخير.`,"A flight is delayed. We apologise."]];
    const ann=()=>{if(done)return;if(mode!=="walk")return;const L=ANN()[ai++%4];tone(880,.25);setTimeout(()=>tone(660,.35),300);setTimeout(()=>{if(done)return;say(`📢 ${L[0]}`,L[1],6500);speakAr(L[0]);},700);};
    setTimeout(ann,6000);annT=setInterval(ann,32000);}
  function cleanup(){done=true;if(annT)clearInterval(annT);removeEventListener("keydown",KD);removeEventListener("keyup",KU);removeEventListener("pointerup",PU);widened.forEach(([pp,a,b])=>{pp.style.maxWidth=a;pp.style.width=b;});try{speechSynthesis.cancel();}catch(e){}try{R&&R.ren.dispose();}catch(e){}}
  setTimeout(()=>{say(`${P0.name} — أهلاً بك!`,"Walk with W/S, turn with A/D or drag. Press E to talk.",4500);},400);
  if(STG)return {stop:cleanup,talk:(ms)=>{stgTalk=performance.now()+(ms||1800);},npc:(e)=>{if(!R||!T)return;const F=P0.floors[0];if(F.npcs&&F.npcs[0]&&F.npcs[0].e!==e){F.npcs[0].e=e;const c=Object.assign({},P);buildFloor(0);P=c;}}};
  return {stop:cleanup,state:()=>({place,fi,x:+P.x.toFixed(2),z:+P.z.toFixed(2),yaw:+P.yaw.toFixed(2),mode,goal:goalI,goals:goals.length,stars,spoken,bag:bag.length,near:near&&(near.id||near.t)}),
    _tp:(x,z,yaw,f)=>{if(f!=null&&f!==fi)buildFloor(f);P.x=x;P.z=z;if(yaw!=null)P.yaw=yaw;},_talk:id=>startTalk(id),_ok:()=>{if(talk&&talk.state!=="good")pass(false);},_use:()=>use(),_ride:f=>ride(f),_buy:i=>{const s=R.clicks.filter(c=>c.userData.prod)[i||0];if(s)buy(s.userData.prod,s);}};}
/* 🎬 STAGE: a small fixed-camera 3D room with a 3D person, used behind the conversation scenes (visit, recipe, emergency, taxi, kids…) */
const STAGES={
  majlis:{floor:"#d7ccc8",wall:"#f3e5d0",w:8,d:7,props:[["pat","rug",0,0,5,3.6,1,1,.02],["dec","sofa",0,-3,0],["dec","ctable",0,-1.2,0],["emo","☕",-.3,-1.2,.35,.62],["emo","🍪",.3,-1.2,.35,.6],["dec","plant",-3.4,-3,0],["dec","lamp",3.3,-3,0],["dec","window",-3.9,-.5,Math.PI/2]],npc:{x:0,z:-1.9}},
  kitchen:{floor:"#eeeeee",wall:"#fff8e1",w:8,d:7,props:[["box",0,-3.1,6,.8,1,"#8d6e63"],["box",0,-3.1,6.1,.85,.06,"#eceff1",.95],["box",-2,-3.3,1.1,.5,.06,"#424242",1.0],["box",2.6,-3,1,.9,2.1,"#cfd8dc"],["dec","window",0,-3.45,0],["emo","🍅",-.6,-3,.3,1.15],["emo","🥒",-.2,-3,.3,1.15],["emo","🍋",.2,-3,.3,1.15],["emo","🫖",.7,-3,.35,1.18]],npc:{x:0,z:-2.2}},
  hall:{floor:"#cfd8dc",wall:"#eceff1",w:8,d:7,props:[["box",0,-3.3,1.6,.1,2.3,"#8d6e63"],["sign","🚪 الشقّة",0,-3.25,0,2.55,"#5d4037"],["box",-2.6,-3.3,1.5,.12,2.4,"#b0bec5"],["sign","🛗 المصعد",-2.6,-3.2,0,2.7,"#37474f"],["dec","plant",3.2,-3,0]],npc:{x:.2,z:-2}},
  yard:{floor:"#9ccc65",wall:"#bbdefb",w:9,d:8,out:1,props:[["emo","🛝",-2.6,-3,1.6,.8],["emo","⚽",1.5,-1.5,.4,.2],["tree",3.4,-3.2],["tree",-3.6,-1],["box",0,-3.7,9,.3,1,"#a1887f"]],npc:{x:0,z:-2}},
  taxi:{floor:"#424242",wall:"#212121",w:4,d:4,props:[["box",0,-1.2,2.6,.6,.9,"#3e2723"],["box",-.55,-.2,.8,.7,.5,"#5d4037"],["box",.55,-.2,.8,.7,.5,"#5d4037"],["box",0,-1.55,2.8,.1,.8,"#90caf9",1.05],["emo","🚕",0,-1.9,.7,1.7]],npc:{x:-.55,z:-.55,sit:1}}};
function stage(o){const S0=STAGES[o.room]||STAGES.majlis,F=Object.assign({name:"",props:S0.props,npcs:[{id:"s",e:o.npc||"🧔",name:"",x:S0.npc.x,z:S0.npc.z,sit:S0.npc.sit}]},S0);
  const def={name:"",floors:[F],goals:[]};return open({el:o.el,place:"stage_"+(o.room||"majlis"),def,stage:{cam:{x:0,z:S0.d/2-1.6,yaw:0}},g:o.g,tone:()=>{},onDone:()=>{}});}

/* 🏡 YOUR VILLA: a Saudi house with a majlis, living room, kitchen, bedroom, games room and a roof — your things come with you */
function VILLA(o){o=o||{};const nm=o.name||"",it=(o.items||[]).slice(0,40),ARD2=n=>String(n).replace(/\d/g,d=>"٠١٢٣٤٥٦٧٨٩"[d]);
  const STAIRS=(x,z,door)=>({x,z,w:2.6,d:2.6,door:door||"e",label:"🪜 الدرج",lift:1});
  const share=(arr,k,n)=>arr.slice(k*n,(k+1)*n);
  const shelf=(x,z,list,rot,props)=>{props.push(["box",x,z,3.6,.5,1.1,"#8d6e63"]);list.forEach((e,i)=>props.push(["emo",e,x-1.35+i*.9,z,.7,1.45]));};
  const f0=[["pat","marble",0,0,24,20,6,5],["pat","rug",0,3,6,4,1,1,.02],["dec","chand",0,2.5,0],["dec","sofa",-2.6,4.8,0,"#6d4c41"],["dec","sofa",2.6,4.8,0,"#6d4c41"],["dec","ctable",0,3.4,0],["dec","tvw",0,.15,Math.PI],["sign","🏡 بيت "+nm,0,9.85,Math.PI,2.6,"#6d4c41"],
    /* the majlis: low sofas all round, a coffee pot */
    ["pat","rug",-7,-5,7,7,1,1,.02],["dec","sofa",-7,-8.6,0,"#8e2424"],["dec","sofa",-10.6,-5,Math.PI/2,"#8e2424"],["dec","sofa",-3.4,-5,-Math.PI/2,"#8e2424"],["dec","ctable",-7,-5,0],["obj","coffee","☕",-7,-5,.7,"دلّة القهوة"],["dec","lamp",-10.6,-8.6,0],
    /* the kitchen */
    ["dec","counter",7,-8.4,0,6],["box",10.6,-8.4,1.2,1.2,2.2,"#eceff1"],["obj","fridge","🧊",10.6,-7.6,.8,"الثلّاجة"],["emo","🍳",5.6,-8.4,.6,1.25],["emo","🫖",7.6,-8.4,.6,1.25],["box",7,-4.5,3,1.6,.8,"#a1887f"],["chairs",7,-3.3,3,Math.PI],
    /* the bathroom */
    ["emo","🚽",10.6,4.6,.9],["emo","🚿",10.6,7.6,1.1],["emo","🪥",8.3,8.2,.6,1.2],
    ["dec","plant",-11.2,9.2,0],["dec","plant",4.2,9.2,0],["dec","window",-2.6,-9.85,0],["dec","window",2.6,-9.85,0]];
  shelf(-3.5,1.5,share(it,0,4),0,f0);shelf(3.5,1.5,share(it,1,4),0,f0);
  const f1=[["pat","wood",0,0,24,20,6,5],["pat","runner",0,4,16,2.4,8,1],
    ["pat","rug",-7,-5,6,6,1,1,.02],["dec","dbed",-7,-7.3,0],["obj","mybed","🛏️",-7,-5.6,.8,"سريري"],["dec","nstand",-9.1,-8.6,0],["dec","nstand",-4.9,-8.6,0],["dec","wardrobe",-10.9,-4,Math.PI/2],["dec","desk",-4,-2.4,Math.PI],["dec","window",-7,-9.85,0],
    ["pat","rug",7,-5,6,6,1,1,.02],["dec","tvw",7,-9.6,0],["emo","🎮",7,-7.4,.7,.9],["dec","sofa",7,-4,Math.PI,"#1565c0"],["emo","⚽",9.8,-2.2,.7],["emo","🧸",4.3,-2.2,.8],
    ["emo","🛁",10.6,6.5,1.2],["emo","🪞",8.2,8.9,.9,1.4],["dec","plant",-11.2,9.2,0],["dec","chand",0,4,0]];
  shelf(4.6,-8.9,share(it,2,4),0,f1);shelf(9.4,-8.9,share(it,3,4),0,f1);shelf(-1.5,7.6,share(it,4,4),0,f1);shelf(2.5,7.6,share(it,5,4),0,f1);
  const f2=[["box",9,-7.5,3,3,2.6,"#eceff1"],["emo","📡",-9.5,-8,1.6],["emo","🌴",10.5,8,3.4],["dec","plant",-3,8.6,0],["dec","plant",3,8.6,0],["chairs",0,2,4,Math.PI],["box",0,0,3,1.6,.75,"#8d6e63"],["emo","🫖",0,0,.6,1.0],
    ["obj","roofv","🌇",0,-8.2,1.2,"منظر المدينة"],["sign","🌇 السطح",0,-9.7,0,2.4,"#5d4037"]];
  share(it,6,8).forEach((e,i)=>f2.push(["emo",e,-8+i*2.2,5.5,.9]));
  return {name:"🏡 بيتي — "+nm,floors:[
      {name:"الدور الأرضي",w:24,d:20,floor:"#efe6d2",wall:"#f5ecd9",rooms:[{x:-7,z:-5,w:9,d:9,door:"s",label:"🛋️ المجلس"},{x:7,z:-5,w:9,d:9,door:"s",label:"🍳 المطبخ"},{x:9.6,z:6.2,w:4.6,d:5.4,door:"w",label:"🚿 دورة المياه"},STAIRS(-10.6,7.4,"e")],props:f0,
        npcs:o.family===false?[]:[{id:"mum",e:"🧕",name:"أمّي",x:5.6,z:-6.6},{id:"dad",e:"🧔",name:"أبي",x:-7,z:-7.6,sit:1}]},
      {name:"الدور الأوّل",w:24,d:20,floor:"#8d6e63",wall:"#ede7f6",rooms:[{x:-7,z:-5,w:9,d:9,door:"s",label:"🛏️ غرفتي"},{x:7,z:-5,w:9,d:9,door:"s",label:"🎮 غرفة الألعاب"},{x:9.6,z:6.2,w:4.6,d:5.4,door:"w",label:"🛁 الحمّام"},STAIRS(-10.6,7.4,"e")],props:f1},
      {name:"السطح",w:24,d:20,out:1,floor:"#bcaaa4",rooms:[STAIRS(-10.6,7.4,"e")],props:f2}],
    goals:[["obj","fridge","خذ عصيراً من الثلّاجة 🧊"],["obj","mybed","اصعد إلى غرفتك واسترح على سريرك 🛏️"],["obj","roofv","اصعد إلى السطح وشاهد المدينة 🌇"]]};}
/* ☕ GUESTS IN THE MAJLIS: the doorbell rings — welcome the guests, pour Saudi coffee, serve dates, chat, say goodbye (all spoken) */
function GUESTS(o){o=o||{};const nm=o.name||"";
  const P=[["pat","marble",0,0,22,18,6,5],["pat","rug",-1,-1,12,9,1,1,.02],["dec","chand",-1,-1,0],
    ["dec","sofa",-1,-5.4,0,"#8e2424"],["dec","sofa",-6.6,-1,Math.PI/2,"#8e2424"],["dec","sofa",4.6,-1,-Math.PI/2,"#8e2424"],["dec","ctable",-1,-1,0],
    ["obj","dates","🌴",-1,-1,.75,"صحن التمر"],["emo","🥛",-.2,-1.6,.5,1.0],
    ["box",7.8,-6.6,4.6,1.2,1.1,"#a1887f"],["obj","coffee","☕",7.6,-6.4,.8,"دلّة القهوة"],["emo","🫖",9,-6.6,.6,1.3],["emo","🍵",6.4,-6.6,.5,1.25],
    ["obj","bell","🔔",0,8.4,.7,"جرس الباب"],["sign","🚪 الباب",0,8.85,Math.PI,2.2,"#6d4c41"],["sign","☕ المجلس — "+nm,-1,-8.85,0,3,"#5d4037"],
    ["dec","plant",-10.2,-8,0],["dec","plant",10.2,8,0],["dec","lamp",-10.2,8,0],["dec","window",-5,-8.85,0],["dec","window",3,-8.85,0],["emo","🕰️",9.6,0,1,2.2],["emo","🖼️",-10.6,-2,1,2]];
  return {name:"☕ مجلس الضيوف",floors:[{name:"المجلس",w:22,d:18,floor:"#efe6d2",wall:"#f5ecd9",rooms:[{x:7.8,z:-5.2,w:5,d:6,door:"w",label:"☕ ركن القهوة"}],props:P,
      npcs:[{id:"abufahad",e:"🧔",name:"أبو فهد",x:-1.6,z:7.2},{id:"umsara",e:"🧕",name:"أمّ سارة",x:1.2,z:7.4},{id:"fahad",e:"👦",name:"فهد",x:3.2,z:6.8}]}],
    goals:[["obj","bell","🔔 الجرس يرنّ! اذهب إلى الباب"],["npc","abufahad","سلّم على أبي فهد ورحّب بالضيوف 👋"],["obj","coffee","صُبّ القهوة للضيوف ☕"],["obj","dates","قدّم التمر على الطاولة 🌴"],["npc","fahad","العب مع فهد 🎮"],["npc","umsara","تكلّم مع أمّ سارة وودّع الضيوف 👋"]]};}
window.PLACE3D={open,stage,villa:VILLA,guests:GUESTS,list:()=>Object.keys(PLACES()),dest:()=>Object.assign({k:TRIP_DEST},DST()),setDest:k=>{if(DESTS[k])TRIP_DEST=k;},dests:()=>DESTS};
})();
