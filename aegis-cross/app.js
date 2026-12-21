// Aegis Cross — Core Application Controller
import {
  ELEMENTS, GUARDIAN_TYPES, RARITY_INFO, SKILLS, GUARDIANS, GUARDIAN_MAP,
  HUNT_GROUNDS, QUESTS, COLISEUM_TIERS,
  calcCardStats, unlockedSkills, expForLevel, rollGuardianType
} from "./data.js";
import { t } from "./i18n.js";
import { audio } from "./audio.js";
import { HuntEngine } from "./hunt.js";
import { BattleEngine } from "./battle.js";

const BUILD_VERSION = "v1.0.0";
const SAVE_KEY = "aegis_cross_save_v1";

function defaultState() {
  const starter = [
    makeCard("pinco_paladin", "brave", 5, true),
    makeCard("kermit_oracle", "intelligent", 4, false),
    makeCard("mogu_crystal", "cool", 4, false),
    makeCard("ember_kitsune", "fast", 3, false),
    makeCard("dawn_pegasus", "mighty", 3, false),
  ];
  return {
    lang: "en",
    musicOn: true,
    sfxOn: true,
    gp: 1500,
    normalTix: 5,
    goldTix: 2,
    stones: { hp: 5, mp: 5, atk: 5, def: 5, agi: 5, wis: 5 },
    cards: starter,
    deck: starter.map(c => c.uid),
    seen: starter.map(c => c.gid),
    clearedQuests: [],
    allGroundsUnlocked: false,
    coliseumPts: 0,
    coliseumStreak: 0,
    lastDaily: "",
  };
}

function makeCard(gid, type = null, lv = 1, locked = false) {
  const def = GUARDIAN_MAP[gid];
  return {
    uid: "c_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 7),
    gid,
    type: type || rollGuardianType(def && def.r >= 5),
    lv,
    exp: 0,
    stones: { hp: 0, mp: 0, atk: 0, def: 0, agi: 0, wis: 0 },
    locked: locked || (def && def.r >= 4),
    obtainedAt: Date.now(),
  };
}

let state = loadState();
let currentScreen = "title";
let navStack = [];
let activeHunt = null;
let activeBattle = null;
let toastTimer = null;

// UI sub-states
let cardFilter = "all";
let cardSort = "rarity";
let enhanceTab = "fusion";
let enhanceBaseUid = null;
let enhanceFodderUids = [];
let stoneCardUid = null;

function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    const base = defaultState();
    return {
      ...base,
      ...parsed,
      stones: { ...base.stones, ...(parsed.stones || {}) },
      cards: Array.isArray(parsed.cards) && parsed.cards.length ? parsed.cards : base.cards,
    };
  } catch {
    return defaultState();
  }
}

function saveState() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch {}
  updateHud();
}

function L(key, vars) { return t(state.lang, key, vars); }
function gName(def) { return state.lang === "ja" ? def.ja : def.en; }
function typeName(tid) { const o = GUARDIAN_TYPES[tid] || GUARDIAN_TYPES.cool; return state.lang === "ja" ? o.ja : o.en; }
function elemName(eid) { const o = ELEMENTS[eid] || ELEMENTS.fire; return state.lang === "ja" ? o.ja : o.en; }
function skillName(sid) { const o = SKILLS[sid]; return o ? (state.lang === "ja" ? o.ja : o.en) : sid; }

function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add("hidden"), 2600);
}

function updateHud() {
  document.getElementById("hudGp").textContent = `${state.gp.toLocaleString()} GP`;
  document.getElementById("hudTix").textContent = `🎟 ${state.normalTix}`;
  document.getElementById("hudGoldTix").textContent = `✦ ${state.goldTix}`;
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const k = el.getAttribute("data-i18n");
    if (k) el.textContent = L(k);
  });
}

function openModal(html) {
  const bd = document.getElementById("modalBackdrop");
  const sh = document.getElementById("modalSheet");
  sh.innerHTML = html;
  bd.classList.remove("hidden");
}
function closeModal() {
  document.getElementById("modalBackdrop").classList.add("hidden");
  document.getElementById("modalSheet").innerHTML = "";
}

function cleanupLiveEngines() {
  if (activeHunt) { activeHunt.destroy(); activeHunt = null; }
  if (activeBattle) { activeBattle.stop(); activeBattle = null; }
}

function navigate(screen, opts = {}) {
  const { pushHistory = true, params = null } = opts;
  cleanupLiveEngines();
  closeModal();
  document.getElementById("toast").classList.add("hidden");

  if (currentScreen !== "title" && currentScreen !== screen && pushHistory) {
    navStack.push(currentScreen);
    if (navStack.length > 20) navStack.shift();
  }
  currentScreen = screen;

  if (pushHistory && window.history && window.history.pushState) {
    try { window.history.pushState({ screen }, "", "#" + screen); } catch {}
  }

  const titleEl = document.getElementById("screen-title");
  const shellEl = document.getElementById("mainShell");
  if (screen === "title") {
    titleEl.classList.remove("hidden");
    shellEl.classList.add("hidden");
    updateHud();
    return;
  }

  titleEl.classList.add("hidden");
  shellEl.classList.remove("hidden");

  const backBtn = document.getElementById("btnBack");
  const isRoot = screen === "hub";
  backBtn.classList.toggle("hidden", isRoot && navStack.length === 0);

  document.querySelectorAll(".nav-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.nav === screen);
  });

  const bottomNav = document.getElementById("bottomNav");
  bottomNav.classList.toggle("hidden", screen === "hunt-play" || screen === "battle");

  renderScreen(screen, params);
  updateHud();
}

function goBack() {
  audio.sfx("tap");
  if (currentScreen === "hunt-play") {
    if (activeHunt) activeHunt.finishNow();
    else navigate("hunt", { pushHistory: false });
    return;
  }
  if (currentScreen === "battle") {
    cleanupLiveEngines();
    audio.playMusic("hub");
    navigate(navStack.pop() || "hub", { pushHistory: false });
    return;
  }
  const prev = navStack.pop() || (currentScreen === "hub" ? "title" : "hub");
  navigate(prev, { pushHistory: false });
}

