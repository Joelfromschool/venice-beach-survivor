// Aegis Cross — Complete Guardian Cross-style Game Database (108 Guardians, 10 Elements, 8 Types, 26 Skills, 5 Event Cups)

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
  ace:         { id: "ace",         en: "Ace",         ja: "エース",       w: 7,  color: "#ffd966", mult: { hp: 1.12, mp: 1.12, atk: 1.12, def: 1.12, agi: 1.12, wis: 1.12 } },
  brave:       { id: "brave",       en: "Brave",       ja: "ブレイブ",     w: 14, color: "#ff7256", mult: { hp: 1.08, mp: 0.96, atk: 1.14, def: 1.06, agi: 0.96, wis: 0.96 } },
  fast:        { id: "fast",        en: "Fast",        ja: "ファスト",     w: 13, color: "#4de39f", mult: { hp: 0.96, mp: 1.00, atk: 1.04, def: 0.96, agi: 1.16, wis: 1.00 } },
  intelligent: { id: "intelligent", en: "Intelligent", ja: "インテリ",     w: 13, color: "#60c0ff", mult: { hp: 0.96, mp: 1.12, atk: 0.95, def: 0.98, agi: 1.02, wis: 1.16 } },
  cool:        { id: "cool",        en: "Cool",        ja: "クール",       w: 13, color: "#8fb8ff", mult: { hp: 1.02, mp: 1.02, atk: 1.00, def: 1.12, agi: 1.04, wis: 1.06 } },
  sexy:        { id: "sexy",        en: "Sexy",        ja: "セクシー",     w: 13, color: "#ff7ad9", mult: { hp: 0.98, mp: 1.10, atk: 0.98, def: 0.98, agi: 1.08, wis: 1.12 } },
  chaotic:     { id: "chaotic",     en: "Chaotic",     ja: "カオティック", w: 13, color: "#c97aff", mult: { hp: 0.95, mp: 1.04, atk: 1.13, def: 0.94, agi: 1.10, wis: 1.04 } },
  average:     { id: "average",     en: "Average",     ja: "ノーマル",     w: 14, color: "#c7d3e3", mult: { hp: 1.00, mp: 1.00, atk: 1.00, def: 1.00, agi: 1.00, wis: 1.00 } },
};

