/* Mommy Bean: Baby Pooh's Bath (沐浴) mini game. Data-driven: edit STEPS to match any official instruction sheet.
   Step order follows the handbook bath sheet (沐浴の手順): 1-9, warm top-up (差し湯), 10-15, plus a water-temperature check first. */
(function(){
"use strict";
/* sprite hotspots, % of the sprite box (x,y,r) */
var SPR={
 wrap:{src:'art/bb_wrap.webp',w:772,h:876,spots:{neck:[42,46,9],bottom:[72,86,12],head:[28,17,17],body:[56,62,28]},
  hands:{neck:['L',13,47,62],bottom:['R',84,93,-40]}},
 wrapz:{src:'art/bb_wrapz.webp',w:781,h:850,spots:{eyeL:[26,31,7],eyeR:[47,24,7],forehead:[29,12,9],undernose:[41,37,5],chin:[41,44,6],head:[28,15,17],neck:[45,48,9],body:[57,62,28]},
  hands:{neck:['L',13,48,62]}},
 open:{src:'art/bb_open.webp',w:841,h:868,spots:{head:[25,16,16],neck:[43,44,7],arms:[21,66,9],armsR:[76,41,9],pits:[33,48,7],chest:[47,51,8],tummy:[54,59,8],groin:[67,70,8],legs:[62,85,10],legsR:[87,68,9],body:[52,56,30]},
  hands:{neck:['L',10,45,62],chest:['R',74,66,-55]}},
 arm:{src:'art/bb_arm.webp',w:971,h:655,spots:{back:[62,38,13],bottomB:[86,52,9],head:[24,40,15],body:[58,45,30]}},
 towel:{src:'art/bb_towel.webp',w:765,h:843,spots:{body:[52,62,30],head:[50,30,18]}},
 bare:{src:'art/bb_bare.webp',w:810,h:809,spots:{navel:[62,62,6],tummy:[58,60,12],body:[55,58,26]}},
 diaper:{src:'art/bb_diaper.webp',w:770,h:716,spots:{body:[50,55,30]}},
 dressed:{src:'art/bb_dressed.webp',w:838,h:863,spots:{earL:[14,18,7],earR:[47,8,7],nose:[43,28,6],hair:[33,8,12],body:[55,56,28]}},
 bottle:{src:'art/bb_bottle.webp',w:803,h:797,spots:{mouth:[38,32,10],body:[55,62,28]}}
};
/* tools */
var TOOLS={gauze:{en:'Gauze',ja:'ガーゼ'},soap:{en:'Baby soap',ja:'石けん'},basin:{en:'Clean-water basin',ja:'洗面器（きれいなお湯）'},tub:{en:'Bath water',ja:'ベビーバスのお湯'},pitcher:{en:'Rinse water',ja:'上がり湯'},
 kettle:{en:'Hot top-up',ja:'差し湯'},towel:{en:'Towel',ja:'バスタオル'},swab:{en:'Cotton swab',ja:'綿棒'},disinf:{en:'Navel antiseptic',ja:'消毒液'},diaper:{en:'Diaper',ja:'おむつ'},clothes:{en:'Clothes',ja:'肌着・服'},
 milk:{en:'Breast milk / formula',ja:'母乳・ミルク'},honey:{en:'Honey',ja:'はちみつ'},comb:{en:'Soft brush',ja:'ヘアブラシ'},cloth:{en:'Bath cloth',ja:'沐浴布'}};
/* the steps. text = our own wording (EN/JA). acts = touch actions in order */
var STEPS=[
 {id:'temp',n:0,spr:'wrap',thumb:'wrap',pos:'out',t:{en:'Check the water',ja:'お湯の温度を確認'},d:{en:'Fill the baby bath and check it is about 38-40°C (warm on your elbow). Get everything ready first.',ja:'ベビーバスにお湯をためて、38〜40℃くらい（ひじで温かい）か確認。道具は先にそろえておきます。'},
  acts:[{type:'temp',lo:38,hi:40,hint:{en:'Use the hot and cold taps until the thermometer shows 38-40°C, then tap OK.',ja:'お湯と水で温度計を38〜40℃にしてOKを押そう。'}}]},
 {id:'s1',n:1,spr:'wrap',pos:'up',t:{en:'Wrap and lower in',ja:'沐浴布でくるんで入れる'},d:{en:'Wrap baby in a bath cloth. Left hand supports the neck and head, right hand the bottom. Lower slowly, feet first.',ja:'沐浴布でくるみ、左手で首（頭）、右手でおしりを支えて、足からゆっくり入れます。'},
  acts:[{type:'tool',tool:'cloth',decoy:['towel'],hint:{en:'Pick the bath cloth.',ja:'沐浴布を選ぼう。'}},{type:'tap',spots:['neck'],hand:'L',hint:{en:'Left hand: tap baby’s neck to support the head.',ja:'左手：首をタップして頭を支えよう。'}},{type:'tap',spots:['bottom'],hand:'R',hint:{en:'Right hand: tap baby’s bottom.',ja:'右手：おしりをタップ。'}},{type:'lower',hint:{en:'Slowly drag baby down into the water.',ja:'ゆっくり下へドラッグしてお湯に入れよう。'}}]},
 {id:'s2',n:2,spr:'wrapz',t:{en:'Wipe the face',ja:'顔をふく'},d:{en:'Wet gauze in a separate basin of clean water. Wipe each eye from the inner corner outward, then the forehead, under the nose and the chin.',ja:'洗面器のきれいなお湯でガーゼをぬらし、目がしらから目じりへ。次におでこ→鼻の下→あごをふきます。'},
  acts:[{type:'tool',tool:'basin',decoy:['tub'],hint:{en:'Use the separate basin of clean water, not the bath water.',ja:'ベビーバスではなく、洗面器のきれいなお湯を使おう。'},bad:{en:'Use clean water from a separate basin for the face.',ja:'顔は洗面器のきれいなお湯で。'}},
   {type:'swipe',spot:'eyeL',dir:-1,hint:{en:'Swipe across this eye from the nose side outward.',ja:'鼻側から外へ向かって目をスワイプ。'},bad:{en:'Wipe from the inner corner (nose side) to the outer corner.',ja:'目がしら（鼻側）から目じりへふこう。'}},
   {type:'swipe',spot:'eyeR',dir:1,hint:{en:'Now the other eye, nose side outward. Use a clean part of the gauze.',ja:'もう片方も鼻側から外へ。ガーゼのきれいな面で。'},bad:{en:'Inner corner to outer corner!',ja:'目がしらから目じりへ！'}},
   {type:'tap',spots:['forehead','undernose','chin'],order:1,hint:{en:'Forehead, then under the nose, then the chin.',ja:'おでこ→鼻の下→あごの順に。'},bad:{en:'Order: forehead → under the nose → chin.',ja:'順番は、おでこ→鼻の下→あご。'}}]},
 {id:'s3',n:3,spr:'wrapz',t:{en:'Wash the head',ja:'頭を洗う'},d:{en:'Wet the head with gauze, then lather with baby soap.',ja:'ガーゼで頭をぬらしてから、石けんをつけて洗います。'},
  acts:[{type:'tool',tool:'gauze',decoy:['soap'],hint:{en:'Wet the head first: pick the gauze.',ja:'先にぬらそう：ガーゼを選ぶ。'},bad:{en:'Wet the head before the soap.',ja:'石けんの前にぬらそう。'}},{type:'rub',spot:'head',amt:60,fx:'wet',hint:{en:'Rub the head to wet it.',ja:'頭をこすってぬらそう。'}},{type:'tool',tool:'soap',hint:{en:'Now the soap.',ja:'次は石けん。'}},{type:'rub',spot:'head',amt:90,fx:'lather',hint:{en:'Lather gently with your fingertips.',ja:'指の腹でやさしく泡立てよう。'}}]},
 {id:'s4',n:4,spr:'wrapz',t:{en:'Rinse the head',ja:'頭をすすぐ'},d:{en:'Wet the gauze and wipe away the soap.',ja:'ガーゼをぬらして、石けん分を洗い流します。'},
  acts:[{type:'tool',tool:'gauze',hint:{en:'Pick the gauze.',ja:'ガーゼを選ぼう。'}},{type:'rub',spot:'head',amt:80,fx:'rinse',hint:{en:'Wipe until all the bubbles are gone.',ja:'泡がなくなるまでふこう。'}}]},
 {id:'s5',n:5,spr:'open',t:{en:'Neck',ja:'首'},d:{en:'Soap the neck creases and rinse with gauze.',ja:'首すじに石けんをつけて洗い、ガーゼで洗い流します。'},
  acts:[{type:'tool',tool:'soap',hint:{en:'Soap first.',ja:'まず石けん。'}},{type:'rub',spot:'neck',amt:60,fx:'lather',hint:{en:'Wash the neck creases.',ja:'首のしわを洗おう。'}},{type:'tool',tool:'gauze',hint:{en:'Now rinse with gauze.',ja:'ガーゼで流そう。'}},{type:'rub',spot:'neck',amt:50,fx:'rinse',hint:{en:'Rinse the neck.',ja:'首をすすごう。'}}]},
 {id:'s6',n:6,spr:'open',t:{en:'Arms, armpits, chest, tummy',ja:'腕・わきの下・胸・おなか'},d:{en:'The same way: soap and rinse the arms, armpits, chest and tummy.',ja:'5と同じように、腕・わきの下・胸・おなかを洗います。'},
  acts:[{type:'tool',tool:'soap',hint:{en:'Soap.',ja:'石けん。'}},{type:'rubs',spots:['arms','armsR','pits','chest','tummy'],amt:35,fx:'lather',hint:{en:'Wash each glowing spot.',ja:'光っている所を全部洗おう。'}},{type:'tool',tool:'gauze',hint:{en:'Gauze to rinse.',ja:'ガーゼですすぐ。'}},{type:'rub',spot:'body',amt:80,fx:'rinse',hint:{en:'Rinse the upper body.',ja:'上半身をすすごう。'}}]},
 {id:'s7',n:7,spr:'open',t:{en:'Legs',ja:'足'},d:{en:'Wash the legs.',ja:'足を洗います。'},
  acts:[{type:'tool',tool:'soap',hint:{en:'Soap.',ja:'石けん。'}},{type:'rubs',spots:['legs','legsR'],amt:40,fx:'lather',hint:{en:'Wash both legs.',ja:'両足を洗おう。'}}]},
 {id:'s8',n:8,spr:'open',t:{en:'Groin and creases',ja:'股・しわの部分'},d:{en:'Wash the groin, taking extra care in the creases. Be gentle.',ja:'股を洗います。とくにくびれた部分はていねいに、やさしく。'},
  acts:[{type:'rub',spot:'groin',amt:60,fx:'lather',gentle:1,hint:{en:'Slow, gentle circles in the creases.',ja:'しわの中をゆっくりやさしく。'},bad:{en:'Gently! Slow down.',ja:'やさしく！ゆっくりね。'}}]},
 {id:'s9',n:9,spr:'open',thumb:'arm',t:{en:'Back and bottom',ja:'背中とおしり'},d:{en:'Turn baby face-down onto your forearm. Wash the back and bottom, then rinse with gauze.',ja:'赤ちゃんを下に向けて腕にのせ、背中とおしりを洗い、ガーゼで石けん分を流します。'},
  acts:[{type:'tap',spots:['chest'],hand:'R',hint:{en:'Slide your forearm under baby’s chest (tap the chest).',ja:'胸の下に腕を入れよう（胸をタップ）。'}},{type:'flip',to:'arm',hint:{en:'Swipe up to turn baby face-down onto your arm.',ja:'上にスワイプして、うつぶせで腕にのせよう。'}},{type:'tool',tool:'soap',hint:{en:'Soap.',ja:'石けん。'}},{type:'rubs',spots:['back','bottomB'],amt:45,fx:'lather',hint:{en:'Wash the back and bottom.',ja:'背中とおしりを洗おう。'}},{type:'tool',tool:'gauze',hint:{en:'Gauze.',ja:'ガーゼ。'}},{type:'rub',spot:'body',amt:60,fx:'rinse',hint:{en:'Rinse off the soap.',ja:'石けんを流そう。'}}]},
 {id:'sashi',n:'9+',spr:'arm',t:{en:'Warm top-up (sashiyu)',ja:'差し湯'},d:{en:'In cold weather, add hot water partway through to keep baby warm. Never pour it directly onto baby.',ja:'寒い時期は途中で差し湯をしてからだを温めます。差し湯は赤ちゃんのからだに直接かけてはいけません。'},
  acts:[{type:'drag',tool:'kettle',ok:'edge',bad:{en:'Never pour hot water onto baby! Pour at the far edge and mix.',ja:'赤ちゃんに直接かけてはダメ！はしに入れて混ぜよう。'},hint:{en:'Drag the hot water to the far edge of the bath, away from baby.',ja:'差し湯を、赤ちゃんから離れたバスのはしへドラッグ。'}}]},
 {id:'s10',n:10,spr:'arm',thumb:'open',t:{en:'Rinse water',ja:'上がり湯'},d:{en:'Turn baby face-up again and pour clean rinse water over the body to remove the soap.',ja:'あおむけに戻して、上がり湯をかけて石けんを落とします。'},
  acts:[{type:'flip',to:'open',dir:-1,hint:{en:'Swipe down to turn baby face-up again.',ja:'下にスワイプして、あおむけに戻そう。'}},{type:'tool',tool:'pitcher',decoy:['kettle'],hint:{en:'Pick the rinse water (not the hot top-up).',ja:'上がり湯を選ぼう（差し湯ではない）。'},bad:{en:'That is the hot top-up! Use the clean rinse water.',ja:'それは差し湯！上がり湯を使おう。'}},{type:'hold',spot:'body',secs:2.2,hint:{en:'Press and hold over baby to pour.',ja:'赤ちゃんの上で長押しして、かけよう。'}}]},
 {id:'s11',n:11,spr:'towel',pos:'mat',t:{en:'Pat dry',ja:'水分をふきとる'},d:{en:'Lift baby out onto a towel and pat dry thoroughly. Pat, don’t rub, and don’t forget the creases.',ja:'タオルの上にあげて、十分に水分をふき取ります。こすらず、おさえるように。しわの間も忘れずに。'},
  acts:[{type:'pat',spot:'body',count:7,hint:{en:'Tap-tap-tap to pat dry. No rubbing!',ja:'トントンとおさえてふこう。こすらない！'},bad:{en:'Pat, don’t rub! Baby skin is delicate.',ja:'こすらず、おさえて！赤ちゃんの肌はデリケート。'}}]},
 {id:'s12',n:12,spr:'bare',pos:'mat',t:{en:'Navel care',ja:'おへその消毒'},d:{en:'Gently spread the navel with thumb and finger and disinfect it with a cotton swab, as your hospital showed you.',ja:'親指と人差し指でおへそを軽く開き、綿棒で消毒します（産院の指導どおりに）。'},
  acts:[{type:'tool',tool:'disinf',decoy:['soap','gauze'],hint:{en:'Pick the swab with antiseptic.',ja:'消毒液の綿棒を選ぼう。'}},{type:'tap',spots:['navel'],hint:{en:'Gently spread the navel (tap it).',ja:'おへそを軽く開こう（タップ）。'}},{type:'rub',spot:'navel',amt:30,fx:'dab',gentle:1,hint:{en:'Dab gently with the swab.',ja:'綿棒でやさしく消毒。'},bad:{en:'Gently!',ja:'やさしく！'}}]},
 {id:'s13',n:13,spr:'bare',thumb:'diaper',pos:'mat',t:{en:'Diaper and clothes',ja:'おむつと服'},d:{en:'Put on the diaper first, then the clothes.',ja:'おむつをあてて、衣類を着せます。'},
  acts:[{type:'seq',tools:['diaper','clothes'],tos:{diaper:'diaper',clothes:'dressed'},to:'dressed',hint:{en:'Diaper first, then clothes.',ja:'おむつが先、服はあと。'},bad:{en:'Diaper goes on first!',ja:'おむつが先だよ！'}}]},
 {id:'s14',n:14,spr:'dressed',pos:'mat',t:{en:'Ears, nose and hair',ja:'耳・鼻・髪'},d:{en:'With a cotton swab, clean just the entrance of the ears and nose. Then smooth the hair.',ja:'綿棒で耳と鼻の入り口だけをふき、髪をなでつけます。'},
  acts:[{type:'tool',tool:'swab',hint:{en:'Pick a cotton swab.',ja:'綿棒を選ぼう。'}},{type:'tap',spots:['earL','earR','nose'],hint:{en:'Tap the ear and nose entrances only. Never push deep.',ja:'耳と鼻の入り口だけタップ。奥に入れない。'}},{type:'tool',tool:'comb',hint:{en:'Soft brush.',ja:'ヘアブラシ。'}},{type:'rub',spot:'hair',amt:40,fx:'none',hint:{en:'Smooth the hair.',ja:'髪をなでつけよう。'}}]},
 {id:'s15',n:15,spr:'dressed',thumb:'bottle',pos:'mat',t:{en:'Feed if hungry',ja:'ほしがったら授乳'},d:{en:'Baths make babies thirsty. If baby wants it, give breast milk or formula.',ja:'赤ちゃんがほしそうにしていたら、母乳やミルクをあげましょう。'},
  acts:[{type:'tool',tool:'milk',decoy:['honey'],to:'bottle',bad:{en:'Never give honey to babies under 1 year old (botulism risk)! Milk only.',ja:'1歳未満の赤ちゃんにはちみつは絶対ダメ（乳児ボツリヌス症）！ミルクか母乳を。'},hint:{en:'Baby is rooting for milk. Pick breast milk or formula.',ja:'おっぱいを探しているよ。母乳かミルクを選ぼう。'}},{type:'hold',spot:'body',secs:2.5,hint:{en:'Hold to feed.',ja:'長押しで授乳。'}}]}
];
/* ---------- tool icons (original simple SVG) ---------- */
var OL='#4a2c22';
function icon(k){
 var b='<svg viewBox="0 0 48 48" aria-hidden="true">',e='</svg>';
 var m={
  gauze:'<rect x="9" y="11" width="30" height="26" rx="4" fill="#fff" stroke="'+OL+'" stroke-width="2.5"/><path d="M14 18h20M14 24h20M14 30h20" stroke="#cfd8e3" stroke-width="2"/>',
  soap:'<rect x="8" y="20" width="32" height="18" rx="8" fill="#ffb3c7" stroke="'+OL+'" stroke-width="2.5"/><circle cx="16" cy="13" r="5" fill="#e6f6ff" stroke="'+OL+'" stroke-width="2"/><circle cx="28" cy="10" r="3.5" fill="#e6f6ff" stroke="'+OL+'" stroke-width="2"/>',
  basin:'<path d="M5 22h38l-5 15H10z" fill="#9ed6f2" stroke="'+OL+'" stroke-width="2.5" stroke-linejoin="round"/><ellipse cx="24" cy="22" rx="19" ry="4" fill="#d8f1ff" stroke="'+OL+'" stroke-width="2.5"/>',
  tub:'<ellipse cx="24" cy="28" rx="20" ry="11" fill="#7cc4ea" stroke="'+OL+'" stroke-width="2.5"/><path d="M12 28q6-4 12 0t12 0" stroke="#fff" stroke-width="2" fill="none"/>',
  pitcher:'<path d="M14 12h18l-2 26H16z" fill="#bfe6ff" stroke="'+OL+'" stroke-width="2.5" stroke-linejoin="round"/><path d="M32 16q8 2 4 12" fill="none" stroke="'+OL+'" stroke-width="2.5"/><path d="M14 12l-5-3" stroke="'+OL+'" stroke-width="2.5"/><rect x="16" y="22" width="14" height="14" fill="#7cc4ea"/>',
  kettle:'<path d="M10 20h26l-3 18H13z" fill="#ff8a7a" stroke="'+OL+'" stroke-width="2.5" stroke-linejoin="round"/><path d="M36 24l7-5" stroke="'+OL+'" stroke-width="3"/><path d="M17 15q-2-4 1-7M24 15q-2-4 1-7" stroke="#e05a4a" stroke-width="2" fill="none"/><rect x="18" y="16" width="10" height="4" rx="2" fill="'+OL+'"/>',
  towel:'<rect x="8" y="14" width="32" height="22" rx="5" fill="#fff1d6" stroke="'+OL+'" stroke-width="2.5"/><path d="M8 22h32" stroke="#e8cfa3" stroke-width="2.5"/>',
  swab:'<path d="M12 36L36 12" stroke="'+OL+'" stroke-width="5" stroke-linecap="round"/><path d="M12 36L36 12" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="37" cy="11" rx="5" ry="3.5" transform="rotate(-45 37 11)" fill="#fff" stroke="'+OL+'" stroke-width="2"/><ellipse cx="11" cy="37" rx="5" ry="3.5" transform="rotate(-45 11 37)" fill="#fff" stroke="'+OL+'" stroke-width="2"/>',
  disinf:'<rect x="15" y="14" width="18" height="26" rx="4" fill="#dff5e3" stroke="'+OL+'" stroke-width="2.5"/><rect x="19" y="7" width="10" height="8" rx="2" fill="#8bd39a" stroke="'+OL+'" stroke-width="2"/><path d="M24 21v12M18 27h12" stroke="#2f9e4f" stroke-width="3.5"/>',
  diaper:'<path d="M7 14h34v6q-4 16-17 18Q11 36 7 20z" fill="#fff" stroke="'+OL+'" stroke-width="2.5" stroke-linejoin="round"/><path d="M7 18h34" stroke="#a7d8f0" stroke-width="3"/>',
  clothes:'<path d="M16 9l-9 7 4 6 4-2v19h18V20l4 2 4-6-9-7q-4 4-8 0z" fill="#e8483f" stroke="'+OL+'" stroke-width="2.5" stroke-linejoin="round"/>',
  milk:'<rect x="15" y="16" width="18" height="24" rx="5" fill="#fff" stroke="'+OL+'" stroke-width="2.5"/><path d="M18 9h12l-2 7H20z" fill="#ffd27a" stroke="'+OL+'" stroke-width="2.2" stroke-linejoin="round"/><rect x="15" y="25" width="18" height="4" fill="#9ed6f2"/><path d="M19 32h4M19 36h4" stroke="#9ed6f2" stroke-width="2"/>',
  honey:'<path d="M12 18h24q3 10-2 19H14q-5-9-2-19z" fill="#e9a23b" stroke="'+OL+'" stroke-width="2.5" stroke-linejoin="round"/><rect x="11" y="12" width="26" height="7" rx="3" fill="#c9822a" stroke="'+OL+'" stroke-width="2.2"/><path d="M18 19q0 6 3 6t2-6" fill="#ffd36b"/>',
  comb:'<rect x="8" y="16" width="32" height="10" rx="5" fill="#c8a7e6" stroke="'+OL+'" stroke-width="2.5"/><path d="M12 26v8M17 26v8M22 26v8M27 26v8M32 26v8M36 26v6" stroke="'+OL+'" stroke-width="2.2" stroke-linecap="round"/>',
  cloth:'<path d="M8 12h32l-3 26H11z" fill="#fff" stroke="'+OL+'" stroke-width="2.5" stroke-linejoin="round"/><path d="M12 18q12 6 24 0M12 26q12 6 24 0" stroke="#d9e8f2" stroke-width="2" fill="none"/>'
 };
 return b+(m[k]||'')+e;
}
/* ---------- engine ---------- */
var G=null,root=null,opt=null;
function L(){return opt.lang()}
function T(o){return o?(o[L()]||o.en):''}
function $(id){return document.getElementById(id)}
function open(o){
 opt=o;root=document.createElement('div');root.className='ov bath';root.id='bath';o.layer.appendChild(root);
 if(o.mode==='learn')learn();else start();
}
function close(fromNav){if(!root)return;if(G&&G.tmr)clearTimeout(G.tmr);G=null;if(root)root.remove();root=null;opt.audio.musicOff();if(opt.onClose)opt.onClose(!!fromNav)}
/* back from the game to the steps list (used by the app's back / swipe-back) */
function toLearn(){if(!root)return;if(G&&G.tmr)clearTimeout(G.tmr);G=null;root.removeEventListener('click',onClick);var r2=document.createElement('div');r2.className='ov bath';r2.id='bath';root.replaceWith(r2);root=r2;learn()}
var UI={en:{title:'Baby Pooh’s Bath',learn:'Learn the steps',play:'Play',hint:'Hint',step:'Step',of:'of',score:'Score',great:'Squeaky clean!',again:'Play again',done:'Done',mist:'mistakes',hints:'hints',time:'Time',best:'Best',
  learnSub:'The order follows the bath instruction sheet in your handbook. Always follow your own hospital’s or midwife’s advice.',temp:'Water',hot:'Hot tap',cold:'Cold tap',ok:'OK',tooHot:'Too hot! Babies like 38-40°C.',tooCold:'Too cold! Aim for 38-40°C.',pick:'Pick a tool',close:'Close',practice:'Practice now',
  stars:['Keep practising!','Nice bath!','Great bath!','Perfect bath!'],tooFast:'Slowly! Lower baby gently.',perfect:'Perfect!',wrongSpot:'Not there',wrongTool:'Not that one',swipeHint:'Swipe',left:'Left hand',right:'Right hand'},
 ja:{title:'ベビープーの沐浴',learn:'手順をおぼえる',play:'あそぶ',hint:'ヒント',step:'ステップ',of:'/',score:'スコア',great:'ピカピカ！',again:'もう一度',done:'おわる',mist:'ミス',hints:'ヒント',time:'タイム',best:'ベスト',
  learnSub:'順番は母子手帳の「沐浴の手順」にそっています。実際は産院・助産師さんの指導にしたがってください。',temp:'お湯',hot:'お湯',cold:'水',ok:'OK',tooHot:'熱すぎ！38〜40℃がちょうどいい。',tooCold:'ぬるすぎ！38〜40℃をめざそう。',pick:'道具を選ぼう',close:'とじる',practice:'練習する',
  stars:['もう少し練習しよう！','いい沐浴！','すてきな沐浴！','パーフェクト沐浴！'],tooFast:'ゆっくり！やさしく入れよう。',perfect:'パーフェクト！',wrongSpot:'そこじゃないよ',wrongTool:'それじゃないよ',swipeHint:'スワイプ',left:'左手',right:'右手'}};
function U(){return UI[L()]}
function learn(){
 var u=U();root.classList.add('learnm');
 root.innerHTML='<div class="ovtop"><button class="x" data-b="close" aria-label="'+u.close+'">✕</button><h2 class="ovh">'+u.learn+'</h2></div><div class="ovbody">'+
  '<p class="muted">'+u.learnSub+'</p><ol class="bsteps">'+STEPS.map(function(s){return '<li><b class="bn">'+s.n+'</b><img class="bthumb" src="'+SPR[s.thumb||s.spr].src+'" alt=""><div><b>'+T(s.t)+'</b><p class="muted small">'+T(s.d)+'</p></div></li>'}).join('')+'</ol>'+
  '<button class="btn" data-b="play">'+u.practice+' 🛁</button></div>';
 root.onclick=function(e){var b=e.target.closest('[data-b]');if(!b)return;if(b.dataset.b==='close')close();if(b.dataset.b==='play'){root.onclick=null;root.classList.remove('learnm');if(opt.onSub)opt.onSub();start()}};
}
function start(){
 G={si:0,ai:0,score:[],mist:0,hints:0,stepMist:0,stepHints:0,t0:Date.now(),temp:34,spr:'wrap',rub:{},sel:null,suds:0,wet:0,hand:{},support:{},seq:0};
 if(opt.music())opt.audio.musicOn('bath');
 root.onclick=null;
 root.innerHTML='<div class="ovtop"><button class="x" data-b="close" aria-label="'+U().close+'">✕</button><div class="bprog" id="bprog"></div><button class="hintb" data-b="hint">💡 '+U().hint+'</button></div>'+
  '<div class="bhead"><div class="bstepn" id="bstepn"></div><div class="btitle" id="btitle"></div><div class="btext" id="btext"></div></div>'+
  '<div class="bstage" id="bstage"><svg class="btub" viewBox="0 0 390 420" preserveAspectRatio="xMidYMid meet" aria-hidden="true">'+tubSvg()+'</svg>'+
  '<div class="bmat" id="bmat"></div><div class="bbaby" id="bbaby"><div class="bhb" id="bhb"></div><img id="bimg" alt="Baby Pooh" draggable="false"><div class="bfx" id="bfx"></div><div class="bspots" id="bspots"></div><div class="bhf" id="bhf"></div></div><div class="bzone" id="bzone"></div><div class="bmsg" id="bmsg" role="status" aria-live="polite"></div></div>'+
  '<div class="btray" id="btray"></div>';
 root.addEventListener('click',onClick);
 var st=$('bstage');st.addEventListener('pointerdown',pd);st.addEventListener('pointermove',pm);st.addEventListener('pointerup',pu);st.addEventListener('pointercancel',pu);
 enterStep();
}
function tubSvg(){
 return '<defs><linearGradient id="bw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe8ff"/><stop offset="1" stop-color="#7cc4ea"/></linearGradient></defs>'+
  '<rect width="390" height="420" fill="#fdf1dc"/><path d="M0 0h390v190H0z" fill="#e9f4f7"/><g fill="#d4ebf2"><rect x="20" y="20" width="60" height="60" rx="6"/><rect x="90" y="20" width="60" height="60" rx="6"/><rect x="160" y="20" width="60" height="60" rx="6"/><rect x="230" y="20" width="60" height="60" rx="6"/><rect x="300" y="20" width="60" height="60" rx="6"/><rect x="20" y="90" width="60" height="60" rx="6"/><rect x="90" y="90" width="60" height="60" rx="6"/><rect x="160" y="90" width="60" height="60" rx="6"/><rect x="230" y="90" width="60" height="60" rx="6"/><rect x="300" y="90" width="60" height="60" rx="6"/></g>'+
  '<g id="tubg"><ellipse cx="195" cy="300" rx="185" ry="105" fill="#ffb7c9" stroke="'+OL+'" stroke-width="5"/><ellipse cx="195" cy="290" rx="165" ry="85" fill="url(#bw)" stroke="#e48aa3" stroke-width="4"/>'+
  '<path d="M60 280q30-12 60 0t60 0 60 0 60 0" fill="none" stroke="#fff" stroke-width="4" opacity=".7"><animate attributeName="d" values="M60 280q30-12 60 0t60 0 60 0 60 0;M60 284q30 10 60 0t60 0 60 0 60 0;M60 280q30-12 60 0t60 0 60 0 60 0" dur="3s" repeatCount="indefinite"/></path>'+
  '<circle cx="330" cy="250" r="7" fill="#fff" opacity=".7"/><circle cx="345" cy="270" r="4" fill="#fff" opacity=".7"/><circle cx="70" cy="320" r="5" fill="#fff" opacity=".6"/></g>';
}
function cur(){return STEPS[G.si]}
function act(){var c=STEPS[G.si];return c?c.acts[G.ai]:null}
function enterStep(){
 var s=cur(),u=U();G.ai=0;G.stepMist=0;G.stepHints=0;G.spr=s.spr;G.suds=G.si<3?0:G.suds;G.hand={};G.support=(s.id==='s1'||s.id==='temp')?{}:{neck:1};
 $('bprog').innerHTML=STEPS.map(function(x,i){return '<i class="'+(i<G.si?'on':i===G.si?'cur':'')+'"></i>'}).join('');
 $('bstepn').textContent=(s.n==='+'?'+':u.step+' '+s.n)+(s.n===0?'':'');
 $('btitle').textContent=T(s.t);$('btext').textContent=T(s.d);
 $('bmat').className='bmat'+(s.pos==='mat'?' on':'');
 root.classList.toggle('onmat',s.pos==='mat');
 setSprite(s.spr,s.pos);
 enterAct();
}
function fitBaby(){
 if(!G)return;var st=$('bstage'),bb=$('bbaby');if(!st||!bb)return;var sp=SPR[G.spr],ar=sp.w/sp.h,W=st.clientWidth,H=st.clientHeight;
 var out=bb.classList.contains('out')||bb.classList.contains('up'),mw=W*(G.spr==='arm'?0.9:0.8),mh=H*(out?0.46:G.spr==='arm'?0.5:0.66);
 var h=Math.min(mh,mw/ar);bb.style.height=Math.round(h)+'px';bb.style.width=Math.round(h*ar)+'px';
}
window.addEventListener('resize',function(){fitBaby();placeEdge()});
/* put the top-up target on the part of the bath water farthest from baby */
function placeEdge(){
 if(!root)return;var z=root.querySelector('.dz.edge'),st=$('bstage'),bb=$('bbaby'),el=root.querySelectorAll('#tubg ellipse')[1];if(!z||!st||!bb||!el)return;
 var S=st.getBoundingClientRect(),W=el.getBoundingClientRect(),B=bb.getBoundingClientRect(),cx=W.left+W.width/2,cy=W.top+W.height/2,best=null,bd=-1;
 for(var ang=0;ang<360;ang+=10){var r=ang*Math.PI/180,x=cx+Math.cos(r)*W.width*0.36,y=cy+Math.sin(r)*W.height*0.32;
  var dx=Math.max(B.left+B.width*0.08-x,0,x-(B.right-B.width*0.08)),dy=Math.max(B.top+B.height*0.1-y,0,y-(B.bottom-B.height*0.1)),d=Math.hypot(dx,dy)+(y>cy?4:0);if(d>bd){bd=d;best=[x,y]}}
 var zw=Math.max(64,W.width*0.22),zh=Math.max(52,W.height*0.3);
 z.style.left=(best[0]-S.left-zw/2)+'px';z.style.top=(best[1]-S.top-zh/2)+'px';z.style.width=zw+'px';z.style.height=zh+'px';z.style.right='auto';
}
function setSprite(k,pos){
 G.spr=k;var sp=SPR[k],img=$('bimg'),bb=$('bbaby');img.src=sp.src;bb.dataset.spr=k;bb.style.aspectRatio=sp.w+'/'+sp.h;
 bb.className='bbaby'+(pos==='up'?' up':pos==='out'?' out':'')+(pos==='mat'?' mat':'');drawHands();fitBaby();
}
function enterAct(){
 var a=act();G.rub={};G.patN=0;G.holdT=0;G.seq=0;G.tapI=0;G.swOK=false;
 $('bzone').innerHTML='';$('bspots').innerHTML='';
 drawTray(a);drawHands();
 if(a.type==='temp')drawTemp();
 else if(a.type==='drag'){$('bzone').innerHTML='<div class="dz edge" data-z="edge"></div>';setTimeout(placeEdge,30)}
 msg(T(a.hint),'h');
 clearTimeout(G.tmr);G.tmr=setTimeout(function(){if(G)showHint(false)},9000);
}
function drawTray(a){
 var tr=$('btray'),list=[];
 if(a.type==='tool'){list=[a.tool].concat(a.decoy||[]);list=shuffle(list)}
 else if(a.type==='seq'){list=a.tools.slice().reverse()}
 else if(a.type==='drag'){list=[a.tool]}
 if(!list.length){tr.innerHTML='<div class="trayhint">'+(G.sel?'<span class="held">'+icon(G.sel)+'</span>':'')+'</div>';return}
 tr.innerHTML='<div class="traylbl">'+U().pick+'</div><div class="tools">'+list.map(function(k){return '<button class="tool" data-tool="'+k+'" '+(a.type==='drag'?'data-drag="1"':'')+'>'+icon(k)+'<span>'+T(TOOLS[k])+'</span></button>'}).join('')+'</div>';
}
function shuffle(a){var r=a.slice();var seed=(G.si*7+G.ai*3)%5;for(var i=r.length-1;i>0;i--){var j=(i*seed+1)%(i+1);var t=r[i];r[i]=r[j];r[j]=t}return r}
function drawTemp(){
 var u=U();$('btray').innerHTML='<div class="temp"><button class="tbtn cold" data-b="cold">❄ '+u.cold+'</button><div class="thermo"><div class="tfill" id="tfill"></div><b id="tval"></b></div><button class="tbtn hot" data-b="hot">♨ '+u.hot+'</button></div><button class="btn sm" data-b="tok">'+u.ok+' ✓</button>';
 updTemp();
}
function updTemp(){var t=G.temp,f=$('tfill'),v=$('tval');if(!f)return;f.style.height=Math.max(5,Math.min(100,(t-30)/16*100))+'%';f.style.background=t<38?'#7cc4ea':t>40?'#ff6f61':'#7cc96b';v.textContent=t+'°C'}
/* hand guides: original simple adult hand, drawn in SVG. Solid = holding baby, dashed ghost = where to put it */
function handSvg(side,ghost){
 var f=ghost?'#fff':'#f7cfb2',sk=ghost?'#ff6f8a':OL,t=L()==='ja'?(side==='L'?'左':'右'):side;
 var th=side==='L'?'<rect x="44" y="44" width="9" height="24" rx="4.5" transform="rotate(-38 48 58)"/>':'<rect x="7" y="44" width="9" height="24" rx="4.5" transform="rotate(38 12 58)"/>';
 return '<svg viewBox="0 0 60 120" aria-hidden="true"><g fill="'+f+'" stroke="'+sk+'" stroke-width="3" stroke-linejoin="round">'+
  '<path d="M18 70 L15 120 H45 L42 70 Z"/>'+th+'<rect x="13" y="13" width="8.5" height="40" rx="4.25"/><rect x="21.5" y="7" width="8.5" height="44" rx="4.25"/><rect x="30" y="9" width="8.5" height="42" rx="4.25"/><rect x="38.5" y="16" width="8" height="36" rx="4"/>'+
  '<rect x="13" y="38" width="34" height="38" rx="15"/></g>'+
  '<circle cx="30" cy="100" r="10" fill="'+(ghost?'#ff6f8a':'#fff')+'" stroke="'+sk+'" stroke-width="2"/><text x="30" y="105" text-anchor="middle" font-size="13" font-weight="900" fill="'+(ghost?'#fff':'#8a4b2f')+'" font-family="system-ui,sans-serif">'+t+'</text></svg>'}
function handEl(h,ghost){return '<i class="bhand'+(ghost?' ghost':'')+'" style="left:'+h[1]+'%;top:'+h[2]+'%;--r:'+h[3]+'deg">'+handSvg(h[0],ghost)+'</i>'}
function drawHands(){
 if(!G)return;var sp=SPR[G.spr],hs=sp.hands||{},b=$('bhb'),f=$('bhf');if(!b)return;
 b.innerHTML=Object.keys(G.support).filter(function(k){return G.support[k]&&hs[k]}).map(function(k){return handEl(hs[k],false)}).join('');
 var a=act(),g='';
 if(a&&a.type==='tap'&&a.hand){var want=a.spots.filter(function(k){return !G.rub[k]})[0];if(want&&hs[want])g=handEl(hs[want],true)}
 f.innerHTML=g;
}
function msg(t,cls){var m=$('bmsg');if(!m)return;m.textContent=t;m.className='bmsg on '+(cls||'')}
function spots(keys,cls){
 var sp=SPR[G.spr];$('bspots').innerHTML=keys.map(function(k){var p=sp.spots[k];if(!p)return '';return '<i class="spot '+(cls||'')+'" style="left:'+p[0]+'%;top:'+p[1]+'%;width:'+(p[2]*2)+'%;" data-k="'+k+'"></i>'}).join('');
}
function showHint(paid){
 var a=act();if(paid){G.hints++;G.stepHints++}
 msg(T(a.hint),'h pulse');
 var ks=[];if(a.spot)ks=[a.spot];if(a.spots)ks=a.type==='tap'&&a.order?[a.spots[G.tapI]]:a.type==='tap'?a.spots.filter(function(k){return !G.rub[k]}):a.spots.filter(function(k){return !(G.rub[k]>=a.amt)});
 if(ks.length)spots(ks,'glow');
 if(a.type==='tool'||a.type==='seq'){var want=a.type==='seq'?a.tools[G.seq]:a.tool;var b=root.querySelector('[data-tool="'+want+'"]');if(b){b.classList.add('glow');setTimeout(function(){b&&b.classList.remove('glow')},2200)}}
 if(a.type==='drag'){var z=root.querySelector('.dz.edge');if(z)z.classList.add('glow')}
 if(a.type==='swipe'){spots([a.spot],'glow arrow'+(a.dir<0?' l':' r'))}
 if(a.type==='flip'||a.type==='lower'){spots([],'');msg(T(a.hint),'h pulse')}
}
function mistake(t){vib([40,40,40]);G.mist++;G.stepMist++;opt.audio.beep('bad');msg(t||U().wrongSpot,'bad');var bb=$('bbaby');bb.classList.remove('wob');void bb.offsetWidth;bb.classList.add('wob');if(navigator.vibrate)try{navigator.vibrate(40)}catch(e){}}
function vib(p){var A=window.MB_API;try{if(A&&A.S().haptic&&navigator.vibrate)navigator.vibrate(p)}catch(e){}}
function good(){opt.audio.beep('good');vib(15)}
function nextAct(){
 clearTimeout(G.tmr);var s=cur();G.ai++;
 if(G.ai>=s.acts.length){finishStep();return}
 enterAct();
}
function finishStep(){
 var sc=Math.max(0,100-G.stepMist*25-G.stepHints*10);G.score.push(sc);
 msg(sc===100?U().perfect+' ✨':'+'+sc,'good');opt.audio.beep('star');sparkle();vib([20,40,20]);var pr=$('bprog');if(pr&&pr.children[G.si])pr.children[G.si].classList.add('pop');
 G.sel=null;
 setTimeout(function(){if(!G)return;G.si++;if(G.si>=STEPS.length){results();return}enterStep()},900);
}
function sparkle(){var fx=$('bfx');if(!fx)return;for(var i=0;i<8;i++){var s=document.createElement('i');s.className='spark';s.style.left=(20+Math.random()*60)+'%';s.style.top=(10+Math.random()*60)+'%';s.style.animationDelay=(Math.random()*0.3)+'s';fx.appendChild(s);setTimeout(function(e){return function(){e.remove()}}(s),1200)}}
function bubbles(x,y,kind){
 var fx=$('bfx');if(!fx)return;var n=fx.querySelectorAll('.bub').length;if(kind==='lather'&&n<70){var b=document.createElement('i');b.className='bub';b.style.left=x+'%';b.style.top=y+'%';var r=6+Math.random()*10;b.style.width=b.style.height=r+'px';fx.appendChild(b)}
 if(kind==='rinse'){var all=fx.querySelectorAll('.bub');for(var i=0;i<all.length;i++){var bx=parseFloat(all[i].style.left),by=parseFloat(all[i].style.top);if(Math.abs(bx-x)<16&&Math.abs(by-y)<16){all[i].classList.add('pop');(function(e){setTimeout(function(){e.remove()},300)})(all[i])}}}
 if(kind==='wet'||kind==='dab'){var d=document.createElement('i');d.className=kind==='dab'?'dab':'drop';d.style.left=x+'%';d.style.top=y+'%';fx.appendChild(d);setTimeout(function(){d.remove()},700)}
}
/* ---------- input ---------- */
function rel(e){var r=$('bbaby').getBoundingClientRect();return [(e.clientX-r.left)/r.width*100,(e.clientY-r.top)/r.height*100]}
function hit(k,p,extra){var s=SPR[G.spr].spots[k];if(!s)return false;var r=$('bbaby').getBoundingClientRect();var dx=(p[0]-s[0])/100*r.width,dy=(p[1]-s[1])/100*r.height;var rad=Math.max(s[2]/100*r.width*(extra||1.8),30);return Math.sqrt(dx*dx+dy*dy)<=rad}
function handHit(k,p){var h=(SPR[G.spr].hands||{})[k];if(!h)return false;var r=$('bbaby').getBoundingClientRect();var dx=(p[0]-h[1])/100*r.width,dy=(p[1]-h[2])/100*r.height;return Math.sqrt(dx*dx+dy*dy)<=Math.max(0.16*r.width,36)}
var drag=null;
function pd(e){
 if(!G)return;var a=act();if(!a)return;var p=rel(e);
 drag={x:e.clientX,y:e.clientY,t:performance.now(),p:p,last:p,lt:performance.now(),moved:0,start:p};
 if(a.type==='hold'&&hit(a.spot,p,2.4)){G.holding=performance.now();holdLoop()}
 try{e.target.setPointerCapture&&e.target.setPointerCapture(e.pointerId)}catch(_){}
}
function holdLoop(){if(!G||!G.holding)return;var a=act();if(!a||a.type!=='hold')return;var el=(performance.now()-G.holding)/1000;
 var m=$('bmsg');m.className='bmsg on h';m.innerHTML='<span class="meter"><b style="width:'+Math.min(100,el/a.secs*100)+'%"></b></span>';
 if(Math.random()<0.25)opt.audio.beep(G.spr==='bottle'?'coo':'pour');
 if(el>=a.secs){G.holding=0;$('bbaby').classList.add('glowb');setTimeout(function(){var b=$('bbaby');b&&b.classList.remove('glowb')},600);if(G.spr==='open'||G.spr==='wrapz'){var all=$('bfx').querySelectorAll('.bub');for(var i=0;i<all.length;i++)all[i].remove()}good();nextAct();return}
 requestAnimationFrame(holdLoop)}
function pm(e){
 if(!G||!drag)return;var a=act();if(!a)return;var p=rel(e),now=performance.now();
 var d=Math.hypot(e.clientX-drag.x,e.clientY-drag.y);drag.moved=d;
 var seg=Math.hypot(p[0]-drag.last[0],p[1]-drag.last[1]),dt=Math.max(1,now-drag.lt);
 if(a.type==='rub'||a.type==='rubs'){
  var keys=a.type==='rub'?[a.spot]:a.spots;
  keys.forEach(function(k){if(hit(k,p,2.1)&&!(G.rub[k]>=a.amt)){
   var sp=seg/dt*1000;// % per second
   if(a.gentle&&sp>260){if(!G.fastT||now-G.fastT>1500){G.fastT=now;mistake(T(a.bad))}return}
   G.rub[k]=(G.rub[k]||0)+seg;if(Math.random()<0.5)bubbles(p[0]+(Math.random()*8-4),p[1]+(Math.random()*8-4),a.fx);if(Math.random()<0.08)opt.audio.beep('bubble');
   if(G.rub[k]>=a.amt){good();spotsDone(a)}
  }});
  var m=$('bmsg');var tot=0,need=keys.length*a.amt;keys.forEach(function(k){tot+=Math.min(a.amt,G.rub[k]||0)});m.className='bmsg on h';m.innerHTML='<span class="meter"><b style="width:'+(tot/need*100)+'%"></b></span>';
  if(tot>=need){drag=null;nextAct();return}
 }
 if(a.type==='pat'&&d>55&&hit(a.spot,drag.start,1.6)){if(!G.rubT||now-G.rubT>1500){G.rubT=now;mistake(T(a.bad))}}
 if(a.type==='drag'&&G.dragTool){var g=$('ghost');if(g){g.style.left=e.clientX+'px';g.style.top=e.clientY+'px'}}
 if(a.type==='lower'){var bb=$('bbaby'),dy=Math.max(0,e.clientY-drag.y);bb.style.transform='translate(-50%,'+(dy*0.6)+'px)'}
 drag.last=p;drag.lt=now;
}
function spotsDone(a){var keys=a.type==='rub'?[a.spot]:a.spots;var left=keys.filter(function(k){return !(G.rub[k]>=a.amt)});if($('bspots').innerHTML)spots(left,'glow')}
function pu(e){
 if(!G||!drag){return}var a=act(),p=rel(e),now=performance.now(),dx=e.clientX-drag.x,dy=e.clientY-drag.y,dur=now-drag.t,dist=Math.hypot(dx,dy);
 var d0=drag;drag=null;G.holding=0;
 if(!a)return;
 if(a.type==='hold'){var m=$('bmsg');if(m.querySelector('.meter'))msg(T(a.hint),'h')}
 if(a.type==='tap'&&dist<30){
  var want=a.order?[a.spots[G.tapI]]:a.spots.filter(function(k){return !G.rub[k]});
  var hitK=want.filter(function(k){return hit(k,p)||(a.hand&&handHit(k,p))})[0];
  if(hitK){G.rub[hitK]=1;good();if(a.hand){G.hand[hitK]=a.hand;G.support[hitK]=1;drawHands()}else if(G.sel==='swab'||G.sel==='disinf'){bubbles(p[0],p[1],'dab')}G.tapI++;$('bspots').innerHTML='';
   var doneAll=a.spots.every(function(k){return G.rub[k]});if(doneAll)nextAct();else if(a.order)msg(T(a.hint),'h')}
  else{var other=a.order?a.spots.filter(function(k,i){return i>G.tapI&&hit(k,p,1.2)})[0]:null;if(other)mistake(T(a.bad));else{msg(U().wrongSpot+' · '+T(a.hint),'h');spots(want,'glow')}}
 }
 else if(a.type==='swipe'&&dist>18){
  var startOn=hit(a.spot,d0.start,3.2)||hit(a.spot,p,3.2);if(!startOn){msg(T(a.hint),'h');spots([a.spot],'glow arrow'+(a.dir<0?' l':' r'));return}
  if(Math.abs(dx)<Math.abs(dy)*0.6){msg(T(a.hint),'h');spots([a.spot],'glow arrow'+(a.dir<0?' l':' r'));return}
  if((dx>0?1:-1)===a.dir){good();bubbles(d0.start[0],d0.start[1],'wet');nextAct()}else mistake(T(a.bad));
 }
 else if(a.type==='flip'&&dist>30){
  var dir=a.dir||1;if((dy<0?1:-1)===dir&&Math.abs(dy)>Math.abs(dx)*0.7){opt.audio.beep('splash');var bb=$('bbaby');bb.classList.add('flip');setTimeout(function(){if(!G)return;bb.classList.remove('flip');if(a.to==='open')G.support={neck:1};setSprite(a.to,cur().pos);$('bfx').innerHTML='';nextAct()},260)}else msg(T(a.hint),'h');
 }
 else if(a.type==='lower'){
  var bb2=$('bbaby');bb2.style.transform='';
  if(dy>50){if(dur<400){mistake(U().tooFast);return}opt.audio.beep('splash');bb2.classList.remove('up');delete G.support.bottom;drawHands();good();nextAct()}else if(dy>8)msg(T(a.hint),'h')
 }
 else if(a.type==='pat'&&dist<26){
  if(hit(a.spot,p,2.2)){G.patN++;bubbles(p[0],p[1],'dab');opt.audio.beep('tap');var m2=$('bmsg');m2.className='bmsg on h';m2.innerHTML='<span class="meter"><b style="width:'+(G.patN/a.count*100)+'%"></b></span>';if(G.patN>=a.count){good();nextAct()}}
 }
 else if(a.type==='drag'&&G.dragTool){
  G.dragTool=null;var g=$('ghost');if(g)g.remove();
  var el=document.elementFromPoint(e.clientX,e.clientY),z=el&&el.closest('[data-z]');
  var onBaby=hit('body',p,1.0);
  if(z&&z.dataset.z==='edge'){opt.audio.beep('pour');good();msg('♨ ✓','good');setTimeout(function(){G&&nextAct()},500)}
  else if(onBaby||(z&&z.dataset.z==='baby')){mistake(T(a.bad))}
  else msg(T(a.hint),'h');
 }
}
function onClick(e){
 if(!G)return;var b=e.target.closest('[data-b],[data-tool]');if(!b)return;var a=act();
 if(b.dataset.b==='close'){close();return}
 if(b.dataset.b==='hint'){showHint(true);return}
 if(b.dataset.b==='again'){root.removeEventListener('click',onClick);root.remove();root=document.createElement('div');root.className='ov bath';root.id='bath';opt.layer.appendChild(root);start();return}
 if(b.dataset.b==='learn'){root.removeEventListener('click',onClick);G=null;learn();return}
 if(!a)return;
 if(a.type==='temp'){
  if(b.dataset.b==='hot'){G.temp=Math.min(46,G.temp+1);opt.audio.beep('pour');updTemp()}
  if(b.dataset.b==='cold'){G.temp=Math.max(30,G.temp-1);opt.audio.beep('pour');updTemp()}
  if(b.dataset.b==='tok'){if(G.temp<a.lo)mistake(U().tooCold);else if(G.temp>a.hi)mistake(U().tooHot);else{good();nextAct()}}
  return;
 }
 var tl=b.dataset.tool;if(!tl)return;
 if(a.type==='tool'){if(tl===a.tool){G.sel=tl;good();b.classList.add('picked');if(a.to)setSprite(a.to,cur().pos);setTimeout(function(){G&&nextAct()},250)}else mistake(T(a.bad)||U().wrongTool)}
 else if(a.type==='seq'){if(tl===a.tools[G.seq]){good();b.classList.add('picked');b.disabled=true;G.seq++;if(a.tos&&a.tos[tl]&&G.seq<a.tools.length)setSprite(a.tos[tl],cur().pos);if(G.seq>=a.tools.length){if(a.to)setSprite(a.to,cur().pos);setTimeout(function(){G&&nextAct()},350)}}else mistake(T(a.bad))}
}
/* drag start for the kettle (pointer events on tray) */
document.addEventListener('pointerdown',function(e){
 if(!G||!root)return;var b=e.target.closest&&e.target.closest('[data-drag]');if(!b)return;var a=act();if(!a||a.type!=='drag')return;
 G.dragTool=b.dataset.tool;var g=document.createElement('div');g.id='ghost';g.className='dragghost';g.innerHTML=icon(G.dragTool);g.style.left=e.clientX+'px';g.style.top=e.clientY+'px';root.appendChild(g);
 drag={x:e.clientX,y:e.clientY,t:performance.now(),p:[0,0],last:[0,0],lt:performance.now(),moved:0,start:[0,0]};
 var mv=function(ev){var gg=$('ghost');if(gg){gg.style.left=ev.clientX+'px';gg.style.top=ev.clientY+'px'}};
 var up=function(ev){document.removeEventListener('pointermove',mv);document.removeEventListener('pointerup',up);pu(ev)};
 document.addEventListener('pointermove',mv);document.addEventListener('pointerup',up);e.preventDefault();
},true);
function results(){
 clearTimeout(G.tmr);var u=U(),tot=G.score.reduce(function(a,b){return a+b},0),max=STEPS.length*100,pct=Math.round(tot/max*100),stars=pct>=90?3:pct>=70?2:pct>=40?1:0,secs=Math.round((Date.now()-G.t0)/1000);
 var res={pct:pct,stars:stars,mist:G.mist,hints:G.hints,secs:secs,t:Date.now()};var best=opt.onResult?opt.onResult(res):null;
 opt.audio.beep('done');
 root.querySelector('.bhead').innerHTML='<div class="btitle">'+u.great+'</div>';
 $('btray').innerHTML='';setSprite('bottle','mat');$('bspots').innerHTML='';$('bmsg').className='bmsg';
 var card=document.createElement('div');card.className='bres';
 card.innerHTML='<div class="stars" role="img" aria-label="'+stars+' / 3">'+[1,2,3].map(function(i){return '<span class="'+(i<=stars?'on':'')+'" style="animation-delay:'+(0.25*i)+'s">★</span>'}).join('')+'</div><div class="big">'+pct+'%</div><p><b>'+u.stars[stars]+'</b></p>'+
  '<p class="muted small">'+G.mist+' '+u.mist+' · '+G.hints+' '+u.hints+' · '+u.time+' '+Math.floor(secs/60)+':'+String(secs%60).padStart(2,'0')+(best!=null?' · '+u.best+' '+best+'%':'')+'</p>'+
  '<div class="row" style="gap:8px;margin-top:10px"><button class="btn ghost" data-b="learn">'+u.learn+'</button><button class="btn" data-b="again">'+u.again+'</button></div><button class="btn ghost" data-b="close" style="margin-top:8px">'+u.done+'</button>';
 root.appendChild(card);sparkle();if(stars>=2)confetti();
}
function confetti(){var fx=document.createElement('div');fx.className='bconf';fx.setAttribute('aria-hidden','true');var cs=['#ff8fb1','#ffd84d','#7fd3c4','#a99cff','#ff9f6b'];for(var i=0;i<36;i++){var c=document.createElement('i');c.style.left=(Math.random()*100)+'%';c.style.background=cs[i%5];c.style.animationDelay=(Math.random()*0.6)+'s';c.style.animationDuration=(1.6+Math.random()*1.2)+'s';c.style.transform='rotate('+(Math.random()*360)+'deg)';fx.appendChild(c)}root.appendChild(fx);setTimeout(function(){fx.remove()},3600)}
window.MB_BATH={open:open,close:close,toLearn:toLearn,isOpen:function(){return !!root},STEPS:STEPS,SPR:SPR,TOOLS:TOOLS,icon:icon,dbg:function(){return G&&G.si>=STEPS.length?null:G?{si:G.si,ai:G.ai,spr:G.spr,mist:G.mist,hints:G.hints,act:act(),step:cur().id,temp:G.temp,tapI:G.tapI,seq:G.seq,rub:G.rub}:null}};
})();