function renderCardTile(card, opts = {}) {
  const def = GUARDIAN_MAP[card.gid];
  const rInfo = RARITY_INFO[def.r];
  const el = ELEMENTS[def.elem];
  const st = calcCardStats(card);
  const inDeck = state.deck.includes(card.uid);
  const sel = opts.selected ? "selected" : "";
  return `
    <div class="g-card ${rInfo.frame} ${sel}" data-card-uid="${card.uid}">
      <div class="g-art-wrap">
        <img src="art/cards/${def.id}.webp?v=1.0.0" alt="${gName(def)}" loading="lazy">
        <span class="g-stars">${rInfo.stars}</span>
        <span class="g-elem" style="background:${el.color}">${elemName(def.elem)}</span>
        ${inDeck ? `<span class="g-badge-deck">${L("inDeck")}</span>` : ""}
        <span class="g-lv">${L("level")}${card.lv}</span>
      </div>
      <div class="g-meta">
        <div class="g-name">${gName(def)}</div>
        <div class="g-sub"><span>${typeName(card.type)}</span><span>${st.power}</span></div>
      </div>
    </div>
  `;
}

function getDeckCards() {
  return state.deck.map(uid => state.cards.find(c => c.uid === uid)).filter(Boolean);
}

function deckPower() {
  return getDeckCards().reduce((s, c) => s + calcCardStats(c).power, 0);
}

function getColiseumTier() {
  let cur = COLISEUM_TIERS[0];
  for (const tier of COLISEUM_TIERS) {
    if (state.coliseumPts >= tier.minPts) cur = tier;
  }
  return cur;
}

function isGroundUnlocked(ground) {
  if (!ground.unlockQuest || state.allGroundsUnlocked) return true;
  return state.clearedQuests.includes(ground.unlockQuest);
}

// ==================== SCREEN RENDERERS ====================
function renderScreen(screen, params) {
  const root = document.getElementById("screenContent");
  const head = document.getElementById("screenHeading");
  root.scrollTop = 0;

  if (screen === "hub") {
    head.textContent = "AEGIS CROSS";
    renderHub(root);
  } else if (screen === "hunt") {
    head.textContent = L("huntSelect");
    renderHuntSelect(root);
  } else if (screen === "hunt-play") {
    head.textContent = state.lang === "ja" ? params.ground.ja : params.ground.en;
    renderHuntPlay(root, params);
  } else if (screen === "cards") {
    head.textContent = L("cards");
    renderCards(root);
  } else if (screen === "enhance") {
    head.textContent = L("enhanceTitle");
    renderEnhance(root);
  } else if (screen === "deck") {
    head.textContent = L("deck");
    renderDeck(root);
  } else if (screen === "quest") {
    head.textContent = L("questTitle");
    renderQuests(root);
  } else if (screen === "coliseum") {
    head.textContent = L("coliseumTitle");
    renderColiseum(root);
  } else if (screen === "battle") {
    head.textContent = params.title || L("battleTitle");
    renderBattle(root, params);
  } else if (screen === "options") {
    head.textContent = L("optionsTitle");
    renderOptions(root);
  }
}

function renderHub(root) {
  const today = new Date().toISOString().slice(0, 10);
  const canDaily = state.lastDaily !== today;
  const tier = getColiseumTier();
  const seenCount = new Set(state.seen).size;

  root.innerHTML = `
    <div class="hub-hero">
      <div style="font-size:12px;color:var(--gold-hi);font-weight:800">${L("hubWelcome")}</div>
      <div style="font-size:11px;color:#d6cde6;margin-top:2px">${L("hubTip")}</div>
      <div class="hub-stats">
        <div class="stat-pill"><b>${deckPower().toLocaleString()}</b><span>${L("deck")} ${L("power")}</span></div>
        <div class="stat-pill"><b>${seenCount} / ${GUARDIANS.length}</b><span>${L("collectionCount")}</span></div>
        <div class="stat-pill"><b>${state.lang === "ja" ? tier.ja : tier.en}</b><span>${L("coliseumRank")}</span></div>
      </div>
    </div>

    <div class="panel row-gap" style="justify-content:space-between">
      <div>
        <div style="font-size:12px;font-weight:800;color:var(--gold-hi)">🎁 ${L("dailyClaim")}</div>
        <div style="font-size:11px;color:var(--muted)">${canDaily ? L("dailyRewardMsg") : L("dailyClaimed")}</div>
      </div>
      <button id="btnDaily" class="btn-gold sm" type="button" ${canDaily ? "" : "disabled"}>${canDaily ? L("dailyClaim") : L("dailyClaimed")}</button>
    </div>

    <div class="grid-2" style="margin-bottom:10px">
      <button class="hub-tile" data-go="hunt" type="button">
        <span class="ht-ic">🎯</span>
        <span class="ht-t">${L("huntSelect")}</span>
        <span class="ht-s">60s Sniper Capture</span>
      </button>
      <button class="hub-tile" data-go="quest" type="button">
        <span class="ht-ic">🗺</span>
        <span class="ht-t">${L("questTitle")}</span>
        <span class="ht-s">${state.clearedQuests.length} / ${QUESTS.length} ${L("cleared")}</span>
      </button>
      <button class="hub-tile" data-go="coliseum" type="button">
        <span class="ht-ic">⚔</span>
        <span class="ht-t">${L("coliseumTitle")}</span>
        <span class="ht-s">${state.coliseumPts} ${L("coliseumPoints")}</span>
      </button>
      <button class="hub-tile" data-go="deck" type="button">
        <span class="ht-ic">🛡</span>
        <span class="ht-t">${L("deck")} (${state.deck.length}/10)</span>
        <span class="ht-s">${L("power")} ${deckPower().toLocaleString()}</span>
      </button>
      <button class="hub-tile" data-go="enhance" type="button">
        <span class="ht-ic">⚒</span>
        <span class="ht-t">${L("enhanceTitle")}</span>
        <span class="ht-s">${L("tabFusion")} & ${L("tabStones")}</span>
      </button>
      <button class="hub-tile" data-go="options" type="button">
        <span class="ht-ic">⚙</span>
        <span class="ht-t">${L("optionsTitle")}</span>
        <span class="ht-s">EN / 日本語 • Audio</span>
      </button>
    </div>
  `;

  root.querySelectorAll("[data-go]").forEach(b => b.addEventListener("click", () => {
    audio.sfx("tap");
    navigate(b.dataset.go);
  }));
  const dBtn = document.getElementById("btnDaily");
  if (dBtn && canDaily) {
    dBtn.addEventListener("click", () => {
      state.lastDaily = today;
      state.normalTix += 3;
      state.goldTix += 1;
      state.gp += 1000;
      saveState();
      audio.sfx("capture");
      showToast(L("dailyRewardMsg"));
      renderHub(root);
    });
  }
}

