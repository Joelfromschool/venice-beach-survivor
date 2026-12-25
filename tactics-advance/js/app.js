
import { BUILD_VER, JOBS, JOB_LIST, SKILLS, ITEMS, CAST, MISSIONS, SKIRMISH, LAWS } from "./data.js";
import { t, n, getLang, setLang } from "./i18n.js";
import * as audio from "./audio.js";
import { Battle, spriteCanvas, statsFor } from "./battle.js";

const SAVE_KEY = "hta_save_v1";
const app = document.getElementById("app");

function defaultSave() {
  const units = {};
  for (const id of ["pinco", "pooh", "bean", "kaise"]) units[id] = newUnit(id);
  return {
    gil: 500, jp: 0, units, roster: ["pinco", "pooh", "bean", "kaise"],
    inv: { bronzeSword: 1, knuckle: 1, shortbow: 1, whiteStaff: 1, leatherArmor: 2, potion: 3, phoenix: 1 },
    cleared: [], deployed: ["pinco", "pooh", "bean", "kaise"],
    auto: false, speed: 1, cheat: false,
  };
}
function newUnit(id) {
  const c = CAST[id];
  return { id, level: 1, exp: 0, job: c.job, weapon: c.weapon, armor: c.armor, learned: [], ap: {} };
}
function loadSave() {
  try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (s && s.units) return s; } catch (e) {}
  return null;
}
function writeSave(s) { localStorage.setItem(SAVE_KEY, JSON.stringify(s)); }

const state = {
  screen: "title",
  save: loadSave(),
  battle: null,
  mission: null,
  selUnit: null,
  toast: "",
  deployPick: null,
  dispatchPick: null,
  resetArmed: false,
};

function unlockedMission(m) {
  if (state.save.cheat) return true;
  if (!m.unlock) return true;
  return state.save.cleared.includes(m.unlock);
}

function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }

function portraitURL(sprite, scale = 3) {
  const c = spriteCanvas(sprite, "front", 0, false);
  const o = document.createElement("canvas");
  o.width = 32 * scale; o.height = 32 * scale;
  const ctx = o.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(c, 0, 0, o.width, o.height);
  return o.toDataURL();
}

function topBar(title, backTo) {
  return '<div class="topbar">' +
    '<a class="iconbtn" href="../" aria-label="' + t("home") + '"><svg viewBox="0 0 16 16" width="18" height="18" shape-rendering="crispEdges" aria-hidden="true"><path fill="#f0d070" d="M8 1L1 7h2v7h4v-4h2v4h4V7h2z"/><path fill="#8a5a10" d="M7 10h2v4H7z"/></svg></a>' +
    (backTo ? '<button class="iconbtn" data-go="' + backTo + '">◀</button>' : "") +
    '<div class="topbar-title">' + esc(title) + '</div>' +
    '<div class="topbar-gil">' + (state.save ? t("gil") + " " + state.save.gil : "") + '</div>' +
  '</div>';
}

function render() {
  if (state.battle && state.screen !== "battle") { state.battle.destroy(); state.battle = null; }
  const s = state.screen;
  if (s === "title") renderTitle();
  else if (s === "world") renderWorld();
  else if (s === "pub") renderPub();
  else if (s === "shop") renderShop();
  else if (s === "roster") renderRoster();
  else if (s === "options") renderOptions();
  else if (s === "deploy") renderDeploy();
  else if (s === "battle") renderBattleShell();
  else if (s === "result") renderResult();
  else if (s === "dispatch") renderDispatch();
  document.documentElement.lang = getLang();
}

function go(screen) { state.screen = screen; render(); }

function renderTitle() {
  audio.playBgm("title");
  const has = !!loadSave();
  app.innerHTML = '<div class="screen title-screen">' +
    '<a class="iconbtn home-abs" href="../" aria-label="' + t("home") + '"><svg viewBox="0 0 16 16" width="18" height="18" shape-rendering="crispEdges" aria-hidden="true"><path fill="#f0d070" d="M8 1L1 7h2v7h4v-4h2v4h4V7h2z"/><path fill="#8a5a10" d="M7 10h2v4H7z"/></svg></a>' +
    '<canvas id="title-art" class="title-art" width="240" height="150"></canvas>' +
    '<div class="title-logo">' +
      '<div class="logo-small">LANZAGAMES</div>' +
      '<h1>' + esc(t("title")) + '</h1>' +
      '<div class="logo-sub">' + esc(t("subtitle")) + '</div>' +
    '</div>' +
    '<div class="title-menu">' +
      '<button class="btn primary" data-act="new">' + t("newGame") + '</button>' +
      (has ? '<button class="btn" data-act="cont">' + t("continue") + '</button>' : "") +
      '<button class="btn" data-go="options">' + t("options") + '</button>' +
    '</div>' +
    '<div class="ver">' + BUILD_VER + '</div>' +
  '</div>';
  drawTitleArt();
}

function drawTitleArt() {
  const cv = document.getElementById("title-art");
  if (!cv) return;
  const W = 240, H = 150;
  cv.width = W; cv.height = H;
  const ctx = cv.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  const bands = ["#3a6fc0", "#4f86d0", "#6aa0dc", "#8ab8e6", "#a8ccf0"];
  bands.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(0, i * 18, W, 18); });
  ctx.fillStyle = "#ffe58a"; ctx.fillRect(190, 14, 18, 18); ctx.fillStyle = "#fff4c0"; ctx.fillRect(193, 17, 12, 12);
  ctx.fillStyle = "#4f9a52";
  for (let x = 0; x < W; x++) { const h = 70 + Math.round(8 * Math.sin(x / 30)); ctx.fillRect(x, h, 1, 30); }
  ctx.fillStyle = "#6fbf4a"; ctx.fillRect(0, 86, W, 64);
  for (let y = 0; y < 4; y++) for (let x = 0; x < 6; x++) {
    const cx = 120 + (x - y) * 16, cy = 108 + (x + y) * 8;
    ctx.fillStyle = (x + y) % 2 ? "#7cc955" : "#6fbf4a";
    for (let j = -8; j < 8; j++) { const half = (8 - Math.abs(j + 0.5)) * 2; ctx.fillRect(Math.round(cx - half), cy + j, Math.round(half * 2), 1); }
  }
  ["pinco", "pooh", "bean", "kaise", "asmon"].forEach((id, i) => {
    const img = spriteCanvas(id, "front", 0, false);
    ctx.drawImage(img, 26 + i * 40, 88 + (i % 2) * 6);
  });
}

