'use strict';
// LA tab v1.7: more Christmas events, Dec 18, 2026 – mid-January 2027 (West LA / South Bay first, then LA-wide).
// Facts checked on Dec 17, 2026 (PT) on official or current 2026 pages:
//  Beverly Hills décor through Jan 3, 2027 (beverlyluxuryestates.com Nov 12 2026 + marshallpeck.com Nov 19 2026, citing the city),
//  Fairmont Miramar festive season (fairmont.com Miramar festive-holidays 2026), LAMag holiday afternoon teas (Dec 7, 2026) + SMDP Dec 17 2026,
//  Candy Cane Lane El Segundo (City of El Segundo listing via rallytakesthetrain.com, checked Dec 2 2026; houseberry.com Dec 11 2026),
//  Sleepy Hollow Torrance + Candy Cane Lane Woodland Hills (houseberry.com Dec 11 2026),
//  Griffith Park & Southern Railroad holiday lights train, Bob Baker Marionette Theater holiday show (official page),
//  Olvera Street Las Posadas (olveraevents.com via hoodline.com Dec 15 2026), Sparkle DTLA, Wonderland Winter Market (official site),
//  Yuletide Cinemaland (streetfoodcinema.com via timeout.com Sep 24 2026), 67th L.A. County Holiday Celebration (secretlosangeles.com Dec 3 2026),
//  Enchant Christmas LA (rallytakesthetrain.com, checked Nov 9 2026). Original art, no logos. clip.note shows "check the official site".
window.CLIPS=window.CLIPS||[];
(function(){
const N2='#0b1534/#3a1d5e',SW='#fff4e0/#ffd9b8',PK='#fff1f6/#ffe0ec',IC='#eaf6ff/#cfe6ff',GR='#f1fbe8/#dcf2c8',RD='#5a1020/#b8263a';
CLIPS.push(
// mz01 COUNTDOWN: 5 more Westside Christmas plans (Baby Bean hosts)
{id:'mz01',ts:1.15,cat:'la',nw:2,bb:1,by:'bbean',song:'carol',seed:5501,bpm:92,likes:252000,cm:10400,look:'glow',note:1,
 cap:['5 MORE Westside Christmas plans 🎄🌴 Baby Bean’s new list, save it! #westLA #beverlyhills #santamonica #LAchristmas #babybean','西サイドのクリスマス、おかわり5選🎄🌴 ベビービーンの新リスト、保存してね #ベビービーン #クリスマス'],
 snd:['Five More Lights','あと5つのあかり'],
 com:[['pinco','the gingerbread house one is SO us 💗','ジンジャーブレッドハウス、絶対行く💗'],['pooping','El Segundo ends the 23rd, noted','エルセグンドは23日まで、メモ'],['prof','Dates match the 2026 listings. Approved.','日程は2026年の掲載どおり。承認。']],
 shots:[
 {d:5,bg:'x_gold',cam:[1.1,1.02,.5,.55,.5,.6],a:[['bbean_1',.5,.88,.32,'hop',{in:'pop'}]],fx:[['sparkle',0,5,{x:.5,y:.35,r:.3}]],tx:[[0,5,'5 MORE Westside Christmas plans 🎄','西サイドのクリスマス、おかわり5選 🎄','big',.17],[1,5,'Baby Bean’s new list 🫛','ベビービーンの新しいリスト 🫛','tag',.29]],sx:[[0,'bells']]},
 {d:6,bg:'x_chand',tr:'whip',a:[['bbean_2',.74,.86,.28,'wiggle']],fx:[['stars',0,6]],tx:[[0,6,'5','5','num',.2,{x:.25}],[.4,6,'📍 Beverly Hills: Glowing Gardens + Lily Pond lights','📍 ビバリーヒルズ：光る庭園＋\nリリーポンドの光','loc',.36,{x:.45,s:.9}],[1.2,6,'nightly, through Jan 3','毎晩・1/3まで','tag',.47]],sx:[[0,'whoosh'],[.4,'pop']]},
 {d:6,bg:'x_gold',tr:'whip',a:[['bbean_0',.74,.86,.28,'hop']],fx:[['sparkle',0,6,{x:.7,y:.35,r:.2}]],tx:[[0,6,'4','4','num',.2,{x:.25}],[.4,6,'📍 Life-size gingerbread house · Fairmont Miramar','📍 実物大ジンジャーブレッドハウス\n（ミラマー）','loc',.36,{x:.45,s:.9}],[1.2,6,'Santa Monica lobby · all December','サンタモニカのロビー・12月中ずっと','tag',.47]],sx:[[0,'whoosh'],[.4,'pop']]},
 {d:6,bg:'x_gold',tr:'whip',a:[['xb_bean_1',.74,.86,.28,'hop']],fx:[['snow',0,6,{n:24}]],tx:[[0,6,'3','3','num',.2,{x:.25}],[.4,6,'📍 Candy Cane Lane · El Segundo','📍 キャンディケーンレーン（エルセグンド）','loc',.36,{x:.45,s:.9}],[1.2,6,'5–10 pm nightly, through Dec 23 · free','毎晩17〜22時・12/23まで・無料','tag',.47]],sx:[[0,'whoosh'],[.4,'bells']]},
 {d:6,bg:'la_lights',tr:'whip',a:[['xb_bean_0',.74,.86,.28,'sway']],fx:[['stars',0,6]],tx:[[0,6,'2','2','num',.2,{x:.25}],[.4,6,'📍 Sleepy Hollow lights · Torrance','📍 スリーピーホロウのイルミ（トーランス）','loc',.36,{x:.45,s:.9}],[1.2,6,'about 6–10 pm · through early January','だいたい18〜22時・1月上旬まで','tag',.47]],sx:[[0,'whoosh'],[.4,'sparkle']]},
 {d:7,bg:'u_patis',tr:'zoom',a:[['bbean_1',.72,.86,.28,'hop'],['p_teacup',.3,.66,.14,'float',{sh:0}]],fx:[['sparkle',0,7,{x:.5,y:.35,r:.25}]],tx:[[0,7,'1','1','num',.2,{x:.25}],[.4,7,'📍 Holiday Afternoon Tea · The Georgian','📍 ホリデーアフタヌーンティー（ザ・ジョージアン）','loc',.36,{x:.45,s:.9}],[1.2,7,'Sun Dec 20, noon–4 pm · $65','12/20(日) 12〜16時・$65','tag',.47]],sx:[[0,'whoosh'],[.4,'pop'],[1.2,'chime']]}
]},
// mz02 NIGHT WALK: Beverly Hills holiday lights (Pinco + Baby Bean)
{id:'mz02',ts:1.3,cat:'la',nw:2,bb:1,by:'pinco',song:'carol',seed:5502,bpm:92,likes:219000,cm:8100,look:'glow',note:1,
 cap:['a free holiday lights walk in Beverly Hills ✨ Rodeo Drive, Glowing Gardens + the Lily Pond, through Jan 3 #beverlyhills #rodeodrive #holidaylights #babybean','ビバリーヒルズの無料イルミ散歩✨ ロデオドライブ、光る庭園、リリーポンド（1/3まで） #ビバリーヒルズ #ベビービーン'],
 snd:['Dripping Lights','したたる光'],
 com:[['bbean','🫛✨✨','🫛✨✨'],['bronny','giant ornament photo = required','巨大オーナメントで写真は必須']],
 shots:[
 {d:5,bg:'x_gold',a:[['c_pinco_1',.4,.9,.44,'bob',{in:'pop'}],['bbean_0',.74,.84,.24,'hop']],fx:[['rec',0,5],['sparkle',0,5,{x:.5,y:.3,r:.3}]],tx:[[0,5,'Beverly Hills holiday lights walk ✨','ビバリーヒルズのイルミ散歩 ✨','big',.2]],sx:[[0,'shutter']]},
 {d:6,bg:'x_gold',tr:'cut',cam:[1.2,1.25,.5,.4,.5,.4],a:[['c_pinco_2',.5,.9,.42,'sway']],tx:[[0,6,'📍 Rodeo Drive · “50 Years of Brilliance”','📍 ロデオドライブ「50 Years of Brilliance」','loc',.2,{s:.9}],[1.4,6,'dripping lights on the palms, sidewalk + median','ヤシの木に、\nしたたるような光のライン','type',.31,{cps:24}]],sx:[[0,'type']]},
 {d:6,bg:'x_chand',tr:'slide',a:[['bbean_1',.5,.86,.3,'hop']],fx:[['stars',0,6]],tx:[[0,6,'📍 Glowing Gardens · Beverly Canon Gardens','📍 グローイング・ガーデンズ（ビバリー・キャノン・ガーデンズ）','loc',.2,{s:.85}],[1.4,6,'a giant tree + an oversized ornament · 5–11 pm','大きなツリーと巨大オーナメント・17〜23時','tag',.32,{s:.9}]],sx:[[0,'pop'],[1.4,'ding']]},
 {d:6,bg:'la_lights',tr:'slide',a:[['c_pinco_5',.36,.9,.42,'idle'],['bbean_2',.72,.84,.24,'wiggle']],fx:[['sparkle',0,6,{x:.5,y:.4,r:.25}]],tx:[[0,6,'📍 Lights on the Lily Pond · Beverly Gardens Park','📍 リリーポンドのライト\n（ビバリー・ガーデンズ・パーク）','loc',.2,{s:.85}],[1.4,6,'a light show every 15 min · 5:30–9:30 pm','15分ごとにライトショー・17:30〜21:30','tag',.32,{s:.9}]],sx:[[0,'pop'],[1.4,'chime']]},
 {d:5,bg:'x_gold',tr:'zoom',a:[['c_pinco_3',.4,.9,.44,'hop'],['bbean_0',.74,.84,.24,'hop']],fx:[['confetti',0,5]],tx:[[0,5,'displays stay up through Sun Jan 3 ✨','飾り付けは1/3(日)まで ✨','big',.2]],sx:[[0,'bells']]}
]},
// mz03 FAMILY STOP: life-size gingerbread house at the Fairmont Miramar, Santa Monica (Mr Pooping + Baby Bean)
{id:'mz03',ts:1.25,cat:'la',nw:2,bb:1,also:['parent'],by:'pooping',song:'parent',seed:5503,bpm:88,likes:187000,cm:6900,note:1,
 cap:['a life-size gingerbread house you can walk into 🍪🎅 Fairmont Miramar, Santa Monica, all December #santamonica #gingerbread #babybean','入れる実物大のジンジャーブレッドハウス🍪🎅 サンタモニカのフェアモント・ミラマー、12月中 #ベビービーン'],
 snd:['Gingerbread Lobby','ジンジャーブレッドのロビー'],
 com:[['bbean','🍪? 🍪!','🍪？ 🍪！'],['pinco','letters to Santa next to it 🥹','隣にサンタへの手紙ポスト🥹']],
 shots:[
 {d:5,bg:'x_gold',a:[['pooping_parent_0',.42,.9,.46,'bob',{in:'pop'}],['bbean_0',.76,.84,.24,'hop']],fx:[['sparkle',0,5,{x:.5,y:.3,r:.3}]],tx:[[0,5,'a gingerbread house you can walk into 🍪','入れる\nジンジャーブレッドハウス 🍪','big',.19]],sx:[[0,'pop']]},
 {d:6,bg:SW,dots:0,tr:'slide',a:[['p_gift',.5,.68,.14,'float',{sh:0}]],tx:[[0,6,'📍 Fairmont Miramar · 101 Wilshire Blvd, Santa Monica','📍 フェアモント・ミラマー\n（サンタモニカ、ウィルシャー大通り101）','loc',.2,{s:.8}],[1.4,6,'handcrafted, life-size · in the lobby','手作りの実物大・ロビーに登場','tag',.33]],sx:[[0,'pop'],[1.4,'ding']]},
 {d:6,bg:'living',tr:'cut',a:[['bbean_1',.5,.86,.32,'wiggle']],fx:[['sparkle',0,6,{x:.5,y:.4,r:.25}]],tx:[[0,6,'170 lb of baked gingerbread · 45 lb of icing','焼いたジンジャーブレッド約77kg・アイシング約20kg','tag',.2,{s:.9}],[1.4,6,'1,500+ hand-placed decorations','手作業の飾りが1,500個以上','tag',.32]],sx:[[0,'chime'],[1.4,'ding']]},
 {d:6,bg:'x_gold',tr:'cut',a:[['pooping_parent_1',.38,.9,.44,'talk'],['bbean_2',.74,.84,.24,'hop']],tx:[[0,6,'letters to Santa: drop them in the mailbox beside it ✉️','サンタへの手紙は、すぐ横のポストへ ✉️','tag',.2,{s:.9}],[1.4,6,'photos under the lit Moreton Bay fig tree','ライトアップされた大きなイチジクの木の下で写真','tag',.32,{s:.9}]],sx:[[0,'pop'],[1.4,'shutter']]},
 {d:5,bg:'x_gold',tr:'zoom',a:[['pooping_parent_2',.4,.9,.44,'hop'],['bbean_0',.74,.84,.24,'wiggle']],fx:[['hearts',0,5,{x:.6,y:.45,n:6}]],tx:[[0,5,'gingerbread house: on display all December 🎅','ジンジャーブレッドハウス：\n12月中ずっと展示 🎅','big',.19,{s:.9}]],sx:[[0,'giggle']]}
]},
// mz04 TEA DATE: Holiday Afternoon Tea at The Georgian, Santa Monica (Pinco + Baby Pinco)
{id:'mz04',ts:1.3,cat:'la',nw:2,also:['food'],by:'pinco',song:'sweet',seed:5504,bpm:100,likes:164000,cm:5700,look:'glow',note:1,
 cap:['one day only: Holiday Afternoon Tea at The Georgian 🫖🎄 Sun Dec 20, Santa Monica #santamonica #afternoontea #holidaytea','1日限定：ザ・ジョージアンのホリデーアフタヌーンティー🫖🎄 12/20(日) サンタモニカ #アフタヌーンティー'],
 snd:['Sugar Cube Waltz','角砂糖のワルツ'],
 com:[['pooh','scones. say no more.','スコーン。言うことなし。'],['pooping','Sunday only! book it 🫖','日曜だけ！予約しよ🫖']],
 shots:[
 {d:5,bg:'u_patis',a:[['c_pinco_5',.4,.9,.44,'bob',{in:'pop'}],['babies_0',.74,.86,.24,'hop']],fx:[['sparkle',0,5,{x:.5,y:.35,r:.25}]],tx:[[0,5,'holiday afternoon tea by the beach 🫖','海辺のホリデー\nアフタヌーンティー 🫖','big',.19]],sx:[[0,'chime']]},
 {d:6,bg:'u_patis',tr:'cut',cam:[1.15,1.2,.5,.5,.5,.5],a:[['p_teapot',.36,.64,.16,'float',{sh:0}],['p_teacup',.66,.66,.12,'float',{sh:0}]],tx:[[0,6,'📍 The Georgian · 1415 Ocean Ave,\nSanta Monica','📍 ザ・ジョージアン（サンタモニカ、オーシャン大通り1415）','loc',.2,{s:.85}],[1.4,6,'Sunday, Dec 20 only · noon–4 pm','12/20(日) 限定・12〜16時','tag',.32]],sx:[[0,'pop'],[1.4,'ding']]},
 {d:6,bg:'u_patis',tr:'slide',a:[['babies_0',.5,.86,.3,'wiggle']],fx:[['hearts',0,6,{x:.5,y:.45,n:6}]],tx:[[0,6,'scones, sweets + savory sandwiches','スコーン、スイーツ、セイボリーサンド','tag',.2],[1.4,6,'+ an assortment of festive teas · $65 per person','＋ホリデーティー各種・1人$65','tag',.32,{s:.9}]],sx:[[0,'chime'],[1.4,'ding']]},
 {d:5,bg:'u_patis',tr:'zoom',a:[['c_pinco_3',.4,.9,.44,'sway'],['babies_0',.74,.86,.24,'bob']],fx:[['sparkle',0,5,{x:.5,y:.35,r:.25}]],tx:[[0,5,'pinkies up, Baby Pinco 💗','ベイビーピンコ、\n小指立てて 💗','big',.2]],sx:[[0,'aww']]}
]},
// mz05 STREET LIGHTS: Candy Cane Lane, El Segundo (Uncle Bronny + Baby Bean)
{id:'mz05',ts:1.35,cat:'la',nw:2,bb:1,also:['parent'],by:'bronny',song:'xmas',seed:5505,bpm:108,likes:203000,cm:7900,note:1,
 cap:['the Candy Cane Lane that inspired a movie 🍬 last nights: through Wed Dec 23, El Segundo, free #elsegundo #candycanelane #christmaslights #babybean','映画にもなったキャンディケーンレーン🍬 最終は12/23(水)まで、エルセグンド、無料 #ベビービーン #クリスマス'],
 snd:['Candy Cane Stroll','キャンディケーンの散歩'],
 com:[['bbean','🍬🍬🍬','🍬🍬🍬'],['pooping','shuttle from the library, good tip','図書館からのシャトル、いい情報']],
 shots:[
 {d:5,bg:'x_gold',a:[['c_bronny_1',.38,.9,.44,'bob',{in:'pop'}],['bbean_0',.74,.84,.24,'hop']],fx:[['snow',0,5,{n:16}]],tx:[[0,5,'Candy Cane Lane, the walk-only one 🍬','歩いて楽しむ\nキャンディケーンレーン 🍬','big',.18]],sx:[[0,'bells']]},
 {d:6,bg:'x_gold',tr:'cut',a:[['c_bronny_3',.5,.9,.44,'talk']],tx:[[0,6,'📍 1200 block of E Acacia Ave,\nEl Segundo','📍 エルセグンド、イースト・アカシア通り1200番台','loc',.2,{s:.9}],[1.4,6,'the block that inspired the 2023 movie','2023年の映画の舞台になった通り','tag',.32]],sx:[[0,'pop'],[1.4,'ding']]},
 {d:6,bg:RD,dots:0,tr:'slide',a:[['bbean_1',.5,.86,.3,'hop']],fx:[['sparkle',0,6,{x:.5,y:.45,r:.25}]],tx:[[0,6,'nightly 5–10 pm · Sat Dec 12 – Wed Dec 23','毎晩17〜22時・12/12(土)〜12/23(水)','tag',.2,{s:.9}],[1.4,6,'walking only · free','歩行者天国・無料','tag',.32]],sx:[[0,'tick'],[1.4,'pop']]},
 {d:6,bg:'x_gold',tr:'cut',a:[['xb_bean_5',.5,.86,.3,'sway']],fx:[['stars',0,6]],tx:[[0,6,'parking nearby is closed to visitors','周辺は訪問者の駐車禁止','tag',.2],[1.4,6,'free shuttle: Recreation Park or the library, 4:30–10 pm','無料シャトル：レクリエーションパークか図書館から、16:30〜22時','tag',.32,{s:.82}]],sx:[[0,'pop'],[1.4,'ding']]},
 {d:5,bg:'x_gold',tr:'zoom',a:[['c_bronny_4',.35,.9,.42,'hop'],['bbean_1',.72,.84,.24,'wiggle']],fx:[['confetti',0,5]],tx:[[0,5,'last night of the season:\nWed Dec 23 🍬','今シーズン最終日は12/23(水) 🍬','big',.2]],sx:[[0,'cheer']]}
]},
// mz06 TREE LIGHTS: Sleepy Hollow, Torrance (Pooh + Baby Bean)
{id:'mz06',ts:1.3,cat:'la',nw:2,bb:1,by:'pooh',song:'lofi',seed:5506,bpm:84,likes:158000,cm:5400,look:'night',note:1,
 cap:['thousands of white lights hanging from elm trees 🤍 Sleepy Hollow, Torrance, through early January #torrance #southbay #christmaslights #babybean','ニレの木から下がる何千もの白い光🤍 トーランスのスリーピーホロウ、1月上旬まで #ベビービーン #イルミネーション'],
 snd:['White Elm Glow','白いニレのひかり'],
 com:[['bbean','🤍✨','🤍✨'],['pinco','walk, don’t drive, got it','車じゃなく歩いて、了解']],
 shots:[
 {d:5,bg:'x_gold',a:[['c_pooh_0',.4,.9,.44,'bob',{in:'pop'}],['bbean_0',.74,.84,.24,'hop']],fx:[['stars',0,5]],tx:[[0,5,'the trees do the decorating here 🤍','ここでは木が主役のイルミ 🤍','big',.19]],sx:[[0,'sparkle']]},
 {d:6,bg:'x_gold',tr:'cut',cam:[1.2,1.25,.5,.4,.5,.4],a:[['c_pooh_1',.5,.9,.44,'sway']],tx:[[0,6,'📍 Sleepy Hollow · Seaside Ranchos,\nTorrance','📍 スリーピーホロウ（トーランス、シーサイド・ランチョス）','loc',.2,{s:.85}],[1.4,6,'enter from PCH at Robert Road','PCHのロバート・ロードから入る','tag',.32]],sx:[[0,'pop'],[1.4,'ding']]},
 {d:6,bg:'x_gold',tr:'slide',a:[['bbean_1',.5,.86,.3,'wiggle']],fx:[['sparkle',0,6,{x:.5,y:.35,r:.3}]],tx:[[0,6,'white lights strung from the Chinese elms','ニレの木々に吊るされた白いライト','tag',.2,{s:.9}],[1.4,6,'+ oversized decorations in the yards','＋庭には大きなデコレーション','tag',.32]],sx:[[0,'chime'],[1.4,'ding']]},
 {d:6,bg:N2,dots:0,tr:'slide',a:[['c_pooh_3',.5,.9,.42,'idle']],tx:[[0,6,'about 6–10 pm nightly ·\nthrough early January','だいたい毎晩18〜22時・1月上旬まで','tag',.2,{s:.9}],[1.4,6,'no official hours: the neighbors run it','公式の時間なし：ご近所さんが運営','tag',.32]],sx:[[0,'tick'],[1.4,'pop']]},
 {d:5,bg:'x_gold',tr:'zoom',a:[['c_pooh_4',.38,.9,.44,'hop'],['bbean_0',.72,.84,.24,'hop']],fx:[['stars',0,5]],tx:[[0,5,'park a few blocks away and walk in 🤍','少し離れて停めて、歩いて入ろう 🤍','big',.19]],sx:[[0,'aww']]}
]},
// mz07 TRAIN RIDE: Holiday Lights Train, Griffith Park (Mr Bean + Baby Bean)
{id:'mz07',ts:1.3,cat:'la',nw:2,bb:1,also:['parent'],by:'bean',song:'xmas',seed:5507,bpm:108,likes:196000,cm:7300,note:1,
 cap:['a tiny train through thousands of holiday lights 🚂✨ Griffith Park, from $10, through Jan 3 #griffithpark #holidaytrain #babybean','何千ものイルミの中を走る小さな列車🚂✨ グリフィスパーク、$10から、1/3まで #ベビービーン'],
 snd:['Little Light Express','小さな光の急行'],
 com:[['bbean','🚂!!','🚂!!'],['bronny','no arms, all aboard','腕はないけど、出発進行']],
 shots:[
 {d:5,bg:'train',a:[['c_bean_1',.4,.9,.44,'bob',{in:'pop'}],['bbean_0',.74,.86,.24,'hop']],fx:[['sparkle',0,5,{x:.5,y:.3,r:.3}]],tx:[[0,5,'all aboard the holiday lights train 🚂','イルミ列車、\n出発進行 🚂','big',.19]],sx:[[0,'bells']]},
 {d:6,bg:'train',tr:'cut',a:[['c_bean_3',.5,.9,.44,'talk']],tx:[[0,6,'📍 Griffith Park &\nSouthern Railroad','📍 グリフィスパーク＆サザン鉄道','loc',.2],[1.4,6,'4400 Crystal Springs Dr ·\nrunning since 1948','クリスタルスプリングス通り4400・\n1948年から運行','tag',.32,{s:.9}]],sx:[[0,'pop'],[1.4,'ding']]},
 {d:6,bg:'la_lights',tr:'slide',cam:[1.1,1.25,.5,.5,.6,.5],a:[['bbean_1',.5,.86,.3,'hop']],fx:[['stars',0,6]],tx:[[0,6,'a mile-long loop at night','夜の約1.6kmループ','tag',.2],[1.4,6,'through tunnels + scenes lit with thousands of lights','トンネルやイルミのシーンを通り抜ける','tag',.32,{s:.9}]],sx:[[0,'whoosh'],[1.4,'sparkle']]},
 {d:7,bg:GR,dots:0,tr:'slide',a:[['c_bean_2',.5,.9,.42,'idle']],tx:[[0,7,'Nov 21 – Jan 3 · trains from 5 pm, about every 20 min','11/21〜1/3・17時から約20分おき','tag',.2,{s:.85}],[1.5,7,'last train 8 pm Mon–Thu · 9 pm Fri–Sun','最終は月〜木20時・金〜日21時','tag',.31,{s:.9}],[3,7,'closed Dec 24, 25 + 31 · from $10','12/24・25・31は運休・$10から','tag',.42,{s:.9}]],sx:[[0,'tick'],[1.5,'tick'],[3,'ding']]},
 {d:5,bg:'train',tr:'zoom',a:[['c_bean_5',.38,.9,.44,'hop'],['bbean_1',.72,.86,.26,'wiggle']],fx:[['confetti',0,5]],tx:[[0,5,'choo choo, little pea 🚂🫛','しゅっぽっぽ、おまめちゃん 🚂🫛','big',.2]],sx:[[0,'giggle']]}
]},
// mz08 PUPPET SHOW: A Holiday Wonderland Special, Bob Baker Marionette Theater (Baby Bean + Mr Pooping)
{id:'mz08',ts:1.25,cat:'la',nw:2,bb:1,also:['parent'],by:'pooping',song:'carol',seed:5508,bpm:92,likes:181000,cm:6500,note:1,
 cap:['a holiday puppet show that runs all the way to Jan 17 🎭✨ Bob Baker Marionette Theater #bobbaker #puppets #babybean #LAchristmas','1/17までやってるホリデー人形劇🎭✨ ボブ・ベイカー・マリオネット劇場 #ベビービーン'],
 snd:['Marionette Bells','マリオネットの鈴'],
 com:[['bbean','🎭🫛','🎭🫛'],['pinco','a TV holiday special, but puppets 🥹','テレビのクリスマス特番みたい、でも人形劇🥹']],
 shots:[
 {d:5,bg:'stage',a:[['bbean_1',.5,.86,.32,'hop',{in:'pop'}]],fx:[['spot',0,5,{x:.5,y:.6}],['sparkle',0,5,{x:.5,y:.3,r:.3}]],tx:[[0,5,'a holiday show… with marionettes 🎭','マリオネットの\nホリデーショー 🎭','big',.19]],sx:[[0,'bells']]},
 {d:6,bg:'stage',tr:'cut',a:[['pooping_parent_1',.5,.9,.44,'talk']],tx:[[0,6,'📍 Bob Baker Marionette Theater · 4949 York Blvd','📍 ボブ・ベイカー・マリオネット劇場（ヨーク大通り4949）','loc',.2,{s:.82}],[1.4,6,'“A Holiday Wonderland Special”','「A Holiday Wonderland Special」','tag',.32]],sx:[[0,'pop'],[1.4,'ding']]},
 {d:6,bg:'stage',tr:'slide',a:[['bbean_2',.5,.86,.32,'wiggle']],fx:[['stars',0,6]],tx:[[0,6,'styled like a TV holiday special of years past','昔のテレビのクリスマス特番みたいな作り','tag',.2,{s:.9}],[1.4,6,'Pink Cat, Rockette Reindeers + surprise cameos','ピンクのネコ、ロケッツ風トナカイ＋サプライズ出演','tag',.32,{s:.88}]],sx:[[0,'chime'],[1.4,'ding']]},
 {d:6,bg:RD,dots:0,tr:'slide',a:[['p_star',.5,.68,.14,'float',{sh:0}]],tx:[[0,6,'Nov 14 – Jan 17 · about an hour','11/14〜1/17・約1時間','tag',.2],[1.4,6,'$25 · children 2 and under free','$25・2歳以下は無料','tag',.32],[2.6,6,'sensory-friendly show:\nSat Dec 19, 10:30 am','センサリーフレンドリー回：12/19(土)10:30','tag',.44,{s:.9}]],sx:[[0,'tick'],[1.4,'tick'],[2.6,'pop']]},
 {d:5,bg:'stage',tr:'zoom',a:[['pooping_parent_2',.38,.9,.44,'hop'],['bbean_0',.72,.84,.24,'hop']],fx:[['confetti',0,5]],tx:[[0,5,'still on after Christmas 🎭','クリスマスの後もやってる 🎭','big',.2]],sx:[[0,'cheer']]}
]},
// mz09 TRADITION: Las Posadas at Olvera Street (Mogu in his mound)
{id:'mz09',ts:1.35,cat:'la',nw:2,by:'mogu',song:'carol',seed:5509,bpm:92,likes:149000,cm:5100,look:'night',note:1,
 cap:['nine nights of candlelight on Olvera Street 🕯️ Las Posadas, every night through Christmas Eve, free #olveraStreet #lasposadas #LAchristmas','オルベラ街で9夜のキャンドル行列🕯️ ラス・ポサダス、クリスマスイブまで毎晩・無料 #クリスマス'],
 snd:['Candlelight Posada','キャンドルのポサダ'],
 com:[['prof','A tradition here since 1930.','1930年から続く伝統。'],['pinco','champurrado at the end 🥹','最後にチャンプラーード🥹']],
 shots:[
 {d:5,bg:'promenade',a:[['c_mogu_1',.5,.92,.4,'bob',{in:'pop'}]],fx:[['bgtint',0,5,{c:'#1a0f2e',a:.35}],['stars',0,5]],tx:[[0,5,'candlelight on Olvera Street 🕯️','オルベラ街のキャンドルの夜 🕯️','big',.19]],sx:[[0,'bells']]},
 {d:6,bg:'promenade',tr:'cut',a:[['c_mogu_2',.5,.92,.4,'sway']],tx:[[0,6,'📍 Las Posadas · Olvera Street, DTLA','📍 ラス・ポサダス（オルベラ街、ダウンタウンLA）','loc',.2,{s:.9}],[1.4,6,'a tradition here since 1930','1930年から続く伝統行事','tag',.32]],sx:[[0,'pop'],[1.4,'ding']]},
 {d:7,bg:N2,dots:0,tr:'slide',a:[['c_mogu_3',.5,.92,.38,'idle']],tx:[[0,7,'nightly Dec 16 – 24 · free','毎晩12/16〜24・無料','tag',.2],[1.5,7,'children’s piñata 6:30 pm (ages 3–12)','子どものピニャータ 18:30（3〜12歳）','tag',.31,{s:.9}],[3,7,'candlelit procession 7:15 pm from the Avila Adobe','19:15 アビラアドビからキャンドル行列','tag',.42,{s:.88}]],sx:[[0,'tick'],[1.5,'tick'],[3,'chime']]},
 {d:6,bg:'promenade',tr:'cut',a:[['c_mogu_4',.5,.92,.4,'hop']],fx:[['sparkle',0,6,{x:.5,y:.35,r:.25}]],tx:[[0,6,'Mary + Joseph ask for shelter, shop to shop','マリアとヨセフが店から店へ宿を探す','tag',.2,{s:.9}],[1.4,6,'afterward: hot champurrado + pan dulce for everyone','最後は温かいチャンプラーードとパン・ドゥルセ','tag',.32,{s:.82}]],sx:[[0,'pop'],[1.4,'ding']]},
 {d:5,bg:'promenade',tr:'zoom',a:[['c_mogu_5',.5,.92,.4,'wiggle']],fx:[['stars',0,5]],tx:[[0,5,'Metro: Union Station is right across the street 🚇','メトロ：ユニオン駅がすぐ向かい 🚇','big',.19,{s:.9}]],sx:[[0,'chime']]}
]},
// mz10 FREE LIGHT SHOW: Sparkle DTLA at The Bloc (Bronny)
{id:'mz10',ts:1.4,cat:'la',nw:2,by:'bronny',song:'synth',seed:5510,bpm:100,likes:143000,cm:4900,look:'glow',note:1,
 cap:['a free holiday light show every hour in DTLA ✨ Sparkle DTLA at The Bloc, nightly through Dec 31 #dtla #sparkledtla #holidaylights','ダウンタウンLAで毎時の無料イルミショー✨ Sparkle DTLA（ザ・ブロック）、12/31まで毎晩 #イルミネーション'],
 snd:['Bloc Party Lights','ブロックの光'],
 com:[['pinco','every hour = no rushing 😌','毎時だから急がなくていい😌'],['pooh','free?? I’m there','無料？行く']],
 shots:[
 {d:5,bg:'x_chand',a:[['c_bronny_3',.5,.9,.46,'hop',{in:'pop'}]],fx:[['sparkle',0,5,{x:.5,y:.3,r:.35}]],tx:[[0,5,'free light show, every hour ✨','毎時の無料\nライトショー ✨','big',.2]],sx:[[0,'sparkle']]},
 {d:6,bg:'x_chand',tr:'cut',cam:[1.15,1.2,.5,.45,.5,.45],a:[['c_bronny_1',.5,.9,.44,'sway']],fx:[['stars',0,6]],tx:[[0,6,'📍 Sparkle DTLA · The Bloc,\nDowntown LA','📍 Sparkle DTLA（ザ・ブロック、ダウンタウンLA）','loc',.2,{s:.9}],[1.4,6,'nightly Nov 15 – Dec 31 · free','毎晩11/15〜12/31・無料','tag',.32]],sx:[[0,'pop'],[1.4,'ding']]},
 {d:6,bg:'x_chand',tr:'slide',a:[['c_bronny_4',.5,.9,.44,'dance']],fx:[['sparkle',0,6,{x:.5,y:.35,r:.3}],['rays',0,6]],tx:[[0,6,'shows every hour from 5 to 9 pm','17時から21時まで\n毎時ショー','big',.2],[1.4,6,'the 5 pm show is easiest\nwith little ones','小さい子連れなら17時の回が楽','tag',.32]],sx:[[0,'whoosh'],[1.4,'pop']]},
 {d:5,bg:'x_chand',tr:'zoom',a:[['c_bronny_5',.5,.9,.46,'hop']],fx:[['confetti',0,5]],tx:[[0,5,'pair it with a DTLA dinner ✨','ダウンタウンのディナーと\nセットで ✨','big',.2]],sx:[[0,'cheer']]}
]},
// mz11 INDOOR MARKET: Wonderland Winter Market, Atwater Village (Pinco + Baby Bean)
{id:'mz11',ts:1.3,cat:'la',nw:2,bb:1,also:['parent'],by:'pinco',song:'sweet',seed:5511,bpm:100,likes:172000,cm:6100,note:1,
 cap:['an indoor Christmas market, rain or shine ☔🎄 Wonderland Winter Market, final dates through Dec 23 #atwatervillage #christmasmarket #babybean','雨でもOKの屋内クリスマスマーケット☔🎄 ワンダーランド・ウィンターマーケット、最終日は12/23 #ベビービーン'],
 snd:['Indoor Snow Day','屋内の雪の日'],
 com:[['bbean','🎅📸','🎅📸'],['pooping','Santa photo included, nice','サンタとの写真込み、いいね']],
 shots:[
 {d:5,bg:'x_market',a:[['c_pinco_1',.38,.9,.44,'bob',{in:'pop'}],['bbean_0',.74,.84,.24,'hop']],fx:[['snow',0,5,{n:20}]],tx:[[0,5,'a Christmas market… indoors 🎄','クリスマスマーケット…しかも屋内 🎄','big',.19]],sx:[[0,'bells']]},
 {d:6,bg:'x_market',tr:'cut',a:[['c_pinco_2',.5,.9,.44,'sway']],tx:[[0,6,'📍 Wonderland Winter Market · Reframe Studios','📍 ワンダーランド・ウィンターマーケット（リフレイム・スタジオ）','loc',.2,{s:.8}],[1.4,6,'4561 W Colorado Blvd, Atwater Village','アトウォータービレッジ、コロラド大通り4561','tag',.32,{s:.9}]],sx:[[0,'pop'],[1.4,'ding']]},
 {d:6,bg:'x_market',tr:'slide',a:[['bbean_1',.5,.86,.3,'wiggle']],fx:[['sparkle',0,6,{x:.5,y:.35,r:.25}]],tx:[[0,6,'live carolers · an enchanted light tunnel','生のキャロラー・魔法の光のトンネル','tag',.2],[1.4,6,'Santa photos included · local makers market','サンタとの写真込み・地元作家のマーケット','tag',.32,{s:.9}]],sx:[[0,'chime'],[1.4,'ding']]},
 {d:7,bg:PK,dots:0,tr:'slide',a:[['p_gift',.5,.68,.14,'float',{sh:0}]],tx:[[0,7,'final dates: Dec 18–20, 22 + 23','最終日程：12/18〜20、22・23','tag',.2],[1.5,7,'weekdays 4:30–8 pm (Fri Dec 18 until 9)','平日16:30〜20時（12/18金は21時まで）','tag',.31,{s:.85}],[3,7,'weekends 3–8 pm · from $15 · under 3 free','週末15〜20時・$15から・3歳未満無料','tag',.42,{s:.85}]],sx:[[0,'tick'],[1.5,'tick'],[3,'pop']]},
 {d:5,bg:'x_market',tr:'zoom',a:[['c_pinco_5',.38,.9,.44,'hop'],['bbean_1',.72,.84,.24,'hop']],fx:[['hearts',0,5,{x:.55,y:.45,n:6}]],tx:[[0,5,'family pass: 2 adults + 2 kids from $60 💗','ファミリーパス：大人2＋子ども2で$60から 💗','big',.19,{s:.88}]],sx:[[0,'aww']]}
]},
// mz12 MOVIE NIGHT: Yuletide Cinemaland, Heritage Square (Mr Bean)
{id:'mz12',ts:1.3,cat:'la',nw:2,by:'bean',song:'lofi',seed:5512,bpm:84,likes:151000,cm:5600,look:'film',note:1,
 cap:['Christmas movies outdoors in a village of Victorian houses 🎬❄️ Yuletide Cinemaland, last nights Dec 19–23 #heritagesquare #yuletidecinemaland #christmasmovies','ビクトリア朝の家が並ぶ村で屋外クリスマス映画🎬❄️ ヘリテージスクエア、残りは12/19〜23 #クリスマス'],
 snd:['Victorian Projector','ビクトリア朝の映写機'],
 com:[['pooh','pajamas on the 23rd??','23日はパジャマ？？'],['pinco','fake snow + mulled wine 🍷','人工雪とホットワイン🍷']],
 shots:[
 {d:5,bg:'park',a:[['c_bean_1',.5,.9,.46,'bob',{in:'pop'}]],fx:[['snow',0,5,{n:26}]],tx:[[0,5,'Christmas movies under fake snow 🎬❄️','人工雪の下で\nクリスマス映画 🎬❄️','big',.19]],sx:[[0,'sparkle']]},
 {d:6,bg:'x_gold',tr:'cut',a:[['c_bean_3',.5,.9,.44,'talk']],tx:[[0,6,'📍 Yuletide Cinemaland · Heritage Square Museum','📍 ユールタイド・シネマランド（ヘリテージスクエア博物館）','loc',.2,{s:.82}],[1.4,6,'3800 Homer St · Victorian homes from old LA','ホーマー通り3800・昔のLAのビクトリア朝の家々','tag',.32,{s:.88}]],sx:[[0,'pop'],[1.4,'ding']]},
 {d:6,bg:'x_gold',tr:'slide',a:[['c_bean_2',.5,.9,.44,'sway']],fx:[['stars',0,6]],tx:[[0,6,'remaining nights: Dec 19, 20, 21, 22 + 23','残りの開催日：12/19・20・21・22・23','tag',.2,{s:.9}],[1.4,6,'doors 5:30 pm · movies from 6:30 pm','開場17:30・上映18:30から','tag',.32]],sx:[[0,'tick'],[1.4,'pop']]},
 {d:6,bg:'park',tr:'cut',a:[['c_bean_4',.5,.9,.44,'idle']],fx:[['snow',0,6,{n:30}]],tx:[[0,6,'holiday double features · guided tours of the homes','ホリデー2本立て・館内ガイドツアー','tag',.2,{s:.9}],[1.4,6,'sing-alongs, Santa visits + a light tunnel','合唱、サンタ登場、光のトンネル','tag',.32],[2.6,6,'Dec 23: a pajama-party night 😴','12/23はパジャマパーティーの夜 😴','tag',.44]],sx:[[0,'pop'],[1.4,'ding'],[2.6,'chime']]},
 {d:5,bg:'x_gold',tr:'zoom',a:[['c_bean_5',.5,.9,.46,'hop']],fx:[['confetti',0,5]],tx:[[0,5,'$39 · parking $25–35 · bundle up 🧣','$39・駐車$25〜35・あったかくして 🧣','big',.19,{s:.9}]],sx:[[0,'cheer']]}
]},
// mz13 FREE SHOW: 67th L.A. County Holiday Celebration (Baby Bean + Uncle Bronny)
{id:'mz13',ts:1.3,cat:'la',nw:2,bb:1,also:['parent'],by:'bbean',song:'carol',seed:5513,bpm:92,likes:166000,cm:5800,note:1,
 cap:['Southern California’s largest free holiday show 🎶 Sun Dec 20, two shows this year #holidaycelebration #musiccenter #babybean','南カリフォルニア最大の無料ホリデーショー🎶 12/20(日)、今年は2回公演 #ベビービーン'],
 snd:['Grand Hall Carols','大ホールのキャロル'],
 com:[['bronny','standby line if tickets are gone','チケットなくても当日キャンセル待ち'],['prof','PBS SoCal airs it Dec 24 at 3 pm.','PBS SoCalで12/24 15時に放送。']],
 shots:[
 {d:5,bg:'stage',a:[['bbean_1',.38,.86,.3,'hop',{in:'pop'}],['c_bronny_1',.7,.9,.42,'bob']],fx:[['spot',0,5,{x:.5,y:.6}]],tx:[[0,5,'the biggest free holiday show 🎶','最大級の無料\nホリデーショー 🎶','big',.19]],sx:[[0,'bells']]},
 {d:6,bg:'stage',tr:'cut',a:[['bbean_0',.5,.86,.32,'wiggle']],tx:[[0,6,'📍 67th L.A. County Holiday Celebration','📍 第67回 LAカウンティ・ホリデーセレブレーション','loc',.2,{s:.85}],[1.4,6,'Dorothy Chandler Pavilion, The Music Center','ミュージックセンター、ドロシー・チャンドラー・パビリオン','tag',.32,{s:.85}]],sx:[[0,'pop'],[1.4,'ding']]},
 {d:6,bg:RD,dots:0,tr:'slide',a:[['p_star',.5,.68,.14,'float',{sh:0}]],tx:[[0,6,'Sunday, Dec 20 · 11 am + 3 pm','12/20(日)・11時と15時','tag',.2],[1.4,6,'two live 90-min shows, the first time in 67 years','90分の公演が2回、67年で初めて','tag',.32,{s:.9}],[2.6,6,'free · standby line on the day','無料・当日キャンセル待ちあり','tag',.44]],sx:[[0,'tick'],[1.4,'tick'],[2.6,'pop']]},
 {d:6,bg:'stage',tr:'cut',a:[['c_bronny_3',.5,.9,.44,'dance']],fx:[['confetti',0,6]],tx:[[0,6,'mariachi, gospel, folklórico, klezmer,','マリアッチ、ゴスペル、フォルクロリコ、クレズマー、','tag',.2,{s:.9}],[1.4,6,'Filipino + South Asian dance and more','フィリピンや南アジアの踊りなど','tag',.32]],sx:[[0,'cheer'],[1.4,'pop']]},
 {d:5,bg:'stage',tr:'zoom',a:[['bbean_1',.38,.86,.3,'hop'],['c_bronny_4',.7,.9,.42,'hop']],fx:[['sparkle',0,5,{x:.5,y:.3,r:.3}]],tx:[[0,5,'can’t go? watch on PBS SoCal, Christmas Eve 3 pm 📺','行けない？クリスマスイブ15時にPBS SoCalで 📺','big',.18,{s:.85}]],sx:[[0,'chime']]}
]},
// mz14 LIGHT MAZE: Enchant Christmas at Santa Anita Park (Pooh + Baby Bean)
{id:'mz14',ts:1.3,cat:'la',nw:2,bb:1,also:['parent'],by:'pooh',song:'xmas',seed:5514,bpm:108,likes:178000,cm:6300,look:'glow',note:1,
 cap:['a giant maze made of Christmas lights 🎄✨ Enchant Christmas at Santa Anita Park, select dates through Dec 27 #enchantchristmas #arcadia #babybean','クリスマスライトの巨大迷路🎄✨ サンタアニタパークのEnchant Christmas、12/27までの一部日程 #ベビービーン'],
 snd:['Maze of Bells','鈴の迷路'],
 com:[['bbean','🔔?','🔔？'],['bronny','ice skating there too','アイススケートもあるよ']],
 shots:[
 {d:5,bg:'la_lights',a:[['c_pooh_0',.4,.9,.44,'bob',{in:'pop'}],['bbean_0',.74,.84,.24,'hop']],fx:[['sparkle',0,5,{x:.5,y:.3,r:.35}]],tx:[[0,5,'a maze made of Christmas lights 🎄','クリスマスライトでできた迷路 🎄','big',.19]],sx:[[0,'bells']]},
 {d:6,bg:'la_lights',tr:'cut',a:[['c_pooh_1',.5,.9,.44,'sway']],fx:[['stars',0,6]],tx:[[0,6,'📍 Enchant Christmas · Santa Anita Park, Arcadia','📍 Enchant Christmas（アーケイディア、サンタアニタパーク）','loc',.2,{s:.82}],[1.4,6,'select dates Nov 20 – Dec 27','11/20〜12/27の一部日程','tag',.32]],sx:[[0,'pop'],[1.4,'ding']]},
 {d:6,bg:'la_lights',tr:'slide',cam:[1.15,1.3,.5,.5,.5,.5],a:[['bbean_1',.5,.86,.3,'wiggle']],fx:[['sparkle',0,6,{x:.5,y:.35,r:.3}]],tx:[[0,6,'this year’s story: Santa’s sleigh bells went missing','今年の物語：サンタのそりの鈴が行方不明','tag',.2,{s:.88}],[1.4,6,'help the reindeer find them 🔔','トナカイと一緒に探そう 🔔','tag',.32]],sx:[[0,'chime'],[1.4,'ding']]},
 {d:6,bg:N2,dots:0,tr:'slide',a:[['p_gift',.5,.68,.14,'float',{sh:0}]],tx:[[0,6,'also: ice skating, rides, a shopping village','ほかにアイススケート、乗り物、ショッピング村','tag',.2,{s:.9}],[1.4,6,'caroling, Santa + holiday card photos','キャロル、サンタ、ホリデーカード写真','tag',.32]],sx:[[0,'pop'],[1.4,'ding']]},
 {d:5,bg:'la_lights',tr:'zoom',a:[['c_pooh_3',.38,.9,.44,'hop'],['bbean_1',.72,.84,.24,'hop']],fx:[['confetti',0,5]],tx:[[0,5,'from $29 · timed tickets, book ahead 🎟️','$29から・時間指定チケット、事前予約を 🎟️','big',.19,{s:.9}]],sx:[[0,'cheer']]}
]},
// mz15 DRIVE-THROUGH LIGHTS: Candy Cane Lane, Woodland Hills (Mr Pooping + Baby Bean)
{id:'mz15',ts:1.25,cat:'la',nw:2,bb:1,also:['parent'],by:'pooping',song:'carol',seed:5515,bpm:92,likes:161000,cm:5500,look:'night',note:1,
 cap:['8 blocks of Christmas lights, a tradition since 1952 🚗🎄 Candy Cane Lane, Woodland Hills, into early January #woodlandhills #candycanelane #christmaslights #babybean','1952年から続く8ブロックのクリスマスイルミ🚗🎄 ウッドランドヒルズのキャンディケーンレーン、1月上旬まで #ベビービーン'],
 snd:['Slow Drive Carols','ゆっくりドライブのキャロル'],
 com:[['bbean','🚗✨','🚗✨'],['pinco','headlights dimmed, noted','ヘッドライトは暗く、メモ']],
 shots:[
 {d:5,bg:'x_gold',a:[['pooping_parent_0',.42,.9,.46,'bob',{in:'pop'}],['bbean_0',.76,.84,.24,'hop']],fx:[['stars',0,5]],tx:[[0,5,'Christmas lights since 1952 🎄','1952年から続く\nクリスマスイルミ 🎄','big',.19]],sx:[[0,'bells']]},
 {d:6,bg:'x_gold',tr:'cut',cam:[1.15,1.25,.5,.45,.5,.45],a:[['pooping_parent_1',.5,.9,.44,'talk']],tx:[[0,6,'📍 Candy Cane Lane · Lubao Ave\n+ Oxnard St','📍 キャンディケーンレーン（ルバオ通り＋オクスナード通り）','loc',.2,{s:.82}],[1.4,6,'Woodland Hills · across from Pierce College','ウッドランドヒルズ・ピアスカレッジの向かい','tag',.32,{s:.9}]],sx:[[0,'pop'],[1.4,'ding']]},
 {d:6,bg:'la_lights',tr:'slide',a:[['bbean_1',.5,.86,.3,'wiggle']],fx:[['sparkle',0,6,{x:.5,y:.35,r:.3}]],tx:[[0,6,'about 8 square blocks, decorated by the neighbors','約8ブロック、ご近所さんが飾り付け','tag',.2,{s:.9}],[1.4,6,'no organizer, no website: they just keep going','主催者もサイトもなし：みんなの善意で続く','tag',.32,{s:.88}]],sx:[[0,'chime'],[1.4,'ding']]},
 {d:6,bg:N2,dots:0,tr:'slide',a:[['p_car',.5,.66,.2,'bob',{sh:0}]],tx:[[0,6,'roughly 6–10 pm · into early January','だいたい18〜22時・1月上旬まで','tag',.2],[1.4,6,'drive slowly with headlights dimmed, or park + walk','ヘッドライトを暗くして徐行、または停めて歩く','tag',.32,{s:.85}]],sx:[[0,'tick'],[1.4,'pop']]},
 {d:5,bg:'x_gold',tr:'zoom',a:[['pooping_parent_2',.4,.9,.44,'hop'],['bbean_1',.74,.84,.24,'wiggle']],fx:[['hearts',0,5,{x:.6,y:.45,n:6}]],tx:[[0,5,'pack out your trash, keep it going 💛','ゴミは持ち帰って、ずっと続けよう 💛','big',.19]],sx:[[0,'aww']]}
]}
);
})();
