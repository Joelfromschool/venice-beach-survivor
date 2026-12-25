// Honeyvale Tactics Advance — game data (original LANZAGAMES world; no third-party names)

export const BUILD_VER = "v2.0.0";

export const JOBS = {
  soldier:   { id: "soldier",   sprite: null, hp: 1.05, mp: 0.6, atk: 1.05, mag: 0.6, def: 1.0, spd: 6, move: 3, jump: 2, range: 1, weapon: "sword", skills: ["powerSlash", "firstAid"], color: "#3b6fd8" },
  paladin:   { id: "paladin",   hp: 1.15, mp: 0.8, atk: 1.0, mag: 0.8, def: 1.2, spd: 5, move: 3, jump: 2, range: 1, weapon: "sword", skills: ["holyBlade", "cure"], color: "#e8c040" },
  monk:      { id: "monk",      hp: 1.2, mp: 0.5, atk: 1.15, mag: 0.5, def: 0.95, spd: 7, move: 4, jump: 3, range: 1, weapon: "fist", skills: ["pummel", "chakra"], color: "#e06030" },
  archer:    { id: "archer",    hp: 0.9, mp: 0.6, atk: 1.0, mag: 0.6, def: 0.85, spd: 7, move: 3, jump: 2, range: 4, weapon: "bow", skills: ["aimShot", "legShot"], color: "#4aa050" },
  blackmage: { id: "blackmage", hp: 0.75, mp: 1.4, atk: 0.6, mag: 1.25, def: 0.7, spd: 5, move: 3, jump: 2, range: 1, weapon: "rod", skills: ["fire", "blizzard", "thunder"], color: "#c04050" },
  whitemage: { id: "whitemage", hp: 0.8, mp: 1.4, atk: 0.6, mag: 1.15, def: 0.75, spd: 5, move: 3, jump: 2, range: 1, weapon: "staff", skills: ["cure", "cura", "protect"], color: "#e8e8f0" },
  dragoon:   { id: "dragoon",   hp: 1.1, mp: 0.6, atk: 1.1, mag: 0.6, def: 1.05, spd: 6, move: 3, jump: 4, range: 1, weapon: "spear", skills: ["jump", "lanceCharge"], color: "#7a4ac0" },
  ninja:     { id: "ninja",     hp: 0.9, mp: 0.7, atk: 1.05, mag: 0.6, def: 0.8, spd: 9, move: 4, jump: 3, range: 1, weapon: "knife", skills: ["throw", "dualStrike"], color: "#404058" },
  darkknight:{ id: "darkknight",hp: 1.1, mp: 0.8, atk: 1.2, mag: 0.8, def: 1.0, spd: 5, move: 3, jump: 2, range: 1, weapon: "sword", skills: ["darkness", "drain"], color: "#3a2a50" },
  geomancer: { id: "geomancer", hp: 1.0, mp: 1.0, atk: 0.9, mag: 1.0, def: 1.0, spd: 6, move: 3, jump: 2, range: 1, weapon: "bell", skills: ["terrain", "quake"], color: "#9a7040" },
  bluemage:  { id: "bluemage",  hp: 0.9, mp: 1.2, atk: 0.8, mag: 1.05, def: 0.85, spd: 6, move: 3, jump: 2, range: 1, weapon: "rod", skills: ["goblinPunch", "fire"], color: "#3b6fb5" },
  sage:      { id: "sage",      hp: 0.85, mp: 1.3, atk: 0.7, mag: 1.15, def: 0.8, spd: 5, move: 3, jump: 2, range: 2, weapon: "staff", skills: ["cure", "thunder", "potionToss"], color: "#d0d0c8" },
  hunter:    { id: "hunter",    hp: 0.9, mp: 0.6, atk: 1.0, mag: 0.6, def: 0.85, spd: 7, move: 4, jump: 3, range: 4, weapon: "bow", skills: ["aimShot", "legShot"], color: "#5a9a40" },
  fighter:   { id: "fighter",   hp: 1.15, mp: 0.5, atk: 1.15, mag: 0.5, def: 1.0, spd: 6, move: 3, jump: 2, range: 1, weapon: "sword", skills: ["powerSlash", "pummel"], color: "#c07030" },
  bandit:    { id: "bandit",    hp: 0.95, mp: 0.4, atk: 1.0, mag: 0.4, def: 0.85, spd: 7, move: 4, jump: 2, range: 1, weapon: "knife", skills: ["dualStrike"], color: "#6b4a2e" },
  goblin:    { id: "goblin",    hp: 0.85, mp: 0.4, atk: 0.95, mag: 0.4, def: 0.8, spd: 7, move: 3, jump: 2, range: 1, weapon: "knife", skills: ["goblinPunch"], color: "#7aa83a" },
  imp:       { id: "imp",       hp: 0.8, mp: 1.0, atk: 0.8, mag: 1.0, def: 0.7, spd: 8, move: 4, jump: 4, range: 1, weapon: "rod", skills: ["fire"], color: "#8a4ab8" },
  knight:    { id: "knight",    hp: 1.15, mp: 0.5, atk: 1.05, mag: 0.5, def: 1.2, spd: 5, move: 3, jump: 2, range: 1, weapon: "sword", skills: ["powerSlash"], color: "#9aa3b2" },
  redmage:   { id: "redmage",   hp: 0.85, mp: 1.2, atk: 0.75, mag: 1.05, def: 0.75, spd: 6, move: 3, jump: 2, range: 1, weapon: "rod", skills: ["fire", "blizzard"], color: "#b8323a" },
  tyrant:    { id: "tyrant",    hp: 1.8, mp: 1.0, atk: 1.25, mag: 1.0, def: 1.2, spd: 5, move: 3, jump: 2, range: 1, weapon: "sword", skills: ["darkness", "quake"], color: "#3a3448" },
};
export const JOB_LIST = ["soldier", "paladin", "monk", "archer", "blackmage", "whitemage", "dragoon", "ninja", "darkknight", "geomancer", "bluemage", "sage"];

