// LANZA Card Fighters — Complete 108-Card Database, 6 Venues, 24 Rivals, Shop & Starters
export const BUILD_VER = "v2.0.0";

// Compact card tuple builder:
// [id, name, nameJa, faction, rarity, bp, sp, sym, backups, abType, abName, abNameJa, abDesc, abDescJa, abCode]
// abType: "enter" (▲), "active" (●), "auto" (■), "none"
// For ACTION cards: bp=0, sp=SP cost (0..10), sym="", backups=[], abType="action"
const RAW_CARDS = [
  // === LANZA FIGHTERS (42) ===
  ["l_pinco_striker","Pinco Striker","ピンコ・ストライカー","LANZA","A",700,3,"A",["A","B","C"],"enter","Pink Upper","ピンクアッパー","Deal 300 dmg to a rival ring fighter.","相手のリング1体に300ダメージ。","dmg_foe_300"],
  ["l_pinco_hurricane","Hurricane Pinco","ハリケーン・ピンコ","LANZA","A",600,2,"A",["A","B","D"],"active","Wind Kick","ウィンドキック","Deal 300 dmg to rival HP.","相手のHPに300ダメージ。","dmg_hp_300"],
  ["l_pinco_champion","Grand Champ Pinco","王者ピンコ","LANZA","S",900,4,"A",["A","B","C"],"enter","Champ Aura","王者の気迫","All your ring fighters gain +200 BP.","味方リング全員BP+200。","buff_all_200"],
  ["l_baby_pinco","Baby Pinco","ベイビー・ピンコ","LANZA","C",400,2,"B",["A","B"],"enter","Cute Cheer","キュート応援","Restore +300 to your HP.","自分のHPを300回復。","heal_hp_300"],
  ["l_pooh_sunny","Sunny Pooh","サニー・プー","LANZA","B",500,3,"B",["A","B","E"],"enter","Warm Smile","スマイル回復","Restore +400 to your HP.","自分のHPを400回復。","heal_hp_400"],
  ["l_pooh_brawler","Arcade Pooh","アーケード・プー","LANZA","B",600,2,"B",["A","B","C"],"none","","","Upbeat arcade brawler with high spirit.","明るい拳で戦うアーケードファイター。",""],
  ["l_pooh_superstar","Superstar Pooh","スーパースター・プー","LANZA","A",700,3,"B",["A","B","E"],"active","Star Boost","スターブースト","Gain +3 SP immediately.","SPを+3獲得する。","gain_sp_3"],
  ["l_pooh_honeyguard","Honey Guard Pooh","ハニーガード・プー","LANZA","A",600,3,"E",["B","E","F"],"auto","Honey Shield","ハニーシールド","Takes 200 less combat damage when blocking.","ブロック時の被ダメージ-200。","guard_200"],
  ["l_pooh_legend","Golden Legend Pooh","黄金伝説プー","LANZA","S",800,5,"B",["A","B","E"],"enter","Golden Blessing","黄金の祝福","Restore +600 HP and draw 1 card.","HPを600回復し1枚ドロー。","heal_600_draw"],

  ["l_bean_karate","Karate Mr Bean","空手ミスター・ビーン","LANZA","B",600,2,"C",["A","C","D"],"enter","Pod Kick","ポッドキック","Deal 200 dmg to a rival ring fighter.","相手のリング1体に200ダメージ。","dmg_foe_200"],
  ["l_bean_samurai","Ronin Mr Bean","浪人ミスター・ビーン","LANZA","A",800,3,"C",["A","C","F"],"auto","Petal Edge","桜吹雪の刃","Deals +200 bonus BP when attacking.","攻撃時BP+200。","atk_200"],
  ["l_bean_cyber","Cyber Mr Bean","サイバー・ミスター・ビーン","LANZA","A",700,3,"C",["C","D","F"],"active","Volt Scan","ボルトスキャン","Freeze 1 unfrozen rival ring fighter.","相手のリング1体をフリーズ。","freeze_foe_1"],
  ["l_bbean_rookie","Baby Bean","ベイビー・ビーン","LANZA","D",300,3,"C",["B","C"],"enter","Tiny Spark","ちびスパーク","Gain +2 extra SP on entry.","登場時SP+2。","gain_sp_2"],
  ["l_bbean_turbo","Turbo Baby Bean","ターボ・ベイビー・ビーン","LANZA","B",500,2,"C",["B","C","D"],"enter","Turbo Rush","ターボラッシュ","Enters unfrozen! Can attack right away.","フリーズせず登場！即攻撃可能。","rush"],
  ["l_asmon_brawler","Asmon the Baldless","アズモン・ブロウラー","LANZA","A",800,3,"D",["A","D","F"],"enter","Crimson Roar","紅蓮の咆哮","Gain +200 BP if rival has more HP.","相手よりHPが低いとBP+200。","underdog_200"],
  ["l_asmon_greatsword","Greatsword Asmon","大剣アズモン","LANZA","S",1000,4,"D",["A","D","F"],"enter","Titan Cleave","タイタン斬り","Deal 400 dmg to the strongest rival fighter.","最強の相手ファイターに400ダメージ。","dmg_strongest_400"],
  ["l_asmon_overlord","Raid Boss Asmon","レイドボス・アズモン","LANZA","S",1100,2,"D",["D","F"],"auto","Raid Armor","レイドアーマー","Cannot be frozen by rival abilities.","相手の能力でフリーズしない。","unfreezable"],
  ["l_asmon_sensei","Sensei Asmon","師範アズモン","LANZA","A",600,4,"D",["A","B","D"],"active","Spirit Lesson","精神指南","Draw 1 card from your deck.","デッキから1枚ドロー。","draw_1"],

  ["l_kaise_striker","Kaise Flash","カイセ・フラッシュ","LANZA","A",700,3,"E",["A","D","E"],"enter","Silver Kick","シルバーキック","Enters unfrozen! Ready for instant strike.","フリーズせず登場！即行動可能。","rush"],
  ["l_kaise_tactician","Tactician Kaise","軍師カイセ","LANZA","A",500,4,"E",["B","D","E"],"enter","Card Vision","カードビジョン","Draw 2 cards immediately.","デッキから2枚ドロー。","draw_2"],
  ["l_kaise_valkyrie","Starlight Kaise","星光カイセ","LANZA","S",800,4,"E",["A","D","E"],"active","Moonlight Slash","月光斬","Deal 400 dmg to a rival fighter & heal 200 HP.","相手1体に400ダメージ＆HP200回復。","dmg_400_heal_200"],
  ["l_mogu_ambush","Mogu Mogu","モグモグ","LANZA","C",400,2,"F",["C","E","F"],"enter","Mound Pop","モグラ奇襲","Deal 200 dmg directly to rival HP.","相手HPに200ダメージ。","dmg_hp_200"],
  ["l_mogu_quake","Quake Mogu Mogu","震撃モグモグ","LANZA","B",600,3,"F",["C","E","F"],"enter","Mound Quake","土山クエイク","Deal 200 dmg to ALL rival ring fighters.","相手リング全員に200ダメージ。","aoe_foe_200"],
  ["l_mogu_fortress","Iron Mound Mogu","鉄壁土山モグ","LANZA","A",700,3,"F",["B","E","F"],"auto","Crystal Mound","水晶の土山","Takes 200 less combat damage when blocking.","ブロック時の被ダメージ-200。","guard_200"],
  ["l_kermit_zen","Zen Kermit","禅カーミット","LANZA","B",500,4,"E",["B","E"],"active","Zen Calm","禅の心","Heal +300 BP to all your ring fighters.","味方リング全員のBPを300回復。","heal_all_bp_300"],
  ["l_dark_kermit","Dark Kermit","ダーク・カーミット","LANZA","A",800,3,"F",["D","F"],"enter","Dark Whisper","闇の囁き","Drain 3 SP from your rival.","相手のSPを3奪う。","drain_sp_3"],
  ["l_dark_kermit_ex","Shadow Lord Kermit","影王カーミット","LANZA","S",900,4,"F",["D","F"],"active","Twin Shadow","双影刃","Deal 500 dmg to a rival ring fighter.","相手のリング1体に500ダメージ。","dmg_foe_500"],

  ["l_pooping_dandy","Mr Pooping","ミスター・プーピング","LANZA","B",600,3,"B",["B","E"],"enter","Grand Entrance","華麗なる登場","Gain +2 SP and restore +200 HP.","SP+2、HP+200回復。","sp2_heal200"],
  ["l_pooping_prof","Professor Pooping","プーピング教授","LANZA","A",600,4,"E",["B","E","F"],"active","Neon Tonic","ネオン秘薬","Boost another ally fighter by +300 BP.","味方1体のBPを+300強化。","buff_ally_300"],
  ["l_pooping_king","Emperor Pooping","皇帝プーピング","LANZA","S",900,4,"B",["A","B","E"],"enter","Royal Decree","皇帝の勅命","Deal 300 dmg to all rival fighters & gain 2 SP.","相手全員に300ダメージ＆SP+2。","aoe_300_sp2"],
  ["l_bronny_dunk","Bronny Skyjam","ブロニー・スカイジャム","LANZA","A",800,3,"A",["A","C","D"],"enter","Blaze Dunk","ブレイズダンク","Deal 300 dmg directly to rival HP.","相手HPに300ダメージ。","dmg_hp_300"],
  ["l_bronny_clutch","Clutch Bronny","クラッチ・ブロニー","LANZA","B",600,3,"A",["A","B","C"],"auto","Clutch Time","クラッチタイム","Deals +200 bonus BP when attacking.","攻撃時BP+200。","atk_200"],
  ["l_bronny_mvp","MVP Bronny","MVPブロニー","LANZA","S",900,4,"A",["A","B","D"],"enter","Championship","王者の栄冠","Enters unfrozen and gains +200 BP!","フリーズせず登場しBP+200！","rush_buff_200"],
  ["l_honey_knight","Honeyvale Knight","ハニーベール騎士","LANZA","B",700,2,"E",["A","E"],"none","","","Sworn guardian of Honeyvale Arcade.","ハニーベールを守る正義の騎士。",""],
  ["l_venice_skater","Venice Skater Kai","ベニス・スケーター・カイ","LANZA","C",500,2,"C",["A","C"],"enter","Board Flip","ボードフリップ","Enters unfrozen!","フリーズせず登場！","rush"],
  ["l_sawtelle_chef","Ramen Master Kenji","ラーメン師範ケンジ","LANZA","B",600,3,"B",["B","C"],"enter","Hot Broth","熱々スープ","Restore +400 HP to your player HP.","自分のHPを400回復。","heal_hp_400"],

  ["l_arcade_hana","Arcade Queen Hana","アーケード女王ハナ","LANZA","A",600,4,"B",["A","B","C"],"enter","1CC Combo","ワンコイン連撃","Draw 1 card & gain +2 SP.","1枚ドロー＆SP+2。","draw1_sp2"],
  ["l_pixel_bot","Lanza-Bot 99","ランザボット99","LANZA","C",600,2,"F",["C","F"],"none","","","Sturdy retro-modern arcade battle mech.","頑丈なレトロモダン・バトルメカ。",""],
  ["l_beach_lifeguard","Surf Striker Leo","サーフ・レオ","LANZA","D",400,2,"C",["A","C"],"none","","","Fast coastal fighter riding hydro waves.","波を操る海辺のファイター。",""],
  ["l_dj_pulse","DJ Pulse","DJパルス","LANZA","C",400,3,"D",["B","D"],"enter","Bass Drop","ベースドロップ","Reduce 1 rival fighter's BP by 300.","相手1体のBPを-300。","dmg_foe_300"],
  ["l_shiba_sensei","Shiba Sensei","柴犬師範","LANZA","B",700,2,"A",["A","C"],"none","","","Disciplined martial arts shiba master.","礼儀正しき熱血の柴犬武道家。",""],
  ["l_star_biker","Starline Biker Rei","スターライン・レイ","LANZA","C",500,2,"D",["A","D"],"enter","Wrench Toss","レンチ投げ","Deal 200 dmg to a rival fighter.","相手1体に200ダメージ。","dmg_foe_200"],

  // === NEON FIGHTERS (42) ===
  ["n_ryuji_flame","Ryuji Blazefist","炎拳リュウジ","NEON","S",900,3,"A",["A","C","D"],"enter","Dragon Upper","昇龍炎拳","Deal 400 dmg to a rival ring fighter.","相手のリング1体に400ダメージ。","dmg_foe_400"],
  ["n_kuro_blade","Kurogane Blade","黒鉄クロガネ","NEON","S",800,4,"D",["A","D","F"],"enter","Violet Slash","紫電抜刀","Enters unfrozen! Ready to slash.","フリーズせず登場！即攻撃可能。","rush"],
  ["n_viper_kick","Crimson Viper Mei","紅蓮メイ","NEON","A",700,3,"C",["A","C","E"],"active","Flame Heel","炎踵落とし","Deal 300 dmg to a rival fighter.","相手1体に300ダメージ。","dmg_foe_300"],

  ["n_raiden_volt","Volt Striker Jin","雷撃ジン","NEON","A",700,3,"D",["A","D"],"enter","Arc Jolt","雷撃ショック","Freeze 1 unfrozen rival ring fighter.","相手リング1体をフリーズ。","freeze_foe_1"],
  ["n_kage_ninja","Kage Shadow","影忍者カゲ","NEON","B",600,2,"C",["C","D","F"],"enter","Kunai Ambush","苦無奇襲","Deal 200 dmg directly to rival HP.","相手HPに200ダメージ。","dmg_hp_200"],
  ["n_titan_grapple","Iron Titan Goro","鋼鉄タイタン・ゴロー","NEON","A",900,2,"F",["D","F"],"none","","","Colossal grappler with raw 900 BP.","圧倒的900BPを誇る巨漢グラップラー。",""],
  ["n_akane_shrine","Shrine Maiden Akane","巫女アカネ","NEON","A",600,4,"E",["B","E","F"],"enter","Spirit Seal","霊符封印","Restore +400 HP & gain +2 SP.","HP+400回復＆SP+2。","heal400_sp2"],
  ["n_diesel_boxer","Heavyweight Diesel","ディーゼル拳王","NEON","B",800,2,"A",["A","D"],"none","","","Thunderous street-boxing heavyweight.","一撃必殺のヘビー級ストリートボクサー。",""],
  ["n_frost_yuki","Frostbite Yuki","氷姫ユキ","NEON","A",600,3,"E",["C","E"],"active","Ice Prison","氷牢","Freeze 1 unfrozen rival ring fighter.","相手リング1体をフリーズ。","freeze_foe_1"],
  ["n_muay_tiger","Tiger Muay Chai","虎王チャイ","NEON","B",700,2,"A",["A","C"],"auto","Tiger Knee","タイガーニー","Deals +200 bonus BP when attacking.","攻撃時BP+200。","atk_200"],
  ["n_valkyrie_nova","Nova Gear 07","ノヴァギア07","NEON","A",700,3,"F",["D","F"],"enter","Plasma Twin","双プラズマ","Deal 300 dmg to a rival fighter.","相手1体に300ダメージ。","dmg_foe_300"],
  ["n_phantom_jack","Phantom Jack","怪盗ジャック","NEON","B",500,4,"B",["B","C","D"],"enter","Sleight Hand","イカサマ手品","Draw 1 card from your deck.","デッキから1枚ドロー。","draw_1"],

  ["n_sakura_brawler","School Brawler Saki","番長サキ","NEON","C",500,2,"A",["A","B"],"enter","Flying Knee","飛び膝蹴り","Enters unfrozen!","フリーズせず登場！","rush"],
  ["n_oni_kaido","Oni Warlord Kaido","鬼将カイドウ","NEON","S",1000,3,"F",["D","F"],"enter","Kanabo Smash","金棒粉砕","Deal 300 dmg to ALL rival fighters.","相手リング全員に300ダメージ。","aoe_foe_300"],
  ["n_cyber_zero","Zero-X Hunter","ゼロXハンター","NEON","A",800,3,"D",["C","D","F"],"enter","Laser Fang","レーザー牙","Deal 300 dmg to strongest rival fighter.","最強の相手ファイターに300ダメージ。","dmg_strongest_300"],
  ["n_flame_dancer","Pyro Dancer Elena","炎舞エレナ","NEON","B",600,3,"C",["B","C"],"active","Fire Spin","炎輪舞","Deal 300 dmg directly to rival HP.","相手HPに300ダメージ。","dmg_hp_300"],
  ["n_sumo_thunder","Thunder Yokozuna","雷鳴横綱","NEON","B",800,2,"F",["A","F"],"auto","Iron Stance","鉄壁の構え","Takes 200 less damage when blocking.","ブロック時被ダメージ-200。","guard_200"],
  ["n_vampire_valen","Count Valen","ヴァレン伯爵","NEON","A",700,3,"E",["D","E","F"],"active","Crimson Drain","紅の吸収","Deal 300 dmg to rival HP & heal 300 HP.","相手HPに300ダメ＆自分HP300回復。","drain_hp_300"],
  ["n_wolf_garou","Lone Wolf Garou","孤狼ガロウ","NEON","A",800,3,"A",["A","D"],"auto","Wolf Fang","狼牙","Deals +200 bonus BP when attacking.","攻撃時BP+200。","atk_200"],
  ["n_mecha_rex","Mecha-Rex Unit","メカレックス","NEON","A",900,2,"F",["D","F"],"enter","Missile Salvo","ミサイル一斉射","Deal 200 dmg to ALL rival fighters.","相手全員に200ダメージ。","aoe_foe_200"],
  ["n_witch_morgana","Hex Queen Morgana","妖姫モルガナ","NEON","S",700,5,"E",["B","E","F"],"enter","Arcane Chains","魔鎖","Drain 3 SP & freeze 1 rival fighter.","相手SP3奪取＆1体フリーズ。","drain3_freeze1"],

  ["n_drunken_master","Master Bao","酔拳師バオ","NEON","B",500,4,"B",["A","B","E"],"active","Jade Sip","翡翠の秘酒","Restore +400 to your HP.","自分のHPを400回復。","heal_hp_400"],
  ["n_punk_riko","Riot Punk Riko","パンク・リコ","NEON","C",500,3,"D",["C","D"],"enter","Power Chord","パワーコード","All your ring fighters gain +100 BP.","味方全員BP+100。","buff_all_100"],
  ["n_blade_dancer","Twin-Blade Sora","双剣ソラ","NEON","B",600,3,"C",["A","C"],"enter","Gale Leap","疾風跳躍","Enters unfrozen!","フリーズせず登場！","rush"],
  ["n_golem_magma","Magma Golem Vex","溶岩魔人ヴェクス","NEON","C",700,1,"F",["F"],"none","","","Heavy molten brute with 700 BP.","高BPを誇る溶岩の巨兵。",""],
  ["n_agent_k","Agent K-99","エージェントK-99","NEON","B",600,3,"D",["D","F"],"active","Snipe Shot","精密射撃","Deal 300 dmg to a rival fighter.","相手1体に300ダメージ。","dmg_foe_300"],
  ["n_serpent_fang","Serpent Fang Li","蛇拳リー","NEON","C",500,2,"C",["C","E"],"enter","Venom Strike","毒蛇掌","Deal 300 dmg to a rival fighter.","相手1体に300ダメージ。","dmg_foe_300"],
  ["n_angel_seraph","Cyber Seraph","サイバー・セラフ","NEON","S",800,5,"E",["B","E"],"enter","Holy Spear","聖光の槍","Restore +500 HP & boost allies +200 BP.","HP+500回復＆味方全員BP+200。","heal500_buff200"],
  ["n_pirate_kidd","Sky Pirate Kidd","空賊キッド","NEON","C",500,3,"B",["B","D"],"enter","Cannon Blast","キャノン砲","Deal 200 dmg directly to rival HP.","相手HPに200ダメージ。","dmg_hp_200"],
  ["n_ice_bear","Polar Bruiser Kuma","氷熊クマ","NEON","D",600,1,"F",["A","F"],"none","","","Fierce frost-fisted polar bruiser.","氷の拳を振るう極地の猛獣。",""],

  ["n_shogun_blood","Crimson Shogun","紅蓮将軍","NEON","S",1000,3,"F",["A","D","F"],"auto","Warlord Might","将軍の威光","Deals +200 bonus BP when attacking.","攻撃時BP+200。","atk_200"],
  ["n_neo_ryuji","Awakened Ryuji","覚醒リュウジ","NEON","S",1100,4,"A",["A","C","D"],"enter","Inferno Burst","紅蓮爆裂","Deal 500 dmg to a rival fighter!","相手1体に500ダメージ！","dmg_foe_500"],
  ["n_eclipse_kuro","Eclipse Kurogane","蝕月クロガネ","NEON","S",900,4,"D",["A","D","F"],"enter","Eclipse Arc","蝕月斬","Enters unfrozen & deals 300 dmg to rival HP.","即行動可能＆相手HPに300ダメ。","rush_hp_300"],
  ["n_empress_nyx","Empress Nyx","女帝ニクス","NEON","S",800,5,"E",["D","E","F"],"active","Volt Throne","雷帝の玉座","Deal 300 dmg to ALL rival fighters.","相手リング全員に300ダメージ。","aoe_foe_300"],
  ["n_omega_boss","Omega Overlord","オメガ覇王","NEON","S",1200,4,"F",["A","D","F"],"enter","Omega Impact","オメガ衝撃","Deal 400 dmg to rival HP & +200 BP to allies.","相手HP400ダメ＆味方BP+200。","omega_entry"],
  ["n_cyber_dragon","Neon Wyrm RX","ネオン竜RX","NEON","S",1000,3,"F",["D","F"],"active","Plasma Breath","プラズマブレス","Deal 400 dmg to a rival ring fighter.","相手1体に400ダメージ。","dmg_foe_400"],
  ["n_twin_fury","Twin Fury K&R","双刃K&R","NEON","A",700,3,"C",["A","C","D"],"enter","Dual Strike","双連撃","Enters unfrozen & gain +2 SP!","即行動可能＆SP+2！","rush_sp2"],
  ["n_golden_mask","Golden Mask","黄金マスク","NEON","A",800,3,"A",["A","B"],"enter","Meteor Elbow","メテオエルボー","Deal 300 dmg to a rival fighter.","相手1体に300ダメージ。","dmg_foe_300"],
  ["n_zero_boss","Arcade God X","アーケード神X","NEON","S",1100,5,"E",["A","B","C","D","E","F"],"enter","Prismatic Nova","虹光ノヴァ","Draw 2 cards & deal 300 dmg to all foes.","2枚ドロー＆相手全員に300ダメ。","nova_entry"],

  ["n_bouncer_tank","Club Bouncer Tank","用心棒タンク","NEON","D",500,2,"F",["D","F"],"none","","","Tough neon-alley bouncer.","ネオン街の頼れる用心棒。",""],
  ["n_cat_thief","Alley Cat Nyx","怪盗キャット","NEON","D",400,2,"C",["B","C"],"enter","Roof Dash","屋根ダッシュ","Gain +2 SP on entry.","登場時SP+2。","gain_sp_2"],
  ["n_clock_mage","Chrono Duelist","時空術師","NEON","C",400,4,"E",["B","E"],"enter","Time Winding","時間操作","Draw 1 card from your deck.","デッキから1枚ドロー。","draw_1"],

  // === ACTION CARDS (24) ===
  ["a_double_impact","Double Impact","ダブルインパクト","ACTION","B",0,3,"",[],"action","Double Impact","ダブルインパクト","Deal 500 dmg to the strongest rival fighter.","最強の相手ファイターに500ダメージ。","act_dmg_500"],
  ["a_power_surge","Power Surge","パワーサージ","ACTION","C",0,2,"",[],"action","Power Surge","パワーサージ","All your ring fighters gain +300 BP.","味方リング全員BP+300。","act_buff_all_300"],
  ["a_flash_freeze","Flash Freeze","フラッシュフリーズ","ACTION","B",0,3,"",[],"action","Flash Freeze","フラッシュフリーズ","Freeze ALL rival ring fighters!","相手リング全員をフリーズ！","act_freeze_all"],
  ["a_med_kit","Arcade Med Kit","回復キット","ACTION","C",0,2,"",[],"action","Med Kit","回復キット","Restore +600 to your player HP.","自分のHPを600回復。","act_heal_600"],
  ["a_spirit_charge","Spirit Charge","スピリットチャージ","ACTION","C",0,0,"",[],"action","Spirit Charge","スピリットチャージ","Gain +4 SP immediately! (0 SP cost)","即座にSP+4獲得！(コスト0)","act_sp_4"],
  ["a_overdrive","Overdrive Unite","オーバードライブ","ACTION","S",0,2,"",[],"action","Overdrive","オーバードライブ","This turn, United Attacks cost 0 SP!","このターン合体攻撃のSPコストが0！","act_free_unite"],

  ["a_ring_quake","Ring Quake","リングクエイク","ACTION","A",0,5,"",[],"action","Ring Quake","リングクエイク","Deal 400 dmg to ALL rival ring fighters!","相手リング全員に400ダメージ！","act_aoe_400"],
  ["a_shadow_step","Shadow Step","シャドウステップ","ACTION","B",0,2,"",[],"action","Shadow Step","シャドウステップ","Unfreeze ALL your ring fighters!","味方リング全員のフリーズ解除！","act_unfreeze_all"],
  ["a_guard_crush","Guard Crush","ガードクラッシュ","ACTION","A",0,4,"",[],"action","Guard Crush","ガードクラッシュ","KO 1 rival ring fighter with 700 BP or less.","BP700以下の相手ファイター1体をKO。","act_ko_700"],
  ["a_card_search","Deck Tutor","デッキサーチ","ACTION","A",0,3,"",[],"action","Deck Tutor","デッキサーチ","Draw 2 cards from your deck.","デッキから2枚ドロー。","act_draw_2"],
  ["a_revive_ko","Second Wind","セカンドウィンド","ACTION","A",0,4,"",[],"action","Second Wind","セカンドウィンド","Return the strongest KO'd fighter from discard to hand.","墓地から最強のファイターを手札に回収。","act_revive"],
  ["a_sp_drain","Spirit Siphon","スピリット吸収","ACTION","B",0,2,"",[],"action","Spirit Siphon","スピリット吸収","Steal 4 SP from your rival.","相手からSPを4奪う。","act_steal_4"],
  ["a_backup_boost","Backup Overclock","バックアップ過負荷","ACTION","B",0,3,"",[],"action","Overclock","過負荷強化","Give your strongest ring fighter +500 BP!","最強の味方ファイターにBP+500！","act_buff_best_500"],
  ["a_counter_break","Counter Break","カウンターブレイク","ACTION","B",0,2,"",[],"action","Counter Break","カウンターブレイク","Deal 300 dmg to rival HP & freeze 1 rival.","相手HPに300ダメ＆1体フリーズ。","act_hp300_freeze"],
  ["a_final_round","Final Round!","ファイナルラウンド！","ACTION","S",0,6,"",[],"action","Final Round","ファイナルラウンド","All your fighters gain +400 BP & unfreeze!","味方全員BP+400＆フリーズ解除！","act_final_round"],

  ["a_mirror_force","Mirror Guard","ミラーガード","ACTION","A",0,3,"",[],"action","Mirror Guard","ミラーガード","Restore +500 HP & all allies gain +200 BP.","HP500回復＆味方全員BP+200。","act_mirror"],
  ["a_coin_fever","Coin Fever","コインフィーバー","ACTION","C",0,1,"",[],"action","Coin Fever","コインフィーバー","Draw 1 card & gain +3 SP.","1枚ドロー＆SP+3。","act_draw1_sp3"],
  ["a_unfreeze_rush","Adrenaline Rush","アドレナリン","ACTION","C",0,1,"",[],"action","Adrenaline","アドレナリン","Unfreeze 1 ally & give it +200 BP.","味方1体フリーズ解除＆BP+200。","act_rush_one"],
  ["a_direct_hadou","Blazing Wave","波動ブレイズ","ACTION","A",0,5,"",[],"action","Blazing Wave","波動ブレイズ","Deal 600 dmg directly to rival HP!","相手のHPに直接600ダメージ！","act_hp_600"],
  ["a_curse_seal","Ability Seal","能力封印","ACTION","B",0,3,"",[],"action","Ability Seal","能力封印","Reduce ALL rival fighters' BP by 300.","相手全員のBPを-300。","act_aoe_300"],
  ["a_all_out","All-Out Clash","全力激突","ACTION","S",0,7,"",[],"action","All-Out Clash","全力激突","Deal 600 dmg to ALL rival fighters!","相手リング全員に600ダメージ！","act_aoe_600"],
  ["a_healing_ramen","Lucky Ramen","幸運ラーメン","ACTION","B",0,3,"",[],"action","Lucky Ramen","幸運ラーメン","Restore +800 HP & draw 1 card!","HP800回復＆1枚ドロー！","act_ramen"],
  ["a_tactical_swap","Tag Switch","タッグスイッチ","ACTION","C",0,1,"",[],"action","Tag Switch","タッグスイッチ","Draw 2 cards, gain +1 SP.","2枚ドロー、SP+1。","act_tag"],
  ["a_grand_finale","Grand Finale","グランドフィナーレ","ACTION","S",0,8,"",[],"action","Grand Finale","グランドフィナーレ","Deal 900 dmg directly to rival HP!","相手HPに直接900ダメージ！","act_hp_900"],
];

