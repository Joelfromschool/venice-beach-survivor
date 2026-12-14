'use strict';
// LA tab v1.6: West LA Christmas + New Year 2026–27 and Sawtelle spots. Facts checked on official / listed source pages on Dec 13, 2026 (PT).
// Sources: downtownsm.com + frostonfifth.com, swisswintervillage.com/santa-monica, santamonicapier.org/sandycanelane, Culver City bulletin (Dec 8, 2026),
// westfield.com Century City, caruso.com 2026 holiday release, losangelesballet.org, beaches.lacounty.gov/nye, japanese-city.com (Oshogatsu in Little Tokyo 2027),
// theinfatuation.com Sawtelle guide (Mar 2026) + Sawtelle reviews. Original art, no logos. clip.note shows "check the official site".
window.CLIPS=window.CLIPS||[];
(function(){
const N2='#0b1534/#3a1d5e',SW='#fff4e0/#ffd9b8',PK='#fff1f6/#ffe0ec',IC='#eaf6ff/#cfe6ff',GR='#f1fbe8/#dcf2c8';
CLIPS.push(
// lx01 COUNTDOWN: 5 West LA Christmas things still on (Baby Bean hosts)
{id:'lx01',ts:1.15,cat:'la',nw:1,bb:1,by:'bbean',song:'carol',seed:5401,bpm:92,likes:241000,cm:9900,look:'glow',note:1,
 cap:['5 West LA Christmas things still happening 🎄🌊 save this! #westLA #santamonica #LAchristmas #babybean','まだ間に合う！西LAのクリスマス5選🎄🌊 保存してね #西LA #サンタモニカ #ベビービーン'],
 snd:['Five Gold Lights','5つの金色のあかり'],
 com:[['pinco','#4 is our Saturday 🎄💗','4位は土曜に行く🎄💗'],['bronny','free fireworks at #1?? say less','1位の花火が無料？了解'],['prof','Dates match the official pages. Approved.','日程は公式どおり。承認。']],
 shots:[
 {d:5,bg:'la_pier',cam:[1.1,1.02,.5,.55,.5,.6],a:[['bbean_1',.5,.88,.32,'hop',{in:'pop'}]],fx:[['sparkle',0,5,{x:.5,y:.35,r:.3}]],tx:[[0,5,'5 West LA Christmas things still on 🎄','まだ間に合う 西LAのクリスマス5選 🎄','big',.17],[1,5,'Baby Bean’s list 🫛','ベビービーンのリスト 🫛','tag',.29]],sx:[[0,'bells']]},
 {d:6,bg:'la_rink',tr:'whip',a:[['c_pinco_1',.72,.9,.38,'sway']],fx:[['snow',0,6,{n:18}]],tx:[[0,6,'5','5','num',.2,{x:.25}],[.4,6,'📍 Frost on 5th ice rink · Downtown Santa Monica','📍 Frost on 5th（サンタモニカのスケートリンク）','loc',.36,{x:.45,s:.9}],[1.2,6,'open to Jan 18 · $22 incl. skates','1/18まで・スケート靴込み$22','tag',.47]],sx:[[0,'whoosh'],[.4,'pop']]},
 {d:6,bg:'la_pier',tr:'whip',cam:[1.15,1.2,.6,.4,.55,.4],a:[['w_gang_0',.74,.9,.36,'bob']],fx:[['sparkle',0,6,{x:.7,y:.35,r:.2}]],tx:[[0,6,'4','4','num',.2,{x:.25}],[.4,6,'📍 Swiss Winter Village · Santa Monica Pier','📍 スイス・ウィンター・ビレッジ（サンタモニカ桟橋）','loc',.36,{x:.45,s:.9}],[1.2,6,'to Jan 3 · from $14.90','1/3まで・$14.90〜','tag',.47]],sx:[[0,'whoosh'],[.4,'pop']]},
 {d:6,bg:'la_lights',tr:'whip',a:[['w_gang_2',.74,.9,.38,'hop']],fx:[['stars',0,6]],tx:[[0,6,'3','3','num',.2,{x:.25}],[.4,6,'📍 Santa’s Sleigh rolls through Culver City','📍 サンタのそりがカルバーシティを巡回','loc',.36,{x:.45,s:.9}],[1.2,6,'evenings Dec 17–21 · free','12/17〜21の夕方・無料','tag',.47]],sx:[[0,'whoosh'],[.4,'bells']]},
 {d:6,bg:'la_lights',tr:'whip',a:[['xb_bean_1',.74,.9,.38,'wiggle']],fx:[['snow',0,6,{n:30}]],tx:[[0,6,'2','2','num',.2,{x:.25}],[.4,6,'📍 Palisades Village nightly “snow”','📍 パリセーズ・ビレッジの毎晩の「雪」','loc',.36,{x:.45,s:.9}],[1.2,6,'6 pm, to Dec 31 · its first season back','18時・12/31まで・再開後初のシーズン','tag',.47]],sx:[[0,'whoosh'],[.4,'sparkle']]},
 {d:7,bg:'la_harbor',tr:'zoom',a:[['c_bronny_3',.3,.9,.4,'hop'],['bbean_0',.72,.86,.26,'hop']],fx:[['bgtint',0,7,{c:'#0a0f3a',a:.5}],['fireworks',0,7],['stars',0,7]],tx:[[0,7,'1','1','num',.2,{x:.25}],[.4,7,'📍 Marina del Rey NYE Glow Party','📍 マリナ・デル・レイ 大みそかグロウパーティー','loc',.36,{x:.45,s:.9}],[1.2,7,'Thu Dec 31 · free · fireworks 11:59 pm','12/31(木)・無料・23:59から花火','tag',.47]],sx:[[0,'whoosh'],[.4,'pop'],[1.2,'cheer']]}
]},
// lx02 VLOG: Swiss Winter Village on the Santa Monica Pier (Pinco + Baby Bean)
{id:'lx02',ts:1.3,cat:'la',nw:1,bb:1,by:'pinco',song:'carol',seed:5402,bpm:92,likes:198000,cm:7400,note:1,
 cap:['a Swiss Christmas market… on the Santa Monica Pier?? 🇨🇭🎡 Swiss Winter Village, to Jan 3 #santamonicapier #christmasmarket','サンタモニカ桟橋にスイスのクリスマスマーケット🎡 スイス・ウィンター・ビレッジ（1/3まで） #サンタモニカ'],
 snd:['Chalet Bells','シャレーのベル'],
 com:[['pooh','raclette. that is all.','ラクレット。以上。'],['bbean','🫛⛸️🫛','🫛⛸️🫛'],['pooping','skating by the ocean in December is very LA','12月に海辺でスケート、LAっぽい']],
 shots:[
 {d:5,bg:'la_pier',cam:[1.12,1.02,.5,.55,.5,.6],a:[['c_pinco_1',.38,.9,.42,'hop',{in:'pop'}],['bbean_1',.74,.86,.24,'bob']],fx:[['sparkle',0,5,{x:.6,y:.35,r:.25}]],tx:[[0,5,'a Swiss Christmas market… on the pier 🎡','桟橋にスイスのクリスマスマーケット 🎡','big',.18]],sx:[[0,'bells']]},
 {d:6,bg:'la_pier',tr:'cut',cam:[1.3,1.35,.3,.55,.35,.55],a:[['c_pinco_4',.6,.9,.42,'idle']],fx:[['glow',0,6,{x:.3,y:.55,c:'rgba(255,190,110,.5)'}]],tx:[[0,6,'📍 Swiss Winter Village · Event Deck, Santa Monica Pier','📍 スイス・ウィンター・ビレッジ（サンタモニカ桟橋イベントデッキ）','loc',.2,{s:.85}],[1.2,6,'60+ wooden chalets · raclette, Swiss sweets, mulled wine','60以上の木のシャレー・ラクレット、スイス菓子、ホットワイン','tag',.31]],sx:[[0,'chime']]},
 {d:6,bg:'la_rink',tr:'whip',a:[['bbean_0',.5,.86,.3,'wiggle']],fx:[['snow',0,6,{n:22}]],tx:[[0,6,'an eco ice rink by the sea ⛸️ + merry-go-round','海辺のエコスケートリンク ⛸️＋メリーゴーランド','tag',.2],[1.5,6,'Skate & Go tickets from $14.90','「Skate & Go」チケットは$14.90〜','tag',.3]],sx:[[0,'whoosh'],[1.5,'ding']]},
 {d:7,bg:PK,dots:0,tr:'slide',a:[['p_calendar',.5,.66,.14,'float',{sh:0}]],tx:[[0,7,'Mon–Wed 3–9 pm · Thu–Fri 3–10 pm · Sat–Sun 11 am–10 pm','月〜水15〜21時・木金15〜22時・土日11〜22時','tag',.2,{s:.9}],[1.4,7,'Dec 24: 11 am–6 pm · Dec 31: 11 am–1 am','12/24は11〜18時・12/31は11時〜翌1時','tag',.31,{s:.9}],[2.8,7,'Santa portraits Wed–Sun 3–7 pm, to Dec 20 (extra ticket)','サンタ撮影は水〜日15〜19時、12/20まで（別チケット）','tag',.42,{s:.9}]],sx:[[0,'tick'],[1.4,'tick'],[2.8,'bells']]},
 {d:5,bg:'la_pier',tr:'zoom',a:[['c_pinco_5',.36,.9,.42,'bob'],['bbean_1',.72,.86,.26,'hop']],fx:[['hearts',0,5,{x:.6,y:.5,n:8}],['sparkle',0,5]],tx:[[0,5,'open to Jan 3 · save it 🎄','1/3まで・保存してね 🎄','big',.2]],sx:[[0,'aww']]}
]},
// lx03 ASMR: Frost on 5th ice rink (Pooh + baby Pooh)
{id:'lx03',cat:'la',nw:1,also:['parent'],by:'pooh',song:'asmr',seed:5403,bpm:66,likes:143000,cm:4800,look:'asmr',note:1,
 cap:['whisper skate: Frost on 5th in Downtown Santa Monica ⛸️ open through Jan 18 #santamonica #iceskating #asmr','ささやきスケート：サンタモニカの「Frost on 5th」⛸️ 1/18まで #ASMR #スケート'],
 snd:['Blades on Ice (whisper)','氷の上のエッジ（ささやき）'],
 com:[['bronny','skate helper for the little ones = genius','子ども用スケートヘルパー、天才'],['pinco','after-work skate date 💗','仕事帰りにスケート💗']],
 shots:[
 {d:6,bg:'la_rink',cam:[1.15,1.05,.5,.55,.5,.6],a:[['c_pooh_1',.5,.9,.44,'sway']],fx:[['snow',0,6,{n:16}]],tx:[[0,6,'🎧 ASMR','🎧 ASMR','pill',.16,{x:.15,s:.7}],[.5,6,'Frost on 5th · Downtown Santa Monica ⛸️','Frost on 5th・サンタモニカ中心部 ⛸️','cap',.25,{wps:2}]],sx:[[0,'chime']]},
 {d:7,bg:IC,dots:0,tr:'cut',a:[['p_snowflake',.5,.66,.14,'float',{sh:0}]],tx:[[0,7,'📍 corner of 5th St + Arizona Ave','📍 5th St と Arizona Ave の角','cap',.22,{wps:2}],[2,7,'Mon–Fri 3–10 pm · weekends + holidays noon–10 pm','平日15〜22時・土日祝12〜22時','cap',.34,{wps:2}]],sx:[[0,'sparkle']]},
 {d:7,bg:IC,dots:0,tr:'cut',a:[['p_mittens',.5,.66,.14,'float',{sh:0}]],tx:[[0,7,'$22 with skate rental · 60-minute sessions','スケート靴レンタル込み$22・1回60分','cap',.22,{wps:2}],[2,7,'kids 48 in or shorter can rent a skate helper ($6)','身長約122cm以下の子はスケートヘルパー（$6）','cap',.34,{wps:2}]],sx:[[0,'chime']]},
 {d:6,bg:'la_rink',tr:'cut',a:[['c_pooh_3',.38,.9,.42,'idle'],['babies_2',.72,.86,.24,'bob']],fx:[['stars',0,6]],tx:[[0,6,'open through Mon Jan 18 ✨','1/18(月)まで ✨','cap',.25,{wps:2}]],sx:[[0,'chime']]}
]},
// lx04 FAMILY VLOG: Sandy Cane Lane locals' night, Santa Monica Pier (Mr Pooping + Baby Bean)
{id:'lx04',ts:1.2,cat:'la',nw:1,bb:1,also:['parent'],by:'pooping',song:'parent',seed:5404,bpm:88,likes:176000,cm:6900,look:'night',note:1,
 cap:['free family night on the Santa Monica Pier 🎅🏄 Sandy Cane Lane, Thu Dec 17 #santamonicapier #cheeronthepier #babybean','サンタモニカ桟橋の無料ファミリーナイト🎅🏄 Sandy Cane Lane（12/17木） #ベビービーン'],
 snd:['Pier Night Parade','桟橋ナイトパレード'],
 com:[['bronny','decorating the car with lights. who’s in','車をライトで飾る人〜'],['pinco','SURFING Santa 😭','サーフィンするサンタ😭']],
 shots:[
 {d:5,bg:'la_pier',a:[['pooping_parent_0',.5,.9,.46,'bob',{in:'pop'}]],fx:[['rec',0,5]],tx:[[0,5,'free family night on the pier 🎅','桟橋で無料ファミリーナイト 🎅','big',.24]],sx:[[0,'shutter']]},
 {d:6,bg:'la_pier',tr:'cut',cam:[1.2,1.2,.5,.5,.5,.5],a:[['pooping_parent_1',.5,.9,.44,'talk']],tx:[[0,6,'Sandy Cane Lane locals’ night · Thu Dec 17, 3:30–8 pm · free','Sandy Cane Lane ローカルズナイト・12/17(木)15:30〜20時・無料','type',.22,{cps:26}]],sx:[[0,'type']]},
 {d:6,bg:'la_pier',tr:'cut',a:[['bbean_1',.5,.86,.3,'hop']],fx:[['sparkle',0,6,{x:.5,y:.4,r:.25}]],tx:[[0,6,'photos with Surfing Santa + Mrs. Claus · a holiday sand sculpture','サーフィン・サンタ＆ミセス・クロースと写真・砂の彫刻','type',.22,{cps:26}]],sx:[[0,'type']]},
 {d:6,bg:'la_pier',tr:'cut',a:[['pooping_parent_2',.5,.9,.44,'idle']],fx:[['stars',0,6]],tx:[[0,6,'marionette shows 5:30 + 6:30 pm · letters to Santa 4–7 pm','マリオネット劇は17:30と18:30・サンタへの手紙は16〜19時','type',.22,{cps:26}]],sx:[[0,'type']]},
 {d:5,bg:'la_pier',tr:'zoom',a:[['c_pooping_3',.35,.9,.42,'hop'],['bbean_0',.72,.86,.26,'wiggle']],fx:[['confetti',0,5]],tx:[[0,5,'holiday car-decorating contest: roll in at 5 pm 🚗✨','車デコのコンテスト：17時に集合 🚗✨','cap',.22,{wps:3}]],sx:[[0,'cheer']]}
]},
// lx05 Santa's Sleigh in Culver City (Uncle Bronny + Baby Bean)
{id:'lx05',ts:1.45,cat:'la',nw:1,bb:1,also:['parent'],by:'bronny',song:'xmas',seed:5405,bpm:108,likes:207000,cm:8300,note:1,
 cap:['Santa’s sleigh is touring Culver City 🛷 last stops Dec 17–21, free #culvercity #santa #babybean','サンタのそりがカルバーシティを巡回中🛷 残りは12/17〜21・無料 #ベビービーン'],
 snd:['Sleigh on Sawtelle','ソーテルのそり'],
 com:[['bbean','🎅!!!!','🎅!!!!'],['sawtelle','Blanco Park is right by us 🍜','ブランコ公園うちの近く🍜']],
 shots:[
 {d:5,bg:'la_lights',a:[['c_bronny_1',.38,.9,.44,'bob'],['bbean_0',.74,.84,.24,'hop']],fx:[['snow',0,5,{n:14}]],tx:[[0,5,'Uncle Bronny heard Santa is in Culver City 🛷','ブロニーおじさん情報：サンタがカルバーシティに 🛷','big',.18]],sx:[[0,'bells']]},
 {d:6,bg:SW,dots:0,tr:'slide',a:[['p_gift',.5,.68,.14,'float',{sh:0}]],tx:[[0,6,'Santa + his sleigh with Culver City Police · free','サンタとそり、カルバーシティ警察と一緒に・無料','tag',.2,{s:.9}],[1.3,6,'Thu Dec 17 · Culver West Park 4:30–6 pm','12/17(木) カルバー・ウエスト公園 16:30〜18時','tag',.31,{s:.9}],[2.4,6,'Fri Dec 18 · Fox Hills Park 5–8 pm','12/18(金) フォックスヒルズ公園 17〜20時','tag',.41,{s:.9}]],sx:[[0,'pop'],[1.3,'tick'],[2.4,'tick']]},
 {d:6,bg:SW,dots:0,tr:'slide',a:[['p_star',.5,.68,.14,'float',{sh:0}]],tx:[[0,6,'Sat Dec 19 · Blanco Park (on Sawtelle Blvd) 5–8 pm','12/19(土) ブランコ公園（ソーテル通り）17〜20時','tag',.2,{s:.9}],[1.3,6,'Sun Dec 20 · Westfield Culver City, north lot entrance 5–8 pm','12/20(日) ウエストフィールド・カルバーシティ北駐車場入口 17〜20時','tag',.31,{s:.9}],[2.6,6,'Mon Dec 21 · last stop: Police Station 5–8 pm','12/21(月) 最後は警察署前 17〜20時','tag',.44,{s:.9}]],sx:[[0,'tick'],[1.3,'tick'],[2.6,'bells']]},
 {d:5,bg:'la_lights',tr:'zoom',a:[['c_bronny_4',.35,.9,.42,'hop'],['bbean_1',.74,.84,.26,'wiggle']],fx:[['hearts',0,5,{x:.7,y:.5,n:8}]],tx:[[0,5,'Baby Bean’s wish: one more snack 🫛','ベビービーンのお願い：おやつもう1個 🫛','big',.2]],sx:[[0,'giggle']]}
]},
// lx06 Santa's North Pole Adventure, Westfield Century City (Pinco + Baby Pinco)
{id:'lx06',ts:1.3,cat:'la',nw:1,also:['parent'],by:'pinco',song:'xmas',seed:5406,bpm:108,likes:162000,cm:5900,note:1,
 cap:['Baby Pinco meets Santa in Century City 🎅❄️ snow every hour from noon, to Dec 24 #centurycity #santa','ベビーピンコ、センチュリーシティでサンタに会う🎅❄️ 正午から毎時スノー・12/24まで'],
 snd:['North Pole Shuffle','北極シャッフル'],
 com:[['pooh','Mrs. Claus has a BAKERY?','ミセス・クロースのパン屋？'],['bean','the seal is mine now','シールはぼくのもの']],
 shots:[
 {d:5,bg:'x_market',cam:[1.1,1.02,.5,.6,.5,.6],a:[['c_pinco_3',.38,.9,.44,'bob'],['babies_0',.74,.86,.24,'hop']],fx:[['snow',0,5,{n:26}]],tx:[[0,5,'Baby Pinco meets Santa 🎅','ベビーピンコ、サンタに会う 🎅','big',.2]],sx:[[0,'bells']]},
 {d:6,bg:PK,dots:0,tr:'slide',a:[['p_gift',.5,.66,.14,'float',{sh:0}]],tx:[[0,6,'📍 Santa’s North Pole Adventure · Westfield Century City','📍 サンタの北極アドベンチャー（ウエストフィールド・センチュリーシティ）','loc',.2,{s:.82}],[1.4,6,'a 30–45 min journey · through Thu Dec 24','所要30〜45分・12/24(木)まで','tag',.33]],sx:[[0,'pop']]},
 {d:7,bg:'x_market',tr:'cut',a:[['babies_0',.5,.86,.3,'wiggle']],fx:[['sparkle',0,7,{x:.5,y:.4,r:.25}]],tx:[[0,7,'elves → Mrs. Claus’s bakery → Santa’s bungalow','エルフ→ミセス・クロースのベーカリー→サンタの小屋','tag',.2],[1.6,7,'+ a scavenger hunt for a Santa-approved seal','＋宝探しで「サンタ公認シール」','tag',.3]],sx:[[0,'chime'],[1.6,'ding']]},
 {d:6,bg:'x_market',tr:'cut',a:[['c_pinco_5',.5,.9,.44,'sway']],fx:[['snow',0,6,{n:34}]],tx:[[0,6,'snowfall every hour from noon ❄️','正午から毎時スノー ❄️','big',.2],[1.4,6,'live holiday shows Thu–Sun · tickets online','木〜日はホリデーショー・チケットはオンライン','tag',.32]],sx:[[0,'sparkle']]}
]},
// lx07 Where it "snows" in LA (Pooh + Baby Bean), countdown
{id:'lx07',ts:1.25,cat:'la',nw:1,bb:1,by:'pooh',song:'comedy',seed:5407,bpm:128,likes:219000,cm:9100,note:1,
 cap:['where it “snows” in LA this month ❄️🌴 4 spots + times #LAsnow #thegrove #palisadesvillage #babybean','今月LAで「雪」が降る場所❄️🌴 4か所＋時間 #ベビービーン'],
 snd:['Snow Report','雪の天気予報'],
 com:[['bbean','❄️🫛❄️','❄️🫛❄️'],['asmon','fake snow. real joy. respect.','偽物の雪、本物の喜び。敬意。']],
 shots:[
 {d:5,bg:'la_lights',a:[['c_pooh_4',.4,.9,.44,'bob'],['bbean_2',.75,.86,.24,'idle']],fx:[['snow',0,5,{n:20}]],tx:[[0,5,'Baby Bean has never seen snow ❄️','ベビービーンは雪を見たことがない ❄️','big',.2],[1.5,5,'LA, help','LAよ、たのむ','tag',.31]],sx:[[0,'pop']]},
 {d:6,bg:'la_lights',tr:'whip',a:[['bbean_1',.74,.86,.26,'wiggle']],fx:[['snow',0,6,{n:30}]],tx:[[0,6,'4','4','num',.2,{x:.25}],[.4,6,'📍 Westfield Century City','📍 ウエストフィールド・センチュリーシティ','loc',.36,{x:.45}],[1.2,6,'every hour from noon · to Dec 24','正午から毎時・12/24まで','tag',.46]],sx:[[0,'whoosh'],[.4,'sparkle']]},
 {d:6,bg:'la_lights',tr:'whip',a:[['c_pooh_1',.74,.9,.36,'bob']],fx:[['snow',0,6,{n:30}]],tx:[[0,6,'3','3','num',.2,{x:.25}],[.4,6,'📍 The Americana at Brand, Glendale','📍 アメリカーナ・アット・ブランド（グレンデール）','loc',.36,{x:.45,s:.9}],[1.2,6,'7 pm + 8 pm nightly · to Dec 31','毎晩19時と20時・12/31まで','tag',.46]],sx:[[0,'whoosh'],[.4,'sparkle']]},
 {d:6,bg:'la_lights',tr:'whip',a:[['bbean_0',.74,.86,.26,'hop']],fx:[['snow',0,6,{n:30}]],tx:[[0,6,'2','2','num',.2,{x:.25}],[.4,6,'📍 The Grove · 25th Christmas','📍 ザ・グローブ（25回目のクリスマス）','loc',.36,{x:.45}],[1.2,6,'6 pm + 8 pm nightly · to Jan 3','毎晩18時と20時・1/3まで','tag',.46]],sx:[[0,'whoosh'],[.4,'sparkle']]},
 {d:7,bg:'la_lights',tr:'zoom',a:[['c_pooh_3',.32,.9,.42,'hop'],['bbean_1',.72,.86,.28,'hop']],fx:[['snow',0,7,{n:44}],['sparkle',0,7]],tx:[[0,7,'1','1','num',.2,{x:.25}],[.4,7,'📍 Palisades Village (West LA!)','📍 パリセーズ・ビレッジ（西LA！）','loc',.36,{x:.45}],[1.2,7,'6 pm nightly · to Dec 31 · first season since reopening','毎晩18時・12/31まで・再開後初のシーズン','tag',.46,{s:.9}]],sx:[[0,'whoosh'],[.4,'cheer']]}
]},
// lx08 STAGE: LA Ballet's Nutcracker with an LA twist (Pinco)
{id:'lx08',ts:1.4,cat:'la',nw:1,by:'pinco',song:'carol',seed:5408,bpm:92,likes:131000,cm:4100,look:'film',note:1,
 cap:['a Nutcracker with Venice Beach and Big Bear in it 🩰🌴 Los Angeles Ballet, Dec 18–27 at the Dolby #nutcracker #LAballet','ベニスビーチやビッグベアが出てくるくるみ割り人形🩰🌴 ロサンゼルス・バレエ 12/18〜27'],
 snd:['Tiny Ballet Box','小さなバレエの箱'],
 com:[['bean','I would like to be the Mouse King','ねずみの王様やりたい'],['pooping','sensory-friendly show on the 26th 💙','26日は感覚にやさしい公演💙']],
 shots:[
 {d:5,bg:'stage',a:[['c_pinco_1',.5,.9,.46,'dance',{in:'pop'}]],fx:[['spot',0,5],['sparkle',0,5,{x:.5,y:.4,r:.2}]],tx:[[0,5,'a Nutcracker… set in LA 🩰🌴','LAが舞台のくるみ割り人形 🩰🌴','big',.2]],sx:[[0,'chime']]},
 {d:7,bg:'stage',tr:'cut',a:[['c_pinco_0',.5,.9,.44,'sway']],fx:[['spot',0,7]],tx:[[0,7,'Los Angeles Ballet: a Hancock Park mansion, Big Bear snow, the Venice Beach arches','ロサンゼルス・バレエ：ハンコックパークの屋敷、ビッグベアの雪、ベニスビーチのアーチ','tag',.2,{s:.9}],[2,7,'Tchaikovsky’s score played live by the LA Ballet Orchestra','チャイコフスキーの音楽をLAバレエ管弦楽団が生演奏','tag',.34,{s:.9}]],sx:[[0,'chime']]},
 {d:7,bg:'#1d1430/#3a2350',dots:0,tr:'slide',a:[['p_calendar',.5,.68,.14,'float',{sh:0}]],tx:[[0,7,'📍 Dolby Theatre, Hollywood · Dec 18–27','📍 ドルビー・シアター（ハリウッド）・12/18〜27','loc',.2,{s:.85}],[1.4,7,'about 2 hrs + a 20-min intermission','約2時間＋休憩20分','tag',.32],[2.6,7,'sensory-friendly show: Sat Dec 26, 2 pm','感覚にやさしい公演：12/26(土)14時','tag',.42]],sx:[[0,'ding']]},
 {d:5,bg:'stage',tr:'zoom',a:[['c_pinco_5',.5,.9,.44,'bob']],fx:[['spot',0,5],['confetti',0,5,{n:30}]],tx:[[0,5,'(the Westwood shows at Royce Hall were Dec 11–13)','（ウエストウッドのロイス・ホール公演は12/11〜13で終了）','cap',.24,{wps:3}]],sx:[[0,'cheer']]}
]},
// lx09 POV NYE: Marina del Rey Glow Party + fireworks (Bronny + Baby Bean)
{id:'lx09',ts:1.35,cat:'la',nw:1,bb:1,by:'bronny',song:'nye',seed:5409,bpm:124,likes:233000,cm:10100,note:1,
 cap:['NYE on the Westside: free glow party + midnight fireworks in Marina del Rey 🎆 Thu Dec 31 #marinadelrey #NYE #babybean','西LAで年越し：マリナ・デル・レイの無料グロウパーティー＋0時の花火🎆 12/31 #ベビービーン'],
 snd:['Glow Countdown','グロウ・カウントダウン'],
 com:[['bbean','(asleep by 9) 🫛💤','（21時には寝てた）🫛💤'],['pinco','glowing robots and fairies?? going','光るロボットと妖精？行く'],['pooh','food trucks 🫶','フードトラック🫶']],
 shots:[
 {d:5,bg:'la_harbor',a:[['c_bronny_2',.4,.9,.44,'bob',{in:'pop'}],['bbean_1',.76,.86,.24,'hop']],fx:[['bgtint',0,5,{c:'#0a0f3a',a:.5}],['fireworks',0,5],['stars',0,5]],tx:[[0,5,'POV: NYE on the Westside 🎆','POV：西LAで年越し 🎆','big',.2]],sx:[[0,'riser']]},
 {d:6,bg:N2,dots:0,tr:'glitch',a:[['p_star',.5,.68,.14,'float',{sh:0}]],tx:[[0,6,'📍 Burton Chace Park · 13650 Mindanao Way, Marina del Rey','📍 バートン・チェイス公園（マリナ・デル・レイ）','loc',.2,{s:.85}],[1.3,6,'Glow Party Thu Dec 31, 7 pm – midnight · FREE · rain or shine','グロウパーティー 12/31(木)19時〜0時・無料・雨天決行','tag',.32,{s:.9}]],sx:[[0,'whoosh'],[1.3,'ding']]},
 {d:6,bg:'la_harbor',tr:'cut',a:[['c_bronny_4',.5,.9,.44,'dance']],fx:[['bgtint',0,6,{c:'#0a0f3a',a:.5}],['sparkle',0,6,{x:.5,y:.35,r:.3}]],tx:[[0,6,'glowing robots, stilt walkers, magic, food trucks','光るロボット、竹馬パフォーマー、マジック、フードトラック','tag',.2],[1.5,6,'+ a big screen with the Times Square ball drop','＋大画面でタイムズスクエアのボールドロップ中継','tag',.31]],sx:[[0,'pop'],[1.5,'pop']]},
 {d:6,bg:N2,dots:0,tr:'cut',a:[['p_car',.5,.68,.14,'float',{sh:0}]],tx:[[0,6,'Mindanao Way closes at 5 pm · lots $11–$20, fill fast','ミンダナオ・ウェイは17時から通行止め・駐車場$11〜20、すぐ満車','tag',.2,{s:.9}],[1.5,6,'tip: arrive early 🚗','コツ：早めに到着 🚗','tag',.32]],sx:[[0,'tick']]},
 {d:7,bg:'la_harbor',tr:'zoom',a:[['c_bronny_3',.34,.9,.42,'hop'],['bbean_0',.72,.86,.26,'hop']],fx:[['bgtint',0,7,{c:'#0a0f3a',a:.5}],['fireworks',0,7,{per:.6}],['confetti',1,7]],tx:[[0,7,'11:59 pm: 10 min of fireworks off the south jetty 🎆','23:59：南の防波堤から10分間の花火 🎆','big',.2],[2,7,'HAPPY 2027! 🫛','ハッピー2027！🫛','tag',.34]],sx:[[0,'thud'],[1,'thud'],[2,'cheer']]}
]},
// lx10 CLAY: Mogu's oshogatsu in Little Tokyo (mochi-maki!)
{id:'lx10',ts:1.3,cat:'la',nw:1,also:['lng'],by:'mogu',song:'shogatsu',seed:5410,bpm:96,likes:158000,cm:5600,look:'clay',note:1,
 cap:['clay stop-motion: Mogu tunnels to Little Tokyo for oshogatsu 🎍 Fri Jan 1 #littletokyo #oshogatsu #stopmotion','クレイアニメ：モグ、お正月のリトル東京へ🎍 1/1(金) #リトル東京 #お正月'],
 snd:['Mochi Drum','おもちだいこ'],
 com:[['bbean','mochi? 🫛','おもち？🫛'],['pinco','kimono contest 😍','着物コンテスト😍'],['pooh','I will catch every mochi','おもちは全部キャッチする']],
 shots:[
 {d:5,bg:'la_sawtelle',a:[['c_mogu_0',.5,.9,.4,'bob',{in:'pop'}]],tx:[[0,5,'destination: Little Tokyo 🎍','目的地：リトル東京 🎍','big',.2]],sx:[[0,'pop']]},
 {d:6,bg:PK,dots:0,tr:'slide',a:[['c_mogu_1',.5,.9,.36,'bob']],tx:[[0,6,'📍 Oshogatsu in Little Tokyo · Fri Jan 1, 2027','📍 リトル東京のお正月・2027年1月1日(金)','loc',.2,{s:.85}],[1.4,6,'Weller Court + Japanese Village Plaza · about 10 am – 4 pm','ウェラーコート＋ジャパニーズ・ビレッジ・プラザ・10時〜16時ごろ','tag',.32,{s:.9}]],sx:[[0,'wood']]},
 {d:6,bg:PK,dots:0,tr:'slide',a:[['c_mogu_4',.5,.9,.36,'wiggle']],fx:[['confetti',0,6,{n:20}]],tx:[[0,6,'last year: taiko, a lion dance, mochi-maki (mochi tossing!)','昨年：太鼓、獅子舞、もちまき！','tag',.2,{s:.9}],[1.5,6,'+ a kimono contest + mochi, karaage, yakisoba booths','＋着物コンテスト、もち・からあげ・焼きそばの屋台','tag',.31,{s:.9}]],sx:[[0,'boing'],[1.5,'pop']]},
 {d:5,bg:'la_sawtelle',tr:'zoom',a:[['c_mogu_5',.5,.9,.4,'hop']],fx:[['sparkle',0,5]],tx:[[0,5,'expect crowds · あけましておめでとう 🎍','混雑に注意・あけましておめでとう 🎍','big',.2]],sx:[[0,'cheer']]}
]},
// lx11 FOOD CRITIC: Sawtelle noodles that aren't the Tsujita line (Pooh)
{id:'lx11',ts:1.3,cat:'la',nw:1,also:['food'],by:'pooh',song:'food',seed:5411,bpm:92,likes:188000,cm:8200,note:1,
 cap:['rainy-day noodles on Sawtelle: 3 bowls to try 🍜☔ #sawtelle #ramen #LAfood','雨の日のソーテル麺3選🍜☔ #ソーテル #ラーメン'],
 snd:['Slurp Report','すすり実況'],
 com:[['sawtelle','Sumiya’s yuzu sauce is the move 🍜','スミヤの柚子ソースが正解🍜'],['bean','curry ramen?? on my list','カレーラーメン？リスト入り']],
 shots:[
 {d:5,bg:'u_udon',a:[['pooh_food_0',.5,.9,.46,'bob',{in:'pop'}]],fx:[['steam',0,5,{x:.5,y:.55}]],tx:[[0,5,'Sawtelle noodles for a rainy day ☔','雨の日のソーテル麺 ☔','big',.2]],sx:[[0,'pop']]},
 {d:6,bg:SW,dots:0,tr:'whip',a:[['p_ramen',.5,.76,.17,'float',{sh:0}]],fx:[['steam',0,6,{x:.5,y:.68}]],tx:[[0,6,'1','1','num',.2,{x:.25}],[.4,6,'📍 Torisoba Sumiya · 11301 W Olympic Blvd','📍 トリソバ・スミヤ（W Olympic Blvd 11301）','loc',.36,{x:.45,s:.9}],[1.2,6,'charcoal-grilled chicken ramen · add the green yuzu sauce','炭火焼き鶏のラーメン・青い柚子ソースを追加','tag',.47,{s:.9}],[2.2,6,'+$6 for a mini rice bowl combo','＋$6でミニ丼セット','tag',.56]],sx:[[0,'whoosh'],[.4,'slurp']]},
 {d:6,bg:SW,dots:0,tr:'whip',a:[['p_curry',.5,.76,.17,'float',{sh:0}]],fx:[['steam',0,6,{x:.5,y:.68}]],tx:[[0,6,'2','2','num',.2,{x:.25}],[.4,6,'📍 Menya Tigre · 2012 Sawtelle Blvd','📍 メンヤ・ティグレ（ソーテル通り2012）','loc',.36,{x:.45}],[1.2,6,'Japanese curry ramen · or the Keema dry curry noodles','カレーラーメン・ドライのキーマ麺も','tag',.47,{s:.9}]],sx:[[0,'whoosh'],[.4,'slurp']]},
 {d:6,bg:SW,dots:0,tr:'whip',a:[['p_soup',.5,.76,.17,'float',{sh:0}]],fx:[['steam',0,6,{x:.5,y:.68}]],tx:[[0,6,'3','3','num',.2,{x:.25}],[.4,6,'📍 Tsujita Annex · across from Tsujita','📍 つじ田 Annex（つじ田の向かい）','loc',.36,{x:.45}],[1.2,6,'richer pork ramen · pick whichever line is shorter','濃厚な豚骨ラーメン・列が短い方へ','tag',.47,{s:.9}]],sx:[[0,'whoosh'],[.4,'slurp']]},
 {d:5,bg:'u_udon',tr:'zoom',a:[['pooh_food_2',.5,.9,.46,'wiggle']],fx:[['hearts',0,5,{x:.5,y:.45,n:6}]],tx:[[0,5,'verdict: all three. today. 🍜','結論：3杯とも、今日。🍜','big',.22]],sx:[[0,'chomp']]}
]},
// lx12 SWEET CRAWL: Sawtelle sweets + sips with Baby Bean (Pinco)
{id:'lx12',ts:1.15,cat:'la',nw:1,bb:1,also:['food'],by:'pinco',song:'sweet',seed:5412,bpm:100,likes:214000,cm:8800,note:1,
 cap:['Sawtelle sweets crawl with Baby Bean 🍦🧋 matcha → fish-cone soft serve → boba → pastry #sawtelle #dessert #babybean','ベビービーンとソーテルのスイーツはしご🍦🧋 抹茶→たい焼きコーン→タピオカ→ケーキ #ベビービーン'],
 snd:['Sugar Stroll','シュガーさんぽ'],
 com:[['bbean','🍦🫛🍦','🍦🫛🍦'],['pooh','the fish cone is a cone AND a snack','魚のコーンはコーンでおやつ']],
 shots:[
 {d:5,bg:'la_sawtelle',a:[['c_pinco_1',.38,.9,.42,'hop',{in:'pop'}],['bbean_1',.74,.86,.24,'bob']],tx:[[0,5,'Sawtelle sweets crawl 🍦','ソーテル スイーツはしご 🍦','big',.2],[1,5,'with Baby Bean 🫛','ベビービーンと 🫛','tag',.3]],sx:[[0,'pop']]},
 {d:6,bg:GR,dots:0,tr:'whip',a:[['p_tea',.5,.76,.16,'float',{sh:0}]],tx:[[0,6,'1','1','num',.2,{x:.25}],[.4,6,'📍 Bonsai Coffee & Bar','📍 ボンサイ・コーヒー＆バー','loc',.36,{x:.45}],[1.2,6,'matcha latte by day · dessert-like cocktails at night','昼は抹茶ラテ・夜はデザートみたいなカクテル','tag',.47,{s:.9}]],sx:[[0,'whoosh'],[.4,'pour']]},
 {d:6,bg:PK,dots:0,tr:'whip',a:[['p_parfait',.5,.76,.16,'float',{sh:0}]],tx:[[0,6,'2','2','num',.2,{x:.25}],[.4,6,'📍 Somisomi','📍 ソミソミ','loc',.36,{x:.45}],[1.2,6,'silky soft serve in a fish-shaped ah-boong cone','たい焼き形のコーン「アブーン」にソフトクリーム','tag',.47,{s:.9}]],sx:[[0,'whoosh'],[.4,'chomp']]},
 {d:6,bg:SW,dots:0,tr:'whip',a:[['p_smoothie',.5,.76,.16,'float',{sh:0}]],tx:[[0,6,'3','3','num',.2,{x:.25}],[.4,6,'📍 Odd One Out','📍 オッド・ワン・アウト','loc',.36,{x:.45}],[1.2,6,'get the Golden Buddha silk boba','「ゴールデン・ブッダ・シルク」のタピオカを','tag',.47]],sx:[[0,'whoosh'],[.4,'gulp']]},
 {d:6,bg:PK,dots:0,tr:'whip',a:[['p_cupcake',.5,.76,.16,'float',{sh:0}]],tx:[[0,6,'4','4','num',.2,{x:.25}],[.4,6,'📍 Artelice Patisserie','📍 アルテリス・パティスリー','loc',.36,{x:.45}],[1.2,6,'glossy French pastries that look like art','アートみたいなツヤツヤのフランス菓子','tag',.47]],sx:[[0,'whoosh'],[.4,'sparkle']]},
 {d:5,bg:'la_sawtelle',tr:'zoom',a:[['c_pinco_4',.36,.9,.42,'bob'],['bbean_0',.72,.86,.26,'wiggle']],fx:[['hearts',0,5,{x:.6,y:.5,n:8}]],tx:[[0,5,'Baby Bean rating: 4 giggles 🫛','ベビービーン評価：ニコニコ4つ 🫛','big',.2]],sx:[[0,'giggle']]}
]},
// lx13 Mr Bean's Sawtelle cheap eats (no arms)
{id:'lx13',ts:1.5,cat:'la',nw:1,also:['food'],by:'bean',song:'comedy',seed:5413,bpm:128,likes:197000,cm:9300,note:1,
 cap:['Sawtelle eats with no arms 🫛 robot woks, cash-only sushi, okonomiyaki #sawtelle #cheapeats #LAfood','腕なしで食べるソーテル🫛 ロボット中華鍋、現金のみの寿司、お好み焼き #ソーテル'],
 snd:['No Arms Lunch','腕なしランチ'],
 com:[['pooh','robot woks. the future is delicious','ロボット鍋。未来はおいしい'],['sawtelle','Hide is cash only, bring cash!','ヒデ寿司は現金のみ！']],
 shots:[
 {d:5,bg:'la_sawtelle',a:[['bean_food_0',.5,.9,.46,'bob',{in:'pop'}]],tx:[[0,5,'Sawtelle lunch, no arms edition 🫛','ソーテルランチ、腕なし編 🫛','big',.2]],sx:[[0,'boing']]},
 {d:6,bg:SW,dots:0,tr:'whip',a:[['p_mapo',.5,.76,.16,'float',{sh:0}]],tx:[[0,6,'📍 Tigawok · 2222 Sawtelle Blvd','📍 ティガウォック（ソーテル通り2222）','loc',.22,{s:.9}],[1.2,6,'self-tumbling “robot” woks · a tray of mini bowls ~$30','自動で回る「ロボット鍋」・ミニ丼のトレーで約$30','tag',.33,{s:.9}],[2.4,6,'get the stewed wagyu rice + pepper pork','和牛煮込みご飯とペッパーポークを','tag',.43]],sx:[[0,'whoosh'],[1.2,'sizzle']]},
 {d:6,bg:SW,dots:0,tr:'whip',a:[['p_sushi',.5,.76,.16,'float',{sh:0}]],tx:[[0,6,'📍 Hide Sushi · 2040 Sawtelle Blvd','📍 ヒデ寿司（ソーテル通り2040）','loc',.22,{s:.9}],[1.2,6,'calm, classic platters under $30','落ち着いた店で$30以下の盛り合わせ','tag',.33],[2.4,6,'CASH ONLY 💵','現金のみ 💵','tag',.43]],sx:[[0,'whoosh'],[2.4,'ding']]},
 {d:6,bg:SW,dots:0,tr:'whip',a:[['p_miegoreng',.5,.76,.16,'float',{sh:0}]],tx:[[0,6,'📍 Chinchikurin · 2119 Sawtelle Blvd','📍 ちんちくりん（ソーテル通り2119）','loc',.22,{s:.9}],[1.2,6,'Hiroshima-style okonomiyaki with crispy yakisoba','焼きそば入りカリカリの広島風お好み焼き','tag',.33],[2.4,6,'next door-ish: Tasty Noodle House scallion pancakes','近くのTasty Noodle Houseはねぎ餅を','tag',.43,{s:.9}]],sx:[[0,'whoosh'],[1.2,'sizzle']]},
 {d:5,bg:'la_sawtelle',tr:'zoom',a:[['bean_food_2',.5,.9,.46,'wiggle']],fx:[['hearts',0,5,{x:.5,y:.45,n:6}]],tx:[[0,5,'no arms. full stomach. 🫛','腕はない。おなかはいっぱい。🫛','big',.22]],sx:[[0,'chomp']]}
]},
// lx14 NIGHT OUT on Sawtelle: grown-up dinner picks (Pinco + Pooh, best friends)
{id:'lx14',ts:1.4,cat:'la',nw:1,also:['food'],by:'pinco',song:'lofi',seed:5414,bpm:76,likes:149000,cm:5200,note:1,
 cap:['grown-up dinner on Sawtelle 🌙 Korean bistro, yakitori, a walk-in mini omakase #sawtelle #westLA #nightout','大人のソーテルディナー🌙 韓国ビストロ、焼き鳥、予約なしのミニおまかせ #ソーテル'],
 snd:['Sawtelle After Dark','夜のソーテル'],
 com:[['bronny','hotteok à la mode?? say less','ホットックのアラモード？了解'],['pooping','date night list: updated','デートリスト更新']],
 shots:[
 {d:5,bg:'la_sawtelle',cam:[1.1,1.02,.5,.5,.5,.55],a:[['c_pinco_5',.36,.9,.42,'bob',{in:'pop'}],['c_pooh_3',.7,.9,.4,'bob']],fx:[['vignette',0,5]],tx:[[0,5,'grown-up dinner on Sawtelle 🌙','大人のソーテルディナー 🌙','big',.2]],sx:[[0,'chime']]},
 {d:7,bg:'#1d1430/#3a2350',dots:0,tr:'cut',a:[['p_pie',.5,.72,.15,'float',{sh:0}]],tx:[[0,7,'📍 The Mulberry · 1800 Sawtelle Blvd','📍 ザ・マルベリー（ソーテル通り1800）','loc',.2,{s:.9}],[1.2,7,'polished Korean bistro · don’t skip the hotteok à la mode','洗練された韓国ビストロ・ホットックのアラモードは必須','tag',.31,{s:.9}],[2.6,7,'walk-ins: come at the 5:30 pm opening or after 8','予約なしなら17:30の開店時か20時以降に','tag',.41,{s:.9}]],sx:[[0,'ding']]},
 {d:6,bg:'#1d1430/#3a2350',dots:0,tr:'cut',a:[['p_onigiri',.5,.72,.15,'float',{sh:0}]],fx:[['smoke',0,6,{x:.5,y:.65}]],tx:[[0,6,'📍 Nanbankan · 11330 Santa Monica Blvd','📍 ナンバンカン（サンタモニカ通り11330）','loc',.2,{s:.9}],[1.2,6,'yakitori grills · shiso-wrapped pork, quail eggs, grilled onigiri','焼き鳥・しそ巻き豚、うずら、焼きおにぎり','tag',.31,{s:.9}]],sx:[[0,'sizzle']]},
 {d:6,bg:'#1d1430/#3a2350',dots:0,tr:'cut',a:[['p_fishset',.5,.72,.15,'float',{sh:0}]],tx:[[0,6,'📍 Kojima · 2130 Sawtelle Blvd','📍 コジマ（ソーテル通り2130）','loc',.2,{s:.9}],[1.2,6,'8 seats · a $80 four-course mini omakase for walk-ins','8席・予約なしで$80の4品ミニおまかせ','tag',.31,{s:.9}],[2.4,6,'(the full 12-course kappo is $200, book ahead)','（12品の割烹コースは$200・要予約）','tag',.41,{s:.9}]],sx:[[0,'ding']]},
 {d:5,bg:'la_sawtelle',tr:'zoom',a:[['c_pinco_4',.36,.9,.42,'sway'],['c_pooh_4',.7,.9,.4,'sway']],fx:[['hearts',0,5,{x:.5,y:.45,n:6}]],tx:[[0,5,'best-friend dinner: booked 💗','親友ディナー：決定 💗','big',.22]],sx:[[0,'aww']]}
]}
);
})();
