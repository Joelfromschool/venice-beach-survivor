/* Mommy Bean v1.4+ UI strings (EN / JA), merged into MB_T */
(function(){
"use strict";
var T=window.MB_T;
Object.assign(T.en,{
 rest:'Rest',upNext:'Up next',addRest:'+10 s',prevB:'Back one move',
 fbT:'How did that feel?',fbEasy:'Too easy',fbOk:'Just right',fbHard:'Too hard',fbEnergy:'Energy now',fbDisc:'Any discomfort?',fbNone:'None',fbSave:'Save & finish',fbThanks:'Thanks! Your next plan adapts to this.',
 disc_back:'Back',disc_pelvic:'Pelvis / pubic bone',disc_nausea:'Nausea',disc_dizzy:'Dizzy',disc_leak:'Leaking / heaviness',disc_wrist:'Wrist',disc_knee:'Knee',disc_tired:'Very tired',
 adaptT:'Adapted for you',adaptOff:'Use the standard plan today',adaptOn:'Adapt my plan again',
 ad_hard:'easier pace after a hard session',ad_easy:'a little more challenge',ad_back:'gentler on your back',ad_pelvic:'pelvis-friendly moves',ad_nausea:'calmer moves for nausea',ad_dizzy:'no fast or up-and-down moves',ad_leak:'pelvic floor first, no impact',ad_wrist:'no weight on the hands',ad_tired:'shorter and calmer',ad_cramp:'calf and foot stretches',ad_sore:'no planks today',ad_knee:'no deep knee bends',ad_low:'more breathing and calm',
 setT:'Settings',theme:'Appearance',thAuto:'Auto',thLight:'Light',thDark:'Dark',triSplitT:'Trimester split',triUS:'US (1st = to week 13)',triJP:'Japan (初期 = to week 15)',bigText:'Larger text',calm:'Reduce motion',haptic:'Vibration',restT:'Rest between moves',sec2:'s',
 statMin:'minutes',statMoves:'moves',statStreak:'day streak',
 tools:'Tools',tWeek:'Week guide',tContr:'Contractions',tKick:'Kick counter',tBreath:'Breathe',tDR:'Tummy-gap check',tBag:'Hospital bag',tLearn:'Learn',
 thisWeek:'This week',daysToGo:function(n){return n>0?n+' days to go':n===0?'Due today':Math.abs(n)+' days past due'},openGuide:'Open week guide',
 wBaby:'Your baby',wBody:'Your body',wTip:'Tip for this week',wFocus:'Exercise focus',wCheck:'Check-ups',checkEvery:function(n){return n===1?'Usually every week now (Japan standard schedule)':'Usually every '+n+' weeks now (Japan standard schedule)'},wMiles:'Coming up',wkShort:function(w){return 'Wk '+w},sizeOf:function(f,cm,g){return 'About the size of '+f+(cm?' · '+cm+' cm':'')+(g?' · '+g+' g':'')},
 ctT:'Contraction timer',ctStart:'Start contraction',ctStop:'Stop',ctRunning:'Contraction in progress',ctDur:'Length',ctInt:'Apart',ctAt:'Started',ctNone:'Tap the button when a contraction starts, and again when it ends.',ctStats:function(n,d,i){return n+' in the last hour · avg '+d+' long · '+i+' apart'},ctClear:'Clear history',ctClearQ:'Delete all timed contractions?',
 ct511:'Your contractions match the 5-1-1 pattern (5 min apart, 1 min long, for 1 hour). Call your maternity clinic now.',ct10:function(m){return 'Contractions are about every '+m+' minutes. Many clinics in Japan ask first-time mothers to call at about 10 minutes apart (15–20 minutes if you have given birth before). Follow your clinic\'s advice.'},ctAlways:'Call your clinic straight away if your waters break, you are bleeding, baby moves less, or the pain is constant.',
 brT:'Guided breathing',brCalm:'Calm',brSleep:'Sleep',brBox:'Box',brWave:'Labour wave',brIn:'Breathe in',brHold:'Hold',brOut:'Breathe out',brStart:'Start',brDone:'Lovely. Notice how your body feels now.',brNoHold:'In pregnancy, skip long breath holds if they make you light-headed.',min1:'min',
 drT:'Tummy-gap self-check',drIntro:'Check from about 2 weeks after birth. Lie on your back, knees bent, feet flat. Place your fingertips across your belly button.',drSteps:['Lie on your back with knees bent and head on a pillow.','Put your fingertips across your belly, pointing down, at the belly button.','Breathe out and lift your head and shoulders just a little.','Feel the gap between the muscle edges: how many fingers fit? Check above, at and below the belly button.','Notice: does your belly dome or bulge up? Does the gap feel deep and soft, or firm?'],
 drAbove:'Above belly button',drAt:'At belly button',drBelow:'Below belly button',fingers:'fingers',drDome:'Belly domes or bulges',drSoft:'Gap feels deep and soft',drSave:'Save result',drHist:'Your checks',drOk:'Gap looks small (under 2 fingers) with no doming. Keep up your breathing and core rehab.',drWide:'Your gap is 2 fingers or more, or your belly domes. That is common, but please see a women\'s health physio. We\'ll hide planks and other harder core moves for now.',drPreg:'This check is for after birth. During pregnancy a gap is normal: avoid straining, roll to your side to get up, and choose moves without doming.',
 bagT:'Hospital bag',bagSub:function(a,b){return a+' of '+b+' packed'},
 learnT:'Learn',readMore:'Read',read:'Read',
 badgesT:'Badges',badgeNew:function(n){return 'New badge: '+n},histT:'History',noHist:'No sessions yet.',kind_daily:'Daily session',kind_easy:'Easy day',kind_custom:'My workout',kind_session:'Guided session',kind_rehab:'Core rehab',
 breathMin:'breathing'
});
Object.assign(T.ja,{
 rest:'休けい',upNext:'次の運動',addRest:'+10秒',prevB:'ひとつ前へ',
 fbT:'きつさはどうでしたか？',fbEasy:'楽すぎた',fbOk:'ちょうどいい',fbHard:'きつかった',fbEnergy:'いまの元気度',fbDisc:'気になる痛みや不調は？',fbNone:'なし',fbSave:'保存して終了',fbThanks:'ありがとう！次のプランに反映します。',
 disc_back:'腰・背中',disc_pelvic:'骨盤・恥骨',disc_nausea:'吐き気',disc_dizzy:'めまい',disc_leak:'尿もれ・下がる感じ',disc_wrist:'手首',disc_knee:'ひざ',disc_tired:'とても疲れた',
 adaptT:'あなたに合わせて調整',adaptOff:'今日は標準プランにする',adaptOn:'調整をもどす',
 ad_hard:'前回きつかったのでペースダウン',ad_easy:'少しだけレベルアップ',ad_back:'腰にやさしい内容',ad_pelvic:'骨盤にやさしい運動',ad_nausea:'吐き気の日は静かな運動',ad_dizzy:'速い動き・立ち座りなし',ad_leak:'骨盤底を優先、衝撃なし',ad_wrist:'手に体重をかけない',ad_tired:'短めでおだやかに',ad_cramp:'ふくらはぎと足のストレッチ',ad_sore:'今日はプランクなし',ad_knee:'深いひざ曲げなし',ad_low:'呼吸とリラックス多め',
 setT:'設定',theme:'表示',thAuto:'自動',thLight:'ライト',thDark:'ダーク',triSplitT:'妊娠期の区切り',triUS:'米国式（初期＝13週まで）',triJP:'日本式（初期＝15週まで）',bigText:'文字を大きく',calm:'動きを減らす',haptic:'バイブレーション',restT:'運動の間の休けい',sec2:'秒',
 statMin:'分',statMoves:'種目',statStreak:'日連続',
 tools:'ツール',tWeek:'週ごとガイド',tContr:'陣痛タイマー',tKick:'胎動カウンター',tBreath:'呼吸',tDR:'腹直筋チェック',tBag:'入院準備',tLearn:'まなぶ',
 thisWeek:'今週のようす',daysToGo:function(n){return n>0?'予定日まであと'+n+'日':n===0?'今日が予定日':'予定日から'+Math.abs(n)+'日'},openGuide:'週ごとガイドを見る',
 wBaby:'赤ちゃん',wBody:'ママのからだ',wTip:'今週のポイント',wFocus:'運動のポイント',wCheck:'妊婦健診',checkEvery:function(n){return n===1?'このころは毎週が目安（国の標準スケジュール）':'このころは'+n+'週ごとが目安（国の標準スケジュール）'},wMiles:'これからの予定',wkShort:function(w){return w+'週'},sizeOf:function(f,cm,g){return f+'くらいの大きさ'+(cm?'・約'+cm+'cm':'')+(g?'・約'+g+'g':'')},
 ctT:'陣痛タイマー',ctStart:'陣痛がきた',ctStop:'おさまった',ctRunning:'陣痛中',ctDur:'長さ',ctInt:'間隔',ctAt:'開始',ctNone:'陣痛が始まったらボタンをタップ、おさまったらもう一度タップ。',ctStats:function(n,d,i){return '直近1時間で'+n+'回・平均'+d+'・間隔'+i},ctClear:'記録を消す',ctClearQ:'陣痛の記録をすべて消しますか？',
 ct511:'5-1-1（5分間隔・1分続く・1時間）のパターンです。いますぐ産院に電話しましょう。',ct10:function(m){return '陣痛はおよそ'+m+'分間隔です。初産婦さんは10分間隔、経産婦さんは15〜20分間隔で電話するよう案内する産院が多いです。産院の指示に従ってください。'},ctAlways:'破水、出血、胎動が少ない、痛みがずっと続く時はすぐに産院へ電話を。',
 brT:'呼吸ガイド',brCalm:'おだやか',brSleep:'おやすみ',brBox:'ボックス',brWave:'陣痛の波',brIn:'吸って',brHold:'止めて',brOut:'吐いて',brStart:'スタート',brDone:'すてきです。いまの体の感じを味わいましょう。',brNoHold:'妊娠中、長く息を止めてくらっとする時は止めずに続けましょう。',min1:'分',
 drT:'腹直筋離開セルフチェック',drIntro:'産後2週ごろから。あおむけでひざを立て、足裏を床につけ、おへそのあたりに指先をあてます。',drSteps:['あおむけでひざを立て、頭は枕に。','指先を下に向けて、おへそのところにあてます。','息を吐きながら頭と肩を少しだけ持ち上げます。','左右の筋肉のすき間に指が何本入るか、おへその上・おへそ・おへその下で確かめます。','おなかがドーム状にふくらむか、すき間が深くやわらかいか、かたいかを確認。'],
 drAbove:'おへその上',drAt:'おへそ',drBelow:'おへその下',fingers:'本',drDome:'おなかがふくらむ',drSoft:'すき間が深くやわらかい',drSave:'結果を保存',drHist:'これまでのチェック',drOk:'すき間は小さめ（指2本未満）でふくらみもありません。呼吸と腹筋リハビリを続けましょう。',drWide:'すき間が指2本以上、またはおなかがふくらみます。よくあることですが、専門の理学療法士に相談しましょう。しばらくプランクなど強めの腹筋運動は表示しません。',drPreg:'このチェックは産後用です。妊娠中のすき間は自然なこと。いきまない、横向きから起き上がる、おなかがふくらまない運動を選びましょう。',
 bagT:'入院準備リスト',bagSub:function(a,b){return b+'個中'+a+'個 準備OK'},
 learnT:'まなぶ',readMore:'読む',read:'既読',
 badgesT:'バッジ',badgeNew:function(n){return '新しいバッジ：'+n},histT:'履歴',noHist:'まだ記録がありません。',kind_daily:'今日のセッション',kind_easy:'ゆっくりの日',kind_custom:'マイ運動',kind_session:'ガイドつきセッション',kind_rehab:'腹筋リハビリ',
 breathMin:'呼吸'
});
})();
