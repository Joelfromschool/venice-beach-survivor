// Aegis Cross — Complete Guardian Cross-style Game Database (45 Guardians, 10 Elements, 8 Types, 26 Skills)

export const ELEMENTS = {
  fire:      { id: "fire",      en: "Fire",      ja: "火",   color: "#f25c3b", strong: ["wind", "mecha", "undead"], weak: ["water", "earth"] },
  water:     { id: "water",     en: "Water",     ja: "水",   color: "#38a3f1", strong: ["fire", "earth"],           weak: ["lightning", "poison"] },
  earth:     { id: "earth",     en: "Earth",     ja: "土",   color: "#c8964c", strong: ["fire", "lightning", "poison"], weak: ["water", "wind"] },
  lightning: { id: "lightning", en: "Lightning", ja: "雷",   color: "#f6cf3b", strong: ["water", "mecha"],          weak: ["earth"] },
  wind:      { id: "wind",      en: "Wind",      ja: "風",   color: "#43d18d", strong: ["earth", "poison"],         weak: ["fire"] },
  poison:    { id: "poison",    en: "Poison",    ja: "毒",   color: "#9f5cf5", strong: ["water", "light"],          weak: ["earth", "wind", "mecha"] },
  undead:    { id: "undead",    en: "Undead",    ja: "死",   color: "#8a7aa8", strong: ["wind", "poison"],          weak: ["fire", "light"] },
  mecha:     { id: "mecha",     en: "Mecha",     ja: "機",   color: "#8fa8bc", strong: ["poison", "dark"],          weak: ["fire", "lightning"] },
  light:     { id: "light",     en: "Light",     ja: "光",   color: "#ffe380", strong: ["dark", "undead"],          weak: ["dark", "poison"] },
  dark:      { id: "dark",      en: "Dark",      ja: "闇",   color: "#c44be6", strong: ["light", "water"],          weak: ["light", "mecha"] },
};

export function elementMultiplier(atkElem, defElem) {
  const e = ELEMENTS[atkElem];
  if (!e) return 1.0;
  if (e.strong.includes(defElem)) return 1.28;
  if (e.weak.includes(defElem)) return 0.78;
  return 1.0;
}

// 8 Classic Guardian Types (modifying stat growth & stone caps)
export const GUARDIAN_TYPES = {
  ace:         { id: "ace",         en: "Ace",         ja: "エース",       w: 8,  mult: { hp: 1.10, mp: 1.10, atk: 1.10, def: 1.10, agi: 1.10, wis: 1.10 } },
  cool:        { id: "cool",        en: "Cool",        ja: "クール",       w: 14, mult: { hp: 1.00, mp: 1.00, atk: 1.00, def: 1.10, agi: 1.06, wis: 1.00 } },
  sexy:        { id: "sexy",        en: "Sexy",        ja: "セクシー",     w: 13, mult: { hp: 0.96, mp: 1.12, atk: 0.96, def: 0.98, agi: 1.06, wis: 1.12 } },
  chaotic:     { id: "chaotic",     en: "Chaotic",     ja: "カオティック", w: 13, mult: { hp: 0.95, mp: 1.04, atk: 1.12, def: 0.94, agi: 1.10, wis: 1.04 } },
  brave:       { id: "brave",       en: "Brave",       ja: "ブレイブ",     w: 14, mult: { hp: 1.12, mp: 0.95, atk: 1.06, def: 1.10, agi: 0.95, wis: 0.96 } },
  mighty:      { id: "mighty",      en: "Mighty",      ja: "マイティ",     w: 13, mult: { hp: 1.04, mp: 0.94, atk: 1.15, def: 1.02, agi: 0.94, wis: 0.94 } },
  fast:        { id: "fast",        en: "Fast",        ja: "ファスト",     w: 13, mult: { hp: 0.96, mp: 1.00, atk: 1.02, def: 0.96, agi: 1.16, wis: 1.00 } },
  intelligent: { id: "intelligent", en: "Intelligent", ja: "インテリ",     w: 12, mult: { hp: 0.96, mp: 1.12, atk: 0.94, def: 0.98, agi: 1.02, wis: 1.16 } },
};

export function rollGuardianType(forceGood = false) {
  const list = Object.values(GUARDIAN_TYPES);
  const pool = forceGood ? list.map(t => ({ ...t, w: t.id === "ace" ? 20 : t.w })) : list;
  const total = pool.reduce((s, t) => s + t.w, 0);
  let r = Math.random() * total;
  for (const t of pool) { r -= t.w; if (r <= 0) return t.id; }
  return "cool";
}

export const RARITY_INFO = {
  1: { stars: "★",     en: "Common",    ja: "コモン",       maxLv: 20, stoneCap: 120, sellGp: 120,  expGive: 120,  frame: "r1" },
  2: { stars: "★★",    en: "Uncommon",  ja: "アンコモン",   maxLv: 30, stoneCap: 200, sellGp: 260,  expGive: 240,  frame: "r2" },
  3: { stars: "★★★",   en: "Rare",      ja: "レア",         maxLv: 40, stoneCap: 300, sellGp: 600,  expGive: 450,  frame: "r3" },
  4: { stars: "★★★★",  en: "Super",     ja: "スーパーレア", maxLv: 50, stoneCap: 420, sellGp: 1400, expGive: 850,  frame: "r4" },
  5: { stars: "★★★★★", en: "Legendary", ja: "レジェンド",   maxLv: 60, stoneCap: 600, sellGp: 3200, expGive: 1600, frame: "r5" },
};