export const CARDS = RAW_CARDS.map(r => ({
  id: r[0],
  name: r[1],
  nameJa: r[2],
  faction: r[3],
  rarity: r[4],
  bp: r[5],
  sp: r[6],
  sym: r[7],
  backups: r[8],
  abType: r[9],
  abName: r[10],
  abNameJa: r[11],
  abDesc: r[12],
  abDescJa: r[13],
  abCode: r[14],
  art: `art/cards/${r[0]}.webp?v=${BUILD_VER}`,
}));

export const CARD_MAP = Object.fromEntries(CARDS.map(c => [c.id, c]));

export function cardName(card, lang) {
  return lang === "ja" ? (card.nameJa || card.name) : card.name;
}
export function cardAbName(card, lang) {
  return lang === "ja" ? (card.abNameJa || card.abName) : card.abName;
}
export function cardAbDesc(card, lang) {
  return lang === "ja" ? (card.abDescJa || card.abDesc) : card.abDesc;
}

// Helper to build a valid 50-card deck from weighted card IDs (max 4 copies each)
export function makeDeckFromPool(coreIds, fallbackFaction = "LANZA") {
  const deck = [];
  const counts = {};
  const add = (id) => {
    if (!CARD_MAP[id]) return false;
    if ((counts[id] || 0) >= 4) return false;
    counts[id] = (counts[id] || 0) + 1;
    deck.push(id);
    return true;
  };
  for (const id of coreIds) {
    if (deck.length >= 50) break;
    add(id);
  }
  const pool = CARDS.filter(c => c.faction === fallbackFaction || c.faction === "ACTION");
  let guard = 0;
  while (deck.length < 50 && guard < 500) {
    add(pool[guard % pool.length].id);
    guard++;
  }
  return deck;
}