export function rollGuardianType(forceGood = false) {
  const list = Object.values(GUARDIAN_TYPES);
  const pool = forceGood ? list.map(t => ({ ...t, w: t.id === "ace" ? 20 : t.w })) : list;
  const total = pool.reduce((s, t) => s + t.w, 0);
  let r = Math.random() * total;
  for (const t of pool) { r -= t.w; if (r <= 0) return t.id; }
  return "average";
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
  { id: "pooh_merchant",  r: 4, elem: "fire",      cast: true,  en: "Grand Merchant Pooh",    ja: "はちみつ盾のプー",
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

  // === v3.0.0 EXPANSION: 63 NEW GUARDIANS (TOTAL 108) ===
  // Includes 10 EVENT exclusives (edition: "event") & 8 LIMITED exclusives (edition: "limited")

  // --- Sheet 6: Cast Legends (9) ---
  { id: "pinco_dragoon",    r: 5, elem: "wind",      cast: true,  edition: "limited", cup: "cup_lanza", en: "Dragoon Knight Pinco",    ja: "竜騎士ピンコ",
    stats: { hp: 1120, mp: 880, atk: 1200, def: 1020, agi: 1140, wis: 900 }, skills: ["quick", "wind4", "slash4"],
    loreEn: "Clad in polished silver dragoon plate, Pinco leaps above storm clouds with his emerald lance.",
    loreJa: "白銀の竜騎士鎧をまとい、蒼翠の槍で嵐を切り裂く伝説のピンコ。" },
  { id: "pooh_sunblade",    r: 5, elem: "light",     cast: true,  edition: "event",   cup: "cup_solstice", en: "Sunblade Pooh",           ja: "太陽剣のプー",
    stats: { hp: 1140, mp: 980, atk: 1100, def: 1120, agi: 920, wis: 1080 }, skills: ["heal", "light3", "light4"],
    loreEn: "Wielding a radiant honey-amber blade with a cheerful grin, Pooh warms even the darkest battlefields.",
    loreJa: "黄金の太陽剣を掲げ、優しい笑顔で闇を照らす光の守護者プー。" },
  { id: "bbean_paladin",    r: 5, elem: "light",     cast: true,  en: "Squire Paladin Baby Bean", ja: "見習い聖騎士ベビービーン",
    stats: { hp: 1060, mp: 1020, atk: 1040, def: 1080, agi: 1020, wis: 1060 }, skills: ["ironwall", "heal", "light4"],
    loreEn: "Tiny but fearless, Baby Bean charges into battle beneath a golden leaf-crest crown.",
    loreJa: "小さくとも勇敢無比。金の葉冠を輝かせ仲間を守る若き聖騎士。" },
  { id: "asmon_paladin",    r: 5, elem: "light",     cast: true,  edition: "limited", cup: "cup_lanza", en: "Grand Crusader Asmon",    ja: "大十字騎士アスモン",
    stats: { hp: 1160, mp: 920, atk: 1220, def: 1080, agi: 980, wis: 960 }, skills: ["valor", "slash4", "light4"],
    loreEn: "Even over his signature loose white V-neck, the Grand Crusader raises a greatsword of blinding dawn.",
    loreJa: "白のVネックに黄金甲冑を纏い、暁の大剣で邪悪を断つ大十字騎士。" },
  { id: "kaise_starweaver", r: 5, elem: "water",     cast: true,  en: "Starweaver Kaise",        ja: "星紡ぎカイセ",
    stats: { hp: 980, mp: 1220, atk: 880, def: 960, agi: 1040, wis: 1240 }, skills: ["water4", "revival", "light4"],
    loreEn: "From the comfort of her flowing grey shawl, Kaise weaves constellations into shimmering shields.",
    loreJa: "柔らかな灰色のショールを纏い、星々の軌跡から加護を紡ぐ星導師。" },
  { id: "mogu_volcano",     r: 5, elem: "fire",      cast: true,  en: "Magma Mound Mogu Mogu",   ja: "溶岩山モグモグ",
    stats: { hp: 1240, mp: 860, atk: 1120, def: 1180, agi: 840, wis: 960 }, skills: ["ironwall", "fire4", "earth4"],
    loreEn: "Cozy inside his glowing volcanic dirt mound, Mogu Mogu erupts pillars of molten obsidian.",
    loreJa: "溶岩の土山から一歩も出ず、灼熱の火柱で敵を圧倒するモグモグ。" },
  { id: "bean_samurai",     r: 4, elem: "wind",      cast: true,  en: "Ronin Pod Mr Bean",       ja: "侍マメ・ミスタービーン",
    stats: { hp: 860, mp: 780, atk: 980, def: 820, agi: 1020, wis: 800 }, skills: ["quick", "wind2", "slash3"],
    loreEn: "With a single proud tooth and a red kabuto, he commands ghostly floating katana by pure willpower.",
    loreJa: "一本の歯と赤兜がトレードマーク。念力で刀を操る孤高の豆侍。" },
  { id: "dkermit_emperor",  r: 5, elem: "dark",      cast: true,  en: "Eclipse Emperor Dark Kermit", ja: "暗黒皇帝ダークカーミット",
    stats: { hp: 1040, mp: 1140, atk: 1120, def: 960, agi: 1080, wis: 1180 }, skills: ["mindcrush", "soultaker", "dark4"],
    loreEn: "Seated on a velvet shadow throne, he whispers forbidden prophecies that turn tides in an instant.",
    loreJa: "漆黒の玉座から禁忌の策を囁き、戦局を一変させる暗黒皇帝。" },
  { id: "pooping_sage",     r: 4, elem: "earth",     cast: true,  en: "Golden Sage Mr Pooping",  ja: "黄金賢者プーピング",
    stats: { hp: 920, mp: 980, atk: 840, def: 920, agi: 860, wis: 1040 }, skills: ["heal", "earth2", "earth4"],
    loreEn: "Holding an ancient lantern staff, the Golden Sage restores allies with mysterious alchemical warmth.",
    loreJa: "古の灯火杖を掲げ、秘術の癒やしで仲間を支える黄金の賢者。" },

  // --- Sheet 7: Mythic Sovereigns (9) ---
  { id: "bahamut_astral",   r: 5, elem: "dark",      cast: false, edition: "limited", cup: "cup_void", en: "Astral Sovereign Bahamut", ja: "星界竜王バハムート",
    stats: { hp: 1220, mp: 1160, atk: 1240, def: 1080, agi: 1040, wis: 1200 }, skills: ["valor", "dark4", "fire4"],
    loreEn: "Lord of the starry firmament whose twin crescent wings eclipse entire kingdoms.",
    loreJa: "星界を統べる漆黒の竜王。その翼は王国すら覆い隠す。" },
  { id: "seraph_michael",   r: 5, elem: "light",     cast: false, edition: "limited", cup: "cup_solstice", en: "Archangel Michael",       ja: "大天使ミカエル",
    stats: { hp: 1140, mp: 1140, atk: 1160, def: 1060, agi: 1080, wis: 1160 }, skills: ["revival", "light4", "slash4"],
    loreEn: "Six-winged commander of the celestial host, wielding a spear of pure solar judgment.",
    loreJa: "六枚の白翼を広げ、聖槍で邪悪を討つ天界軍の総司令官。" },
  { id: "shiva_glacial",    r: 5, elem: "water",     cast: false, edition: "limited", cup: "cup_frostmoon", en: "Glacial Empress Shiva",   ja: "氷結女帝シヴァ",
    stats: { hp: 1020, mp: 1220, atk: 980, def: 1000, agi: 1120, wis: 1240 }, skills: ["water2", "mindcrush", "water4"],
    loreEn: "A snap of her crystalline fingers freezes roaring oceans into silent diamond mirrors.",
    loreJa: "指を鳴らすだけで荒海を氷の鏡へと変える冷徹なる氷結女帝。" },
  { id: "ifrit_inferno",    r: 5, elem: "fire",      cast: false, edition: "limited", cup: "cup_eclipse", en: "Inferno Djinn Ifrit",     ja: "業火の魔神イフリート",
    stats: { hp: 1180, mp: 980, atk: 1250, def: 1020, agi: 1020, wis: 1040 }, skills: ["valor", "fire2", "fire4"],
    loreEn: "Born in the core of a dying sun, his horned silhouette turns stone fortresses to ash.",
    loreJa: "燃え盛る業火を纏い、鉄壁の要塞をも灰燼に帰す炎の魔神。" },
  { id: "odin_valhalla",    r: 5, elem: "lightning", cast: false, en: "Allfather Knight Odin",   ja: "戦神騎士オーディン",
    stats: { hp: 1160, mp: 980, atk: 1220, def: 1060, agi: 1100, wis: 1000 }, skills: ["quick", "bolt4", "deathblow"],
    loreEn: "Astride his six-legged steed, he cleaves thunderclouds with an unerring rune spear.",
    loreJa: "神馬に跨り、必中の魔槍で戦場を駆け抜ける雷の戦神。" },
  { id: "tiamat_hydra",     r: 5, elem: "poison",    cast: false, edition: "limited", cup: "cup_void", en: "Primordial Hydra Tiamat", ja: "原初竜ティアマト",
    stats: { hp: 1240, mp: 1080, atk: 1140, def: 1120, agi: 940, wis: 1160 }, skills: ["poison2", "water4", "dark4"],
    loreEn: "Five elemental heads roar in dreadful chorus, unleashing primordial chaos upon the arena.",
    loreJa: "五つの竜頭が原初の混沌を吐き出す、神話に語られる多頭竜。" },
  { id: "cerberus_hell",    r: 5, elem: "fire",      cast: false, edition: "limited", cup: "cup_eclipse", en: "Hellgate Cerberus",       ja: "冥界番犬ケルベロス",
    stats: { hp: 1120, mp: 940, atk: 1200, def: 1000, agi: 1160, wis: 960 }, skills: ["quick", "fire4", "deathblow"],
    loreEn: "Three blazing jaws guard the obsidian gate; none escape its triple fang barrage.",
    loreJa: "三つの炎顎で冥界の門を守る番犬。獲物を逃すことはない。" },
  { id: "sphinx_oracle",    r: 5, elem: "earth",     cast: false, en: "Golden Oracle Sphinx",    ja: "黄金神獣スフィンクス",
    stats: { hp: 1140, mp: 1160, atk: 1020, def: 1120, agi: 960, wis: 1200 }, skills: ["ironwall", "earth4", "light4"],
    loreEn: "Keeper of desert riddles whose golden wings stir sandstorms that erase empires.",
    loreJa: "砂漠の謎を司る黄金の神獣。翼の一振りで砂嵐を巻き起こす。" },
  { id: "amaterasu_dawn",   r: 5, elem: "light",     cast: false, edition: "limited", cup: "cup_solstice", en: "Solar Deity Amaterasu",   ja: "天照大神アマテラス",
    stats: { hp: 1120, mp: 1240, atk: 1040, def: 1060, agi: 1080, wis: 1260 }, skills: ["heal", "revival", "light4"],
    loreEn: "Crowned by the sacred mirror of dawn, her radiance purifies curses and renews the fallen.",
    loreJa: "八咫鏡の輝きで闇を祓い、倒れた仲間をも蘇らせる太陽神。" },

  // --- Sheet 8: Cast & Champions (9) ---
  { id: "bronny_valkyrie",  r: 4, elem: "wind",      cast: true,  edition: "event",   cup: "cup_lanza", en: "Wind Champion Bronny",    ja: "疾風の覇者ブロニー",
    stats: { hp: 920, mp: 840, atk: 980, def: 860, agi: 1040, wis: 840 }, skills: ["quick", "wind2", "wind4"],
    loreEn: "With emerald ribbons trailing in the slipstream, Bronny vaults across coliseum pillars.",
    loreJa: "翠の風を纏い、闘技場の空を自在に駆ける疾風の槍使い。" },
  { id: "pinco_samurai",    r: 4, elem: "fire",      cast: true,  edition: "event",   cup: "cup_lanza", en: "Blossom Ronin Pinco",     ja: "桜浪人ピンコ",
    stats: { hp: 900, mp: 800, atk: 1020, def: 840, agi: 1020, wis: 820 }, skills: ["valor", "fire2", "slash3"],
    loreEn: "Draped in a crimson haori beneath falling sakura petals, Pinco draws his blade in a heartbeat.",
    loreJa: "紅の羽織を翻し、桜吹雪の中で居合を放つ浪人ピンコ。" },
  { id: "kermit_bard",      r: 4, elem: "wind",      cast: true,  en: "Troubadour Kermit",       ja: "吟遊詩人カーミット",
    stats: { hp: 860, mp: 960, atk: 780, def: 840, agi: 920, wis: 980 }, skills: ["heal", "valor", "wind2"],
    loreEn: "Strumming a golden lute by the river, his ballad lifts every Guardian's fighting spirit.",
    loreJa: "黄金のリュートを奏で、仲間の士気を高める陽気な吟遊詩人。" },
  { id: "asmon_berserker",  r: 4, elem: "fire",      cast: true,  edition: "event",   cup: "cup_lanza", en: "Fury Berserker Asmon",    ja: "狂戦士アスモン",
    stats: { hp: 980, mp: 740, atk: 1080, def: 860, agi: 920, wis: 740 }, skills: ["valor", "slash3", "deathblow"],
    loreEn: "Fur pauldrons over his classic white V-neck, Asmon swings a volcanic battleaxe with raw grit.",
    loreJa: "白Vネックに毛皮の肩当てを装備し、業火の戦斧を振るう狂戦士。" },
  { id: "kaise_alchemist",  r: 4, elem: "poison",    cast: true,  edition: "event",   cup: "cup_void", en: "Twilight Botanist Kaise", ja: "黄昏の錬金術師カイセ",
    stats: { hp: 840, mp: 1020, atk: 780, def: 840, agi: 940, wis: 1040 }, skills: ["poison2", "heal", "mindcrush"],
    loreEn: "Brewing luminous twilight elixirs in her cozy grey cardigan, Kaise outsmarts every rival.",
    loreJa: "灰色のカーディガン姿で不思議な霊薬を調合する凄腕の植物錬金師。" },
  { id: "reaper_scythe",    r: 4, elem: "undead",    cast: false, edition: "event",   cup: "cup_eclipse", en: "Pale Harvester Thanatos", ja: "蒼白の死神タナトス",
    stats: { hp: 860, mp: 960, atk: 960, def: 820, agi: 980, wis: 980 }, skills: ["undead2", "soultaker", "deathblow"],
    loreEn: "Cloaked in tattered dusk, his crescent scythe harvests stray souls from the coliseum sands.",
    loreJa: "漆黒のローブを靡かせ、大鎌で魂を刈り取る蒼白の死神。" },
  { id: "chimera_dread",    r: 4, elem: "poison",    cast: false, edition: "event",   cup: "cup_void", en: "Dreadwing Chimera",       ja: "魔翼キマイラ",
    stats: { hp: 960, mp: 860, atk: 1000, def: 880, agi: 940, wis: 880 }, skills: ["fire2", "poison2", "slash3"],
    loreEn: "Lion's fury, dragon's wings, and serpent's venom fused into one relentless arena predator.",
    loreJa: "獅子・山羊・大蛇の力を併せ持つ、闘技場屈指の合成魔獣。" },
  { id: "samurai_shogun",   r: 4, elem: "fire",      cast: false, edition: "event",   cup: "cup_void", en: "Crimson Shogun",          ja: "紅蓮の大将軍",
    stats: { hp: 960, mp: 820, atk: 1040, def: 940, agi: 920, wis: 820 }, skills: ["valor", "slash3", "fire4"],
    loreEn: "Beneath twin golden horns, the Shogun commands his vanguard with unbreakable discipline.",
    loreJa: "黄金の鍬形兜を戴き、必殺の太刀筋で敵陣を砕く大将軍。" },
  { id: "witch_lilith",     r: 4, elem: "dark",      cast: false, edition: "event",   cup: "cup_eclipse", en: "Bloodmoon Witch Lilith",  ja: "紅月の魔女リリス",
    stats: { hp: 820, mp: 1040, atk: 800, def: 800, agi: 980, wis: 1060 }, skills: ["mindcrush", "dark3", "soultaker"],
    loreEn: "Summoning violet butterflies under a crimson eclipse, she drains her foes' will to fight.",
    loreJa: "紅月の下で紫の蝶を舞わせ、敵の魔力を奪い去る妖艶な魔女。" },

  // --- Sheet 9: Mythic 4★ Guardians (9) ---
  { id: "kraken_deep",      r: 4, elem: "water",     cast: false, edition: "event",   cup: "cup_frostmoon", en: "Abyssal Kraken",          ja: "深海魔獣クラーケン",
    stats: { hp: 1040, mp: 860, atk: 960, def: 940, agi: 780, wis: 880 }, skills: ["water2", "ironwall", "water4"],
    loreEn: "Colossal tentacles drag whole galleons into sunlit whirlpools.",
    loreJa: "巨大な触手で戦艦すら深海へ引きずり込む海の怪物。" },
  { id: "behemoth_quake",   r: 4, elem: "earth",     cast: false, en: "Earthbreaker Behemoth",   ja: "轟震獣ベヒーモス",
    stats: { hp: 1080, mp: 760, atk: 1040, def: 1000, agi: 760, wis: 760 }, skills: ["valor", "earth2", "slash3"],
    loreEn: "Each thunderous footstep fractures granite valleys for miles around.",
    loreJa: "大地を揺るがす巨躯と剛角で全てを粉砕する陸の王者。" },
  { id: "quetzal_sky",      r: 4, elem: "wind",      cast: false, en: "Feathered Quetzalcoatl",  ja: "翼蛇ケツァルコアトル",
    stats: { hp: 900, mp: 980, atk: 880, def: 860, agi: 1020, wis: 1000 }, skills: ["wind2", "heal", "wind4"],
    loreEn: "An emerald-plumed sky serpent revered by ancient cloud citadels.",
    loreJa: "翠の羽毛を輝かせ、雲海を舞う古代の風の神蛇。" },
  { id: "raijin_storm",     r: 4, elem: "lightning", cast: false, en: "Thunderdrum Raijin",      ja: "雷神ライジン",
    stats: { hp: 900, mp: 960, atk: 960, def: 860, agi: 1020, wis: 980 }, skills: ["bolt2", "quick", "bolt4"],
    loreEn: "Ringed by celestial taiko drums, every beat calls down branching bolts of gold.",
    loreJa: "背後の雷鼓を打ち鳴らし、黄金の稲妻を落とす嵐の神。" },
  { id: "valkyrie_frost",   r: 4, elem: "water",     cast: false, edition: "event",   cup: "cup_frostmoon", en: "Glacier Valkyrie Brynhild", ja: "氷戦乙女ブリュンヒルデ",
    stats: { hp: 920, mp: 920, atk: 980, def: 900, agi: 1000, wis: 920 }, skills: ["water2", "slash3", "light3"],
    loreEn: "A winged shieldmaiden of the northern glaciers who escorts fallen heroes to glory.",
    loreJa: "白銀の氷槍を振るい、極北の戦場を駆ける戦乙女。" },
  { id: "golem_obsidian",   r: 4, elem: "mecha",     cast: false, en: "Obsidian Colossus",       ja: "黒曜の魔像巨神",
    stats: { hp: 1060, mp: 780, atk: 960, def: 1060, agi: 680, wis: 780 }, skills: ["ironwall", "mecha2", "earth4"],
    loreEn: "Carved from volcanic glass and bound with amber runes, it stands unmoved by siege engines.",
    loreJa: "黒曜石と琥珀のルーンで造られた不落の古代巨神。" },
  { id: "manticore_venom",  r: 4, elem: "poison",    cast: false, en: "Venomtail Manticore",     ja: "毒尾マンティコア",
    stats: { hp: 900, mp: 840, atk: 1000, def: 840, agi: 1000, wis: 840 }, skills: ["poison2", "quick", "slash3"],
    loreEn: "Diving silently on leathery wings, its scorpion stinger paralyzes armored knights.",
    loreJa: "獅子の体と蠍の毒尾を持ち、音もなく獲物を仕留める魔獣。" },
  { id: "anubis_judge",     r: 4, elem: "undead",    cast: false, en: "Jackal Judge Anubis",     ja: "冥界の審判アヌビス",
    stats: { hp: 900, mp: 980, atk: 920, def: 880, agi: 940, wis: 1020 }, skills: ["undead2", "dark3", "soultaker"],
    loreEn: "Weighing every challenger's heart against a feather of pure gold.",
    loreJa: "黄金の天秤と杖を携え、魂の重さを量る冥界の審判者。" },
  { id: "unicorn_celestial",r: 4, elem: "light",     cast: false, edition: "event",   cup: "cup_solstice", en: "Celestial Unicorn",       ja: "星角ユニコーン",
    stats: { hp: 900, mp: 1020, atk: 860, def: 880, agi: 1040, wis: 1020 }, skills: ["heal", "light3", "revival"],
    loreEn: "Its spiral crystal horn purifies poisoned springs and heals weary Tamers.",
    loreJa: "螺旋の聖角で毒を浄化し、傷ついた仲間を癒やす幻の一角獣。" },

  // --- Sheet 10: Rare 3★ Guardians (9) ---
  { id: "paladin_rose",     r: 3, elem: "light",     cast: false, en: "Roseguard Paladin",       ja: "薔薇の聖騎士",
    stats: { hp: 780, mp: 720, atk: 780, def: 800, agi: 760, wis: 740 }, skills: ["slash2", "heal"],
    loreEn: "Sworn to defend the royal conservatory, her silver blade blooms with crimson light.",
    loreJa: "白銀の甲冑に紅の薔薇を飾り、気高く戦う女騎士。" },
  { id: "ninja_shadow",     r: 3, elem: "dark",      cast: false, en: "Nightfall Shinobi",       ja: "夜影の忍",
    stats: { hp: 680, mp: 700, atk: 820, def: 660, agi: 900, wis: 700 }, skills: ["quick", "dark3"],
    loreEn: "Vanishing in a puff of indigo smoke, he strikes twice before a blade leaves its sheath.",
    loreJa: "月夜に紛れ、目にも留まらぬ速さで双剣を振るう忍。" },
  { id: "drake_emerald",    r: 3, elem: "wind",      cast: false, en: "Canopy Wyvern",           ja: "翠翼ワイバーン",
    stats: { hp: 760, mp: 700, atk: 800, def: 740, agi: 840, wis: 720 }, skills: ["wind2", "slash2"],
    loreEn: "Gliding between ancient sequoias, its emerald scales blend seamlessly with the canopy.",
    loreJa: "大樹の梢を滑空し、疾風の息吹で縄張りを守る飛竜。" },
  { id: "salamander_magma", r: 3, elem: "fire",      cast: false, en: "Magma Salamander",        ja: "溶岩サラマンダー",
    stats: { hp: 780, mp: 720, atk: 800, def: 760, agi: 740, wis: 760 }, skills: ["fire2", "valor"],
    loreEn: "Basking peacefully in lava pools, its fiery crest flares bright when challenged.",
    loreJa: "溶岩池を住処とし、灼熱の炎を操る火トカゲの精霊。" },
  { id: "yeti_blizzard",    r: 3, elem: "water",     cast: false, en: "Frostpeak Yeti",          ja: "吹雪のイエティ",
    stats: { hp: 860, mp: 640, atk: 820, def: 820, agi: 660, wis: 640 }, skills: ["water2", "ironwall"],
    loreEn: "A shaggy mountain titan who hurls icicle boulders down blizzard passes.",
    loreJa: "吹雪舞う雪山に棲み、氷塊を軽々と投げつける雪男。" },
  { id: "basilisk_stone",   r: 3, elem: "poison",    cast: false, en: "Stonegaze Basilisk",      ja: "石化蛇バジリスク",
    stats: { hp: 760, mp: 740, atk: 780, def: 760, agi: 760, wis: 780 }, skills: ["poison2", "mindcrush"],
    loreEn: "One glance from its amber eyes turns careless treasure hunters into mossy statues.",
    loreJa: "琥珀の瞳で獲物を石に変えると恐れられる伝説の魔蛇。" },
  { id: "minotaur_labyrinth",r: 3, elem: "earth",    cast: false, en: "Labyrinth Minotaur",      ja: "迷宮のミノタウロス",
    stats: { hp: 840, mp: 600, atk: 860, def: 800, agi: 680, wis: 600 }, skills: ["slash2", "valor"],
    loreEn: "Guarding the sunken maze with a bronze greataxe forged in ancient fire.",
    loreJa: "巨大な青銅の戦斧を振るい、地下迷宮を守る牛頭の巨漢。" },
  { id: "thunderbird_crest",r: 3, elem: "lightning", cast: false, en: "Stormcrest Roc",          ja: "雷冠の怪鳥ロック",
    stats: { hp: 740, mp: 740, atk: 780, def: 700, agi: 860, wis: 760 }, skills: ["bolt2", "quick"],
    loreEn: "Its enormous wingspan casts thunderclouds across entire mountain ranges.",
    loreJa: "山脈を覆う巨翼から雷撃を降らせる伝説の巨鳥。" },
  { id: "gargoyle_spire",   r: 3, elem: "mecha",     cast: false, en: "Cathedral Gargoyle",      ja: "尖塔のガーゴイル",
    stats: { hp: 800, mp: 680, atk: 760, def: 860, agi: 720, wis: 700 }, skills: ["ironwall", "mecha2"],
    loreEn: "Motionless stone by noon, fierce winged sentinel by moonlight.",
    loreJa: "昼は石像として眠り、夜に目覚めて聖堂を守る石翼の番人。" },

  // --- Sheet 11: Uncommon 2★ Guardians (9) ---
  { id: "centaur_archer",   r: 2, elem: "wind",      cast: false, en: "Sylvan Centaur",          ja: "森のケンタウロス",
    stats: { hp: 600, mp: 560, atk: 640, def: 560, agi: 680, wis: 560 }, skills: ["wind2"],
    loreEn: "Galloping through birch groves, he looses arrows that split falling leaves.",
    loreJa: "森を疾走しながら必中の矢を放つ誇り高き半人半馬。" },
  { id: "merfolk_lancer",   r: 2, elem: "water",     cast: false, en: "Reefguard Merfolk",       ja: "珊瑚のマーフォーク",
    stats: { hp: 580, mp: 600, atk: 600, def: 580, agi: 640, wis: 600 }, skills: ["water2"],
    loreEn: "Armed with a pearl trident, she patrols sunlit coral arches.",
    loreJa: "真珠の三叉槍を手に珊瑚礁を守る海の戦士。" },
  { id: "djinn_lamp",       r: 2, elem: "fire",      cast: false, en: "Ember Djinn",             ja: "ランプの炎精ジン",
    stats: { hp: 560, mp: 640, atk: 580, def: 540, agi: 620, wis: 660 }, skills: ["fire2"],
    loreEn: "Rising in a swirl of crimson smoke, he grants fiery strength to bold Tamers.",
    loreJa: "黄金のランプから紅の煙と共に現れる陽気な炎の精霊。" },
  { id: "harpy_gale",       r: 2, elem: "wind",      cast: false, en: "Cliffside Harpy",         ja: "断崖のハーピー",
    stats: { hp: 540, mp: 580, atk: 600, def: 520, agi: 720, wis: 580 }, skills: ["wind2"],
    loreEn: "Swooping down sea cliffs with a mischievous laugh and razor talons.",
    loreJa: "海辺の断崖から急降下し、旋風を起こす翼の魔女。" },
  { id: "scarab_gold",      r: 2, elem: "earth",     cast: false, en: "Sunforge Scarab",         ja: "黄金スカラベ",
    stats: { hp: 620, mp: 560, atk: 560, def: 680, agi: 540, wis: 580 }, skills: ["earth2"],
    loreEn: "Its jeweled carapace reflects desert sunbeams into blinding flashes.",
    loreJa: "宝石のように輝く甲殻で太陽の力を宿す砂漠の聖甲虫。" },
  { id: "mantis_blade",     r: 2, elem: "poison",    cast: false, en: "Scythe Mantis",           ja: "斬鎌マンティス",
    stats: { hp: 560, mp: 540, atk: 660, def: 540, agi: 680, wis: 540 }, skills: ["poison2"],
    loreEn: "Waiting motionless among bamboo stalks, its twin scythes cut faster than sight.",
    loreJa: "竹林に潜み、鋭利な両鎌で獲物を一閃する昆虫魔獣。" },
  { id: "hound_spark",      r: 2, elem: "lightning", cast: false, en: "Volt Hound",              ja: "雷犬ヴォルトハウンド",
    stats: { hp: 580, mp: 560, atk: 620, def: 540, agi: 700, wis: 560 }, skills: ["bolt2"],
    loreEn: "Static crackles across its bristled fur as it chases rolling thunder.",
    loreJa: "体毛から火花を散らし、雷鳴を追いかける俊足の魔犬。" },
  { id: "wraith_lantern",   r: 2, elem: "undead",    cast: false, en: "Mist Wraith",             ja: "霧灯のレイス",
    stats: { hp: 540, mp: 640, atk: 540, def: 540, agi: 640, wis: 660 }, skills: ["undead2"],
    loreEn: "Drifting over twilight marshes, its teal lantern lures wandering scouts.",
    loreJa: "夕霧の湿原を漂い、蒼い灯火で旅人を迷わせる幽霊。" },
  { id: "angel_cherub",     r: 2, elem: "light",     cast: false, en: "Dawn Cherub",             ja: "暁のケルビム",
    stats: { hp: 560, mp: 640, atk: 540, def: 580, agi: 620, wis: 660 }, skills: ["heal"],
    loreEn: "Sounding a tiny silver trumpet at sunrise to bless novice hunting parties.",
    loreJa: "朝日に銀のラッパを吹き鳴らし、狩人たちに祝福を授ける小天使。" },

  // --- Sheet 12: Starter 1★ Guardians (9) ---
  { id: "slime_aqua",       r: 1, elem: "water",     cast: false, en: "Dewdrop Slime",           ja: "しずくスライム",
    stats: { hp: 440, mp: 460, atk: 410, def: 430, agi: 440, wis: 460 }, skills: ["slash1"],
    loreEn: "A crystal-clear water droplet that splashes cheerfully across dewy meadows.",
    loreJa: "朝露の草原をぴょんぴょん跳ねる、透き通った水スライム。" },
  { id: "slime_gold",       r: 1, elem: "light",     cast: false, en: "Aurelia Slime",           ja: "黄金スライム",
    stats: { hp: 460, mp: 480, atk: 440, def: 480, agi: 460, wis: 480 }, skills: ["slash1"],
    loreEn: "Rare and gleaming like polished gold; beloved by Tamers for fusion training.",
    loreJa: "黄金色に輝く珍しいスライム。強化素材としても大人気。" },
  { id: "bat_vampire",      r: 1, elem: "dark",      cast: false, en: "Duskwing Bat",            ja: "黄昏コウモリ",
    stats: { hp: 410, mp: 440, atk: 460, def: 400, agi: 510, wis: 430 }, skills: ["slash1"],
    loreEn: "Fluttering from belfry rafters at sunset with tiny ruby eyes.",
    loreJa: "夕暮れの鐘楼から飛び立つ、小さな紅眼のコウモリ。" },
  { id: "mushroom_spore",   r: 1, elem: "poison",    cast: false, en: "Sporecap Sprite",         ja: "胞子キノコ精",
    stats: { hp: 450, mp: 450, atk: 420, def: 440, agi: 420, wis: 460 }, skills: ["slash1"],
    loreEn: "Puffs harmless sparkling spores whenever it gets startled in the woods.",
    loreJa: "驚くとキラキラ光る胞子を撒き散らす、森のキノコ精霊。" },
  { id: "wolf_timber",      r: 1, elem: "earth",     cast: false, en: "Timber Wolf",             ja: "森狼ティンバーウルフ",
    stats: { hp: 450, mp: 400, atk: 480, def: 430, agi: 500, wis: 400 }, skills: ["slash1"],
    loreEn: "A loyal woodland tracker that howls to alert hunters to approaching shadows.",
    loreJa: "森の気配を敏感に察知し、遠吠えで仲間に知らせる忠実な狼。" },
  { id: "hawk_gale",        r: 1, elem: "wind",      cast: false, en: "Windcrest Falcon",        ja: "風冠ハヤブサ",
    stats: { hp: 420, mp: 420, atk: 470, def: 410, agi: 530, wis: 420 }, skills: ["slash1"],
    loreEn: "Circles high above Verdant Crossing, spotting shiny targets from miles away.",
    loreJa: "緑風の十字路の上空を旋回し、鋭い視力で獲物を見つける隼。" },
  { id: "crab_coral",       r: 1, elem: "water",     cast: false, en: "Reef Hermit Crab",        ja: "珊瑚ヤドカリ",
    stats: { hp: 480, mp: 410, atk: 440, def: 510, agi: 380, wis: 410 }, skills: ["slash1"],
    loreEn: "Tucks itself inside a painted spiral shell whenever waves roll too high.",
    loreJa: "美しい巻貝を背負い、波打ち際でのんびり暮らすヤドカリ。" },
  { id: "imp_spark",        r: 1, elem: "lightning", cast: false, en: "Spark Gremlin",           ja: "スパークグレムリン",
    stats: { hp: 410, mp: 460, atk: 450, def: 400, agi: 500, wis: 460 }, skills: ["slash1"],
    loreEn: "Giggles wildly while zapping puddles with tiny blue sparks.",
    loreJa: "青い火花をパチパチ弾かせて悪戯するのが大好きな雷小鬼。" },
  { id: "kobold_miner",     r: 1, elem: "fire",      cast: false, en: "Torch Kobold",            ja: "松明コボルド",
    stats: { hp: 460, mp: 400, atk: 470, def: 450, agi: 440, wis: 400 }, skills: ["slash1"],
    loreEn: "Carries a tiny pickaxe and warm lantern through lantern-lit cavern tunnels.",
    loreJa: "小さなツルハシと松明を手に、洞窟を探検する働き者のコボルド。" },
];

export const GUARDIAN_MAP = Object.fromEntries(GUARDIANS.map(g => [g.id, g]));

// Compute live stats for an owned card instance
export function calcCardStats(card) {
  const def = GUARDIAN_MAP[card.gid];
  const type = GUARDIAN_TYPES[card.type] || GUARDIAN_TYPES.average;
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
    descEn: "Sunlit emerald hills teeming with starter beasts, sprites, and wandering heroes.",
    descJa: "陽光あふれる緑の丘。初心者に最適なハント場。",
    pool: {
      common: ["slime_ember", "slime_aqua", "slime_gold", "pebble_golem", "wolf_timber", "hawk_gale", "crab_coral", "mushroom_spore", "dawn_pegasus", "thorn_dryad", "centaur_archer", "angel_cherub"],
      rare:   ["kermit_oracle", "mogu_crystal", "iron_paladin", "garuda_gale", "stone_colossus", "bbean_sprite", "pooh_merchant", "paladin_rose", "drake_emerald", "kermit_bard"],
      mighty: ["pinco_paladin", "pooh_sovereign", "bean_emerald", "mogu_earthshaker", "valkyrie_seraph", "sylph_queen", "bbean_paladin"],
    }
  },
  {
    id: "ruins", bg: "art/bg/sanctum.webp", unlockQuest: "q1_3",
    en: "Moonlit Sanctum", ja: "月光の聖域",
    descEn: "Gothic twilight ruins haunted by eclipse knights, shinobi, and ancient liches.",
    descJa: "月蝕の騎士や忍、死霊王が潜む蒼き古遺跡。",
    pool: {
      common: ["goblin_scout", "skelly_squire", "bat_vampire", "shadow_panther", "plague_moth", "clockwork_owl", "wraith_lantern", "mantis_blade"],
      rare:   ["pinco_eclipse", "dkermit_shadow", "pooping_archduke", "kaise_frostweaver", "lich_archon", "chronos_golem", "bone_drake", "venom_hydra", "ninja_shadow", "basilisk_stone", "gargoyle_spire", "anubis_judge"],
      mighty: ["asmon_ashblade", "kaise_moonveil", "dkermit_emperor", "lich_archon", "leviathan_abyss", "manticore_venom"],
    }
  },
  {
    id: "frost", bg: "art/bg/frostpeak.webp", unlockQuest: "q2_2",
    en: "Frostpeak Ridge", ja: "白銀の氷峰",
    descEn: "Blizzard-swept glacier cliffs where frost wolves, thunderbirds, and sky serpents prowl.",
    descJa: "氷狼や雷鳥、翼蛇が棲まう白銀の氷峰。",
    pool: {
      common: ["wisp_frost", "slime_aqua", "imp_spark", "coral_naiad", "spark_griffin", "merfolk_lancer", "harpy_gale", "hound_spark"],
      rare:   ["asmon_crownless", "kaise_frostweaver", "fenrir_frost", "thunder_kirin", "bronny_solar", "yeti_blizzard", "thunderbird_crest", "quetzal_sky", "raijin_storm"],
      mighty: ["bronny_skybreaker", "kaise_starweaver", "leviathan_abyss", "odin_valhalla", "fenrir_frost", "thunder_kirin"],
    }
  },
  {
    id: "caldera", bg: "art/bg/caldera.webp", unlockQuest: "q3_1",
    en: "Obsidian Caldera", ja: "黒曜の紅蓮火口",
    descEn: "Volcanic spires alive with magma beasts, bronze titans, and blazing phoenixes.",
    descJa: "溶岩の魔獣や巨神、不死鳥が舞う紅蓮の火口。",
    pool: {
      common: ["slime_ember", "kobold_miner", "ember_kitsune", "djinn_lamp", "scarab_gold"],
      rare:   ["pooping_alchemist", "pooping_sage", "bean_samurai", "salamander_magma", "minotaur_labyrinth", "behemoth_quake", "golem_obsidian", "phoenix_solaris", "chronos_golem"],
      mighty: ["ignis_wyrm", "mogu_volcano", "asmon_ashblade", "phoenix_solaris", "behemoth_quake", "sphinx_oracle"],
    }
  },
  {
    id: "astral", bg: "art/bg/astral.webp", unlockQuest: "q3_2",
    en: "Astral Sanctum", ja: "星界の聖域",
    descEn: "Floating starlight citadels teeming with mythic sovereigns and legendary cast heroes.",
    descJa: "星光に浮かぶ天空聖域。最高峰の神獣と伝説の英雄が集う。",
    pool: {
      common: ["slime_gold", "angel_cherub", "dawn_pegasus", "spark_griffin", "scarab_gold", "hound_spark"],
      rare:   ["paladin_rose", "drake_emerald", "quetzal_sky", "raijin_storm", "anubis_judge", "golem_obsidian", "manticore_venom", "bean_samurai", "pooping_sage", "kermit_bard"],
      mighty: ["odin_valhalla", "sphinx_oracle", "bbean_paladin", "kaise_starweaver", "mogu_volcano", "dkermit_emperor", "pinco_paladin", "ignis_wyrm", "valkyrie_seraph", "leviathan_abyss"],
    }
  }
];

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