// 26 Authentic Guardian Cross-inspired Skills
export const SKILLS = {
  slash1:     { id: "slash1",     en: "Slash +1",       ja: "物理+1",         kind: "phys",   mp: 90,  mult: 1.25, elem: null },
  slash2:     { id: "slash2",     en: "Slash +2",       ja: "物理+2",         kind: "phys",   mp: 150, mult: 1.48, elem: null },
  slash3:     { id: "slash3",     en: "Slash +3",       ja: "物理+3",         kind: "phys",   mp: 220, mult: 1.72, elem: null },
  slash4:     { id: "slash4",     en: "Gigant Slash",   ja: "ギガントスラッシュ", kind: "phys", mp: 300, mult: 2.02, elem: null },
  quick:      { id: "quick",      en: "Quick Strike",   ja: "クイックストライク", kind: "quick", mp: 180, mult: 1.18, elem: null },
  fire2:      { id: "fire2",      en: "Crimson Flare",  ja: "紅蓮フレア",     kind: "mag",    mp: 160, mult: 1.50, elem: "fire" },
  fire4:      { id: "fire4",      en: "Solar Cataclysm",ja: "ソーラーカオス", kind: "mag",    mp: 290, mult: 2.00, elem: "fire" },
  water2:     { id: "water2",     en: "Tidal Lance",    ja: "タイダルランス", kind: "mag",    mp: 160, mult: 1.50, elem: "water" },
  water4:     { id: "water4",     en: "Abyssal Deluge", ja: "アビスデリュージ", kind: "mag",  mp: 290, mult: 2.00, elem: "water" },
  earth2:     { id: "earth2",     en: "Quake Pillar",   ja: "クエイクピラー", kind: "mag",    mp: 160, mult: 1.50, elem: "earth" },
  earth4:     { id: "earth4",     en: "Gaia Rupture",   ja: "ガイアラプチャー", kind: "mag",  mp: 290, mult: 2.00, elem: "earth" },
  bolt2:      { id: "bolt2",      en: "Thunder Lance",  ja: "サンダーランス", kind: "mag",    mp: 160, mult: 1.50, elem: "lightning" },
  bolt4:      { id: "bolt4",      en: "Storm Sovereign",ja: "ストームソブリン", kind: "mag",  mp: 290, mult: 2.00, elem: "lightning" },
  wind2:      { id: "wind2",      en: "Gale Fang",      ja: "ゲイルファング", kind: "mag",    mp: 160, mult: 1.50, elem: "wind" },
  wind4:      { id: "wind4",      en: "Tempest Vortex", ja: "テンペスト渦",   kind: "mag",    mp: 290, mult: 2.00, elem: "wind" },
  poison2:    { id: "poison2",    en: "Venom Mist",     ja: "ヴェノムミスト", kind: "mag",    mp: 155, mult: 1.48, elem: "poison" },
  undead2:    { id: "undead2",    en: "Soul Wail",      ja: "ソウルウェイル", kind: "mag",    mp: 165, mult: 1.52, elem: "undead" },
  mecha2:     { id: "mecha2",     en: "Aether Beam",    ja: "エーテルビーム", kind: "mag",    mp: 170, mult: 1.55, elem: "mecha" },
  light3:     { id: "light3",     en: "Aegis Radiance", ja: "イージスの光輝", kind: "mag",    mp: 230, mult: 1.78, elem: "light" },
  light4:     { id: "light4",     en: "Holy Judgment",  ja: "ホーリージャッジ", kind: "mag",  mp: 300, mult: 2.05, elem: "light" },
  dark3:      { id: "dark3",      en: "Eclipse Rend",   ja: "エクリプス裂撃", kind: "mag",    mp: 230, mult: 1.78, elem: "dark" },
  dark4:      { id: "dark4",      en: "Void Oblivion",  ja: "ヴォイドオブリビオン", kind: "mag", mp: 300, mult: 2.05, elem: "dark" },
  heal:       { id: "heal",       en: "Greater Heal",   ja: "グレーターヒール", kind: "heal", mp: 180, mult: 0.42, elem: "light" },
  revival:    { id: "revival",    en: "Revival",        ja: "リバイバル",     kind: "revive", mp: 200, mult: 0.55, elem: "light" },
  valor:      { id: "valor",      en: "Valor +20%",     ja: "攻撃+20%",       kind: "buff",   mp: 140, stat: "atk", mult: 1.22 },
  ironwall:   { id: "ironwall",   en: "Iron Wall +20%", ja: "防御+20%",       kind: "buff",   mp: 140, stat: "def", mult: 1.22 },
  mindcrush:  { id: "mindcrush",  en: "Mind Crush",     ja: "マインドクラッシュ", kind: "debuff", mp: 150, stat: "wis", mult: 0.78 },
  soultaker:  { id: "soultaker",  en: "Soul Taker",     ja: "ソウルテイカー", kind: "drain",  mp: 220, mult: 1.55, elem: "dark" },
  deathblow:  { id: "deathblow",  en: "Deathblow",      ja: "デスブロー",     kind: "phys",   mp: 260, mult: 1.92, elem: "dark" },
};