// kind: phys | magic | heal | buff
// tags used by laws: fire, ice, thunder, sword, bow, heal, item, jump, dark
export const SKILLS = {
  attack:     { id: "attack", kind: "phys", power: 1.0, mp: 0, range: 0, aoe: 0, tags: ["attack"] },
  powerSlash: { id: "powerSlash", kind: "phys", power: 1.45, mp: 4, range: 1, aoe: 0, tags: ["sword", "skill"] },
  firstAid:   { id: "firstAid", kind: "heal", power: 0.9, mp: 4, range: 1, aoe: 0, tags: ["heal"], self: true },
  holyBlade:  { id: "holyBlade", kind: "phys", power: 1.5, mp: 6, range: 1, aoe: 0, tags: ["sword", "holy"], element: "holy" },
  cure:       { id: "cure", kind: "heal", power: 1.2, mp: 6, range: 3, aoe: 0, tags: ["heal"] },
  cura:       { id: "cura", kind: "heal", power: 1.9, mp: 12, range: 3, aoe: 1, tags: ["heal"] },
  protect:    { id: "protect", kind: "buff", power: 0, mp: 6, range: 3, aoe: 0, tags: ["buff"], buff: "protect" },
  pummel:     { id: "pummel", kind: "phys", power: 1.4, mp: 3, range: 1, aoe: 0, tags: ["skill"] },
  chakra:     { id: "chakra", kind: "heal", power: 1.0, mp: 0, range: 0, aoe: 0, tags: ["heal"], self: true, restoreMp: 8 },
  aimShot:    { id: "aimShot", kind: "phys", power: 1.35, mp: 4, range: 4, aoe: 0, tags: ["bow"], sure: true },
  legShot:    { id: "legShot", kind: "phys", power: 0.9, mp: 4, range: 4, aoe: 0, tags: ["bow"], slow: true },
  fire:       { id: "fire", kind: "magic", power: 1.5, mp: 8, range: 3, aoe: 1, tags: ["fire", "magic"], element: "fire" },
  blizzard:   { id: "blizzard", kind: "magic", power: 1.5, mp: 8, range: 3, aoe: 1, tags: ["ice", "magic"], element: "ice" },
  thunder:    { id: "thunder", kind: "magic", power: 1.5, mp: 8, range: 3, aoe: 1, tags: ["thunder", "magic"], element: "thunder" },
  jump:       { id: "jump", kind: "phys", power: 1.7, mp: 6, range: 3, aoe: 0, tags: ["jump", "skill"], ignoreFacing: true },
  lanceCharge:{ id: "lanceCharge", kind: "phys", power: 1.35, mp: 4, range: 2, aoe: 0, tags: ["skill"] },
  throw:      { id: "throw", kind: "phys", power: 1.2, mp: 3, range: 3, aoe: 0, tags: ["skill"] },
  dualStrike: { id: "dualStrike", kind: "phys", power: 1.5, mp: 5, range: 1, aoe: 0, tags: ["skill"] },
  darkness:   { id: "darkness", kind: "phys", power: 1.8, mp: 8, range: 1, aoe: 1, tags: ["dark", "sword"], recoil: 0.15 },
  drain:      { id: "drain", kind: "magic", power: 1.1, mp: 6, range: 3, aoe: 0, tags: ["dark", "magic"], drain: true },
  terrain:    { id: "terrain", kind: "magic", power: 1.35, mp: 5, range: 3, aoe: 1, tags: ["magic", "earth"], element: "earth" },
  quake:      { id: "quake", kind: "magic", power: 1.6, mp: 12, range: 3, aoe: 1, tags: ["magic", "earth"], element: "earth" },
  goblinPunch:{ id: "goblinPunch", kind: "phys", power: 1.3, mp: 4, range: 1, aoe: 0, tags: ["skill"] },
  potionToss: { id: "potionToss", kind: "heal", power: 1.0, mp: 2, range: 3, aoe: 0, tags: ["item", "heal"] },
  potion:     { id: "potion", kind: "heal", power: 1.1, mp: 0, range: 1, aoe: 0, tags: ["item", "heal"], item: "potion" },
  phoenix:    { id: "phoenix", kind: "revive", power: 0.5, mp: 0, range: 1, aoe: 0, tags: ["item"], item: "phoenix" },
};