// Add 5th Quest Zone: Astral Sanctum
QUEST_ZONES.push({
  id: "zone_astral", unlockZone: "zone_caldera", bg: "art/bg/astral.webp",
  en: "Astral Sanctum", ja: "星界の聖域",
  subEn: "Starlight citadels & Celestial Sovereigns", jaSub: "星光の空中聖域と天界の覇者",
  energyCost: 6, stepMin: 16, stepMax: 22, rec: 3400,
  wildPool: [["quetzal_sky", 35], ["raijin_storm", 36], ["anubis_judge", 37], ["behemoth_quake", 38], ["odin_valhalla", 40]],
  bossNameEn: "Celestial Pantheon", bossNameJa: "星界の神々",
  bossFoes: [["kaise_starweaver", 42], ["sphinx_oracle", 44], ["odin_valhalla", 46]],
  bossReward: { gp: 8500, tix: 4, goldTix: 3, card: "bbean_paladin", stone: "wis" },
  dialogues: [
    { speaker: "kaise_starweaver", nameEn: "Starweaver Kaise", nameJa: "星紡ぎカイセ",
      en: "The starlight bridges above Honeyvale hold our rarest Guardians. Ready your Ace cards!",
      ja: "ハニーヴェイル上空の星光聖域には最希少のガーディアンが集います。エースの準備はいい？" },
    { speaker: "bbean_paladin", nameEn: "Squire Paladin Baby Bean", nameJa: "見習い聖騎士ベビービーン",
      en: "Don't forget to check the Event Cups in the Arena too — exclusive Limited cards wait there!",
      ja: "闘技場のイベントカップも忘れないで！限定リミテッドカードが手に入るよ！" }
  ]
});

