/* Power Bean Fitness: app logic (Today, session player, check-ins, progress analysis, options) */
(function(){
"use strict";
var BUILD=window.__BUILD__||'v1.0.0',V='?v='+BUILD;
var D=window.PB_DATA,X=D.X,ILL=window.PB_ILL,AU=window.PB_AUDIO;
var KEY='pbf_v1',PHK='pbf_ph_';
var QS=new URLSearchParams(location.search),SPEED=Math.max(1,Math.min(60,+QS.get('speed')||1));
var $=function(id){return document.getElementById(id)};
var view=$('view'),layer=$('layer');
var BEAN={idle:'art/bean_idle.webp',cheer:'art/bean_cheer.webp',lean:'art/bean_lean.webp',wow:'art/bean_wow.webp',wink:'art/bean_wink.webp'};
function bimg(k){return BEAN[k]+V}
/* ---------------- strings ---------------- */
var T={en:{
 home:'Home',tab_today:'Today',tab_progress:'Progress',tab_moves:'Moves',tab_options:'Options',
 hi_new:"Hi! I'm Coach Bean. No arms, all heart. Let's build strong feet and calves, three minutes a day!",
 hi_day:['Ready for today\'s 3 minutes? Shoes off, board out!','Feet first, champ! Three minutes, here we go.','Small moves, big feet. Let\'s bean it!','Your calves called. They want three minutes.'],
 hi_done:'Done for today! Awesome. Come back tomorrow, or do a bonus round.',
 today:'Today’s session',start:'Start session',again:'Bonus round',mins:'min',sec:'s',
 phase:'Phase',week:'Week',streak:'Day streak',sessions:'Sessions',minutes:'Minutes',
 checkDue:'Weekly check-in is due',checkDueSub:'Re-test balance and calf raises so I can track your progress. About 3 minutes.',checkGo:'Start check-in',
 baseline:'Take your baseline',baselineSub:'Quick tests so I can measure your progress: balance, calf raises, heel check and pain.',
 easyOn:'Easy mode is on because pain went up. Shorter holds and gentler moves until it settles.',
 biasOn:function(s,m){return 'Your '+s+' '+m+' is lagging, so I added time on that side.'},
 left:'left',right:'right',L:'LEFT',R:'RIGHT',both:'BOTH FEET',eachSide:'each side',
 board:'Board',dLen:'Dowels lengthwise · side to side',dCross:'Dowels crosswise · front to back',lHeel:'Load: heel plate',lHeelS:'heel plate',lForeS:'forefoot plate',lBothS:'both plates',lFore:'Load: forefoot plate',lBoth:'Load: both plates',offBoard:'Off board',
 ready:'Get ready',go:'Go!',switchTo:'Switch feet',hold:'Hold',reps:'reps',rep:'rep',next:'Next up',paused:'Paused',
 pause:'Pause',resume:'Resume',skip:'Skip',quit:'End',sayNext:function(n){return 'Next: '+n},saySwitch:'Switch feet',sayHalf:'Halfway!',sayDone:'Done! Great job!',sayGo:'Go!',
 painQ:'Any pain right now? (0 = none, 10 = worst)',painB:'Pain before',painA:'Pain after',none:'none',worst:'worst',
 effortQ:'How did it feel?',eff:['Easy','Just right','Hard'],save:'Save',letsGo:"Let's go",
 doneTitle:'Session complete!',doneSub:function(m,s){return m+' min '+s+' s · nice work!'},
 painHigh:'Pain is high today. Take it easy, skip anything that hurts, and if it keeps up please see a physio.',
 cont:'Continue',later:'Later',skipTest:'Skip',next2:'Next',back:'Back',finish:'Finish',
 ckTitle:'Check-in',ckBalF:'One-leg balance · floor',ckBalB:'One-leg balance · board',ckCalf:'One-leg calf raises',ckHeel:'Heel check from behind',ckPain:'Pain today',
 ckBalHow:'Stand near a wall. Tap START, lift the other foot, and hold. Tap anywhere when your foot touches down. Max 60 s.',
 ckBalBHow:'Board dowels lengthwise (side to side). Stand on the board on one foot next to a wall. Tap START, then tap when you touch down or grab the wall. Max 60 s.',
 ckCalfHow:'Fingertips on the wall. Rise all the way up and down on one foot, in time with the beep. Tap +1 for each full rep. Stop when you can’t reach full height.',
 ckHeelHow:'Stand relaxed with feet hip-width. Ask someone to look from behind, or use a mirror. Which picture looks most like each heel?',
 ckPhoto:'Add a heel photo (optional, stays on this phone)',ckPhotoAdd:'Take / choose photo',ckPhotoRe:'Change photo',
 heel:['Straight','Slightly in','Clearly in'],startT:'START',tapStop:'Tap to stop',secs:'seconds',plus1:'+1 rep',doneT:'Done',
 ckDone:'Check-in saved!',
 foot:function(s){return s==='L'?'Left foot':'Right foot'},
 progTitle:'Your progress',insights:'Coach Bean’s insights',chBal:'Balance (seconds)',chCalf:'Calf raises (reps)',chSym:'Left vs right symmetry',chPain:'Pain (0–10)',chCal:'Training calendar',
 photosT:'Heel photos',photosSub:'Tap two photos to compare.',noPhotos:'No heel photos yet. Add one in your next check-in (optional).',
 hist:'Recent sessions',noData:'Do your baseline check-in and a few sessions, then I’ll show charts here.',
 floorL:'Floor L',floorR:'Floor R',boardL:'Board L',boardR:'Board R',calfL:'Left',calfR:'Right',symBal:'Balance',symCalf:'Calf',pB:'Before',pA:'After',
 days:['S','M','T','W','T','F','S'],
 movesT:'Move library',movesSub:'Every move, how to do it, what to avoid, and an easier and harder version.',lockedUntil:function(p){return 'Unlocks in phase '+p},
 howTo:'How to',cues:'Coach cues',mistakes:'Common mistakes',dose:'Dose',
 boardSetup:'Your split board',boardSetupSub:'Long plate = forefoot. Small square plate = heel. Each dowel decides how a plate rocks.',lenT:'Lengthwise dowels',lenS:'Plates tilt side to side (in and out). Used for most moves.',crossT:'Crosswise dowels',crossS:'Plates rock toe to heel. If your dowels can’t be turned, do those rocks seated on the floor instead.',
 optTitle:'Options',lang:'Language',music:'Music',musicS:'Original upbeat track',sound:'Beeps',soundS:'Countdown and rep beeps',voice:'Voice cues',voiceS:'Coach Bean reads the cues aloud',
 phaseSel:'Program phase',phaseSelS:'Unlocked: pick any phase',checkNow:'Check-in now',checkNowS:'Re-test balance, calf raises, heel and pain',
 data:'Your data',dataS:'Everything stays on this phone.',exp:'Export backup',imp:'Import backup',reset:'Reset all data',resetQ:'Delete all sessions, check-ins and photos?',resetYes:'Yes, delete',cancel:'Cancel',
 imported:'Backup imported!',badFile:'That file isn’t a Power Bean backup.',exported:'Backup saved',
 cheatL:'Cheat code',cheatBtn:'Enter',cheatOk:'AMSABABY! All phases unlocked and demo data loaded.',cheatBad:'Nope, that’s not it.',
 disc:'Power Bean Fitness is a training helper, not medical advice. It doesn’t diagnose, treat or cure anything. See a physio or doctor for pain, swelling, numbness, or after an injury, and stop any move that hurts.',
 about:'About',
 onb1:"I'm Coach Bean! I'll guide you through about 3 minutes a day of foot, ankle and calf training on your split board.",
 onb2:'Your board: two plates on their own dowels. The long one is for the forefoot, the small one for the heel.',
 onb3:'First, a quick baseline so I can measure how you improve. You can skip any test.',
 iUnderstand:'I understand',
 week1:'week 1',
 ins:{
  noCheck:'Do your baseline check-in so I can measure your progress.',
  oneCheck:'Baseline saved! Do a check-in each week and I’ll show what’s improving.',
  up:function(what,p,a,b,w){return what+' up '+p+'% since '+w+' ('+a+' → '+b+').'},
  down:function(what,p,a,b){return what+' down '+p+'% ('+a+' → '+b+'). Bad sleep or sore legs can do that; keep going.'},
  lag:function(side,what,a,b){return 'Your '+side+' '+what+' is lagging ('+a+' vs '+b+'), so I added time on that side.'},
  even:'Left and right are nicely even now. Great balance between your feet!',
  painDown:function(a,b){return 'Pain after sessions dropped from '+a+' to '+b+'.'},
  painUp:'Pain has been creeping up, so I switched to easy mode for now.',
  painLow:'Pain is staying low. That’s what we want.',
  days:function(n){return 'You trained '+n+' of the last 7 days.'},
  streak:function(n){return n+'-day streak! Keep the bean rolling.'},
  heel:function(side,a,b){return 'Your '+side+' heel check moved from “'+a+'” to “'+b+'”.'},
  target:function(p,txt){return 'To reach phase '+p+': '+txt},
  tgBalF:function(l,r){return 'floor balance 20 s on each foot (now L '+l+' s, R '+r+' s).'},
  tgBalB:function(l,r){return 'board balance 15 s on each foot (now L '+l+' s, R '+r+' s).'},
  tgCalf:function(l,r){return '15 one-leg calf raises on each side (now L '+l+', R '+r+').'},
  tgMore:function(n){return 'Keep going! '+n+' more sessions in this phase first.'},
  tgMet:function(p){return 'Phase '+p+' target reached! Keep training and you’ll move up soon.'},
  advanced:function(p){return 'Level up! You moved to phase '+p+'.'},
  final:'You’re in the final phase. Keep it up a few times a week to hold your gains.',
  names:{balF:'floor balance',balB:'board balance',calf:'calf raises'}
 }
},ja:{
 home:'ホーム',tab_today:'今日',tab_progress:'記録',tab_moves:'メニュー',tab_options:'設定',
 hi_new:'やあ！コーチ・ビーンだよ。うではないけど、やる気はいっぱい。1日3分で、強い足とふくらはぎをつくろう！',
 hi_day:['今日の3分、いける？はだしになってボードを出そう！','足からはじめよう！3分だけ、いくよ。','小さな動きで、大きな成果。ビーンといこう！','ふくらはぎが3分を待ってるよ。'],
 hi_done:'今日はクリア！すごいね。また明日。ボーナスラウンドもできるよ。',
 today:'今日のメニュー',start:'スタート',again:'ボーナスラウンド',mins:'分',sec:'秒',
 phase:'フェーズ',week:'週目',streak:'連続日数',sessions:'回数',minutes:'分数',
 checkDue:'週1回のチェックの時期です',checkDueSub:'バランスとカーフレイズを測りなおして、成長を記録しよう。約3分。',checkGo:'チェック開始',
 baseline:'最初のチェック',baselineSub:'成長を測るための簡単なテスト：バランス、カーフレイズ、かかとチェック、痛み。',
 easyOn:'痛みが増えたので、イージーモードにしています。落ち着くまで短め・やさしめのメニューです。',
 biasOn:function(s,m){return s+'の'+m+'が少し弱いので、そちら側の時間を増やしました。'},
 left:'左',right:'右',L:'左足',R:'右足',both:'両足',eachSide:'左右それぞれ',
 board:'ボード',dLen:'ダボたて向き · 左右にゆれる',dCross:'ダボ横向き · 前後にゆれる',lHeel:'体重：かかとプレート',lHeelS:'かかとプレート',lForeS:'前プレート',lBothS:'両プレート',lFore:'体重：前プレート',lBoth:'体重：両プレート',offBoard:'ボードなし',
 ready:'じゅんび',go:'スタート！',switchTo:'足を交代',hold:'キープ',reps:'回',rep:'回',next:'つぎは',paused:'一時停止中',
 pause:'一時停止',resume:'再開',skip:'スキップ',quit:'終了',sayNext:function(n){return 'つぎは、'+n},saySwitch:'足を交代',sayHalf:'半分！',sayDone:'おわり！よくがんばったね！',sayGo:'スタート！',
 painQ:'今、痛みはある？（0＝なし、10＝最大）',painB:'前の痛み',painA:'後の痛み',none:'なし',worst:'最大',
 effortQ:'きつさはどうだった？',eff:['楽','ちょうどいい','きつい'],save:'保存',letsGo:'はじめる',
 doneTitle:'セッション完了！',doneSub:function(m,s){return m+'分'+s+'秒 · ナイス！'},
 painHigh:'今日は痛みが強めです。無理せず、痛い動きはスキップして。続くようなら理学療法士に相談してください。',
 cont:'つづける',later:'あとで',skipTest:'スキップ',next2:'つぎへ',back:'もどる',finish:'完了',
 ckTitle:'チェック',ckBalF:'片足バランス · 床',ckBalB:'片足バランス · ボード',ckCalf:'片足カーフレイズ',ckHeel:'うしろからかかとチェック',ckPain:'今日の痛み',
 ckBalHow:'壁のそばに立ちます。スタートを押して反対の足を浮かせ、キープ。足がついたら画面のどこかをタップ。最大60秒。',
 ckBalBHow:'ダボはたて向き（左右にゆれる）。壁のそばで、ボードの上に片足で立ちます。スタートを押し、足がつくか壁をつかんだらタップ。最大60秒。',
 ckCalfHow:'指先を壁にそえて、片足で音に合わせていちばん上まで上がって下ろします。1回ごとに＋1をタップ。上まで上がれなくなったら終了。',
 ckHeelHow:'足を腰幅にしてリラックスして立ちます。うしろから誰かに見てもらうか、鏡を使って。それぞれのかかとに近い絵はどれ？',
 ckPhoto:'かかとの写真を追加（任意・このスマホだけに保存）',ckPhotoAdd:'写真をとる／えらぶ',ckPhotoRe:'写真を変更',
 heel:['まっすぐ','少し内向き','はっきり内向き'],startT:'スタート',tapStop:'タップでストップ',secs:'秒',plus1:'＋1回',doneT:'完了',
 ckDone:'チェックを保存しました！',
 foot:function(s){return s==='L'?'左足':'右足'},
 progTitle:'あなたの記録',insights:'コーチ・ビーンの分析',chBal:'バランス（秒）',chCalf:'カーフレイズ（回）',chSym:'左右のバランス',chPain:'痛み（0〜10）',chCal:'トレーニング・カレンダー',
 photosT:'かかとの写真',photosSub:'2枚タップして比べよう。',noPhotos:'まだ写真がありません。次のチェックで追加できます（任意）。',
 hist:'最近のセッション',noData:'最初のチェックとセッションを何回かやると、ここにグラフが出ます。',
 floorL:'床 左',floorR:'床 右',boardL:'ボード 左',boardR:'ボード 右',calfL:'左',calfR:'右',symBal:'バランス',symCalf:'カーフ',pB:'前',pA:'後',
 days:['日','月','火','水','木','金','土'],
 movesT:'メニュー一覧',movesSub:'すべての動きと、やり方、気をつけること、やさしい版とむずかしい版。',lockedUntil:function(p){return 'フェーズ'+p+'で解放'},
 howTo:'やり方',cues:'コーチのポイント',mistakes:'よくあるミス',dose:'時間',
 boardSetup:'スプリットボード',boardSetupSub:'長いプレート＝前足部、小さい四角＝かかと。ダボの向きでゆれ方が決まります。',lenT:'ダボたて向き',lenS:'プレートが左右（内・外）に傾く。ほとんどの動きはこれ。',crossT:'ダボ横向き',crossS:'プレートがつま先〜かかと方向にゆれる。ダボの向きを変えられない場合は、座って床の上で行います。',
 optTitle:'設定',lang:'言語',music:'音楽',musicS:'オリジナルのアップテンポ曲',sound:'効果音',soundS:'カウントダウンと回数の音',voice:'音声ガイド',voiceS:'コーチ・ビーンがポイントを読み上げ',
 phaseSel:'プログラムのフェーズ',phaseSelS:'解放済み：好きなフェーズを選べます',checkNow:'今すぐチェック',checkNowS:'バランス・カーフ・かかと・痛みを再テスト',
 data:'データ',dataS:'データはすべてこのスマホの中だけ。',exp:'バックアップを書き出す',imp:'バックアップを読み込む',reset:'すべてのデータを削除',resetQ:'セッション・チェック・写真をすべて削除しますか？',resetYes:'削除する',cancel:'キャンセル',
 imported:'バックアップを読み込みました！',badFile:'Power Beanのバックアップではありません。',exported:'バックアップを保存しました',
 cheatL:'チートコード',cheatBtn:'入力',cheatOk:'AMSABABY！全フェーズ解放＆デモデータを読み込みました。',cheatBad:'ちがうみたい。',
 disc:'Power Bean Fitnessはトレーニングの補助アプリで、医療アドバイスではありません。診断・治療・完治をうたうものではありません。痛み・腫れ・しびれがある時やケガの後は、理学療法士や医師に相談し、痛む動きは中止してください。',
 about:'このアプリについて',
 onb1:'コーチ・ビーンだよ！スプリットボードを使って、1日約3分の足・足首・ふくらはぎトレーニングをガイドするね。',
 onb2:'このボードは2枚のプレートがそれぞれダボにのっているよ。長い方が前足部、小さい方がかかと用。',
 onb3:'まずは簡単なチェックで、今の状態を測ろう。どのテストもスキップできるよ。',
 iUnderstand:'わかりました',
 week1:'1週目',
 ins:{
  noCheck:'最初のチェックをすると、成長を測れるよ。',
  oneCheck:'最初の記録を保存！毎週チェックすると、何が良くなったか分かるよ。',
  up:function(what,p,a,b,w){return what+'が'+w+'から'+p+'%アップ（'+a+' → '+b+'）。'},
  down:function(what,p,a,b){return what+'が'+p+'%ダウン（'+a+' → '+b+'）。寝不足や筋肉痛でもそうなるよ。つづけよう。'},
  lag:function(side,what,a,b){return side+'の'+what+'が少し弱い（'+a+' 対 '+b+'）ので、そちら側の時間を増やしたよ。'},
  even:'左右がそろってきたね。いいバランス！',
  painDown:function(a,b){return 'セッション後の痛みが'+a+'から'+b+'に下がったよ。'},
  painUp:'痛みが少し増えているので、しばらくイージーモードにしたよ。',
  painLow:'痛みは低いまま。いい感じ！',
  days:function(n){return 'この7日間で'+n+'日トレーニングしたよ。'},
  streak:function(n){return n+'日連続！このままビーンといこう。'},
  heel:function(side,a,b){return side+'のかかとチェックが「'+a+'」から「'+b+'」に変わったよ。'},
  target:function(p,txt){return 'フェーズ'+p+'へ進む条件：'+txt},
  tgBalF:function(l,r){return '床の片足バランス左右とも20秒（今 左'+l+'秒・右'+r+'秒）。'},
  tgBalB:function(l,r){return 'ボードの片足バランス左右とも15秒（今 左'+l+'秒・右'+r+'秒）。'},
  tgCalf:function(l,r){return '片足カーフレイズ左右とも15回（今 左'+l+'・右'+r+'）。'},
  tgMore:function(n){return 'このフェーズであと'+n+'回セッションしよう！'},
  tgMet:function(p){return 'フェーズ'+p+'の目標クリア！トレーニングを続ければ、もうすぐ進めるよ。'},
  advanced:function(p){return 'レベルアップ！フェーズ'+p+'に進んだよ。'},
  final:'最終フェーズだよ。週に何回か続けて、成果をキープしよう。',
  names:{balF:'床バランス',balB:'ボードバランス',calf:'カーフレイズ'}
 }
}};
/* ---------------- v1.2 strings ---------------- */
Object.assign(T.en,{
 oneCalf:'TIGHTER CALF',needsBand:'Needs a floss band',safety:'Safety',beanSays:'Coach Bean says',
 relT:'Calf Release',relSub:'Tight, “stuck” calves? Calf stretch + nerve floss in about 2 minutes.',relGo:'Start Calf Release',relAfter:'Calf Release (≈2 min)',relDone:'Calf Release done!',
 tightQ:'How tight do your calves feel? (0 = loose, 10 = very tight)',loose:'loose',vtight:'very tight',tightB:'Tightness before',tightA:'Tightness after',
 band:'I have a floss band',bandS:'Adds the optional floss-band move to Calf Release',
 chTight:'Calf tightness (0–10)',chKw:'Ankle bend · knee-to-wall (cm)',chSway:'Steadiness score (phone meter)',kwL:'Left',kwR:'Right',
 ckKw:'Knee-to-wall test',ckKwHow:'Face a wall, foot pointing at it. Keep the heel down and bend the knee to touch the wall. Slide the foot back until the knee only just touches. Measure from the big toe to the wall.',cm:'cm',
 relStretchAlt:'Alternate days add one calf stretch to your 3 minutes.',
 progs:'Your programs',progsSub:'10-day programs for specific problems. Run one or several alongside your daily 3 minutes.',progAdd:'Browse programs',progMain:'Heel & Calf Fix',progMainSub:'Your daily 3-minute plan (default). Includes Calf Release.',
 day:'Day',dayOf:function(d){return 'Day '+d+' of 10'},startDay:function(d){return 'Start day '+d},addProg:'Add program',removeProg:'Remove program',active:'Active',about:'About this problem',
 stage:['Days 1–3 · calm & activate','Days 4–6 · build','Days 7–10 · strengthen & challenge'],progTime:'≈ 3–10 min a day',restart:'Tap any unlocked day to restart it.',
 readyRule:'Before each day I ask about pain and how you felt the next morning. Pain 3/10 or less and not worse next day: next day unlocks. Pain 4–5: repeat the day, a bit easier. Pain 6+ or worse two days running: step back a day and rest. If pain keeps rising, see a physio.',
 readyQ:'Pain in the problem area right now? (0–10)',respQ:'After your last session, by the next morning it felt…',resp:['Better','Same','Worse'],
 pgNext:function(d){return 'Ready to progress! Day '+d+' is unlocked.'},pgRepeat:'Let’s repeat this day once more before moving on.',pgBack:'Pain is up, so I stepped you back a day. Rest if you need to, and see a physio if it keeps rising.',pgGrad:'Program complete! Keep 2–3 sessions a week to hold the gains.',
 progDone:'Completed',
 libSearch:'Search moves',setupL:'Setup',setupMore:'More setups (move the hook-and-loop peg strips). Each one has a 10-level ladder in the library: seated, kickstand, one leg, arms folded, eyes closed, corner taps, airplane, airplane + ball, tree pose, deep one-leg squat.',dMix:'Split axes · forefoot side to side, heel front to back',mixT:'Split axes',mixS:'Forefoot dowel lengthwise, heel dowel crosswise: the two halves rock in different directions. Used for the hardest control moves.',lvlL:'Level',bodyL:'Body',goalL:'Goal',buseL:'Board',easier:'Easier',harder:'Harder',orig:'Close-up',nMoves:function(a,b){return a+' moves · '+b+' on the board'},clearF:'Clear filters',demoL:'Coach Bean demo',allAreas:'All',favs:'★ Favorites',byProg:'Program',noMoves:'No moves match.',inProgs:'Used in',
 remT:'Daily reminder',remS:'Coach Bean nudges you in the app at this time.',remOn:'Reminder',remTime:'Time',remIcs:'Add to calendar (.ics)',remIcsS:'Creates a repeating daily event with an alert. Works even when the app is closed.',
 remNotif:'Allow notifications',remNotifS:'Phone pop-ups only appear while the app is open or was just used (no server). Install to the home screen first on iPhone. For a sure daily alert use the calendar event.',
 remNotifOn:'Notifications allowed',remNotifNo:'Notifications not available here',nudge:'It’s your Power Bean time! Three minutes, let’s go!',remIcsDone:'Calendar file saved',
 install:'Install on your home screen',installS:'iPhone: Safari → Share → Add to Home Screen. It then opens full-screen and works offline.',
 meterT:'Phone balance meter',meterS:'Measures your wobble with the phone’s motion sensor.',meterHow:'Hold the phone flat against your shin (or tuck it in a long sock), screen facing out. Or lay it flat on the board. Stand on one foot and stay as still as you can for 20 seconds.',
 meterEnable:'Enable motion sensor',meterStart:'Start 20 s test',meterTouch:'I touched down',meterNo:'No motion sensor here, so use the stopwatch balance test instead.',meterDenied:'Motion access was not allowed. You can allow it in your browser settings.',
 meterScore:'Steadiness',meterWob:'wobble',meterMode:['Floor · eyes open','Floor · eyes closed','On the board'],meterSaved:'Saved!',hold:'Hold still',
 asT:'Foot & Posture Check',asSub:'A guided self-screen: photos, checklists and tests. About 10 minutes. Re-test every 2 weeks.',asGo:'Start the check',asDue:'Time to re-test your Foot & Posture Check',asLast:function(d){return 'Last check: '+d},
 asFlagsT:'First, any red flags?',asFlagsS:'If any of these apply, please see a doctor before training.',
 flags:['Sudden, severe pain or a pop in the calf or Achilles','Swelling, redness or heat in the calf','Numbness, pins and needles or weakness that won’t go away','Can’t put weight on the foot or walk 4 steps','Pain at night or at rest that wakes you','Recent injury, fever, or you feel unwell'],
 flagsNone:'None of these',flagsStop:'Please see a doctor before training. Some of these can be serious (for example a calf blood clot or a tendon tear). Coach Bean will wait for you!',flagsAnyway:'Continue anyway (I’ve been checked)',
 asPhotosT:'Guided photos (optional)',asPhotosS:'Barefoot, shorts, phone at knee height about 2 m away. Ask a helper or use the self-timer. Photos stay on this phone.',
 photoSlots:['Back · standing','Side · standing','Front · standing','Single-leg squat · from behind'],
 asHeelT:'Heel from behind',asArchT:'Arch height (inner side, standing)',asSquatT:'Single-leg mini squat: does the knee cave in?',asSquatS:'Stand on one foot and bend the knee a little, 5 times. Watch the knee in a mirror or your photo.',asToeT:'Toe-out angle when standing relaxed',
 heel4:['Straight','Slightly in','Clearly in','Tilts out'],arch3:['High','Normal','Low / flat'],squat3:['Stays over the toes','Slightly in','Caves in a lot'],toe3:['Nearly straight','Turned out a bit','Turned out a lot'],
 asKwT:'Knee-to-wall (cm)',asCalfT:'Calf raises to failure',asEyesT:'Eyes-closed balance',asEyesS:'Next to a wall. Use the stopwatch, and the phone meter if you like.',useMeter:'Use phone meter',
 asNavT:'Navicular drop (optional)',asNavS:'Sit with the foot flat and arch relaxed and mark the bony bump on the inner foot (the navicular). Stand up and measure how far it drops, in mm. More than 10 mm suggests the arch drops a lot.',mm:'mm',skipOpt:'Skip (optional)',
 asTightT:'Calf tightness and pain map',asMapS:'Tap where it hurts (tap again to clear).',
 areasPain:{heel:'Heel (bottom)',arch:'Arch',achilles:'Achilles',calf:'Calf',inner:'Inner ankle',outer:'Outer ankle',front:'Front of ankle',shin:'Shin'},
 sprainQ:'Have you sprained (rolled) this ankle before?',sprainL:'Left',sprainR:'Right',
 asResT:'Your results',asSelf:'This is a self-screen, not a diagnosis. For a proper assessment see a physio, or get a gait analysis.',
 recT:'Recommended programs',recStart:'Add',recWhy:'Why',
 pat:{over:function(s){return 'signs of overpronation (heel tilting in / low arch'+s+')'},sup:'signs of supination (high arch / heel tilting out)',df:function(a,b){return 'limited ankle dorsiflexion (knee-to-wall L '+a+' cm, R '+b+' cm)'},
  calfWeak:function(s,a,b){return 'a weaker '+s+' calf ('+a+' vs '+b+' raises)'},calfLow:function(n){return 'low calf endurance (best side '+n+' raises; many adults manage 20+)'},
  knee:'knee caving in on the single-leg squat (hip control)',toe:'feet turning out quite a lot (often linked to stiff ankles)',bal:'shaky eyes-closed balance',tight:function(n){return 'tight calves ('+n+'/10)'},nav:function(n){return 'a big arch drop ('+n+' mm)'},
  none:'no big red patterns. Nice! Keep building strength.',lead:'Coach Bean’s read: ',and:' and ',comma:', '},
 why:{ptt:'heel tilts in / arch drops',df:'stiff ankle bend',pf:'heel or arch pain',ach:'Achilles pain or weak calves',lat:'past outer-ankle sprain or shaky balance',med:'inner-ankle pain',per:'outer-ankle pain',ant:'front-of-ankle or shin pain',gen:'general ankle stiffness',rel:'tight calves'},
 asCmpT:'Before / after',asFirst:'First',asLatest:'Latest',
 asNo:'No checks yet.',
 relInsT:function(a,b){return 'Calf Release eases your calf tightness from '+a+' to '+b+' on average.'},relTrend:function(a,b){return 'Your calves start sessions less tight: '+a+' → '+b+'.'},
 kwIns:function(s,a,b){return 'Your '+s+' ankle bend (knee-to-wall) went from '+a+' to '+b+' cm.'},kwLag:function(s,a,b){return 'Your '+s+' ankle is stiffer ('+a+' vs '+b+' cm), so Calf Release gives it 10 s extra.'},
 swayIns:function(s,a,b){return s+' foot steadiness score: '+a+' → '+b+'.'},swayLag:function(s,a,b){return 'Your '+s+' foot wobbles more on the phone meter ('+a+' vs '+b+').'},
 progIns:function(n,d){return n+': day '+d+' of 10.'},
 discMore:' Nerve flossing should feel like a mild pull only: stop if it’s sharp, tingly or numb. Floss bands: never longer than 2 minutes; stop at numbness, colour change or pain, and skip them with circulation or clotting problems.'
});
Object.assign(T.ja,{
 oneCalf:'かたい方のふくらはぎ',needsBand:'フロスバンドが必要',safety:'安全のために',beanSays:'コーチ・ビーンより',
 relT:'カーフ・リリース',relSub:'ふくらはぎがかたい・つまる感じ？ストレッチ＋神経フロスで約2分。',relGo:'カーフ・リリース開始',relAfter:'カーフ・リリース（約2分）',relDone:'カーフ・リリース完了！',
 tightQ:'ふくらはぎのかたさは？（0＝やわらかい、10＝とてもかたい）',loose:'やわらかい',vtight:'とてもかたい',tightB:'前のかたさ',tightA:'後のかたさ',
 band:'フロスバンドを持っている',bandS:'カーフ・リリースに任意のフロスバンドの動きを追加',
 chTight:'ふくらはぎのかたさ（0〜10）',chKw:'足首の曲がり · ひざタッチテスト（cm）',chSway:'安定スコア（スマホ計測）',kwL:'左',kwR:'右',
 ckKw:'ひざタッチテスト',ckKwHow:'壁に向かい、足を壁に向けて立ちます。かかとを床につけたまま、ひざを曲げて壁にタッチ。ひざがぎりぎり届くところまで足を後ろへずらし、親指から壁までの距離を測ります。',cm:'cm',
 relStretchAlt:'1日おきに、3分メニューにふくらはぎストレッチが1つ入ります。',
 progs:'あなたのプログラム',progsSub:'お悩み別の10日間プログラム。毎日の3分と一緒に、いくつでも同時に進められます。',progAdd:'プログラムを見る',progMain:'かかと＆ふくらはぎ改善',progMainSub:'毎日の3分プラン（基本）。カーフ・リリースつき。',
 day:'日目',dayOf:function(d){return d+'日目 / 10日'},startDay:function(d){return d+'日目をはじめる'},addProg:'プログラムを追加',removeProg:'プログラムを外す',active:'実施中',about:'このお悩みについて',
 stage:['1〜3日目 · 落ち着かせて目覚めさせる','4〜6日目 · きたえる','7〜10日目 · 強化とチャレンジ'],progTime:'1日 約3〜10分',restart:'解放済みの日はタップしてやり直せます。',
 readyRule:'毎回、今の痛みと翌朝の感じを聞きます。痛み3/10以下で翌朝悪化していなければ次の日へ。痛み4〜5なら同じ日をもう一度（少し軽め）。痛み6以上、または2回続けて悪化なら1日もどって休みましょう。痛みが増え続けるなら理学療法士へ。',
 readyQ:'今、気になる部分の痛みは？（0〜10）',respQ:'前回のセッションのあと、翌朝の感じは…',resp:['良くなった','変わらない','悪くなった'],
 pgNext:function(d){return '次へ進む準備OK！'+d+'日目が解放されました。'},pgRepeat:'次へ進む前に、この日をもう一度やろう。',pgBack:'痛みが増えたので、1日もどしました。必要なら休んで、痛みが続くなら理学療法士に相談してね。',pgGrad:'プログラム完了！週2〜3回続けて、成果をキープしよう。',
 progDone:'完了',
 libSearch:'動きを検索',setupL:'設定',setupMore:'ほかの設定（面ファスナーのストリップを動かす）。それぞれ10段階のレベルがライブラリにあります：座って、キックスタンド、片足、腕組み、目を閉じる、コーナータップ、エアプレーン、エアプレーン＋ボール、ツリーポーズ、深い片足スクワット。',dMix:'ミックス軸 · 前は左右、かかとは前後',mixT:'ミックス軸',mixS:'前のダボはたて、かかとのダボは横向き。前とうしろが別の方向にゆれます。いちばんむずかしいコントロール用。',lvlL:'レベル',bodyL:'部位',goalL:'目的',buseL:'ボード',easier:'やさしく',harder:'むずかしく',orig:'アップ図',nMoves:function(a,b){return '全'+a+'種目 · ボード使用'+b},clearF:'条件をクリア',demoL:'コーチ・ビーンのお手本',allAreas:'すべて',favs:'★ お気に入り',byProg:'プログラム',noMoves:'該当する動きがありません。',inProgs:'使われているプログラム',
 remT:'毎日のリマインダー',remS:'この時間にアプリ内でコーチ・ビーンがお知らせします。',remOn:'リマインダー',remTime:'時間',remIcs:'カレンダーに追加（.ics）',remIcsS:'通知つきの毎日くり返す予定を作ります。アプリを閉じていても届きます。',
 remNotif:'通知を許可',remNotifS:'スマホの通知は、アプリを開いている時や使った直後だけ表示されます（サーバーなし）。iPhoneは先にホーム画面に追加してください。確実に通知したい場合はカレンダーの予定を使ってください。',
 remNotifOn:'通知は許可されています',remNotifNo:'この環境では通知を使えません',nudge:'パワービーンの時間だよ！3分、いこう！',remIcsDone:'カレンダーファイルを保存しました',
 install:'ホーム画面に追加',installS:'iPhone：Safari → 共有 → ホーム画面に追加。全画面で開き、オフラインでも使えます。',
 meterT:'スマホ・バランス計',meterS:'スマホのモーションセンサーでゆれを測ります。',meterHow:'スマホを画面を外に向けてすねにぴったり当てる（長い靴下にはさんでもOK）か、ボードの上に平らに置きます。片足で立ち、20秒できるだけ静かに。',
 meterEnable:'モーションセンサーを有効にする',meterStart:'20秒テスト開始',meterTouch:'足がついた',meterNo:'この端末にはモーションセンサーがないので、ストップウォッチのバランステストを使ってください。',meterDenied:'モーションへのアクセスが許可されませんでした。ブラウザの設定で許可できます。',
 meterScore:'安定スコア',meterWob:'ゆれ',meterMode:['床 · 目を開けて','床 · 目を閉じて','ボードの上'],meterSaved:'保存しました！',hold:'静かにキープ',
 asT:'足と姿勢チェック',asSub:'写真・チェックリスト・テストで行うセルフチェック。約10分。2週間ごとに再テスト。',asGo:'チェック開始',asDue:'足と姿勢チェックの再テストの時期です',asLast:function(d){return '前回：'+d},
 asFlagsT:'まず、危険なサインはない？',asFlagsS:'ひとつでも当てはまる場合は、トレーニングの前に医師の診察を受けてください。',
 flags:['ふくらはぎやアキレス腱の突然の強い痛み・ブチッという感覚','ふくらはぎの腫れ・赤み・熱感','治らないしびれ・チクチク・力が入らない','足に体重をかけられない・4歩歩けない','夜間や安静時に目が覚めるほどの痛み','最近のケガ、発熱、体調不良'],
 flagsNone:'どれも当てはまらない',flagsStop:'トレーニングの前に医師の診察を受けてください。中には重い病気（ふくらはぎの血栓や腱の断裂など）のこともあります。コーチ・ビーンは待ってるよ！',flagsAnyway:'続ける（診察済み）',
 asPhotosT:'ガイドつき写真（任意）',asPhotosS:'はだしで短パン、スマホはひざの高さで約2m離して。だれかに撮ってもらうかセルフタイマーで。写真はこのスマホだけに保存されます。',
 photoSlots:['うしろ · 立つ','横 · 立つ','前 · 立つ','片足スクワット · うしろから'],
 asHeelT:'うしろから見たかかと',asArchT:'アーチの高さ（内側・立った状態）',asSquatT:'片足ミニスクワット：ひざは内に入る？',asSquatS:'片足で立ち、ひざを少し曲げるのを5回。鏡か写真でひざを見ます。',asToeT:'リラックスして立った時のつま先の開き',
 heel4:['まっすぐ','少し内向き','はっきり内向き','外向き'],arch3:['高い','ふつう','低い・扁平'],squat3:['つま先の上にある','少し内に入る','大きく内に入る'],toe3:['ほぼまっすぐ','少し外向き','かなり外向き'],
 asKwT:'ひざタッチテスト（cm）',asCalfT:'限界までカーフレイズ',asEyesT:'目を閉じて片足バランス',asEyesS:'壁のそばで。ストップウォッチで測り、スマホ計測も使えます。',useMeter:'スマホ計測を使う',
 asNavT:'舟状骨の落ち込み（任意）',asNavS:'座って足を床につけアーチをゆるめ、足の内側の骨のでっぱり（舟状骨）に印をつけます。立ち上がって何mm下がったか測ります。10mm以上ならアーチが大きく落ちるサイン。',mm:'mm',skipOpt:'スキップ（任意）',
 asTightT:'ふくらはぎのかたさと痛みマップ',asMapS:'痛いところをタップ（もう一度タップで解除）。',
 areasPain:{heel:'かかと（裏）',arch:'土踏まず',achilles:'アキレス腱',calf:'ふくらはぎ',inner:'内くるぶし',outer:'外くるぶし',front:'足首の前',shin:'すね'},
 sprainQ:'この足首をねんざ（ひねった）したことは？',sprainL:'左',sprainR:'右',
 asResT:'結果',asSelf:'これはセルフチェックで、診断ではありません。正確な評価は理学療法士か歩行分析で受けてください。',
 recT:'おすすめのプログラム',recStart:'追加',recWhy:'理由',
 pat:{over:function(s){return 'オーバープロネーションのサイン（かかとが内に倒れる・アーチが低い'+s+'）'},sup:'回外（スピネーション）のサイン（ハイアーチ・かかとが外に倒れる）',df:function(a,b){return '足首の背屈制限（ひざタッチ 左'+a+'cm・右'+b+'cm）'},
  calfWeak:function(s,a,b){return s+'のふくらはぎが弱め（'+a+'回 対 '+b+'回）'},calfLow:function(n){return 'ふくらはぎの持久力が低め（良い方で'+n+'回。多くの大人は20回以上）'},
  knee:'片足スクワットでひざが内に入る（お尻のコントロール）',toe:'つま先がかなり外を向く（足首のかたさと関係することが多い）',bal:'目を閉じたバランスが不安定',tight:function(n){return 'ふくらはぎがかたい（'+n+'/10）'},nav:function(n){return 'アーチの落ち込みが大きい（'+n+'mm）'},
  none:'大きな問題パターンはなし。いいね！筋力づくりを続けよう。',lead:'コーチ・ビーンの見立て：',and:'、さらに',comma:'、'},
 why:{ptt:'かかとが内に倒れる・アーチが下がる',df:'足首が曲がりにくい',pf:'かかと・土踏まずの痛み',ach:'アキレス腱の痛み・ふくらはぎが弱い',lat:'外側のねんざ歴・バランスが不安定',med:'内くるぶしの痛み',per:'外くるぶしの痛み',ant:'足首の前・すねの痛み',gen:'足首全体のかたさ',rel:'ふくらはぎのかたさ'},
 asCmpT:'ビフォー／アフター',asFirst:'初回',asLatest:'最新',
 asNo:'まだチェックがありません。',
 relInsT:function(a,b){return 'カーフ・リリースで、ふくらはぎのかたさが平均'+a+'から'+b+'に下がっているよ。'},relTrend:function(a,b){return 'セッション前のかたさが下がってきたよ：'+a+' → '+b+'。'},
 kwIns:function(s,a,b){return s+'足首の曲がり（ひざタッチ）が'+a+'cmから'+b+'cmになったよ。'},kwLag:function(s,a,b){return s+'の足首がかため（'+a+'cm 対 '+b+'cm）なので、カーフ・リリースでそちらに10秒追加したよ。'},
 swayIns:function(s,a,b){return s+'足の安定スコア：'+a+' → '+b+'。'},swayLag:function(s,a,b){return 'スマホ計測で'+s+'足のゆれが大きめ（'+a+' 対 '+b+'）。'},
 progIns:function(n,d){return n+'：'+d+'日目 / 10日。'},
 discMore:'神経フロスは軽く引っぱられる程度に：鋭い痛み・ピリピリ・しびれが出たら中止。フロスバンドは2分以上巻かず、しびれ・色の変化・痛みが出たら中止。血行や血栓の問題がある場合は使わないでください。'
});
T.en.disc+=T.en.discMore;T.ja.disc+=T.ja.discMore;

/* ---------------- state ---------------- */
var S;
function fresh(){return {v:1,lang:(navigator.language||'').indexOf('ja')===0?'ja':'en',music:true,sound:true,voice:true,created:Date.now(),onboarded:false,
 phase:1,phaseStart:Date.now(),easy:false,unlocked:false,sessions:[],checks:[],note:null,band:false,progs:{},fav:{},sway:[],assess:[],rem:{on:false,time:'19:00'}}}
function load(){try{S=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){S=null}if(!S||S.v!==1)S=fresh();var f0=fresh();['band','progs','fav','sway','assess','rem'].forEach(function(k){if(S[k]==null)S[k]=f0[k]})}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast('Storage full')}}
load();
var L=function(){return T[S.lang]};
function tx(o){return o[S.lang]||o.en}
/* ---------------- helpers ---------------- */
function pad(n){return (n<10?'0':'')+n}
function dayStr(t){var d=new Date(t);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function today(){return dayStr(Date.now())}
function daysBetween(a,b){return Math.round((new Date(b+'T12:00:00')-new Date(a+'T12:00:00'))/864e5)}
function fmtT(s){s=Math.max(0,Math.round(s));return Math.floor(s/60)+':'+pad(s%60)}
function fmtDate(t){var d=new Date(t);return S.lang==='ja'?(d.getMonth()+1)+'/'+d.getDate():(['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][d.getMonth()]+' '+d.getDate())}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var tt=0;function toast(m){var e=$('toast');e.textContent=m;e.classList.add('on');clearTimeout(tt);tt=setTimeout(function(){e.classList.remove('on')},2600)}
function coach(img,text,cls){return '<div class="coach '+(cls||'')+'"><img class="bob" src="'+bimg(img)+'" alt="Coach Bean"><div class="bubble">'+text+'</div></div>'}
function doneSessions(){return S.sessions.filter(function(s){return s.completed})}
function mainSessions(){return doneSessions().filter(function(s){return !s.kind||s.kind==='main'})}
function mainDays(){var o={};mainSessions().forEach(function(s){o[s.day]=1});return o}
function doneDays(){var o={};doneSessions().forEach(function(s){o[s.day]=(o[s.day]||0)+1});return o}
function streak(){var dd=doneDays(),n=0,d=new Date();if(!dd[dayStr(d)])d.setDate(d.getDate()-1);while(dd[dayStr(d)]){n++;d.setDate(d.getDate()-1)}return n}
function lastCheck(){return S.checks.length?S.checks[S.checks.length-1]:null}
function checkDue(){var c=lastCheck();if(!c)return 'base';return daysBetween(c.day,today())>=7?'week':null}
function programWeek(){var first=S.checks.length?S.checks[0].day:(S.sessions.length?S.sessions[0].day:today());return Math.floor(daysBetween(first,today())/7)+1}
function val(c,k,s){return c&&c[k]&&c[k][s]!=null?c[k][s]:null}
/* weaker side from the latest check-in */
function weakInfo(){
 var c=lastCheck();if(!c)return null;var worst=null;
 ['calf','balB','balF'].forEach(function(k){var l=val(c,k,'L'),r=val(c,k,'R');if(l==null||r==null)return;var mx=Math.max(l,r),mn=Math.min(l,r);if(mx<=0)return;
  var ratio=mn/mx;if(ratio<0.85&&(!worst||ratio<worst.ratio))worst={k:k,ratio:ratio,side:l<r?'L':'R',a:mn,b:mx}});
 return worst;
}
/* ---------------- program / plan ---------------- */
function rotIndex(){return mainSessions().length}
function buildPlan(){
 var p=S.phase,pool=D.POOLS[p],r=rotIndex(),slots=['A','B','C','D','E'],used={},items=[];
 var alt=r%2===1;
 slots.forEach(function(sl,k){var list=pool[sl],id=null;
  if(sl==='E'&&alt){var sid=(r>>1)%2?'soleus':'calfwall';if(!used[sid]){used[sid]=1;items.push({id:sid,sides:'LR',secs:15,L:15,R:15,tempo:0,rel:true})}return}
  for(var j=0;j<list.length;j++){var c=list[(r+j+k)%list.length];if(!used[c]){id=c;break}}
  if(!id)return;if(S.easy&&D.EASY_SWAP[id]&&!used[D.EASY_SWAP[id]])id=D.EASY_SWAP[id];
  if(used[id])return;used[id]=1;
  var x=X[id],base=Math.round(Math.min(x.secs,x.sides==='LR'?15:30)*(S.easy?0.8:1));
  items.push({id:id,sides:x.sides,secs:base,L:base,R:base,tempo:x.tempo});
 });
 var w=weakInfo(),bonus=null;
 if(w&&!S.easy){items.forEach(function(it){if(it.sides==='LR')it[w.side]+=5});
  if(w.k==='calf'&&w.ratio<0.8)bonus={id:'slcalf',side:w.side};}
 if(bonus&&!used[bonus.id]&&X[bonus.id].sides==='LR'){items.push({id:bonus.id,sides:'ONE',secs:15,L:bonus.side==='L'?15:0,R:bonus.side==='R'?15:0,tempo:X[bonus.id].tempo,bonus:bonus.side})}
 items.unshift({id:'anklepump',sides:'both',secs:15,L:15,R:15,tempo:2,warm:true});
 if(bonus&&planTotal(items)>215){for(var q=items.length-2;q>0;q--){if(!items[q].bonus){items.splice(q,1);break}}}
 return {items:items,weak:w,total:planTotal(items)};
}
var READY=5,SWITCH=3;
function itemSecs(it){return it.sides==='LR'?it.L+it.R+SWITCH:(it.sides==='ONE'?(it.L||it.R):it.secs)}
function planTotal(items){return items.reduce(function(a,it){return a+READY+itemSecs(it)},0)}
/* ---------------- progression ---------------- */
function evalProgress(){
 var msgs=[],ds=mainSessions(),last3=ds.slice(-3);
 var flare=last3.filter(function(s){return s.painA!=null&&(s.painA>=5||(s.painB!=null&&s.painA-s.painB>=2))}).length;
 var lastA=ds.length?ds[ds.length-1].painA:null;
 if(!S.easy&&(flare>=2||(lastA!=null&&lastA>=6))){S.easy=true;msgs.push(L().ins.painUp)}
 else if(S.easy&&last3.length===3&&last3.every(function(s){return s.painA!=null&&s.painA<=3})){S.easy=false}
 var p=S.phase,tg=D.TARGETS[p],c=lastCheck();
 if(p<4&&tg&&c&&!S.easy){
  var inPhase=ds.filter(function(s){return s.t>=S.phaseStart}).length,days=daysBetween(dayStr(S.phaseStart),today());
  var l=val(c,tg.k,'L'),r=val(c,tg.k,'R'),pain=ds.slice(-5).map(function(s){return s.painA}).filter(function(v){return v!=null});
  var avg=pain.length?pain.reduce(function(a,b){return a+b},0)/pain.length:0;
  if(inPhase>=8&&days>=10&&l!=null&&r!=null&&Math.min(l,r)>=tg.v&&avg<=3){S.phase=p+1;S.phaseStart=Date.now();msgs.push(L().ins.advanced(p+1))}
 }
 save();return msgs;
}
/* ---------------- tabs / views ---------------- */
var tab='today';
function setTab(t){tab=t;[].forEach.call(document.querySelectorAll('#tabs button'),function(b){b.classList.toggle('on',b.dataset.tab===t)});render();view.scrollTop=0}
function applyLang(){document.documentElement.lang=S.lang;$('langBtn').textContent=S.lang==='ja'?'EN':'日本語';
 [].forEach.call(document.querySelectorAll('[data-t]'),function(e){e.textContent=L()[e.dataset.t]});musicIcon()}
function musicIcon(){$('musicBtn').innerHTML=S.music?'<svg viewBox="0 0 24 24"><path d="M9 18a3 3 0 1 1-2-2.8V5l12-2v12a3 3 0 1 1-2-2.8V6.3L9 7.6z" fill="#ff7a45"/></svg>':'<svg viewBox="0 0 24 24"><path d="M9 18a3 3 0 1 1-2-2.8V5l12-2v12a3 3 0 1 1-2-2.8V6.3L9 7.6z" fill="#bba893"/><path d="M3 3l18 18" stroke="#bba893" stroke-width="2.4"/></svg>';
 $('musicBtn').setAttribute('aria-label',L().music)}
function render(){applyLang();if(tab==='today')vToday();else if(tab==='progress')vProgress();else if(tab==='moves')vMoves();else vOptions()}
function setupOf(d){var r=null;(D.SETUPS||[]).forEach(function(S){if(S.d===d)r=S});return r}
function dName(d){var l=L();if(d==='len')return l.dLen;if(d==='mix')return l.dMix;if(d==='cross')return l.dCross;var S=setupOf(d);return S?tx(S)[0]:l.dCross}
function dSym(d){return ({len:'↔',mix:'↔↕',cross:'↕',ff:'◐',rf:'◑',med:'◿',off:'⇥',dgf:'⤢',dgh:'⤡',mix2:'↕↔'})[d]||'↕'}
function tagsFor(x){var l=L(),h='';if(x.board){h+='<span class="tag or">'+l.board+'</span><span class="tag">'+dName(x.board.d)+'</span><span class="tag gr">'+({heel:l.lHeel,fore:l.lFore,both:l.lBoth})[x.board.load]+'</span>'}else h+='<span class="tag">'+l.offBoard+'</span>';return h}
function tagsShort(x){var l=L(),lv=x.lvl?'<span class="tag lv'+x.lvl+'">'+tx(D.LV[x.lvl])+'</span>':'';if(!x.board)return lv+'<span class="tag">'+l.offBoard+'</span>';return lv+'<span class="tag or">'+l.board+' '+dSym(x.board.d)+'</span><span class="tag gr">'+({heel:l.lHeelS,fore:l.lForeS,both:l.lBothS})[x.board.load]+'</span>'}
function illOf(x,side,still){if(x.demo&&window.PB_BEAN)return PB_BEAN.render(x.demo,{mirror:side==='L',still:still});var h=ILL[x.ill]?ILL[x.ill]():'';if(side==='L')h=h.replace('<svg class="ill"','<svg class="ill" style="transform:scaleX(-1)"');return h}
function thumbOf(x){var h=illOf(x,null,true);return x.demo?h.replace('viewBox="0 0 240 170"','viewBox="36 4 168 166"'):h}
function doseText(it){var l=L();if(it.sides==='LR')return (it.L===it.R?it.L+l.sec+' · '+l.eachSide:l.L+' '+it.L+l.sec+' / '+l.R+' '+it.R+l.sec);if(it.sides==='ONE')return (it.bonus==='L'?l.L:l.R)+' '+(it.L||it.R)+l.sec;return it.secs+l.sec}
function vToday(){
 var l=L(),plan=buildPlan(),dd=mainDays(),doneToday=!!dd[today()],due=checkDue(),ph=D.PHASES[S.phase];
 var greet=!S.sessions.length?l.hi_new:(doneToday?l.hi_done:l.hi_day[new Date().getDate()%l.hi_day.length]);
 var h='<div class="hero">'+coach(doneToday?'wink':'cheer',greet)+
  '<div class="stats"><div class="stat"><b>'+streak()+'</b><span>'+l.streak+'</span></div><div class="stat"><b>'+doneSessions().length+'</b><span>'+l.sessions+'</span></div><div class="stat"><b>'+Math.round(doneSessions().reduce(function(a,s){return a+(s.dur||0)},0)/60)+'</b><span>'+l.minutes+'</span></div></div>'+
  '<div class="row"><div class="grow"><div class="pstate">'+l.phase+' '+S.phase+' · '+(S.lang==='ja'?programWeek()+l.week:l.week+' '+programWeek())+'</div><b style="font-size:17px">'+tx(ph)[0]+'</b><div class="muted small">'+tx(ph)[1]+'</div></div></div>'+
  '<div class="phasebar">'+[1,2,3,4].map(function(i){return '<i class="'+(i<S.phase?'on':i===S.phase?'cur':'')+'"></i>'}).join('')+'</div></div>';
 if(nudged&&!doneToday)h+=coach('wow','⏰ '+l.nudge);
 var ad=assessDue();if(ad)h+='<div class="card asc"><div class="row"><div class="grow"><h3>'+(ad==='due'?l.asDue:l.asT)+'</h3><p class="muted small">'+(ad==='due'?l.asLast(fmtDate(S.assess[S.assess.length-1].t)):l.asSub)+'</p></div><div class="th">'+ILL.painmap({})+'</div></div><button class="btn green" data-act="assess">'+l.asGo+'</button></div>';
 if(due){h+='<div class="card"><h3>'+(due==='base'?l.baseline:l.checkDue)+'</h3><p class="muted">'+(due==='base'?l.baselineSub:l.checkDueSub)+'</p><div style="height:10px"></div><button class="btn green" data-act="check">'+l.checkGo+'</button></div>'}
 h+='<div class="card"><div class="row"><h3 class="grow">'+l.today+'</h3><span class="tag or">≈ '+fmtT(plan.total)+'</span></div>';
 if(S.easy)h+='<p class="muted" style="margin:4px 0">🩹 '+l.easyOn+'</p>';
 if(plan.weak&&!S.easy)h+='<p class="muted" style="margin:4px 0">⚖️ '+l.biasOn(plan.weak.side==='L'?l.left:l.right,l.ins.names[plan.weak.k])+'</p>';
 h+='<ul class="plan">'+plan.items.map(function(it){var x=X[it.id];return '<li data-act="info" data-id="'+it.id+'"><div class="th">'+thumbOf(x)+'</div><div class="grow"><div class="nm">'+tx(x).n+(it.bonus?' ＋':'')+'</div><div class="sb">'+tx(x).sub+'</div><div>'+tagsShort(x)+'<span class="tag tm">⏱ '+doseText(it)+'</span></div></div></li>'}).join('')+'</ul>'+
  (plan.items.some(function(it){return it.rel})?'<p class="muted small" style="margin:0 0 8px">🧘 '+l.relStretchAlt+'</p>':'')+'<button class="btn" data-act="start">▶ '+(doneToday?l.again:l.start)+'</button></div>';
 h+=relCard()+progCard();
 h+='<p class="disc">⚠️ '+l.disc+'</p>';
 view.innerHTML=h;
}
/* ---------------- charts ---------------- */
function lineChart(series,opt){
 opt=opt||{};var W=320,H=150,pl=28,pr=14,pt=10,pb=22,n=0,ymax=opt.ymax||0;
 series.forEach(function(s){n=Math.max(n,s.pts.length);s.pts.forEach(function(p){if(p!=null&&p>ymax)ymax=p})});
 if(!ymax)ymax=10;if(!opt.ymax){var raw=ymax*1.1/4,st0=[1,2,5,10,20,25,50].filter(function(q){return q>=raw})[0]||100;ymax=st0*4}
 var xs=function(i){return pl+(n<=1?(W-pl-pr)/2:i*(W-pl-pr)/(n-1))},ys=function(v){return pt+(H-pt-pb)*(1-v/ymax)};
 var g='<svg class="chart" viewBox="0 0 '+W+' '+H+'">';
 for(var k=0;k<=4;k++){var v=ymax*k/4,y=ys(v);g+='<line x1="'+pl+'" x2="'+(W-pr)+'" y1="'+y+'" y2="'+y+'" stroke="#f0e2d0" stroke-width="1"/><text x="'+(pl-4)+'" y="'+(y+3.5)+'" font-size="9" fill="#9a8774" text-anchor="end">'+(opt.pct?Math.round(v)+'%':Math.round(v*10)/10)+'</text>'}
 if(opt.band!=null)g+='<rect x="'+pl+'" y="'+ys(100)+'" width="'+(W-pl-pr)+'" height="'+(ys(opt.band)-ys(100))+'" fill="#7cb34222"/>';
 var xstep=Math.max(1,Math.ceil(n/6));(opt.xl||[]).forEach(function(t,i){if(t&&(i===n-1||(i%xstep===0&&n-1-i>=xstep)))g+='<text x="'+xs(i)+'" y="'+(H-6)+'" font-size="9" fill="#9a8774" text-anchor="'+(i===n-1&&n>1?'end':i===0&&n>1?'start':'middle')+'">'+t+'</text>'});
 series.forEach(function(s){var d='',first=true;s.pts.forEach(function(p,i){if(p==null)return;d+=(first?'M':'L')+xs(i).toFixed(1)+','+ys(p).toFixed(1);first=false});
  g+='<path d="'+d+'" fill="none" stroke="'+s.c+'" stroke-width="'+(s.w||2.6)+'" stroke-linejoin="round" stroke-linecap="round"'+(s.dash?' stroke-dasharray="5 4"':'')+'/>';
  if(n<=16)s.pts.forEach(function(p,i){if(p!=null)g+='<circle cx="'+xs(i).toFixed(1)+'" cy="'+ys(p).toFixed(1)+'" r="3" fill="#fff" stroke="'+s.c+'" stroke-width="2"/>'})});
 return g+'</svg><div class="legend">'+series.map(function(s){return '<span><i style="background:'+s.c+'"></i>'+s.name+'</span>'}).join('')+'</div>';
}
function calendar(){
 var dd=doneDays(),l=L(),d=new Date();d.setHours(12);var end=new Date(d);end.setDate(end.getDate()+(6-end.getDay()));var start=new Date(end);start.setDate(start.getDate()-55);
 var h='<div class="calh">'+l.days.map(function(x){return '<span>'+x+'</span>'}).join('')+'</div><div class="cal">';
 for(var t=new Date(start);t<=end;t.setDate(t.getDate()+1)){var k=dayStr(t),c=dd[k]?(dd[k]>1?'d2':'d1'):'';if(t>d)c='fut';if(k===today())c+=' today';h+='<i class="'+c+'" title="'+k+'"></i>'}
 return h+'</div>';
}
/* ---------------- insights ---------------- */
function insights(){
 var l=L(),I=l.ins,out=[],cs=S.checks;
 if(!cs.length){out.push(['📋',I.noCheck]);return out}
 var a=cs[0],b=cs[cs.length-1],sideW=function(s){return s==='L'?l.left:l.right};
 if(cs.length===1)out.push(['📋',I.oneCheck]);
 else{
  var gains=[];
  ['balF','balB','calf'].forEach(function(k){['L','R'].forEach(function(s){var x=val(a,k,s),y=val(b,k,s);if(x==null||y==null||x<=0)return;
   var p=Math.round((y-x)/x*100);gains.push({k:k,s:s,p:p,x:x,y:y})})});
  gains.sort(function(p,q){return q.p-p.p});
  var wk=S.lang==='ja'?l.week1:l.week1;
  gains.slice(0,2).forEach(function(g){if(g.p>=5){var what=S.lang==='ja'?(sideW(g.s)+'足の'+I.names[g.k]):((g.s==='L'?'Left-foot ':'Right-foot ')+I.names[g.k]);var u=g.k==='calf'?'':(S.lang==='ja'?'秒':' s');out.push(['📈',I.up(what,g.p,g.x+u,g.y+u,wk)])}});
  var dn=gains.filter(function(g){return g.p<=-15}).slice(-1)[0];
  if(dn){var what2=S.lang==='ja'?(sideW(dn.s)+'足の'+I.names[dn.k]):((dn.s==='L'?'Left-foot ':'Right-foot ')+I.names[dn.k]);out.push(['🌧️',I.down(what2,-dn.p,dn.x,dn.y)])}
  ['L','R'].forEach(function(s){var x=val(a,'heel',s),y=val(b,'heel',s);if(x!=null&&y!=null&&y<x)out.push(['🦶',I.heel(sideW(s),l.heel[x],l.heel[y])])});
 }
 var w=weakInfo();
 if(w)out.push(['⚖️',I.lag(sideW(w.side),I.names[w.k],w.a,w.b)]);
 else if(cs.length>1&&val(b,'calf','L')!=null)out.push(['⚖️',I.even]);
 var ds=doneSessions().filter(function(s){return s.painA!=null});
 if(ds.length>=6){var f=ds.slice(0,5),g2=ds.slice(-5),av=function(arr){return Math.round(arr.reduce(function(a,s){return a+s.painA},0)/arr.length*10)/10};
  var p1=av(f),p2=av(g2);if(S.easy)out.push(['🩹',I.painUp]);else if(p2<p1-0.4)out.push(['💚',I.painDown(p1,p2)]);else if(p2<=2)out.push(['💚',I.painLow])}
 var dd=doneDays(),n7=0;for(var i=0;i<7;i++){var t=new Date();t.setDate(t.getDate()-i);if(dd[dayStr(t)])n7++}
 if(doneSessions().length){out.push(['📅',I.days(n7)]);var st=streak();if(st>=3)out.push(['🔥',I.streak(st)])}
 var p=S.phase,tg=D.TARGETS[p];
 if(p>=4)out.push(['🏆',I.final]);
 else if(tg){var L0=val(b,tg.k,'L'),R0=val(b,tg.k,'R'),fn={balF:I.tgBalF,balB:I.tgBalB,calf:I.tgCalf}[tg.k];
  if(L0!=null&&R0!=null&&Math.min(L0,R0)>=tg.v)out.push(['✅',I.tgMet(p+1)]);else out.push(['🎯',I.target(p+1,fn(L0==null?'–':L0,R0==null?'–':R0))]);
  var inPhase=doneSessions().filter(function(s){return s.t>=S.phaseStart}).length;if(inPhase<8)out.push(['🎯',I.tgMore(8-inPhase)])}
 return out.concat(insights2());
}
function relCard(){
 var l=L(),rp=buildRelease(),rs=relSessions(),dn=rs.some(function(s){return s.day===today()}),lt=rs.filter(function(s){return s.tightA!=null}).slice(-1)[0];
 return '<div class="card rel"><div class="row"><h3 class="grow">🧘 '+l.relT+'</h3><span class="tag or">≈ '+fmtT(rp.total)+'</span></div><p class="muted small">'+l.relSub+'</p>'+
  (rp.weak?'<p class="muted small">⚖️ '+l.kwLag(rp.weak.side==='L'?l.left:l.right,rp.weak.a,rp.weak.b)+'</p>':'')+
  '<ul class="plan">'+rp.items.map(function(it){var x=X[it.id];return '<li data-act="info" data-id="'+it.id+'"><div class="th">'+thumbOf(x)+'</div><div class="grow"><div class="nm">'+tx(x).n+'</div><div>'+(x.opt==='band'?'<span class="tag rd">'+l.needsBand+'</span>':'')+'<span class="tag tm">⏱ '+(it.sides==='one'?it.secs+l.sec+' · '+l.oneCalf:doseText(it))+'</span></div></div></li>'}).join('')+'</ul>'+
  (lt?'<p class="muted small">'+l.tightB+' '+lt.tightB+' → '+l.tightA+' '+lt.tightA+' ('+fmtDate(lt.t)+')</p>':'')+
  '<button class="btn '+(dn?'ghost':'green')+'" data-act="release">'+(dn?'✓ ':'▶ ')+l.relGo+'</button></div>';
}
/* ================= v1.2: release, programs, library, reminders, balance meter, assessment ================= */
var PG=D.PROGS,AREAS=D.AREAS;
function relSessions(){return S.sessions.filter(function(s){return s.completed&&s.kind==='release'})}
function lastKw(){for(var i=S.checks.length-1;i>=0;i--){var c=S.checks[i];if(c.kw&&c.kw.L!=null&&c.kw.R!=null)return c}return null}
function kwSide(){var c=lastKw();if(!c)return null;var a=c.kw.L,b=c.kw.R;if(Math.abs(a-b)<1.5)return null;return {side:a<b?'L':'R',a:Math.min(a,b),b:Math.max(a,b)}}
function buildRelease(){
 var r=relSessions().length,st=r%2?'soleus':'calfwall',items=[{id:st,sides:'LR',secs:30,L:30,R:30,tempo:0}],kw=kwSide();
 if(kw)items[0][kw.side]+=10;
 items.push({id:'nfloss',sides:'LR',secs:25,L:25,R:25,tempo:2.5});
 if(S.band)items.push({id:'tfloss',sides:'one',secs:75,tempo:2});
 return {items:items,weak:kw,total:planTotal(items)};
}
function progState(id){return S.progs[id]}
function progList(id,day,stg){var base=PG[id].st[stg],add=(PG[id].add||[])[stg]||[],out=[],seen={};
 function push(m){if(m&&X[m]&&!seen[m]&&out.length<5){seen[m]=1;out.push(m)}}
 push(base[0]);if(add.length){push(add[(day-1)%add.length]);if(add.length>2)push(add[day%add.length])}
 var rest=base.slice(1);for(var i=0;i<rest.length;i++)push(rest[(i+day)%rest.length]);return out}
function buildProgDay(id,day){
 var stg=day<=3?0:day<=6?1:2,ps=S.progs[id]||{},sc=(1+0.05*(day-1))*(ps.easy?0.8:1),items=[];
 progList(id,day,stg).forEach(function(mid){var x=X[mid];
  if(x.sides==='LR'){var s=Math.min(30,Math.round(Math.min(x.secs,30)*sc/5)*5);items.push({id:mid,sides:'LR',secs:s,L:s,R:s,tempo:x.tempo})}
  else {var s2=Math.min(45,Math.round(Math.min(x.secs,40)*sc/5)*5);items.push({id:mid,sides:x.sides,secs:s2,L:s2,R:s2,tempo:x.tempo})}});
 var guard=0;while(planTotal(items)>215&&guard++<20){var big=null;items.forEach(function(it){if(it.secs>10&&(!big||it.secs>big.secs))big=it});if(!big)break;big.secs-=5;big.L=big.R=big.secs}
 return {items:items,weak:null,total:planTotal(items),stage:stg};
}
function progAfter(id,day,pre,painA){
 var l=L(),ps=S.progs[id];if(!ps)return [];var msg,prev=ps.log.length?ps.log[ps.log.length-1]:null;
 var pb=pre.painB==null?0:pre.painB,pa=painA==null?pb:painA,resp=pre.resp;
 ps.log.push({t:Date.now(),day:day,painB:pre.painB,painA:painA,resp:resp});
 if(pb>=6||pa>=6||(resp===2&&prev&&prev.resp===2)){ps.day=Math.max(1,day-1);ps.easy=true;msg=l.pgBack}
 else if(pb<=3&&pa<=Math.max(3,pb+1)&&resp!==2){ps.easy=false;if(day>=10){ps.done=true;ps.day=10;msg=l.pgGrad}else{if(day>=ps.day){ps.day=day+1}ps.max=Math.max(ps.max||1,ps.day);msg=l.pgNext(Math.min(10,day+1))}}
 else{ps.easy=pb>=4||pa>=4;msg=l.pgRepeat}
 ps.max=Math.max(ps.max||1,ps.day);save();return [msg];
}
function progName(id){return id==='main'?L().progMain:tx(PG[id])[0]}
/* ---------- programs UI ---------- */
function progCard(){
 var l=L(),ids=Object.keys(S.progs).filter(function(k){return S.progs[k].active});
 var h='<div class="card"><div class="row"><h3 class="grow">'+l.progs+'</h3><button class="btn sm ghost" data-act="progpick">＋ '+l.progAdd+'</button></div>';
 if(!ids.length)h+='<p class="muted">'+l.progsSub+'</p>';
 ids.forEach(function(id){var ps=S.progs[id];h+='<div class="prow"><button class="grow" data-act="pgopen" data-id="'+id+'" style="text-align:left"><b>'+progName(id)+'</b><div class="muted small">'+(ps.done?'✅ '+l.progDone:l.dayOf(ps.day))+'</div><div class="pbar"><i style="width:'+((ps.done?10:ps.day-1)*10)+'%"></i></div></button>'+
  '<button class="btn sm" data-act="pgday" data-id="'+id+'" data-d="'+ps.day+'">▶ '+(S.lang==='ja'?ps.day+l.day:l.day+' '+ps.day)+'</button></div>'});
 return h+'</div>';
}
function progPicker(){
 var l=L(),h='<div class="row"><h2 class="grow" style="font-size:20px;font-weight:900">'+l.progs+'</h2><button class="x" data-act="close">✕</button></div><p class="muted">'+l.progsSub+'</p>';
 h+='<div class="prow"><div class="grow"><b>'+l.progMain+'</b><div class="muted small">'+l.progMainSub+'</div></div><span class="tag gr">'+l.active+'</span></div>';
 Object.keys(PG).forEach(function(id){var t=tx(PG[id]),ps=S.progs[id];
  h+='<button class="prow" data-act="pgopen" data-id="'+id+'" style="width:100%;text-align:left"><div class="grow"><b>'+t[0]+'</b><div class="muted small">'+t[1]+'</div></div>'+(ps&&ps.active?'<span class="tag gr">'+(ps.done?l.progDone:l.dayOf(ps.day))+'</span>':'<span class="tag or">›</span>')+'</button>'});
 sheet(h);
}
function pgOpen(id){
 var l=L(),t=tx(PG[id]),ps=S.progs[id],ov=$('pg');
 if(!ov){ov=document.createElement('div');ov.className='ov';ov.id='pg';layer.appendChild(ov)}
 var cur=ps?ps.day:1,max=ps?Math.max(ps.max||1,ps.day):1,plan=buildProgDay(id,cur);
 var h='<div class="ovtop"><button class="x" data-act="pgclose">✕</button><h2>'+t[0]+'</h2></div>'+coach('lean',t[1])+
  '<div class="card"><h3>'+l.about+'</h3><p class="muted" style="font-size:14px">'+t[2]+'</p><p class="muted small" style="margin-top:6px">⏱ '+l.progTime+'</p></div>';
 h+='<div class="card"><h3>'+l.dayOf(cur)+'</h3><div class="daygrid">';
 for(var d=1;d<=10;d++){var cls=ps&&ps.active?(d<cur||(ps.done)?'done':d===cur?'cur':d<=max?'done':'lock'):(d===1?'cur':'lock');h+='<button class="'+cls+'" data-act="pgday" data-id="'+id+'" data-d="'+d+'" '+(cls==='lock'?'disabled':'')+'>'+(cls==='done'?'✓':d)+'</button>'}
 h+='</div><p class="muted small">'+l.restart+'</p><ul class="plan">'+plan.items.map(function(it){var x=X[it.id];return '<li data-act="info" data-id="'+it.id+'"><div class="th">'+thumbOf(x)+'</div><div class="grow"><div class="nm">'+tx(x).n+'</div><div>'+tagsShort(x)+'<span class="tag tm">⏱ '+doseText(it)+'</span></div></div></li>'}).join('')+'</ul>'+
  '<span class="tag or">≈ '+fmtT(plan.total)+'</span><div style="height:10px"></div><button class="btn" data-act="pgday" data-id="'+id+'" data-d="'+cur+'">▶ '+l.startDay(cur)+'</button></div>';
 h+='<div class="card"><h3>✅ '+(S.lang==='ja'?'次の日に進む目安':'When you move up')+'</h3><p class="muted">'+l.readyRule+'</p></div>';
 PG[id].st.forEach(function(st0,i){var st=st0.concat(((PG[id].add||[])[i]||[]).filter(function(m){return st0.indexOf(m)<0}));h+='<div class="card"><div class="pstate">'+l.stage[i]+'</div>'+st.map(function(m){var x=X[m];return '<button class="mv" data-act="info" data-id="'+m+'"><div class="th">'+thumbOf(x)+'</div><div class="grow"><b>'+tx(x).n+'</b><div>'+tagsShort(x)+'</div></div></button>'}).join('')+'</div>'});
 h+=(ps&&ps.active?'<button class="btn ghost" data-act="pgrem" data-id="'+id+'">'+l.removeProg+'</button>':'<button class="btn green" data-act="pgadd" data-id="'+id+'">＋ '+l.addProg+'</button>')+'<p class="disc">'+l.disc+'</p>';
 ov.innerHTML=h;ov.scrollTop=0;
}
function pgAdd(id){if(!S.progs[id])S.progs[id]={active:true,day:1,max:1,started:Date.now(),log:[]};else S.progs[id].active=true;save()}
/* ---------- library ---------- */
var libF={q:'',area:null,prog:null,fav:false,body:null,goal:null,lvl:null,buse:null,setup:null};
function setupObj(){var o={};(D.SETUPS||[]).forEach(function(S){o[S.id]={en:S.en[0],ja:S.ja[0]}});return o}
function vMoves(){
 var l=L(),h='<h2 style="font-size:22px;font-weight:900;margin:6px 0">'+l.movesT+'</h2><p class="muted">'+l.movesSub+'</p>';
 h+='<div class="search"><input id="mvq" type="search" placeholder="🔍 '+l.libSearch+'" value="'+esc(libF.q)+'" autocomplete="off" enterkeyhint="search"></div>';
 h+='<div class="chips"><button data-act="lf" data-k="fav" class="'+(libF.fav?'sel':'')+'">'+l.favs+'</button><button data-act="lf" data-k="area" data-v="" class="'+(!libF.area&&!libF.prog&&!libF.fav&&!libF.body&&!libF.goal&&!libF.lvl&&!libF.buse&&!libF.setup?'sel':'')+'">'+l.allAreas+'</button>'+Object.keys(AREAS).map(function(a){return '<button data-act="lf" data-k="area" data-v="'+a+'" class="'+(libF.area===a?'sel':'')+'">'+tx(AREAS[a])+'</button>'}).join('')+'</div>';
 h+='<div class="chips"><span class="muted small" style="align-self:center;flex:none;white-space:nowrap">'+l.byProg+':</span>'+['main'].concat(Object.keys(PG)).map(function(p){return '<button data-act="lf" data-k="prog" data-v="'+p+'" class="'+(libF.prog===p?'sel':'')+'">'+progName(p)+'</button>'}).join('')+'</div>';
 function frow(k,lab,obj){return '<div class="chips"><span class="muted small" style="align-self:center;flex:none;white-space:nowrap">'+lab+':</span>'+Object.keys(obj).map(function(v){return '<button data-act="lf" data-k="'+k+'" data-v="'+v+'" class="'+(String(libF[k])===v?'sel':'')+'">'+tx(obj[v])+'</button>'}).join('')+'</div>'}
 h+=frow('setup',l.setupL,setupObj())+frow('buse',l.buseL,D.BUSE)+frow('lvl',l.lvlL,D.LV)+frow('body',l.bodyL,D.BODY)+frow('goal',l.goalL,D.GOALS);
 h+='<p class="muted small" id="mvcount"></p><div class="card" id="mvlist"></div>';
 h+='<div class="card"><h3>'+l.boardSetup+'</h3><p class="muted">'+l.boardSetupSub+'</p><div class="row" style="align-items:flex-start;margin-top:8px"><div class="grow">'+ILL.boardTop('len','both')+'<b class="small">'+l.lenT+'</b><p class="muted small">'+l.lenS+'</p></div><div class="grow">'+ILL.boardTop('cross','both')+'<b class="small">'+l.crossT+'</b><p class="muted small">'+l.crossS+'</p></div></div><div class="row" style="align-items:flex-start"><div class="grow">'+ILL.boardTop('mix','both')+'<b class="small">'+l.mixT+'</b><p class="muted small">'+l.mixS+'</p></div></div>'+
  '<p class="muted small" style="margin-top:8px">'+l.setupMore+'</p>'+(D.SETUPS||[]).filter(function(S){return S.d!=='cross'}).map(function(S){var t=tx(S);return '<div class="row" style="align-items:flex-start"><div class="grow">'+ILL.boardTop(S.d,S.load)+'<b class="small">'+t[0]+'</b><p class="muted small">'+t[1]+' '+t[2]+'</p></div></div>'}).join('')+'</div>';
 view.innerHTML=h;moveList();
 [].forEach.call(view.querySelectorAll('.chips'),function(c){var sl=c.querySelector('button.sel');if(sl)c.scrollLeft=Math.max(0,sl.offsetLeft-c.offsetLeft-60)});
 var q=$('mvq');q.addEventListener('input',function(){libF.q=q.value;moveList()});
}
function progMoves(p){if(p==='main'){var o={};[1,2,3,4].forEach(function(k){var pl=D.POOLS[k];Object.keys(pl).forEach(function(s){pl[s].forEach(function(m){o[m]=1})})});o.calfwall=o.soleus=o.nfloss=o.tfloss=1;return o}
 var r={};PG[p].st.forEach(function(st){st.forEach(function(m){r[m]=1})});(PG[p].add||[]).forEach(function(st){st.forEach(function(m){r[m]=1})});return r}
function moveList(){
 var l=L(),q=libF.q.trim().toLowerCase(),pm=libF.prog?progMoves(libF.prog):null;
 var ids=Object.keys(X).filter(function(id){var x=X[id];if(libF.fav&&!S.fav[id])return false;if(libF.area&&x.area!==libF.area&&!(libF.area==='setup'&&x.setup))return false;if(libF.setup&&x.setup!==libF.setup)return false;if(pm&&!pm[id])return false;
  if(libF.body&&(x.areas||[]).indexOf(libF.body)<0)return false;if(libF.goal&&(x.goals||[]).indexOf(libF.goal)<0)return false;if(libF.lvl&&String(x.lvl)!==libF.lvl)return false;if(libF.buse&&D.buse(x)!==libF.buse)return false;
  if(q){var hay=(x.en.n+' '+x.en.sub+' '+x.ja.n+' '+x.ja.sub+' '+tx(AREAS[x.area])+' '+(x.tags||[]).map(function(g){return D.TAGS[g]?D.TAGS[g].en+' '+D.TAGS[g].ja:''}).join(' ')+' '+(x.areas||[]).map(function(g){return D.BODY[g].en+' '+D.BODY[g].ja}).join(' ')).toLowerCase();if(hay.indexOf(q)<0)return false}return true});
 var order=Object.keys(AREAS);var all=Object.keys(X);var SU=(D.SETUPS||[]).map(function(S){return S.id});
 function grp(x){return x.setup&&(x.area==='setup'||libF.area==='setup'||libF.setup)?'S:'+x.setup:x.area}
 function gord(g){return g.indexOf('S:')===0?order.indexOf('setup')*100+SU.indexOf(g.slice(2)):order.indexOf(g)*100}
 ids.sort(function(a,b){var ga=grp(X[a]),gb=grp(X[b]);return (gord(ga)-gord(gb))||(ga.indexOf('S:')===0?(X[a].level||0)-(X[b].level||0):0)||((X[a].lvl||1)-(X[b].lvl||1))||(all.indexOf(a)-all.indexOf(b))});
 var cnt=$('mvcount');if(cnt){var nb=ids.filter(function(i){return X[i].board}).length;cnt.textContent=l.nMoves(ids.length,nb)}
 var h='',last=null,SO=setupObj();ids.forEach(function(id){var x=X[id],g=grp(x);if(g!==last){last=g;h+='<div class="pstate" style="margin-top:8px">'+(g.indexOf('S:')===0?tx(AREAS.setup)+' · '+tx(SO[x.setup]):tx(AREAS[x.area]))+'</div>'}
  h+='<div class="mvr"><button class="mv" data-act="info" data-id="'+id+'"><div class="th">'+thumbOf(x)+'</div><div class="grow"><b>'+tx(x).n+'</b><div class="muted small">'+tx(x).sub+'</div><div>'+tagsShort(x)+(x.opt==='band'?'<span class="tag rd">'+l.needsBand+'</span>':'')+'</div></div></button><button class="star'+(S.fav[id]?' on':'')+'" data-act="fav" data-id="'+id+'" aria-label="favorite">'+(S.fav[id]?'★':'☆')+'</button></div>'});
 var e=$('mvlist');if(e)e.innerHTML=h||'<p class="muted">'+l.noMoves+'</p>';
}
/* ---------- reminders, notifications, calendar ---------- */
function remCheck(){
 if(!S.rem||!S.rem.on)return;var n=new Date(),hm=pad(n.getHours())+':'+pad(n.getMinutes());
 if(hm<S.rem.time||S.rem.last===today())return;
 var dd={};doneSessions().forEach(function(s){dd[s.day]=1});if(dd[today()])return;
 S.rem.last=today();save();toast('🫛 '+L().nudge);nudged=true;if(tab==='today'&&!P)render();
 try{if(window.Notification&&Notification.permission==='granted'&&navigator.serviceWorker){navigator.serviceWorker.ready.then(function(r){r.showNotification('Power Bean Fitness',{body:L().nudge,icon:'icon-192.png',tag:'pbf-daily'})})}}catch(e){}
}
var nudged=false;
function icsDownload(){
 var t=(S.rem&&S.rem.time)||'19:00',d=new Date(),ds=d.getFullYear()+pad(d.getMonth()+1)+pad(d.getDate()),hm=t.replace(':',''),now=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+/,'');
 var url=location.href.split('?')[0].split('#')[0],l=L();
 var ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//LANZAGAMES//Power Bean Fitness//EN','CALSCALE:GREGORIAN','BEGIN:VEVENT','UID:pbf-daily-'+Date.now()+'@lanzagames',
  'DTSTAMP:'+now,'DTSTART:'+ds+'T'+hm+'00','DURATION:PT5M','RRULE:FREQ=DAILY','SUMMARY:'+(S.lang==='ja'?'パワービーン・フィットネス（3分）':'Power Bean Fitness: 3 minutes with Coach Bean'),
  'DESCRIPTION:'+l.nudge+' '+url,'URL:'+url,'BEGIN:VALARM','ACTION:DISPLAY','TRIGGER:PT0M','DESCRIPTION:'+l.nudge,'END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n');
 var blob=new Blob([ics],{type:'text/calendar'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='power-bean-daily.ics';document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1500);toast(l.remIcsDone);
}
function askNotif(){if(!window.Notification){toast(L().remNotifNo);return}Notification.requestPermission().then(function(){render()})}
if('serviceWorker' in navigator){try{navigator.serviceWorker.register('sw.js?v='+BUILD).catch(function(){})}catch(e){}}
setInterval(remCheck,30000);
/* ---------- phone balance meter ---------- */
var M=null;
function meter(opts){
 opts=opts||{};var l=L();M={side:opts.side||'L',mode:opts.mode==null?0:opts.mode,cb:opts.cb,st:'idle',samples:[],dur:20,got:false};
 var d=sheet('<div id="meterBox"></div>');M.el=d;drawMeter();
}
function drawMeter(){
 var l=L(),b=$('meterBox');if(!b||!M)return;
 var h='<div class="row"><h2 class="grow" style="font-size:19px;font-weight:900">'+l.meterT+'</h2><button class="x" data-act="mclose">✕</button></div>'+coach('lean',l.meterHow);
 h+='<div class="seg" style="grid-template-columns:1fr 1fr"><button data-act="mside" data-v="L" class="'+(M.side==='L'?'sel':'')+'">'+l.foot('L')+'</button><button data-act="mside" data-v="R" class="'+(M.side==='R'?'sel':'')+'">'+l.foot('R')+'</button></div>';
 h+='<div class="seg">'+l.meterMode.map(function(m,i){return '<button data-act="mmode" data-v="'+i+'" class="'+(M.mode===i?'sel':'')+'">'+m+'</button>'}).join('')+'</div>';
 h+='<div class="wob"><i id="wdot"></i><span class="wring"></span></div><div class="big"><span id="mval">'+(M.res?M.res.score:'–')+'</span> <small>'+(M.st==='run'?l.hold:l.meterScore)+'</small></div>';
 if(M.res)h+='<p class="muted" style="text-align:center">'+l.meterWob+' '+M.res.rms.toFixed(2)+'° · '+M.res.secs+' s</p>';
 if(M.st==='none')h+='<div class="card">📵 '+l.meterNo+'</div>';
 if(M.st==='denied')h+='<div class="card">🚫 '+l.meterDenied+'</div>';
 if(M.st==='idle'||M.st==='none'||M.st==='denied')h+='<button class="btn green" data-act="menable">'+l.meterEnable+'</button>';
 else if(M.st==='ready'||M.st==='done')h+='<button class="btn" data-act="mstart">▶ '+l.meterStart+'</button>';
 else if(M.st==='run'||M.st==='count')h+='<button class="btn ghost" data-act="mtouch">'+l.meterTouch+'</button>';
 b.innerHTML=h;
}
function onOri(e){if(!M)return;if(e.beta==null&&e.gamma==null)return;M.got=true;M.lastO={b:e.beta||0,g:e.gamma||0};if(M.st==='run')M.samples.push(M.lastO);
 var dot=$('wdot');if(dot&&M.base){var dx=Math.max(-40,Math.min(40,(M.lastO.g-M.base.g)*8)),dy=Math.max(-40,Math.min(40,(M.lastO.b-M.base.b)*8));dot.style.transform='translate('+dx+'px,'+dy+'px)'}}
function meterEnable(){
 var go=function(){window.addEventListener('deviceorientation',onOri);M.st='wait';drawMeter();setTimeout(function(){if(!M)return;M.st=M.got?'ready':'none';drawMeter()},1500)};
 try{if(window.DeviceOrientationEvent&&typeof DeviceOrientationEvent.requestPermission==='function'){DeviceOrientationEvent.requestPermission().then(function(r){if(r==='granted')go();else{M.st='denied';drawMeter()}}).catch(function(){M.st='denied';drawMeter()})}
  else if(window.DeviceOrientationEvent)go();else{M.st='none';drawMeter()}}catch(e){M.st='none';drawMeter()}
}
function meterStart(){
 M.st='count';M.res=null;M.samples=[];drawMeter();var n=3,v=$('mval');if(v)v.textContent=n;if(S.sound)AU.beep('tick');
 M.iv=setInterval(function(){if(!M)return;n--;var v=$('mval');if(n>0){if(v)v.textContent=n;if(S.sound)AU.beep('tick')}else{clearInterval(M.iv);M.st='run';M.base=M.lastO||{b:0,g:0};M.t0=performance.now();if(S.sound)AU.beep('go');drawMeter();
  M.iv=setInterval(function(){if(!M)return;var el=(performance.now()-M.t0)/1000*SPEED,v2=$('mval');if(v2)v2.textContent=Math.max(0,Math.ceil(M.dur-el));if(el>=M.dur)meterEnd(M.dur)},100)}},1000/Math.min(SPEED,4));
}
function meterEnd(secs){
 clearInterval(M.iv);var s=M.samples;if(s.length<5){M.st='none';drawMeter();return}
 var mb=0,mg=0;s.forEach(function(p){mb+=p.b;mg+=p.g});mb/=s.length;mg/=s.length;var acc=0;s.forEach(function(p){acc+=(p.b-mb)*(p.b-mb)+(p.g-mg)*(p.g-mg)});
 var rms=Math.sqrt(acc/s.length),score=Math.round(100*Math.exp(-rms/2.5)*Math.min(1,secs/M.dur));
 M.res={rms:rms,score:score,secs:Math.round(secs)};M.st='done';if(S.sound)AU.beep('done');
 S.sway.push({t:Date.now(),day:today(),side:M.side,mode:M.mode,rms:Math.round(rms*100)/100,score:score,secs:Math.round(secs)});save();toast(L().meterSaved);
 if(M.cb)M.cb(M.res,M.side);drawMeter();
}
function meterClose(){if(M){clearInterval(M.iv);window.removeEventListener('deviceorientation',onOri);if(M.el)M.el.remove()}M=null;if(tab==='progress')render()}
/* ---------- Foot & Posture Check (assessment) ---------- */
var A=null,ASK='pbf_as_';
function assessDue(){var a=S.assess.length?S.assess[S.assess.length-1]:null;if(!a)return 'new';return daysBetween(a.day,today())>=14?'due':null}
function startAssess(){
 AU.unlock();A={i:0,r:{flags:[],photos:{},heel:{},arch:{},squat:{},toe:{},kw:{},calf:{},eyes:{},sway:{},nav:{},tight:null,map:{},sprain:{}},run:null,pdata:{}};
 A.steps=['flags','photos','heel','arch','squat','toe','kw','calf','eyes','nav','map','res'];
 var ov=document.createElement('div');ov.className='ov';ov.id='assess';layer.appendChild(ov);drawAssess();
}
function choice(key,opts,svgFn,vals){var l=L(),h='';['L','R'].forEach(function(sd){h+='<b>'+l.foot(sd)+'</b><div class="heelpick'+(opts.length>3?' four':'')+'">'+opts.map(function(o,q){var v=vals?vals[q]:q,svg=svgFn(v).replace('viewBox="0 0 240 170"','viewBox="30 10 180 155"');if(sd==='L')svg=svg.replace('<svg class="ill"','<svg class="ill" style="transform:scaleX(-1)"');
 return '<button data-act="aspick" data-k="'+key+'" data-s="'+sd+'" data-v="'+v+'" class="'+(A.r[key][sd]===v?'sel':'')+'">'+svg+o+'</button>'}).join('')+'</div>'});return h}
function stepper(key,unit,step,max){var l=L();return ['L','R'].map(function(sd){var v=A.r[key][sd];return '<div class="steprow"><b>'+l.foot(sd)+'</b><div class="adj"><button data-act="asadj" data-k="'+key+'" data-s="'+sd+'" data-v="'+(-step*2)+'">−'+(step*2)+'</button><button data-act="asadj" data-k="'+key+'" data-s="'+sd+'" data-v="'+(-step)+'">−'+step+'</button><span class="sv">'+(v==null?'–':v)+' <small>'+unit+'</small></span><button data-act="asadj" data-k="'+key+'" data-s="'+sd+'" data-v="'+step+'">+'+step+'</button><button data-act="asadj" data-k="'+key+'" data-s="'+sd+'" data-v="'+(step*2)+'">+'+(step*2)+'</button></div></div>'}).join('')}
function drawAssess(){
 var l=L(),ov=$('assess'),k=A.steps[A.i],r=A.r,h;if(!ov)return;
 h='<div class="ovtop"><button class="x" data-act="asquit">✕</button><h2>'+l.asT+'</h2><span class="tag or">'+(A.i+1)+' / '+A.steps.length+'</span></div><div class="dots">'+A.steps.map(function(_,i){return '<i class="'+(i===A.i?'on':'')+'"></i>'}).join('')+'</div>';
 var nextOk=true;
 if(k==='flags'){h+='<h3 class="ah">'+l.asFlagsT+'</h3>'+coach('wow',l.asFlagsS)+'<div class="checks">'+l.flags.map(function(f,i){return '<button data-act="asflag" data-v="'+i+'" class="'+(r.flags.indexOf(i)>=0?'sel':'')+'">'+(r.flags.indexOf(i)>=0?'☑':'☐')+' '+f+'</button>'}).join('')+'</div>';
  if(r.flags.length){h+='<div class="card red">🚑 '+l.flagsStop+'</div>';nextOk=false}}
 else if(k==='photos'){h+='<h3 class="ah">'+l.asPhotosT+'</h3><p class="muted">'+l.asPhotosS+'</p><div class="pgrid">'+l.photoSlots.map(function(n,i){var d=A.pdata[i];return '<button data-act="asphoto" data-v="'+i+'">'+(d?'<img src="'+d+'" alt="">':'<span class="pic">'+['🧍','🚶','🧍‍♂️','🦵'][i]+'</span>')+'<b>'+n+'</b></button>'}).join('')+'</div>'}
 else if(k==='heel')h+='<h3 class="ah">'+l.asHeelT+'</h3>'+choice('heel',l.heel4,function(v){return ILL.heelcheck(v)},[0,1,2,-1]);
 else if(k==='arch')h+='<h3 class="ah">'+l.asArchT+'</h3>'+choice('arch',l.arch3,function(v){return ILL.arch(v)});
 else if(k==='squat')h+='<h3 class="ah">'+l.asSquatT+'</h3><p class="muted">'+l.asSquatS+'</p>'+choice('squat',l.squat3,function(v){return ILL.squat(v)});
 else if(k==='toe')h+='<h3 class="ah">'+l.asToeT+'</h3>'+choice('toe',l.toe3,function(v){return ILL.toeout(v)});
 else if(k==='kw')h+='<h3 class="ah">'+l.asKwT+'</h3><div style="margin:6px 0">'+ILL.kneewall()+'</div><p class="muted">'+l.ckKwHow+'</p>'+stepper('kw',l.cm,0.5,25);
 else if(k==='calf')h+='<h3 class="ah">'+l.asCalfT+'</h3><p class="muted">'+l.ckCalfHow+'</p>'+['L','R'].map(function(sd){return '<div class="steprow"><b>'+l.foot(sd)+'</b><button class="tapzone sm" data-act="ascalf" data-s="'+sd+'">'+l.plus1+'</button></div>'}).join('')+stepper('calf',l.reps,1,100);
 else if(k==='eyes'){h+='<h3 class="ah">'+l.asEyesT+'</h3><div style="margin:6px 0">'+ILL.blind()+'</div><p class="muted">'+l.asEyesS+'</p>'+['L','R'].map(function(sd){var run=A.run&&A.run.s===sd;return '<div class="steprow"><b>'+l.foot(sd)+'</b><button class="tapzone sm'+(run?' run':'')+'" data-act="aseyes" data-s="'+sd+'">'+(run?l.tapStop:l.startT)+'&nbsp;·&nbsp;<span id="ae'+sd+'">'+(r.eyes[sd]==null?'–':r.eyes[sd])+'</span>'+l.sec+'</button><button class="btn sm ghost" data-act="asmeter" data-s="'+sd+'">📱 '+(r.sway[sd]!=null?r.sway[sd]:l.useMeter)+'</button></div>'}).join('')}
 else if(k==='nav')h+='<h3 class="ah">'+l.asNavT+'</h3>'+coach('lean',l.asNavS)+stepper('nav',l.mm,1,30);
 else if(k==='map'){h+='<h3 class="ah">'+l.asTightT+'</h3><p class="muted">'+l.tightQ+'</p><div class="painGrid">'+[0,1,2,3,4,5,6,7,8,9,10].map(function(i){return '<button data-act="astight" data-v="'+i+'" class="'+(r.tight===i?'sel':'')+'">'+i+'</button>'}).join('')+'</div>'+
  '<p class="muted" style="margin-top:8px">'+l.asMapS+'</p>'+ILL.painmap(r.map)+'<div class="chips wrap">'+Object.keys(l.areasPain).map(function(a){return '<button data-act="asmap" data-v="'+a+'" class="'+(r.map[a]?'sel':'')+'">'+l.areasPain[a]+'</button>'}).join('')+'</div>'+
  '<p class="muted" style="margin-top:8px">'+l.sprainQ+'</p><div class="seg" style="grid-template-columns:1fr 1fr"><button data-act="assprain" data-v="L" class="'+(r.sprain.L?'sel':'')+'">'+l.sprainL+'</button><button data-act="assprain" data-v="R" class="'+(r.sprain.R?'sel':'')+'">'+l.sprainR+'</button></div>'}
 else if(k==='res'){h+=assessResultHtml(A.r,true)}
 var last=k==='res';
 h+='<div class="pctl"><button class="btn ghost" data-act="asback" '+(A.i?'':'disabled')+'>'+l.back+'</button>'+(k==='flags'&&r.flags.length?'<button class="btn ghost" data-act="asnext" data-force="1">'+l.flagsAnyway+'</button>':'')+
  (last?'<button class="btn" data-act="asfinish">'+l.save+'</button>':(nextOk?'<button class="btn" data-act="asnext">'+(k==='flags'?l.flagsNone:l.next2)+'</button>':''))+'</div>';
 ov.innerHTML=h;
}
function analyze(r){
 var l=L(),P2=l.pat,pats=[],rec={},sideW=function(s){return s==='L'?l.left:l.right};
 var heelIn=['L','R'].filter(function(s){return r.heel[s]===1||r.heel[s]===2}),archLow=['L','R'].filter(function(s){return r.arch[s]===2}),heelOut=['L','R'].filter(function(s){return r.heel[s]===-1}),archHigh=['L','R'].filter(function(s){return r.arch[s]===0});
 var nav=Math.max(r.nav.L||0,r.nav.R||0);
 function add(p,why){rec[p]=rec[p]||[];if(rec[p].indexOf(why)<0)rec[p].push(why)}
 if(heelIn.length||archLow.length||nav>=10){pats.push(P2.over(nav>=10?(S.lang==='ja'?'・舟状骨'+nav+'mm':', '+nav+' mm navicular drop'):''));add('ptt',l.why.ptt);add('main',l.why.ptt)}
 if(heelOut.length||archHigh.length){pats.push(P2.sup);add('gen',l.why.gen)}
 var kl=r.kw.L,kr=r.kw.R;if(kl!=null&&kr!=null&&(Math.min(kl,kr)<9||Math.abs(kl-kr)>=2)){pats.push(P2.df(kl,kr));add('df',l.why.df);add('rel',l.why.df)}
 var cl=r.calf.L,cr=r.calf.R;if(cl!=null&&cr!=null){var mx=Math.max(cl,cr),mn=Math.min(cl,cr);if(mx>0&&mn/mx<0.85){pats.push(P2.calfWeak(sideW(cl<cr?'L':'R'),mn,mx));add('main',l.why.ach)}else if(mx<20){pats.push(P2.calfLow(mx));add('main',l.why.ach)}}
 if(r.squat.L===2||r.squat.R===2||r.squat.L===1&&r.squat.R===1)pats.push(P2.knee);
 if(r.toe.L===2||r.toe.R===2){pats.push(P2.toe);add('df',l.why.df)}
 var el=r.eyes.L,er=r.eyes.R;if((el!=null&&el<10)||(er!=null&&er<10)){pats.push(P2.bal);add('lat',l.why.lat)}
 if(r.tight!=null&&r.tight>=5){pats.push(P2.tight(r.tight));add('rel',l.why.rel)}
 var m=r.map;if(m.heel||m.arch)add('pf',l.why.pf);if(m.achilles)add('ach',l.why.ach);if(m.outer)add(r.sprain.L||r.sprain.R?'lat':'per',r.sprain.L||r.sprain.R?l.why.lat:l.why.per);if(m.inner)add(m.arch?'ptt':'med',m.arch?l.why.ptt:l.why.med);if(m.front||m.shin)add('ant',l.why.ant);
 if(r.sprain.L||r.sprain.R)add('lat',l.why.lat);
 if(!Object.keys(rec).length)add('main',l.progMainSub);
 var txt=pats.length?P2.lead+pats.slice(0,4).join(pats.length>2?P2.comma:P2.and)+(S.lang==='ja'?'。':'.'):P2.lead+P2.none;
 return {txt:txt,rec:rec,pats:pats};
}
function assessResultHtml(r,live){
 var l=L(),an=analyze(r),h='<h3 class="ah">'+l.asResT+'</h3>'+coach(an.pats.length?'lean':'cheer',esc(an.txt));
 h+='<div class="card"><h3>'+l.recT+'</h3>'+Object.keys(an.rec).map(function(p){var nm=p==='rel'?l.relT:progName(p),act=p==='rel'?'release':(p==='main'?'gotoday':'pgadd2');var on=p!=='rel'&&p!=='main'&&S.progs[p]&&S.progs[p].active;
  return '<div class="prow"><div class="grow"><b>'+nm+'</b><div class="muted small">'+l.recWhy+': '+an.rec[p].join(' · ')+'</div></div>'+(p==='main'?'<span class="tag gr">'+l.active+'</span>':(on?'<span class="tag gr">'+l.active+'</span>':'<button class="btn sm" data-act="'+act+'" data-id="'+p+'">'+(p==='rel'?'▶':'＋ '+l.recStart)+'</button>'))+'</div>'}).join('')+'</div>';
 h+='<div class="card red">ℹ️ '+l.asSelf+'</div>';
 return h;
}
function assessFinish(){
 var r=A.r,t=Date.now(),rec={t:t,day:today(),heel:r.heel,arch:r.arch,squat:r.squat,toe:r.toe,kw:r.kw,calf:r.calf,eyes:r.eyes,sway:r.sway,nav:r.nav,tight:r.tight,map:r.map,sprain:r.sprain,flags:r.flags,photos:{}};
 Object.keys(A.pdata).forEach(function(i){var id='a'+t+'_'+i;try{localStorage.setItem(PHK+id,A.pdata[i]);rec.photos[i]=id}catch(e){}});
 S.assess.push(rec);
 // feed the main tracking: kw + calf + heel into a check-in record
 var hc={};['L','R'].forEach(function(s){var v=r.heel[s];hc[s]=v==null?null:(v<0?0:v)});
 var c={t:t,day:today(),balF:{L:null,R:null},balB:{L:null,R:null},calf:{L:r.calf.L==null?null:r.calf.L,R:r.calf.R==null?null:r.calf.R},heel:hc,kw:{L:r.kw.L==null?null:r.kw.L,R:r.kw.R==null?null:r.kw.R},pain:null,photo:null,fromAssess:true};
 if(S.checks.length&&S.checks[S.checks.length-1].day===c.day){var o=S.checks[S.checks.length-1];['calf','kw','heel'].forEach(function(k){o[k]=o[k]||{};['L','R'].forEach(function(s){if(c[k][s]!=null)o[k][s]=c[k][s]})})}else S.checks.push(c);
 S.onboarded=true;save();var ov=$('assess');if(ov)ov.remove();A=null;if(S.sound)AU.beep('done');setTab('progress');toast(L().meterSaved);
}
function asCompare(){
 var l=L(),as=S.assess;if(!as.length)return '';var a=as[0],b=as[as.length-1];
 var row=function(lbl,f){return '<tr><td>'+lbl+'</td><td>'+f(a)+'</td><td>'+f(b)+'</td></tr>'};
 var lr=function(k,u){return function(x){var v=x[k]||{};return (v.L==null?'–':v.L)+' / '+(v.R==null?'–':v.R)+(u||'')}};
 var pick=function(k,arr){return function(x){var v=x[k]||{};var f=function(q){return q==null?'–':arr[q<0?3:q]};return f(v.L)+' / '+f(v.R)}};
 var h='<div class="card"><div class="row"><h3 class="grow">'+l.asT+' · '+l.asCmpT+'</h3><button class="btn sm green" data-act="assess">'+l.asGo+'</button></div><p class="muted small">'+l.asLast(fmtDate(b.t))+' · L / R</p><table class="cmp"><tr><th></th><th>'+l.asFirst+'<br>'+fmtDate(a.t)+'</th><th>'+l.asLatest+'<br>'+fmtDate(b.t)+'</th></tr>'+
  row(l.asHeelT,pick('heel',l.heel4))+row(l.asArchT.replace(/[（(].*$/,''),pick('arch',l.arch3))+row(l.asKwT,lr('kw'))+row(l.asCalfT,lr('calf'))+row(l.asEyesT,lr('eyes',' s'))+row(l.asNavT.replace(/[（(].*$/,''),lr('nav'))+row(l.chTight,function(x){return x.tight==null?'–':x.tight})+'</table>';
 if(as.length>1){var xl=as.map(function(x){return fmtDate(x.t)});h+=lineChart([{name:l.kwL+' cm',c:'#e53950',pts:as.map(function(x){return x.kw&&x.kw.L!=null?x.kw.L:null})},{name:l.kwR+' cm',c:'#3b8db0',pts:as.map(function(x){return x.kw&&x.kw.R!=null?x.kw.R:null})},
  {name:(S.lang==='ja'?'目閉じ 左 秒':'Eyes-closed L s'),c:'#ff9f4a',pts:as.map(function(x){return x.eyes&&x.eyes.L!=null?x.eyes.L:null}),dash:1},{name:(S.lang==='ja'?'目閉じ 右 秒':'Eyes-closed R s'),c:'#7cb342',pts:as.map(function(x){return x.eyes&&x.eyes.R!=null?x.eyes.R:null}),dash:1}],{xl:xl})}
 var ph=[0,1,2,3].filter(function(i){return a.photos&&a.photos[i]&&localStorage.getItem(PHK+a.photos[i])&&b.photos&&b.photos[i]&&localStorage.getItem(PHK+b.photos[i])&&a!==b});
 ph.forEach(function(i){h+='<p class="muted small" style="margin-top:8px">'+l.photoSlots[i]+'</p><div class="photos"><figure><img src="'+localStorage.getItem(PHK+a.photos[i])+'" alt=""><figcaption>'+fmtDate(a.t)+'</figcaption></figure><figure><img src="'+localStorage.getItem(PHK+b.photos[i])+'" alt=""><figcaption>'+fmtDate(b.t)+'</figcaption></figure></div>'});
 return h+'</div>';
}
function photoPick(cb){var inp=$('photoIn');inp.onchange=function(){inp.onchange=null;var f=inp.files&&inp.files[0];if(!f)return;var img=new Image(),url=URL.createObjectURL(f);
 img.onload=function(){var w=300,h=Math.round(img.height*w/img.width);if(h>420){h=420;w=Math.round(img.width*h/img.height)}var c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(img,0,0,w,h);URL.revokeObjectURL(url);cb(c.toDataURL('image/jpeg',0.72))};img.src=url;inp.value=''};inp.click()}
/* ---------- extra insights ---------- */
function insights2(){
 var l=L(),out=[],rs=relSessions().filter(function(s){return s.tightB!=null&&s.tightA!=null}),sideW=function(s){return s==='L'?l.left:l.right};
 if(rs.length>=2){var av=function(a,k){return Math.round(a.reduce(function(x,s){return x+s[k]},0)/a.length*10)/10};out.push(['🧘',l.relInsT(av(rs,'tightB'),av(rs,'tightA'))]);
  if(rs.length>=6){var f=av(rs.slice(0,3),'tightB'),g=av(rs.slice(-3),'tightB');if(g<f-0.4)out.push(['🧘',l.relTrend(f,g)])}}
 var ks=S.checks.filter(function(c){return c.kw&&c.kw.L!=null&&c.kw.R!=null});
 if(ks.length>=2){var a=ks[0],b=ks[ks.length-1];['L','R'].forEach(function(s){if(b.kw[s]-a.kw[s]>=1)out.push(['🦵',l.kwIns(sideW(s),a.kw[s],b.kw[s])])})}
 var kw=kwSide();if(kw)out.push(['🦵',l.kwLag(sideW(kw.side),kw.a,kw.b)]);
 ['L','R'].forEach(function(s){var sw=S.sway.filter(function(x){return x.side===s});if(sw.length>=2){var f=sw[0].score,g=sw[sw.length-1].score;if(g-f>=5)out.push(['📱',l.swayIns(S.lang==='ja'?sideW(s):(s==='L'?'Left':'Right'),f,g)])}});
 var lL=S.sway.filter(function(x){return x.side==='L'}).slice(-1)[0],lR=S.sway.filter(function(x){return x.side==='R'}).slice(-1)[0];
 if(lL&&lR&&Math.abs(lL.score-lR.score)>=12){var wk=lL.score<lR.score?'L':'R';out.push(['📱',l.swayLag(sideW(wk),Math.min(lL.score,lR.score),Math.max(lL.score,lR.score))])}
 Object.keys(S.progs).forEach(function(id){var ps=S.progs[id];if(ps.active)out.push(['🗓️',ps.done?progName(id)+' ✅':l.progIns(progName(id),ps.day)])});
 return out;
}

function vProgress(){
 var l=L(),cs=S.checks,ds=doneSessions(),h='<h2 style="font-size:22px;font-weight:900;margin:6px 0">'+l.progTitle+'</h2>';
 h+='<div class="card"><h3>'+l.insights+'</h3>'+coach('lean',insights()[0][1]);
 h+=insights().slice(1).map(function(x){return '<div class="insight"><b>'+x[0]+'</b><span>'+esc(x[1])+'</span></div>'}).join('')+'</div>';
 if(!cs.length&&!ds.length){h+='<div class="card"><p class="muted">'+l.noData+'</p></div>';view.innerHTML=h;return}
 var xl=cs.map(function(c){return fmtDate(c.t)});
 if(cs.length){
  h+='<div class="card"><h3>'+l.chBal+'</h3>'+lineChart([
   {name:l.floorL,c:'#e53950',pts:cs.map(function(c){return val(c,'balF','L')})},{name:l.floorR,c:'#3b8db0',pts:cs.map(function(c){return val(c,'balF','R')})},
   {name:l.boardL,c:'#ff9f4a',pts:cs.map(function(c){return val(c,'balB','L')}),dash:1},{name:l.boardR,c:'#7cb342',pts:cs.map(function(c){return val(c,'balB','R')}),dash:1}],{xl:xl})+'</div>';
  h+='<div class="card"><h3>'+l.chCalf+'</h3>'+lineChart([{name:l.calfL,c:'#e53950',pts:cs.map(function(c){return val(c,'calf','L')})},{name:l.calfR,c:'#3b8db0',pts:cs.map(function(c){return val(c,'calf','R')})}],{xl:xl})+'</div>';
  var sym=function(c,k){var a=val(c,k,'L'),b=val(c,k,'R');if(a==null||b==null||Math.max(a,b)===0)return null;return Math.round(Math.min(a,b)/Math.max(a,b)*100)};
  var symB=function(c){var a=sym(c,'balF'),b=sym(c,'balB');if(a==null)return b;if(b==null)return a;return Math.round((a+b)/2)};
  h+='<div class="card"><h3>'+l.chSym+'</h3>'+lineChart([{name:l.symBal,c:'#ff7a45',pts:cs.map(symB)},{name:l.symCalf,c:'#3b8db0',pts:cs.map(function(c){return sym(c,'calf')})}],{xl:xl,ymax:100,pct:1,band:90})+'<p class="muted small">100% = '+(S.lang==='ja'?'左右が同じ':'left and right equal')+'</p></div>';
 }
 var ps=ds.filter(function(s){return s.painA!=null||s.painB!=null}).slice(-30);
 if(ps.length)h+='<div class="card"><h3>'+l.chPain+'</h3>'+lineChart([{name:l.pB,c:'#bba893',pts:ps.map(function(s){return s.painB}),dash:1},{name:l.pA,c:'#e53950',pts:ps.map(function(s){return s.painA})}],{ymax:10,xl:ps.map(function(s){return fmtDate(s.t)})})+'</div>';
 var rsx=relSessions().filter(function(s){return s.tightB!=null||s.tightA!=null}).slice(-30);
 if(rsx.length)h+='<div class="card"><h3>'+l.chTight+'</h3>'+lineChart([{name:l.tightB,c:'#bba893',pts:rsx.map(function(s){return s.tightB}),dash:1},{name:l.tightA,c:'#7cb342',pts:rsx.map(function(s){return s.tightA})}],{ymax:10,xl:rsx.map(function(s){return fmtDate(s.t)})})+'</div>';
 var kcs=cs.filter(function(c){return c.kw&&(c.kw.L!=null||c.kw.R!=null)});
 if(kcs.length)h+='<div class="card"><h3>'+l.chKw+'</h3>'+lineChart([{name:l.kwL,c:'#e53950',pts:kcs.map(function(c){return c.kw.L})},{name:l.kwR,c:'#3b8db0',pts:kcs.map(function(c){return c.kw.R})}],{xl:kcs.map(function(c){return fmtDate(c.t)})})+'<p class="muted small">'+(S.lang==='ja'?'10cm以上がひとつの目安':'10 cm or more is a common target')+'</p></div>';
 if(S.sway.length){var sdays=[];S.sway.forEach(function(x){if(sdays.indexOf(x.day)<0)sdays.push(x.day)});sdays=sdays.slice(-12);
  var spt=function(sd){return sdays.map(function(d){var v=S.sway.filter(function(x){return x.day===d&&x.side===sd}).slice(-1)[0];return v?v.score:null})};
  h+='<div class="card"><div class="row"><h3 class="grow">'+l.chSway+'</h3><button class="btn sm ghost" data-act="meter">📱</button></div>'+lineChart([{name:l.kwL,c:'#e53950',pts:spt('L')},{name:l.kwR,c:'#3b8db0',pts:spt('R')}],{ymax:100,xl:sdays.map(function(d){return fmtDate(new Date(d+'T12:00:00').getTime())})})+'</div>'}
 h+=asCompare();
 h+='<div class="card"><div class="row"><h3 class="grow">'+l.chCal+'</h3><span class="tag or">🔥 '+streak()+'</span></div>'+calendar()+'</div>';
 // photos
 var ph=cs.filter(function(c){return c.photo&&localStorage.getItem(PHK+c.photo)});
 h+='<div class="card"><h3>'+l.photosT+'</h3>';
 if(ph.length){var phIds=ph.map(function(c){return c.photo});if(!cmpSel||cmpSel.length!==2||cmpSel[0]===cmpSel[1]||cmpSel.some(function(x){return phIds.indexOf(x)<0}))cmpSel=ph.length>1?[phIds[0],phIds[phIds.length-1]]:[phIds[0]];
  h+='<div class="photos">'+cmpSel.map(function(id){var c=cs.filter(function(c){return c.photo===id})[0];return '<figure><img src="'+localStorage.getItem(PHK+id)+'" alt=""><figcaption>'+(c?fmtDate(c.t):'')+'</figcaption></figure>'}).join('')+'</div>'+
  '<p class="muted small" style="margin-top:6px">'+l.photosSub+'</p><div class="thumbs">'+ph.map(function(c){return '<button data-act="cmp" data-id="'+c.photo+'" class="'+(cmpSel.indexOf(c.photo)>=0?'sel':'')+'"><img src="'+localStorage.getItem(PHK+c.photo)+'" alt=""></button>'}).join('')+'</div>';
 }else h+='<p class="muted">'+l.noPhotos+'</p>';
 h+='</div>';
 if(ds.length){h+='<div class="card"><h3>'+l.hist+'</h3>'+ds.slice(-8).reverse().map(function(s){return '<div class="insight"><b>✅</b><span class="grow">'+fmtDate(s.t)+' · '+(s.kind==='release'?l.relT:s.kind==='prog'?progName(s.prog)+' · '+(S.lang==='ja'?s.pday+l.day:l.day+' '+s.pday):l.phase+' '+s.phase)+' · '+fmtT(s.dur)+'<br><span class="muted small">'+(s.kind==='release'?l.tightB+' '+(s.tightB==null?'–':s.tightB)+' → '+l.tightA+' '+(s.tightA==null?'–':s.tightA):l.painB+' '+(s.painB==null?'–':s.painB)+' → '+l.painA+' '+(s.painA==null?'–':s.painA))+(s.effort!=null?' · '+l.eff[s.effort]:'')+'</span></span></div>'}).join('')+'</div>'}
 view.innerHTML=h;
}
var cmpSel=null;
function metaFor(x){if(!x.lvl)return '';var h='<div class="meta"><span class="tag lv'+x.lvl+'">'+L().lvlL+': '+tx(D.LV[x.lvl])+'</span>';
 (x.areas||[]).forEach(function(a){h+='<span class="tag bd">'+tx(D.BODY[a])+'</span>'});(x.goals||[]).forEach(function(g){h+='<span class="tag gl">'+tx(D.GOALS[g])+'</span>'});
 (x.tags||[]).forEach(function(g){if(D.TAGS[g])h+='<span class="tag">#'+tx(D.TAGS[g])+'</span>'});return h+'</div>'}
function regPro(x,t){var l=L(),h='';function one(lab,id,txt,cls){if(!id&&!txt)return '';var y=id&&X[id];return '<div class="rp '+cls+'"><b>'+lab+'</b>'+(txt?'<div>'+txt+'</div>':'')+(y?'<button class="mv mini" data-act="info2" data-id="'+id+'"><div class="th">'+thumbOf(y)+'</div><div class="grow"><b>'+tx(y).n+'</b><div>'+tagsShort(y)+'</div></div><span class="go">›</span></button>':'')+'</div>'}
 h+=one('⬇ '+l.easier,x.regId,t.reg,'reg')+one('⬆ '+l.harder,x.proId,t.pro,'pro');return h?'<div class="rpw">'+h+'</div>':''}
function info(id){
 var l=L(),x=X[id],t=tx(x);
 sheet('<div class="row"><h2 class="grow" style="font-size:20px;font-weight:900">'+t.n+'</h2><button class="x" data-act="close">✕</button></div><p class="muted">'+t.sub+'</p><div style="margin:8px 0">'+illOf(x)+'</div>'+(x.demo&&x.ill!=='bean'&&ILL[x.ill]?'<details class="orig"><summary class="muted small">'+l.orig+'</summary>'+ILL[x.ill]()+'</details>':'')+metaFor(x)+tagsFor(x)+
  (x.board?'<div style="margin-top:6px">'+ILL.boardTop(x.board.d,x.board.load)+'</div>':'')+
  (t.bean?coach('cheer',t.bean):'')+(x.opt==='band'?'<span class="tag rd">'+l.needsBand+'</span>':'')+
  (x.safe?'<div class="card red"><b>⚠️ '+l.safety+'</b><ul class="steps bad">'+tx(x.safe).map(function(s){return '<li>'+s+'</li>'}).join('')+'</ul></div>':'')+
  '<h3 style="margin-top:10px">'+l.howTo+'</h3><ol class="steps">'+t.how.map(function(s){return '<li>'+s+'</li>'}).join('')+'</ol>'+
  '<h3>'+l.cues+'</h3><ul class="steps good">'+t.cues.map(function(s){return '<li>'+s+'</li>'}).join('')+'</ul>'+
  '<h3>'+l.mistakes+'</h3><ul class="steps bad">'+t.bad.map(function(s){return '<li>'+s+'</li>'}).join('')+'</ul>'+regPro(x,t)+
  '<p class="muted"><b>'+l.dose+':</b> '+(x.sides==='LR'?x.secs+l.sec+' · '+l.eachSide:x.secs+l.sec)+(x.tempo?' · '+Math.floor(x.secs/x.tempo)+'+ '+l.reps:'')+'</p>'+
  (function(){var u=Object.keys(PG).filter(function(p){return progMoves(p)[id]}).map(progName);return u.length?'<p class="muted small"><b>'+l.inProgs+':</b> '+u.join(' · ')+'</p>':''})()+
  '<button class="btn ghost sm" data-act="fav" data-id="'+id+'" style="margin-top:6px">'+(S.fav[id]?'★':'☆')+' '+l.favs.replace('★ ','')+'</button>'+
  '<p class="disc">'+l.disc+'</p>');
}
function sheet(html){var d=document.createElement('div');d.className='sheet';d.innerHTML='<div>'+html+'</div>';d.addEventListener('click',function(e){if(e.target===d)d.remove()});layer.appendChild(d);return d}
function closeTop(){var k=layer.lastElementChild;if(k)k.remove()}
/* ---------------- options ---------------- */
function tog(on,act){return '<button class="tog'+(on?' on':'')+'" data-act="'+act+'" role="switch" aria-checked="'+(on?'true':'false')+'"></button>'}
function vOptions(){
 var l=L(),h='<h2 style="font-size:22px;font-weight:900;margin:6px 0">'+l.optTitle+'</h2><div class="card">';
 h+='<div class="opt"><div class="grow"><b>'+l.lang+'</b></div><div class="seg" style="grid-template-columns:1fr 1fr;margin:0;width:170px"><button data-act="lang" data-v="en" class="'+(S.lang==='en'?'sel':'')+'">English</button><button data-act="lang" data-v="ja" class="'+(S.lang==='ja'?'sel':'')+'">日本語</button></div></div>';
 h+='<div class="opt"><div class="grow"><b>'+l.music+'</b><span class="muted small">'+l.musicS+'</span></div>'+tog(S.music,'tmusic')+'</div>';
 h+='<div class="opt"><div class="grow"><b>'+l.sound+'</b><span class="muted small">'+l.soundS+'</span></div>'+tog(S.sound,'tsound')+'</div>';
 h+='<div class="opt"><div class="grow"><b>'+l.voice+'</b><span class="muted small">'+l.voiceS+'</span></div>'+tog(S.voice,'tvoice')+'</div></div>';
 h+='<div class="card"><div class="opt"><div class="grow"><b>'+l.checkNow+'</b><span class="muted small">'+l.checkNowS+'</span></div><button class="btn sm green" data-act="check">'+l.checkGo+'</button></div>';
 if(S.unlocked)h+='<div class="opt" style="display:block"><b>'+l.phaseSel+'</b><div class="muted small">'+l.phaseSelS+'</div><div class="seg" style="grid-template-columns:repeat(4,1fr)">'+[1,2,3,4].map(function(p){return '<button data-act="phase" data-v="'+p+'" class="'+(S.phase===p?'sel':'')+'">'+p+'</button>'}).join('')+'</div></div>';
 h+='<div class="opt"><div class="grow"><b>'+l.asT+'</b><span class="muted small">'+l.asSub+'</span></div><button class="btn sm green" data-act="assess">'+l.asGo+'</button></div>';
 h+='<div class="opt"><div class="grow"><b>'+l.progs+'</b><span class="muted small">'+l.progsSub+'</span></div><button class="btn sm" data-act="progpick">'+l.progAdd+'</button></div>';
 h+='<div class="opt"><div class="grow"><b>'+l.meterT+'</b><span class="muted small">'+l.meterS+'</span></div><button class="btn sm" data-act="meter">📱</button></div>';
 h+='<div class="opt"><div class="grow"><b>'+l.band+'</b><span class="muted small">'+l.bandS+'</span></div>'+tog(S.band,'tband')+'</div>';
 h+='</div><div class="card"><h3>⏰ '+l.remT+'</h3><p class="muted small">'+l.remS+'</p><div class="opt"><div class="grow"><b>'+l.remOn+'</b></div>'+tog(S.rem.on,'trem')+'</div>'+
  '<div class="opt"><div class="grow"><b>'+l.remTime+'</b></div><input type="time" id="remTime" value="'+S.rem.time+'" class="tin"></div>'+
  '<div class="opt"><div class="grow"><b>'+l.remIcs+'</b><span class="muted small">'+l.remIcsS+'</span></div><button class="btn sm ghost" data-act="ics">📅</button></div>'+
  '<div class="opt"><div class="grow"><b>'+(window.Notification&&Notification.permission==='granted'?'✓ '+l.remNotifOn:l.remNotif)+'</b><span class="muted small">'+l.remNotifS+'</span></div>'+(window.Notification&&Notification.permission!=='granted'?'<button class="btn sm ghost" data-act="notif">🔔</button>':'')+'</div>'+
  '<div class="opt"><div class="grow"><b>'+l.install+'</b><span class="muted small">'+l.installS+'</span></div></div>';
 h+='</div><div class="card"><h3>'+l.data+'</h3><p class="muted">'+l.dataS+'</p><div style="display:grid;gap:8px;margin-top:10px"><button class="btn ghost" data-act="export">⬇︎ '+l.exp+'</button><button class="btn ghost" data-act="import">⬆︎ '+l.imp+'</button><button class="btn ghost" data-act="reset" style="color:#a3172b">'+l.reset+'</button></div></div>';
 h+='<div class="card"><h3>'+l.cheatL+'</h3><div class="cheat"><input id="cheatIn" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="16" enterkeyhint="done"><button class="btn sm" data-act="cheat">'+l.cheatBtn+'</button></div></div>';
 h+='<div class="card"><h3>'+l.about+'</h3>'+coach('wink',S.lang==='ja'?'コーチ・ビーン、出動中！':'Coach Bean, reporting for duty!')+'<p class="disc">'+l.disc+'</p><p class="muted small">Power Bean Fitness '+BUILD+' · LANZAGAMES</p></div>';
 view.innerHTML=h;
 var rt=$('remTime');rt.addEventListener('change',function(){S.rem.time=rt.value||'19:00';S.rem.last=null;save();toast('⏰ '+S.rem.time)});
 var ci=$('cheatIn');ci.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();doCheat()}});
}
function doCheat(){var v=($('cheatIn').value||'').trim().toUpperCase();if(v==='AMSABABY'){demo();S.unlocked=true;S.phase=4;save();toast(L().cheatOk);AU.beep('done');setTab('progress')}else{toast(L().cheatBad)}}
/* ---------------- demo data (cheat) ---------------- */
function demo(){
 var now=Date.now(),start=now-55*864e5,rnd=mulberry(7),ses=[],chk=[];
 var lerp=function(a,b,t){return a+(b-a)*t};
 for(var d=0;d<56;d++){var t=start+d*864e5+(18*3600e3);if(d<55&&rnd()<0.16)continue;var f=d/55,ph=Math.min(4,1+Math.floor(d/14));
  var pb=Math.max(0,Math.round(lerp(4,1,f)+(rnd()-0.5)*1.6)),pa=Math.max(0,Math.min(10,pb+Math.round((rnd()-0.6)*2)));
  ses.push({t:t,day:dayStr(t),phase:ph,completed:true,dur:180+Math.round(rnd()*15),painB:pb,painA:pa,effort:rnd()<0.6?1:(rnd()<0.5?0:2),items:[]})}
 for(var w=0;w<8;w++){var t2=start+w*7*864e5+(17*3600e3),f2=w/7,j=function(){return (rnd()-0.5)*3};
  chk.push({t:t2,day:dayStr(t2),balF:{L:Math.round(lerp(9,30,f2)+j()),R:Math.round(lerp(15,34,f2)+j())},balB:{L:Math.round(lerp(6,19,f2)+j()/3),R:Math.round(lerp(9,22,f2)+j()/3)},
   calf:{L:Math.round(lerp(7,17,f2)+j()/2),R:Math.round(lerp(11,19,f2)+j()/2)},heel:{L:w<3?2:(w<6?1:1),R:w<4?1:(w<7?1:0)},pain:Math.round(lerp(4,1,f2)),photo:(w===0||w===7)?('demo'+w):null})}
 // clear old photos
 S.checks.forEach(function(c){if(c.photo)try{localStorage.removeItem(PHK+c.photo)}catch(e){}});
 chk.forEach(function(c,w){var f3=w/7;c.kw={L:Math.round((7+3.5*f3+(rnd()-0.5))*2)/2,R:Math.round((9.5+2*f3+(rnd()-0.5))*2)/2}});
 for(var r2=0;r2<30;r2++){if(rnd()<0.2)continue;var t3=now-(29-r2)*864e5-(17*3600e3),f4=r2/29,tb=Math.max(1,Math.round(7-3*f4+(rnd()-0.5)*2));
  ses.push({t:t3,day:dayStr(t3),phase:4,kind:'release',completed:true,dur:126,tightB:tb,tightA:Math.max(0,tb-2-Math.round(rnd())),items:[]})}
 var pfd=[];for(var q2=0;q2<5;q2++){var t4=now-(5-q2)*864e5-(16*3600e3);ses.push({t:t4,day:dayStr(t4),phase:4,kind:'prog',prog:'pf',pday:q2+1,completed:true,dur:300+q2*20,painB:Math.max(1,4-q2),painA:Math.max(1,3-Math.floor(q2/2)),items:[]});pfd.push({t:t4,day:q2+1,painB:Math.max(1,4-q2),painA:Math.max(1,3-Math.floor(q2/2)),resp:q2?0:null})}
 ses.sort(function(a,b){return a.t-b.t});
 S.progs={pf:{active:true,day:6,max:6,started:now-5*864e5,log:pfd},df:{active:true,day:3,max:3,started:now-3*864e5,log:[]}};
 S.fav={calfwall:1,nfloss:1,shortfoot:1};
 S.sway=[];for(var w3=0;w3<8;w3++){var t5=start+w3*7*864e5+(17*3600e3)+600e3;['L','R'].forEach(function(sd){var base=sd==='L'?48:60,sc=Math.round(base+w3*(sd==='L'?4.5:3)+(rnd()-0.5)*6);S.sway.push({t:t5,day:dayStr(t5),side:sd,mode:0,rms:Math.round(-2.5*Math.log(sc/100)*100)/100,score:sc,secs:20})})}
 var mkA=function(t,a){return {t:t,day:dayStr(t),heel:a.heel,arch:a.arch,squat:a.squat,toe:a.toe,kw:a.kw,calf:a.calf,eyes:a.eyes,sway:{},nav:a.nav,tight:a.tight,map:a.map,sprain:{L:true},flags:[],photos:{}}};
 S.assess=[mkA(start+(17*3600e3),{heel:{L:2,R:1},arch:{L:2,R:1},squat:{L:1,R:0},toe:{L:1,R:1},kw:{L:7,R:9.5},calf:{L:7,R:11},eyes:{L:4,R:7},nav:{L:11,R:8},tight:7,map:{heel:1,calf:1}}),
  mkA(now-13*864e5,{heel:{L:1,R:0},arch:{L:1,R:1},squat:{L:0,R:0},toe:{L:1,R:0},kw:{L:10,R:11},calf:{L:15,R:18},eyes:{L:9,R:12},nav:{L:9,R:7},tight:4,map:{calf:1}})];
 S.sessions=ses;S.checks=chk;S.phaseStart=start+42*864e5;S.easy=false;S.onboarded=true;save();
 demoPhoto('demo0',2,function(){demoPhoto('demo7',1)});cmpSel=null;
}
function demoPhoto(id,k,cb){ // illustrated stand-in photo for the demo (drawn from our own SVG)
 var svg=ILL.heelcheck(k).replace('<svg ','<svg width="240" height="170" '),img=new Image();
 img.onload=function(){var c=document.createElement('canvas');c.width=270;c.height=360;var g=c.getContext('2d');g.fillStyle='#e9dfd2';g.fillRect(0,0,270,360);
  g.drawImage(img,-30,40,330,234);g.fillStyle='#0006';g.font='bold 16px system-ui';g.fillText('DEMO',12,26);
  try{localStorage.setItem(PHK+id,c.toDataURL('image/jpeg',0.75))}catch(e){}cmpSel=null;if(tab==='progress'){var st=view.scrollTop;render();view.scrollTop=st}if(cb)cb()};
 img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
}
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
/* ---------------- export / import ---------------- */
function doExport(){
 var photos={};S.checks.forEach(function(c){if(c.photo){var v=localStorage.getItem(PHK+c.photo);if(v)photos[c.photo]=v}});
 var blob=new Blob([JSON.stringify({app:'powerbean',v:1,exported:new Date().toISOString(),data:S,photos:photos})],{type:'application/json'});
 var name='power-bean-backup-'+today()+'.json',file=null;try{file=new File([blob],name,{type:'application/json'})}catch(e){}
 if(file&&navigator.canShare&&navigator.canShare({files:[file]})&&/iPhone|iPad|Android/.test(navigator.userAgent)){navigator.share({files:[file],title:name}).catch(function(){});return}
 var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1500);toast(L().exported);
}
function doImport(file){var r=new FileReader();r.onload=function(){try{var j=JSON.parse(r.result);if(!j||j.app!=='powerbean'||!j.data||j.data.v!==1)throw 0;
  S=j.data;Object.keys(j.photos||{}).forEach(function(k){try{localStorage.setItem(PHK+k,j.photos[k])}catch(e){}});save();cmpSel=null;toast(L().imported);render()}catch(e){toast(L().badFile)}};r.readAsText(file)}
/* ---------------- session player ---------------- */
var P=null;
function scaleSheet(o,cb){
 var l=L(),v=null,eff=null,rs=null;
 var d=sheet('<div class="row"><h2 class="grow" style="font-size:19px;font-weight:900">'+o.title+'</h2><button class="x" data-act="close">✕</button></div>'+coach(o.img||'wow',o.q)+
  '<div class="painGrid">'+[0,1,2,3,4,5,6,7,8,9,10].map(function(i){return '<button data-p="'+i+'">'+i+'</button>'}).join('')+'</div><div class="painLbl"><span>0 = '+(o.lo||l.none)+'</span><span>10 = '+(o.hi||l.worst)+'</span></div>'+
  (o.resp?'<h3 style="margin-top:12px">'+l.respQ+'</h3><div class="seg">'+l.resp.map(function(e,i){return '<button data-r="'+i+'">'+e+'</button>'}).join('')+'</div>':'')+
  (o.effort?'<h3 style="margin-top:12px">'+l.effortQ+'</h3><div class="seg">'+l.eff.map(function(e,i){return '<button data-e="'+i+'">'+e+'</button>'}).join('')+'</div>':'')+
  (o.note?'<p class="muted small" style="margin-top:8px">'+o.note+'</p>':'')+
  '<div style="height:10px"></div><button class="btn" id="painGo">'+(o.btn||l.letsGo)+'</button>');
 d.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
  if(b.dataset.p!=null){v=+b.dataset.p;[].forEach.call(d.querySelectorAll('[data-p]'),function(x){x.classList.toggle('sel',x===b)});AU.beep('tap')}
  if(b.dataset.e!=null){eff=+b.dataset.e;[].forEach.call(d.querySelectorAll('[data-e]'),function(x){x.classList.toggle('sel',x===b)});AU.beep('tap')}
  if(b.dataset.r!=null){rs=+b.dataset.r;[].forEach.call(d.querySelectorAll('[data-r]'),function(x){x.classList.toggle('sel',x===b)});AU.beep('tap')}
  if(b.id==='painGo'){d.remove();cb(v,eff,rs)}});
 return d;
}
function painSheet(title,cb,withEffort){var l=L();return scaleSheet({title:title,q:l.painQ,effort:withEffort,btn:withEffort?l.save:l.letsGo},cb)}
function startSession(o){
 AU.unlock();o=o||{kind:'main'};var l=L();
 var go=function(pre){
  var plan=o.kind==='release'?buildRelease():o.kind==='prog'?buildProgDay(o.prog,o.day):buildPlan(),steps=[];
  plan.items.forEach(function(it,i){steps.push({k:'ready',dur:READY,i:i});
   if(it.sides==='LR'){var first=plan.weak&&plan.weak.side==='R'?'R':'L',sec=first==='L'?'R':'L';steps.push({k:'work',dur:it[first],i:i,side:first});steps.push({k:'switch',dur:SWITCH,i:i,side:sec});steps.push({k:'work',dur:it[sec],i:i,side:sec})}
   else if(it.sides==='ONE')steps.push({k:'work',dur:it.L||it.R,i:i,side:it.bonus});
   else if(it.sides==='one')steps.push({k:'work',dur:it.secs,i:i,side:'one'});
   else steps.push({k:'work',dur:it.secs,i:i,side:null})});
  P={o:o,plan:plan,steps:steps,si:0,el:0,paused:false,last:performance.now(),pre:pre,painB:pre.painB,worked:{},t0:Date.now(),total:plan.total,cueI:0,lastRep:-1,said:{}};
  var ov=document.createElement('div');ov.className='ov player';ov.id='player';layer.appendChild(ov);
  if(S.music)AU.musicOn();
  drawPlayer(true);stepEnter();requestAnimationFrame(loop);
 };
 if(o.kind==='release')scaleSheet({title:l.relT,q:l.tightQ,lo:l.loose,hi:l.vtight,img:'lean'},function(v){go({tightB:v})});
 else if(o.kind==='prog'){var ps=S.progs[o.prog];scaleSheet({title:progName(o.prog)+' · '+(S.lang==='ja'?o.day+l.day:l.day+' '+o.day),q:l.readyQ,resp:!!(ps&&ps.log.length),note:l.readyRule,img:'lean'},function(v,e,r){
  if(v!=null&&v>=7){sheet('<div class="card red">🩹 '+l.painHigh+'</div><button class="btn" data-act="close">'+l.cont+'</button>');return}go({painB:v,resp:r})})}
 else painSheet(l.painB,function(pb){go({painB:pb})});
}
function curStep(){return P.steps[P.si]}
function drawPlayer(full){
 var l=L(),st=curStep(),it=P.plan.items[st.i],x=X[it.id],t=tx(x),ov=$('player');if(!ov)return;
 if(full||ov.dataset.item!=String(st.i)+(st.side||'')){
  ov.dataset.item=String(st.i)+(st.side||'');
  var sd=st.side;if(st.k==='ready'){var nx2=P.steps[P.si+1];sd=nx2&&nx2.i===st.i?nx2.side:null}
  var side=sd==='one'?'<span class="side">'+l.oneCalf+'</span>':sd?'<span class="side '+sd+'">'+l[sd]+'</span>':'<span class="side">'+l.both+'</span>';
  var ill=illOf(x,sd==='L'?'L':null);
  ov.innerHTML='<div class="ovtop"><button class="x" data-act="quit" aria-label="'+l.quit+'">✕</button><div class="segs">'+P.plan.items.map(function(_,i){return '<i><b id="sg'+i+'"></b></i>'}).join('')+'</div><div class="ptotal" id="ptot"></div></div>'+
   '<div class="pstage">'+ill+side+'</div>'+
   '<div class="pbody"><div class="pstate" id="pst"></div><div class="pname">'+t.n+(it.bonus?' ＋':'')+'</div><div>'+tagsFor(x)+'</div>'+
   '<div class="coach pc"><img id="pbean" src="'+bimg('idle')+'" alt="Coach Bean"><div class="bubble" id="pcue"></div></div><div class="ptimer"><div class="ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" fill="none" stroke="#f0e2d0" stroke-width="12"/><circle id="pring" cx="60" cy="60" r="52" fill="none" stroke="#ff7a45" stroke-width="12" stroke-linecap="round" stroke-dasharray="326.7" stroke-dashoffset="0"/></svg><div class="num"><div><span id="pnum">0</span><small id="punit">'+l.sec+'</small></div></div></div>'+
   '<div class="pinfo"><div class="reps" id="preps"></div><div class="muted small" id="pnext"></div></div></div></div>'+
   '<div class="pctl"><button class="btn ghost" data-act="pause" id="pbtn">'+l.pause+'</button><button class="btn ghost" data-act="skipx">'+l.skip+' ⏭</button></div>';
 }
 tickUI();
}
function stepEnter(){
 var l=L(),st=curStep(),it=P.plan.items[st.i],x=X[it.id],t=tx(x);P.lastRep=-1;P.cueI=0;P.lastBeep=null;
 var bean=$('pbean');
 if(st.k==='ready'){setCue(t.bean&&x.rel?t.bean:t.how[0]);if(bean)bean.src=bimg('lean');say(l.sayNext(t.n))}
 else if(st.k==='switch'){setCue(l.switchTo+' → '+l[st.side]);if(bean)bean.src=bimg('wow');if(S.sound)AU.beep('switch');say(l.saySwitch)}
 else {setCue(t.cues[0]);if(bean)bean.src=bimg(Math.random()<0.5?'idle':'cheer');if(S.sound)AU.beep('go');if(S.voice)setTimeout(function(){if(P&&curStep()===st)say(t.cues[0])},700)}
}
function say(s){if(S.voice)AU.say(s,S.lang)}
function setCue(s){var e=$('pcue');if(e)e.textContent=s}
function tickUI(){
 var l=L(),st=curStep(),it=P.plan.items[st.i],x=X[it.id],rem=Math.max(0,st.dur-P.el);
 var ring=$('pring');if(!ring)return;
 ring.style.strokeDashoffset=(326.7*(P.el/st.dur)).toFixed(1);ring.style.stroke=st.k==='work'?'#7cb342':(st.k==='switch'?'#3b8db0':'#ff7a45');
 $('pnum').textContent=Math.ceil(rem);
 $('pst').textContent=P.paused?l.paused:(st.k==='ready'?l.ready:st.k==='switch'?l.switchTo:(x.tempo?l.go:l.hold));
 var reps='';if(st.k==='work'&&x.tempo){reps=Math.min(Math.floor(st.dur/x.tempo),Math.floor(P.el/x.tempo)+1)+' / '+Math.floor(st.dur/x.tempo)+' '+l.reps}
 $('preps').textContent=reps;
 var nx=null;for(var j=P.si+1;j<P.steps.length;j++)if(P.steps[j].k==='ready'){nx=P.plan.items[P.steps[j].i];break}
 $('pnext').textContent=nx?l.next+': '+tx(X[nx.id]).n:'';
 // progress segs
 P.plan.items.forEach(function(_,i){var tot=0,dn=0;P.steps.forEach(function(s,k){if(s.i!==i)return;tot+=s.dur;if(k<P.si)dn+=s.dur;else if(k===P.si)dn+=P.el});var e=$('sg'+i);if(e)e.style.width=(dn/tot*100)+'%'});
 var elapsed=0;P.steps.forEach(function(s,k){if(k<P.si)elapsed+=s.dur});elapsed+=P.el;$('ptot').textContent=fmtT(P.total-elapsed);
}
function loop(now){
 if(!P)return;var dt=Math.min(0.25,(now-P.last)/1000)*SPEED;P.last=now;
 if(!P.paused){var st=curStep(),x=X[P.plan.items[st.i].id],prev=P.el;P.el+=dt;
  var rem=st.dur-P.el;
  if((st.k==='ready'||st.k==='switch')&&S.sound){var b=Math.ceil(rem);if(b<=3&&b>=1&&b!==P.lastBeep){P.lastBeep=b;AU.beep('tick')}}
  if(st.k==='work'){var key=st.i+(st.side||'');P.worked[key]=(P.worked[key]||0)+dt;
   if(x.tempo){var r=Math.floor(P.el/x.tempo);if(r!==P.lastRep&&r<Math.floor(st.dur/x.tempo)){P.lastRep=r;if(r>0&&S.sound)AU.beep('rep');var bean=$('pbean');if(bean){bean.style.transform='translateY(-8px)';setTimeout(function(){bean&&(bean.style.transform='')},200)}}}
   var ci=Math.floor(P.el/8)%tx(x).cues.length;if(ci!==P.cueI){P.cueI=ci;setCue(tx(x).cues[ci])}
   if(prev<st.dur/2&&P.el>=st.dur/2&&st.dur>=20)say(L().sayHalf);
  }
  if(P.el>=st.dur)nextStep();
 }
 if(P){drawPlayer(false);requestAnimationFrame(loop)}
}
function nextStep(){P.el=0;P.si++;if(P.si>=P.steps.length){finishSession();return}drawPlayer(false);stepEnter()}
function skipItem(){var i=curStep().i;while(P.si<P.steps.length&&P.steps[P.si].i===i)P.si++;P.el=0;if(P.si>=P.steps.length){finishSession();return}drawPlayer(false);stepEnter()}
function finishSession(quit){
 var l=L(),p=P;P=null;AU.hush();if(S.sound&&!quit)AU.beep('done');if(!quit)say(l.sayDone);
 var ov=$('player');if(ov)ov.remove();
 var worked=0;Object.keys(p.worked).forEach(function(k){worked+=p.worked[k]});
 var dur=Math.round((Date.now()-p.t0)/1000*SPEED);
 var items=p.plan.items.map(function(it,i){return {id:it.id,L:Math.round(p.worked[i+'L']||0),R:Math.round(p.worked[i+'R']||0),both:Math.round((p.worked[i+'']||0)+(p.worked[i+'one']||0)),plan:itemSecs(it)}});
 var o=p.o||{kind:'main'};
 var completed=!quit||worked>=p.plan.items.reduce(function(a,it){return a+itemSecs(it)},0)*0.6;
 if(quit&&!completed){if(!S.music)AU.musicOff();render();return}
 var after=function(pa,eff){
  var s={t:Date.now(),day:today(),phase:S.phase,kind:o.kind,completed:true,dur:dur,painB:p.pre.painB==null?null:p.pre.painB,painA:o.kind==='release'?null:pa,effort:eff,items:items};
  if(o.kind==='release'){s.tightB=p.pre.tightB;s.tightA=pa}
  if(o.kind==='prog'){s.prog=o.prog;s.pday=o.day;s.resp=p.pre.resp}
  S.sessions.push(s);save();
  var msgs=o.kind==='main'?evalProgress():o.kind==='prog'?progAfter(o.prog,o.day,p.pre,pa):[];
  var hi=(o.kind!=='release'&&pa!=null&&pa>=6);
  var ins=insights(),relIns=o.kind==='release'&&s.tightB!=null&&pa!=null?['🧘',l.tightB+' '+s.tightB+' → '+l.tightA+' '+pa]:null;
  var relDone=relSessions().some(function(x){return x.day===today()});
  sheet('<div class="celebrate"><img src="'+bimg('cheer')+'" alt=""><h2 style="font-size:24px;font-weight:900">'+(o.kind==='release'?l.relDone:l.doneTitle)+'</h2><p class="muted">'+l.doneSub(Math.floor(dur/60),dur%60)+'</p></div>'+
   (hi?'<div class="card">🩹 '+l.painHigh+'</div>':'')+msgs.map(function(m){return '<div class="card">⭐ '+m+'</div>'}).join('')+
   '<div class="card">'+(relIns?[relIns]:[]).concat(ins.slice(0,3)).map(function(x){return '<div class="insight"><b>'+x[0]+'</b><span>'+esc(x[1])+'</span></div>'}).join('')+'</div>'+
   (o.kind!=='release'&&!relDone?'<button class="btn green" data-act="release">🧘 '+l.relAfter+'</button><div style="height:8px"></div>':'')+
   '<button class="btn'+(o.kind!=='release'&&!relDone?' ghost':'')+'" data-act="close">'+l.cont+'</button>');
  render();
 };
 if(o.kind==='release')scaleSheet({title:l.relDone,q:l.tightQ,lo:l.loose,hi:l.vtight,btn:l.save,img:'cheer'},function(v){after(v,null)});
 else painSheet(l.doneTitle,function(pa,eff){after(pa,eff)},true);
}
/* ---------------- check-in ---------------- */
var C=null;
function startCheck(){
 AU.unlock();
 C={i:0,r:{balF:{L:null,R:null},balB:{L:null,R:null},calf:{L:null,R:null},kw:{L:null,R:null},heel:{L:null,R:null},pain:null,photo:null},run:null,photoData:null};
 C.steps=[['balF','L'],['balF','R'],['balB','L'],['balB','R'],['calf','L'],['calf','R'],['kw','L'],['kw','R'],['heel'],['pain']];
 var ov=document.createElement('div');ov.className='ov';ov.id='check';layer.appendChild(ov);drawCheck();
}
function drawCheck(){
 var l=L(),ov=$('check'),s=C.steps[C.i],k=s[0],side=s[1],h;
 stopRun();
 h='<div class="ovtop"><button class="x" data-act="ckquit">✕</button><h2>'+l.ckTitle+'</h2><span class="tag or">'+(C.i+1)+' / '+C.steps.length+'</span></div><div class="dots">'+C.steps.map(function(_,i){return '<i class="'+(i===C.i?'on':'')+'"></i>'}).join('')+'</div>';
 if(k==='balF'||k==='balB'){var v=C.r[k][side];
  h+='<h3 style="font-size:20px;font-weight:900">'+(k==='balF'?l.ckBalF:l.ckBalB)+'</h3><span class="side tag '+(side==='L'?'rd':'')+'" style="font-size:14px">'+l.foot(side)+'</span>'+
   '<div style="margin:8px 0;'+(side==='L'?'transform:scaleX(-1)':'')+'">'+ILL[k==='balF'?'slbal':'boardbal']()+'</div><p class="muted">'+(k==='balF'?l.ckBalHow:l.ckBalBHow)+'</p>'+
   '<button class="tapzone" id="tz" data-act="tz">'+(v==null?l.startT:l.startT+' ↺')+'</button><div class="big"><span id="ckv">'+(v==null?'–':v)+'</span> <small>'+l.secs+'</small></div><div class="adj"><button data-act="adj" data-v="-1">−</button><button data-act="adj" data-v="1">＋</button></div>';
 }else if(k==='calf'){var v2=C.r.calf[side];
  h+='<h3 style="font-size:20px;font-weight:900">'+l.ckCalf+'</h3><span class="tag '+(side==='L'?'rd':'')+'" style="font-size:14px">'+l.foot(side)+'</span>'+
   '<div style="margin:8px 0;'+(side==='L'?'transform:scaleX(-1)':'')+'">'+ILL.slcalf()+'</div><p class="muted">'+l.ckCalfHow+'</p>'+
   '<button class="tapzone" id="tz" data-act="tzc">'+l.plus1+'</button><div class="big"><span id="ckv">'+(v2==null?0:v2)+'</span> <small>'+l.reps+'</small></div><div class="adj"><button data-act="adj" data-v="-1">−</button><button data-act="adj" data-v="1">＋</button></div>';
 }else if(k==='kw'){var v3=C.r.kw[side];
  h+='<h3 style="font-size:20px;font-weight:900">'+l.ckKw+'</h3><span class="tag '+(side==='L'?'rd':'')+'" style="font-size:14px">'+l.foot(side)+'</span>'+
   '<div style="margin:8px 0;'+(side==='L'?'transform:scaleX(-1)':'')+'">'+ILL.kneewall()+'</div><p class="muted">'+l.ckKwHow+'</p>'+
   '<div class="big"><span id="ckv">'+(v3==null?'–':v3)+'</span> <small>'+l.cm+'</small></div><div class="adj"><button data-act="adj" data-v="-1">−1</button><button data-act="adj" data-v="-0.5">−½</button><button data-act="adj" data-v="0.5">+½</button><button data-act="adj" data-v="1">+1</button></div>';
 }else if(k==='heel'){
  h+='<h3 style="font-size:20px;font-weight:900">'+l.ckHeel+'</h3><p class="muted" style="margin:6px 0">'+l.ckHeelHow+'</p>';
  ['L','R'].forEach(function(sd){h+='<b>'+l.foot(sd)+'</b><div class="heelpick">'+[0,1,2].map(function(q){var svg=ILL.heelcheck(q).replace('viewBox="0 0 240 170"','viewBox="60 30 120 132"');if(sd==='L')svg=svg.replace('<svg class="ill"','<svg class="ill" style="transform:scaleX(-1)"');return '<button data-act="heel" data-s="'+sd+'" data-v="'+q+'" class="'+(C.r.heel[sd]===q?'sel':'')+'">'+svg+l.heel[q]+'</button>'}).join('')+'</div>'});
  h+='<div class="card" style="margin-top:0"><p class="muted small">📷 '+l.ckPhoto+'</p>'+(C.photoData?'<img src="'+C.photoData+'" style="width:110px;border-radius:12px;display:block;margin:8px 0" alt="">':'')+'<button class="btn ghost sm" data-act="photo">'+(C.photoData?l.ckPhotoRe:l.ckPhotoAdd)+'</button></div>';
 }else{
  h+='<h3 style="font-size:20px;font-weight:900">'+l.ckPain+'</h3>'+coach('wow',l.painQ)+'<div class="painGrid">'+[0,1,2,3,4,5,6,7,8,9,10].map(function(i){return '<button data-act="ckpain" data-v="'+i+'" class="'+(C.r.pain===i?'sel':'')+'">'+i+'</button>'}).join('')+'</div><div class="painLbl"><span>0 = '+l.none+'</span><span>10 = '+l.worst+'</span></div>';
 }
 var last=C.i===C.steps.length-1;
 h+='<div class="pctl"><button class="btn ghost" data-act="ckback" '+(C.i?'':'disabled')+'>'+l.back+'</button><button class="btn ghost" data-act="cknext" data-skip="1">'+l.skipTest+'</button><button class="btn" data-act="cknext">'+(last?l.finish:l.next2)+'</button></div>';
 ov.innerHTML=h;ov.scrollTop=0;
}
function stopRun(){if(C&&C.run){clearInterval(C.run.iv);C.run=null}}
function ckTap(){ // balance timer start / stop
 var l=L(),s=C.steps[C.i],k=s[0],side=s[1],tz=$('tz');
 if(!C.run){C.run={t0:performance.now(),iv:setInterval(function(){var sec=Math.min(60,(performance.now()-C.run.t0)/1000*SPEED);$('ckv').textContent=Math.floor(sec);
   if(Math.floor(sec)!==C.run.lb){C.run.lb=Math.floor(sec);if(S.sound&&C.run.lb%5===0&&C.run.lb>0)AU.beep('rep')}
   if(sec>=60){C.r[k][side]=60;stopRun();tz.classList.remove('run');tz.textContent=l.startT+' ↺';if(S.sound)AU.beep('done')}},100)};
  tz.classList.add('run');tz.textContent=l.tapStop;if(S.sound)AU.beep('go');}
 else{var sec=Math.min(60,Math.floor((performance.now()-C.run.t0)/1000*SPEED));C.r[k][side]=sec;$('ckv').textContent=sec;stopRun();tz.classList.remove('run');tz.textContent=l.startT+' ↺';if(S.sound)AU.beep('switch')}
}
function ckCalfTap(){var s=C.steps[C.i];C.r.calf[s[1]]=(C.r.calf[s[1]]||0)+1;$('ckv').textContent=C.r.calf[s[1]];if(S.sound)AU.beep('rep');
 var tz=$('tz');tz.classList.add('run');clearTimeout(C.tzT);C.tzT=setTimeout(function(){tz.classList.remove('run')},150)}
