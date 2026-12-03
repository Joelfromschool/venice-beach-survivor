/* Mommy Bean exercise library part 1 (original wording; handbook moves redrawn as original art).
   a = availability: t = trying to conceive, p:[fromWk,toWk] pregnant, v/c = postpartum min weeks (vaginal / C-section)
   sup = lies flat on the back (pregnancy: swap to alt from week 16) */
(function(){
"use strict";
var X=window.MB_X=window.MB_X||{};
function s(o){return Object.assign({v:'s',t:0,hd:0,a:[8,14,-6,4],l:[0,0,0,0],ft:[90,90]},o||{})}
function f(o){return Object.assign({v:'f',t:0,hd:0,a:[12,6,12,6],l:[4,0,4,0],ft:[90,90]},o||{})}
var CROSS={l:[72,-108,72,-108]},CHAIR={l:[90,0,90,0]},SUP={t:-90,a:[80,90,80,90],l:[145,30,145,30]},QUAD={t:74,hd:-20,a:[0,0,0,0],l:[0,-90,0,-90],ft:[-90,-90]};
window.MB_POSE={s:s,f:f,CROSS:CROSS,CHAIR:CHAIR,SUP:SUP,QUAD:QUAD};
function add(id,o){X[id]=o;o.id=id}
/* ================= handbook moves (母子健康手帳 ママパパ学級) ================= */
add('hb_shoulder',{c:'mob',hb:1,lvl:1,secs:40,tempo:5,a:{t:1,p:[1,42],v:0,c:0},
 pose:{kf:[f(Object.assign({a:[80,-160,80,-160]},CROSS)),f(Object.assign({a:[125,-130,125,-130]},CROSS)),f(Object.assign({a:[95,-175,95,-175]},CROSS)),f(Object.assign({a:[45,-150,45,-150]},CROSS))],props:['mat'],dur:4.5},
 en:{n:'Shoulder Circles',sub:'Seated cross-legged · elbows draw big circles',how:['Sit cross-legged and rest your fingertips on your shoulders.','Draw slow, big circles with your elbows: out and back for 4 breaths.','Take one breath, then circle the other way.'],cues:['Elbows draw the biggest circle you can','Breathe out as the elbows come down','Neck stays long and soft'],reg:'Sit on a chair if cross-legged is uncomfortable.',prog:'Add a 2-second pause at the top of each circle.'},
 ja:{n:'肩まわし',sub:'あぐらで · ひじで大きな円をえがく',how:['あぐらで座り、指先を肩にのせます。','ひじで大きな円をえがくように、外まわしを4呼吸。','ひと呼吸してから、内まわしにします。'],cues:['ひじでできるだけ大きな円を','ひじが下がるときに息をはく','首は長く、力をぬいて'],reg:'あぐらがつらければ椅子に座ってOK。',prog:'円のいちばん上で2秒止める。'}});
add('hb_neck',{c:'mob',hb:1,lvl:1,secs:40,tempo:8,a:{t:1,p:[1,42],v:0,c:0},
 pose:{kf:[s(Object.assign({hd:0,a:[20,60,20,60]},CHAIR)),s(Object.assign({hd:32,a:[20,60,20,60]},CHAIR)),s(Object.assign({hd:0,a:[20,60,20,60]},CHAIR)),s(Object.assign({hd:-22,a:[20,60,20,60]},CHAIR))],props:['chair'],dur:6},
 en:{n:'Neck Circles',sub:'Forward, back, then slow circles',how:['Sit tall. Gently drop your chin toward your chest.','Lift and tip your head back a little, without squeezing the neck.','Roll your head slowly in a circle, then reverse. Repeat the set.'],cues:['Slow as honey, never jerky','Shoulders stay heavy','Stop if you feel dizzy'],reg:'Only forward and side tilts, no full circle.',prog:'Hold each direction for one full breath.'},
 ja:{n:'首まわし',sub:'前・後ろ、そしてゆっくり回す',how:['背すじをのばして座り、あごを胸の方へ倒します。','首をつめないように、頭を少し後ろへ倒します。','ゆっくり首を回し、次は逆回し。くり返します。'],cues:['はちみつのようにゆっくり','肩は重く下げたまま','めまいがしたらすぐ中止'],reg:'前と横に倒すだけにする。',prog:'それぞれの方向でひと呼吸キープ。'}});
add('hb_gassho',{c:'post',hb:1,lvl:1,secs:40,tempo:8,a:{t:1,p:[1,42],v:0,c:0},
 pose:{kf:[f(Object.assign({a:[22,-120,22,-120]},CROSS)),f(Object.assign({a:[30,-108,30,-108],face:'breath'},CROSS))],props:['mat'],dur:6,face:'smile'},
 en:{n:'Palm Press (Gassho)',sub:'Chest muscles · press 5 s on the out-breath',how:['Sit up tall and bring your palms together in front of your chest.','Breathe out and press the palms into each other for about 5 seconds, chest proud.','Breathe in and let go. Repeat.'],cues:['Press while breathing OUT','Chest lifts, shoulders stay down','Never hold your breath'],reg:'Press gently, about half effort.',prog:'Lift the hands to eye level while pressing.'},
 ja:{n:'合掌のポーズ',sub:'胸の筋肉 · 息をはきながら5秒押す',how:['背すじをのばして座り、胸の前で手のひらを合わせます。','息をはきながら、胸をはって5秒くらい押しあいます。','息をすって力をぬきます。くり返し。'],cues:['息をはきながら押す','胸は上へ、肩は下へ','息を止めない'],reg:'半分くらいの力でやさしく押す。',prog:'押しながら手を目の高さへ上げる。'}});
add('hb_chairback',{c:'mob',hb:1,lvl:1,secs:40,tempo:8,a:{t:1,p:[1,42],v:0,c:2},
 pose:{kf:[s(Object.assign({a:[90,90,90,90]},CHAIR)),s(Object.assign({t:28,hd:30,a:[100,100,100,100]},CHAIR))],props:['chair'],dur:7},
 en:{n:'Seated Back & Arm Stretch',sub:'On a chair · round the back 5 s, relax 3 s',how:['Sit on a chair, clasp your hands and stretch the arms straight out at shoulder height.','Reach the hands forward as your back rounds and pulls the other way. Ears between the arms. Hold about 5 s.','Relax for about 3 s. Repeat.'],cues:['Hands go forward, back goes back','Let the head hang gently','Breathe into your upper back'],reg:'Keep the arms a little lower.',prog:'Hold for 3 slow breaths.'},
 ja:{n:'椅子で背中と腕のストレッチ',sub:'椅子に座って · 背中を丸めて5秒、3秒ゆるめる',how:['椅子に座り、両手を組んで肩の高さで前へのばします。','手は前へ、背中は後ろへ引っぱりあうように丸めます。耳を腕の間に。5秒ほどキープ。','3秒ほどリラックス。くり返し。'],cues:['手は前へ、背中は後ろへ','頭は自然に下げる','背中の上に息を入れる'],reg:'腕を少し低めにする。',prog:'ゆっくり3呼吸キープ。'}});
add('hb_chairrot',{c:'mob',hb:1,lvl:1,secs:40,tempo:8,a:{t:1,p:[1,42],v:0,c:2},
 pose:{kf:[s(Object.assign({a:[90,90,90,90]},CHAIR)),s(Object.assign({t:28,hd:30,a:[96,96,96,96]},CHAIR))],props:['chair'],dur:7,label:'⟲'},
 en:{n:'Forearm Turn Stretch',sub:'Fingers laced, palms turned out',how:['Sit on a chair and lace your fingers. Turn the palms outward so the forearms rotate in.','Push the palms away, elbows straight, and let your back round. Hold about 5 s.','Relax and repeat.'],cues:['Palms face away from you','Elbows long and straight','Feel it from wrists to shoulder blades'],reg:'Do it without rounding the back.',prog:'Slowly sway the arms left and right while holding.'},
 ja:{n:'前腕まわしストレッチ',sub:'指を組み、手のひらを外へ',how:['椅子に座って両手の指を組み、手のひらを外に向けて前腕を内へまわします。','ひじをのばして手のひらを前へ押し出し、背中を丸めて5秒キープ。','リラックスしてくり返し。'],cues:['手のひらは外向き','ひじはまっすぐ長く','手首から肩甲骨までのびる'],reg:'背中は丸めずに行う。',prog:'キープ中に腕をゆっくり左右へ。'}});
add('hb_sidebend',{c:'mob',hb:1,lvl:1,secs:40,tempo:8,a:{t:1,p:[1,42],v:0,c:2},
 pose:{kf:[f({a:[140,-140,140,-140]}),f({t:-14,hd:-6,a:[140,-140,140,-140]}),f({a:[140,-140,140,-140]}),f({t:14,hd:6,a:[140,-140,140,-140]})],dur:8},
 en:{n:'Side Bend',sub:'Hands behind head · lean left, then right',how:['Stand or sit tall and lace your fingers behind your head.','Lean slowly to the left. Come back to center and relax.','Then lean slowly to the right.'],cues:['Lean sideways, not forward','Elbows wide','Hips stay level'],reg:'Hands on your hips instead.',prog:'Reach one arm overhead as you lean.'},
 ja:{n:'側腹筋の運動（体側のばし）',sub:'頭の後ろで手を組み · 左、そして右へ',how:['立つか座って背すじをのばし、頭の後ろで指を組みます。','ゆっくり左へ倒し、元に戻してリラックス。','次はゆっくり右へ倒します。'],cues:['前ではなく真横へ','ひじは大きく開く','骨盤は水平のまま'],reg:'手を腰にあてて行う。',prog:'倒しながら片腕を頭上へのばす。'}});
add('hb_pfbridge',{c:'pf',hb:1,lvl:1,secs:45,tempo:8,sup:1,alt:'pf_inc_tilt',a:{t:1,p:[1,15],v:1,c:6},
 pose:{kf:[s(SUP),s({t:-72,a:[95,90,95,90],l:[118,18,118,18]})],props:['mat'],dur:7},
 en:{n:'Pelvic Lift & Squeeze',sub:'Lying · squeeze on the in-breath, lift on the out-breath',how:['Lie on your back, knees bent, feet flat and back flat on the floor. Palms down by your sides.','With your back on the floor, squeeze the pelvic floor (as if holding in wind) and breathe in.','Breathe out slowly as you lift the hips, take a breath, then lower on the next out-breath. Relax your whole body.'],cues:['Squeeze first, then lift','Lift only as high as feels easy','Relax completely between lifts'],reg:'Just the squeeze, no lift.',prog:'Hold the lift for 3 breaths.'},
 ja:{n:'腰を上げて下ろす運動',sub:'あおむけ · すいながら締め、はきながら上げる',how:['あおむけで両ひざを軽く立て、背中を床にぴったりつけます。手のひらは下にして体の横へ。','床に腰をつけたまま肛門を締めて、息をすいます。','ゆっくり息をはきながら腰を上げ、ひと呼吸。はきながら腰を下ろし、全身をリラックス。'],cues:['先に締めて、それから上げる','楽な高さまででOK','1回ごとに全身をゆるめる'],reg:'締めるだけで、腰は上げない。',prog:'上げた姿勢で3呼吸キープ。'},
 warn:{en:'From about week 16, avoid lying flat on your back. The app swaps this for an inclined version.',ja:'妊娠16週ごろからは、あおむけで長く寝る姿勢は避けます。アプリが傾斜をつけた方法に切り替えます。'}});
add('hb_squeeze',{c:'pf',hb:1,lvl:1,secs:45,tempo:6,a:{t:1,p:[1,42],v:0,c:0},
 pose:{kf:[s(Object.assign({a:[30,70,30,70]},CHAIR)),s(Object.assign({a:[30,70,30,70],lift:-2},CHAIR))],props:['chair'],dur:4,face:'smile',breath:1},
 en:{n:'Pelvic Floor Squeeze',sub:'Lying, sitting or standing · squeeze, then fully relax',how:['Sit, stand or lie with knees bent.','Gently squeeze the muscles around the back passage and bottom, as if stopping wind, and lift.','Let go completely. Squeeze and relax in a steady rhythm.'],cues:['Squeeze and lift, then fully let go','Bottom and thighs stay soft','Keep breathing'],reg:'Shorter squeezes with longer rests.',prog:'Hold each squeeze for up to 10 s.'},
 ja:{n:'肛門のひきしめ運動',sub:'寝ても座っても立ってもOK · 締めて、しっかりゆるめる',how:['ひざを立てて寝るか、座るか、立ちます。','おならをがまんするように、肛門とまわりの筋肉をキュッと締めて引き上げます。','しっかりゆるめます。一定のリズムでくり返し。'],cues:['締めて上げて、しっかりゆるめる','お尻と太ももは力をぬく','呼吸は止めない'],reg:'締める時間を短く、休みを長く。',prog:'1回10秒までキープをのばす。'}});
add('hb_toes',{c:'mob',hb:1,lvl:1,secs:40,tempo:3,a:{t:1,p:[1,42],v:0,c:0},
 pose:{kf:[s({t:-8,a:[-30,-15,-30,-15],l:[90,90,90,90],ft:[170,170]}),s({t:-8,a:[-30,-15,-30,-15],l:[90,90,90,90],ft:[105,105]})],props:['mat'],dur:3},
 en:{n:'Foot & Toe Flex-Point',sub:'Flex and spread · point and curl',how:['Sit with your legs out or feet off the floor.','Flex the ankle (toes toward you) and spread the toes wide.','Point the ankle away and gently curl the toes. Keep alternating.'],cues:['Spread on the flex, curl on the point','Slow and full range','Great for swelling and cramps'],reg:'Smaller range, one foot at a time.',prog:'Add ankle circles after every 5.'},
 ja:{n:'足指を曲げてのばす運動',sub:'曲げて開く · のばして閉じる',how:['足を前に出して座ります。','足首を曲げて（つま先を手前へ）、足の指を開きます。','足首をのばしながら、指を閉じます。交互にくり返し。'],cues:['曲げて開く、のばして閉じる','ゆっくり大きく','むくみやこむら返りに'],reg:'片足ずつ、小さな動きで。',prog:'5回ごとに足首まわしを加える。'}});
add('hb_arch',{c:'relax',hb:1,lvl:1,secs:60,tempo:0,sides:'LR',a:{t:1,p:[1,42],v:0,c:0},
 pose:{kf:[s({t:15,hd:25,a:[20,45,15,50],l:[155,10,90,90],ft:[100,170]}),s({t:19,hd:25,a:[22,40,17,45],l:[155,10,90,90],ft:[100,170]})],props:['mat'],dur:2.4},
 en:{n:'Arch Massage (Tsuchifumazu)',sub:'Thumb pressure on the arch',how:['Sit and bring one foot onto the opposite thigh or a cushion.','Press the arch of the foot with your thumbs, working from heel to toes.','Press, hold a moment, release. Then the other foot.'],cues:['Firm but comfortable','Breathe slowly','Skip any sore or swollen spot'],reg:'Roll the arch on a soft ball while seated.',prog:'Add slow thumb circles along the arch.'},
 ja:{n:'土踏まずのマッサージ',sub:'親指で土踏まずを指圧',how:['座って片足を反対の太ももかクッションにのせます。','両手の親指で土踏まずを、かかとからつま先へ押していきます。','押して少しキープ、ゆるめる。反対の足も。'],cues:['気持ちいい強さで','ゆっくり呼吸','痛い所・腫れた所はさける'],reg:'座ってやわらかいボールで転がす。',prog:'土踏まずにそって親指で小さな円を。'}});
/* ================= breathing & pelvic floor ================= */
add('br_360',{c:'breath',lvl:1,secs:60,tempo:6,a:{t:1,p:[1,42],v:0,c:0},
 pose:{kf:[f(Object.assign({a:[20,-60,20,-60]},CROSS)),f(Object.assign({a:[27,-50,27,-50],face:'breath'},CROSS))],props:['mat'],dur:6,breath:1,face:'closed'},
 en:{n:'360° Belly Breathing',sub:'Ribs widen in, soften out',how:['Sit tall with hands around your lower ribs.','Breathe in through the nose: feel the ribs widen to the sides and back.','Breathe out slowly through soft lips, ribs gently closing.'],cues:['In for 4, out for 6','Ribs open like an umbrella','Shoulders stay quiet'],reg:'Lie on your side or lean back on pillows.',prog:'Lengthen the out-breath to 8 counts.'},
 ja:{n:'360°腹式呼吸',sub:'すって肋骨が広がり、はいてゆるむ',how:['背すじをのばして座り、両手を肋骨の下にそえます。','鼻からすって、肋骨が横と背中へ広がるのを感じます。','やわらかい口からゆっくりはき、肋骨を閉じます。'],cues:['4つですって、6つではく','肋骨は傘のように開く','肩は動かさない'],reg:'横向きか、クッションにもたれて。',prog:'はく息を8カウントにのばす。'}});
add('br_connect',{c:'breath',lvl:1,secs:60,tempo:6,a:{t:1,p:[1,42],v:0,c:0},
 pose:{kf:[s(Object.assign({a:[30,120,30,120]},CHAIR)),s(Object.assign({a:[30,120,30,120]},CHAIR))],props:['chair'],dur:6,breath:1,face:'closed'},
 en:{n:'Connection Breath',sub:'Pelvic floor + deep tummy on the out-breath',how:['Sit tall, hands on your lower belly.','Breathe in and let the belly and pelvic floor soften.','Breathe out: gently lift the pelvic floor and hug baby/belly in toward your spine (30% effort).'],cues:['Exhale, lift and hug','Inhale, let it all go','Gentle, never bracing hard'],reg:'Just the breathing, no squeeze.',prog:'Keep the gentle hug through 3 breaths.'},
 ja:{n:'つながる呼吸',sub:'はく息で骨盤底筋とおなかの奥を',how:['背すじをのばして座り、手を下腹にあてます。','すいながら、おなかと骨盤底をゆるめます。','はきながら骨盤底をそっと引き上げ、おなか（赤ちゃん）を背骨の方へだきよせます（3割の力）。'],cues:['はいて、上げて、だきよせる','すって、全部ゆるめる','やさしく、強くふんばらない'],reg:'呼吸だけで、締めない。',prog:'やさしい引き上げを3呼吸つづける。'}});
add('br_labor',{c:'birth',lvl:1,secs:60,tempo:8,a:{t:1,p:[20,42],v:null,c:null},
 pose:{kf:[f(Object.assign({a:[25,-120,25,-120]},CROSS)),f(Object.assign({a:[25,-120,25,-120]},CROSS))],props:['mat'],dur:8,breath:1,face:'closed'},
 en:{n:'Long Exhale Breathing',sub:'Birth-prep calm breath',how:['Sit comfortably, eyes soft or closed.','Breathe in through the nose for 4.','Breathe out slowly, like fogging a mirror, for 6 to 8, letting the jaw, shoulders and pelvic floor melt.'],cues:['Soft jaw, soft bottom','Out-breath longer than in-breath','Picture a wave rising and falling'],reg:'In 3, out 5.',prog:'Add a low "ahh" hum on the out-breath.'},
 ja:{n:'長くはく呼吸',sub:'お産にそなえるリラックス呼吸',how:['楽に座り、目をとじるかぼんやりと。','鼻から4カウントですいます。','鏡をくもらせるように6〜8カウントでゆっくりはき、あご・肩・骨盤底をとかします。'],cues:['あごもお尻もゆるめる','はく息をすう息より長く','波が上がって下がるイメージ'],reg:'3ですって5ではく。',prog:'はく息で低く「あー」と声を出す。'}});
add('pf_long',{c:'pf',lvl:1,secs:60,tempo:12,a:{t:1,p:[1,42],v:0,c:0},
 pose:{kf:[s(Object.assign({a:[30,70,30,70]},CHAIR)),s(Object.assign({a:[30,70,30,70]},CHAIR))],props:['chair'],dur:6,breath:1},
 en:{n:'Pelvic Floor Long Holds',sub:'Squeeze-lift-hold up to 10 s',how:['Sit tall with weight on your sit bones.','Squeeze and lift the pelvic floor (front and back passages) and hold, breathing normally.','Fully release for as long as you held. Repeat.'],cues:['Lift up and in, like a lift going up','Hold, keep breathing','Release is as important as the squeeze'],reg:'Hold 3 s, rest 6 s.',prog:'Hold 10 s for 10 reps.'},
 ja:{n:'骨盤底筋ロングキープ',sub:'締めて上げて最大10秒',how:['坐骨に体重をのせて背すじをのばして座ります。','骨盤底（前と後ろ）を締めて引き上げ、普通に呼吸しながらキープ。','キープした時間と同じだけしっかりゆるめます。'],cues:['エレベーターのように上へ','キープ中も呼吸','ゆるめることも大事'],reg:'3秒キープ、6秒休む。',prog:'10秒キープを10回。'}});
add('pf_quick',{c:'pf',lvl:1,secs:30,tempo:2,a:{t:1,p:[1,42],v:0,c:0},
 pose:{kf:[s(Object.assign({a:[30,70,30,70]},CHAIR)),s(Object.assign({a:[30,70,30,70],lift:-1.5},CHAIR))],props:['chair'],dur:1.2},
 en:{n:'Quick Flicks',sub:'Fast squeeze, full release',how:['Sit or stand tall.','Squeeze and lift the pelvic floor quickly, then let go straight away.','Repeat in a steady rhythm.'],cues:['Quick up, full down','Bottom stays relaxed','Helps with coughs and sneezes'],reg:'5 flicks, rest, 5 more.',prog:'10 flicks in a row, 3 sets.'},
 ja:{n:'クイック・フリック',sub:'すばやく締めて、しっかりゆるめる',how:['座るか立って背すじをのばします。','骨盤底をすばやく締めて上げ、すぐにゆるめます。','一定のリズムでくり返し。'],cues:['すばやく上げて、しっかり下ろす','お尻は力をぬく','せき・くしゃみ対策に'],reg:'5回、休んで5回。',prog:'10回連続を3セット。'}});
add('pf_relax',{c:'pf',lvl:1,secs:60,tempo:8,a:{t:1,p:[1,42],v:0,c:0},
 pose:{kf:[f(Object.assign({a:[20,-140,20,-140]},{l:[60,-150,60,-150]})),f(Object.assign({a:[20,-140,20,-140]},{l:[64,-150,64,-150]}))],props:['mat'],dur:8,breath:1,face:'closed'},
 en:{n:'Pelvic Floor Release',sub:'Let it drop and soften',how:['Sit in a comfy wide position or on a cushion.','Breathe in deeply and imagine the pelvic floor gently dropping and widening like a flower opening.','Breathe out without squeezing. Just soften.'],cues:['Soft belly, soft jaw, soft bottom','Imagine the sit bones widening','No pushing, just letting go'],reg:'Lie on your side with a pillow between the knees.',prog:'Hold the soft drop for 3 breaths.'},
 ja:{n:'骨盤底のリリース',sub:'ゆるめて、下ろす',how:['楽な広い姿勢か、クッションに座ります。','深くすって、骨盤底が花がひらくように下がって広がるのをイメージ。','締めずにはきます。ただゆるめるだけ。'],cues:['おなか・あご・お尻をやわらかく','坐骨が広がるイメージ','いきまない、ただゆるめる'],reg:'ひざの間に枕をはさんで横向きで。',prog:'ゆるんだ状態を3呼吸キープ。'}});
add('pf_knack',{c:'pf',lvl:1,secs:40,tempo:5,a:{t:1,p:[1,42],v:0,c:1},
 pose:{kf:[s({a:[20,40,20,40]}),s({t:12,a:[20,40,20,40]})],dur:3},
 en:{n:'The Knack',sub:'Squeeze before you cough, sneeze or lift',how:['Stand tall.','Squeeze and lift the pelvic floor first.','Then do a pretend cough, laugh or lift while keeping the squeeze. Relax.'],cues:['Squeeze first, then cough','Make it a habit before lifting baby','Breathe out on effort'],reg:'Practise seated.',prog:'Use it before every real lift today.'},
 ja:{n:'ザ・ナック',sub:'せき・くしゃみ・持ち上げる前に締める',how:['背すじをのばして立ちます。','まず骨盤底を締めて引き上げます。','締めたまま、せき・笑い・持ち上げのまねをします。ゆるめる。'],cues:['先に締めて、それからせき','赤ちゃんを抱き上げる前のクセに','力を出すときは息をはく'],reg:'座って練習。',prog:'今日の持ち上げ動作すべてで使う。'}});
add('pf_inc_tilt',{c:'pf',lvl:1,secs:45,tempo:6,a:{t:1,p:[1,42],v:0,c:2},
 pose:{kf:[s({t:-58,hd:15,a:[60,110,60,110],l:[135,35,135,35]}),s({t:-52,hd:15,a:[60,110,60,110],l:[132,35,132,35]})],props:['wedge'],dur:5,groundFirst:1},
 en:{n:'Inclined Pelvic Tilt & Squeeze',sub:'Propped on pillows · safe all pregnancy',how:['Lean back on a wedge or 3 stacked pillows (about 45°), knees bent.','Breathe out: squeeze the pelvic floor and gently flatten your low back into the pillows.','Breathe in and relax.'],cues:['Tiny movement, big squeeze','Head and shoulders well supported','Roll to your side if you feel unwell'],reg:'Just the squeeze, no tilt.',prog:'Hold the tilt for 3 breaths.'},
 ja:{n:'傾斜での骨盤傾け＆締め',sub:'クッションにもたれて · 妊娠中ずっとOK',how:['ウェッジか重ねた枕（約45°）にもたれ、ひざを立てます。','はきながら骨盤底を締め、腰をそっと枕に押しつけます。','すいながらゆるめます。'],cues:['小さな動き、しっかり締める','頭と肩はしっかり支える','気分が悪ければ横向きに'],reg:'締めるだけで、傾けない。',prog:'傾けた状態で3呼吸。'}});
add('pf_elev',{c:'pf',lvl:2,secs:60,tempo:12,a:{t:1,p:[1,42],v:3,c:4},
 pose:{kf:[s({a:[20,40,20,40]}),s({a:[20,40,20,40],lift:-1}),s({a:[20,40,20,40],lift:-2})],dur:6,breath:1},
 en:{n:'Pelvic Floor Elevator',sub:'Lift floor 1, 2, 3, then down',how:['Stand or sit tall.','Lift the pelvic floor a little (floor 1), a bit more (floor 2), then fully (floor 3).','Lower slowly floor by floor, then fully relax.'],cues:['Smooth steps up and down','Keep breathing on every floor','Release all the way to the ground floor'],reg:'Only 2 floors.',prog:'Add a 3 s hold on the top floor.'},
 ja:{n:'骨盤底エレベーター',sub:'1階・2階・3階、そして下へ',how:['立つか座って背すじをのばします。','骨盤底を少し（1階）、もう少し（2階）、最大（3階）と上げます。','1階ずつゆっくり下げて、しっかりゆるめます。'],cues:['なめらかに上下','どの階でも呼吸','1階までしっかり戻す'],reg:'2階までにする。',prog:'3階で3秒キープ。'}});
add('br_side',{c:'breath',lvl:1,secs:60,tempo:6,a:{t:1,p:[1,42],v:0,c:0},
 pose:{kf:[f({t:-90,hd:-10,a:[-70,-40,150,110],l:[-60,-130,55,120]}),f({t:-90,hd:-10,a:[-70,-40,150,110],l:[-60,-130,55,120]})],props:['mat','pillow'],dur:6,breath:1,face:'closed'},
 en:{n:'Side-Lying Breathing',sub:'Left side, pillow between knees',how:['Lie on your left side with a pillow under your head and between your knees.','Breathe slowly into your back ribs.','Let your whole body get heavier with every out-breath.'],cues:['Breathe into the back','Heavy shoulders','Left side helps blood flow to baby'],reg:'Add a pillow under the bump.',prog:'Add the connection breath squeeze.'},
 ja:{n:'横向き呼吸',sub:'左向き、ひざの間に枕',how:['左を下にして横になり、頭とひざの間に枕を入れます。','背中の肋骨にゆっくり息を入れます。','はくたびに全身が重くなるのを感じます。'],cues:['背中に息を入れる','肩は重く','左向きは赤ちゃんへの血流にも◎'],reg:'おなかの下にも枕を。',prog:'つながる呼吸の締めを加える。'}});
add('ta_hug',{c:'core',lvl:1,secs:45,tempo:6,a:{t:1,p:[1,42],v:0,c:1},
 pose:{kf:[s(Object.assign({a:[30,120,30,120]},CHAIR)),s(Object.assign({a:[30,124,30,124]},CHAIR))],props:['chair'],dur:5,breath:1},
 en:{n:'Belly Hug',sub:'Deep tummy muscle (transversus) on the out-breath',how:['Sit tall with hands on your belly below the belly button.','Breathe in, belly relaxes.','Breathe out with a soft "shhh" and gently draw the belly in, like hugging baby. Hold 5 s, breathing.'],cues:['Gentle hug, not sucking in hard','Ribs stay soft','Pelvic floor joins in'],reg:'Hold 2 s.',prog:'Hold 10 s while breathing normally.'},
 ja:{n:'おなかのハグ',sub:'はく息でおなかの奥（腹横筋）',how:['背すじをのばして座り、おへその下に手をあてます。','すって、おなかをゆるめます。','やさしく「しーっ」とはきながら、赤ちゃんをだきしめるようにおなかを引き寄せます。呼吸しながら5秒。'],cues:['強くへこませず、やさしくハグ','肋骨はやわらかく','骨盤底もいっしょに'],reg:'2秒キープ。',prog:'普通に呼吸しながら10秒。'}});
})();