// 45 Collectible Guardians (18 Cast + 27 Mythic)
// Base stats represent Lv1; scaling rises smoothly up to rarity maxLv.
export const GUARDIANS = [
  // === 5★ LEGENDARIES (9) ===
  { id: "pinco_paladin",  r: 5, elem: "light",     cast: true,  en: "Paladin Pinco",          ja: "聖騎士ピンコ",
    stats: { hp: 1080, mp: 860, atk: 1040, def: 1020, agi: 960, wis: 900 }, skills: ["slash3", "light3", "revival"],
    loreEn: "Clad in silver knit-forged plate, Pinco guards the Golden Gate with unwavering feline grace.",
    loreJa: "銀の編み鎧をまとったピンコ。黄金の門を揺るぎない誇りで守り抜く聖騎士。" },
  { id: "pooh_sovereign", r: 5, elem: "light",     cast: true,  en: "Golden Sovereign Pooh",  ja: "黄金王プー",
    stats: { hp: 1140, mp: 980, atk: 900, def: 1050, agi: 840, wis: 1060 }, skills: ["light3", "heal", "light4"],
    loreEn: "Floating on gilded winged shoes, the cheerful sovereign blesses allies with warm golden light.",
    loreJa: "翼ある靴でふわりと浮かぶ陽気な黄金王。温かな光で仲間を癒やし導く。" },
  { id: "bean_emerald",   r: 5, elem: "earth",     cast: true,  en: "Emerald Knight Mr Bean", ja: "翠玉騎士ミスター・ビーン",
    stats: { hp: 1180, mp: 880, atk: 960, def: 1140, agi: 880, wis: 920 }, skills: ["ironwall", "earth4", "slash3"],
    loreEn: "Commanding twin levitating runic shields without lifting a hand, Mr Bean is an unbreakable bastion.",
    loreJa: "腕を持たずして双盾を自在に操る翠玉の騎士。その守りは決して揺るがない。" },
  { id: "asmon_ashblade", r: 5, elem: "dark",      cast: true,  en: "Ashblade Warlord Asmon", ja: "灰刃の覇王アズモン",
    stats: { hp: 1040, mp: 840, atk: 1160, def: 900, agi: 980, wis: 860 }, skills: ["valor", "slash4", "deathblow"],
    loreEn: "Wearing his legendary white tunic beneath obsidian pauldrons, he cleaves through every raid boss.",
    loreJa: "黒曜の肩鎧の下に白き衣をまとい、巨剣で幾多の強敵を両断してきた覇王。" },
  { id: "kaise_moonveil", r: 5, elem: "water",     cast: true,  en: "Moonveil Sorceress Kaise", ja: "月影の魔導師カイセ",
    stats: { hp: 940, mp: 1140, atk: 840, def: 920, agi: 1020, wis: 1160 }, skills: ["water2", "mindcrush", "water4"],
    loreEn: "Draped in moon-spun silver lounge robes, she weaves tidal frost stars across the night sky.",
    loreJa: "銀灰の魔衣をまとい、月光と氷星を操る静謐なる大魔導師。" },
  { id: "bronny_skybreaker", r: 5, elem: "fire",   cast: true,  en: "Skybreaker Bronny",      ja: "天駆けるブロニー",
    stats: { hp: 1060, mp: 900, atk: 1100, def: 940, agi: 1080, wis: 880 }, skills: ["quick", "fire4", "slash4"],
    loreEn: "Soaring high in royal purple-and-gold plate, Bronny dunks blazing solar orbs onto the battlefield.",
    loreJa: "紫金の鎧で空を翔け、燃え盛る太陽球を敵陣へ叩き込む英雄。" },
  { id: "ignis_wyrm",     r: 5, elem: "fire",      cast: false, en: "Ignis Wyrm Sovereign",   ja: "紅蓮竜イグニス",
    stats: { hp: 1160, mp: 920, atk: 1140, def: 1000, agi: 860, wis: 940 }, skills: ["fire2", "valor", "fire4"],
    loreEn: "An ancient volcano dragon whose molten wings turn obsidian peaks into rivers of gold.",
    loreJa: "溶岩の翼を広げ、黒曜の峰を黄金の炎で焼き尽くす古の火竜王。" },
  { id: "valkyrie_seraph", r: 5, elem: "light",    cast: false, en: "Aurelia the Valkyrie",   ja: "戦乙女アウレリア",
    stats: { hp: 1020, mp: 980, atk: 1060, def: 960, agi: 1100, wis: 1000 }, skills: ["quick", "light4", "revival"],
    loreEn: "Descending from sunlit clouds, she chooses the boldest Tamers for eternal glory.",
    loreJa: "白銀の翼で天より舞い降り、誇り高きテイマーに勝利をもたらす戦乙女。" },
  { id: "leviathan_abyss", r: 5, elem: "water",    cast: false, en: "Abyssal Leviathan",      ja: "深淵リヴァイアサン",
    stats: { hp: 1120, mp: 1060, atk: 980, def: 980, agi: 920, wis: 1100 }, skills: ["water2", "water4", "soultaker"],
    loreEn: "Carved with glowing deep-sea runes, this coiled serpent rules the forgotten trenches.",
    loreJa: "深海の蒼きルーンを身に刻み、嵐の海を統べる伝説の海竜。" },

  // === 4★ SUPER RARES (12) ===
  { id: "pinco_eclipse",  r: 4, elem: "dark",      cast: true,  en: "Eclipse Knight Pinco",   ja: "月蝕騎士ピンコ",
    stats: { hp: 860, mp: 740, atk: 940, def: 780, agi: 960, wis: 740 }, skills: ["quick", "dark3", "slash3"],
    loreEn: "Under an eclipsed moon, Pinco draws twin silver blades to strike before foes can blink.",
    loreJa: "月蝕の夜、双剣を閃かせて敵より先に斬り込む影のピンコ。" },
  { id: "pooh_merchant",  r: 4, elem: "fire",      cast: true,  en: "Grand Merchant Pooh",    ja: "豪商プー",
    stats: { hp: 920, mp: 840, atk: 800, def: 860, agi: 780, wis: 920 }, skills: ["fire2", "heal", "valor"],
    loreEn: "Running the finest gilded bazaar in the realm, Pooh guards his treasure pouch with a joyful grin.",
    loreJa: "王国一の黄金商会を営むプー。満面の笑みで財宝と仲間を守る。" },
  { id: "bbean_sprite",   r: 4, elem: "wind",      cast: true,  en: "Radiant Sprite Baby Bean", ja: "光妖精ベビービーン",
    stats: { hp: 800, mp: 960, atk: 720, def: 820, agi: 1000, wis: 960 }, skills: ["wind2", "heal", "revival"],
    loreEn: "A tiny bonneted pea pod sprite whose golden fairy wings scatter restorative pollen.",
    loreJa: "レースの帽子と黄金の羽で宙を舞い、癒やしの光粉を振りまく小さな妖精。" },
  { id: "asmon_crownless", r: 4, elem: "lightning", cast: true, en: "Crownless King Asmon",   ja: "無冠の王アズモン",
    stats: { hp: 880, mp: 820, atk: 960, def: 800, agi: 900, wis: 860 }, skills: ["bolt2", "slash3", "bolt4"],
    loreEn: "Refusing every throne, he commands crackling blue storms beneath a shattered iron crown.",
    loreJa: "玉座を拒み、砕けた鉄冠のもと蒼い雷霆を操る孤高の王。" },
  { id: "kaise_frostweaver", r: 4, elem: "wind",   cast: true,  en: "Frostweaver Kaise",      ja: "氷織りのカイセ",
    stats: { hp: 820, mp: 940, atk: 740, def: 800, agi: 940, wis: 980 }, skills: ["wind2", "mindcrush", "wind4"],
    loreEn: "Cloaked in snow-trimmed grey wool, she summons crystalline blizzards with a whisper.",
    loreJa: "雪の結晶をまとった灰色のローブで、静かに吹雪を織り上げる魔導師。" },
  { id: "pooping_archduke", r: 4, elem: "poison",  cast: true,  en: "Archduke Pooping",       ja: "大公ミスター・プーピング",
    stats: { hp: 880, mp: 920, atk: 780, def: 840, agi: 820, wis: 960 }, skills: ["poison2", "mindcrush", "soultaker"],
    loreEn: "Adjusting his golden monocle, the eccentric Archduke brews emerald curses of peerless potency.",
    loreJa: "黄金の片眼鏡を光らせ、翠の秘術を操る誇り高き大公。" },
  { id: "dkermit_shadow", r: 4, elem: "dark",      cast: true,  en: "Shadow Hood Dark Kermit", ja: "影頭巾ダークカーミット",
    stats: { hp: 820, mp: 800, atk: 920, def: 740, agi: 1020, wis: 840 }, skills: ["quick", "dark3", "deathblow"],
    loreEn: "Whispering wicked tactical advice from beneath a velvet hood, he strikes from total darkness.",
    loreJa: "深き頭巾の奥から不敵な策を囁き、闇より一撃を放つ暗殺者。" },
  { id: "mogu_earthshaker", r: 4, elem: "earth",   cast: true,  en: "Earthshaker Mogu Mogu",  ja: "震地モグモグ",
    stats: { hp: 980, mp: 760, atk: 900, def: 980, agi: 760, wis: 800 }, skills: ["ironwall", "earth2", "earth4"],
    loreEn: "Never leaving his rune-carved dirt mound, Mogu Mogu raises amethyst spires beneath his rivals.",
    loreJa: "ルーン刻まれし土山から決して出ることなく、紫水晶と大地を揺るがす守り手。" },
  { id: "fenrir_frost",   r: 4, elem: "water",     cast: false, en: "Rimefang Fenrir",        ja: "氷牙フェンリル",
    stats: { hp: 880, mp: 780, atk: 960, def: 820, agi: 980, wis: 800 }, skills: ["quick", "water2", "slash3"],
    loreEn: "A spectral frost wolf racing beneath the aurora, freezing shields with a single howl.",
    loreJa: "オーロラの下を疾走し、咆哮ひとつで盾を凍らせる蒼氷の魔狼。" },
  { id: "phoenix_solaris", r: 4, elem: "fire",     cast: false, en: "Solaris Phoenix",        ja: "太陽鳥フェニックス",
    stats: { hp: 860, mp: 940, atk: 840, def: 800, agi: 940, wis: 960 }, skills: ["fire2", "revival", "fire4"],
    loreEn: "Reborn from radiant embers each dawn, its wings mend fallen spirits.",
    loreJa: "暁の炎より幾度も蘇り、不滅の翼で戦場を照らす霊鳥。" },
  { id: "chronos_golem",  r: 4, elem: "mecha",     cast: false, en: "Chronos Titan",          ja: "刻の巨神クロノス",
    stats: { hp: 1020, mp: 780, atk: 940, def: 1020, agi: 700, wis: 800 }, skills: ["ironwall", "mecha2", "slash3"],
    loreEn: "An ancient bronze clockwork colossus powered by a humming cyan star-core.",
    loreJa: "蒼き星核と歯車を轟かせ、永遠の時を刻む古代機械巨神。" },
  { id: "sylph_queen",    r: 4, elem: "wind",      cast: false, en: "Tempest Queen Sylph",    ja: "疾風女王シルフ",
    stats: { hp: 800, mp: 960, atk: 760, def: 780, agi: 1000, wis: 980 }, skills: ["wind2", "heal", "wind4"],
    loreEn: "Crowned in emerald leaves, she commands mountain gales with effortless serenity.",
    loreJa: "翠の葉冠を戴き、山々の疾風を自在に操る風の精霊女王。" },
  { id: "lich_archon",    r: 4, elem: "undead",    cast: false, en: "Obsidian Archlich",      ja: "黒曜の大死霊王",
    stats: { hp: 840, mp: 980, atk: 760, def: 820, agi: 820, wis: 1020 }, skills: ["undead2", "soultaker", "dark4"],
    loreEn: "Bearing an amethyst lantern of trapped starlight, he drains life from the unwary.",
    loreJa: "紫水晶の灯火を掲げ、数多の魂を従える黒曜の死霊術師。" },
  { id: "thunder_kirin",  r: 4, elem: "lightning", cast: false, en: "Stormhorn Kirin",        ja: "雷角キリン",
    stats: { hp: 860, mp: 880, atk: 900, def: 820, agi: 1020, wis: 920 }, skills: ["quick", "bolt2", "bolt4"],
    loreEn: "A golden-scaled celestial stag whose antlers split storm clouds in two.",
    loreJa: "黄金の鱗と雷の角を持ち、雷雲を駆け抜ける伝説の神獣。" },

  // === 3★ RARES (9) ===
  { id: "kermit_oracle",  r: 3, elem: "water",     cast: true,  en: "Swamp Oracle Kermit",    ja: "湿原の賢者カーミット",
    stats: { hp: 720, mp: 780, atk: 640, def: 700, agi: 700, wis: 820 }, skills: ["water2", "heal"],
    loreEn: "Guided by a glowing blue lotus lantern, he reads destinies in misty marsh ripples.",
    loreJa: "蒼き蓮の灯火を手に、霧深き湿原で星々の運命を読み解く賢者。" },
  { id: "pooping_alchemist", r: 3, elem: "fire",   cast: true,  en: "Royal Alchemist Pooping", ja: "王宮錬金術師プーピング",
    stats: { hp: 700, mp: 760, atk: 680, def: 680, agi: 720, wis: 800 }, skills: ["fire2", "valor"],
    loreEn: "With brass goggles perched high, he concocts explosive golden elixirs for the crown.",
    loreJa: "真鍮のゴーグルを額にのせ、黄金の秘薬を調合する王宮錬金術師。" },
  { id: "bronny_solar",   r: 3, elem: "lightning", cast: true,  en: "Solar Striker Bronny",   ja: "雷槍手ブロニー",
    stats: { hp: 740, mp: 700, atk: 800, def: 700, agi: 820, wis: 680 }, skills: ["bolt2", "slash2"],
    loreEn: "Clad in scaled gold-and-violet mail, Bronny hurls lightning spears with pinpoint aim.",
    loreJa: "紫金の鱗鎧をまとい、必中の雷槍を放つ敏腕ハンター。" },
  { id: "mogu_crystal",   r: 3, elem: "water",     cast: true,  en: "Crystal Burrower Mogu",  ja: "蒼晶モグモグ",
    stats: { hp: 820, mp: 680, atk: 700, def: 820, agi: 660, wis: 720 }, skills: ["ironwall", "water2"],
    loreEn: "Cozy inside his sapphire-studded earth mound, he reflects spells with crystal facets.",
    loreJa: "蒼い結晶に覆われた土山の中から、魔法を跳ね返すモグモグ。" },
  { id: "iron_paladin",   r: 3, elem: "mecha",     cast: false, en: "Ironclad Sentinel",      ja: "鉄壁の衛士",
    stats: { hp: 800, mp: 640, atk: 760, def: 840, agi: 660, wis: 640 }, skills: ["slash2", "ironwall"],
    loreEn: "A tireless silver-armored vanguard who stands watch over ancient citadels.",
    loreJa: "白銀の甲冑と大盾で古代城塞を守り続ける不屈の衛士。" },
  { id: "venom_hydra",    r: 3, elem: "poison",    cast: false, en: "Venomspire Hydra",       ja: "毒牙ヒュドラ",
    stats: { hp: 780, mp: 720, atk: 780, def: 700, agi: 700, wis: 740 }, skills: ["poison2", "slash2"],
    loreEn: "Three emerald heads hiss in harmony, drenching ruins in luminous venom.",
    loreJa: "三つの翠頭が毒霧を吐き出し、古の遺跡を支配する魔蛇。" },
  { id: "garuda_gale",    r: 3, elem: "wind",      cast: false, en: "Galewing Garuda",        ja: "疾風ガルーダ",
    stats: { hp: 700, mp: 680, atk: 780, def: 680, agi: 860, wis: 700 }, skills: ["quick", "wind2"],
    loreEn: "Diving from sunlit peaks, this golden hawk warrior strikes faster than mountain wind.",
    loreJa: "黄金の翼で高山より急降下し、風よりも速く槍を振るう鳥人戦士。" },
  { id: "bone_drake",     r: 3, elem: "undead",    cast: false, en: "Hollowbone Drake",       ja: "骸骨竜ボーン・ドレイク",
    stats: { hp: 740, mp: 720, atk: 760, def: 720, agi: 740, wis: 740 }, skills: ["undead2", "slash2"],
    loreEn: "Teal spirit-flames burn inside its fossilized ribs as it circles moonlit crypts.",
    loreJa: "蒼白い霊火を肋骨に宿し、月夜の墓地を旋回する骨竜。" },
  { id: "stone_colossus", r: 3, elem: "earth",     cast: false, en: "Mossback Colossus",      ja: "苔岩の巨人",
    stats: { hp: 860, mp: 600, atk: 800, def: 860, agi: 580, wis: 620 }, skills: ["earth2", "ironwall"],
    loreEn: "Slumbering for centuries as a forest cliff, it awakens when trespassers disturb the glade.",
    loreJa: "森の岩壁として幾世紀も眠り、聖域を侵す者の前に立ちはだかる巨人。" },

  // === 2★ UNCOMMONS (8) ===
  { id: "ember_kitsune",  r: 2, elem: "fire",      cast: false, en: "Cinder Kitsune",         ja: "焔狐キツネ",
    stats: { hp: 560, mp: 620, atk: 540, def: 520, agi: 660, wis: 640 }, skills: ["fire2"],
    loreEn: "A five-tailed spirit fox dancing with ember wisps along twilight shrines.",
    loreJa: "夕暮れの社で五本の尾と狐火を舞わせる霊狐。" },
  { id: "coral_naiad",    r: 2, elem: "water",     cast: false, en: "Tidepool Naiad",         ja: "潮の精ナイアド",
    stats: { hp: 560, mp: 640, atk: 500, def: 540, agi: 600, wis: 660 }, skills: ["water2"],
    loreEn: "She cradles a glowing pearl shell that calms raging tides.",
    loreJa: "光る真珠貝を抱き、荒れる海流を鎮める水の精霊。" },
  { id: "spark_griffin",  r: 2, elem: "lightning", cast: false, en: "Volt Griffin",           ja: "雷翼グリフォン",
    stats: { hp: 580, mp: 560, atk: 620, def: 560, agi: 680, wis: 560 }, skills: ["bolt2"],
    loreEn: "Electric sparks crackle across its cobalt feathers whenever it takes flight.",
    loreJa: "翼をはばたかせるたび蒼い雷光を散らす猛禽獣。" },
  { id: "thorn_dryad",    r: 2, elem: "earth",     cast: false, en: "Bramble Dryad",          ja: "茨の精ドライアド",
    stats: { hp: 620, mp: 600, atk: 540, def: 620, agi: 560, wis: 600 }, skills: ["earth2"],
    loreEn: "Woven from flowering vines, she guards sunlit clearings with quiet patience.",
    loreJa: "花咲く茨を身にまとい、陽だまりの森を守る樹精。" },
  { id: "clockwork_owl",  r: 2, elem: "mecha",     cast: false, en: "Brasswork Owl",          ja: "真鍮のフクロウ",
    stats: { hp: 560, mp: 600, atk: 560, def: 600, agi: 640, wis: 620 }, skills: ["mecha2"],
    loreEn: "Crafted by royal watchmakers, its emerald lenses spot distant silhouettes in the dark.",
    loreJa: "王宮の時計師が造り上げた機械梟。翠の瞳で闇を見通す。" },
  { id: "plague_moth",    r: 2, elem: "poison",    cast: false, en: "Miasma Moth",            ja: "瘴気蛾ミアズマ",
    stats: { hp: 540, mp: 620, atk: 520, def: 520, agi: 660, wis: 640 }, skills: ["poison2"],
    loreEn: "Velvet wings scatter glowing spores above midnight mushroom groves.",
    loreJa: "夜の茸林で怪しく光る鱗粉を撒き散らす幻蛾。" },
  { id: "dawn_pegasus",   r: 2, elem: "light",     cast: false, en: "Dawnmane Pegasus",       ja: "暁翼ペガサス",
    stats: { hp: 580, mp: 600, atk: 580, def: 560, agi: 700, wis: 580 }, skills: ["slash2"],
    loreEn: "Galloping across golden morning clouds, it brings good fortune to novice hunters.",
    loreJa: "朝焼けの雲海を駆ける白き翼馬。若き狩人に幸運をもたらす。" },
  { id: "shadow_panther", r: 2, elem: "dark",      cast: false, en: "Duskstalker Lynx",       ja: "黄昏の黒豹",
    stats: { hp: 560, mp: 560, atk: 640, def: 520, agi: 700, wis: 540 }, skills: ["slash2"],
    loreEn: "A violet-eyed phantom wildcat that prowls moonlit ruins without a sound.",
    loreJa: "月下の遺跡を音もなく駆ける紫眼の幻獣。" },

  // === 1★ COMMONS (5) ===
  { id: "slime_ember",    r: 1, elem: "fire",      cast: false, en: "Cinder Slime",           ja: "マグマスライム",
    stats: { hp: 440, mp: 420, atk: 430, def: 420, agi: 440, wis: 420 }, skills: ["slash1"],
    loreEn: "A warm, bouncy magma droplet that loves curling up near campfires.",
    loreJa: "焚き火のそばで丸くなるのが好きな、ぽかぽか溶岩スライム。" },
  { id: "goblin_scout",   r: 1, elem: "dark",      cast: false, en: "Lantern Imp",            ja: "ランタンインプ",
    stats: { hp: 420, mp: 440, atk: 450, def: 400, agi: 490, wis: 430 }, skills: ["slash1"],
    loreEn: "A cheeky winged imp that swings a brass lantern to startle passing Tamers.",
    loreJa: "真鍮のランタンを揺らして旅人を驚かせるいたずら小鬼。" },
  { id: "pebble_golem",   r: 1, elem: "earth",     cast: false, en: "Pebble Sprite",          ja: "小石の精",
    stats: { hp: 480, mp: 390, atk: 440, def: 490, agi: 380, wis: 400 }, skills: ["slash1"],
    loreEn: "A cheerful stack of mossy pebbles proud of the fresh sprout on its head.",
    loreJa: "頭の新芽が自慢の、愛嬌たっぷりな苔石ゴーレム。" },
  { id: "wisp_frost",     r: 1, elem: "water",     cast: false, en: "Glacier Wisp",           ja: "氷河ウィスプ",
    stats: { hp: 410, mp: 480, atk: 400, def: 410, agi: 480, wis: 480 }, skills: ["slash1"],
    loreEn: "A shimmering orb of frost ribbons drifting silently through alpine caves.",
    loreJa: "氷の洞窟を静かに漂う、透き通った冷気の精霊球。" },
  { id: "skelly_squire",  r: 1, elem: "undead",    cast: false, en: "Rattle Squire",          ja: "見習いスケルトン",
    stats: { hp: 430, mp: 410, atk: 460, def: 440, agi: 450, wis: 400 }, skills: ["slash1"],
    loreEn: "Though his rusty helmet slips over his eyes, his knightly spirit never fades.",
    loreJa: "大きすぎる錆び兜がずり落ちても、騎士の心は忘れない見習い骸骨。" },
];