function renderHuntSelect(root) {
  root.innerHTML = `
    <div class="panel">
      <div style="font-size:12px;color:#dfd4f0;line-height:1.45;margin-bottom:8px">${L("huntDesc")}</div>
      <div class="row-gap">
        <button id="btnBuyTix" class="btn-ghost" type="button">${L("buyTicket")}</button>
        <button id="btnBuyGold" class="btn-ghost" type="button">${L("buyGoldTicket")}</button>
      </div>
    </div>
    ${HUNT_GROUNDS.map(g => {
      const unlocked = isGroundUnlocked(g);
      const q = g.unlockQuest ? QUESTS.find(x => x.id === g.unlockQuest) : null;
      return `
        <div class="ground-card ${unlocked ? "" : "locked"}" style="background-image:url('${g.bg}?v=1.0.0')">
          <div style="font-size:15px;font-weight:900;color:var(--gold-hi)">${state.lang === "ja" ? g.ja : g.en}</div>
          <div style="font-size:11px;color:#e4dcf2;margin:2px 0 8px">${state.lang === "ja" ? g.descJa : g.descEn}</div>
          ${unlocked ? `
            <div class="row-gap">
              <button class="btn-gold sm" data-hunt="${g.id}" data-gold="0" type="button">🎟 ${L("huntStartNormal")}</button>
              <button class="btn-crimson sm" data-hunt="${g.id}" data-gold="1" type="button" style="padding:6px 10px;font-size:11px">✦ ${L("huntStartGold")}</button>
            </div>
          ` : `
            <div style="font-size:11px;font-weight:800;color:#fca5a5">🔒 ${L("unlockReq", { stage: q ? (state.lang === "ja" ? q.ja : q.en) : g.unlockQuest })}</div>
          `}
        </div>
      `;
    }).join("")}
  `;

  document.getElementById("btnBuyTix").addEventListener("click", () => {
    if (state.gp < 600) { showToast(L("notEnoughGp")); return; }
    state.gp -= 600; state.normalTix += 1; saveState(); audio.sfx("tap"); showToast("+1 🎟");
  });
  document.getElementById("btnBuyGold").addEventListener("click", () => {
    if (state.gp < 2500) { showToast(L("notEnoughGp")); return; }
    state.gp -= 2500; state.goldTix += 1; saveState(); audio.sfx("tap"); showToast("+1 ✦");
  });

  root.querySelectorAll("[data-hunt]").forEach(btn => {
    btn.addEventListener("click", () => {
      const isGold = btn.dataset.gold === "1";
      if (isGold && state.goldTix <= 0) { showToast(L("noTickets")); return; }
      if (!isGold && state.normalTix <= 0) { showToast(L("noTickets")); return; }
      if (isGold) state.goldTix--; else state.normalTix--;
      saveState();
      audio.sfx("tap");
      const ground = HUNT_GROUNDS.find(x => x.id === btn.dataset.hunt);
      navigate("hunt-play", { params: { ground, isGolden: isGold } });
    });
  });
}

function renderHuntPlay(root, params) {
  root.innerHTML = `
    <div class="hunt-stage">
      <div class="hunt-hud">
        <span>⏱ ${L("timeLeft")}: <b id="huntTime" style="color:var(--gold-hi)">60.0s</b></span>
        <span>🎯 ${L("captured")}: <b id="huntCap" style="color:var(--emerald)">0</b></span>
      </div>
      <div class="hunt-canvas-wrap">
        <canvas id="huntCanvas" class="hunt-canvas"></canvas>
      </div>
      <div class="hunt-controls">
        <button id="btnHuntEnd" class="btn-ghost" type="button">${L("retreat")}</button>
        <button id="btnHuntFire" class="fire-btn" type="button">🎯 ${L("fireBtn")}</button>
        <div style="font-size:10px;color:var(--muted);text-align:right;line-height:1.3">${params.isGolden ? L("goldHint") : L("rareHint")}</div>
      </div>
    </div>
  `;

  const canvas = document.getElementById("huntCanvas");
  const timeEl = document.getElementById("huntTime");
  const capEl = document.getElementById("huntCap");

  activeHunt = new HuntEngine(canvas, {
    ground: params.ground,
    isGolden: params.isGolden,
    lang: state.lang,
    onHudUpdate: ({ timeLeft, captured }) => {
      timeEl.textContent = timeLeft.toFixed(1) + "s";
      capEl.textContent = String(captured);
    },
    onCapture: (card) => {
      state.cards.unshift(card);
      if (!state.seen.includes(card.gid)) state.seen.push(card.gid);
      saveState();
    },
    onFinish: (captured) => {
      activeHunt = null;
      openModal(`
        <div class="panel-title">${L("huntResults")} (${captured.length})</div>
        ${captured.length === 0 ? `<p style="font-size:13px;color:var(--muted)">${L("huntNone")}</p>` : `
          <div class="card-grid" style="margin-bottom:12px">
            ${captured.map(c => renderCardTile(c)).join("")}
          </div>
        `}
        <button id="btnHuntClaim" class="btn-gold" style="width:100%" type="button">${L("claimAll")}</button>
      `);
      document.getElementById("btnHuntClaim").addEventListener("click", () => {
        closeModal();
        navigate("hunt", { pushHistory: false });
      });
    }
  });

  // Expose for QA automation without altering gameplay
  window.__aegisHunt = activeHunt;

  document.getElementById("btnHuntFire").addEventListener("click", () => activeHunt && activeHunt.fire());
  document.getElementById("btnHuntEnd").addEventListener("click", () => activeHunt && activeHunt.finishNow());
  activeHunt.start();
}