function ckAdj(d){var s=C.steps[C.i],k=s[0],sd=s[1];if(C.run)return;var v=(C.r[k][sd]==null?(k==='kw'?8:0):C.r[k][sd])+d;v=Math.max(0,Math.min(k==='calf'?100:k==='kw'?25:60,v));C.r[k][sd]=v;$('ckv').textContent=v}
function ckNext(skip){var s=C.steps[C.i];if(C.run&&!skip){ckTap()}stopRun();if(skip){if(s[0]==='pain')C.r.pain=null;else if(s[1])C.r[s[0]][s[1]]=null}
 if(C.i<C.steps.length-1){C.i++;drawCheck();return}finishCheck()}
function finishCheck(){
 var l=L(),r=C.r,t=Date.now(),c={t:t,day:today(),balF:r.balF,balB:r.balB,calf:r.calf,kw:r.kw,heel:r.heel,pain:r.pain,photo:null};
 if(C.photoData){var id='p'+t;try{localStorage.setItem(PHK+id,C.photoData);c.photo=id}catch(e){toast('Photo too big to store')}}
 // replace a same-day check-in
 if(S.checks.length&&S.checks[S.checks.length-1].day===c.day){var old=S.checks.pop();if(old.photo&&!c.photo)c.photo=old.photo;else if(old.photo&&old.photo!==c.photo)try{localStorage.removeItem(PHK+old.photo)}catch(e){}}
 S.checks.push(c);if(!S.onboarded)S.onboarded=true;save();var msgs=evalProgress();
 var ov=$('check');if(ov)ov.remove();C=null;cmpSel=null;if(S.sound)AU.beep('done');
 sheet('<div class="celebrate"><img src="'+bimg('wink')+'" alt=""><h2 style="font-size:22px;font-weight:900">'+l.ckDone+'</h2></div>'+msgs.map(function(m){return '<div class="card">⭐ '+m+'</div>'}).join('')+
  '<div class="card">'+insights().slice(0,4).map(function(x){return '<div class="insight"><b>'+x[0]+'</b><span>'+esc(x[1])+'</span></div>'}).join('')+'</div><button class="btn" data-act="close">'+l.cont+'</button>');
 render();
}
$('photoIn').addEventListener('change',function(){var f=this.files&&this.files[0];if(!f||!C)return;var img=new Image(),url=URL.createObjectURL(f);
 img.onload=function(){var w=300,h=Math.round(img.height*w/img.width);if(h>420){h=420;w=Math.round(img.width*h/img.height)}var c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(img,0,0,w,h);
  C.photoData=c.toDataURL('image/jpeg',0.72);URL.revokeObjectURL(url);drawCheck()};img.src=url;this.value=''});