export const STARTER_LANZA = makeDeckFromPool([
  "l_pinco_striker","l_pinco_striker","l_pinco_striker",
  "l_pinco_hurricane","l_pinco_hurricane",
  "l_baby_pinco","l_baby_pinco","l_baby_pinco",
  "l_pooh_sunny","l_pooh_sunny","l_pooh_sunny",
  "l_pooh_brawler","l_pooh_brawler","l_pooh_brawler",
  "l_pooh_honeyguard","l_pooh_honeyguard",
  "l_bean_karate","l_bean_karate","l_bean_karate",
  "l_bbean_rookie","l_bbean_rookie",
  "l_bbean_turbo","l_bbean_turbo",
  "l_asmon_brawler","l_asmon_brawler",
  "l_kaise_striker","l_kaise_striker",
  "l_mogu_ambush","l_mogu_ambush","l_mogu_quake","l_mogu_quake",
  "l_kermit_zen","l_kermit_zen",
  "l_pooping_dandy","l_pooping_dandy",
  "l_bronny_dunk","l_bronny_clutch","l_bronny_clutch",
  "l_honey_knight","l_venice_skater","l_sawtelle_chef","l_shiba_sensei",
  "a_spirit_charge","a_spirit_charge",
  "a_power_surge","a_power_surge",
  "a_med_kit","a_med_kit",
  "a_double_impact","a_shadow_step"
], "LANZA");