function renderCards(root) {
  let list = [...state.cards];
  if (cardFilter === "cast") list = list.filter(c => GUARDIAN_MAP[c.gid].cast);
  else if (cardFilter !== "all") list = list.filter(c => GUARDIAN_MAP[c.gid].r === Number(cardFilter));

  if (cardSort === "rarity") list.sort((a, b) => GUARDIAN_MAP[b.gid].r - GUARDIAN_MAP[a.gid].r || calcCardStats(b).power - calcCardStats(a).power);
  else if (cardSort === "power") list.sort((a, b) => calcCardStats(b).power - calcCardStats(a).power);
  else if (cardSort === "level") list.sort((a, b) => b.lv - a.lv);
  else list.sort((a, b) => (b.obtainedAt || 0) - (a.obtainedAt || 0));

  const seenCount = new Set(state.seen).size;
  root.innerHTML = `
    <div class="panel" style="padding:9px 10px">
      <div class="row-gap" style="justify-content:space-between;margin-bottom:6px">
        <span style="font-size:12px;font-weight:800;color:var(--gold-hi)">${L("cards")}: ${state.cards.length}</span>
        <span style="font-size:11px;color:var(--muted)">${L("collectionCount")}: ${seenCount} / ${GUARDIANS.length}</span>
      </div>
      <div class="tabs-row">
        ${[["all", L("filterAll")], ["cast", L("castOnly")], ["5", "5★"], ["4", "4★"], ["3", "3★"], ["2", "2★"], ["1", "1★"]].map(([k, lb]) =>
          `<button class="tab-pill ${cardFilter === k ? "active" : ""}" data-cf="${k}" type="button">${lb}</button>`
        ).join("")}
      </div>
      <div class="tabs-row" style="margin-bottom:0">
        ${[["rarity", L("sortRarity")], ["power", L("sortPower")], ["level", L("sortLevel")], ["new", L("sortNew")]].map(([k, lb]) =>
          `<button class="tab-pill ${cardSort === k ? "active" : ""}" data-cs="${k}" type="button">${lb}</button>`
        ).join("")}
      </div>
    </div>
    <div class="card-grid">
      ${list.map(c => renderCardTile(c)).join("")}
    </div>
  `;

  root.querySelectorAll("[data-cf]").forEach(b => b.addEventListener("click", () => { cardFilter = b.dataset.cf; renderCards(root); }));
  root.querySelectorAll("[data-cs]").forEach(b => b.addEventListener("click", () => { cardSort = b.dataset.cs; renderCards(root); }));
  root.querySelectorAll("[data-card-uid]").forEach(el => el.addEventListener("click", () => {
    audio.sfx("tap");
    const c = state.cards.find(x => x.uid === el.dataset.cardUid);
    if (c) openCardDetail(c, () => renderCards(root));
  }));
}

function openCardDetail(card, onUpdate) {
  const def = GUARDIAN_MAP[card.gid];
  const rInfo = RARITY_INFO[def.r];
  const el = ELEMENTS[def.elem];
  const st = calcCardStats(card);
  const inDeck = state.deck.includes(card.uid);
  const unlocked = unlockedSkills(card);
  const sellVal = Math.round(rInfo.sellGp * (1 + (card.lv - 1) * 0.08));

  openModal(`
    <div style="display:flex;gap:12px;align-items:center;margin-bottom:10px">
      <img src="art/cards/${def.id}.webp?v=1.0.0" alt="${gName(def)}" style="width:112px;height:112px;border-radius:12px;object-fit:cover;border:2.5px solid var(--gold)">
      <div style="min-width:0;flex:1">
        <div style="font-size:11px;color:#fde047">${rInfo.stars} • ${state.lang === "ja" ? rInfo.ja : rInfo.en}</div>
        <div style="font-size:16px;font-weight:900;color:var(--gold-hi);margin:2px 0">${gName(def)}</div>
        <div class="row-gap" style="gap:5px;margin-top:4px">
          <span class="g-elem" style="position:static;background:${el.color}">${elemName(def.elem)}</span>
          <span class="res-chip">${L("type")}: ${typeName(card.type)}</span>
          <span class="res-chip">${L("level")} ${card.lv}/${rInfo.maxLv}</span>
        </div>
      </div>
    </div>

    <div class="stat-grid">
      ${["hp", "mp", "atk", "def", "agi", "wis"].map(k => {
        const bonus = (card.stones && card.stones[k]) || 0;
        return `<div class="stat-cell"><span>${L(k)}${bonus ? ` (+${bonus})` : ""}</span><b>${st[k]}</b></div>`;
      }).join("")}
    </div>

    <div style="margin:8px 0">
      <div style="font-size:11px;font-weight:800;color:var(--muted);margin-bottom:4px">${L("skills")}</div>
      <div class="row-gap" style="gap:5px">
        ${def.skills.map((sid, idx) => {
          const isOpen = unlocked.includes(sid);
          const req = idx === 0 ? 1 : idx === 1 ? 12 : 25;
          return `<span class="skill-chip ${isOpen ? "" : "locked"}">${skillName(sid)}${isOpen ? "" : ` (Lv${req})`}</span>`;
        }).join("")}
      </div>
    </div>

    <p style="font-size:12px;color:#cfc6e0;line-height:1.45;margin:8px 0 12px">${state.lang === "ja" ? def.loreJa : def.loreEn}</p>

    <div class="row-gap" style="justify-content:space-between">
      <button id="mdDeck" class="btn-gold sm" type="button">${inDeck ? L("removeDeck") : L("addDeck")}</button>
      <button id="mdEnhance" class="btn-ghost" type="button">⚒ ${L("enhance")}</button>
      <button id="mdSell" class="btn-ghost" type="button" style="color:#fda4af">${L("sellCard")} (${sellVal} GP)</button>
      <button id="mdClose" class="btn-ghost" type="button">✕</button>
    </div>
  `);

  document.getElementById("mdClose").addEventListener("click", closeModal);
  document.getElementById("mdDeck").addEventListener("click", () => {
    if (inDeck) {
      state.deck = state.deck.filter(u => u !== card.uid);
    } else {
      if (state.deck.length >= 10) { showToast("Deck full (10/10)"); return; }
      state.deck.push(card.uid);
    }
    saveState(); audio.sfx("tap");
    openCardDetail(card, onUpdate);
    if (onUpdate) onUpdate();
  });
  document.getElementById("mdEnhance").addEventListener("click", () => {
    enhanceBaseUid = card.uid;
    stoneCardUid = card.uid;
    enhanceFodderUids = [];
    closeModal();
    navigate("enhance");
  });
  document.getElementById("mdSell").addEventListener("click", () => {
    if (state.deck.includes(card.uid)) { showToast(L("cannotSellDeck")); return; }
    if (state.cards.length <= 1) { showToast(L("cannotSellLast")); return; }
    state.cards = state.cards.filter(c => c.uid !== card.uid);
    state.gp += sellVal;
    saveState(); audio.sfx("tap");
    showToast(L("soldMsg", { gp: sellVal }));
    closeModal();
    if (onUpdate) onUpdate();
  });
}