export const GUARDIAN_MAP = Object.fromEntries(GUARDIANS.map(g => [g.id, g]));

// Compute live stats for an owned card instance
export function calcCardStats(card) {
  const def = GUARDIAN_MAP[card.gid];
  const type = GUARDIAN_TYPES[card.type] || GUARDIAN_TYPES.cool;
  const rInfo = RARITY_INFO[def.r];
  const lvScale = 1 + ((card.lv - 1) / Math.max(1, rInfo.maxLv - 1)) * 0.95;
  const s = card.stones || { hp: 0, mp: 0, atk: 0, def: 0, agi: 0, wis: 0 };
  const out = {};
  for (const k of ["hp", "mp", "atk", "def", "agi", "wis"]) {
    out[k] = Math.round(def.stats[k] * type.mult[k] * lvScale) + (s[k] || 0);
  }
  out.power = Math.round((out.hp * 0.45 + out.mp * 0.35 + out.atk + out.def + out.agi + out.wis) / 4.2);
  return out;
}

export function unlockedSkills(card) {
  const def = GUARDIAN_MAP[card.gid];
  const list = [];
  if (def.skills[0]) list.push(def.skills[0]);
  if (def.skills[1] && card.lv >= 12) list.push(def.skills[1]);
  if (def.skills[2] && card.lv >= 25) list.push(def.skills[2]);
  return list;
}

