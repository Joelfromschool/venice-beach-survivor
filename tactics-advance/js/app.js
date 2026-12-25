
import { BUILD_VER, JOBS, JOB_LIST, SKILLS, ITEMS, CAST, MISSIONS, SKIRMISH, LAWS } from "./data.js?v=v2.0.0";
import { ready as artReady, portraitURL, drawBlock, drawProp, drawBackdrop } from "./art.js?v=v2.0.0";
import { t, n, getLang, setLang } from "./i18n.js?v=v2.0.0";
import * as audio from "./audio.js?v=v2.0.0";
import { Battle, spriteCanvas, statsFor } from "./battle.js?v=v2.0.0";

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
    '<canvas id="title-art" class="title-art" width="200" height="172"></canvas>' +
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
  const ctx = cv.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  const W = cv.width, H = cv.height;
  drawBackdrop(ctx, "meadow", W, H);
  const hs = ["g2g2g1g1g1", "g2g1g1g0g1", "g1g1c0c0c0", "g1g0c0w0w0", "g0g0c0w0w0"];
  const at = (x, y, h) => [W / 2 + (x - y) * 16, 62 + (x + y) * 8 - h * 8];
  for (let s = 0; s <= 8; s++) for (let x = 0; x < 5; x++) {
    const y = s - x; if (y < 0 || y > 4) continue;
    const t = hs[y][x * 2], h = +hs[y][x * 2 + 1];
    const [cx, cy] = at(x, y, h);
    drawBlock(ctx, t, cx, cy, h, (x * 3 + y) % 4, 2);
  }
  const put = (name, x, y) => { const [cx, cy] = at(x, y, +hs[y][x * 2 + 1]); drawProp(ctx, name, cx, cy); };
  put("tree", 0, 0); put("banner", 2, 0); put("tree", 4, 0); put("bush", 0, 2); put("lantern", 4, 2); put("tuft", 0, 4);
  const who = [["kaise", 1, 1], ["asmon", 3, 1], ["bean", 1, 3], ["pinco", 2, 2], ["pooh", 2, 3]].sort((a, b) => a[1] + a[2] - b[1] - b[2]);
  for (const [id, x, y] of who) {
    const [cx, cy] = at(x, y, +hs[y][x * 2 + 1]);
    ctx.fillStyle = "rgba(24,14,40,0.4)"; ctx.fillRect(cx - 7, cy, 14, 3);
    ctx.drawImage(spriteCanvas(id, "front", 0, false), cx - 16, cy - 35);
  }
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
  const wide = rect.width > rect.height * 1.25;
  const k = Math.max(1, Math.min(rect.width / (wide ? 300 : 210), rect.height / (wide ? 170 : 250)));
  const W = Math.round(rect.width / k), H = Math.round(rect.height / k);
  cv.width = W; cv.height = H;
  const ctx = cv.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  drawBackdrop(ctx, "meadow", W, H);
  // each place is its own little island, joined by stepping stones
  const P = wide
    ? { pub: [0.17, 0.42], shop: [0.5, 0.36], roster: [0.83, 0.42], skirmish: [0.31, 0.77], m1: [0.69, 0.77] }
    : { pub: [0.27, 0.27], shop: [0.73, 0.38], roster: [0.27, 0.53], skirmish: [0.73, 0.66], m1: [0.3, 0.8] };
  const at = (k) => [Math.round(P[k][0] * W), Math.round(P[k][1] * H)];
  const chain = ["pub", "shop", "roster", "skirmish", "m1"];
  for (let i = 0; i < chain.length - 1; i++) {
    const a = at(chain[i]), b = at(chain[i + 1]);
    for (let j = 1; j < 6; j++) drawBlock(ctx, "c", Math.round(a[0] + (b[0] - a[0]) * j / 6), Math.round(a[1] + (b[1] - a[1]) * j / 6) + 6, 0, j % 4);
  }
  const island = (key, ground, main, extra) => {
    const [x, y] = at(key);
    for (let s = 0; s <= 4; s++) for (let i = 0; i < 3; i++) {
      const j = s - i; if (j < 0 || j > 2) continue;
      drawBlock(ctx, i === 1 && j >= 1 ? "d" : ground, x + (i - j) * 16, y - 16 + (i + j) * 8, 0, (i + j * 2) % 4, 2);
    }
    drawProp(ctx, extra, x - 30, y);
    drawProp(ctx, main, x, y - 6);
  };
  island("pub", "g", "inn", "barrel");
  island("shop", "g", "stall", "crate");
  island("roster", "g", "hall", "banner");
  island("skirmish", "f", "pine", "rock");
  island("m1", "g", "banner", "tree");

  ctx.font = "8px Silkscreen, monospace";
  ctx.textAlign = "center";
  const lab = (key, text) => {
    const [x, y] = at(key);
    const w = Math.ceil(ctx.measureText(text).width) + 8;
    const R = (xx, yy, ww, hh, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(xx), Math.round(yy), ww, hh); };
    R(x - w / 2 - 2, y + 27, w + 4, 15, "#2c1810");
    R(x - w / 2 - 1, y + 28, w + 2, 13, "#c08830");
    R(x - w / 2, y + 29, w, 11, "#fbf0d0");
    ctx.fillStyle = "#3a2014"; ctx.fillText(text, x, y + 37);
  };
  lab("pub", t("pub")); lab("shop", t("shop")); lab("roster", t("roster")); lab("skirmish", t("skirmish"));

  PLACES = chain.map(id => ({ id, x: at(id)[0], y: at(id)[1] }));
  cv.onclick = (e) => {
    const r = cv.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width * W;
    const y = (e.clientY - r.top) / r.height * H;
    let best = null, bd = 44;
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
    '<div class="roster-tabs">' + ids.map(id => '<button class="ptab ' + (id === state.selUnit ? "on" : "") + '" data-unit="' + id + '"><img alt="" src="' + portraitURL(CAST[id].sprite) + '"><span>' + esc(n(id)) + '</span></button>').join("") + '</div>' +
    '<div class="scroll">' +
      '<div class="unit-card">' +
        '<img class="big-portrait" alt="" src="' + portraitURL(CAST[u.id].sprite) + '">' +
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
        return '<button class="deploy-card ' + (on ? "on" : "") + '" data-deploy="' + id + '"><img alt="" src="' + portraitURL(CAST[id].sprite) + '"><span>' + esc(n(id)) + '</span><small>' + esc(n(state.save.units[id].job)) + " " + t("level") + state.save.units[id].level + '</small></button>';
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
      '<div class="deploy-grid">' + state.save.roster.map(id => '<button class="deploy-card ' + (state.dispatchPick === id ? "on" : "") + '" data-dispatch="' + id + '"><img alt="" src="' + portraitURL(CAST[id].sprite) + '"><span>' + esc(n(id)) + '</span></button>').join("") + '</div>' +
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
  if (tb) tb.innerHTML = snap.order.map((u, i) => '<div class="tb-unit ' + u.team + (i === 0 ? " now" : "") + '"><img alt="" src="' + portraitURL(u.sprite) + '"></div>').join("");
  const lb = document.getElementById("lawbar");
  if (lb) lb.innerHTML = '<span class="judge-ico">ARBITER</span><span class="law-text">' + esc(snap.law) + '</span><span class="jp-pill">' + t("jp") + " " + snap.judgeJP + '</span>';
  const autoBtn = document.getElementById("btn-auto");
  if (autoBtn) autoBtn.classList.toggle("on", snap.auto);
  const sp = document.getElementById("btn-speed");
  if (sp) sp.textContent = snap.speed + "×";
  const hud = document.getElementById("battle-hud");
  if (!hud) return;
  const u = snap.selected;
  const info = u ? '<div class="hud-unit">' +
      '<img alt="" src="' + portraitURL(u.sprite) + '">' +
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
      '<div class="result-party">' + (state.save.deployed || state.save.roster).map(id => '<img alt="" src="' + portraitURL(CAST[id].sprite) + '">').join("") + '</div>' +
      (r.win ? '<div class="panel"><div class="panel-title">' + t("spoils") + '</div>' +
        '<div>' + t("gil") + " +" + r.gil + '</div>' +
        (r.fine ? '<div>' + t("fine") + " -" + r.fine + " (" + t("yellowCard") + " ×" + r.yellows + ")</div>" : "") +
        (r.ap || []).map(x => '<div>' + esc(x) + '</div>').join("") +
        (r.learned || []).map(x => '<div>' + t("learned") + ": " + esc(x) + '</div>').join("") +
        (r.joins || []).map(x => '<div class="join"><img alt="" src="' + portraitURL(CAST[x].sprite) + '"> ' + esc(n(x)) + " " + t("joined") + '</div>').join("") +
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

artReady.then(() => document.fonts.load("8px Silkscreen").catch(() => {})).then(render);
checkUpdate();
window.__hta = state;