export const ITEMS = {
  bronzeSword: { id: "bronzeSword", slot: "weapon", type: "sword", atk: 4, price: 200, teaches: "powerSlash", ap: 100 },
  ironSword:   { id: "ironSword", slot: "weapon", type: "sword", atk: 7, price: 600, teaches: "firstAid", ap: 150 },
  holySaber:   { id: "holySaber", slot: "weapon", type: "sword", atk: 9, price: 1200, teaches: "holyBlade", ap: 200 },
  knuckle:     { id: "knuckle", slot: "weapon", type: "fist", atk: 5, price: 300, teaches: "pummel", ap: 100 },
  tigerClaw:   { id: "tigerClaw", slot: "weapon", type: "fist", atk: 8, price: 900, teaches: "chakra", ap: 150 },
  shortbow:    { id: "shortbow", slot: "weapon", type: "bow", atk: 4, price: 250, teaches: "aimShot", ap: 100 },
  longbow:     { id: "longbow", slot: "weapon", type: "bow", atk: 7, price: 800, teaches: "legShot", ap: 150 },
  flameRod:    { id: "flameRod", slot: "weapon", type: "rod", atk: 3, mag: 5, price: 500, teaches: "fire", ap: 100 },
  thunderRod:  { id: "thunderRod", slot: "weapon", type: "rod", atk: 3, mag: 7, price: 900, teaches: "thunder", ap: 150 },
  whiteStaff:  { id: "whiteStaff", slot: "weapon", type: "staff", atk: 3, mag: 5, price: 450, teaches: "cure", ap: 100 },
  sageStaff:   { id: "sageStaff", slot: "weapon", type: "staff", atk: 4, mag: 8, price: 1100, teaches: "cura", ap: 200 },
  lance:       { id: "lance", slot: "weapon", type: "spear", atk: 6, price: 500, teaches: "jump", ap: 150 },
  kunai:       { id: "kunai", slot: "weapon", type: "knife", atk: 5, price: 400, teaches: "throw", ap: 100 },
  darkBlade:   { id: "darkBlade", slot: "weapon", type: "sword", atk: 10, price: 1400, teaches: "darkness", ap: 200 },
  earthBell:   { id: "earthBell", slot: "weapon", type: "bell", atk: 4, mag: 5, price: 500, teaches: "terrain", ap: 100 },
  leatherArmor:{ id: "leatherArmor", slot: "armor", def: 3, hp: 10, price: 200, teaches: "protect", ap: 100 },
  chainMail:   { id: "chainMail", slot: "armor", def: 6, hp: 20, price: 700, teaches: "dualStrike", ap: 150 },
  mageRobe:    { id: "mageRobe", slot: "armor", def: 3, mp: 12, price: 400, teaches: "blizzard", ap: 100 },
  plateArmor:  { id: "plateArmor", slot: "armor", def: 9, hp: 30, price: 1300, teaches: "lanceCharge", ap: 200 },
  potion:      { id: "potion", slot: "use", price: 50 },
  phoenix:     { id: "phoenix", slot: "use", price: 150 },
};