export function expForLevel(lv) {
  return Math.round(140 * Math.pow(lv, 1.38));
}

// 4 Panoramic Hunting Grounds
export const HUNT_GROUNDS = [
  {
    id: "plains", bg: "art/bg/plains.webp", unlockQuest: null,
    en: "Verdant Crossing", ja: "緑風の十字路",
    descEn: "Sunlit emerald hills teeming with starter beasts and wandering heroes.",
    descJa: "陽光あふれる緑の丘。初心者に最適なハント場。",
    pool: {
      common: ["slime_ember", "goblin_scout", "pebble_golem", "wisp_frost", "skelly_squire", "dawn_pegasus", "thorn_dryad", "ember_kitsune", "coral_naiad"],
      rare:   ["kermit_oracle", "mogu_crystal", "iron_paladin", "garuda_gale", "stone_colossus", "bbean_sprite", "pooh_merchant"],
      mighty: ["pinco_paladin", "pooh_sovereign", "bean_emerald", "mogu_earthshaker", "valkyrie_seraph", "sylph_queen"],
    }
  },
  {
    id: "ruins", bg: "art/bg/sanctum.webp", unlockQuest: "q1_3",
    en: "Moonlit Sanctum", ja: "月光の聖域",
    descEn: "Gothic twilight ruins haunted by eclipse knights, sorceresses, and liches.",
    descJa: "月蝕の騎士や魔導師、死霊王が潜む蒼き古遺跡。",
    pool: {
      common: ["goblin_scout", "skelly_squire", "shadow_panther", "plague_moth", "clockwork_owl", "bone_drake", "venom_hydra"],
      rare:   ["pinco_eclipse", "dkermit_shadow", "pooping_archduke", "kaise_frostweaver", "lich_archon", "chronos_golem"],
      mighty: ["asmon_ashblade", "kaise_moonveil", "pinco_paladin", "dkermit_shadow", "lich_archon", "leviathan_abyss"],
    }
  },
  {
    id: "frost", bg: "art/bg/frostpeak.webp", unlockQuest: "q2_2",
    en: "Frostpeak Ridge", ja: "氷峰オーロラ渓谷",
    descEn: "Aurora-lit glacial canyon prowled by Rimefang Fenrir and storm legends.",
    descJa: "オーロラが煌めく氷河の渓谷。氷と雷の精鋭が集う。",
    pool: {
      common: ["wisp_frost", "coral_naiad", "spark_griffin", "clockwork_owl", "mogu_crystal", "garuda_gale"],
      rare:   ["kaise_frostweaver", "asmon_crownless", "bronny_solar", "fenrir_frost", "thunder_kirin", "bbean_sprite"],
      mighty: ["kaise_moonveil", "leviathan_abyss", "bean_emerald", "valkyrie_seraph", "fenrir_frost", "thunder_kirin"],
    }
  },
  {
    id: "caldera", bg: "art/bg/caldera.webp", unlockQuest: "q2_4",
    en: "Ember Caldera", ja: "紅蓮のカルデラ",
    descEn: "Volcanic sanctuary of elder dragons, Skybreaker Bronny, and 5★ Sovereigns.",
    descJa: "紅蓮竜や最強の★5ガーディアンが集う灼熱の聖地。",
    pool: {
      common: ["slime_ember", "ember_kitsune", "spark_griffin", "pooping_alchemist", "iron_paladin", "stone_colossus"],
      rare:   ["pooh_merchant", "asmon_crownless", "bronny_solar", "phoenix_solaris", "chronos_golem", "mogu_earthshaker"],
      mighty: ["ignis_wyrm", "bronny_skybreaker", "asmon_ashblade", "pooh_sovereign", "pinco_paladin", "phoenix_solaris"],
    }
  },
];