function renderWorld() {
  audio.playBgm("world");
  app.innerHTML = '<div class="screen world-screen">' +
    topBar(t("clan")) +
    '<div class="world-wrap"><canvas id="world" class="world-canvas" width="220" height="160"></canvas>' +
      '<div class="world-hint">' + esc(t("worldHint")) + '</div>' +
    '</div>' +
    '<div class="world-actions">' +
      '<button class="btn" data-go="pub">' + t("pub") + '</button>' +
      '<button class="btn" data-go="shop">' + t("shop") + '</button>' +
      '<button class="btn" data-go="roster">' + t("roster") + '</button>' +
      '<button class="btn" data-go="options">' + t("options") + '</button>' +
    '</div>' +
  '</div>';
  drawWorld();
}

let PLACES = [];

function drawWorld() {
  const cv = document.getElementById("world");
  if (!cv) return;
  const rect = cv.parentElement.getBoundingClientRect();
  const px = 2; // css px per art pixel
  const W = Math.max(150, Math.round(rect.width / px));
  const H = Math.max(140, Math.round(rect.height / px));
  cv.width = W; cv.height = H;
  const ctx = cv.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  const R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };

  // meadow with checker grass and speckles
  R(0, 0, W, H, "#6fbf4a");
  for (let y = 0; y < H; y += 6) for (let x = 0; x < W; x += 6) {
    if (((x / 6) + (y / 6)) % 2 === 0) R(x, y, 6, 6, "#74c44e");
  }
  let seed = 12345;
  const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  for (let i = 0; i < (W * H) / 90; i++) {
    const x = Math.floor(rnd() * W), y = Math.floor(rnd() * H);
    R(x, y, 1, 2, i % 3 ? "#5aa83c" : "#8fd866");
    if (i % 7 === 0) { R(x + 3, y + 2, 1, 1, i % 2 ? "#f4e36a" : "#f6f0ff"); }
  }

  // layout anchors as fractions so portrait and landscape both compose well
  const P = {
    pub: [0.22, 0.30], shop: [0.60, 0.24], roster: [0.80, 0.36],
    skirmish: [0.30, 0.66], m1: [0.70, 0.62],
  };
  const at = (k) => [Math.round(P[k][0] * W), Math.round(P[k][1] * H)];

  // distant hills / mountains along the top
  const mtn = (mx, base, hw, hh, rock, snow) => {
    for (let j = 0; j < hh; j++) {
      const half = Math.round((j + 1) * hw / hh);
      R(mx - half, base - hh + j, half * 2, 1, rock);
    }
    for (let j = 0; j < Math.round(hh * 0.38); j++) {
      const half = Math.round((j + 1) * hw / hh);
      R(mx - half + (j % 2), base - hh + j, half * 2 - (j % 2), 1, snow);
    }
    // shaded right slope
    for (let j = 2; j < hh; j++) R(mx + Math.round(j * hw / hh) - 2, base - hh + j, 2, 1, "#6d7388");
  };
  const top = Math.round(H * 0.16);
  mtn(Math.round(W * 0.10), top, 26, 22, "#8d93a6", "#eef4fb");
  mtn(Math.round(W * 0.36), top - 2, 34, 28, "#848aa0", "#f6fbff");
  mtn(Math.round(W * 0.66), top, 28, 22, "#8d93a6", "#eef4fb");
  mtn(Math.round(W * 0.92), top + 2, 24, 20, "#848aa0", "#eef4fb");
  // foothill band
  R(0, top, W, 3, "#5aa83c");

  // river winding top to bottom
  const riverX = (y) => Math.round(W * 0.47 + Math.sin(y / 26) * W * 0.06);
  for (let y = top - 6; y < H; y++) {
    const x = riverX(y);
    R(x - 1, y, 14, 1, "#2f6cba");
    R(x, y, 12, 1, "#3f86d8");
    if ((y + Math.floor(y / 7)) % 6 === 0) R(x + 2 + (y % 5), y, 4, 1, "#8cc4f4");
    R(x - 2, y, 1, 1, "#c8a86a"); R(x + 13, y, 1, 1, "#c8a86a");
  }

  // dirt roads connecting places
  const road = (x0, y0, x1, y1) => {
    R(Math.min(x0, x1), y0 - 3, Math.abs(x1 - x0) + 6, 6, "#d8bc80");
    R(Math.min(x0, x1), y0 - 3, Math.abs(x1 - x0) + 6, 1, "#c4a468");
    R(x1, Math.min(y0, y1), 6, Math.abs(y1 - y0) + 3, "#d8bc80");
    R(x1 + 5, Math.min(y0, y1), 1, Math.abs(y1 - y0) + 3, "#c4a468");
  };
  const pub = at("pub"), shop = at("shop"), ros = at("roster"), sk = at("skirmish"), m1 = at("m1");
  road(pub[0], pub[1] + 16, ros[0], ros[1] + 16);
  road(pub[0], pub[1] + 16, pub[0], sk[1] + 6);
  road(ros[0], ros[1] + 16, ros[0], m1[1] + 4);
  road(shop[0], shop[1] + 16, shop[0], pub[1] + 16);

  // bridge where the horizontal road crosses the river
  const by = pub[1] + 16;
  const bx = riverX(by);
  R(bx - 4, by - 5, 20, 10, "#a06e34");
  for (let i = 0; i < 5; i++) R(bx - 3 + i * 4, by - 4, 1, 8, "#7a5024");
  R(bx - 4, by - 6, 20, 1, "#5c3a18"); R(bx - 4, by + 5, 20, 1, "#5c3a18");

  const house = (x, y, roof, roofD, wall) => {
    x -= 14;
    // shadow
    R(x - 2, y + 26, 32, 2, "#4e9438");
    // roof
    for (let j = 0; j < 11; j++) {
      const inset = 10 - j;
      R(x - 3 + inset, y + j, 34 - inset * 2, 1, j < 2 ? roofD : roof);
    }
    R(x - 4, y + 10, 36, 2, roofD);
    // chimney
    R(x + 20, y - 2, 4, 7, "#8a6a5a"); R(x + 20, y - 3, 4, 1, "#5a4038");
    // walls
    R(x, y + 12, 28, 14, wall);
    R(x, y + 12, 2, 14, "#d8c8a0");
    R(x + 25, y + 12, 3, 14, "#c8b48c");
    // timber
    R(x, y + 18, 28, 1, "#b89a6a");
    // door
    R(x + 11, y + 16, 6, 10, "#6b4422"); R(x + 12, y + 17, 4, 9, "#8a5a2c"); R(x + 15, y + 21, 1, 1, "#f0d070");
    // windows
    R(x + 3, y + 15, 5, 5, "#5a3a1e"); R(x + 4, y + 16, 3, 3, "#f4e08a");
    R(x + 20, y + 15, 5, 5, "#5a3a1e"); R(x + 21, y + 16, 3, 3, "#f4e08a");
    R(x - 1, y + 26, 30, 1, "#1b1424");
  };
  house(pub[0], pub[1] - 6, "#c04840", "#8a2c28", "#efe0b8");
  house(shop[0], shop[1] - 6, "#3a6ab0", "#24467e", "#efe0b8");
  house(ros[0], ros[1] - 6, "#7a4aa0", "#52306e", "#efe0b8");
  // shop awning
  for (let i = 0; i < 6; i++) R(shop[0] - 15 + i * 5, shop[1] + 6, 5, 3, i % 2 ? "#f4f0e0" : "#d84838");

  const tree = (x, y, big) => {
    const s = big ? 1 : 0;
    R(x + 4, y + 12 + s * 3, 3, 6, "#6b4422"); R(x + 4, y + 12 + s * 3, 1, 6, "#8a5a2c");
    const crown = (cx, cy, rx, ry, c) => {
      for (let j = -ry; j <= ry; j++) {
        const half = Math.round(rx * Math.sqrt(Math.max(0, 1 - (j * j) / (ry * ry))));
        R(cx - half, cy + j, half * 2 + 1, 1, c);
      }
    };
    crown(x + 5, y + 7, 8 + s * 2, 8 + s * 2, "#1f5424");
    crown(x + 5, y + 6, 7 + s * 2, 7 + s * 2, "#2f7a32");
    crown(x + 3, y + 4, 4 + s, 4 + s, "#4aa04a");
    R(x + 2, y + 2, 2, 1, "#7ccf62");
  };
  const spots = [];
  for (let i = 0; i < 26; i++) {
    const x = (i * 71 + 9) % (W - 14);
    const y = top + 8 + ((i * 43 + 5) % (H - top - 26));
    // keep off buildings and roads roughly
    const near = [pub, shop, ros].some(p => Math.abs(p[0] - x) < 26 && Math.abs(p[1] - y) < 30);
    if (near) continue;
    if (Math.abs(riverX(y) + 6 - x) < 14) continue;
    spots.push([x, y, i % 3 === 0]);
  }
  spots.forEach(p => tree(p[0], p[1], p[2]));

  // skirmish woods clearing
  R(sk[0] - 22, sk[1] - 4, 46, 26, "#3d7e30");
  R(sk[0] - 20, sk[1] - 2, 42, 22, "#468a36");
  tree(sk[0] - 20, sk[1] - 8, true); tree(sk[0] - 4, sk[1] - 4, false); tree(sk[0] + 8, sk[1] - 9, true);

  // mission flag
  R(m1[0], m1[1] - 10, 2, 22, "#5a3a1e");
  R(m1[0] + 2, m1[1] - 10, 12, 8, "#d83838");
  R(m1[0] + 2, m1[1] - 10, 12, 1, "#f07070");
  R(m1[0] + 12, m1[1] - 8, 2, 4, "#d83838");
  R(m1[0] - 1, m1[1] + 12, 4, 2, "#3a2a1a");

  // flowers near roads
  ctx.font = "7px Silkscreen, monospace";
  ctx.textAlign = "center";
  const lab = (x, y, text) => {
    const w = Math.ceil(ctx.measureText(text).width) + 6;
    R(Math.round(x - w / 2 - 1), y - 8, w + 2, 11, "#1b1424");
    R(Math.round(x - w / 2), y - 7, w, 9, "#f6efd8");
    ctx.fillStyle = "#2a2040"; ctx.fillText(text, x, y);
  };
  lab(pub[0], pub[1] - 12, t("pub"));
  lab(shop[0] + 2, shop[1] - 12, t("shop"));
  lab(ros[0], ros[1] + 32, t("roster"));
  lab(sk[0] - 4, sk[1] + 26, t("skirmish"));

  PLACES = [
    { id: "pub", x: pub[0], y: pub[1] + 6 },
    { id: "shop", x: shop[0], y: shop[1] + 6 },
    { id: "roster", x: ros[0], y: ros[1] + 6 },
    { id: "skirmish", x: sk[0], y: sk[1] + 6 },
    { id: "m1", x: m1[0] + 4, y: m1[1] },
  ];
  cv.onclick = (e) => {
    const r = cv.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width * W;
    const y = (e.clientY - r.top) / r.height * H;
    let best = null, bd = 34;
    for (const p of PLACES) { const d = Math.hypot(p.x - x, p.y - y); if (d < bd) { bd = d; best = p; } }
    if (!best) return;
    audio.sfx("tap");
    if (best.id === "skirmish") { state.mission = SKIRMISH; state.deployPick = null; go("deploy"); }
    else if (best.id === "m1") go("pub");
    else go(best.id);
  };
}