export const STARTER_NEON = makeDeckFromPool([
  "n_ryuji_flame","n_kuro_blade",
  "n_viper_kick","n_viper_kick","n_raiden_volt","n_raiden_volt",
  "n_kage_ninja","n_kage_ninja","n_kage_ninja",
  "n_diesel_boxer","n_diesel_boxer","n_diesel_boxer",
  "n_muay_tiger","n_muay_tiger","n_muay_tiger",
  "n_phantom_jack","n_phantom_jack",
  "n_sakura_brawler","n_sakura_brawler","n_sakura_brawler",
  "n_flame_dancer","n_flame_dancer",
  "n_sumo_thunder","n_sumo_thunder",
  "n_drunken_master","n_drunken_master",
  "n_punk_riko","n_punk_riko","n_blade_dancer","n_blade_dancer",
  "n_golem_magma","n_golem_magma","n_agent_k","n_agent_k",
  "n_serpent_fang","n_serpent_fang","n_pirate_kidd","n_pirate_kidd",
  "n_bouncer_tank","n_cat_thief","n_clock_mage","n_ice_bear",
  "a_spirit_charge","a_spirit_charge",
  "a_double_impact","a_double_impact",
  "a_power_surge","a_flash_freeze",
  "a_unfreeze_rush","a_coin_fever"
], "NEON");