// 12 Chronicle Quests (3 Chapters × 4 Stages)
export const QUESTS = [
  { id: "q1_1", ch: 1, en: "1-1: Meadow Watch",      ja: "1-1：草原の見張り",     bg: "art/bg/plains.webp",  rec: 520,  gp: 400,  tix: 1, goldTix: 0, stone: "hp",  foes: [["slime_ember", 2], ["pebble_golem", 3], ["goblin_scout", 3]] },
  { id: "q1_2", ch: 1, en: "1-2: Mossy Archway",     ja: "1-2：苔むす石門",       bg: "art/bg/plains.webp",  rec: 680,  gp: 550,  tix: 1, goldTix: 0, stone: "atk", foes: [["thorn_dryad", 5], ["ember_kitsune", 6], ["dawn_pegasus", 6]] },
  { id: "q1_3", ch: 1, en: "1-3: Marsh of Lanterns", ja: "1-3：灯火の湿原",       bg: "art/bg/plains.webp",  rec: 860,  gp: 750,  tix: 2, goldTix: 0, stone: "wis", foes: [["coral_naiad", 8], ["kermit_oracle", 10], ["mogu_crystal", 11]] },
  { id: "q1_4", ch: 1, en: "1-4: Emerald Bastion",   ja: "1-4：翠玉の砦",         bg: "art/bg/plains.webp",  rec: 1080, gp: 1100, tix: 2, goldTix: 1, stone: "def", foes: [["iron_paladin", 12], ["stone_colossus", 13], ["bean_emerald", 14]] },

  { id: "q2_1", ch: 2, en: "2-1: Obsidian Steps",    ja: "2-1：黒曜の階段",       bg: "art/bg/sanctum.webp",   rec: 1260, gp: 1300, tix: 1, goldTix: 0, stone: "agi", foes: [["shadow_panther", 14], ["bone_drake", 15], ["venom_hydra", 16]] },
  { id: "q2_2", ch: 2, en: "2-2: Alchemist's Spire", ja: "2-2：錬金術師の尖塔",   bg: "art/bg/sanctum.webp",   rec: 1460, gp: 1550, tix: 2, goldTix: 0, stone: "mp",  foes: [["pooping_alchemist", 16], ["dkermit_shadow", 17], ["pooping_archduke", 18]] },
  { id: "q2_3", ch: 2, en: "2-3: Aurora Howl",       ja: "2-3：オーロラの遠吠え", bg: "art/bg/frostpeak.webp",   rec: 1680, gp: 1850, tix: 2, goldTix: 0, stone: "wis", foes: [["fenrir_frost", 19], ["kaise_frostweaver", 20], ["thunder_kirin", 21]] },
  { id: "q2_4", ch: 2, en: "2-4: Eclipse Throne",    ja: "2-4：月蝕の玉座",       bg: "art/bg/sanctum.webp",   rec: 1920, gp: 2400, tix: 2, goldTix: 1, stone: "atk", foes: [["pinco_eclipse", 22], ["lich_archon", 23], ["asmon_ashblade", 25]] },

  { id: "q3_1", ch: 3, en: "3-1: Clockwork Vault",   ja: "3-1：歯車の宝物庫",     bg: "art/bg/caldera.webp", rec: 2150, gp: 2600, tix: 2, goldTix: 0, stone: "def", foes: [["chronos_golem", 26], ["pooh_merchant", 27], ["mogu_earthshaker", 28]] },
  { id: "q3_2", ch: 3, en: "3-2: Skybreaker Trial",  ja: "3-2：天駆の試練",       bg: "art/bg/caldera.webp", rec: 2420, gp: 3000, tix: 2, goldTix: 1, stone: "agi", foes: [["asmon_crownless", 30], ["phoenix_solaris", 31], ["bronny_skybreaker", 33]] },
  { id: "q3_3", ch: 3, en: "3-3: Twin Sovereigns",   ja: "3-3：双王の審判",       bg: "art/bg/coliseum.webp", rec: 2700, gp: 3600, tix: 3, goldTix: 1, stone: "hp", foes: [["kaise_moonveil", 34], ["pooh_sovereign", 35], ["pinco_paladin", 36], ["valkyrie_seraph", 38]] },
  { id: "q3_4", ch: 3, en: "3-4: Wyrm of the Cross", ja: "3-4：封印の紅蓮竜王",   bg: "art/bg/caldera.webp", rec: 3050, gp: 5000, tix: 3, goldTix: 2, stone: "atk", foes: [["leviathan_abyss", 38], ["bean_emerald", 40], ["asmon_ashblade", 42], ["ignis_wyrm", 45]] },
];