function lawLine(m) {
  if (!m.law) return "";
  const f = LAWS[m.law[0]], r = LAWS[m.law[1]];
  return '<span class="law-f">' + t("lawForbid") + ": " + esc(n(f.id)) + '</span> <span class="law-r">' + t("lawRec") + ": " + esc(n(r.id)) + '</span>';
}
function renderPub() {
  audio.playBgm("pub");
  const rows = MISSIONS.map(m => {
    const open = unlockedMission(m);
    const done = state.save.cleared.includes(m.id);
    return '<div class="mission ' + (open ? "" : "locked") + '">' +
      '<div class="mission-head"><b>' + esc(n(m.id)) + '</b><span class="tag">' + (m.type === "dispatch" ? t("dispatch") : t("story")) + '</span>' + (done ? '<span class="tag done">' + t("cleared") + '</span>' : "") + '</div>' +
      '<div class="mission-meta">' + lawLine(m) + " " + t("reward") + ": " + m.reward + " " + t("gil") + '</div>' +
      '<button class="btn small" ' + (open ? "" : "disabled") + ' data-mission="' + m.id + '">' + (open ? (m.type === "dispatch" ? t("send") : t("accept")) : t("locked")) + '</button>' +
    '</div>';
  }).join("");
  app.innerHTML = '<div class="screen">' +
    topBar(t("pub"), "world") +
    '<div class="scroll">' +
      '<div class="mission">' +
        '<div class="mission-head"><b>' + t("skirmish") + '</b><span class="tag">' + t("story") + '</span></div>' +
        '<div class="mission-meta">' + lawLine(SKIRMISH) + " " + t("reward") + ": " + SKIRMISH.reward + " " + t("gil") + '</div>' +
        '<button class="btn small" data-mission="skirmish">' + t("accept") + '</button>' +
      '</div>' + rows +
    '</div>' +
  '</div>';
}