export const CAST = {
  pinco:     { id: "pinco", sprite: "pinco", job: "paladin", jobs: ["paladin", "soldier"], weapon: "bronzeSword", armor: "leatherArmor" },
  pooh:      { id: "pooh", sprite: "pooh", job: "monk", jobs: ["monk", "fighter"], weapon: "knuckle", armor: "leatherArmor" },
  bean:      { id: "bean", sprite: "bean", job: "archer", jobs: ["archer", "hunter"], weapon: "shortbow", armor: "leatherArmor" },
  kaise:     { id: "kaise", sprite: "kaise", job: "whitemage", jobs: ["whitemage", "sage"], weapon: "whiteStaff", armor: "mageRobe" },
  asmon:     { id: "asmon", sprite: "asmon", job: "darkknight", jobs: ["darkknight", "soldier"], weapon: "ironSword", armor: "chainMail" },
  mogu:      { id: "mogu", sprite: "mogu", job: "geomancer", jobs: ["geomancer", "blackmage"], weapon: "earthBell", armor: "mageRobe" },
  bronny:    { id: "bronny", sprite: "bronny", job: "dragoon", jobs: ["dragoon", "fighter"], weapon: "lance", armor: "chainMail" },
  kermit:    { id: "kermit", sprite: "kermit", job: "bluemage", jobs: ["bluemage", "blackmage"], weapon: "flameRod", armor: "mageRobe" },
  darkkermit:{ id: "darkkermit", sprite: "darkkermit", job: "ninja", jobs: ["ninja", "bluemage"], weapon: "kunai", armor: "leatherArmor" },
  pooping:   { id: "pooping", sprite: "pooping", job: "sage", jobs: ["sage", "whitemage"], weapon: "sageStaff", armor: "mageRobe" },
  babybean:  { id: "babybean", sprite: "babybean", job: "hunter", jobs: ["hunter", "archer"], weapon: "shortbow", armor: "leatherArmor" },
};

// Laws: forbid / recommend match skill tags or ids
export const LAWS = {
  noFire:    { id: "noFire", kind: "forbid", match: ["fire"] },
  noItems:   { id: "noItems", kind: "forbid", match: ["item"] },
  noIce:     { id: "noIce", kind: "forbid", match: ["ice"] },
  noBows:    { id: "noBows", kind: "forbid", match: ["bow"] },
  recSwords: { id: "recSwords", kind: "recommend", match: ["sword"] },
  recHeal:   { id: "recHeal", kind: "recommend", match: ["heal"] },
  recMagic:  { id: "recMagic", kind: "recommend", match: ["magic"] },
  recJump:   { id: "recJump", kind: "recommend", match: ["jump"] },
};