function renderEnhance(root) {
  if (!enhanceBaseUid || !state.cards.some(c => c.uid === enhanceBaseUid)) {
    enhanceBaseUid = state.cards[0]?.uid || null;
  }
  if (!stoneCardUid || !state.cards.some(c => c.uid === stoneCardUid)) {
    stoneCardUid = enhanceBaseUid;
  }

  root.innerHTML = `
    <div class="tabs-row">
      <button class="tab-pill ${enhanceTab === "fusion" ? "active" : ""}" data-etab="fusion" type="button">⚒ ${L("tabFusion")}</button>
      <button class="tab-pill ${enhanceTab === "stones" ? "active" : ""}" data-etab="stones" type="button">💎 ${L("tabStones")}</button>
    </div>
    <div id="enhanceBody"></div>
  `;
  root.querySelectorAll("[data-etab]").forEach(b => b.addEventListener("click", () => {
    enhanceTab = b.dataset.etab; renderEnhance(root);
  }));

  const body = document.getElementById("enhanceBody");
  if (enhanceTab === "fusion") renderFusionTab(body, root);
  else renderStonesTab(body, root);
}

function renderFusionTab(body, root) {
  const base = state.cards.find(c => c.uid === enhanceBaseUid);
  const baseDef = base ? GUARDIAN_MAP[base.gid] : null;
  const maxLv = baseDef ? RARITY_INFO[baseDef.r].maxLv : 60;
  enhanceFodderUids = enhanceFodderUids.filter(u => u !== enhanceBaseUid && state.cards.some(c => c.uid === u));

  const expGain = enhanceFodderUids.reduce((s, u) => {
    const fc = state.cards.find(c => c.uid === u);
    if (!fc) return s;
    const fd = GUARDIAN_MAP[fc.gid];
    const sameElem = baseDef && fd.elem === baseDef.elem ? 1.25 : 1.0;
    return s + Math.round(RARITY_INFO[fd.r].expGive * (1 + (fc.lv - 1) * 0.15) * sameElem);
  }, 0);
  const cost = enhanceFodderUids.length * 150;

  const fodderPool = state.cards.filter(c => c.uid !== enhanceBaseUid && !state.deck.includes(c.uid));

  body.innerHTML = `
    <div class="panel">
      <div class="panel-title"><span>${L("selectBase")}</span><span>${base ? `${L("level")} ${base.lv}/${maxLv}` : ""}</span></div>
      ${base ? `
        <div style="display:flex;gap:10px;align-items:center;margin-bottom:8px">
          <img src="art/cards/${baseDef.id}.webp?v=1.0.0" alt="" style="width:68px;height:68px;border-radius:10px;border:2px solid var(--gold);object-fit:cover">
          <div style="flex:1;min-width:0">
            <div style="font-size:14px;font-weight:900;color:var(--gold-hi)">${gName(baseDef)}</div>
            <div style="font-size:11px;color:var(--muted)">${RARITY_INFO[baseDef.r].stars} • ${typeName(base.type)} • ${L("power")} ${calcCardStats(base).power}</div>
            <div style="font-size:11px;color:var(--emerald);margin-top:3px">+${expGain} EXP • ${L("fuseCost")}: ${cost} GP</div>
          </div>
          <button id="btnFuseGo" class="btn-gold sm" type="button" ${!enhanceFodderUids.length || base.lv >= maxLv ? "disabled" : ""}>${L("fuseNow")}</button>
        </div>
      ` : ""}
      <div class="tabs-row" style="margin-bottom:0">
        ${state.cards.slice(0, 18).map(c => {
          const d = GUARDIAN_MAP[c.gid];
          return `<button class="tab-pill ${c.uid === enhanceBaseUid ? "active" : ""}" data-pick-base="${c.uid}" type="button">${gName(d)} (${L("level")}${c.lv})</button>`;
        }).join("")}
      </div>
    </div>

    <div class="panel">
      <div class="panel-title"><span>${L("selectFodder")}</span><span>${enhanceFodderUids.length}/6</span></div>
      ${fodderPool.length ? `
        <div class="card-grid">
          ${fodderPool.map(c => renderCardTile(c, { selected: enhanceFodderUids.includes(c.uid) })).join("")}
        </div>
      ` : `<p style="font-size:12px;color:var(--muted)">Hunt more Guardians to gather fusion fodder!</p>`}
    </div>
  `;

  body.querySelectorAll("[data-pick-base]").forEach(b => b.addEventListener("click", () => {
    enhanceBaseUid = b.dataset.pickBase;
    enhanceFodderUids = [];
    renderEnhance(root);
  }));
  body.querySelectorAll("[data-card-uid]").forEach(el => el.addEventListener("click", () => {
    const uid = el.dataset.cardUid;
    if (enhanceFodderUids.includes(uid)) {
      enhanceFodderUids = enhanceFodderUids.filter(x => x !== uid);
    } else if (enhanceFodderUids.length < 6) {
      enhanceFodderUids.push(uid);
    }
    audio.sfx("tap");
    renderEnhance(root);
  }));

  const fuseBtn = document.getElementById("btnFuseGo");
  if (fuseBtn) {
    fuseBtn.addEventListener("click", () => {
      if (!base || !enhanceFodderUids.length) return;
      if (state.gp < cost) { showToast(L("notEnoughGp")); return; }
      const oldSkills = unlockedSkills(base);
      state.gp -= cost;
      base.exp = (base.exp || 0) + expGain;
      while (base.lv < maxLv && base.exp >= expForLevel(base.lv)) {
        base.exp -= expForLevel(base.lv);
        base.lv++;
      }
      state.cards = state.cards.filter(c => !enhanceFodderUids.includes(c.uid));
      enhanceFodderUids = [];
      saveState();
      audio.sfx("fuse");
      const newSkills = unlockedSkills(base).filter(s => !oldSkills.includes(s));
      const extra = newSkills.length ? " " + L("skillLearned", { skill: skillName(newSkills[0]) }) : "";
      showToast(L("fuseResult", { name: gName(baseDef), lv: base.lv }) + extra);
      renderEnhance(root);
    });
  }
}