function renderShop() {
  audio.playBgm("pub");
  const ids = Object.keys(ITEMS);
  app.innerHTML = '<div class="screen">' +
    topBar(t("shop"), "world") +
    '<div class="scroll">' +
      ids.map(id => {
        const it = ITEMS[id];
        const owned = state.save.inv[id] || 0;
        const meta = it.slot === "use" ? t("items") : it.slot === "weapon" ? t("weapon") + " +" + (it.atk || 0) : t("armor") + " +" + (it.def || 0);
        return '<div class="shop-row">' +
          '<div class="shop-info"><b>' + esc(n(id)) + '</b>' +
            '<div class="muted">' + meta + (it.teaches ? " · " + t("abilities") + ": " + esc(n(it.teaches)) + " (" + it.ap + " " + t("ap") + ")" : "") + '</div>' +
          '</div>' +
          '<div class="shop-buy"><span>' + it.price + '</span><span class="muted">' + t("owned") + " " + owned + '</span>' +
          '<button class="btn small" data-buy="' + id + '">' + t("buy") + '</button></div>' +
        '</div>';
      }).join("") +
      '<div id="toast" class="toast">' + esc(state.toast) + '</div>' +
    '</div>' +
  '</div>';
}

function renderRoster() {
  audio.playBgm("world");
  const ids = state.save.roster;
  if (!state.selUnit || !ids.includes(state.selUnit)) state.selUnit = ids[0];
  const u = state.save.units[state.selUnit];
  const st = statsFor(u.job, u.level, u.weapon, u.armor);
  const jobOpts = [...new Set(state.save.cheat ? JOB_LIST : CAST[u.id].jobs)];
  const weapons = Object.keys(ITEMS).filter(k => ITEMS[k].slot === "weapon" && ((state.save.inv[k] || 0) > 0 || state.save.cheat));
  const armors = Object.keys(ITEMS).filter(k => ITEMS[k].slot === "armor" && ((state.save.inv[k] || 0) > 0 || state.save.cheat));
  const teach = [];
  for (const eq of [u.weapon, u.armor]) {
    const it = ITEMS[eq];
    if (it && it.teaches) teach.push({ eq, skill: it.teaches, need: it.ap, have: (u.ap[it.teaches] || 0), learned: (u.learned || []).includes(it.teaches) });
  }
  const jobSkills = JOBS[u.job].skills;
  app.innerHTML = '<div class="screen">' +
    topBar(t("roster"), "world") +
    '<div class="roster-tabs">' + ids.map(id => '<button class="ptab ' + (id === state.selUnit ? "on" : "") + '" data-unit="' + id + '"><img alt="" src="' + portraitURL(CAST[id].sprite, 2) + '"><span>' + esc(n(id)) + '</span></button>').join("") + '</div>' +
    '<div class="scroll">' +
      '<div class="unit-card">' +
        '<img class="big-portrait" alt="" src="' + portraitURL(CAST[u.id].sprite, 4) + '">' +
        '<div>' +
          '<h2>' + esc(n(u.id)) + '</h2>' +
          '<div>' + t("level") + " " + u.level + " · " + esc(n(u.job)) + '</div>' +
          '<div>' + t("hp") + " " + st.maxhp + " · " + t("mp") + " " + st.maxmp + '</div>' +
          '<div>ATK ' + st.atk + " · MAG " + st.mag + " · DEF " + st.def + '</div>' +
          '<div>SPD ' + st.spd + " · " + t("move") + " " + st.move + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="panel">' +
        '<div class="panel-title">' + t("job") + '</div>' +
        '<div class="chips">' + jobOpts.map(j => '<button class="chip ' + (u.job === j ? "on" : "") + '" data-job="' + j + '">' + esc(n(j)) + '</button>').join("") + '</div>' +
      '</div>' +
      '<div class="panel">' +
        '<div class="panel-title">' + t("weapon") + '</div>' +
        '<div class="chips">' + weapons.map(w => '<button class="chip ' + (u.weapon === w ? "on" : "") + '" data-weapon="' + w + '">' + esc(n(w)) + '</button>').join("") + '</div>' +
        '<div class="panel-title">' + t("armor") + '</div>' +
        '<div class="chips"><button class="chip ' + (!u.armor ? "on" : "") + '" data-armor="">' + t("unequip") + '</button>' + armors.map(w => '<button class="chip ' + (u.armor === w ? "on" : "") + '" data-armor="' + w + '">' + esc(n(w)) + '</button>').join("") + '</div>' +
      '</div>' +
      '<div class="panel">' +
        '<div class="panel-title">' + t("abilities") + '</div>' +
        '<div class="abil">' + jobSkills.map(s => '<div>' + esc(n(s)) + ' <span class="muted">' + esc(n(u.job)) + '</span></div>').join("") +
        (u.learned || []).filter(s => !jobSkills.includes(s)).map(s => '<div>' + esc(n(s)) + ' <span class="tag done">' + t("learned") + '</span></div>').join("") +
        teach.map(x => x.learned ? "" : '<div>' + esc(n(x.skill)) + ' <span class="muted">' + esc(n(x.eq)) + '</span> <b>' + Math.min(x.have, x.need) + "/" + x.need + " " + t("ap") + '</b></div>').join("") +
        '</div>' +
      '</div>' +
    '</div>' +
  '</div>';
}