// 6 Coliseum Arena Tiers
export const COLISEUM_TIERS = [
  { id: 0, en: "Bronze Initiate",   ja: "ブロンズ見習い",   minPts: 0,    lv: 8,  count: 4, gp: 650,  tix: 1, goldTix: 0, pool: ["slime_ember", "ember_kitsune", "dawn_pegasus", "iron_paladin", "kermit_oracle", "mogu_crystal"] },
  { id: 1, en: "Silver Squire",     ja: "シルバー従士",     minPts: 150,  lv: 16, count: 5, gp: 1000, tix: 1, goldTix: 0, pool: ["bronny_solar", "pooping_alchemist", "garuda_gale", "bone_drake", "pinco_eclipse", "bbean_sprite"] },
  { id: 2, en: "Gold Vanguard",     ja: "ゴールド先鋒",     minPts: 360,  lv: 24, count: 6, gp: 1500, tix: 2, goldTix: 0, pool: ["pooh_merchant", "asmon_crownless", "kaise_frostweaver", "fenrir_frost", "sylph_queen", "dkermit_shadow"] },
  { id: 3, en: "Crimson Champion",  ja: "紅蓮の闘士",       minPts: 650,  lv: 33, count: 7, gp: 2200, tix: 2, goldTix: 1, pool: ["mogu_earthshaker", "pooping_archduke", "chronos_golem", "phoenix_solaris", "thunder_kirin", "lich_archon", "pinco_paladin"] },
  { id: 4, en: "Eclipse Overlord",  ja: "月蝕の覇者",       minPts: 1050, lv: 42, count: 8, gp: 3200, tix: 2, goldTix: 1, pool: ["pinco_paladin", "pooh_sovereign", "bean_emerald", "asmon_ashblade", "kaise_moonveil", "bronny_skybreaker", "valkyrie_seraph", "leviathan_abyss"] },
  { id: 5, en: "Aegis Sovereign",   ja: "イージス覇王",     minPts: 1600, lv: 52, count: 10, gp: 4800, tix: 3, goldTix: 2, pool: ["pinco_paladin", "pooh_sovereign", "bean_emerald", "asmon_ashblade", "kaise_moonveil", "bronny_skybreaker", "ignis_wyrm", "valkyrie_seraph", "leviathan_abyss", "mogu_earthshaker"] },
];