function renderStonesTab(body, root) {
  const card = state.cards.find(c => c.uid === stoneCardUid) || state.cards[0];
  if (!card) return;
  const def = GUARDIAN_MAP[card.gid];
  const cap = RARITY_INFO[def.r].stoneCap;
  const st = calcCardStats(card);
  const step = 20;

  body.innerHTML = `
    <div class="panel">
      <div style="font-size:12px;color:#d6cde6;margin-bottom:8px">${L("stoneIntro")}</div>
      <div class="tabs-row" style="margin-bottom:8px">
        ${state.cards.slice(0, 18).map(c => {
          const d = GUARDIAN_MAP[c.gid];
          return `<button class="tab-pill ${c.uid === card.uid ? "active" : ""}" data-pick-st="${c.uid}" type="button">${gName(d)}</button>`;
        }).join("")}
      </div>
      <div style="display:flex;gap:10px;align-items:center;margin-bottom:10px">
        <img src="art/cards/${def.id}.webp?v=1.0.0" alt="" style="width:64px;height:64px;border-radius:10px;border:2px solid var(--gold);object-fit:cover">
        <div>
          <div style="font-size:14px;font-weight:900;color:var(--gold-hi)">${gName(def)}</div>
          <div style="font-size:11px;color:var(--muted)">${typeName(card.type)} • ${L("power")} ${st.power}</div>
        </div>
      </div>
      <div class="grid-2">
        ${["hp", "mp", "atk", "def", "agi", "wis"].map(k => {
          const cur = (card.stones && card.stones[k]) || 0;
          const owned = state.stones[k] || 0;
          const capped = cur >= cap;
          return `
            <div class="stat-cell" style="text-align:left;padding:8px">
              <div style="display:flex;justify-content:space-between;font-size:11px;font-weight:800">
                <span style="color:var(--gold-hi)">${L(k)}: ${st[k]}</span>
                <span style="color:var(--cyan)">💎 ${owned}</span>
              </div>
              <div style="font-size:10px;color:var(--muted);margin:2px 0 6px">+${cur} / +${cap}</div>
              <button class="btn-gold sm" style="width:100%" data-use-stone="${k}" type="button" ${capped || owned <= 0 ? "disabled" : ""}>
                ${capped ? L("stoneMax") : `${L("stoneUse")} (+${step})`}
              </button>
            </div>
          `;
        }).join("")}
      </div>
    </div>
  `;

  body.querySelectorAll("[data-pick-st]").forEach(b => b.addEventListener("click", () => {
    stoneCardUid = b.dataset.pickSt; renderEnhance(root);
  }));
  body.querySelectorAll("[data-use-stone]").forEach(b => b.addEventListener("click", () => {
    const k = b.dataset.useStone;
    if ((state.stones[k] || 0) <= 0) { showToast(L("stoneNone", { stat: L(k) })); return; }
    card.stones = card.stones || { hp: 0, mp: 0, atk: 0, def: 0, agi: 0, wis: 0 };
    const add = Math.min(step, cap - (card.stones[k] || 0));
    if (add <= 0) return;
    state.stones[k]--;
    card.stones[k] = (card.stones[k] || 0) + add;
    saveState(); audio.sfx("fuse");
    showToast(L("stoneBoosted", { val: add, stat: L(k) }));
    renderEnhance(root);
  }));
}

function renderDeck(root) {
  const deckCards = getDeckCards();
  const sortedAll = [...state.cards].sort((a, b) => calcCardStats(b).power - calcCardStats(a).power);

  root.innerHTML = `
    <div class="panel">
      <div class="panel-title">
        <span>${L("deckCount")}: ${deckCards.length} / 10</span>
        <span>${L("power")}: ${deckPower().toLocaleString()}</span>
      </div>
      <div class="row-gap">
        <button id="btnAutoDeck" class="btn-gold sm" type="button">⚡ ${L("autoDeck")}</button>
        <button id="btnClearDeck" class="btn-ghost" type="button">${L("clearDeck")}</button>
      </div>
    </div>
    <div class="card-grid">
      ${sortedAll.map(c => renderCardTile(c, { selected: state.deck.includes(c.uid) })).join("")}
    </div>
  `;

  document.getElementById("btnAutoDeck").addEventListener("click", () => {
    state.deck = sortedAll.slice(0, 10).map(c => c.uid);
    saveState(); audio.sfx("tap"); renderDeck(root);
  });
  document.getElementById("btnClearDeck").addEventListener("click", () => {
    state.deck = []; saveState(); audio.sfx("tap"); renderDeck(root);
  });
  root.querySelectorAll("[data-card-uid]").forEach(el => el.addEventListener("click", () => {
    const uid = el.dataset.cardUid;
    if (state.deck.includes(uid)) state.deck = state.deck.filter(x => x !== uid);
    else if (state.deck.length < 10) state.deck.push(uid);
    else { showToast("Deck full (10/10)"); return; }
    saveState(); audio.sfx("tap"); renderDeck(root);
  }));
}

function renderQuests(root) {
  root.innerHTML = `
    <div class="panel">
      <div style="font-size:12px;color:#dfd4f0;line-height:1.45">${L("questSub")}</div>
    </div>
    ${QUESTS.map(q => {
      const done = state.clearedQuests.includes(q.id);
      return `
        <div class="panel" style="display:flex;justify-content:space-between;align-items:center;gap:8px">
          <div style="min-width:0">
            <div style="font-size:13px;font-weight:900;color:var(--gold-hi)">${state.lang === "ja" ? q.ja : q.en} ${done ? `<span style="color:var(--emerald);font-size:10px">✓ ${L("cleared")}</span>` : ""}</div>
            <div style="font-size:11px;color:var(--muted);margin-top:2px">${L("recommended")}: ${q.rec} • ${q.gp} GP • 🎟${q.tix}${q.goldTix ? ` ✦${q.goldTix}` : ""} • 💎${L(q.stone)}</div>
          </div>
          <button class="btn-gold sm" data-quest="${q.id}" type="button">${L("battleBtn")}</button>
        </div>
      `;
    }).join("")}
  `;

  root.querySelectorAll("[data-quest]").forEach(btn => btn.addEventListener("click", () => {
    const deck = getDeckCards();
    if (!deck.length) { showToast(L("deckEmpty")); return; }
    const q = QUESTS.find(x => x.id === btn.dataset.quest);
    const foeDeck = q.foes.map(([gid, lv]) => makeCard(gid, "cool", lv, false));
    audio.sfx("tap");
    navigate("battle", {
      params: {
        mode: "quest",
        quest: q,
        bg: q.bg,
        title: state.lang === "ja" ? q.ja : q.en,
        playerDeck: deck,
        foeDeck,
      }
    });
  }));
}