function renderOptions() {
  app.innerHTML = '<div class="screen">' +
    topBar(t("options"), state.save ? "world" : "title") +
    '<div class="scroll">' +
      '<div class="opt-row"><span>' + t("language") + '</span><button class="btn small" data-act="lang">' + (getLang() === "ja" ? "日本語" : "English") + '</button></div>' +
      '<div class="opt-row"><span>' + t("music") + '</span><button class="btn small" data-act="music">' + (audio.isMusic() ? t("on") : t("off")) + '</button></div>' +
      '<div class="opt-row"><span>' + t("sfx") + '</span><button class="btn small" data-act="sfx">' + (audio.isSfx() ? t("on") : t("off")) + '</button></div>' +
      '<div class="opt-row cheat"><span>' + t("cheatLabel") + '</span><input id="cheat" maxlength="16" autocomplete="off" autocapitalize="characters"><button class="btn small" data-act="cheat">' + t("cheatGo") + '</button></div>' +
      '<div id="cheat-msg" class="toast"></div>' +
      (state.save ? '<button class="btn danger" data-act="reset">' + (state.resetArmed ? t("resetConfirm") : t("reset")) + '</button>' : "") +
      '<a class="btn" href="../"><svg viewBox="0 0 16 16" width="18" height="18" shape-rendering="crispEdges" aria-hidden="true"><path fill="#f0d070" d="M8 1L1 7h2v7h4v-4h2v4h4V7h2z"/><path fill="#8a5a10" d="M7 10h2v4H7z"/></svg> ' + t("home") + ' (LANZAGAMES)</a>' +
      '<div class="ver">' + BUILD_VER + '</div>' +
    '</div>' +
  '</div>';
}

function renderDeploy() {
  const m = state.mission;
  if (!state.deployPick) state.deployPick = (state.save.deployed || []).filter(id => state.save.roster.includes(id)).slice(0, m.allies.length);
  const max = m.allies.length;
  app.innerHTML = '<div class="screen">' +
    topBar(n(m.id), "pub") +
    '<div class="scroll">' +
      '<div class="panel">' +
        '<div class="panel-title">' + t("lawTitle") + '</div>' +
        '<div>' + lawLine(m) + '</div>' +
        '<div class="muted">' + t("obey") + '</div>' +
        '<div>' + t("reward") + ": " + m.reward + " " + t("gil") + " · " + t("enemies") + ": " + m.foes.length + '</div>' +
      '</div>' +
      '<div class="panel-title">' + t("pickUnit") + " " + max + " " + t("units") + '</div>' +
      '<div class="deploy-grid">' + state.save.roster.map(id => {
        const on = state.deployPick.includes(id);
        return '<button class="deploy-card ' + (on ? "on" : "") + '" data-deploy="' + id + '"><img alt="" src="' + portraitURL(CAST[id].sprite, 3) + '"><span>' + esc(n(id)) + '</span><small>' + esc(n(state.save.units[id].job)) + " " + t("level") + state.save.units[id].level + '</small></button>';
      }).join("") + '</div>' +
      '<button class="btn primary" data-act="begin" ' + (state.deployPick.length ? "" : "disabled") + '>' + t("confirmDeploy") + '</button>' +
    '</div>' +
  '</div>';
}

