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
 movesT:'Move library',movesSub:'Every move, how to do it, and what to avoid.',lockedUntil:function(p){return 'Unlocks in phase '+p},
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
 movesT:'メニュー一覧',movesSub:'すべての動きと、やり方、気をつけること。',lockedUntil:function(p){return 'フェーズ'+p+'で解放'},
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
/* ---------------- state ---------------- */
var S;
function fresh(){return {v:1,lang:(navigator.language||'').indexOf('ja')===0?'ja':'en',music:true,sound:true,voice:true,created:Date.now(),onboarded:false,
 phase:1,phaseStart:Date.now(),easy:false,unlocked:false,sessions:[],checks:[],note:null}}
function load(){try{S=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){S=null}if(!S||S.v!==1)S=fresh();}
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
function rotIndex(){return doneSessions().length}
function buildPlan(){
 var p=S.phase,pool=D.POOLS[p],r=rotIndex(),slots=['A','B','C','D','E'],used={},items=[];
 slots.forEach(function(sl,k){var list=pool[sl],id=null;
  for(var j=0;j<list.length;j++){var c=list[(r+j+k)%list.length];if(!used[c]){id=c;break}}
  if(!id)return;if(S.easy&&D.EASY_SWAP[id]&&!used[D.EASY_SWAP[id]])id=D.EASY_SWAP[id];
  if(used[id])return;used[id]=1;
  var x=X[id],base=Math.round(x.secs*(S.easy?0.8:1));
  items.push({id:id,sides:x.sides,secs:base,L:base,R:base,tempo:x.tempo});
 });
 var w=weakInfo(),bonus=null;
 if(w&&!S.easy){items.forEach(function(it){if(it.sides==='LR')it[w.side]+=5});
  if(w.k==='calf'&&w.ratio<0.8)bonus={id:'slcalf',side:w.side};}
 if(bonus&&!used[bonus.id]&&X[bonus.id].sides==='LR'){items.push({id:bonus.id,sides:'ONE',secs:15,L:bonus.side==='L'?15:0,R:bonus.side==='R'?15:0,tempo:X[bonus.id].tempo,bonus:bonus.side})}
 if(planTotal(items)>200&&items.length>5)items.splice(4,1);
 return {items:items,weak:w,total:planTotal(items)};
}
var READY=5,SWITCH=3;
function itemSecs(it){return it.sides==='LR'?it.L+it.R+SWITCH:(it.sides==='ONE'?(it.L||it.R):it.secs)}
function planTotal(items){return items.reduce(function(a,it){return a+READY+itemSecs(it)},0)}
/* ---------------- progression ---------------- */
function evalProgress(){
 var msgs=[],ds=doneSessions(),last3=ds.slice(-3);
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
function tagsFor(x){var l=L(),h='';if(x.board){h+='<span class="tag or">'+l.board+'</span><span class="tag">'+(x.board.d==='len'?l.dLen:l.dCross)+'</span><span class="tag gr">'+({heel:l.lHeel,fore:l.lFore,both:l.lBoth})[x.board.load]+'</span>'}else h+='<span class="tag">'+l.offBoard+'</span>';return h}
function tagsShort(x){var l=L();if(!x.board)return '<span class="tag">'+l.offBoard+'</span>';return '<span class="tag or">'+l.board+' '+(x.board.d==='len'?'↔':'↕')+'</span><span class="tag gr">'+({heel:l.lHeelS,fore:l.lForeS,both:l.lBothS})[x.board.load]+'</span>'}
function doseText(it){var l=L();if(it.sides==='LR')return (it.L===it.R?it.L+l.sec+' · '+l.eachSide:l.L+' '+it.L+l.sec+' / '+l.R+' '+it.R+l.sec);if(it.sides==='ONE')return (it.bonus==='L'?l.L:l.R)+' '+(it.L||it.R)+l.sec;return it.secs+l.sec}
function vToday(){
 var l=L(),plan=buildPlan(),dd=doneDays(),doneToday=!!dd[today()],due=checkDue(),ph=D.PHASES[S.phase];
 var greet=!S.sessions.length?l.hi_new:(doneToday?l.hi_done:l.hi_day[new Date().getDate()%l.hi_day.length]);
 var h='<div class="hero">'+coach(doneToday?'wink':'cheer',greet)+
  '<div class="stats"><div class="stat"><b>'+streak()+'</b><span>'+l.streak+'</span></div><div class="stat"><b>'+doneSessions().length+'</b><span>'+l.sessions+'</span></div><div class="stat"><b>'+Math.round(doneSessions().reduce(function(a,s){return a+(s.dur||0)},0)/60)+'</b><span>'+l.minutes+'</span></div></div>'+
  '<div class="row"><div class="grow"><div class="pstate">'+l.phase+' '+S.phase+' · '+(S.lang==='ja'?programWeek()+l.week:l.week+' '+programWeek())+'</div><b style="font-size:17px">'+tx(ph)[0]+'</b><div class="muted small">'+tx(ph)[1]+'</div></div></div>'+
  '<div class="phasebar">'+[1,2,3,4].map(function(i){return '<i class="'+(i<S.phase?'on':i===S.phase?'cur':'')+'"></i>'}).join('')+'</div></div>';
 if(due){h+='<div class="card"><h3>'+(due==='base'?l.baseline:l.checkDue)+'</h3><p class="muted">'+(due==='base'?l.baselineSub:l.checkDueSub)+'</p><div style="height:10px"></div><button class="btn green" data-act="check">'+l.checkGo+'</button></div>'}
 h+='<div class="card"><div class="row"><h3 class="grow">'+l.today+'</h3><span class="tag or">≈ '+fmtT(plan.total)+'</span></div>';
 if(S.easy)h+='<p class="muted" style="margin:4px 0">🩹 '+l.easyOn+'</p>';
 if(plan.weak&&!S.easy)h+='<p class="muted" style="margin:4px 0">⚖️ '+l.biasOn(plan.weak.side==='L'?l.left:l.right,l.ins.names[plan.weak.k])+'</p>';
 h+='<ul class="plan">'+plan.items.map(function(it){var x=X[it.id];return '<li data-act="info" data-id="'+it.id+'"><div class="th">'+ILL[x.ill]()+'</div><div class="grow"><div class="nm">'+tx(x).n+(it.bonus?' ＋':'')+'</div><div class="sb">'+tx(x).sub+'</div><div>'+tagsShort(x)+'<span class="tag tm">⏱ '+doseText(it)+'</span></div></div></li>'}).join('')+'</ul>'+
  '<button class="btn" data-act="start">▶ '+(doneToday?l.again:l.start)+'</button></div>';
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
 var xstep=Math.max(1,Math.ceil(n/6));(opt.xl||[]).forEach(function(t,i){if(t&&(i===n-1||(i%xstep===0&&n-1-i>=xstep*0.7)))g+='<text x="'+xs(i)+'" y="'+(H-6)+'" font-size="9" fill="#9a8774" text-anchor="'+(i===n-1&&n>1?'end':i===0&&n>1?'start':'middle')+'">'+t+'</text>'});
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
 h+='<div class="card"><div class="row"><h3 class="grow">'+l.chCal+'</h3><span class="tag or">🔥 '+streak()+'</span></div>'+calendar()+'</div>';
 // photos
 var ph=cs.filter(function(c){return c.photo&&localStorage.getItem(PHK+c.photo)});
 h+='<div class="card"><h3>'+l.photosT+'</h3>';
 if(ph.length){var phIds=ph.map(function(c){return c.photo});if(!cmpSel||cmpSel.length!==2||cmpSel[0]===cmpSel[1]||cmpSel.some(function(x){return phIds.indexOf(x)<0}))cmpSel=ph.length>1?[phIds[0],phIds[phIds.length-1]]:[phIds[0]];
  h+='<div class="photos">'+cmpSel.map(function(id){var c=cs.filter(function(c){return c.photo===id})[0];return '<figure><img src="'+localStorage.getItem(PHK+id)+'" alt=""><figcaption>'+(c?fmtDate(c.t):'')+'</figcaption></figure>'}).join('')+'</div>'+
  '<p class="muted small" style="margin-top:6px">'+l.photosSub+'</p><div class="thumbs">'+ph.map(function(c){return '<button data-act="cmp" data-id="'+c.photo+'" class="'+(cmpSel.indexOf(c.photo)>=0?'sel':'')+'"><img src="'+localStorage.getItem(PHK+c.photo)+'" alt=""></button>'}).join('')+'</div>';
 }else h+='<p class="muted">'+l.noPhotos+'</p>';
 h+='</div>';
 if(ds.length){h+='<div class="card"><h3>'+l.hist+'</h3>'+ds.slice(-8).reverse().map(function(s){return '<div class="insight"><b>✅</b><span class="grow">'+fmtDate(s.t)+' · '+l.phase+' '+s.phase+' · '+fmtT(s.dur)+'<br><span class="muted small">'+l.painB+' '+(s.painB==null?'–':s.painB)+' → '+l.painA+' '+(s.painA==null?'–':s.painA)+(s.effort!=null?' · '+l.eff[s.effort]:'')+'</span></span></div>'}).join('')+'</div>'}
 view.innerHTML=h;
}
var cmpSel=null;
function vMoves(){
 var l=L(),h='<h2 style="font-size:22px;font-weight:900;margin:6px 0">'+l.movesT+'</h2><p class="muted">'+l.movesSub+'</p>';
 h+='<div class="card"><h3>'+l.boardSetup+'</h3><p class="muted">'+l.boardSetupSub+'</p>'+
  '<div class="row" style="align-items:flex-start;margin-top:8px"><div class="grow">'+ILL.boardTop('len','both')+'<b class="small">'+l.lenT+'</b><p class="muted small">'+l.lenS+'</p></div><div class="grow">'+ILL.boardTop('cross','both')+'<b class="small">'+l.crossT+'</b><p class="muted small">'+l.crossS+'</p></div></div></div>';
 [1,2,3,4].forEach(function(p){var ids=Object.keys(X).filter(function(k){return X[k].phase===p});var open=S.unlocked||p<=S.phase;
  h+='<div class="card"><div class="pstate">'+l.phase+' '+p+'</div><h3>'+tx(D.PHASES[p])[0]+'</h3>'+ids.map(function(id){var x=X[id];
   return '<button class="mv'+(open?'':' locked')+'" data-act="info" data-id="'+id+'"><div class="th">'+ILL[x.ill]()+'</div><div class="grow"><b>'+tx(x).n+'</b><div class="muted small">'+tx(x).sub+'</div>'+(open?'':'<div class="lock">🔒 '+l.lockedUntil(p)+'</div>')+'</div></button>'}).join('')+'</div>'});
 view.innerHTML=h;
}
function info(id){
 var l=L(),x=X[id],t=tx(x);
 sheet('<div class="row"><h2 class="grow" style="font-size:20px;font-weight:900">'+t.n+'</h2><button class="x" data-act="close">✕</button></div><p class="muted">'+t.sub+'</p><div style="margin:8px 0">'+ILL[x.ill]()+'</div>'+tagsFor(x)+
  (x.board?'<div style="margin-top:6px">'+ILL.boardTop(x.board.d,x.board.load)+'</div>':'')+
  '<h3 style="margin-top:10px">'+l.howTo+'</h3><ol class="steps">'+t.how.map(function(s){return '<li>'+s+'</li>'}).join('')+'</ol>'+
  '<h3>'+l.cues+'</h3><ul class="steps good">'+t.cues.map(function(s){return '<li>'+s+'</li>'}).join('')+'</ul>'+
  '<h3>'+l.mistakes+'</h3><ul class="steps bad">'+t.bad.map(function(s){return '<li>'+s+'</li>'}).join('')+'</ul>'+
  '<p class="muted"><b>'+l.dose+':</b> '+(x.sides==='LR'?x.secs+l.sec+' · '+l.eachSide:x.secs+l.sec)+(x.tempo?' · '+Math.floor(x.secs/x.tempo)+'+ '+l.reps:'')+'</p>'+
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
 h+='</div><div class="card"><h3>'+l.data+'</h3><p class="muted">'+l.dataS+'</p><div style="display:grid;gap:8px;margin-top:10px"><button class="btn ghost" data-act="export">⬇︎ '+l.exp+'</button><button class="btn ghost" data-act="import">⬆︎ '+l.imp+'</button><button class="btn ghost" data-act="reset" style="color:#a3172b">'+l.reset+'</button></div></div>';
 h+='<div class="card"><h3>'+l.cheatL+'</h3><div class="cheat"><input id="cheatIn" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="16" enterkeyhint="done"><button class="btn sm" data-act="cheat">'+l.cheatBtn+'</button></div></div>';
 h+='<div class="card"><h3>'+l.about+'</h3>'+coach('wink',S.lang==='ja'?'コーチ・ビーン、出動中！':'Coach Bean, reporting for duty!')+'<p class="disc">'+l.disc+'</p><p class="muted small">Power Bean Fitness '+BUILD+' · LANZAGAMES</p></div>';
 view.innerHTML=h;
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
function painSheet(title,cb,withEffort){
 var l=L(),pain=null,eff=null;
 var d=sheet('<div class="row"><h2 class="grow" style="font-size:19px;font-weight:900">'+title+'</h2><button class="x" data-act="close">✕</button></div>'+coach('wow',l.painQ)+
  '<div class="painGrid">'+[0,1,2,3,4,5,6,7,8,9,10].map(function(i){return '<button data-p="'+i+'">'+i+'</button>'}).join('')+'</div><div class="painLbl"><span>0 = '+l.none+'</span><span>10 = '+l.worst+'</span></div>'+
  (withEffort?'<h3 style="margin-top:12px">'+l.effortQ+'</h3><div class="seg">'+l.eff.map(function(e,i){return '<button data-e="'+i+'">'+e+'</button>'}).join('')+'</div>':'')+
  '<div style="height:10px"></div><button class="btn" id="painGo">'+(withEffort?l.save:l.letsGo)+'</button>');
 d.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
  if(b.dataset.p!=null){pain=+b.dataset.p;[].forEach.call(d.querySelectorAll('[data-p]'),function(x){x.classList.toggle('sel',x===b)});AU.beep('tap')}
  if(b.dataset.e!=null){eff=+b.dataset.e;[].forEach.call(d.querySelectorAll('[data-e]'),function(x){x.classList.toggle('sel',x===b)});AU.beep('tap')}
  if(b.id==='painGo'){d.remove();cb(pain,eff)}});
}
function startSession(){
 AU.unlock();
 painSheet(L().painB,function(pb){
  var plan=buildPlan(),steps=[];
  plan.items.forEach(function(it,i){steps.push({k:'ready',dur:READY,i:i});
   if(it.sides==='LR'){var first=plan.weak&&plan.weak.side==='R'?'R':'L',sec=first==='L'?'R':'L';steps.push({k:'work',dur:it[first],i:i,side:first});steps.push({k:'switch',dur:SWITCH,i:i,side:sec});steps.push({k:'work',dur:it[sec],i:i,side:sec})}
   else if(it.sides==='ONE')steps.push({k:'work',dur:it.L||it.R,i:i,side:it.bonus});
   else steps.push({k:'work',dur:it.secs,i:i,side:null})});
  P={plan:plan,steps:steps,si:0,el:0,paused:false,last:performance.now(),painB:pb,worked:{},t0:Date.now(),total:plan.total,cueI:0,lastRep:-1,said:{}};
  var ov=document.createElement('div');ov.className='ov player';ov.id='player';layer.appendChild(ov);
  if(S.music)AU.musicOn();
  drawPlayer(true);stepEnter();requestAnimationFrame(loop);
 });
}
function curStep(){return P.steps[P.si]}
function drawPlayer(full){
 var l=L(),st=curStep(),it=P.plan.items[st.i],x=X[it.id],t=tx(x),ov=$('player');if(!ov)return;
 if(full||ov.dataset.item!=String(st.i)+(st.side||'')){
  ov.dataset.item=String(st.i)+(st.side||'');
  var sd=st.side;if(st.k==='ready'){var nx2=P.steps[P.si+1];sd=nx2&&nx2.i===st.i?nx2.side:null}
  var side=sd?'<span class="side '+sd+'">'+l[sd]+'</span>':'<span class="side">'+l.both+'</span>';
  var ill=ILL[x.ill]();if(sd==='L')ill=ill.replace('<svg class="ill"','<svg class="ill" style="transform:scaleX(-1)"');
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
 if(st.k==='ready'){setCue((P.si===0?'':'')+t.how[0]);if(bean)bean.src=bimg('lean');say(l.sayNext(t.n))}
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
 var items=p.plan.items.map(function(it,i){return {id:it.id,L:Math.round(p.worked[i+'L']||0),R:Math.round(p.worked[i+'R']||0),both:Math.round(p.worked[i+'']||0),plan:itemSecs(it)}});
 var completed=!quit||worked>=p.plan.items.reduce(function(a,it){return a+itemSecs(it)},0)*0.6;
 if(quit&&!completed){if(!S.music)AU.musicOff();render();return}
 painSheet(l.doneTitle,function(pa,eff){
  var s={t:Date.now(),day:today(),phase:S.phase,completed:true,dur:dur,painB:p.painB,painA:pa,effort:eff,items:items};
  S.sessions.push(s);save();var msgs=evalProgress();
  var hi=(pa!=null&&pa>=6);
  var d=sheet('<div class="celebrate"><img src="'+bimg('cheer')+'" alt=""><h2 style="font-size:24px;font-weight:900">'+l.doneTitle+'</h2><p class="muted">'+l.doneSub(Math.floor(dur/60),dur%60)+'</p></div>'+
   (hi?'<div class="card">🩹 '+l.painHigh+'</div>':'')+msgs.map(function(m){return '<div class="card">⭐ '+m+'</div>'}).join('')+
   '<div class="card">'+insights().slice(0,3).map(function(x){return '<div class="insight"><b>'+x[0]+'</b><span>'+esc(x[1])+'</span></div>'}).join('')+'</div><button class="btn" data-act="close">'+l.cont+'</button>');
  render();
 },true);
}
/* ---------------- check-in ---------------- */
var C=null;
function startCheck(){
 AU.unlock();
 C={i:0,r:{balF:{L:null,R:null},balB:{L:null,R:null},calf:{L:null,R:null},heel:{L:null,R:null},pain:null,photo:null},run:null,photoData:null};
 C.steps=[['balF','L'],['balF','R'],['balB','L'],['balB','R'],['calf','L'],['calf','R'],['heel'],['pain']];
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
function ckAdj(d){var s=C.steps[C.i],k=s[0],sd=s[1];if(C.run)return;var v=(C.r[k][sd]||0)+d;v=Math.max(0,Math.min(k==='calf'?100:60,v));C.r[k][sd]=v;$('ckv').textContent=v}
function ckNext(skip){var s=C.steps[C.i];if(C.run&&!skip){ckTap()}stopRun();if(skip){if(s[0]==='pain')C.r.pain=null;else if(s[1])C.r[s[0]][s[1]]=null}
 if(C.i<C.steps.length-1){C.i++;drawCheck();return}finishCheck()}
function finishCheck(){
 var l=L(),r=C.r,t=Date.now(),c={t:t,day:today(),balF:r.balF,balB:r.balB,calf:r.calf,heel:r.heel,pain:r.pain,photo:null};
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
 else h+=coach('cheer',l.onb3)+'<div style="margin:10px 0">'+ILL.boardbal()+'</div><button class="btn green" data-act="onbcheck">'+l.checkGo+'</button><div style="height:8px"></div><button class="btn ghost" data-act="onbskip">'+l.later+'</button>';
 ov.innerHTML=h;ov.scrollTop=0;
}
/* ---------------- events ---------------- */
document.addEventListener('click',function(e){
 var b=e.target.closest('[data-act],[data-tab]');if(!b)return;
 if(S.music&&!AU.isPlaying()&&!P)AU.musicOn();
 if(b.dataset.tab){setTab(b.dataset.tab);return}
 var a=b.dataset.act;
 switch(a){
  case 'start':startSession();break;
  case 'info':info(b.dataset.id);break;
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
window.__pb={S:function(){return S},buildPlan:buildPlan,planTotal:planTotal,insights:insights,setTab:setTab};
setTab('today');
if(!S.onboarded)onboard(0);
})();