function renderColiseum(root) {
  const tier = getColiseumTier();
  const next = COLISEUM_TIERS[tier.id + 1];

  root.innerHTML = `
    <div class="hub-hero" style="min-height:138px">
      <div style="font-size:16px;font-weight:900;color:var(--gold-hi)">⚔ ${state.lang === "ja" ? tier.ja : tier.en}</div>
      <div style="font-size:11px;color:#dfd4f0;margin-top:3px">${L("coliseumSub")}</div>
      <div class="hub-stats">
        <div class="stat-pill"><b>${state.coliseumPts}</b><span>${L("coliseumPoints")}</span></div>
        <div class="stat-pill"><b>${state.coliseumStreak}</b><span>${L("coliseumStreak")}</span></div>
        <div class="stat-pill"><b>${next ? next.minPts : "MAX"}</b><span>${L("nextTier")}</span></div>
      </div>
    </div>

    <div class="panel">
      <div class="panel-title"><span>${L("rewards")} (${state.lang === "ja" ? tier.ja : tier.en})</span><span>${tier.count}v${tier.count}</span></div>
      <div style="font-size:12px;color:#dfd4f0;margin-bottom:10px">+${tier.gp} GP • +🎟${tier.tix}${tier.goldTix ? ` • +✦${tier.goldTix}` : ""} • +2 💎 ${L("stones")}</div>
      <div class="row-gap">
        <button id="btnColiseumGo" class="btn-crimson" style="flex:1" type="button">⚔ ${L("coliseumFight")}</button>
        <button id="btnColiseumDeck" class="btn-ghost" type="button">🛡 ${L("deck")} (${state.deck.length})</button>
      </div>
    </div>
  `;

  document.getElementById("btnColiseumDeck").addEventListener("click", () => navigate("deck"));
  document.getElementById("btnColiseumGo").addEventListener("click", () => {
    const deck = getDeckCards();
    if (!deck.length) { showToast(L("deckEmpty")); return; }
    const foeDeck = [];
    for (let i = 0; i < tier.count; i++) {
      const gid = tier.pool[Math.floor(Math.random() * tier.pool.length)];
      foeDeck.push(makeCard(gid, rollGuardianType(tier.id >= 3), tier.lv + Math.floor(Math.random() * 4), false));
    }
    audio.sfx("tap");
    navigate("battle", {
      params: {
        mode: "coliseum",
        tier,
        bg: "art/bg/bg_coliseum.webp",
        title: L("coliseumTitle"),
        playerDeck: deck,
        foeDeck,
      }
    });
  });
}

function renderBattle(root, params) {
  root.innerHTML = `
    <div class="battle-arena" style="background-image:url('${params.bg}?v=1.0.0')">
      <div class="row-gap" style="justify-content:space-between;margin-bottom:8px">
        <span class="res-chip" id="bLeftP"></span>
        <div class="row-gap" style="gap:5px">
          <button id="btnSpd" class="btn-ghost" style="padding:4px 9px;font-size:11px" type="button">${L("speed1x")}</button>
          <button id="btnSkip" class="btn-gold sm" type="button">${L("skipBattle")}</button>
        </div>
        <span class="res-chip" id="bLeftF"></span>
      </div>
      <div class="fighters-row">
        <div class="fighter-box" id="bBoxP"></div>
        <div class="fighter-box" id="bBoxF"></div>
      </div>
    </div>
    <div id="battleLog" class="battle-log"></div>
    <div id="battleEnd" class="panel hidden" style="margin-top:10px;text-align:center"></div>
  `;

  let spd = 1;
  const spdBtn = document.getElementById("btnSpd");
  spdBtn.addEventListener("click", () => {
    spd = spd === 1 ? 2 : 1;
    spdBtn.textContent = spd === 1 ? L("speed1x") : L("speed2x");
    if (activeBattle) activeBattle.setSpeed(spd);
  });

  function renderFighter(box, f, fx, label) {
    if (!f) { box.innerHTML = "<div style='padding:24px;color:var(--muted)'>KO</div>"; return; }
    const hpPct = Math.max(0, Math.round((f.hp / f.maxHp) * 100));
    const mpPct = Math.max(0, Math.round((f.mp / f.maxMp) * 100));
    const showFx = fx && fx.side === f.side;
    box.innerHTML = `
      <div style="font-size:9.5px;color:var(--muted);margin-bottom:3px">${label}</div>
      <img src="art/cards/${f.def.id}.webp?v=1.0.0" alt="${gName(f.def)}">
      ${showFx ? `<div class="fx-pop ${fx.kind}">${fx.text}</div>` : ""}
      <div style="font-size:11.5px;font-weight:900;color:var(--gold-hi);margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${gName(f.def)}</div>
      <div style="font-size:10px;color:var(--muted)">${L("hp")} ${f.hp}/${f.maxHp}</div>
      <div class="bar-wrap"><div class="bar-fill bar-hp" style="width:${hpPct}%"></div></div>
      <div style="font-size:10px;color:var(--muted)">${L("mp")} ${f.mp}/${f.maxMp}</div>
      <div class="bar-wrap"><div class="bar-fill bar-mp" style="width:${mpPct}%"></div></div>
    `;
  }

  activeBattle = new BattleEngine({
    lang: state.lang,
    playerDeck: params.playerDeck,
    foeDeck: params.foeDeck,
    onRender: ({ player, foe, playerLeft, foeLeft, logs, fx }) => {
      document.getElementById("bLeftP").textContent = `${L("cardsLeft")}: ${playerLeft}`;
      document.getElementById("bLeftF").textContent = `${L("cardsLeft")}: ${foeLeft}`;
      renderFighter(document.getElementById("bBoxP"), player, fx, L("you"));
      renderFighter(document.getElementById("bBoxF"), foe, fx, L("foe"));
      document.getElementById("battleLog").innerHTML = logs.map(l => `<div>• ${l}</div>`).join("");
    },
    onComplete: ({ win }) => {
      let rewardTxt = "";
      if (win && params.mode === "quest") {
        const q = params.quest;
        const first = !state.clearedQuests.includes(q.id);
        if (first) state.clearedQuests.push(q.id);
        state.gp += q.gp;
        state.normalTix += q.tix;
        state.goldTix += q.goldTix;
        state.stones[q.stone] = (state.stones[q.stone] || 0) + (first ? 3 : 1);
        saveState();
        rewardTxt = `+${q.gp} GP • +🎟${q.tix}${q.goldTix ? ` • +✦${q.goldTix}` : ""} • +💎${L(q.stone)}`;
      } else if (win && params.mode === "coliseum") {
        const tr = params.tier;
        state.coliseumStreak++;
        const pts = 55 + Math.min(45, state.coliseumStreak * 8);
        state.coliseumPts += pts;
        state.gp += tr.gp;
        state.normalTix += tr.tix;
        state.goldTix += tr.goldTix;
        const keys = ["hp", "mp", "atk", "def", "agi", "wis"];
        for (let i = 0; i < 2; i++) {
          const sk = keys[Math.floor(Math.random() * keys.length)];
          state.stones[sk] = (state.stones[sk] || 0) + 1;
        }
        saveState();
        rewardTxt = `+${pts} PTS • +${tr.gp} GP • +🎟${tr.tix}${tr.goldTix ? ` • +✦${tr.goldTix}` : ""} • +2 💎`;
      } else if (!win && params.mode === "coliseum") {
        state.coliseumStreak = 0;
        state.gp += 180;
        saveState();
        rewardTxt = "+180 GP";
      }

      const endEl = document.getElementById("battleEnd");
      endEl.classList.remove("hidden");
      endEl.innerHTML = `
        <div style="font-size:20px;font-weight:900;color:${win ? "var(--gold-hi)" : "#fb7185"};margin-bottom:4px">${win ? L("victory") : L("defeat")}</div>
        ${rewardTxt ? `<div style="font-size:12px;color:var(--emerald);margin-bottom:10px">${rewardTxt}</div>` : ""}
        <button id="btnBattleDone" class="btn-gold" style="width:100%" type="button">${L("retreat")}</button>
      `;
      document.getElementById("btnBattleDone").addEventListener("click", () => {
        navigate(params.mode === "coliseum" ? "coliseum" : "quest", { pushHistory: false });
      });
    }
  });

  document.getElementById("btnSkip").addEventListener("click", () => activeBattle && activeBattle.skip());
  activeBattle.start();
}