function renderDispatch() {
  const m = state.mission;
  app.innerHTML = '<div class="screen">' +
    topBar(n(m.id), "pub") +
    '<div class="scroll">' +
      '<div class="panel"><b>' + t("dispatch") + '</b><div>' + t("needMember") + '</div><div>' + t("reward") + ": " + m.reward + " " + t("gil") + '</div></div>' +
      '<div class="deploy-grid">' + state.save.roster.map(id => '<button class="deploy-card ' + (state.dispatchPick === id ? "on" : "") + '" data-dispatch="' + id + '"><img alt="" src="' + portraitURL(CAST[id].sprite, 3) + '"><span>' + esc(n(id)) + '</span></button>').join("") + '</div>' +
      '<button class="btn primary" data-act="dodispatch" ' + (state.dispatchPick ? "" : "disabled") + '>' + t("send") + '</button>' +
    '</div>' +
  '</div>';
}

function renderBattleShell() {
  audio.playBgm("battle");
  app.innerHTML = '<div class="screen battle-screen">' +
    '<div class="battle-top">' +
      '<a class="iconbtn" href="../" aria-label="' + t("home") + '"><svg viewBox="0 0 16 16" width="18" height="18" shape-rendering="crispEdges" aria-hidden="true"><path fill="#f0d070" d="M8 1L1 7h2v7h4v-4h2v4h4V7h2z"/><path fill="#8a5a10" d="M7 10h2v4H7z"/></svg></a>' +
      '<div id="turnbar" class="turnbar"></div>' +
      '<button class="toggle ' + (state.save.auto ? "on" : "") + '" id="btn-auto">' + t("auto") + '</button>' +
      '<button class="toggle speed" id="btn-speed">' + state.save.speed + '×</button>' +
    '</div>' +
    '<div id="lawbar" class="lawbar"></div>' +
    '<div class="battle-stage"><canvas id="battle"></canvas></div>' +
    '<div id="battle-hud" class="battle-hud"></div>' +
  '</div>';
  const canvas = document.getElementById("battle");
  const party = state.deployPick.map(id => Object.assign({}, state.save.units[id], { sprite: CAST[id].sprite }));
  state.battle = new Battle(canvas, state.mission, party, {
    auto: state.save.auto, speed: state.save.speed, judgeJP: state.save.jp,
    items: { potion: state.save.inv.potion || 0, phoenix: state.save.inv.phoenix || 0 },
    jpBoost: state.save.cheat,
    onChange: () => updateBattleHud(),
    onEnd: (res) => { state.lastResult = res; setTimeout(() => finishBattle(res), 900 / (state.battle ? state.battle.speed : 1)); },
  });
  requestAnimationFrame(() => { if (state.battle) state.battle.resize(); updateBattleHud(); });
}

function updateBattleHud() {
  const b = state.battle;
  if (!b || state.screen !== "battle") return;
  const snap = b.snapshot();
  const tb = document.getElementById("turnbar");
  if (tb) tb.innerHTML = snap.order.map((u, i) => '<div class="tb-unit ' + u.team + (i === 0 ? " now" : "") + '"><img alt="" src="' + portraitURL(u.sprite, 1) + '"></div>').join("");
  const lb = document.getElementById("lawbar");
  if (lb) lb.innerHTML = '<span class="judge-ico">JUDGE</span><span class="law-text">' + esc(snap.law) + '</span><span class="jp-pill">' + t("jp") + " " + snap.judgeJP + '</span>';
  const autoBtn = document.getElementById("btn-auto");
  if (autoBtn) autoBtn.classList.toggle("on", snap.auto);
  const sp = document.getElementById("btn-speed");
  if (sp) sp.textContent = snap.speed + "×";
  const hud = document.getElementById("battle-hud");
  if (!hud) return;
  const u = snap.selected;
  const info = u ? '<div class="hud-unit">' +
      '<img alt="" src="' + portraitURL(u.sprite, 2) + '">' +
      '<div class="hud-stats">' +
        '<b>' + esc(n(u.id)) + '</b> <span class="muted">' + esc(n(u.job)) + " " + t("level") + u.level + '</span>' +
        '<div>' + t("hp") + " " + u.hp + "/" + u.maxhp + '</div>' +
        '<div class="bar"><i style="width:' + Math.round(100 * u.hp / u.maxhp) + '%"></i></div>' +
        '<div>' + t("mp") + " " + u.mp + "/" + u.maxmp + '</div>' +
      '</div>' +
    '</div>' : "";
  let cmds = "";
  const mine = snap.active && snap.active.team === "p" && !snap.auto && snap.mode !== "over";
  if (mine && snap.mode === "menu") {
    cmds = '<div class="cmds">' +
      '<button class="btn small" data-cmd="move" ' + (snap.moved ? "disabled" : "") + '>' + t("move") + '</button>' +
      '<button class="btn small" data-cmd="act" ' + (snap.acted ? "disabled" : "") + '>' + t("act") + '</button>' +
      '<button class="btn small" data-cmd="wait">' + t("wait") + '</button>' +
      (snap.judgeJP >= 6 ? '<button class="btn small combo" data-cmd="combo">' + t("clanCombo") + '</button>' : "") +
    '</div>';
  } else if (mine && snap.mode === "actmenu") {
    const a = snap.active;
    const skills = a.skills.filter(s => s !== "attack");
    cmds = '<div class="cmds wrap">' +
      '<button class="btn small" data-skill="attack">' + t("attack") + '</button>' +
      skills.map(s => '<button class="btn small" data-skill="' + s + '" ' + (SKILLS[s].mp > a.mp ? "disabled" : "") + '>' + esc(n(s)) + (SKILLS[s].mp ? "<small> " + SKILLS[s].mp + "</small>" : "") + '</button>').join("") +
      '<button class="btn small" data-skill="potion" ' + ((snap.items.potion || 0) <= 0 ? "disabled" : "") + '>' + esc(n("potion")) + " ×" + (snap.items.potion || 0) + '</button>' +
      '<button class="btn small" data-skill="phoenix" ' + ((snap.items.phoenix || 0) <= 0 ? "disabled" : "") + '>' + esc(n("phoenix")) + " ×" + (snap.items.phoenix || 0) + '</button>' +
      '<button class="btn small" data-cmd="cancel">' + t("cancel") + '</button>' +
    '</div>';
  } else if (mine && (snap.mode === "move" || snap.mode === "target")) {
    cmds = '<div class="cmds"><span class="hint">' + (snap.mode === "move" ? t("tapMove") : t("tapTarget")) + '</span><button class="btn small" data-cmd="cancel">' + t("cancel") + '</button></div>';
  } else if (snap.auto) {
    cmds = '<div class="cmds"><span class="hint">' + t("auto") + ' ▶</span></div>';
  } else {
    cmds = '<div class="cmds"><span class="hint">' + (snap.active && snap.active.team === "e" ? t("enemyPhase") : "") + '</span></div>';
  }
  hud.innerHTML = info + cmds;
}

