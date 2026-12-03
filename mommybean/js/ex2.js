/* Mommy Bean exercise library part 2: mobility, posture, birth prep, relaxation */
(function(){
"use strict";
var X=window.MB_X,P=window.MB_POSE,s=P.s,f=P.f,CHAIR=P.CHAIR,SUP=P.SUP,QUAD=P.QUAD,CROSS=P.CROSS;
function add(id,o){X[id]=o;o.id=id}
function q(o){return s(Object.assign({},QUAD,o||{}))}
add('mo_catcow',{c:'mob',lvl:1,secs:45,tempo:6,a:{t:1,p:[1,42],v:2,c:4},
 pose:{kf:[q({t:70,hd:-35}),q({t:78,hd:10})],props:['mat'],dur:6},
 en:{n:'Cat-Cow',sub:'All fours · round and lengthen',how:['Hands under shoulders, knees under hips.','Breathe out: round your back, tuck the tail and let the head drop.','Breathe in: lengthen the spine, chest forward, gaze slightly ahead. In pregnancy keep the belly supported, no deep sag.'],cues:['Move one bump of the spine at a time','Breath leads the movement','Soft elbows'],reg:'Do it seated with hands on knees.',prog:'Add a slow hip circle at each end.'},
 ja:{n:'キャット＆カウ',sub:'よつばい · 丸めて、のばす',how:['手は肩の下、ひざは股関節の下。','はきながら背中を丸め、尾骨を巻きこみ頭を下げます。','すいながら背骨を長くのばし、胸を前へ。妊娠中は腰を反らしすぎない。'],cues:['背骨をひとつずつ動かす','呼吸が動きを導く','ひじはゆるめる'],reg:'椅子に座って手をひざに。',prog:'両端でゆっくり腰を回す。'}});
add('mo_thread',{c:'mob',lvl:1,secs:40,tempo:6,sides:'LR',a:{t:1,p:[1,36],v:3,c:6},
 pose:{kf:[q({}),q({t:84,hd:20,a:[0,0,25,-60]})],props:['mat'],dur:6},
 en:{n:'Thread the Needle',sub:'Upper-back twist on all fours',how:['Start on all fours.','Slide one arm under your chest, palm up, and rest that shoulder toward the floor.','Breathe, then reach that arm up to the ceiling. Switch sides.'],cues:['Twist from the upper back','Hips stay over the knees','Breathe into the stretch'],reg:'Just reach the arm to the ceiling.',prog:'Hold the threaded position for 3 breaths.'},
 ja:{n:'スレッド・ザ・ニードル',sub:'よつばいで背中上部をねじる',how:['よつばいになります。','片腕を胸の下に手のひらを上にしてすべりこませ、肩を床に近づけます。','呼吸して、その腕を天井へ。反対側も。'],cues:['背中の上からねじる','腰はひざの上','のびる所に息を入れる'],reg:'腕を天井へ上げるだけ。',prog:'通した姿勢で3呼吸。'}});
add('mo_child',{c:'relax',lvl:1,secs:45,tempo:0,a:{t:1,p:[1,42],v:2,c:6},
 pose:{kf:[s({t:112,hd:0,a:[64,68,64,68],l:[62,-90,62,-90],ft:[-90,-90]}),s({t:108,hd:0,a:[66,70,66,70],l:[62,-90,62,-90],ft:[-90,-90]})],props:['mat'],dur:6,face:'closed'},
 en:{n:"Wide-Knee Child's Pose",sub:'Rest and lengthen the back',how:['Kneel with big toes together and knees wide (room for your belly).','Sit back toward your heels and walk your hands forward.','Rest your forehead on your hands or a cushion and breathe into your back.'],cues:['Knees wide enough to be comfy','Breathe into your lower back','Cushion under the hips if needed'],reg:'Stay higher with forearms on a chair seat.',prog:'Walk the hands to one side, then the other.'},
 ja:{n:'ひざを開いたチャイルドポーズ',sub:'休んで背中をのばす',how:['親指どうしを合わせ、ひざを大きく開いて（おなかのスペース）正座します。','お尻をかかとへ引き、手を前へ歩かせます。','手かクッションにおでこをのせ、背中に呼吸を入れます。'],cues:['楽に感じるひざ幅','腰に息を入れる','お尻の下にクッションもOK'],reg:'前腕を椅子の座面にのせて高めに。',prog:'手を左右に歩かせる。'}});
add('mo_fig4',{c:'mob',lvl:1,secs:45,tempo:0,sides:'LR',a:{t:1,p:[1,42],v:2,c:4},
 pose:{kf:[s(Object.assign({a:[40,70,40,70]},{l:[100,-20,90,0]})),s({t:22,a:[50,80,50,80],l:[100,-20,90,0]})],props:['chair'],dur:6},
 en:{n:'Seated Figure-4',sub:'Hip and glute stretch on a chair',how:['Sit tall on a chair and cross one ankle over the other knee.','Keep the spine long and lean forward a little from the hips.','Breathe for 3 to 5 breaths, then switch.'],cues:['Long spine, hinge at the hips','Flexed foot protects the knee','Great for pregnancy back ache'],reg:'Ankle rests lower on the shin.',prog:'Gently press the top knee down.'},
 ja:{n:'座って4の字ストレッチ',sub:'椅子でお尻と股関節',how:['椅子に座り、片方の足首を反対のひざにのせます。','背すじをのばしたまま、股関節から少し前へ倒します。','3〜5呼吸したら反対側。'],cues:['背中は長く、股関節から倒す','足首を曲げてひざを守る','妊娠中の腰痛に◎'],reg:'足首をすねの低い位置に。',prog:'上のひざをそっと押す。'}});
add('mo_hipflex',{c:'mob',lvl:1,secs:45,tempo:0,sides:'LR',a:{t:1,p:[1,40],v:3,c:6},
 pose:{kf:[s({a:[10,10,10,10],l:[90,0,-10,-90],ft:[90,-90]}),s({hd:-4,a:[10,10,10,10],l:[96,-8,-24,-100],ft:[90,-90]})],props:['mat'],dur:6},
 en:{n:'Half-Kneeling Hip Flexor Stretch',sub:'Front of the hip',how:['Kneel on one knee (cushion under it), other foot flat in front.','Gently tuck your tail and shift forward a little until you feel the front of the back hip.','Breathe, then switch. Hold a chair for balance.'],cues:['Tuck the tail first','Tall upper body','Small shift, no low-back arch'],reg:'Do it standing in a small split stance.',prog:'Raise the arm on the kneeling side.'},
 ja:{n:'片ひざ立ち股関節ストレッチ',sub:'股関節の前側',how:['片ひざをつき（クッションを敷く）、反対の足を前に置きます。','尾骨を軽く巻きこみ、少し前へ体重を移して後ろ脚の付け根をのばします。','呼吸して反対側。椅子につかまってOK。'],cues:['まず尾骨を巻きこむ','上半身はまっすぐ','少しだけ前へ、腰を反らさない'],reg:'立って前後に足を開いて。',prog:'ひざをついた側の腕を上へ。'}});
add('mo_calf',{c:'mob',lvl:1,secs:40,tempo:0,sides:'LR',a:{t:1,p:[1,42],v:0,c:1},
 pose:{kf:[s({t:12,a:[80,80,80,80],l:[20,0,-18,-18],ft:[100,80]}),s({t:16,a:[85,85,85,85],l:[25,0,-20,-20],ft:[100,80]})],props:['wall'],wallx:178,dur:6},
 en:{n:'Wall Calf Stretch',sub:'Eases night-time leg cramps',how:['Hands on a wall, one foot back, heel down, toes forward.','Bend the front knee and lean in until the back calf stretches.','Hold, breathe, switch.'],cues:['Back heel stays down','Toes point straight ahead','Helpful for cramps in late pregnancy'],reg:'Shorter step back.',prog:'Bend the back knee a little to reach the lower calf.'},
 ja:{n:'壁でふくらはぎストレッチ',sub:'夜のこむら返りをやわらげる',how:['壁に手をつき、片足を後ろへ。かかとを床に、つま先は前へ。','前のひざを曲げ、後ろのふくらはぎがのびるまで体を傾けます。','キープして呼吸、反対側。'],cues:['後ろのかかとは床に','つま先はまっすぐ前','妊娠後期のこむら返りに'],reg:'後ろに引く足を短めに。',prog:'後ろのひざを少し曲げてふくらはぎ下部を。'}});
add('mo_ankle',{c:'mob',lvl:1,secs:40,tempo:3,sides:'LR',a:{t:1,p:[1,42],v:0,c:0},
 pose:{kf:[s({a:[40,70,40,70],l:[90,0,90,60],ft:[90,150]}),s({a:[40,70,40,70],l:[90,0,90,60],ft:[90,60]})],props:['chair'],dur:2.5},
 en:{n:'Ankle Circles',sub:'Swelling and circulation',how:['Sit and lift one foot slightly.','Draw slow circles with your toes, 5 each way.','Switch feet.'],cues:['Big slow circles','Move from the ankle, not the knee','Do it often if your feet swell'],reg:'Point and flex only.',prog:'Write the alphabet with your toes.'},
 ja:{n:'足首まわし',sub:'むくみと血行に',how:['座って片足を少し浮かせます。','つま先でゆっくり円を描き、各方向5回。','足をかえます。'],cues:['大きくゆっくり','ひざではなく足首から','むくむ時はこまめに'],reg:'曲げのばしだけ。',prog:'つま先で文字を書く。'}});
add('mo_ham',{c:'mob',lvl:1,secs:40,tempo:0,sides:'LR',a:{t:1,p:[1,42],v:1,c:2},
 pose:{kf:[s({a:[30,50,30,50],l:[90,90,90,0],ft:[170,90]}),s({t:20,a:[50,60,50,60],l:[90,90,90,0],ft:[170,90]})],props:['chair'],dur:6},
 en:{n:'Seated Hamstring Stretch',sub:'Back of the thigh, on a chair edge',how:['Sit near the front of a chair and straighten one leg, heel down, toes up.','Keep your back long and hinge forward a little from the hips.','Breathe, then switch legs.'],cues:['Long back, not a rounded one','Toes point up','Gentle pull, never pain'],reg:'Keep the knee slightly bent.',prog:'Flex the foot more toward you.'},
 ja:{n:'座ってもも裏ストレッチ',sub:'椅子の端で太ももの裏',how:['椅子の前の方に座り、片脚をのばしてかかとを床、つま先を上へ。','背中を長くしたまま、股関節から少し前へ倒します。','呼吸して脚をかえます。'],cues:['背中を丸めず長く','つま先は上へ','気持ちよく、痛みはNG'],reg:'ひざを少し曲げる。',prog:'足首をもっと手前へ曲げる。'}});
add('mo_butterfly',{c:'birth',lvl:1,secs:45,tempo:0,a:{t:1,p:[1,42],v:3,c:4},
 pose:{kf:[f({a:[25,-130,25,-130],l:[62,-150,62,-150]}),f({a:[25,-130,25,-130],l:[70,-145,70,-145]})],props:['mat'],dur:6,face:'closed'},
 en:{n:'Butterfly Stretch',sub:'Inner thighs and pelvic opening',how:['Sit tall (on a cushion if you like) with the soles of your feet together.','Let the knees fall open gently. Hold the ankles.','Breathe slowly and let the pelvic floor soften.'],cues:['Sit tall, chest open','Gravity does the work','Soft jaw, soft pelvic floor'],reg:'Feet further away from you.',prog:'Lean forward from the hips a little.'},
 ja:{n:'合せきのストレッチ',sub:'内もも・骨盤まわりをひらく',how:['足の裏を合わせて背すじをのばして座ります（クッションOK）。','ひざを自然に開き、足首を持ちます。','ゆっくり呼吸し、骨盤底をゆるめます。'],cues:['背すじをのばして胸をひらく','重力にまかせる','あごも骨盤底もゆるめる'],reg:'足を体から遠めに。',prog:'股関節から少し前へ倒す。'}});
add('mo_wrist',{c:'post',lvl:1,secs:40,tempo:0,sides:'LR',a:{t:1,p:[1,42],v:0,c:0},
 pose:{kf:[s({a:[90,90,60,100]}),s({a:[90,96,60,100]})],dur:5},
 en:{n:'Wrist & Thumb Stretch',sub:'For "mommy wrist" from holding baby',how:['Hold one arm out, palm up.','With the other hand, gently ease the fingers down and back, then palm down.','Then make a soft fist around your thumb and tilt the wrist gently toward the little finger.'],cues:['Gentle stretch, never sharp','Common with lots of baby lifting','Shake the hands out after'],reg:'Only the palm-up stretch.',prog:'Add slow wrist circles.'},
 ja:{n:'手首と親指のストレッチ',sub:'抱っこで痛む「ママ手首」に',how:['片腕を前にのばし、手のひらを上へ。','反対の手で指をやさしく下・手前へ。次は手のひらを下へ。','親指を軽くにぎりこみ、手首を小指側へそっと倒します。'],cues:['やさしく、鋭い痛みはNG','抱っこが多いと起きやすい','終わったら手をぶらぶら'],reg:'手のひら上だけ。',prog:'ゆっくり手首まわしを加える。'}});
add('mo_trap',{c:'post',lvl:1,secs:40,tempo:0,sides:'LR',a:{t:1,p:[1,42],v:0,c:0},
 pose:{kf:[f(Object.assign({a:[15,10,15,10]},CHAIR,{l:[40,0,40,0]})),f(Object.assign({hd:-26,a:[15,10,165,-120]},{l:[40,0,40,0]}))],dur:6},
 en:{n:'Upper Neck & Shoulder Stretch',sub:'Releases nursing shoulders',how:['Sit tall and hold the chair seat with one hand.','Tilt your ear toward the other shoulder.','Rest the free hand lightly on your head for a gentle stretch. Switch.'],cues:['Shoulder stays down','Light hand, no pulling','Breathe into the side of the neck'],reg:'No hand on the head.',prog:'Turn the nose slightly toward the armpit.'},
 ja:{n:'首と肩上部のストレッチ',sub:'授乳でこった肩に',how:['背すじをのばして座り、片手で座面を持ちます。','耳を反対の肩へ傾けます。','空いた手を頭に軽くのせてやさしくのばします。反対側も。'],cues:['肩は下げたまま','手は軽く、引っぱらない','首の横に息を入れる'],reg:'手をのせずに行う。',prog:'鼻を少しわきの方へ向ける。'}});
add('po_chin',{c:'post',lvl:1,secs:40,tempo:4,a:{t:1,p:[1,42],v:0,c:0},
 pose:{kf:[s(Object.assign({hd:6,a:[20,60,20,60]},CHAIR)),s(Object.assign({hd:-4,lift:0,a:[20,60,20,60]},CHAIR))],props:['chair'],dur:3},
 en:{n:'Chin Tucks',sub:'Undo phone and feeding neck',how:['Sit or stand tall, eyes level.','Glide your chin straight back, making a gentle double chin.','Hold 3 s, release. Repeat.'],cues:['Straight back, not down','Back of the neck grows long','Perfect after a feed'],reg:'Do it lying on your side.',prog:'Press the head gently back into a wall.'},
 ja:{n:'あご引き',sub:'スマホ首・授乳首のリセット',how:['目線は水平に、背すじをのばして座るか立ちます。','あごをまっすぐ後ろへ引き、軽く二重あごに。','3秒キープしてゆるめる。くり返し。'],cues:['下ではなくまっすぐ後ろ','首の後ろが長くなる','授乳のあとに最適'],reg:'横向きに寝て行う。',prog:'頭を壁にそっと押しつける。'}});
add('po_wallangel',{c:'post',lvl:1,secs:45,tempo:5,a:{t:1,p:[1,42],v:1,c:3},
 pose:{kf:[f({a:[80,-80,80,-80]}),f({a:[150,-160,150,-160]})],dur:5},
 en:{n:'Wall Angels',sub:'Open the chest, wake the upper back',how:['Stand with your back against a wall, feet a little forward.','Arms in a "goal post" shape against the wall.','Slide the arms up and down slowly, keeping ribs soft.'],cues:['Ribs stay down','Only go as high as you can keep contact','Slow and smooth'],reg:'Smaller range, away from the wall.',prog:'Pause 3 s at the top.'},
 ja:{n:'ウォール・エンジェル',sub:'胸をひらき、背中上部を目覚めさせる',how:['壁に背中をつけ、足を少し前に出して立ちます。','腕を「ゴールポスト」の形にして壁につけます。','肋骨をゆるめたまま、腕をゆっくり上下にすべらせます。'],cues:['肋骨は下げたまま','壁から離れない範囲で','ゆっくりなめらかに'],reg:'壁から離れて小さく。',prog:'上で3秒止める。'}});
add('po_squeeze',{c:'post',lvl:1,secs:40,tempo:4,a:{t:1,p:[1,42],v:0,c:1},
 pose:{kf:[s({a:[10,90,-10,90]}),s({a:[-25,70,-35,70]})],dur:3},
 en:{n:'Shoulder Blade Squeeze',sub:'Posture reset for carrying',how:['Stand or sit tall, elbows bent at your sides.','Draw the elbows back and gently squeeze your shoulder blades together and down.','Hold 3 s and release.'],cues:['Back and down, not up to the ears','Chest stays open','Do 10 every time you feed'],reg:'Smaller squeeze.',prog:'Hold water bottles and pull like a row.'},
 ja:{n:'肩甲骨よせ',sub:'抱っこ姿勢のリセット',how:['ひじを曲げて体の横へ、背すじをのばします。','ひじを後ろへ引き、肩甲骨を寄せて下げます。','3秒キープしてゆるめる。'],cues:['後ろと下へ、耳に近づけない','胸はひらいたまま','授乳ごとに10回'],reg:'小さく寄せる。',prog:'水のボトルを持ってロウのように引く。'}});
add('po_pec',{c:'post',lvl:1,secs:40,tempo:0,sides:'LR',a:{t:1,p:[1,42],v:0,c:2},
 pose:{kf:[s({a:[90,180,-6,4]}),s({t:-4,hd:-4,a:[80,170,-6,4],l:[6,0,-6,0]})],props:['wall'],wallx:150,dur:6},
 en:{n:'Doorway Chest Stretch',sub:'Opens the front of the shoulder',how:['Stand in a doorway, forearm on the frame at shoulder height.','Step gently forward and turn your chest away until you feel the front of the shoulder.','Breathe and switch.'],cues:['Elbow at shoulder height','Gentle stretch only','Tall posture, ribs down'],reg:'Elbow lower.',prog:'Try a slightly higher elbow.'},
 ja:{n:'ドアでの胸ストレッチ',sub:'肩の前側をひらく',how:['ドア枠に、肩の高さで前腕をつけます。','そっと一歩前へ出て、胸を反対に向け肩の前をのばします。','呼吸して反対側。'],cues:['ひじは肩の高さ','やさしくのばす','背すじをのばし肋骨は下げる'],reg:'ひじを低めに。',prog:'ひじを少し高めに。'}});
add('mo_openbook',{c:'mob',lvl:1,secs:45,tempo:6,sides:'LR',a:{t:1,p:[1,42],v:2,c:4},
 pose:{kf:[f({t:-90,hd:-10,a:[-90,-90,-90,-90],l:[-60,-130,-60,-130]}),f({t:-90,hd:20,a:[-90,-90,40,0],l:[-60,-130,-60,-130]})],props:['mat','pillow'],dur:6},
 en:{n:'Side-Lying Open Book',sub:'Gentle upper-back rotation',how:['Lie on your side, knees bent and stacked, arms out in front.','Breathe in and open the top arm like a book, following it with your eyes.','Breathe out and close. Keep the knees together. Switch sides.'],cues:['Knees stay stacked','Open only as far as is comfy','Breathe into the chest'],reg:'Smaller opening.',prog:'Hold the open position for 2 breaths.'},
 ja:{n:'横向きオープンブック',sub:'背中上部のやさしいねじり',how:['ひざを曲げて重ね、横向きで腕を前へのばします。','すいながら上の腕を本をひらくように開き、目で追います。','はきながら閉じます。ひざはそろえたまま。反対側も。'],cues:['ひざは重ねたまま','気持ちいい範囲で','胸に息を入れる'],reg:'小さく開く。',prog:'開いた姿勢で2呼吸。'}});
add('mo_tiltwall',{c:'mob',lvl:1,secs:45,tempo:5,a:{t:1,p:[1,42],v:0,c:2},
 pose:{kf:[s({t:-2,a:[0,0,0,0],l:[14,-8,14,-8]}),s({t:4,a:[0,0,0,0],l:[16,-10,16,-10]})],props:['wall'],wallx:76,dur:4},
 en:{n:'Standing Pelvic Tilt',sub:'Against a wall · eases back ache',how:['Stand with your back to a wall, knees soft, feet a little forward.','Breathe out and gently flatten your low back toward the wall, tucking the tail.','Breathe in and return to neutral.'],cues:['Small rocking motion','Knees soft','Lovely in the third trimester'],reg:'Do it seated on a chair.',prog:'Add a pelvic floor lift on every tilt.'},
 ja:{n:'立って骨盤傾け',sub:'壁にそって · 腰痛をやわらげる',how:['壁を背に、ひざをゆるめ足を少し前に出して立ちます。','はきながら尾骨を巻きこみ、腰をそっと壁へ近づけます。','すいながら元に戻します。'],cues:['小さくゆらす','ひざはゆるめる','妊娠後期にもおすすめ'],reg:'椅子に座って行う。',prog:'傾けるたびに骨盤底も引き上げる。'}});
/* ======= birth ball & birth prep ======= */
add('bb_bounce',{c:'birth',lvl:1,secs:60,tempo:2,a:{t:1,p:[20,42],v:4,c:6},
 pose:{kf:[s({l:[90,-10,90,-10],a:[20,60,20,60]}),s({l:[90,-10,90,-10],a:[20,60,20,60],lift:-4})],props:['ball'],dur:1.4,ballx:-3},
 en:{n:'Ball Bounce',sub:'Birth ball · gentle bounces',how:['Sit tall on a birth ball, feet wide and flat (hips a little higher than knees).','Bounce gently, staying in contact with the ball.','Hold a table or wall nearby for safety.'],cues:['Tiny bounces','Feet wider than hips','Relaxed shoulders and jaw'],reg:'Just sit and breathe on the ball.',prog:'Add a little side-to-side sway.'},
 ja:{n:'バランスボールでバウンス',sub:'やさしく弾む',how:['バランスボールに背すじをのばして座り、足を大きく開いて床に（腰がひざより少し高く）。','ボールから離れず、やさしく弾みます。','安全のため机や壁の近くで。'],cues:['小さく弾む','足は腰幅より広く','肩とあごはゆるめる'],reg:'ボールに座って呼吸するだけ。',prog:'左右のゆれを加える。'}});
add('bb_circles',{c:'birth',lvl:1,secs:60,tempo:5,a:{t:1,p:[14,42],v:3,c:6},
 pose:{kf:[f({l:[60,-30,60,-30],a:[30,90,30,90]}),f({t:-8,l:[60,-30,60,-30],a:[30,90,30,90]}),f({l:[60,-30,60,-30],a:[30,90,30,90]}),f({t:8,l:[60,-30,60,-30],a:[30,90,30,90]})],props:['ballFront'],dur:5},
 en:{n:'Ball Hip Circles',sub:'Loosens hips and low back',how:['Sit on the ball with feet wide.','Draw slow circles with your hips, letting the ball roll under you.','5 circles one way, then the other. Try figure-eights.'],cues:['Upper body stays still','Big, slow, smooth','In late pregnancy, helps baby settle into a good position'],reg:'Side-to-side rocking only.',prog:'Figure-eights.'},
 ja:{n:'ボールで腰まわし',sub:'股関節と腰をほぐす',how:['足を大きく開いてボールに座ります。','腰でゆっくり円をえがき、ボールを転がします。','5回まわしたら逆回し。8の字もOK。'],cues:['上半身は動かさない','大きくゆっくりなめらかに','妊娠後期は赤ちゃんの良い位置づくりにも'],reg:'左右にゆらすだけ。',prog:'8の字を描く。'}});
add('bi_squat',{c:'birth',lvl:2,secs:45,tempo:0,a:{t:1,p:[30,42],v:null,c:null},
 pose:{kf:[f({a:[40,-120,40,-120],l:[100,-10,100,-10]}),f({a:[40,-120,40,-120],l:[104,-14,104,-14]})],props:['ballFront'],dur:6,ballx:0},
 en:{n:'Supported Deep Squat',sub:'Birth prep, holding a chair or partner',how:['Hold a sturdy chair or your partner, feet wide, toes out.','Lower into a comfortable deep squat (a cushion or ball under you is fine).','Breathe and let the pelvic floor soften. Come up slowly.'],cues:['Only as deep as comfy','Heels down, toes out','Breathe down and soften'],reg:'Sit on a low stool instead.',prog:'Hold up to 60 s.'},
 warn:{en:'Skip deep squats after 34 weeks if your doctor says baby is breech, or if you have pelvic girdle pain.',ja:'34週以降、逆子と言われた場合や恥骨・骨盤の痛みがある場合は深いスクワットは控えましょう。'},
 ja:{n:'支えありの深いスクワット',sub:'お産の準備。椅子かパートナーにつかまって',how:['しっかりした椅子かパートナーにつかまり、足を大きく開きつま先を外へ。','楽な範囲で深くしゃがみます（クッションやボールを下に置いてOK）。','呼吸して骨盤底をゆるめます。ゆっくり立ち上がる。'],cues:['楽な深さまで','かかとは床、つま先は外','息を下へ、ゆるめる'],reg:'低い台に座って行う。',prog:'60秒までキープ。'}});
add('bi_rock4',{c:'birth',lvl:1,secs:60,tempo:4,a:{t:1,p:[24,42],v:null,c:null},
 pose:{kf:[q({}),s(Object.assign({},QUAD,{t:76,lift:0}))],props:['mat'],dur:4,dx:-6},
 en:{n:'All-Fours Rocking',sub:'Takes pressure off the back',how:['On all fours, knees under hips.','Gently rock forward and back, or sway the hips side to side.','Let the belly relax down, breathing slowly.'],cues:['Belly soft and supported','Small rocks','Great for back ache in late pregnancy'],reg:'Lean on a ball or sofa instead.',prog:'Add slow hip circles.'},
 ja:{n:'よつばいでゆらゆら',sub:'腰の負担をとる',how:['よつばいで、ひざは腰の下。','前後にやさしくゆらすか、腰を左右にふります。','おなかの力をぬき、ゆっくり呼吸。'],cues:['おなかはやわらかく','小さくゆらす','妊娠後期の腰痛に◎'],reg:'ボールやソファにもたれて。',prog:'ゆっくり腰まわしを加える。'}});
add('bi_sway',{c:'birth',lvl:1,secs:60,tempo:3,a:{t:1,p:[14,42],v:0,c:1},
 pose:{kf:[f({t:-6,a:[30,100,30,100]}),f({t:6,a:[30,100,30,100]})],dur:3},
 en:{n:'Standing Hip Sway',sub:'Slow, soothing hip sway',how:['Stand with feet hip-width, hands on your belly or hips.','Sway your hips slowly side to side, like a slow dance.','Breathe and let the knees stay soft.'],cues:['Easy rhythm','Soft knees, soft jaw','Hum along with the music'],reg:'Hold a counter.',prog:'Add small hip circles.'},
 ja:{n:'立って腰ゆらし',sub:'ゆったり腰ゆらしでリラックス',how:['足を腰幅にして、手をおなかか腰に。','スローダンスのように腰をゆっくり左右へ。','ひざはゆるめて呼吸。'],cues:['ゆったりリズム','ひざもあごもゆるめる','音楽にあわせてハミング'],reg:'台につかまって。',prog:'小さな腰まわしを加える。'}});
/* ======= relaxation ======= */
add('rx_leftside',{c:'relax',lvl:1,secs:90,tempo:0,a:{t:1,p:[1,42],v:0,c:0},
 pose:{kf:[f({t:-90,hd:-10,a:[-70,-40,150,110],l:[-60,-130,55,120]}),f({t:-90,hd:-10,a:[-70,-40,150,110],l:[-60,-130,55,120]})],props:['mat','pillow'],dur:8,face:'closed',breath:1},
 en:{n:'Side-Lying Rest',sub:'Body scan, head to toes',how:['Lie on your left side, pillows under your head, belly and between the knees.','Breathe slowly and let each body part go heavy: face, shoulders, arms, back, hips, legs.','Stay as long as you like.'],cues:['Heavier with every breath','Unclench the jaw','You are doing great'],reg:'Recline on pillows instead.',prog:'Add the long-exhale breath.'},
 ja:{n:'横向きリラックス',sub:'頭からつま先までボディスキャン',how:['左を下に横になり、頭・おなか・ひざの間に枕を。','ゆっくり呼吸し、顔・肩・腕・背中・腰・脚の順に重くゆるめます。','好きなだけそのままで。'],cues:['ひと呼吸ごとに重く','歯を食いしばらない','よくがんばっています'],reg:'枕にもたれて半座位で。',prog:'長くはく呼吸を加える。'}});
add('rx_legsup',{c:'relax',lvl:1,secs:90,tempo:0,sup:1,alt:'rx_feetup',a:{t:1,p:[1,15],v:2,c:4},
 pose:{kf:[s({t:-90,a:[80,90,80,90],l:[175,175,175,175],ft:[110,110]}),s({t:-90,a:[80,90,80,90],l:[175,175,175,175],ft:[110,110]})],props:['mat','wall'],wallx:150,dur:8,face:'closed',groundFirst:1},
 en:{n:'Legs Up the Wall',sub:'Restful, eases tired legs',how:['Sit sideways next to a wall, then swing your legs up as you lie back.','Rest your arms by your sides and breathe.','Bend the knees and roll to your side to come out.'],cues:['Bottom close to the wall, or further away for comfort','Soft belly breathing','Come out slowly'],reg:'Calves on a sofa seat.',prog:'Let the legs fall into a gentle V.'},
 ja:{n:'壁に脚を上げる',sub:'脚の疲れをとるリラックス',how:['壁の横に座り、あおむけになりながら脚を壁に上げます。','腕は体の横、呼吸します。','ひざを曲げて横向きになってから起きます。'],cues:['お尻は壁の近く、楽なら離してOK','おなかでやわらかく呼吸','ゆっくり戻る'],reg:'ソファにふくらはぎをのせる。',prog:'脚をV字に軽く開く。'}});
add('rx_feetup',{c:'relax',lvl:1,secs:90,tempo:0,a:{t:1,p:[1,42],v:0,c:0},
 pose:{kf:[s({t:-55,hd:15,a:[60,110,60,110],l:[95,90,95,90],ft:[170,170]}),s({t:-55,hd:15,a:[60,110,60,110],l:[95,90,95,90],ft:[170,170]})],props:['wedge'],dur:8,face:'closed',groundFirst:1},
 en:{n:'Reclined Feet-Up Rest',sub:'Propped up, feet raised',how:['Lean back on pillows (about 45°) with your feet raised on a cushion.','Rest your hands on your belly and breathe slowly.','Wiggle the toes now and then.'],cues:['Head and back supported','Feet a little above the hips','Great for swollen ankles'],reg:'Lie on your left side instead.',prog:'Add ankle pumps every minute.'},
 ja:{n:'足を上げて半座位リラックス',sub:'もたれて足を高く',how:['枕にもたれ（約45°）、足をクッションにのせて高くします。','手をおなかにあて、ゆっくり呼吸。','時々つま先を動かします。'],cues:['頭と背中を支える','足は腰より少し高く','足首のむくみに◎'],reg:'左向きに寝る。',prog:'1分ごとに足首の曲げのばし。'}});
})();