// 5 Standalone Offline Arena Event Cups (Zero Weekly Wait! Switch anytime, farm EX Boss & reset!)
export const EVENT_CUPS = [
  {
    id: "cup_lanza", bg: "art/bg/plains.webp", accent: "#ff72c0",
    en: "LANZA Legends Invitational", ja: "ランザレジェンド招待杯",
    descEn: "Battle the LANZAGAMES cast in mythic gear to win Exclusive EVENT & LIMITED Cast Guardians!",
    descJa: "伝説装備のランザキャラと激突！イベント＆リミテッド限定カードを獲得しよう！",
    featured: ["pinco_dragoon", "asmon_paladin", "pinco_samurai", "asmon_berserker", "bronny_valkyrie"],
    rivals: [
      { id: "challenger", en: "Challenger", ja: "挑戦者",   ep: 120, gp: 500,  rec: 900,  foes: [["pinco_samurai", 14], ["bronny_valkyrie", 15], ["kermit_bard", 16]] },
      { id: "veteran",    en: "Veteran",    ja: "熟練者",   ep: 240, gp: 1100, rec: 1700, foes: [["asmon_berserker", 24], ["pinco_samurai", 25], ["bronny_valkyrie", 26], ["bean_samurai", 27]] },
      { id: "champion",   en: "Champion",   ja: "王者",     ep: 420, gp: 2200, rec: 2700, foes: [["bronny_valkyrie", 34], ["asmon_berserker", 36], ["pinco_dragoon", 38], ["asmon_paladin", 39]] },
      { id: "ex",         en: "EX Boss",    ja: "EXボス",   ep: 750, gp: 4500, rec: 3800, foes: [["pinco_samurai", 42], ["asmon_berserker", 44], ["pinco_dragoon", 46], ["asmon_paladin", 48]], aceDrop: "pinco_dragoon", dropRate: 0.45 },
    ],
    milestones: [
      { ep: 150,  reward: { gp: 1200, stone: "atk", stoneQty: 2 }, labelEn: "1,200 GP + ATK Stone ×2", labelJa: "1,200 GP + 攻撃魔石×2" },
      { ep: 400,  reward: { card: "bronny_valkyrie" },             labelEn: "EVENT 4★ Wind Champion Bronny", labelJa: "EVENT ★4 疾風の覇者ブロニー" },
      { ep: 800,  reward: { card: "pinco_samurai", goldTix: 1 },   labelEn: "EVENT 4★ Blossom Ronin Pinco + Special Tix", labelJa: "EVENT ★4 桜浪人ピンコ + 上級チケ" },
      { ep: 1300, reward: { card: "asmon_berserker", card2: "asmon_paladin" }, labelEn: "EVENT 4★ + LIMITED 5★ Grand Crusader Asmon", labelJa: "EVENT ★4 + LIMITED ★5 大十字騎士アスモン" },
      { ep: 2000, reward: { card: "pinco_dragoon", forceType: "ace" }, labelEn: "ACE LIMITED 5★ Dragoon Knight Pinco!", labelJa: "エース確定 LIMITED ★5 竜騎士ピンコ！" },
    ]
  },
  {
    id: "cup_eclipse", bg: "art/bg/caldera.webp", accent: "#ff5c47",
    en: "Crimson Eclipse Cup", ja: "紅蓮月蝕カップ",
    descEn: "Brave the volcanic inferno & underworld reapers to claim Ifrit and Hellgate Cerberus.",
    descJa: "業火の魔神と死神が待ち受ける灼熱杯。イフリートとケルベロスを手に入れろ。",
    featured: ["ifrit_inferno", "cerberus_hell", "witch_lilith", "reaper_scythe"],
    rivals: [
      { id: "challenger", en: "Challenger", ja: "挑戦者",   ep: 120, gp: 550,  rec: 1100, foes: [["salamander_magma", 16], ["witch_lilith", 17], ["reaper_scythe", 18]] },
      { id: "veteran",    en: "Veteran",    ja: "熟練者",   ep: 240, gp: 1200, rec: 1900, foes: [["reaper_scythe", 26], ["witch_lilith", 27], ["phoenix_solaris", 28], ["cerberus_hell", 29]] },
      { id: "champion",   en: "Champion",   ja: "王者",     ep: 420, gp: 2400, rec: 2900, foes: [["witch_lilith", 36], ["reaper_scythe", 37], ["cerberus_hell", 39], ["ifrit_inferno", 40]] },
      { id: "ex",         en: "EX Boss",    ja: "EXボス",   ep: 750, gp: 4800, rec: 4000, foes: [["witch_lilith", 44], ["reaper_scythe", 45], ["cerberus_hell", 47], ["ifrit_inferno", 50]], aceDrop: "ifrit_inferno", dropRate: 0.45 },
    ],
    milestones: [
      { ep: 150,  reward: { gp: 1500, stone: "atk", stoneQty: 2 }, labelEn: "1,500 GP + ATK Stone ×2", labelJa: "1,500 GP + 攻撃魔石×2" },
      { ep: 400,  reward: { card: "witch_lilith" },                labelEn: "EVENT 4★ Bloodmoon Witch Lilith", labelJa: "EVENT ★4 紅月の魔女リリス" },
      { ep: 800,  reward: { card: "reaper_scythe", goldTix: 1 },   labelEn: "EVENT 4★ Pale Harvester Thanatos + Tix", labelJa: "EVENT ★4 蒼白の死神タナトス + 上級チケ" },
      { ep: 1300, reward: { card: "cerberus_hell" },               labelEn: "LIMITED 5★ Hellgate Cerberus", labelJa: "LIMITED ★5 冥界番犬ケルベロス" },
      { ep: 2000, reward: { card: "ifrit_inferno", forceType: "ace" }, labelEn: "ACE LIMITED 5★ Inferno Djinn Ifrit!", labelJa: "エース確定 LIMITED ★5 業火の魔神イフリート！" },
    ]
  },
  {
    id: "cup_frostmoon", bg: "art/bg/frostpeak.webp", accent: "#4cc9ff",
    en: "Frostmoon Grand Prix", ja: "氷月グランプリ",
    descEn: "Endure sub-zero storms against Glacial Valkyries & Kraken to win Empress Shiva.",
    descJa: "極寒の戦乙女とクラーケンを制し、氷結女帝シヴァを獲得しよう。",
    featured: ["shiva_glacial", "valkyrie_frost", "kraken_deep"],
    rivals: [
      { id: "challenger", en: "Challenger", ja: "挑戦者",   ep: 120, gp: 550,  rec: 1100, foes: [["yeti_blizzard", 16], ["kraken_deep", 17], ["valkyrie_frost", 18]] },
      { id: "veteran",    en: "Veteran",    ja: "熟練者",   ep: 240, gp: 1200, rec: 1900, foes: [["fenrir_frost", 26], ["kraken_deep", 27], ["valkyrie_frost", 28], ["shiva_glacial", 30]] },
      { id: "champion",   en: "Champion",   ja: "王者",     ep: 420, gp: 2400, rec: 2900, foes: [["kraken_deep", 36], ["valkyrie_frost", 38], ["leviathan_abyss", 39], ["shiva_glacial", 41]] },
      { id: "ex",         en: "EX Boss",    ja: "EXボス",   ep: 750, gp: 4800, rec: 4000, foes: [["kraken_deep", 44], ["valkyrie_frost", 46], ["leviathan_abyss", 47], ["shiva_glacial", 50]], aceDrop: "shiva_glacial", dropRate: 0.45 },
    ],
    milestones: [
      { ep: 150,  reward: { gp: 1500, stone: "wis", stoneQty: 2 }, labelEn: "1,500 GP + WIS Stone ×2", labelJa: "1,500 GP + 知性魔石×2" },
      { ep: 400,  reward: { card: "kraken_deep" },                 labelEn: "EVENT 4★ Abyssal Kraken", labelJa: "EVENT ★4 深海魔獣クラーケン" },
      { ep: 800,  reward: { card: "valkyrie_frost", goldTix: 1 },  labelEn: "EVENT 4★ Glacier Valkyrie + Special Tix", labelJa: "EVENT ★4 氷戦乙女 + 上級チケ" },
      { ep: 1300, reward: { card: "shiva_glacial" },               labelEn: "LIMITED 5★ Glacial Empress Shiva", labelJa: "LIMITED ★5 氷結女帝シヴァ" },
      { ep: 2000, reward: { card: "shiva_glacial", forceType: "ace" }, labelEn: "ACE LIMITED 5★ Glacial Empress Shiva!", labelJa: "エース確定 LIMITED ★5 氷結女帝シヴァ！" },
    ]
  },
  {
    id: "cup_solstice", bg: "art/bg/astral.webp", accent: "#ffd75e",
    en: "Golden Solstice Cup", ja: "黄金至点カップ",
    descEn: "Ascend the celestial arena to earn Sunblade Pooh, Archangel Michael, and Amaterasu!",
    descJa: "天界の闘技場を制し、太陽剣のプー・ミカエル・アマテラスを手に入れよう！",
    featured: ["amaterasu_dawn", "seraph_michael", "pooh_sunblade", "unicorn_celestial"],
    rivals: [
      { id: "challenger", en: "Challenger", ja: "挑戦者",   ep: 120, gp: 600,  rec: 1300, foes: [["paladin_rose", 18], ["unicorn_celestial", 19], ["pooh_sunblade", 20]] },
      { id: "veteran",    en: "Veteran",    ja: "熟練者",   ep: 240, gp: 1300, rec: 2100, foes: [["unicorn_celestial", 28], ["pooh_sunblade", 29], ["seraph_michael", 30], ["valkyrie_seraph", 31]] },
      { id: "champion",   en: "Champion",   ja: "王者",     ep: 420, gp: 2600, rec: 3100, foes: [["pooh_sunblade", 38], ["seraph_michael", 40], ["amaterasu_dawn", 42], ["pinco_paladin", 42]] },
      { id: "ex",         en: "EX Boss",    ja: "EXボス",   ep: 750, gp: 5200, rec: 4200, foes: [["unicorn_celestial", 44], ["pooh_sunblade", 46], ["seraph_michael", 48], ["amaterasu_dawn", 52]], aceDrop: "amaterasu_dawn", dropRate: 0.45 },
    ],
    milestones: [
      { ep: 150,  reward: { gp: 1800, stone: "hp", stoneQty: 2 },  labelEn: "1,800 GP + HP Stone ×2", labelJa: "1,800 GP + HP魔石×2" },
      { ep: 400,  reward: { card: "unicorn_celestial" },           labelEn: "EVENT 4★ Celestial Unicorn", labelJa: "EVENT ★4 星角ユニコーン" },
      { ep: 800,  reward: { card: "pooh_sunblade", goldTix: 1 },   labelEn: "EVENT 5★ Sunblade Pooh + Special Tix", labelJa: "EVENT ★5 太陽剣のプー + 上級チケ" },
      { ep: 1300, reward: { card: "seraph_michael" },              labelEn: "LIMITED 5★ Archangel Michael", labelJa: "LIMITED ★5 大天使ミカエル" },
      { ep: 2000, reward: { card: "amaterasu_dawn", forceType: "ace" }, labelEn: "ACE LIMITED 5★ Solar Deity Amaterasu!", labelJa: "エース確定 LIMITED ★5 天照大神アマテラス！" },
    ]
  },
  {
    id: "cup_void", bg: "art/bg/sanctum.webp", accent: "#b66eff",
    en: "Void Sovereign Cup", ja: "虚空竜王カップ",
    descEn: "The ultimate offline trial! Vanquish Tiamat & Astral Sovereign Bahamut for Ace Limited glory.",
    descJa: "最強のオフライン決戦！ティアマトと星界竜王バハムートを撃破せよ。",
    featured: ["bahamut_astral", "tiamat_hydra", "samurai_shogun", "chimera_dread", "kaise_alchemist"],
    rivals: [
      { id: "challenger", en: "Challenger", ja: "挑戦者",   ep: 130, gp: 650,  rec: 1500, foes: [["kaise_alchemist", 20], ["chimera_dread", 22], ["samurai_shogun", 23]] },
      { id: "veteran",    en: "Veteran",    ja: "熟練者",   ep: 260, gp: 1500, rec: 2400, foes: [["chimera_dread", 30], ["samurai_shogun", 32], ["tiamat_hydra", 34], ["dkermit_emperor", 34]] },
      { id: "champion",   en: "Champion",   ja: "王者",     ep: 450, gp: 2900, rec: 3400, foes: [["samurai_shogun", 40], ["kaise_alchemist", 41], ["tiamat_hydra", 43], ["bahamut_astral", 45]] },
      { id: "ex",         en: "EX Boss",    ja: "EXボス",   ep: 800, gp: 6000, rec: 4600, foes: [["chimera_dread", 46], ["samurai_shogun", 48], ["tiamat_hydra", 50], ["bahamut_astral", 55]], aceDrop: "bahamut_astral", dropRate: 0.45 },
    ],
    milestones: [
      { ep: 150,  reward: { gp: 2000, stone: "agi", stoneQty: 2 }, labelEn: "2,000 GP + AGI Stone ×2", labelJa: "2,000 GP + 素早さ魔石×2" },
      { ep: 400,  reward: { card: "kaise_alchemist" },             labelEn: "EVENT 4★ Twilight Botanist Kaise", labelJa: "EVENT ★4 黄昏の錬金術師カイセ" },
      { ep: 800,  reward: { card: "chimera_dread", card2: "samurai_shogun" }, labelEn: "EVENT 4★ Chimera + Crimson Shogun", labelJa: "EVENT ★4 キマイラ + 紅蓮の大将軍" },
      { ep: 1400, reward: { card: "tiamat_hydra" },                labelEn: "LIMITED 5★ Primordial Hydra Tiamat", labelJa: "LIMITED ★5 原初竜ティアマト" },
      { ep: 2200, reward: { card: "bahamut_astral", forceType: "ace" }, labelEn: "ACE LIMITED 5★ Astral Sovereign Bahamut!", labelJa: "エース確定 LIMITED ★5 星界竜王バハムート！" },
    ]
  }
];