function finishBattle(res) {
  if (state.screen !== "battle") return;
  const m = state.mission;
  const save = state.save;
  const report = { win: res.win, gil: 0, joins: [], learned: [], ap: [], yellows: res.yellows, fine: 0 };
  save.jp = res.judgeJP;
  save.inv.potion = res.items.potion || 0;
  save.inv.phoenix = res.items.phoenix || 0;
  if (res.win) {
    let gil = m.reward;
    const fine = res.yellows * 50;
    gil = Math.max(0, gil - fine);
    report.fine = fine;
    report.gil = gil;
    save.gil += gil;
    if (!save.cleared.includes(m.id) && m.id !== "skirmish") save.cleared.push(m.id);
    const apGain = save.cheat ? 100 : 40;
    for (const id of state.deployPick) {
      const u = save.units[id];
      u.exp += 30;
      while (u.exp >= 100) { u.exp -= 100; u.level++; }
      for (const eq of [u.weapon, u.armor]) {
        const it = ITEMS[eq];
        if (!it || !it.teaches) continue;
        u.ap[it.teaches] = (u.ap[it.teaches] || 0) + apGain;
        if (u.ap[it.teaches] >= it.ap && !u.learned.includes(it.teaches)) {
          u.learned.push(it.teaches);
          report.learned.push(n(id) + ": " + n(it.teaches));
        }
      }
      report.ap.push(n(id) + " +" + apGain + " " + t("ap"));
    }
    if (m.join && !save.roster.includes(m.join)) {
      save.roster.push(m.join);
      save.units[m.join] = newUnit(m.join);
      report.joins.push(m.join);
    }
  }
  if (save.cheat) save.gil = 999999;
  writeSave(save);
  state.report = report;
  go("result");
}

function renderResult() {
  const r = state.report || { win: false, joins: [], learned: [], ap: [] };
  audio.playBgm(r.win ? "victory" : "world");
  app.innerHTML = '<div class="screen result-screen">' +
    topBar(r.win ? t("victory") : t("defeat")) +
    '<div class="scroll result-body">' +
      '<h1 class="' + (r.win ? "win" : "lose") + '">' + (r.win ? t("victory") : t("defeat")) + '</h1>' +
      '<div class="result-party">' + (state.save.deployed || state.save.roster).map(id => '<img alt="" src="' + portraitURL(CAST[id].sprite, 3) + '">').join("") + '</div>' +
      (r.win ? '<div class="panel"><div class="panel-title">' + t("spoils") + '</div>' +
        '<div>' + t("gil") + " +" + r.gil + '</div>' +
        (r.fine ? '<div>' + t("fine") + " -" + r.fine + " (" + t("yellowCard") + " ×" + r.yellows + ")</div>" : "") +
        (r.ap || []).map(x => '<div>' + esc(x) + '</div>').join("") +
        (r.learned || []).map(x => '<div>' + t("learned") + ": " + esc(x) + '</div>').join("") +
        (r.joins || []).map(x => '<div class="join"><img alt="" src="' + portraitURL(CAST[x].sprite, 3) + '"> ' + esc(n(x)) + " " + t("joined") + '</div>').join("") +
      '</div>' : "") +
      (!r.win ? '<button class="btn primary" data-act="retry">' + t("retry") + '</button>' : "") +
      '<button class="btn" data-go="world">' + t("toWorld") + '</button>' +
    '</div>' +
  '</div>';
}

