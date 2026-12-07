/* Mommy Bean reference data: baby size by week, safety lists, nutrition plan (Japan-friendly). General education only. */
(function(){
"use strict";
var D=window.MB_DATA={};
D.size={4:['a poppy seed','ケシの実',0.1,0],5:['a sesame seed','ゴマ',0.2,0],6:['a lentil','レンズ豆',0.5,0],7:['a blueberry','ブルーベリー',1,0],8:['a raspberry','ラズベリー',1.6,1],9:['a cherry','さくらんぼ',2.3,2],
 10:['a kumquat','きんかん',3,4],11:['a fig','いちじく',4,7],12:['a lime','ライム',5,14],13:['a lemon','レモン',7,23],14:['a peach','もも',8.5,43],15:['an apple','りんご',10,70],16:['an avocado','アボカド',11.5,100],
 17:['a turnip','かぶ',13,140],18:['a sweet potato','さつまいも',14,190],19:['a mango','マンゴー',15,240],20:['a banana','バナナ',25,300],21:['a carrot','にんじん',27,360],22:['a papaya','パパイヤ',28,430],
 23:['a grapefruit','グレープフルーツ',29,500],24:['an ear of corn','とうもろこし',30,600],25:['a cauliflower','カリフラワー',34,660],26:['a head of lettuce','レタス',36,760],27:['a cabbage','キャベツ',37,875],
 28:['a big eggplant','米なす',38,1000],29:['a butternut squash','バターナッツかぼちゃ',39,1150],30:['a small napa cabbage','小さな白菜',40,1300],31:['a coconut','ココナッツ',41,1500],32:['a daikon radish','大根',42,1700],
 33:['a pineapple','パイナップル',44,1900],34:['a cantaloupe melon','メロン',45,2100],35:['a honeydew melon','ハネデューメロン',46,2400],36:['a big napa cabbage','大きな白菜',47,2600],37:['a winter melon','とうがん',48,2900],
 38:['a kabocha pumpkin','かぼちゃ',49,3100],39:['a small watermelon','小玉スイカ',50,3300],40:['a watermelon','スイカ',51,3400]};
D.weekNote=function(w,lang){
 var en,ja;
 if(w<4){en='Your body is getting ready. Baby is not visible yet. Folic acid matters most right now.';ja='からだが準備を始めています。まだ赤ちゃんは見えません。今いちばん大切なのは葉酸です。'}
 else if(w<=8){en='The heart starts beating and tiny arms and legs bud. Nausea and tiredness are common: short, gentle sessions are perfect.';ja='心臓が動きはじめ、小さな手足の芽ができます。つわりや眠気はよくあること。短くやさしいセッションで十分です。'}
 else if(w<=13){en='All the major organs are forming. Many people feel tired; listen to your body and keep moving gently.';ja='主な器官がつくられています。疲れやすい時期なので、体の声を聞きながらやさしく動きましょう。'}
 else if(w<=17){en='Energy often returns in the second trimester. From about week 16, swap lying-flat moves for inclined or side-lying ones.';ja='妊娠中期は元気が戻りやすい時期。16週ごろからは、あおむけの運動を傾斜や横向きに切りかえます。'}
 else if(w<=22){en='You may start to feel the first flutters of movement. Baby can hear your voice: chat or hum during your session!';ja='はじめての胎動を感じるころ。赤ちゃんはママの声が聞こえます。運動中に話しかけたりハミングしたり！'}
 else if(w<=27){en='Baby is practising breathing movements. Balance can shift as the bump grows, so hold onto support for standing moves.';ja='赤ちゃんは呼吸の練習中。おなかが大きくなりバランスが変わるので、立つ運動は支えにつかまって。'}
 else if(w<=31){en='Third trimester: focus on posture, pelvic floor, breathing and comfort. Try the kick counter once a day.';ja='妊娠後期：姿勢・骨盤底・呼吸・快適さを中心に。1日1回キックカウンターを試してみましょう。'}
 else if(w<=35){en='Baby is gaining weight fast. Go easy, rest on your left side, and add birth-prep moves.';ja='赤ちゃんはぐんぐん大きく。無理せず左向きで休み、お産準備の運動を加えましょう。'}
 else {en='Full term is near. Gentle walks, ball circles, long-exhale breathing and pelvic floor release help you feel ready.';ja='正期産が近づいています。やさしい散歩、ボール回し、長くはく呼吸、骨盤底のリリースで準備を。'}
 return lang==='ja'?ja:en;
};
D.triEnd=function(){return window.MB_TRI==='jp'?15:13};
D.tri=function(w){return w<=D.triEnd()?1:w<=27?2:3};
D.triFocus={1:{en:'Keep moving gently, build the pelvic floor habit, protect your energy.',ja:'やさしく動き続け、骨盤底のクセづけ、エネルギーを大切に。'},
 2:{en:'Strength for legs, glutes and upper back, posture, balance-safe moves. No lying flat from week 16.',ja:'脚・お尻・背中上部の筋力、姿勢、転びにくい運動。16週からはあおむけを避けます。'},
 3:{en:'Comfort, mobility, breathing, pelvic floor release and birth preparation. Lighter effort is fine.',ja:'快適さ・柔軟性・呼吸・骨盤底のリリース・お産の準備。軽めでOK。'}};
/* stop signs */
D.warnPreg={en:['Bleeding from the vagina','Fluid leaking from the vagina','Regular, painful tightening or contractions','Dizziness or feeling faint','Chest pain or a racing heart','Breathless before you even start','Headache that will not go away, or blurred vision','Calf pain or swelling in one leg','Baby moving less than usual','Muscle weakness affecting balance'],
 ja:['性器からの出血','破水かもしれない水っぽいもれ','規則的で痛いおなかの張り・陣痛','めまい・気が遠くなる感じ','胸の痛み・動悸','動く前から息苦しい','治らない頭痛・目のチカチカ','片足のふくらはぎの痛みや腫れ','胎動がいつもより少ない','バランスをくずすほどの脱力']};
D.warnPP={en:['Heavy bleeding (soaking a pad within an hour) or large clots','Fever or chills','C-section wound red, hot, leaking or opening','Chest pain or sudden breathlessness','Calf pain or swelling in one leg','Severe headache or blurred vision','Feeling very low, hopeless, or having thoughts of harming yourself'],
 ja:['大量の出血（1時間でナプキンがいっぱい）や大きな血のかたまり','発熱・悪寒','帝王切開の傷が赤い・熱い・じゅくじゅく・開く','胸の痛み・急な息苦しさ','片足のふくらはぎの痛みや腫れ','強い頭痛・目のチカチカ','とても気分が落ちこむ、絶望感、自分を傷つけたい気持ち']};
D.physio={en:[['leak','Leaking urine, wind or stool (coughing, sneezing, running, or not reaching the toilet)'],['heavy','Heaviness, dragging or a bulge feeling in the vagina'],['gap','A gap or doming along the middle of your tummy wider than 2 fingers'],['pain','Pain in the pelvis, pubic bone, scar or with sex'],['back','Back or pelvic girdle pain that stops you doing daily things']],
 ja:[['leak','尿・おなら・便のもれ（せき・くしゃみ・走る時、トイレが間に合わない）'],['heavy','腟の重い感じ・下がる感じ・ふくらみ'],['gap','おなかの真ん中に指2本より広いすき間や盛り上がり（腹直筋離開）'],['pain','骨盤・恥骨・傷の痛み、性交痛'],['back','日常生活に困るほどの腰痛・骨盤帯痛']]};
/* ---------------- nutrition ---------------- */
D.nut={
 ttc:{kcal:{en:'Usual needs (about 1,950-2,000 kcal for most active women in their 20s-30s).',ja:'通常量（20〜30代で活動的な女性なら約1,950〜2,000kcal）。'},
  key:[['Folic acid','葉酸','400 µg/day as a supplement, from at least 1 month before conception','妊娠の1か月以上前からサプリで1日400µg'],['Iron','鉄','about 10.5 mg/day','1日約10.5mg'],['Calcium','カルシウム','650-1,000 mg/day','1日650〜1,000mg'],['Iodine','ヨウ素','about 130 µg/day (Japanese diets usually get plenty; don’t overdo kombu)','1日約130µg（和食で十分とれます。昆布のとりすぎに注意）'],['Vitamin D','ビタミンD','sunlight + fish, mushrooms, eggs','日光＋魚・きのこ・卵']],
  check:['folic','veg','protein','calcium','iron','fish','nocaff','noalc'],water:8},
 t1:{kcal:{en:'+50 kcal/day. Eating little and often helps with nausea.',ja:'1日＋50kcal。つわりには少量ずつこまめに。'},
  key:[['Folic acid','葉酸','400 µg/day supplement until week 12, then keep up folate-rich food','12週までサプリで1日400µg、その後も葉酸の多い食品を'],['Iron','鉄','about 9 mg/day','1日約9mg'],['Calcium','カルシウム','650-1,000 mg/day','1日650〜1,000mg'],['Iodine','ヨウ素','about 240 µg/day; avoid lots of kombu or kombu dashi every day','1日約240µg。昆布・昆布だしの毎日のとりすぎに注意'],['Vitamin A','ビタミンA','avoid big portions of liver or eel (unagi) in early pregnancy','妊娠初期はレバーやうなぎのとりすぎに注意']],
  check:['folic','water','protein','calcium','veg','gentle','nocaff','noalc'],water:8},
 t2:{kcal:{en:'+250 kcal/day (about one onigiri and a glass of milk).',ja:'1日＋250kcal（おにぎり1個と牛乳1杯くらい）。'},
  key:[['Iron','鉄','about 16 mg/day: lean red meat, clams (well cooked), komatsuna, edamame + vitamin C','1日約16mg：赤身肉、加熱したあさり、小松菜、枝豆＋ビタミンC'],['Calcium','カルシウム','650-1,000 mg/day: milk, yogurt, tofu, cooked shirasu','1日650〜1,000mg：牛乳・ヨーグルト・豆腐・加熱しらす'],['DHA (omega-3)','DHA（オメガ3）','low-mercury fish 2-3 times a week: salmon, saba, aji, sardines','低水銀の魚を週2〜3回：鮭・さば・あじ・いわし'],['Protein','たんぱく質','+5 g/day','1日＋5g'],['Iodine','ヨウ素','about 240 µg/day','1日約240µg']],
  check:['iron','calcium','protein','fish','veg','fiber','salt','water','nocaff','noalc'],water:8},
 t3:{kcal:{en:'+450 kcal/day. Smaller, more frequent meals help heartburn.',ja:'1日＋450kcal。胸やけには少量を回数多く。'},
  key:[['Iron','鉄','about 16 mg/day','1日約16mg'],['Calcium','カルシウム','650-1,000 mg/day','1日650〜1,000mg'],['Protein','たんぱく質','+25 g/day: egg, tofu, fish, chicken, natto','1日＋25g：卵・豆腐・魚・鶏肉・納豆'],['Fibre','食物繊維','natto, sweet potato, seaweed, kiwi for constipation','便秘には納豆・さつまいも・海藻・キウイ'],['Salt','塩分','under 6.5 g/day helps blood pressure (half-portion miso soup, less soy sauce)','1日6.5g未満で血圧ケア（みそ汁は半分、しょうゆ控えめ）']],
  check:['iron','calcium','protein','fish','fiber','salt','veg','water','nocaff','noalc'],water:9},
 pp:{kcal:{en:'Breastfeeding: about +350 kcal/day. Formula feeding: your usual needs.',ja:'授乳中：1日約＋350kcal。ミルク育児：通常量。'},
  key:[['Iron','鉄','about 9 mg/day to refill after birth','産後の補給に1日約9mg'],['Iodine','ヨウ素','about 270 µg/day if breastfeeding','授乳中は1日約270µg'],['DHA (omega-3)','DHA（オメガ3）','low-mercury fish 2-3 times a week','低水銀の魚を週2〜3回'],['Protein','たんぱく質','+20 g/day if breastfeeding','授乳中は1日＋20g'],['Fluids','水分','drink to thirst, a glass at every feed','のどのかわきに合わせて、授乳ごとにコップ1杯']],
  check:['water','protein','iron','calcium','veg','snack','rest','noalc'],water:10}
};
D.chk={folic:['Folic acid / prenatal vitamin','葉酸・マタニティサプリ','💊'],veg:['Vegetables 350 g (5 small bowls)','野菜350g（小鉢5皿）','🥦'],protein:['Protein at every meal','毎食たんぱく質','🥚'],calcium:['Calcium: milk, yogurt, tofu','カルシウム：牛乳・ヨーグルト・豆腐','🥛'],
 iron:['Iron food + vitamin C','鉄分の食品＋ビタミンC','🥩'],fish:['Low-mercury fish today (or 2-3×/week)','低水銀の魚（週2〜3回）','🐟'],nocaff:['Caffeine under 200 mg (1-2 cups)','カフェイン200mg未満（1〜2杯）','☕'],noalc:['No alcohol','アルコールなし','🚫'],
 water:['Water goal reached','水分の目標達成','💧'],gentle:['Ate something small every 2-3 h','2〜3時間ごとに少し食べた','🍙'],fiber:['Fibre: natto, seaweed, sweet potato, fruit','食物繊維：納豆・海藻・さつまいも・果物','🍠'],salt:['Lighter on salt today','今日は塩分ひかえめ','🧂'],
 snack:['One-hand snack ready (onigiri, banana)','片手で食べられるおやつ（おにぎり・バナナ）','🍌'],rest:['Rested when baby slept','赤ちゃんが寝たら休んだ','😴']};
D.avoid={en:[['Alcohol','None at all while trying, pregnant or breastfeeding.'],['High-mercury fish','Limit kinmedai, swordfish (mekajiki), bluefin and bigeye tuna to about 80 g once a week. Salmon, aji, saba, sardines, skipjack (katsuo) and canned light tuna are fine.'],
  ['Unpasteurised (natural) cheese, raw ham, smoked salmon, pâté','Listeria risk. Choose processed or heated cheese and cook deli meats until steaming.'],['Raw or rare meat (yukke, basashi, rare steak)','Toxoplasma and other germs. Cook meat through; wash vegetables; wear gloves for gardening or cat litter.'],
  ['Raw fish and shellfish','Raw oysters and other raw shellfish: avoid. Very fresh sashimi: many Japanese doctors allow it, but ask yours and skip high-mercury types.'],['Raw or runny eggs','Japanese eggs are well controlled, but well-cooked eggs are the safest choice in pregnancy.'],
  ['Too much caffeine','Keep under about 200 mg a day (1-2 cups of coffee). Gyokuro and energy drinks are high. Mugicha and rooibos are caffeine-free.'],['Too much kombu / hijiki / liver','Lots of kombu gives too much iodine; hijiki in normal amounts is fine; big portions of liver or unagi give too much vitamin A early on.'],['Unknown herbal remedies','Check supplements and herbal teas with your doctor or pharmacist.']],
 ja:[['アルコール','妊活中・妊娠中・授乳中は飲まない。'],['水銀の多い魚','キンメダイ・メカジキ・クロマグロ・メバチマグロは週1回80gまで。鮭・あじ・さば・いわし・かつお・ツナ缶はOK。'],
  ['ナチュラルチーズ・生ハム・スモークサーモン・パテ','リステリア菌の心配。プロセスチーズや加熱したチーズを選び、加工肉は湯気が出るまで加熱。'],['生や半生の肉（ユッケ・馬刺し・レアステーキ）','トキソプラズマなど。肉はしっかり加熱、野菜はよく洗い、土いじりや猫のトイレは手袋で。'],
  ['生の魚介類','生がきなど生の貝類は避ける。新鮮な刺身は医師によって許可されることも多いので主治医に確認し、水銀の多い魚はさける。'],['生卵・半熟卵','日本の卵は衛生管理されていますが、妊娠中はしっかり加熱が安心。'],
  ['カフェインのとりすぎ','1日約200mg（コーヒー1〜2杯）まで。玉露やエナジードリンクは多め。麦茶・ルイボスティーはカフェインゼロ。'],['昆布・ひじき・レバーのとりすぎ','昆布の多用はヨウ素過多に。ひじきは普通の量ならOK。妊娠初期のレバーやうなぎの大量はビタミンA過多に。'],['よくわからないハーブ・サプリ','サプリやハーブティーは医師・薬剤師に確認を。']]};
D.meals={
 ttc:[{en:['Natto rice, miso soup with tofu and wakame, spinach ohitashi','Salmon onigiri, edamame, cherry tomato salad','Grilled saba, brown rice, kinpira gobo, broccoli with sesame'],ja:['納豆ごはん、豆腐とわかめのみそ汁、ほうれん草のおひたし','鮭おにぎり、枝豆、ミニトマトサラダ','さばの塩焼き、玄米、きんぴらごぼう、ブロッコリーのごまあえ']},
  {en:['Whole-grain toast, scrambled egg, yogurt with kiwi','Chicken soba with komatsuna','Tofu hamburg, rice, pumpkin nimono, miso soup'],ja:['全粒粉トースト、スクランブルエッグ、キウイ入りヨーグルト','小松菜入りの鶏そば','豆腐ハンバーグ、ごはん、かぼちゃの煮物、みそ汁']}],
 t1:[{en:['Plain onigiri or crackers before getting up, then banana + yogurt','Cold udon or somen with egg and cucumber','Small bowl of rice, steamed chicken, cooked veg soup; ginger tea'],ja:['起きる前に塩おにぎりかクラッカー、その後バナナ＋ヨーグルト','卵ときゅうりのせ冷やしうどん・そうめん','小さめごはん、蒸し鶏、加熱野菜スープ、しょうが湯']}],
 t2:[{en:['Rice, natto, tamagoyaki, miso soup with komatsuna','Beef and veg rice bowl (lean beef), mini salad, orange','Salmon and tofu nabe with lots of veg, rice; yogurt'],ja:['ごはん、納豆、卵焼き、小松菜のみそ汁','赤身牛肉と野菜の丼、ミニサラダ、オレンジ','鮭と豆腐のたっぷり野菜鍋、ごはん、ヨーグルト']},
  {en:['Whole-grain toast, cheese (processed), boiled egg, kiwi','Asari (clam) miso soup well cooked, onigiri, hijiki salad (small)','Grilled aji, rice, nikujaga, spinach goma-ae'],ja:['全粒粉トースト、プロセスチーズ、ゆで卵、キウイ','よく加熱したあさりのみそ汁、おにぎり、ひじきサラダ少し','あじの塩焼き、ごはん、肉じゃが、ほうれん草のごまあえ']}],
 t3:[{en:['Small rice bowl, natto, half-portion miso soup, milk','Chicken and veg udon, steamed sweet potato','Tofu and shirasu (cooked) don, simmered daikon; small snack later'],ja:['小さめごはん、納豆、みそ汁は半分、牛乳','鶏と野菜のうどん、ふかしいも','豆腐と加熱しらすの丼、大根の煮物。あとで軽いおやつ']}],
 pp:[{en:['Onigiri (one hand!), miso soup, banana','Chicken and egg oyakodon, vegetable soup','Salmon, rice, hijiki nimono, spinach; warm mugicha at every feed'],ja:['おにぎり（片手で！）、みそ汁、バナナ','親子丼、野菜スープ','鮭、ごはん、ひじきの煮物、ほうれん草。授乳ごとにあたたかい麦茶']},
  {en:['Yogurt, granola, berries','Leftover nabe over rice','Pork shabu with veg, rice, tofu miso soup'],ja:['ヨーグルト・グラノーラ・ベリー','残りの鍋をごはんにかけて','豚しゃぶ野菜、ごはん、豆腐のみそ汁']}]};
D.gain=[['BMI under 18.5','BMI 18.5未満','12-15 kg'],['BMI 18.5-24.9','BMI 18.5〜24.9','10-13 kg'],['BMI 25-29.9','BMI 25〜29.9','7-10 kg'],['BMI 30 or more','BMI 30以上','individual (about 5 kg as a guide)','個別に相談（目安約5kg）']];
})();