// 6 Iconic Venues (exact map pin coordinates matching world_map.webp!)
export const VENUES = [
  {
    id: "honeyvale",
    name: "Honeyvale Arcade",
    nameJa: "ハニーベール・アーケード",
    bg: `art/bg/honeyvale.webp?v=${BUILD_VER}`,
    pin: { x: 24, y: 15 },
    coinName: "Honey Coin",
    coinNameJa: "ハニーコイン",
    rivals: [
      { id: "r_hana", name: "Arcade Hana", nameJa: "アーケード・ハナ", title: "Rookie Regular", titleJa: "常連ルーキー", portrait: "l_arcade_hana", isBoss: false, diff: 1, rewardCoins: 180, dropCount: 3, lineEn: "Welcome to Honeyvale! Let's warm up with a friendly clash!", lineJa: "ハニーベールへようこそ！まずは腕試しデュエルだ！", winEn: "Whoa, nice combos! Take these cards!", winJa: "すごいコンボ！このカードをあげるよ！", theme: "LANZA" },
      { id: "r_kai", name: "Skater Kai", nameJa: "スケーター・カイ", title: "Speed Runner", titleJa: "スピード使い", portrait: "l_venice_skater", isBoss: false, diff: 1, rewardCoins: 200, dropCount: 3, lineEn: "Watch my rush fighters zip past your guard!", lineJa: "俺の速攻ファイターについてこられるか？", winEn: "Wiped out! You read every rush!", winJa: "やられた！完全に読まれたぜ！", theme: "LANZA" },
      { id: "r_saki", name: "Brawler Saki", nameJa: "番長サキ", title: "NEON Challenger", titleJa: "NEONの挑戦者", portrait: "n_sakura_brawler", isBoss: false, diff: 1, rewardCoins: 220, dropCount: 3, lineEn: "NEON cards hit way harder—brace yourself!", lineJa: "NEONカードの威力を見せてやる！", winEn: "Tch, you're tougher than you look!", winJa: "くっ、やるじゃないか！", theme: "NEON" },
      { id: "r_pinco_boss", name: "Champ Pinco", nameJa: "王者ピンコ", title: "Honeyvale Master", titleJa: "ハニーベール王者", portrait: "l_pinco_champion", isBoss: true, diff: 2, rewardCoins: 350, dropCount: 4, lineEn: "Show me your spirit! Beat me to earn the Honey Coin!", lineJa: "お前のスピリットを見せてみろ！勝てばハニーコインだ！", winEn: "Incredible clash! The Honey Coin is yours!", winJa: "見事な激突だ！ハニーコインを受け取れ！", theme: "LANZA" },
    ]
  },
  {
    id: "sawtelle",
    name: "Sawtelle Cyber Mall",
    nameJa: "ソーテル・サイバーモール",
    bg: `art/bg/sawtelle.webp?v=${BUILD_VER}`,
    pin: { x: 73, y: 14 },
    coinName: "Cyber Coin",
    coinNameJa: "サイバーコイン",
    rivals: [
      { id: "r_kenji", name: "Chef Kenji", nameJa: "料理長ケンジ", title: "Healing Specialist", titleJa: "回復の達人", portrait: "l_sawtelle_chef", isBoss: false, diff: 2, rewardCoins: 240, dropCount: 3, lineEn: "Order up! My Ramen & Pooh heals never run dry!", lineJa: "へいお待ち！俺の回復デッキは尽きないぜ！", winEn: "Too spicy for me! Great match!", winJa: "辛口すぎたか！いい勝負だった！", theme: "LANZA" },
      { id: "r_jack", name: "Phantom Jack", nameJa: "怪盗ジャック", title: "Card Trickster", titleJa: "カード手品師", portrait: "n_phantom_jack", isBoss: false, diff: 2, rewardCoins: 260, dropCount: 3, lineEn: "Care to guess which Action card is up my sleeve?", lineJa: "袖に隠したアクションカードを当てられるかな？", winEn: "Bravo! You saw through every trick.", winJa: "ブラボー！見事に見破られたよ。", theme: "NEON" },
      { id: "r_poop", name: "Prof. Pooping", nameJa: "プーピング教授", title: "Backup Scientist", titleJa: "バックアップ博士", portrait: "l_pooping_prof", isBoss: false, diff: 2, rewardCoins: 280, dropCount: 3, lineEn: "Witness the mathematical perfection of +300 BP Backups!", lineJa: "バックアップ+300BPの完璧な理論を見よ！", winEn: "Fascinating data! My formulas need tuning!", winJa: "興味深いデータだ！再計算が必要だな！", theme: "LANZA" },
      { id: "r_kaise_boss", name: "Tactician Kaise", nameJa: "軍師カイセ", title: "Cyber Mall Master", titleJa: "サイバーモール王者", portrait: "l_kaise_valkyrie", isBoss: true, diff: 3, rewardCoins: 450, dropCount: 4, lineEn: "I've already calculated your next three draws. Ready?", lineJa: "あなたの次の3手は計算済み。準備はいい？", winEn: "Flawless play! You've earned the Cyber Coin!", winJa: "完璧なプレイング！サイバーコインを授けます！", theme: "LANZA" },
    ]
  },
  {
    id: "venice",
    name: "Venice Boardwalk",
    nameJa: "ベニス・ボードウォーク",
    bg: `art/bg/venice.webp?v=${BUILD_VER}`,
    pin: { x: 24, y: 69 },
    coinName: "Sunset Coin",
    coinNameJa: "サンセットコイン",
    rivals: [
      { id: "r_leo", name: "Surf Leo", nameJa: "サーフ・レオ", title: "Wave Striker", titleJa: "波乗りファイター", portrait: "l_beach_lifeguard", isBoss: false, diff: 2, rewardCoins: 280, dropCount: 3, lineEn: "Catch this wave of United Attacks!", lineJa: "合体攻撃の大波に飲まれるなよ！", winEn: "Tubular match! Keep riding that streak!", winJa: "最高の試合だったぜ！", theme: "LANZA" },
      { id: "r_elena", name: "Pyro Elena", nameJa: "炎舞エレナ", title: "Direct Burn", titleJa: "バーン使い", portrait: "n_flame_dancer", isBoss: false, diff: 3, rewardCoins: 300, dropCount: 3, lineEn: "Feel the rhythm—my flames hit your HP directly!", lineJa: "リズムに乗って！炎が直接HPを焼くわ！", winEn: "What a fiery dance! Respect!", winJa: "熱いダンスだったわ！見事よ！", theme: "NEON" },
      { id: "r_mogu", name: "Quake Mogu", nameJa: "震撃モグ", title: "Mound Ambush", titleJa: "土山の伏兵", portrait: "l_mogu_quake", isBoss: false, diff: 3, rewardCoins: 320, dropCount: 3, lineEn: "From inside my mound, I'll shake your whole ring!", lineJa: "土山の中からリング全体を揺らしてやるモグ！", winEn: "Retreating deeper into the mound! Good game!", winJa: "土山の奥へ退散モグ！ナイスバトル！", theme: "LANZA" },
      { id: "r_bronny_boss", name: "MVP Bronny", nameJa: "MVPブロニー", title: "Boardwalk Master", titleJa: "ボードウォーク王者", portrait: "l_bronny_mvp", isBoss: true, diff: 3, rewardCoins: 520, dropCount: 4, lineEn: "Fourth quarter, sunset lights—time to slam dunk this duel!", lineJa: "最終クォーター、夕陽のコートでダンクを決めるぜ！", winEn: "Buzzer-beater victory! Take the Sunset Coin!", winJa: "ブザービーター勝利だ！サンセットコインを受け取れ！", theme: "LANZA" },
    ]
  },
  {
    id: "shinjuku",
    name: "Neon Shinjuku Plaza",
    nameJa: "ネオン新宿プラザ",
    bg: `art/bg/shinjuku.webp?v=${BUILD_VER}`,
    pin: { x: 49, y: 40 },
    coinName: "Neon Coin",
    coinNameJa: "ネオンコイン",
    rivals: [
      { id: "r_yuki", name: "Frost Yuki", nameJa: "氷姫ユキ", title: "Freeze Control", titleJa: "氷結コントロール", portrait: "n_frost_yuki", isBoss: false, diff: 3, rewardCoins: 350, dropCount: 3, lineEn: "Try attacking when your entire ring is frozen solid.", lineJa: "リング全員が凍りついても攻撃できるかしら？", winEn: "You melted straight through my ice...", winJa: "私の氷を打ち砕くなんて……", theme: "NEON" },
      { id: "r_darkk", name: "Dark Kermit", nameJa: "ダーク・カーミット", title: "SP Siphon", titleJa: "SP吸収の闇", portrait: "l_dark_kermit_ex", isBoss: false, diff: 3, rewardCoins: 380, dropCount: 4, lineEn: "Give in to the dark side... hand over your SP.", lineJa: "闇に堕ちよ……そのSPを寄越すがいい。", winEn: "Hmph... your light burned too bright.", winJa: "ふん……眩しすぎる光だ。", theme: "LANZA" },
      { id: "r_kuro", name: "Eclipse Kurogane", nameJa: "蝕月クロガネ", title: "Cyber Samurai", titleJa: "電脳侍", portrait: "n_eclipse_kuro", isBoss: false, diff: 4, rewardCoins: 420, dropCount: 4, lineEn: "One flash of violet steel is all it takes.", lineJa: "紫電の一閃で決める。", winEn: "A worthy blade. I acknowledge your strength.", winJa: "見事な刃だ。お前の強さを認めよう。", theme: "NEON" },
      { id: "r_ryuji_boss", name: "Awakened Ryuji", nameJa: "覚醒リュウジ", title: "Shinjuku Master", titleJa: "新宿王者", portrait: "n_neo_ryuji", isBoss: true, diff: 4, rewardCoins: 650, dropCount: 5, lineEn: "My fighting spirit burns at max! Show me your United Attack!", lineJa: "闘気が極限まで燃えている！合体攻撃で来い！", winEn: "WHAT A CLASH! The Neon Coin belongs to you!", winJa: "最高の激突だ！ネオンコインはお前のものだ！", theme: "NEON" },
    ]
  },
  {
    id: "coliseum",
    name: "Grand Coliseum Tower",
    nameJa: "大コロシアムタワー",
    bg: `art/bg/coliseum.webp?v=${BUILD_VER}`,
    pin: { x: 82, y: 39 },
    coinName: "Coliseum Coin",
    coinNameJa: "コロシアムコイン",
    rivals: [
      { id: "r_kaido", name: "Warlord Kaido", nameJa: "鬼将カイドウ", title: "Heavy Bruiser", titleJa: "剛腕の鬼将", portrait: "n_oni_kaido", isBoss: false, diff: 4, rewardCoins: 450, dropCount: 4, lineEn: "My 1000-BP monsters will crush your ring to dust!", lineJa: "1000BPの猛者どもでリングを粉砕してやる！", winEn: "Gahahaha! You actually toppled my warlords!", winJa: "ガハハハ！俺の軍団を倒すとはな！", theme: "NEON" },
      { id: "r_nyx", name: "Empress Nyx", nameJa: "女帝ニクス", title: "Lightning Queen", titleJa: "雷帝の女王", portrait: "n_empress_nyx", isBoss: false, diff: 4, rewardCoins: 480, dropCount: 4, lineEn: "Kneel before the storm of Action cards!", lineJa: "アクションカードの嵐の前にひれ伏しなさい！", winEn: "Impressive defiance. You may climb higher.", winJa: "見事な反逆ね。上へ進むがいいわ。", theme: "NEON" },
      { id: "r_pooh_legend", name: "Golden Pooh", nameJa: "黄金伝説プー", title: "LANZA Guardian", titleJa: "LANZAの守護者", portrait: "l_pooh_legend", isBoss: false, diff: 4, rewardCoins: 500, dropCount: 4, lineEn: "Hehe! Let's see if your deck can beat my Golden Legend squad!", lineJa: "へへっ！ボクの黄金伝説デッキに勝てるかな？", winEn: "Yay, that was super fun! Go win the tower!", winJa: "わーい楽しかった！タワー制覇がんばって！", theme: "LANZA" },
      { id: "r_asmon_boss", name: "Raid Boss Asmon", nameJa: "レイドボス・アズモン", title: "Coliseum Master", titleJa: "コロシアム王者", portrait: "l_asmon_overlord", isBoss: true, diff: 5, rewardCoins: 780, dropCount: 5, lineEn: "It is what it is—time to wipe your deck in Phase 3!", lineJa: "これがレイドボスの力だ！メインフェイズで決める！", winEn: "Okay, THAT was actually sick. Take the Coliseum Coin!", winJa: "いや、今のはマジで凄かった！コロシアムコインだ！", theme: "LANZA" },
    ]
  },
  {
    id: "dome",
    name: "SC Championship Dome",
    nameJa: "SCチャンピオンシップ・ドーム",
    bg: `art/bg/dome.webp?v=${BUILD_VER}`,
    pin: { x: 70, y: 74 },
    coinName: "Grand Crown Coin",
    coinNameJa: "グランド王冠コイン",
    rivals: [
      { id: "r_shogun", name: "Crimson Shogun", nameJa: "紅蓮将軍", title: "Finalist #1", titleJa: "決勝進出者1", portrait: "n_shogun_blood", isBoss: false, diff: 5, rewardCoins: 550, dropCount: 4, lineEn: "Only masters of Backup and Unite survive the Dome!", lineJa: "バックアップと合体を極めし者のみがドームを制す！", winEn: "Masterful tactics! Proceed to the finals!", winJa: "見事な戦術！決勝へ進め！", theme: "NEON" },
      { id: "r_dragon", name: "Neon Wyrm RX", nameJa: "ネオン竜RX", title: "Finalist #2", titleJa: "決勝進出者2", portrait: "n_cyber_dragon", isBoss: false, diff: 5, rewardCoins: 600, dropCount: 4, lineEn: "SYSTEM LOCKED: MAXIMUM PLASMA BP ENGAGED!", lineJa: "システムロック：最大プラズマBP起動！", winEn: "OVERLOAD... CHAMPION DETECTED!", winJa: "オーバーロード……王者を確認！", theme: "NEON" },
      { id: "r_omega", name: "Omega Overlord", nameJa: "オメガ覇王", title: "Grand Finalist", titleJa: "グランドファイナリスト", portrait: "n_omega_boss", isBoss: false, diff: 5, rewardCoins: 700, dropCount: 5, lineEn: "I am the pinnacle of NEON power. Show me everything!", lineJa: "我がNEONの頂点なり。全力をぶつけてこい！", winEn: "Unbelievable... you've surpassed even Omega!", winJa: "信じられん……オメガを超えたか！", theme: "NEON" },
      { id: "r_godx_boss", name: "Arcade God X", nameJa: "アーケード神X", title: "World Champion", titleJa: "世界チャンピオン", portrait: "n_zero_boss", isBoss: true, diff: 5, rewardCoins: 1200, dropCount: 5, lineEn: "LANZA vs NEON — The Ultimate Card Clash begins NOW!", lineJa: "LANZA vs NEON――究極のカード激突が今始まる！", winEn: "ALL HAIL THE NEW CARD FIGHTERS CHAMPION!", winJa: "新たなカードファイターズ世界王者の誕生だ！", theme: "MIX" },
    ]
  }
];