app.addEventListener("click", (e) => {
  audio.unlockAudio();
  const el = e.target.closest("button, a");
  if (!el) return;
  if (el.dataset.go) { audio.sfx("tap"); go(el.dataset.go); return; }
  const act = el.dataset.act;
  if (act === "new") {
    state.save = defaultSave(); writeSave(state.save); audio.sfx("tap"); go("world"); return;
  }
  if (act === "cont") { state.save = loadSave() || defaultSave(); audio.sfx("tap"); go("world"); return; }
  if (act === "lang") { setLang(getLang() === "ja" ? "en" : "ja"); render(); return; }
  if (act === "music") { audio.setMusic(!audio.isMusic()); render(); return; }
  if (act === "sfx") { audio.setSfx(!audio.isSfx()); render(); return; }
  if (act === "cheat") {
    const v = (document.getElementById("cheat").value || "").trim().toUpperCase();
    const msg = document.getElementById("cheat-msg");
    if (v === "AMSABABY") {
      if (!state.save) state.save = defaultSave();
      const s = state.save;
      s.cheat = true; s.gil = 999999; s.jp = 99;
      for (const id of Object.keys(CAST)) if (!s.roster.includes(id)) { s.roster.push(id); s.units[id] = newUnit(id); }
      for (const k of Object.keys(ITEMS)) s.inv[k] = Math.max(s.inv[k] || 0, ITEMS[k].slot === "use" ? 9 : 1);
      for (const m of MISSIONS) if (!s.cleared.includes(m.id)) s.cleared.push(m.id);
      for (const id of s.roster) {
        const u = s.units[id];
        u.level = Math.max(u.level, 8);
        for (const sk of Object.keys(SKILLS)) if (!u.learned.includes(sk) && sk !== "attack") u.learned.push(sk);
      }
      writeSave(s);
      audio.sfx("win");
      msg.textContent = t("cheatOk");
    } else { audio.sfx("cancel"); msg.textContent = t("cheatBad"); }
    return;
  }
  if (act === "reset") {
    if (!state.resetArmed) { state.resetArmed = true; render(); return; }
    localStorage.removeItem(SAVE_KEY); state.save = null; state.resetArmed = false; go("title"); return;
  }
  if (el.dataset.mission) {
    const id = el.dataset.mission;
    const m = id === "skirmish" ? SKIRMISH : MISSIONS.find(x => x.id === id);
    state.mission = m; state.toast = ""; state.dispatchPick = null; state.deployPick = null;
    audio.sfx("tap");
    go(m.type === "dispatch" ? "dispatch" : "deploy");
    return;
  }
  if (el.dataset.buy) {
    const id = el.dataset.buy, it = ITEMS[id];
    if (state.save.gil < it.price && !state.save.cheat) { state.toast = t("notEnough"); audio.sfx("cancel"); }
    else { if (!state.save.cheat) state.save.gil -= it.price; state.save.inv[id] = (state.save.inv[id] || 0) + 1; state.toast = ""; audio.sfx("buy"); writeSave(state.save); }
    render(); return;
  }
  if (el.dataset.unit) { state.selUnit = el.dataset.unit; audio.sfx("tap"); render(); return; }
  if (el.dataset.job) { state.save.units[state.selUnit].job = el.dataset.job; writeSave(state.save); audio.sfx("tap"); render(); return; }
  if (el.dataset.weapon) { state.save.units[state.selUnit].weapon = el.dataset.weapon; writeSave(state.save); audio.sfx("tap"); render(); return; }
  if (el.dataset.armor !== undefined) { state.save.units[state.selUnit].armor = el.dataset.armor || null; writeSave(state.save); audio.sfx("tap"); render(); return; }
  if (el.dataset.deploy) {
    const id = el.dataset.deploy;
    const max = state.mission.allies.length;
    if (state.deployPick.includes(id)) state.deployPick = state.deployPick.filter(x => x !== id);
    else if (state.deployPick.length < max) state.deployPick.push(id);
    audio.sfx("tap"); render(); return;
  }
  if (act === "begin") {
    state.save.deployed = state.deployPick.slice(); writeSave(state.save);
    audio.sfx("tap"); go("battle"); return;
  }
  if (el.dataset.dispatch) { state.dispatchPick = el.dataset.dispatch; audio.sfx("tap"); render(); return; }
  if (act === "dodispatch") {
    const m = state.mission, s = state.save;
    s.gil += m.reward;
    const u = s.units[state.dispatchPick];
    for (const eq of [u.weapon, u.armor]) {
      const it = ITEMS[eq];
      if (it && it.teaches) {
        u.ap[it.teaches] = (u.ap[it.teaches] || 0) + (s.cheat ? 100 : 50);
        if (u.ap[it.teaches] >= it.ap && !u.learned.includes(it.teaches)) u.learned.push(it.teaches);
      }
    }
    if (!s.cleared.includes(m.id)) s.cleared.push(m.id);
    const joins = [];
    if (m.join && !s.roster.includes(m.join)) { s.roster.push(m.join); s.units[m.join] = newUnit(m.join); joins.push(m.join); }
    if (s.cheat) s.gil = 999999;
    writeSave(s);
    state.report = { win: true, gil: m.reward, joins, learned: [], ap: [n(state.dispatchPick) + " +50 " + t("ap")], yellows: 0, fine: 0 };
    audio.sfx("win");
    go("result");
    return;
  }
  if (act === "retry") { go("deploy"); return; }
  if (el.dataset.cmd && state.battle) {
    const c = el.dataset.cmd;
    if (c === "move") state.battle.cmdMove();
    if (c === "act") state.battle.cmdAct();
    if (c === "wait") state.battle.cmdWait();
    if (c === "cancel") state.battle.cmdCancel();
    if (c === "combo") state.battle.clanCombo();
    return;
  }
  if (el.dataset.skill && state.battle) { state.battle.cmdSkill(el.dataset.skill); return; }
  if (el.id === "btn-auto" && state.battle) {
    state.save.auto = !state.save.auto; writeSave(state.save);
    state.battle.setAuto(state.save.auto); audio.sfx("tap"); return;
  }
  if (el.id === "btn-speed" && state.battle) {
    state.save.speed = state.save.speed % 3 + 1; writeSave(state.save);
    state.battle.setSpeed(state.save.speed); audio.sfx("tap"); return;
  }
});

document.addEventListener("pointerdown", () => audio.unlockAudio(), { once: true });

async function checkUpdate() {
  try {
    const r = await fetch("version.json?ts=" + Date.now());
    if (!r.ok) return;
    const d = await r.json();
    if (d && d.build && d.build !== BUILD_VER) {
      const b = document.getElementById("update-banner");
      b.textContent = t("updateBanner");
      b.classList.remove("hidden");
      b.onclick = () => location.reload();
    }
  } catch (e) {}
}

render();
checkUpdate();
window.__hta = state;
