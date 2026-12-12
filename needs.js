/* Things you need at home — the only products the supermarkets sell.
   Each item: [emoji, Arabic, transliteration, English, price, rooms]
   rooms: k = kitchen (المطبخ), b = bathroom (الحمّام), r = bedroom (غرفة النوم), l = living room (الصالة)
   An item with two rooms (e.g. soap) is put in both rooms when you buy it. */
(function(){
const S=[
 ["🍎","فواكه وخضار","Fruit & Veg",[
  ["🍎","تفّاح","tuffah","apples",3,"k"],["🍌","موز","mawz","bananas",4,"k"],["🍊","برتقال","burtuqal","oranges",3,"k"],["🍅","طماطم","tamatim","tomatoes",3,"k"],
  ["🥔","بطاطس","batatis","potatoes",2,"k"],["🧅","بصل","basal","onions",2,"k"],["🥒","خيار","khiyar","cucumbers",2,"k"],["🥕","جزر","jazar","carrots",2,"k"],["🍋","ليمون","laymun","lemons",2,"k"],["🍇","عنب","ʿinab","grapes",6,"k"]]],
 ["🥛","ألبان ومخبز","Dairy & Bakery",[
  ["🥛","حليب","halib","milk",5,"k"],["🥚","بيض","bayd","eggs",6,"k"],["🧀","جبن","jubn","cheese",7,"k"],["🧈","زبدة","zubda","butter",8,"k"],["🍞","خبز","khubz","bread",2,"k"],
  ["🥣","زبادي","zabadi","yoghurt",3,"k"],["🥛","لبن","laban","laban",3,"k"],["🥙","خبز عربيّ","khubz ʿarabi","flatbread",2,"k"]]],
 ["🍚","مؤونة المطبخ","Kitchen cupboard",[
  ["🍚","رز","ruzz","rice",15,"k"],["🛢️","زيت زيتون","zayt zaytun","olive oil",18,"k"],["🍬","سكّر","sukkar","sugar",6,"k"],["🧂","ملح","milh","salt",1,"k"],["🍵","شاي","shay","tea",7,"k"],
  ["☕","قهوة","qahwa","coffee",10,"k"],["🍯","عسل","ʿasal","honey",20,"k"],["🍝","معكرونة","maʿkaruna","pasta",6,"k"],["🌾","طحين","tahin","flour",8,"k"],["💧","ماء","ma'","water",1,"k"],["🍗","دجاج","dajaj","chicken",14,"k"],["🧃","عصير","ʿasir","juice",3,"k"]]],
 ["🧽","أدوات المطبخ والتنظيف","Kitchen & cleaning",[
  ["🧽","إسفنجة","isfanja","sponge",3,"k"],["🧴","سائل الجلي","sa'il al-jali","washing-up liquid",7,"k"],["🧻","ورق مطبخ","waraq matbakh","kitchen roll",8,"k"],["🧹","مكنسة","miknasa","broom",15,"kl"],
  ["🧺","دلو","dalw","bucket",12,"b"],["🗑️","أكياس قمامة","akyas qumama","bin bags",6,"k"],["🍽️","صحون","suhun","plates",20,"k"],["🥄","ملاعق","malaʿiq","spoons",9,"k"]]],
 ["🛁","الحمّام","Bathroom",[
  ["🧼","صابون","sabun","soap",4,"kb"],["🧴","شامبو","shambu","shampoo",12,"b"],["🪥","فرشاة أسنان","furshat asnan","toothbrush",5,"b"],["🦷","معجون أسنان","maʿjun asnan","toothpaste",6,"b"],
  ["🧻","ورق حمّام","waraq hammam","toilet paper",9,"b"],["🛁","منشفة","minshafa","towel",18,"b"],["🧴","معقّم","muʿaqqim","sanitiser",9,"bk"],["🧴","سائل غسيل","sa'il ghasil","laundry liquid",14,"b"],["🧺","سلّة غسيل","sallat ghasil","laundry basket",18,"b"]]],
 ["🛏️","غرفة النوم والصالة","Bedroom & living room",[
  ["💡","مصباح","misbah","light bulb",15,"rl"],["🔋","بطّاريّات","battariyyat","batteries",10,"l"],["🧻","مناديل","manadil","tissues",6,"lr"],["🛏️","مخدّة","mikhadda","pillow",25,"r"],
  ["🧦","جوارب","jawarib","socks",8,"r"],["🕯️","شمعة","shamʿa","candle",5,"l"],["⏰","منبّه","munabbih","alarm clock",20,"r"],["🌸","معطّر جوّ","muʿattir jaww","air freshener",9,"lb"],["👔","علّاقات ملابس","ʿallaqat malabis","clothes hangers",7,"r"]]]];
const ROOM={k:["🍳","المطبخ","al-matbakh","kitchen"],b:["🛁","الحمّام","al-hammam","bathroom"],r:["🛏️","غرفة النوم","ghurfat al-nawm","bedroom"],l:["🛋️","الصالة","al-sala","living room"]};
const BY={};S.forEach(s=>s[3].forEach(it=>{BY[it[1]]=it;}));
/* older purchases that are not in the list: guess the room from the word */
function guess(ar){if(/صابون|شامبو|أسنان|حمّام|منشف|غسيل/.test(ar))return "b";if(/مناديل|بطّار|شمع|مصباح/.test(ar))return "l";if(/دبدوب|جوارب|مخدّ/.test(ar))return "r";return "k";}
window.HOME_NEEDS={sections:S,rooms:ROOM,item:ar=>BY[ar]||null,roomsOf:ar=>((BY[ar]&&BY[ar][5])||guess(String(ar||""))).split("")};
})();