// 4 Scenic Guardian Cross Step-by-Step Quest Exploration Zones
export const QUEST_ZONES = [
  {
    id: "zone_honeyvale", unlockZone: null, bg: "art/bg/plains.webp",
    en: "Honeyvale Outskirts", ja: "ハニーヴェイル辺境",
    subEn: "Emerald meadows & ancient watchtowers", jaSub: "緑の草原と古の見張り塔",
    energyCost: 3, stepMin: 18, stepMax: 24, rec: 650,
    wildPool: [["slime_ember", 3], ["pebble_golem", 4], ["goblin_scout", 4], ["ember_kitsune", 6], ["thorn_dryad", 6], ["dawn_pegasus", 7]],
    bossNameEn: "Emerald Bastion Guard", bossNameJa: "翠玉の砦の守護者",
    bossFoes: [["iron_paladin", 10], ["kermit_oracle", 11], ["bean_emerald", 13]],
    bossReward: { gp: 1200, tix: 2, goldTix: 1, card: "kermit_oracle", stone: "hp" },
    dialogues: [
      { speaker: "pinco_paladin", nameEn: "Paladin Pinco", nameJa: "聖騎士ピンコ",
        en: "The ancient Guardians are waking across Honeyvale! Keep your rifle steady and your deck ready.",
        ja: "ハニーヴェイル各地で古のガーディアンが目覚めているぞ！銃とデッキの準備を怠るな。" },
      { speaker: "pooh_sovereign", nameEn: "Golden Sovereign Pooh", nameJa: "黄金王プー",
        en: "Ho ho! Follow the sunlit path—there are shiny Magic Stones hidden behind those old ruins!",
        ja: "ホッホ！陽だまりの小道を進もう。古い遺跡の裏に魔石が隠れているよ！" },
      { speaker: "bean_emerald", nameEn: "Emerald Knight Mr Bean", nameJa: "翠玉騎士ミスター・ビーン",
        en: "No arms, no problem! My floating rune shield will test any tamer who reaches 100%!",
        ja: "腕がなくても平気さ！100%まで辿り着いたら、僕の浮遊ルーン盾と勝負だ！" }
    ]
  },
  {
    id: "zone_sanctum", unlockZone: "zone_honeyvale", bg: "art/bg/sanctum.webp",
    en: "Whispering Ruins", ja: "囁きの月光遺跡",
    subEn: "Moonlit marble arches & shadow covens", jaSub: "月光の大理石と影の聖域",
    energyCost: 4, stepMin: 17, stepMax: 23, rec: 1350,
    wildPool: [["shadow_panther", 13], ["plague_moth", 14], ["clockwork_owl", 14], ["bone_drake", 16], ["venom_hydra", 17]],
    bossNameEn: "Eclipse Throne Coven", bossNameJa: "月蝕の玉座の主",
    bossFoes: [["dkermit_shadow", 18], ["pooping_archduke", 19], ["pinco_eclipse", 21]],
    bossReward: { gp: 2100, tix: 2, goldTix: 1, card: "dkermit_shadow", stone: "wis" },
    dialogues: [
      { speaker: "kaise_moonveil", nameEn: "Moonveil Sorceress Kaise", nameJa: "月幕の魔導師カイセ",
        en: "The moonlight reflects old memories here. Watch the pools—shadow Guardians lurk beneath.",
        ja: "月光が古の記憶を映しているわ。水面の下に潜む闇のガーディアンに気をつけて。" },
      { speaker: "dkermit_shadow", nameEn: "Shadow Hood Dark Kermit", nameJa: "影頭巾ダークカーミット",
        en: "Heh... go ahead, tap Advance one more time. I dare you.",
        ja: "フフ…さあ、もう一歩進んでみろよ。面白いものを見せてやる。" },
      { speaker: "pooping_archduke", nameEn: "Archduke Pooping", nameJa: "大公ミスター・プーピング",
        en: "Splendid form, Tamer! Let us see if your cards withstand my finest emerald elixir.",
        ja: "見事な歩みだ！我が至高の翠の秘薬に君のデッキが耐えられるかな？" }
    ]
  },
  {
    id: "zone_frostpeak", unlockZone: "zone_sanctum", bg: "art/bg/frostpeak.webp",
    en: "Frostpeak Pass", ja: "氷峰の峠",
    subEn: "Frozen sapphire lake & aurora blizzards", jaSub: "凍れる蒼湖とオーロラの吹雪",
    energyCost: 4, stepMin: 16, stepMax: 22, rec: 1950,
    wildPool: [["wisp_frost", 20], ["coral_naiad", 21], ["mogu_crystal", 22], ["spark_griffin", 23], ["garuda_gale", 24]],
    bossNameEn: "Aurora Peak Wardens", bossNameJa: "氷峰の守護神獣",
    bossFoes: [["kaise_frostweaver", 25], ["fenrir_frost", 27], ["thunder_kirin", 29]],
    bossReward: { gp: 3000, tix: 3, goldTix: 1, card: "fenrir_frost", stone: "agi" },
    dialogues: [
      { speaker: "mogu_crystal", nameEn: "Crystal Burrower Mogu", nameJa: "氷晶潜りモグ",
        en: "Brrr! Good thing I never leave my cozy dirt mound! Watch out for Rimefang Fenrir ahead.",
        ja: "ぶるる！土山から出なくて大正解だモグ！この先に氷牙フェンリルがいるよ。" },
      { speaker: "asmon_crownless", nameEn: "Crownless King Asmon", nameJa: "無冠の王アスモン",
        en: "Real talk: fuse your 3★ cards and pump Agility stones before fighting the storm beasts up here.",
        ja: "いいか、上の嵐の魔獣に挑む前に★3カードを強化して素早さ魔石を積んでおけ。" }
    ]
  },
  {
    id: "zone_caldera", unlockZone: "zone_frostpeak", bg: "art/bg/caldera.webp",
    en: "Obsidian Spire", ja: "黒曜の紅蓮尖塔",
    subEn: "Molten fissures & the Wyrm Sovereign", jaSub: "溶岩の裂け目と紅蓮竜王",
    energyCost: 5, stepMin: 15, stepMax: 21, rec: 2700,
    wildPool: [["pooping_alchemist", 28], ["iron_paladin", 29], ["stone_colossus", 30], ["chronos_golem", 32], ["phoenix_solaris", 34]],
    bossNameEn: "Sovereigns of the Cross", bossNameJa: "紅蓮の覇王たち",
    bossFoes: [["bronny_skybreaker", 36], ["asmon_ashblade", 38], ["ignis_wyrm", 42]],
    bossReward: { gp: 5000, tix: 3, goldTix: 2, card: "phoenix_solaris", stone: "atk" },
    dialogues: [
      { speaker: "bronny_skybreaker", nameEn: "Skybreaker Bronny", nameJa: "天駆のブロニー",
        en: "You made it all the way to the Caldera! Show me the strength of the Guardians you hunted!",
        ja: "カルデラまで辿り着いたか！お前がハントして育てたガーディアンの力、見せてみろ！" },
      { speaker: "asmon_ashblade", nameEn: "Ashblade Warlord Asmon", nameJa: "灰剣覇王アスモン",
        en: "At the summit waits the Ignis Wyrm Sovereign. Bring your strongest 10-card deck!",
        ja: "頂上には紅蓮竜王イグニスが待つ。最強の10枚デッキで挑め！" }
    ]
  }
];