function renderOptions(root) {
  root.innerHTML = `
    <div class="panel">
      <div class="panel-title">${L("language")}</div>
      <div class="row-gap">
        <button id="optEn" class="${state.lang === "en" ? "btn-gold sm" : "btn-ghost"}" type="button">English</button>
        <button id="optJa" class="${state.lang === "ja" ? "btn-gold sm" : "btn-ghost"}" type="button">日本語</button>
      </div>
    </div>

    <div class="panel">
      <div class="panel-title">Audio</div>
      <div class="row-gap" style="justify-content:space-between;margin-bottom:8px">
        <span>🎵 ${L("music")}</span>
        <button id="optMusic" class="${state.musicOn ? "btn-gold sm" : "btn-ghost"}" type="button">${state.musicOn ? L("on") : L("off")}</button>
      </div>
      <div class="row-gap" style="justify-content:space-between">
        <span>🔊 ${L("sfx")}</span>
        <button id="optSfx" class="${state.sfxOn ? "btn-gold sm" : "btn-ghost"}" type="button">${state.sfxOn ? L("on") : L("off")}</button>
      </div>
    </div>

    <div class="panel">
      <div class="panel-title">🔑 ${L("cheatTitle")}</div>
      <div class="row-gap" style="flex-wrap:nowrap">
        <input id="cheatInput" class="text-input" type="text" placeholder="${L("cheatPlaceholder")}" autocomplete="off" autocapitalize="characters">
        <button id="cheatBtn" class="btn-gold sm" type="button" style="flex-shrink:0">${L("cheatApply")}</button>
      </div>
    </div>

    <div class="panel" style="display:flex;justify-content:space-between;align-items:center">
      <span style="font-size:12px;color:var(--muted)">AEGIS CROSS ${BUILD_VERSION}</span>
      <button id="btnReset" class="btn-ghost" style="color:#fda4af" type="button">${L("resetSave")}</button>
    </div>
  `;

  document.getElementById("optEn").addEventListener("click", () => { state.lang = "en"; saveState(); renderOptions(root); });
  document.getElementById("optJa").addEventListener("click", () => { state.lang = "ja"; saveState(); renderOptions(root); });
  document.getElementById("optMusic").addEventListener("click", () => {
    state.musicOn = !state.musicOn; audio.setPrefs(state.musicOn, state.sfxOn); saveState(); renderOptions(root);
  });
  document.getElementById("optSfx").addEventListener("click", () => {
    state.sfxOn = !state.sfxOn; audio.setPrefs(state.musicOn, state.sfxOn); saveState(); renderOptions(root);
  });
  document.getElementById("cheatBtn").addEventListener("click", () => {
    const val = (document.getElementById("cheatInput").value || "").trim().toUpperCase();
    if (val === "AMSABABY") {
      state.normalTix += 20;
      state.goldTix += 10;
      state.gp += 25000;
      for (const k of ["hp", "mp", "atk", "def", "agi", "wis"]) state.stones[k] = (state.stones[k] || 0) + 15;
      state.allGroundsUnlocked = true;
      saveState();
      audio.sfx("legendary");
      showToast(L("cheatOk"));
      document.getElementById("cheatInput").value = "";
    } else {
      showToast(L("cheatBad"));
    }
  });
  document.getElementById("btnReset").addEventListener("click", () => {
    if (confirm(L("resetConfirm"))) {
      localStorage.removeItem(SAVE_KEY);
      state = defaultState();
      saveState();
      navigate("title", { pushHistory: false });
    }
  });
}

// ==================== INIT & VERSION CHECK ====================
async function checkVersion() {
  try {
    const r = await fetch("version.json?ts=" + Date.now(), { cache: "no-store" });
    if (!r.ok) return;
    const data = await r.json();
    if (data && data.build && data.build !== BUILD_VERSION) {
      document.getElementById("updateBannerText").textContent = L("updateBanner", { v: data.build });
      document.getElementById("updateBanner").classList.remove("hidden");
    }
  } catch {}
}

document.getElementById("updateReloadBtn").addEventListener("click", () => location.reload());
document.getElementById("titleLangBtn").addEventListener("click", () => {
  state.lang = state.lang === "en" ? "ja" : "en";
  saveState();
});
document.getElementById("btnEnterGame").addEventListener("click", () => {
  audio.ensure();
  audio.setPrefs(state.musicOn, state.sfxOn);
  audio.sfx("tap");
  audio.playMusic("hub");
  navigate("hub");
});
document.getElementById("btnBack").addEventListener("click", goBack);
document.querySelectorAll(".nav-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    audio.sfx("tap");
    navigate(btn.dataset.nav);
  });
});
document.getElementById("modalBackdrop").addEventListener("click", (e) => {
  if (e.target.id === "modalBackdrop") closeModal();
});
window.addEventListener("popstate", (e) => {
  const s = e.state && e.state.screen;
  if (s && s !== currentScreen) navigate(s, { pushHistory: false });
  else if (currentScreen !== "title") goBack();
});

updateHud();
checkVersion();