// Maps: rows of chars. terrain letter + height digit.
// g grass, c cobble, s stone rampart, n snow, w water, l lava, b bridge, d dirt, f forest
function parseMap(rows) {
  const h = rows.length, w = rows[0].length / 2;
  const tiles = [];
  for (let y = 0; y < h; y++) {
    const row = [];
    for (let x = 0; x < w; x++) {
      const t = rows[y][x * 2], hh = +rows[y][x * 2 + 1];
      row.push({ t, h: hh });
    }
    tiles.push(row);
  }
  return { w, h, tiles };
}

export const MAPS = {
  meadow: parseMap([
    "g0g0g0g1g1g0g0g0",
    "g0g0g1g1g2g1g0g0",
    "g0d0g1g2g2g1d0g0",
    "d0d0g0g1g1g0d0d0",
    "g0w0w0d0d0w0w0g0",
    "g0g0b0d0d0b0g0g0",
    "g0g0g0g0g0g0g0g1",
    "g0g0g0g0g0g0g1g1",
  ]),
  bridge: parseMap([
    "g1g1g0g0g0g0g1g1",
    "g1c1c1c0c0c1c1g1",
    "g0c1c1c0c0c1c1g0",
    "w0w0w0b0b0w0w0w0",
    "w0w0w0b0b0w0w0w0",
    "g0c0c1c1c1c1c0g0",
    "g1c0c0c1c1c0c0g1",
    "g1g1g0g0g0g0g1g1",
  ]),
  snow: parseMap([
    "n1n1n2n2n2n1n1n0",
    "n1n2n2s3s3n2n1n0",
    "n0n1n2s3s3n2n1n0",
    "n0n0n1n2n2n1n0n0",
    "n0w0w0n1n1w0w0n0",
    "n0n0n1n1n1n1n0n0",
    "n1n1n0n0n0n0n1n1",
    "n1n2n1n0n0n1n2n2",
  ]),
  ramparts: parseMap([
    "s3s3s3s2s2s3s3s3",
    "s3c2c2c2c2c2c2s3",
    "s2c2c1c1c1c1c2s2",
    "c1c1c1c0c0c1c1c1",
    "c0c0c0c0c0c0c0c0",
    "c0c1c1c0c0c1c1c0",
    "g0c0c1c1c1c1c0g0",
    "g0g0c0c0c0c0g0g0",
  ]),
  lava: parseMap([
    "s2s2s1s1s1s1s2s2",
    "s2d1l0l0l0l0d1s2",
    "s1d1l0d2d2l0d1s1",
    "s1l0l0d2d2l0l0s1",
    "d0d1b0d1d1b0d1d0",
    "d0d0d1d1d1d1d0d0",
    "d0d0d0d1d1d0d0d0",
    "d0d0d0d0d0d0d0d0",
  ]),
  woods: parseMap([
    "f1f1g0g0g0f1f1f0",
    "f1g0g0g1g1g0g0f1",
    "g0g0g1g2g2g1g0g0",
    "g0d0g1g1g1g1d0g0",
    "g0d0d0g0g0d0d0g0",
    "f0g0g0g0g0g0g0f0",
    "f0f1g0g0g0g0f1f0",
    "g0f1f1g0g0f1f1g0",
  ]),
};

