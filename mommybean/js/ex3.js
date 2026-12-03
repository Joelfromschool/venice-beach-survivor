/* Mommy Bean exercise library part 3: strength, core, upper body, cardio, postpartum */
(function(){
"use strict";
var X=window.MB_X,P=window.MB_POSE,s=P.s,f=P.f,CHAIR=P.CHAIR,SUP=P.SUP,QUAD=P.QUAD;
function add(id,o){X[id]=o;o.id=id}
function q(o){return s(Object.assign({},QUAD,o||{}))}
function sl(o){return f(Object.assign({t:-90,hd:-10,a:[-70,-40,150,110],l:[-60,-130,55,120]},o||{}))}
/* ======= lower body strength ======= */
add('st_squat',{c:'str',lvl:1,secs:45,tempo:4,a:{t:1,p:[1,42],v:4,c:6},
 pose:{kf:[s({a:[60,80,60,80]}),s({t:35,a:[90,90,90,90],l:[75,-15,75,-15]})],dur:4},
 en:{n:'Bodyweight Squat',sub:'Legs and glutes',how:['Stand with feet hip-width or a little wider.','Sit back and down as if onto a chair, arms forward for balance.','Push through the whole foot to stand. Breathe out as you rise.'],cues:['Knees follow the toes','Chest proud','Exhale on the way up'],reg:'Squat to a chair and sit briefly.',prog:'Add a 2 s pause at the bottom.'},
 ja:{n:'自重スクワット',sub:'脚とお尻',how:['足を腰幅か少し広めに立ちます。','椅子に座るようにお尻を後ろ下へ。腕は前に出してバランス。','足裏全体で押して立ちます。上がるときに息をはく。'],cues:['ひざはつま先と同じ向き','胸をはる','上がるときにはく'],reg:'椅子に座ってタッチ。',prog:'下で2秒止める。'}});
add('st_sit2stand',{c:'str',lvl:1,secs:45,tempo:4,a:{t:1,p:[1,42],v:1,c:2},
 pose:{kf:[s({l:[90,0,90,0],a:[80,90,80,90],t:20}),s({a:[80,90,80,90]})],props:['chair'],dur:4},
 en:{n:'Chair Sit-to-Stand',sub:'Safe leg strength',how:['Sit near the front of a sturdy chair, feet hip-width.','Lean forward a little and stand up, breathing out.','Sit back down slowly with control.'],cues:['Nose over toes to stand','Slow on the way down','Squeeze the pelvic floor as you rise'],reg:'Use your hands on your thighs.',prog:'Lower for a count of 4.'},
 ja:{n:'椅子からの立ち座り',sub:'安全な脚の筋トレ',how:['しっかりした椅子の前の方に座り、足は腰幅。','少し前に倒れて、息をはきながら立ちます。','ゆっくりコントロールして座ります。'],cues:['鼻をつま先の上に出して立つ','座るときはゆっくり','立つときに骨盤底を締める'],reg:'手を太ももにそえる。',prog:'4カウントで座る。'}});
add('st_sumo',{c:'str',lvl:2,secs:45,tempo:4,a:{t:1,p:[1,36],v:6,c:8},
 pose:{kf:[f({a:[20,-120,20,-120],l:[18,0,18,0]}),f({a:[20,-120,20,-120],l:[70,-8,70,-8]})],dur:4},
 en:{n:'Wide (Sumo) Squat',sub:'Inner thighs and glutes',how:['Feet wide, toes turned out, hands together at your chest.','Bend the knees out over the toes and lower your hips straight down.','Press up, squeezing the glutes.'],cues:['Knees push out','Tall upper body','Stop if you feel pelvic pain'],reg:'Smaller range.',prog:'Slow 3-count lower.'},
 ja:{n:'ワイド（相撲）スクワット',sub:'内ももとお尻',how:['足を大きく開きつま先を外へ、胸の前で手を合わせます。','ひざをつま先の方向へ曲げ、腰をまっすぐ下ろします。','お尻を締めて立ち上がります。'],cues:['ひざは外へ','上半身はまっすぐ','恥骨・骨盤が痛ければ中止'],reg:'小さく動く。',prog:'3カウントでゆっくり下ろす。'}});
add('st_wallsit',{c:'str',lvl:2,secs:30,tempo:0,a:{t:1,p:[1,34],v:6,c:8},
 pose:{kf:[s({a:[20,40,20,40],l:[80,0,80,0]}),s({a:[20,40,20,40],l:[82,0,82,0]})],props:['wall'],wallx:96,dur:5,dx:6},
 en:{n:'Wall Sit',sub:'Hold with your back on the wall',how:['Back against a wall, walk the feet forward.','Slide down until your knees are bent to a comfortable angle (not past 90°).','Hold and breathe normally.'],cues:['Keep breathing, no breath-holding','Knees over ankles','Higher is fine'],reg:'Shallow bend, 15 s.',prog:'Hold 45 s.'},
 ja:{n:'ウォールシット',sub:'壁に背中をつけてキープ',how:['壁に背中をつけ、足を前へ出します。','楽な角度までひざを曲げてすべり下ります（90°より深くしない）。','普通に呼吸しながらキープ。'],cues:['息を止めない','ひざは足首の上','高めでOK'],reg:'浅く15秒。',prog:'45秒キープ。'}});
add('st_bridge',{c:'str',lvl:1,secs:45,tempo:4,sup:1,alt:'st_hipthrust',a:{t:1,p:[1,15],v:2,c:4},
 pose:{kf:[s(SUP),s({t:-62,a:[100,90,100,90],l:[108,15,108,15]})],props:['mat'],dur:4},
 en:{n:'Glute Bridge',sub:'Glutes and back of the legs',how:['Lie on your back, knees bent, feet hip-width.','Breathe out, gently lift the pelvic floor and lift the hips until your body is a straight line.','Lower slowly.'],cues:['Squeeze the glutes at the top','Ribs stay down','Push through the heels'],reg:'Small lift.',prog:'Hold 3 s at the top.'},
 ja:{n:'グルートブリッジ',sub:'お尻ともも裏',how:['あおむけでひざを立て、足は腰幅。','はきながら骨盤底を軽く引き上げ、体がまっすぐになるまで腰を上げます。','ゆっくり下ろします。'],cues:['上でお尻を締める','肋骨は下げたまま','かかとで押す'],reg:'小さく上げる。',prog:'上で3秒キープ。'}});
add('st_hipthrust',{c:'str',lvl:1,secs:45,tempo:4,a:{t:1,p:[1,42],v:3,c:6},
 pose:{kf:[s({t:-35,a:[40,60,40,60],l:[125,20,125,20]}),s({t:-88,a:[60,80,60,80],l:[95,5,95,5],lift:-30,sx:19})],props:['bench'],dur:4,groundFirst:1},
 en:{n:'Inclined Hip Lift',sub:'Shoulders on the sofa edge · pregnancy-safe bridge',how:['Sit on the floor with your upper back against the edge of a sofa or bed, knees bent.','Breathe out and lift the hips until they are level with your knees.','Lower slowly. The incline keeps you off your back.'],cues:['Chin slightly tucked','Squeeze the glutes','Feet flat and hip-width'],reg:'Partial lift.',prog:'Single-leg version.'},
 ja:{n:'傾斜ヒップリフト',sub:'ソファの端に肩をのせて · 妊娠中もOK',how:['床に座り、背中の上部をソファやベッドの端にあててひざを立てます。','はきながら、腰がひざと同じ高さになるまで上げます。','ゆっくり下ろします。あおむけにならずにできます。'],cues:['あごは軽く引く','お尻を締める','足は腰幅で床に'],reg:'途中まで上げる。',prog:'片脚で行う。'}});
add('st_clam',{c:'str',lvl:1,secs:40,tempo:3,sides:'LR',a:{t:1,p:[1,42],v:1,c:3},
 pose:{kf:[sl({}),sl({l:[-60,-130,95,150]})],props:['mat','pillow'],dur:3},
 en:{n:'Side-Lying Clamshell',sub:'Glute med, for pelvic stability',how:['Lie on your side, knees bent, heels in line with your bottom.','Keep the feet together and lift the top knee like a clam opening.','Lower slowly. Switch sides.'],cues:['Hips stacked, do not roll back','Small and controlled','Great for pelvic girdle comfort'],reg:'Smaller opening.',prog:'Hold 3 s at the top.'},
 ja:{n:'横向きクラムシェル',sub:'中殿筋。骨盤の安定に',how:['ひざを曲げて横向きに寝て、かかとはお尻と一直線。','足をそろえたまま、貝がひらくように上のひざを上げます。','ゆっくり下ろす。反対側も。'],cues:['腰は重ねたまま、後ろへ倒れない','小さくコントロール','骨盤まわりの安定に'],reg:'小さく開く。',prog:'上で3秒キープ。'}});
add('st_sidelift',{c:'str',lvl:1,secs:40,tempo:3,sides:'LR',a:{t:1,p:[1,42],v:2,c:4},
 pose:{kf:[sl({l:[-60,-130,88,92]}),sl({l:[-60,-130,110,112]})],props:['mat','pillow'],dur:3},
 en:{n:'Side-Lying Leg Lift',sub:'Outer hip',how:['Lie on your side, bottom knee bent, top leg straight.','Lift the top leg a little, toes pointing forward.','Lower slowly. Switch.'],cues:['Lead with the heel','Do not roll back','Slow down, slow up'],reg:'Bend the top knee.',prog:'Small pulses at the top.'},
 ja:{n:'横向き脚上げ',sub:'お尻の外側',how:['横向きで下のひざは曲げ、上の脚はまっすぐ。','つま先を前に向けたまま上の脚を少し上げます。','ゆっくり下ろす。反対側も。'],cues:['かかとから上げる','後ろへ倒れない','ゆっくり上げ下げ'],reg:'上のひざを曲げる。',prog:'上で小さくパルス。'}});
add('st_abd',{c:'str',lvl:1,secs:40,tempo:3,sides:'LR',a:{t:1,p:[1,42],v:1,c:2},
 pose:{kf:[f({a:[40,60,12,6]}),f({t:-4,a:[40,60,12,6],l:[4,0,30,0]})],props:['counter'],wallx:60,dur:3},
 en:{n:'Standing Side Leg Raise',sub:'Hold a counter · outer hip',how:['Stand tall holding a counter or chair.','Lift one leg out to the side, toes forward, without leaning.','Lower slowly. Switch.'],cues:['Stand tall, no leaning','Small lift is enough','Standing leg slightly soft'],reg:'Smaller lift.',prog:'Pause 2 s at the top.'},
 ja:{n:'立って横に脚上げ',sub:'台につかまって · お尻の外側',how:['台か椅子につかまってまっすぐ立ちます。','体を傾けずに片脚を横へ上げます。つま先は前。','ゆっくり下ろす。反対側も。'],cues:['まっすぐ立ち、傾けない','少し上がればOK','軸足のひざはゆるめる'],reg:'小さく上げる。',prog:'上で2秒止める。'}});
add('st_kick',{c:'str',lvl:1,secs:40,tempo:3,sides:'LR',a:{t:1,p:[1,42],v:1,c:2},
 pose:{kf:[s({t:10,a:[70,80,70,80],l:[0,0,0,0]}),s({t:14,a:[70,80,70,80],l:[0,0,-28,-28]})],props:['counter'],wallx:166,dur:3},
 en:{n:'Standing Glute Kickback',sub:'Hold a counter · back of the hip',how:['Hold a counter and stand tall.','Squeeze the glute and move one straight leg back a little.','Return slowly. Switch.'],cues:['No low-back arch','Squeeze, do not swing','Tummy gently hugged'],reg:'Smaller kick.',prog:'Hold 2 s at the back.'},
 ja:{n:'立ってキックバック',sub:'台につかまって · お尻',how:['台につかまってまっすぐ立ちます。','お尻を締めて、のばした脚を少し後ろへ。','ゆっくり戻す。反対側も。'],cues:['腰を反らさない','ふらずに締める','おなかは軽くハグ'],reg:'小さく動かす。',prog:'後ろで2秒キープ。'}});
add('st_lunge',{c:'str',lvl:2,secs:45,tempo:4,sides:'LR',a:{t:1,p:[1,24],v:8,c:10},
 pose:{kf:[s({a:[20,40,20,40]}),s({a:[20,40,20,40],l:[85,0,-20,-85],ft:[90,0]})],dur:4},
 en:{n:'Reverse Lunge',sub:'Hold a chair for balance in pregnancy',how:['Stand tall (hold a chair if pregnant).','Step one foot back and bend both knees.','Push through the front foot to return. Alternate.'],cues:['Front knee over the ankle','Tall chest','Step, do not jump'],reg:'Static split squat with support.',prog:'Add a 2 s hold at the bottom.'},
 ja:{n:'リバースランジ',sub:'妊娠中は椅子につかまって',how:['まっすぐ立ちます（妊娠中は椅子につかまる）。','片足を後ろへ引き、両ひざを曲げます。','前の足で押して戻ります。交互に。'],cues:['前ひざは足首の上','胸をはる','ジャンプしない'],reg:'支えありのスプリットスクワット。',prog:'下で2秒キープ。'}});
add('st_split',{c:'str',lvl:1,secs:40,tempo:4,sides:'LR',a:{t:1,p:[1,42],v:4,c:6},
 pose:{kf:[s({a:[70,80,20,40],l:[20,0,-20,-20],ft:[90,70]}),s({a:[70,80,20,40],l:[80,0,-15,-85],ft:[90,0]})],props:['counter'],wallx:170,dur:4},
 en:{n:'Supported Split Squat',sub:'Stable single-leg strength',how:['Stand in a split stance holding a counter.','Lower the back knee toward the floor, keeping weight in the front leg.','Rise. Finish one side, then the other.'],cues:['Straight down, straight up','Hold on as much as you need','Pain-free range only'],reg:'Smaller bend.',prog:'Slow 3-count lower.'},
 ja:{n:'支えありスプリットスクワット',sub:'安定した片脚の筋トレ',how:['台につかまって前後に足を開きます。','前脚に体重をのせたまま、後ろのひざを床へ近づけます。','戻る。片側を終えたら反対側。'],cues:['まっすぐ下、まっすぐ上','必要なだけつかまる','痛みのない範囲で'],reg:'小さく曲げる。',prog:'3カウントでゆっくり下ろす。'}});
add('st_heel',{c:'str',lvl:1,secs:40,tempo:3,a:{t:1,p:[1,42],v:0,c:1},
 pose:{kf:[s({a:[70,80,70,80]}),s({a:[70,80,70,80],ft:[150,150]})],props:['counter'],wallx:150,dur:2.5},
 en:{n:'Heel Raises',sub:'Calves and circulation',how:['Stand holding a counter, feet hip-width.','Rise onto the balls of the feet.','Lower slowly.'],cues:['Up quick, down slow','Weight over the big toes','Helps leg swelling'],reg:'Seated heel raises.',prog:'One leg at a time.'},
 ja:{n:'かかと上げ',sub:'ふくらはぎと血行',how:['台につかまり、足は腰幅で立ちます。','つま先立ちになります。','ゆっくり下ろします。'],cues:['上げは速く、下ろすのはゆっくり','親指側に体重','脚のむくみに'],reg:'座って行う。',prog:'片足ずつ。'}});
add('st_step',{c:'str',lvl:2,secs:45,tempo:4,sides:'LR',a:{t:1,p:[1,28],v:6,c:8},
 pose:{kf:[s({a:[10,30,-10,10],l:[60,-10,0,0],ft:[90,90]}),s({a:[-10,10,10,30],l:[10,0,30,40],ft:[90,90],lift:-12})],props:['step'],stepx:136,dur:4,groundFirst:1},
 en:{n:'Step-Ups',sub:'Low step, hold a rail',how:['Stand facing a low, stable step.','Step up with one foot and bring the other up.','Step down with control. Alternate leading legs.'],cues:['Whole foot on the step','Use a handrail','Keep it low and steady'],reg:'Step-touch on the floor.',prog:'Higher step (pre-pregnancy only).'},
 ja:{n:'ステップアップ',sub:'低い段で手すりを持って',how:['低く安定した段に向かって立ちます。','片足で上がり、もう一方もそろえます。','コントロールして下ります。足を交互に。'],cues:['足裏全体を段に','手すりを使う','低く安定して'],reg:'床でステップタッチ。',prog:'高い段（妊娠前のみ）。'}});
add('st_hinge',{c:'str',lvl:1,secs:40,tempo:4,a:{t:1,p:[1,42],v:2,c:4},
 pose:{kf:[s({a:[30,120,30,120]}),s({t:45,a:[30,130,30,130],l:[-10,10,-10,10]})],dur:4},
 en:{n:'Hip Hinge',sub:'Lift-safe back pattern',how:['Stand with hands on your hips, knees soft.','Push the hips back, keeping the spine long, until you feel the backs of the legs.','Squeeze the glutes to stand tall.'],cues:['Hips back, not down','Long spine','This is how to pick things up'],reg:'Smaller hinge with hands on a counter.',prog:'Hold water bottles.'},
 ja:{n:'ヒップヒンジ',sub:'腰を守る持ち上げ方',how:['手を腰にあて、ひざをゆるめて立ちます。','背中を長くしたまま、もも裏がのびるまでお尻を後ろへ引きます。','お尻を締めてまっすぐ立ちます。'],cues:['お尻は下ではなく後ろへ','背中は長く','物を持ち上げるときの基本'],reg:'台に手をついて小さく。',prog:'水のボトルを持って。'}});
add('st_donkey',{c:'str',lvl:1,secs:40,tempo:3,sides:'LR',a:{t:1,p:[1,36],v:4,c:6},
 pose:{kf:[q({}),q({l:[0,-90,-90,-170],ft:[-90,-170]})],props:['mat'],dur:3},
 en:{n:'Donkey Kick',sub:'All fours · glutes',how:['On all fours, belly gently hugged.','Keep the knee bent and press one foot up toward the ceiling.','Lower slowly. Switch sides.'],cues:['No back arch','Press the heel up','Small is fine'],reg:'Slide the leg back along the floor.',prog:'Hold 2 s at the top.'},
 ja:{n:'ドンキーキック',sub:'よつばい · お尻',how:['よつばいで、おなかを軽くハグ。','ひざを曲げたまま片足の裏を天井へ押し上げます。','ゆっくり下ろす。反対側も。'],cues:['腰を反らさない','かかとで押し上げる','小さくてOK'],reg:'脚を床にすべらせて後ろへ。',prog:'上で2秒キープ。'}});
add('st_hydrant',{c:'str',lvl:1,secs:40,tempo:3,sides:'LR',a:{t:1,p:[1,36],v:4,c:6},
 pose:{kf:[q({}),q({l:[0,-90,-30,-110],ft:[-90,-110]})],props:['mat'],dur:3},
 en:{n:'Fire Hydrant',sub:'All fours · outer hip',how:['On all fours.','Lift one bent knee out to the side, keeping the hips level.','Lower. Switch.'],cues:['Hips stay level','Tummy hugged','Slow and smooth'],reg:'Smaller lift.',prog:'Add a small circle at the top.'},
 ja:{n:'ファイヤーハイドラント',sub:'よつばい · お尻の外側',how:['よつばいになります。','腰を水平にしたまま、曲げたひざを横へ上げます。','下ろす。反対側も。'],cues:['腰は水平','おなかはハグ','ゆっくりなめらかに'],reg:'小さく上げる。',prog:'上で小さく円を描く。'}});
/* ======= core (diastasis-aware) ======= */
add('co_birddog',{c:'core',lvl:1,secs:45,tempo:4,sides:'LR',a:{t:1,p:[1,40],v:4,c:6},
 pose:{kf:[q({}),q({a:[175,180,0,0],l:[0,-90,-95,-95],ft:[-90,-95]})],props:['mat'],dur:4},
 en:{n:'Bird Dog',sub:'Back and deep core stability',how:['On all fours, hands under shoulders, knees under hips.','Breathe out, hug the belly in and slide one leg back, then reach the opposite arm forward.','Return slowly. Switch.'],cues:['Hips stay level, like a tray on your back','Reach long, not high','No belly sagging'],reg:'Only the leg slide, hands down.',prog:'Hold 3 s, then sweep elbow to knee.'},
 ja:{n:'バードドッグ',sub:'背中と体幹の安定',how:['よつばいで、手は肩の下、ひざは腰の下。','はきながらおなかをハグし、片脚を後ろへのばし、反対の腕を前へ。','ゆっくり戻る。反対側も。'],cues:['背中にトレイをのせたように水平','高くより遠くへ','おなかを落とさない'],reg:'脚をすべらせるだけ。',prog:'3秒キープしてひじとひざを寄せる。'}});
add('co_sideplank',{c:'core',lvl:2,secs:30,tempo:0,sides:'LR',a:{t:1,p:[1,30],v:8,c:10},
 pose:{kf:[f({t:-62,hd:30,a:[0,90,170,180],l:[-50,-90,50,90]}),f({t:-58,hd:30,a:[0,90,170,180],l:[-50,-90,50,90],lift:-3})],props:['mat'],dur:4},
 en:{n:'Knee Side Plank',sub:'Side core and hips',how:['Lie on your side propped on your forearm, knees bent behind you.','Breathe out and lift the hips so you are in a line from knees to head.','Hold, breathing. Lower and switch.'],cues:['Elbow under the shoulder','Hips forward, not back','Keep breathing'],reg:'Hips stay down, just lift the top arm.',prog:'Lift the top leg slightly.'},
 ja:{n:'ひざつきサイドプランク',sub:'体側とお尻',how:['横向きでひじをつき、ひざを後ろへ曲げます。','はきながら腰を上げ、ひざから頭まで一直線に。','呼吸しながらキープ。下ろして反対側。'],cues:['ひじは肩の下','腰は前へ、後ろに引かない','呼吸を続ける'],reg:'腰は下ろしたまま腕だけ上げる。',prog:'上の脚を少し上げる。'}});
add('co_inclplank',{c:'core',lvl:1,secs:30,tempo:0,a:{t:1,p:[1,40],v:6,c:8},
 pose:{kf:[s({t:55,hd:-10,a:[100,100,100,100],l:[-30,-30,-30,-30],ft:[60,60]}),s({t:56,hd:-10,a:[100,100,100,100],l:[-30,-30,-30,-30],ft:[60,60]})],props:['counter'],wallx:172,dur:5},
 en:{n:'Incline Plank',sub:'Hands on a counter · belly-friendly',how:['Hands on a kitchen counter, step back until your body is a straight line.','Hug the belly in gently and breathe.','Hold, then walk back in.'],cues:['Straight line, head to heels','Watch your belly: no doming','Higher counter = easier'],reg:'Hands on a wall.',prog:'Lower surface (sofa arm), ttc/later postpartum.'},
 ja:{n:'インクラインプランク',sub:'台に手をついて · おなかにやさしい',how:['キッチン台に手をつき、体が一直線になるまで足を後ろへ。','おなかを軽くハグして呼吸。','キープして、歩いて戻る。'],cues:['頭からかかとまで一直線','おなかがとがらないか確認','台が高いほど楽'],reg:'壁に手をつく。',prog:'低い台（ソファのひじ掛け）で。'}});
add('co_plankknee',{c:'core',lvl:2,secs:30,tempo:0,a:{t:1,p:[1,13],v:10,c:12},
 pose:{kf:[s({t:80,hd:-15,a:[0,90,0,90],l:[-55,-90,-55,-90],ft:[-90,-90]}),s({t:80,hd:-15,a:[0,90,0,90],l:[-55,-90,-55,-90],ft:[-90,-90]})],props:['mat'],dur:5,groundFirst:1},
 en:{n:'Forearm Plank on Knees',sub:'Front core',how:['Forearms on the floor, elbows under shoulders, knees down.','Lift the hips into a line from knees to head.','Hold, breathing. Watch for doming of the belly.'],cues:['Hug the belly in','Do not hold your breath','Stop if the belly cones'],reg:'Incline plank on a counter.',prog:'Full plank on toes (pre-pregnancy only).'},
 ja:{n:'ひざつき前腕プランク',sub:'おなかの前側',how:['前腕を床につけ、ひじは肩の下、ひざをつきます。','ひざから頭まで一直線に腰を上げます。','呼吸しながらキープ。おなかがとがらないか注意。'],cues:['おなかをハグ','息を止めない','おなかがとがったら中止'],reg:'台でインクラインプランク。',prog:'つま先でフルプランク（妊娠前のみ）。'}});
add('co_deadbug',{c:'core',lvl:2,secs:40,tempo:4,sides:'LR',sup:1,alt:'co_birddog',a:{t:1,p:[1,13],v:6,c:8},
 pose:{kf:[s({t:-90,a:[180,180,180,180],l:[180,-90,180,-90],ft:[180,180]}),s({t:-90,a:[180,180,-60,-80],l:[180,-90,95,95],ft:[180,170]})],props:['mat'],dur:4,groundFirst:1},
 en:{n:'Dead Bug',sub:'Deep core control',how:['Lie on your back, arms up, knees bent over hips.','Breathe out, hug the belly and slowly lower one leg toward the floor (and the opposite arm back).','Return and switch. Back stays gently down.'],cues:['Low back stays gentle on the floor','Move slowly','No belly doming'],reg:'Heel taps with feet starting on the floor.',prog:'Straighter leg.'},
 ja:{n:'デッドバグ',sub:'体幹のコントロール',how:['あおむけで腕を上へ、ひざを腰の上で曲げます。','はきながらおなかをハグし、片脚をゆっくり床へ近づけます（反対の腕は頭の方へ）。','戻して反対側。腰はやさしく床に。'],cues:['腰は床にやさしくつける','ゆっくり動く','おなかがとがらない'],reg:'足を床から始めるヒールタップ。',prog:'脚をのばしぎみに。'}});
add('co_heelslide',{c:'core',lvl:1,secs:40,tempo:4,sides:'LR',sup:1,alt:'ta_hug',a:{t:1,p:[1,13],v:1,c:3},
 pose:{kf:[s(SUP),s({t:-90,a:[80,90,80,90],l:[145,30,100,82]})],props:['mat'],dur:4},
 en:{n:'Heel Slides',sub:'Gentle deep-core starter (great early postpartum)',how:['Lie on your back, knees bent.','Breathe out, connect the pelvic floor and deep belly, and slide one heel away along the floor.','Breathe in and slide it back. Alternate.'],cues:['Pelvis stays still','Exhale as the leg slides out','Gentle 30% effort'],reg:'Smaller slide.',prog:'Hover the heel just above the floor.'},
 ja:{n:'ヒールスライド',sub:'やさしい体幹の入門（産後早期にも◎）',how:['あおむけでひざを立てます。','はきながら骨盤底とおなかの奥をつなげ、片方のかかとを床にすべらせて遠ざけます。','すいながら戻す。交互に。'],cues:['骨盤は動かさない','脚を出すときにはく','3割のやさしい力'],reg:'小さくすべらせる。',prog:'かかとを床から少し浮かせる。'}});
add('co_toetap',{c:'core',lvl:2,secs:40,tempo:4,sides:'LR',sup:1,alt:'co_birddog',a:{t:1,p:[1,13],v:4,c:6},
 pose:{kf:[s({t:-90,a:[80,90,80,90],l:[180,-90,180,-90],ft:[180,180]}),s({t:-90,a:[80,90,80,90],l:[180,-90,135,45],ft:[180,120]})],props:['mat'],dur:4,groundFirst:1},
 en:{n:'Toe Taps',sub:'Tabletop legs, one toe down',how:['Lie on your back with knees bent over your hips (tabletop).','Breathe out and slowly tap one toe to the floor.','Return and switch.'],cues:['Belly stays flat, no doming','Low back stays quiet','Slow is strong'],reg:'One leg in tabletop, other foot down.',prog:'Tap further away.'},
 ja:{n:'トゥタップ',sub:'テーブルトップから片足ずつ床へ',how:['あおむけでひざを腰の上で曲げます（テーブルトップ）。','はきながらゆっくり片方のつま先を床につけます。','戻して反対側。'],cues:['おなかは平らに、とがらない','腰は静かに','ゆっくりが強い'],reg:'片脚だけテーブルトップ。',prog:'つま先を遠くにタップ。'}});
add('co_quadlift',{c:'core',lvl:1,secs:40,tempo:5,a:{t:1,p:[1,40],v:2,c:4},
 pose:{kf:[q({}),q({t:72,hd:-26})],props:['mat'],dur:5,breath:1},
 en:{n:'All-Fours Baby Hug',sub:'Deep core in four-point kneeling',how:['On all fours, let the belly relax down as you breathe in.','Breathe out and gently lift the belly toward your spine, like lifting a hammock.','Hold 3 s, breathe, release.'],cues:['Back stays still','Lift the belly, not the back','Friendly for every stage, including pregnancy'],reg:'Do it seated.',prog:'Hold 10 s with normal breathing.'},
 ja:{n:'よつばいベビーハグ',sub:'よつばいで体幹の奥',how:['よつばいで、すいながらおなかをゆるめます。','はきながら、ハンモックを持ち上げるようにおなかを背骨へ引き寄せます。','3秒キープして呼吸、ゆるめる。'],cues:['背中は動かさない','背中ではなくおなかを上げる','妊娠中も含め、どの時期にもぴったり'],reg:'座って行う。',prog:'普通に呼吸しながら10秒。'}});
add('co_march',{c:'core',lvl:1,secs:40,tempo:3,a:{t:1,p:[1,42],v:1,c:3},
 pose:{kf:[s({l:[90,-10,90,-10],a:[20,60,20,60]}),s({l:[120,20,90,-10],a:[20,60,20,60]})],props:['ball'],dur:2.5,ballx:-3},
 en:{n:'Seated March',sub:'On a chair or ball · balance and core',how:['Sit tall on a chair or ball, feet flat.','Lift one foot a little off the floor, then the other.','Keep your body tall and still.'],cues:['Tall and steady','Small lifts','Breathe out as you lift'],reg:'On a chair, holding the seat.',prog:'Hold each lift for 3 s.'},
 ja:{n:'座ってマーチ',sub:'椅子かボールで · バランスと体幹',how:['椅子かボールに背すじをのばして座り、足は床に。','片足を少し浮かせ、次は反対の足。','上半身はまっすぐ静かに。'],cues:['まっすぐ安定','小さく上げる','上げるときにはく'],reg:'椅子で座面をつかんで。',prog:'各3秒キープ。'}});
add('co_bear',{c:'core',lvl:3,secs:30,tempo:0,a:{t:1,p:null,v:12,c:12},
 pose:{kf:[q({}),q({l:[0,-90,0,-90],lift:-4})],props:['mat'],dur:4,groundFirst:1},
 en:{n:'Bear Hover',sub:'Knees float an inch',how:['On all fours, tuck the toes.','Breathe out and float the knees about 2 cm off the floor.','Hold, breathing. Lower gently.'],cues:['Back flat as a table','No belly doming','Short holds are fine'],reg:'Bird dog instead.',prog:'Tap one shoulder at a time.'},
 ja:{n:'ベア・ホバー',sub:'ひざを少し浮かせる',how:['よつばいでつま先を立てます。','はきながら、ひざを床から2cmほど浮かせます。','呼吸しながらキープ。やさしく下ろす。'],cues:['背中はテーブルのように平ら','おなかがとがらない','短いキープでOK'],reg:'バードドッグにする。',prog:'片手ずつ肩タッチ。'}});
add('co_sbreathe',{c:'core',lvl:1,secs:45,tempo:6,a:{t:null,p:null,v:0,c:1},
 pose:{kf:[s(SUP),s(Object.assign({},SUP))],props:['mat'],dur:6,breath:1,face:'closed'},
 en:{n:'Lying Belly Breath + Hug',sub:'First days after birth',how:['Lie on your back with knees bent and a pillow under your head.','Breathe in and let the belly rise.','Breathe out, gently lift the pelvic floor and hug the belly in. Relax.'],cues:['Gentle, just reconnecting','Support a C-section scar with a pillow','Stop if it hurts'],reg:'Do it on your side.',prog:'Add a 3 s hold.'},
 ja:{n:'あおむけ腹式呼吸＋ハグ',sub:'産後すぐの日々に',how:['ひざを立ててあおむけ、頭の下に枕。','すっておなかをふくらませます。','はきながら骨盤底をそっと引き上げ、おなかをハグ。ゆるめる。'],cues:['やさしく、つながりを取り戻すだけ','帝王切開の傷は枕で支える','痛ければ中止'],reg:'横向きで行う。',prog:'3秒キープを加える。'}});
/* ======= upper body ======= */
add('up_wallpush',{c:'up',lvl:1,secs:40,tempo:4,a:{t:1,p:[1,42],v:2,c:4},
 pose:{kf:[s({t:22,a:[92,92,92,92],l:[-8,-8,-8,-8],ft:[90,90]}),s({t:34,a:[50,140,50,140],l:[-8,-8,-8,-8],ft:[90,90]})],props:['wall'],wallx:172,dur:4,groundFirst:1},
 en:{n:'Wall Push-Up',sub:'Chest and arms, all trimesters',how:['Hands on a wall at chest height, feet a step back.','Bend the elbows and bring your chest toward the wall.','Press back, breathing out.'],cues:['Body in a line','Elbows at 45°','Exhale as you push'],reg:'Stand closer to the wall.',prog:'Counter or knee push-ups.'},
 ja:{n:'壁腕立て',sub:'胸と腕。妊娠中いつでも',how:['胸の高さで壁に手をつき、足を一歩後ろへ。','ひじを曲げて胸を壁へ近づけます。','はきながら押し戻します。'],cues:['体は一直線','ひじは45°','押すときにはく'],reg:'壁に近く立つ。',prog:'台やひざつき腕立てへ。'}});
add('up_kneepush',{c:'up',lvl:2,secs:40,tempo:4,a:{t:1,p:[1,13],v:10,c:12},
 pose:{kf:[s({t:70,hd:-15,a:[0,0,0,0],l:[-50,-90,-50,-90],ft:[-90,-90]}),s({t:78,hd:-15,a:[-40,40,-40,40],l:[-55,-90,-55,-90],ft:[-90,-90]})],props:['mat'],dur:4,groundFirst:1},
 en:{n:'Knee Push-Up',sub:'Chest, arms and core',how:['Hands under shoulders, knees down, body in a line from knees to head.','Lower your chest toward the floor.','Press up, breathing out.'],cues:['Belly hugged, no doming','Elbows at 45°','Quality over quantity'],reg:'Wall push-ups.',prog:'Slow 3-count lower.'},
 ja:{n:'ひざつき腕立て',sub:'胸・腕・体幹',how:['手は肩の下、ひざをつき、ひざから頭まで一直線。','胸を床へ近づけます。','はきながら押し上げます。'],cues:['おなかをハグ、とがらない','ひじは45°','回数より質'],reg:'壁腕立て。',prog:'3カウントでゆっくり下ろす。'}});
add('up_row',{c:'up',lvl:1,secs:40,tempo:4,a:{t:1,p:[1,42],v:3,c:6},
 pose:{kf:[s({t:35,a:[10,10,10,10],l:[10,-10,10,-10]}),s({t:35,a:[-40,50,-40,50],l:[10,-10,10,-10]})],dur:4,hold:'bottle'},
 en:{n:'Water-Bottle Row',sub:'Upper back for baby-carrying posture',how:['Hold a water bottle in each hand. Hinge forward a little with soft knees (in pregnancy, support one hand on a counter).','Pull the bottles toward your ribs, squeezing the shoulder blades.','Lower slowly.'],cues:['Elbows brush the ribs','Shoulders down, away from the ears','Long neck'],reg:'Standing tall, squeeze only.',prog:'Heavier bottles (2 L).'},
 ja:{n:'ペットボトル・ロウ',sub:'抱っこ姿勢のための背中',how:['両手にペットボトルを持ち、ひざをゆるめて少し前へ倒れます（妊娠中は片手を台に）。','肩甲骨を寄せながらボトルを肋骨へ引きます。','ゆっくり下ろします。'],cues:['ひじは肋骨をかすめる','肩は耳から遠く','首は長く'],reg:'立ったまま寄せるだけ。',prog:'重いボトル（2L）。'}});
add('up_curl',{c:'up',lvl:1,secs:40,tempo:4,a:{t:1,p:[1,42],v:2,c:4},
 pose:{kf:[f({a:[8,4,8,4]}),f({a:[8,-160,8,-160]})],dur:3.5,hold:'bottle'},
 en:{n:'Bottle Bicep Curl',sub:'Arms for lifting baby',how:['Stand tall holding two water bottles, palms forward.','Bend the elbows and lift the bottles toward your shoulders.','Lower slowly.'],cues:['Elbows stay by your sides','No swinging','Slow on the way down'],reg:'One arm at a time.',prog:'Slower 4-count lower.'},
 ja:{n:'ボトル・アームカール',sub:'赤ちゃんを持ち上げる腕に',how:['手のひらを前に、ペットボトル2本を持ってまっすぐ立ちます。','ひじを曲げてボトルを肩へ持ち上げます。','ゆっくり下ろします。'],cues:['ひじは体の横','反動を使わない','下ろすときはゆっくり'],reg:'片腕ずつ。',prog:'4カウントでゆっくり下ろす。'}});
add('up_press',{c:'up',lvl:1,secs:40,tempo:4,a:{t:1,p:[1,42],v:3,c:6},
 pose:{kf:[f({a:[90,-170,90,-170]}),f({a:[165,180,165,180]})],dur:3.5,hold:'bottle'},
 en:{n:'Bottle Shoulder Press',sub:'Shoulders · sit if you feel wobbly',how:['Stand or sit tall with a bottle in each hand at shoulder height.','Press up overhead without arching your back.','Lower slowly.'],cues:['Ribs down','Press up and slightly back','Breathe out on the press'],reg:'One arm at a time.',prog:'Slower 4-count lower.'},
 ja:{n:'ボトル・ショルダープレス',sub:'肩 · ふらつく時は座って',how:['肩の高さでボトルを持ち、背すじをのばして立つか座ります。','腰を反らさずに頭上へ押し上げます。','ゆっくり下ろします。'],cues:['肋骨は下げる','上へ、少し後ろへ押す','押すときにはく'],reg:'片腕ずつ。',prog:'4カウントでゆっくり下ろす。'}});
add('up_fly',{c:'up',lvl:1,secs:40,tempo:4,a:{t:1,p:[1,42],v:3,c:6},
 pose:{kf:[s({t:35,a:[20,30,20,30],l:[10,-10,10,-10]}),s({t:35,a:[-60,-50,-60,-50],l:[10,-10,10,-10]})],dur:4},
 en:{n:'Reverse Fly',sub:'Back of the shoulders',how:['Hinge forward a little (or sit leaning forward in pregnancy).','With soft elbows, open the arms out to the sides.','Lower slowly.'],cues:['Squeeze the shoulder blades','Thumbs slightly up','Neck relaxed'],reg:'No bottles.',prog:'Hold 2 s at the top.'},
 ja:{n:'リバースフライ',sub:'肩の後ろ',how:['少し前へ倒れます（妊娠中は座って前傾）。','ひじを軽く曲げ、腕を横へ開きます。','ゆっくり下ろします。'],cues:['肩甲骨を寄せる','親指は少し上','首はリラックス'],reg:'ボトルなし。',prog:'上で2秒キープ。'}});
add('up_dip',{c:'up',lvl:2,secs:30,tempo:4,a:{t:1,p:[1,13],v:10,c:12},
 pose:{kf:[s({t:-5,a:[-30,-30,-30,-30],l:[90,0,90,0]}),s({t:-5,a:[-60,30,-60,30],l:[80,-10,80,-10],lift:8})],props:['chair'],dur:4,groundFirst:1},
 en:{n:'Chair Triceps Dip',sub:'Back of the arms',how:['Sit on the edge of a sturdy chair, hands beside your hips.','Slide forward and bend the elbows to lower a little.','Press back up.'],cues:['Shoulders down and back','Small range','Elbows point back'],reg:'Feet closer, bend less.',prog:'Straighter legs.'},
 ja:{n:'椅子でトライセプスディップ',sub:'二の腕',how:['しっかりした椅子の端に座り、手を腰の横に。','前へすべり出て、ひじを曲げて少し下がります。','押し上げます。'],cues:['肩は下・後ろ','小さな範囲で','ひじは後ろ向き'],reg:'足を近く、浅く。',prog:'脚をのばしぎみに。'}});
add('up_carry',{c:'up',lvl:1,secs:45,tempo:0,a:{t:null,p:null,v:0,c:2},
 pose:{kf:[s({a:[40,-170,40,-170]}),s({a:[40,-170,40,-170],t:-2})],dur:5,hold:'baby'},
 en:{n:'Baby Carry Posture',sub:'Hold baby close, stack yourself',how:['Hold baby close to your chest.','Stack ribs over hips, shoulders back and down, chin level.','Breathe and gently hug the belly. Walk around like this.'],cues:['Baby close, not on one jutting hip','Switch sides often','Squeeze before you lift'],reg:'Practise with a cushion.',prog:'Slow walks, switching sides every minute.'},
 ja:{n:'抱っこの姿勢',sub:'赤ちゃんを近くに、体をまっすぐ',how:['赤ちゃんを胸の近くで抱きます。','肋骨を腰の上に重ね、肩は後ろ下へ、あごは水平。','呼吸しておなかを軽くハグ。このまま歩きます。'],cues:['片方の腰につき出さない','左右をこまめにかえる','持ち上げる前に締める'],reg:'クッションで練習。',prog:'1分ごとに左右をかえてゆっくり歩く。'}});
add('up_lift',{c:'str',lvl:1,secs:45,tempo:5,a:{t:null,p:null,v:2,c:4},
 pose:{kf:[s({t:40,a:[40,60,40,60],l:[80,-20,80,-20]}),s({a:[30,-160,30,-160]})],dur:5,hold:'baby'},
 en:{n:'Floor-to-Arms Baby Lift',sub:'Squat, hug, then stand',how:['Squat or kneel close to baby, back long.','Squeeze the pelvic floor, scoop baby in close to your chest.','Breathe out as you stand using your legs.'],cues:['Baby close before you lift','Legs do the work','Exhale on the effort'],reg:'Practise with a cushion or bag of rice.',prog:'From half-kneeling.'},
 ja:{n:'床から抱き上げる',sub:'しゃがんで、抱き寄せて、立つ',how:['赤ちゃんの近くでしゃがむかひざをつき、背中を長く。','骨盤底を締め、赤ちゃんを胸へ抱き寄せます。','はきながら脚の力で立ちます。'],cues:['持ち上げる前に体に寄せる','脚で持ち上げる','力を出すときにはく'],reg:'クッションやお米の袋で練習。',prog:'片ひざ立ちから。'}});
/* ======= cardio (talk test) ======= */
add('ca_march',{c:'cardio',lvl:1,secs:60,tempo:1,a:{t:1,p:[1,42],v:0,c:2},
 pose:{kf:[s({a:[40,90,-30,-10],l:[60,-10,0,0]}),s({a:[-30,-10,40,90],l:[0,0,60,-10]})],dur:1.2},
 en:{n:'March in Place',sub:'Talk-test pace',how:['March on the spot, swinging your arms.','Keep a pace where you can still talk in full sentences.','Lift the knees as high as is comfortable.'],cues:['You should be able to chat','Tall posture','Light feet'],reg:'Slower, holding a counter.',prog:'Higher knees, bigger arm swings.'},
 ja:{n:'その場で足ぶみ',sub:'会話できるペースで',how:['腕をふりながらその場で足ぶみ。','文章で話せるくらいのペースを保ちます。','楽な高さまでひざを上げます。'],cues:['おしゃべりできる強さ','姿勢はまっすぐ','足どり軽く'],reg:'台につかまってゆっくり。',prog:'ひざを高く、腕を大きく。'}});
add('ca_steptouch',{c:'cardio',lvl:1,secs:60,tempo:1.2,a:{t:1,p:[1,42],v:2,c:4},
 pose:{kf:[f({a:[40,60,12,6],l:[20,0,4,0]}),f({a:[12,6,40,60],l:[4,0,20,0]})],dur:1.4},
 en:{n:'Step Touch',sub:'Side to side, low impact',how:['Step to the side and bring the other foot in to touch.','Repeat the other way, adding arm swings.','Keep it bouncy but low impact.'],cues:['Moderate: can talk, cannot sing','Soft knees','Smile!'],reg:'Smaller steps.',prog:'Add a knee lift.'},
 ja:{n:'ステップタッチ',sub:'左右へ、低衝撃',how:['横へ一歩出て、もう一方の足をそろえてタッチ。','反対側へ、腕のふりも加えます。','弾むけれど衝撃は少なく。'],cues:['話せるけど歌えない強さ','ひざはやわらかく','笑顔で！'],reg:'小さなステップ。',prog:'ひざ上げを加える。'}});
add('ca_stepjack',{c:'cardio',lvl:1,secs:45,tempo:1.5,a:{t:1,p:[1,42],v:4,c:6},
 pose:{kf:[f({a:[12,6,12,6]}),f({a:[150,170,12,6],l:[4,0,22,0]}),f({a:[12,6,12,6]}),f({a:[12,6,150,170],l:[22,0,4,0]})],dur:3},
 en:{n:'Step Jacks',sub:'Jumping jacks without the jump',how:['Step one foot out to the side while raising the arms overhead.','Return and repeat on the other side.','Keep a steady rhythm.'],cues:['No jumping needed','Breathe rhythmically','Talk-test pace'],reg:'Arms to shoulder height only.',prog:'Faster tempo.'},
 ja:{n:'ステップジャック',sub:'跳ばないジャンピングジャック',how:['腕を頭上へ上げながら片足を横へ出します。','戻して反対側。','一定のリズムで。'],cues:['跳ばなくてOK','リズムよく呼吸','会話できるペース'],reg:'腕は肩の高さまで。',prog:'テンポを上げる。'}});
add('ca_jack',{c:'cardio',lvl:3,secs:40,tempo:1,a:{t:1,p:null,v:12,c:12},
 pose:{kf:[f({a:[12,6,12,6]}),f({a:[165,175,165,175],l:[22,0,22,0],lift:-8})],dur:0.9,groundFirst:1},
 en:{n:'Jumping Jacks',sub:'Pre-pregnancy cardio burst',how:['Jump the feet wide as the arms go overhead.','Jump back in.','Keep it light and springy.'],cues:['Land softly','Only if there is no leaking or heaviness','Breathe'],reg:'Step jacks.',prog:'Add 10 s more.'},
 warn:{en:'Not during pregnancy. After birth, only from 12 weeks and with no leaking, heaviness or pain.',ja:'妊娠中は行いません。産後は12週以降、尿もれ・重い感じ・痛みがない場合のみ。'},
 ja:{n:'ジャンピングジャック',sub:'妊娠前の有酸素ブースト',how:['腕を頭上へ上げながら足を開いてジャンプ。','ジャンプして閉じます。','軽く弾むように。'],cues:['やわらかく着地','尿もれ・重い感じがなければ','呼吸する'],reg:'ステップジャック。',prog:'10秒のばす。'}});
add('ca_squatreach',{c:'cardio',lvl:2,secs:45,tempo:2.5,a:{t:1,p:[1,13],v:8,c:10},
 pose:{kf:[s({t:35,a:[60,60,60,60],l:[75,-15,75,-15]}),s({a:[175,180,175,180],ft:[150,150]})],dur:2.5},
 en:{n:'Squat to Reach',sub:'Full-body warm cardio',how:['Squat down with arms forward.','Stand and reach up tall onto your toes.','Keep moving in a smooth rhythm.'],cues:['Exhale on the reach','Knees follow toes','Moderate effort'],reg:'Half squat, heels down.',prog:'Faster rhythm.'},
 ja:{n:'スクワット＆リーチ',sub:'全身の有酸素',how:['腕を前に出してしゃがみます。','立ち上がってつま先立ちで上へのびます。','なめらかなリズムで続けます。'],cues:['のびるときにはく','ひざはつま先の向き','ややきつい程度'],reg:'浅く、かかとは床。',prog:'テンポを上げる。'}});
add('ca_walk',{c:'cardio',lvl:1,secs:120,tempo:1,a:{t:1,p:[1,42],v:0,c:1},
 pose:{kf:[s({a:[30,60,-30,-10],l:[25,-5,-20,-20],ft:[90,70]}),s({a:[-30,-10,30,60],l:[-20,-20,25,-5],ft:[70,90]})],dur:1.1},
 en:{n:'Brisk Walk (or Stroller Walk)',sub:'Indoors or out · talk-test pace',how:['Walk at a brisk pace indoors, or tap Done and head out for a walk (with the stroller after birth).','You should be able to talk, but not sing.','Build up to 150 minutes across the week.'],cues:['Can talk, cannot sing','Swing the arms','Drink water'],reg:'Slower, shorter walk.',prog:'Add gentle hills.'},
 ja:{n:'早歩き（ベビーカーさんぽ）',sub:'室内でも外でも · 会話できるペースで',how:['室内で早歩き、または「完了」を押して散歩へ（産後はベビーカーで）。','話せるけれど歌えないくらいのペース。','1週間で合計150分をめざします。'],cues:['話せるけど歌えない','腕をふる','水分補給'],reg:'ゆっくり短めに。',prog:'ゆるやかな坂を加える。'}});
})();