export const SHOP_PACKS = [
  { id: "pack_lanza", name: "LANZA Booster", nameJa: "LANZAブースター", desc: "5 cards — LANZA Fighters + Actions", descJa: "5枚入 — LANZAファイター＋アクション", price: 200, faction: "LANZA", minRare: "B", color: "#2563eb" },
  { id: "pack_neon", name: "NEON Booster", nameJa: "NEONブースター", desc: "5 cards — NEON Fighters + Actions", descJa: "5枚入 — NEONファイター＋アクション", price: 200, faction: "NEON", minRare: "B", color: "#dc2626" },
  { id: "pack_action", name: "Tactical Action Pack", nameJa: "戦術アクションパック", desc: "5 cards — Guaranteed 3+ Action Cards!", descJa: "5枚入 — アクションカード3枚以上確定！", price: 240, faction: "ACTION", minRare: "B", color: "#059669" },
  { id: "pack_legend", name: "S-Rank Legend Pack", nameJa: "Sランク伝説パック", desc: "5 cards — Guaranteed A/S-Rank Hero!", descJa: "5枚入 — A/Sランク確定の豪華パック！", price: 500, faction: "ALL", minRare: "A", color: "#d97706" },
];

export const FEATURED_PROMOS = [
  "l_pinco_champion", "l_asmon_greatsword", "l_pooh_legend", "l_kaise_valkyrie",
  "l_bronny_mvp", "n_neo_ryuji", "n_eclipse_kuro", "n_omega_boss", "n_zero_boss", "a_grand_finale"
];