export const MISSIONS = [
  { id: "m1", type: "story", map: "meadow", law: ["noFire", "recSwords"], reward: 300, lv: 1,
    allies: [[0, 7], [2, 7], [1, 5], [3, 6]],
    foes: [{ s: "goblin", x: 5, y: 1 }, { s: "goblin", x: 6, y: 0 }, { s: "bandit", x: 4, y: 0 }] },
  { id: "m2", type: "story", map: "bridge", law: ["noItems", "recHeal"], reward: 450, lv: 2, unlock: "m1", join: "asmon",
    allies: [[3, 7], [4, 7], [2, 7], [5, 7]],
    foes: [{ s: "bandit", x: 3, y: 1 }, { s: "bandit", x: 4, y: 1 }, { s: "goblin", x: 1, y: 2 }, { s: "redmage", x: 6, y: 0 }] },
  { id: "d1", type: "dispatch", reward: 350, lv: 2, unlock: "m1", join: "mogu", days: 1 },
  { id: "m3", type: "story", map: "snow", law: ["noIce", "recMagic"], reward: 600, lv: 3, unlock: "m2", join: "bronny",
    allies: [[1, 7], [2, 7], [3, 7], [4, 7], [0, 6]],
    foes: [{ s: "imp", x: 3, y: 1 }, { s: "imp", x: 4, y: 1 }, { s: "knight", x: 3, y: 2 }, { s: "redmage", x: 6, y: 0 }] },
  { id: "d2", type: "dispatch", reward: 500, lv: 3, unlock: "m3", join: "kermit", days: 1 },
  { id: "m4", type: "story", map: "ramparts", law: ["noBows", "recJump"], reward: 800, lv: 4, unlock: "m3", join: "pooping",
    allies: [[2, 7], [3, 7], [4, 7], [5, 7], [1, 6]],
    foes: [{ s: "knight", x: 2, y: 1 }, { s: "knight", x: 5, y: 1 }, { s: "redmage", x: 3, y: 0 }, { s: "imp", x: 6, y: 2 }] },
  { id: "d3", type: "dispatch", reward: 650, lv: 4, unlock: "m4", join: "darkkermit", days: 1 },
  { id: "m5", type: "story", map: "lava", law: ["noFire", "recHeal"], reward: 1200, lv: 5, unlock: "m4", join: "babybean", boss: true,
    allies: [[2, 7], [3, 7], [4, 7], [5, 7], [3, 6]],
    foes: [{ s: "boss", x: 3, y: 2, boss: true }, { s: "knight", x: 1, y: 1 }, { s: "knight", x: 6, y: 1 }, { s: "redmage", x: 4, y: 0 }] },
];

export const SKIRMISH = { id: "skirmish", type: "skirmish", map: "woods", law: ["noItems", "recSwords"], reward: 250, lv: 0,
  allies: [[1, 7], [2, 7], [3, 7], [4, 7], [5, 7]],
  foes: [{ s: "bandit", x: 2, y: 1 }, { s: "goblin", x: 4, y: 0 }, { s: "goblin", x: 5, y: 1 }, { s: "imp", x: 6, y: 0 }] };

// Scenery standing on map tiles (blocks movement).
export const DECOR = {
  meadow: [[0,0,"tree"],[1,0,"bush"],[7,0,"tree"],[0,1,"tree"],[7,2,"rock"],[0,5,"crate"],[7,5,"bush"]],
  bridge: [[0,0,"tree"],[7,0,"tree"],[0,1,"lantern"],[7,2,"crate"],[0,5,"barrel"],[7,5,"bush"],[2,2,"lantern"]],
  snow: [[0,0,"snowpine"],[1,0,"snowpine"],[7,0,"snowpine"],[0,2,"snowrock"],[7,3,"snowpine"],[0,5,"crystal"],[7,5,"snowrock"]],
  ramparts: [[0,0,"banner"],[7,0,"banner"],[0,1,"pillar"],[7,1,"pillar"],[0,4,"crate"],[7,4,"barrel"],[0,7,"lantern"],[7,7,"lantern"]],
  lava: [[0,0,"pillar"],[7,0,"pillar"],[0,6,"rock"],[7,6,"rock"],[0,7,"pillar"],[7,7,"pillar"]],
  woods: [[0,0,"pine"],[1,0,"tree"],[7,0,"pine"],[0,1,"tree"],[7,2,"tree"],[0,6,"pine"],[7,6,"pine"],[1,6,"bush"],[6,6,"bush"]],
};