$('importIn').addEventListener('change',function(){var f=this.files&&this.files[0];if(f)doImport(f);this.value=''});
/* ---------------- onboarding ---------------- */
function onboard(step){
 var l=L();step=step||0;var ov=$('onb');if(!ov){ov=document.createElement('div');ov.className='ov';ov.id='onb';layer.appendChild(ov)}ov.dataset.step=step;
 var h='<div class="ovtop"><div id="logo" style="flex:1"><b>POWER</b><i>BEAN</i><small>FITNESS</small></div><button class="chip" data-act="lang" data-v="'+(S.lang==='ja'?'en':'ja')+'">'+(S.lang==='ja'?'EN':'日本語')+'</button></div><div class="dots">'+[0,1,2].map(function(i){return '<i class="'+(i===step?'on':'')+'"></i>'}).join('')+'</div>';
 if(step===0)h+=coach('cheer',l.onb1,'bigc')+'<div class="card"><p class="disc" style="padding:0">⚠️ '+l.disc+'</p></div><button class="btn" data-act="onb" data-v="1">'+l.iUnderstand+'</button>';
 else if(step===1)h+=coach('lean',l.onb2)+'<div class="card"><div class="row" style="align-items:flex-start"><div class="grow">'+ILL.boardTop('len','both')+'<b class="small">'+l.lenT+'</b><p class="muted small">'+l.lenS+'</p></div><div class="grow">'+ILL.boardTop('cross','both')+'<b class="small">'+l.crossT+'</b><p class="muted small">'+l.crossS+'</p></div></div></div><button class="btn" data-act="onb" data-v="2">'+l.next2+'</button>';
 else h+=coach('cheer',l.onb3)+'<div class="card"><h3>'+l.asT+'</h3><p class="muted small">'+l.asSub+'</p><div style="margin:8px 0">'+ILL.painmap({})+'</div><button class="btn green" data-act="onbassess">'+l.asGo+'</button></div><button class="btn" data-act="onbcheck">'+l.checkGo+'</button><div style="height:8px"></div><button class="btn ghost" data-act="onbskip">'+l.later+'</button>';
 ov.innerHTML=h;ov.scrollTop=0;
}
function closeSheets(){[].slice.call(layer.querySelectorAll('.sheet')).forEach(function(x){x.remove()})}
function closeTopIf(){closeSheets()}
function stopAsRun(){if(A&&A.run){clearInterval(A.run.iv);A.run=null}}
function asEyes(sd){var l=L();
 if(A.run&&A.run.s===sd){var sec=Math.min(60,Math.floor((performance.now()-A.run.t0)/1000*SPEED));A.r.eyes[sd]=sec;stopAsRun();if(S.sound)AU.beep('switch');drawAssess();return}
 stopAsRun();A.run={s:sd,t0:performance.now()};if(S.sound)AU.beep('go');drawAssess();
 A.run.iv=setInterval(function(){if(!A||!A.run)return;var sec=Math.min(60,(performance.now()-A.run.t0)/1000*SPEED),e=$('ae'+sd);if(e)e.textContent=Math.floor(sec);if(sec>=60){A.r.eyes[sd]=60;stopAsRun();drawAssess()}},100);
}
/* ---------------- events ---------------- */
document.addEventListener('click',function(e){
 var b=e.target.closest('[data-act],[data-tab]');if(!b)return;
 if(S.music&&!AU.isPlaying()&&!P)AU.musicOn();
 if(b.dataset.tab){setTab(b.dataset.tab);return}
 var a=b.dataset.act;
 switch(a){
  case 'start':startSession({kind:'main'});break;
  case 'release':closeTopIf();startSession({kind:'release'});break;
  case 'progpick':progPicker();break;
  case 'pgopen':closeSheets();pgOpen(b.dataset.id);break;
  case 'pgclose':var pgo=$('pg');if(pgo)pgo.remove();render();break;
  case 'pgadd':pgAdd(b.dataset.id);pgOpen(b.dataset.id);toast('✓ '+progName(b.dataset.id));break;
  case 'pgadd2':pgAdd(b.dataset.id);toast('✓ '+progName(b.dataset.id));b.outerHTML='<span class="tag gr">'+L().active+'</span>';break;
  case 'pgrem':S.progs[b.dataset.id].active=false;save();var pgo2=$('pg');if(pgo2)pgo2.remove();render();break;
  case 'pgday':var pid=b.dataset.id;if(!S.progs[pid]||!S.progs[pid].active)pgAdd(pid);var pgo3=$('pg');if(pgo3)pgo3.remove();startSession({kind:'prog',prog:pid,day:+b.dataset.d});break;
  case 'gotoday':var aso=$('assess');if(aso)aso.remove();A=null;setTab('today');break;
  case 'lf':var k=b.dataset.k;if(k==='fav'){libF.fav=!libF.fav}else if(k==='area'){libF.area=b.dataset.v||null;libF.prog=null;if(!b.dataset.v){libF.fav=false;libF.body=libF.goal=libF.lvl=libF.buse=libF.setup=null}}else if(k==='body'||k==='goal'||k==='lvl'||k==='buse'||k==='setup'){libF[k]=libF[k]===b.dataset.v?null:b.dataset.v}else{libF.prog=libF.prog===b.dataset.v?null:b.dataset.v;libF.area=null}var st0=view.scrollTop;vMoves();view.scrollTop=st0;break;
  case 'fav':var fid=b.dataset.id;if(S.fav[fid])delete S.fav[fid];else S.fav[fid]=1;save();AU.beep('tap');if(tab==='moves'&&!b.closest('.sheet'))moveList();else{b.innerHTML=(S.fav[fid]?'★':'☆')+' '+L().favs.replace('★ ','');if(tab==='moves')moveList()}break;
  case 'tband':S.band=!S.band;save();render();break;
  case 'trem':S.rem.on=!S.rem.on;S.rem.last=null;save();render();if(S.rem.on&&window.Notification&&Notification.permission==='default')askNotif();break;
  case 'ics':icsDownload();break;
  case 'notif':askNotif();break;
  case 'meter':AU.unlock();meter({});break;
  case 'mclose':meterClose();break;
  case 'mside':M.side=b.dataset.v;drawMeter();break;
  case 'mmode':M.mode=+b.dataset.v;drawMeter();break;
  case 'menable':meterEnable();break;
  case 'mstart':meterStart();break;
  case 'mtouch':if(M.st==='run'){meterEnd((performance.now()-M.t0)/1000*SPEED)}else{clearInterval(M.iv);M.st='ready';drawMeter()}break;
  case 'assess':closeSheets();startAssess();break;
  case 'onbassess':var ob3=$('onb');if(ob3)ob3.remove();S.onboarded=true;save();startAssess();break;
  case 'asquit':stopAsRun();var ao=$('assess');if(ao)ao.remove();A=null;if(!S.onboarded)onboard(2);else render();break;
  case 'asnext':stopAsRun();if(A.i<A.steps.length-1){A.i++;drawAssess();$('assess').scrollTop=0}break;
  case 'asback':stopAsRun();if(A.i>0){A.i--;drawAssess();$('assess').scrollTop=0}break;
  case 'asfinish':assessFinish();break;
  case 'asflag':var fv=+b.dataset.v,fi=A.r.flags.indexOf(fv);if(fi>=0)A.r.flags.splice(fi,1);else A.r.flags.push(fv);drawAssess();break;
  case 'asphoto':var si=+b.dataset.v;photoPick(function(d){if(A){A.pdata[si]=d;drawAssess()}});break;
  case 'aspick':A.r[b.dataset.k][b.dataset.s]=+b.dataset.v;AU.beep('tap');var sto=$('assess').scrollTop;drawAssess();$('assess').scrollTop=sto;break;
  case 'asadj':var ak=b.dataset.k,as2=b.dataset.s,cur=A.r[ak][as2];if(cur==null)cur=ak==='kw'?8:ak==='nav'?6:0;cur=Math.max(0,Math.min(ak==='calf'?100:ak==='nav'?30:25,cur+(+b.dataset.v)));A.r[ak][as2]=Math.round(cur*2)/2;var sto2=$('assess').scrollTop;drawAssess();$('assess').scrollTop=sto2;break;
  case 'ascalf':A.r.calf[b.dataset.s]=(A.r.calf[b.dataset.s]||0)+1;if(S.sound)AU.beep('rep');var sto5=$('assess').scrollTop;drawAssess();$('assess').scrollTop=sto5;break;
  case 'aseyes':asEyes(b.dataset.s);break;
  case 'asmeter':var msd=b.dataset.s;meter({side:msd,mode:1,cb:function(res,sd){if(A){A.r.sway[sd]=res.score;if(A.r.eyes[sd]==null)A.r.eyes[sd]=res.secs;drawAssess()}}});break;
  case 'astight':A.r.tight=+b.dataset.v;AU.beep('tap');var sto3=$('assess').scrollTop;drawAssess();$('assess').scrollTop=sto3;break;
  case 'asmap':var mv=b.dataset.v;if(A){if(A.r.map[mv])delete A.r.map[mv];else A.r.map[mv]=1;AU.beep('tap');var sto4=$('assess').scrollTop;drawAssess();$('assess').scrollTop=sto4}break;
  case 'assprain':A.r.sprain[b.dataset.v]=!A.r.sprain[b.dataset.v];drawAssess();break;
  case 'info':info(b.dataset.id);break;
  case 'info2':closeTop();info(b.dataset.id);break;
  case 'close':closeTop();break;
  case 'check':startCheck();break;
  case 'pause':P.paused=!P.paused;b.textContent=P.paused?L().resume:L().pause;if(P.paused)AU.hush();tickUI();break;
  case 'skipx':skipItem();break;
  case 'quit':finishSession(true);break;
  case 'tz':ckTap();break;
  case 'tzc':ckCalfTap();break;
  case 'adj':ckAdj(+b.dataset.v);break;
  case 'heel':C.r.heel[b.dataset.s]=+b.dataset.v;[].forEach.call(document.querySelectorAll('[data-act=heel][data-s='+b.dataset.s+']'),function(x){x.classList.toggle('sel',x===b)});AU.beep('tap');break;
  case 'photo':$('photoIn').click();break;
  case 'ckpain':C.r.pain=+b.dataset.v;[].forEach.call(document.querySelectorAll('[data-act=ckpain]'),function(x){x.classList.toggle('sel',x===b)});AU.beep('tap');break;
  case 'cknext':ckNext(!!b.dataset.skip);break;
  case 'ckback':if(C.i>0){C.i--;drawCheck()}break;
  case 'ckquit':stopRun();var o=$('check');if(o)o.remove();C=null;if(!S.onboarded)onboard(2);break;
  case 'lang':S.lang=b.dataset.v;save();render();if($('onb'))onboard(+($('onb').dataset.step||0));break;
  case 'tmusic':S.music=!S.music;save();S.music?AU.musicOn():AU.musicOff();render();break;
  case 'tsound':S.sound=!S.sound;save();render();break;
  case 'tvoice':S.voice=!S.voice;save();if(!S.voice)AU.hush();render();break;
  case 'phase':S.phase=+b.dataset.v;S.phaseStart=Date.now();save();render();break;
  case 'export':doExport();break;
  case 'import':$('importIn').click();break;
  case 'reset':var l=L();var d=sheet('<h2 style="font-size:19px;font-weight:900;margin-bottom:12px">'+l.resetQ+'</h2><div style="display:grid;gap:8px"><button class="btn" data-act="resetyes" style="background:#e53950;box-shadow:0 4px 0 #a3172b">'+l.resetYes+'</button><button class="btn ghost" data-act="close">'+l.cancel+'</button></div>');break;
  case 'resetyes':Object.keys(localStorage).forEach(function(k){if(k.indexOf(PHK)===0)localStorage.removeItem(k)});var lang=S.lang;S=fresh();S.lang=lang;S.onboarded=true;save();closeTop();cmpSel=null;setTab('today');break;
  case 'cheat':doCheat();break;
  case 'cmp':var id=b.dataset.id;cmpSel=(cmpSel||[]).filter(function(x){return x!==id});cmpSel.push(id);if(cmpSel.length>2)cmpSel=cmpSel.slice(-2);if(cmpSel.length<2){var cs=S.checks.filter(function(c){return c.photo&&c.photo!==id});if(cs.length)cmpSel=[cs[0].photo,id]}
   cmpSel.sort(function(p,q){var a=S.checks.filter(function(c){return c.photo===p})[0],b2=S.checks.filter(function(c){return c.photo===q})[0];return (a?a.t:0)-(b2?b2.t:0)});var st=view.scrollTop;render();view.scrollTop=st;break;
  case 'onb':$('onb').dataset.step=b.dataset.v;onboard(+b.dataset.v);break;
  case 'onbcheck':var ob=$('onb');if(ob)ob.remove();S.onboarded=true;save();startCheck();break;
  case 'onbskip':var ob2=$('onb');if(ob2)ob2.remove();S.onboarded=true;save();render();break;
 }
});
$('langBtn').addEventListener('click',function(){S.lang=S.lang==='ja'?'en':'ja';save();render()});
$('musicBtn').addEventListener('click',function(){S.music=!S.music;save();S.music?AU.musicOn():AU.musicOff();musicIcon();if(tab==='options')render()});
document.addEventListener('visibilitychange',function(){if(document.hidden){AU.musicOff();if(P&&!P.paused){P.paused=true;var pb=$('pbtn');if(pb)pb.textContent=L().resume}}else{chk();if(S.music&&P)AU.musicOn()}});
/* ---------------- update banner ---------------- */
function nv(s){return String(s||'').replace(/^v/,'').split('.').map(function(x){return parseInt(x,10)||0})}
function newer(a,b){a=nv(a);b=nv(b);for(var i=0;i<Math.max(a.length,b.length);i++){var x=a[i]||0,y=b[i]||0;if(x!==y)return x>y}return false}
function chk(){try{fetch('version.json?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).then(function(j){if(j&&newer(j.build,BUILD)&&!$('updbar')){var d=document.createElement('button');d.id='updbar';d.textContent=S.lang==='ja'?'更新があります — タップして再読み込み':'Update available — tap to reload';d.onclick=function(){location.reload()};document.body.appendChild(d)}}).catch(function(){})}catch(e){}}
setInterval(chk,60000);setTimeout(chk,1500);
/* ---------------- boot ---------------- */
window.__pb={S:function(){return S},buildPlan:buildPlan,buildRelease:buildRelease,buildProgDay:buildProgDay,planTotal:planTotal,insights:insights,setTab:setTab,analyze:analyze,remCheck:remCheck,demo:function(){demo();save()}};
setTimeout(remCheck,2500);
setTab('today');
if(!S.onboarded)onboard(0);
})();