export function buildRivalDeck(rival) {
  const diff = rival.diff || 1;
  const maxRarity = diff >= 4 ? ["S","A","B","C"] : diff >= 2 ? ["A","B","C","D"] : ["B","C","D"];
  const wantFaction = rival.theme === "MIX" ? null : rival.theme;
  const pool = CARDS.filter(c => {
    if (c.faction !== "ACTION" && wantFaction && c.faction !== wantFaction) return false;
    return maxRarity.includes(c.rarity) || c.id === rival.portrait;
  });
  const deck = [];
  const counts = {};
  const add = (id) => {
    if ((counts[id] || 0) >= 4) return false;
    counts[id] = (counts[id] || 0) + 1;
    deck.push(id);
    return true;
  };
  // Always put 2-3 copies of the rival's signature card
  add(rival.portrait); add(rival.portrait);
  if (rival.isBoss) add(rival.portrait);
  // Seed balanced fighters (~38) + actions (~12)
  const fighters = pool.filter(c => c.faction !== "ACTION");
  const actions = pool.filter(c => c.faction === "ACTION");
  let idx = 0;
  while (deck.length < 38 && idx < 400) {
    const pick = fighters[(idx * 7 + diff * 3) % fighters.length];
    if (pick) add(pick.id);
    idx++;
  }
  idx = 0;
  while (deck.length < 50 && idx < 200) {
    const pick = actions[(idx * 5 + diff) % actions.length];
    if (pick) add(pick.id);
    idx++;
  }
  let fb = 0;
  while (deck.length < 50 && fb < 500) { add(CARDS[fb % CARDS.length].id); fb++; }
  return deck;
}
