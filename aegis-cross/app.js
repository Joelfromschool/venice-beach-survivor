// Aegis Cross v2.0.0 — Main Controller (Authentic Guardian Cross Overhaul)
import {
  ELEMENTS, GUARDIAN_TYPES, RARITY_INFO, SKILLS, GUARDIANS, GUARDIAN_MAP,
  HUNT_GROUNDS, QUEST_ZONES, COLISEUM_TIERS, EVENT_CUPS,
  calcCardStats, unlockedSkills, expForLevel, rollGuardianType
} from "./data.js";
import { I18N } from "./i18n.js";
import { audio } from "./audio.js";
import { HuntingSession } from "./hunt.js";
import { simulateBattle, BattleVFX } from "./battle.js";

const SAVE_KEY = "aegis_cross_save_v1";
const BUILD_VER = "v3.0.0";
const ART_Q = "?v=3.0.0";

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

// === STATE & SAVE MIGRATION ===
function makeCard(gid, lv = 1, type = null) {
  return {
    uid: "c_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 7),
    gid,
    type: type || rollGuardianType(false),
    lv,
    exp: 0,
    stones: { hp: 0, mp: 0, atk: 0, def: 0, agi: 0, wis: 0 },
  };
}

function defaultState() {
  const starter = [
    makeCard("pinco_paladin", 5, "brave"),
    makeCard("bean_emerald", 4, "cool"),
    makeCard("pooh_merchant", 4, "ace"),
    makeCard("kermit_oracle", 3, "intelligent"),
    makeCard("mogu_crystal", 3, "brave"),
  ];
  return {
    lang: "en",
    musicOn: true,
    sfxOn: true,
    tamerLv: 1,
    tamerExp: 0,
    gp: 800,
    energy: 20,
    maxEnergy: 20,
    tix: 4,
    goldTix: 1,
    colPts: 0,
    streak: 0,
    stones: { hp: 4, mp: 4, atk: 4, def: 4, agi: 4, wis: 4 },
    roster: starter,
    deck: starter.map(c => c.uid),
    clearedQuests: [],
    clearedZones: [],
    zoneProg: {},
    seenIds: starter.map(c => c.gid),
    cupState: {},
    questLog: [],
    cheatUsed: false,
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return defaultState();
    const s = JSON.parse(raw);
    const d = defaultState();
    // Safe migration from v1.0.0 saves
    const merged = {
      ...d,
      ...s,
      stones: { ...d.stones, ...(s.stones || {}) },
      zoneProg: s.zoneProg || {},
      clearedZones: Array.isArray(s.clearedZones) ? s.clearedZones : [],
      seenIds: Array.isArray(s.seenIds) ? s.seenIds : (s.roster || []).map(c => c.gid),
      cupState: s.cupState && typeof s.cupState === "object" ? s.cupState : {},
      questLog: Array.isArray(s.questLog) ? s.questLog.slice(0, 6) : [],
    };
    if (typeof merged.energy !== "number" || Number.isNaN(merged.energy)) merged.energy = 20;
    if (typeof merged.maxEnergy !== "number") merged.maxEnergy = 20;
    // Filter out any invalid guardian IDs
    merged.roster = (merged.roster || []).filter(c => GUARDIAN_MAP[c.gid]);
    if (!merged.roster.length) merged.roster = d.roster;
    const validUids = new Set(merged.roster.map(c => c.uid));
    merged.deck = (merged.deck || []).filter(u => validUids.has(u));
    if (!merged.deck.length) merged.deck = merged.roster.slice(0, 5).map(c => c.uid);
    return merged;
  } catch {
    return defaultState();
  }
}

let state = loadState();

function getCupProgress(cupId) {
  state.cupState = state.cupState || {};
  if (!state.cupState[cupId]) {
    state.cupState[cupId] = { ep: 0, streak: 0, claimed: [], clears: 0 };
  }
  return state.cupState[cupId];
}
function streakMult(st) {
  if (st >= 3) return 2.0;
  if (st === 2) return 1.5;
  if (st === 1) return 1.2;
  return 1.0;
}
function pushQuestLog(icon, text) {
  state.questLog = state.questLog || [];
  state.questLog.unshift({ icon, text });
  if (state.questLog.length > 5) state.questLog.length = 5;
}

function saveState() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch {}
}

let currentTab = "hub";
let activeZoneId = null;
let zoneEvent = null;
let cardFilter = "all";
let cardRarityFlt = "all";
let cardElemFlt = "all";
let cardTypeFlt = "all";
let arenaMode = "cups";
let activeCupId = "cup_lanza";
let cardSort = "rarity";
let cardSubMode = "collection"; // collection | deck | enhance
let fuseBaseUid = null;
let fuseFodderUids = [];
let activeHunt = null;
let battleSpeed = 1;
let battleSkip = false;
let battleRunning = false;
let battleVfx = null;

function t(key) {
  return (I18N[state.lang] && I18N[state.lang][key]) || I18N.en[key] || key;
}
function gName(def) { return state.lang === "ja" ? def.ja : def.en; }
function skName(skId) {
  const sk = SKILLS[skId];
  return sk ? (state.lang === "ja" ? sk.ja : sk.en) : skId;
}
function elName(elId) {
  const el = ELEMENTS[elId];
  return el ? (state.lang === "ja" ? el.ja : el.en) : elId;
}
function typeName(tid) {
  const ty = GUARDIAN_TYPES[tid] || GUARDIAN_TYPES.cool;
  return state.lang === "ja" ? ty.ja : ty.en;
}

function showToast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(showToast._tm);
  showToast._tm = setTimeout(() => el.classList.add("hidden"), 2500);
}

function getDeckCards() {
  const map = new Map(state.roster.map(c => [c.uid, c]));
  return state.deck.map(u => map.get(u)).filter(Boolean);
}

function deckTotalPower() {
  return getDeckCards().reduce((s, c) => s + calcCardStats(c).power, 0);
}

function isZoneUnlocked(zone) {
  if (!zone.unlockZone || state.cheatUsed) return true;
  return state.clearedZones.includes(zone.unlockZone);
}

function isGroundUnlocked(ground) {
  if (!ground.unlockQuest || state.cheatUsed) return true;
  if (state.clearedQuests.includes(ground.unlockQuest)) return true;
  // Also unlock via new Quest Zones
  if (ground.id === "ruins" && state.clearedZones.includes("zone_honeyvale")) return true;
  if (ground.id === "frost" && state.clearedZones.includes("zone_sanctum")) return true;
  if (ground.id === "caldera" && state.clearedZones.includes("zone_frostpeak")) return true;
  return false;
}

function updateStaticI18n() {
  $$("[data-i18n]").forEach(el => {
    const k = el.getAttribute("data-i18n");
    if (k) el.textContent = t(k);
  });
}

function updateHeader() {
  $("#hdr-lv").textContent = `Lv.${state.tamerLv}`;
  $("#hdr-gp").textContent = `${state.gp.toLocaleString()} GP`;
  $("#hdr-en").textContent = `⚡${state.energy}/${state.maxEnergy}`;
  $("#hdr-tix").textContent = `🎫${state.tix}`;
  $("#hdr-gtix").textContent = `🎟️${state.goldTix}`;
}

// === REUSABLE AUTHENTIC GUARDIAN CROSS VERTICAL 2:3 TCG CARD ===
function renderTCGCard(card, opts = {}) {
  const def = GUARDIAN_MAP[card.gid];
  if (!def) return "";
  const el = ELEMENTS[def.elem] || ELEMENTS.fire;
  const stars = RARITY_INFO[def.r].stars;
  const inDeckIdx = card.uid ? state.deck.indexOf(card.uid) : -1;
  const gType = GUARDIAN_TYPES[card.type] || GUARDIAN_TYPES.average;
  const ed = def.edition || "";
  const locked = !!opts.lockedDex;
  const cls = `gc-card r${def.r}${opts.lg ? " lg" : ""}${ed ? ` ed-${ed} has-ed` : ""}${locked ? " locked-dex" : ""}`;
  const edBadge = ed === "limited"
    ? `<span class="gc-ed-badge limited">LIMITED</span>`
    : (ed === "event" ? `<span class="gc-ed-badge event">EVENT</span>` : "");
  const shortType = state.lang === "ja" ? gType.ja.slice(0, 4) : (gType.en === "Intelligent" ? "INT" : gType.en === "Average" ? "AVG" : gType.en);
  return `
    <div class="${cls}" ${opts.uidAttr && card.uid ? `data-uid="${card.uid}"` : ""} ${opts.gidAttr ? `data-gid="${def.id}"` : ""}>
      <div class="gc-card-inner">
        <div class="gc-card-top">
          <span class="gc-stars">${stars}</span>
          <span class="gc-atr"><span class="gc-atr-txt">${elName(def.elem)}</span><span class="gc-elem-orb" style="background:${el.color}"></span></span>
        </div>
        <div class="gc-art-box">
          <img src="art/cards/${def.id}.webp${ART_Q}" alt="${locked ? "???" : gName(def)}" loading="lazy" />
          ${edBadge}
          ${opts.showDeckBadge && inDeckIdx >= 0 ? `<span class="gc-deck-badge">#${inDeckIdx + 1}</span>` : ""}
          ${opts.selectedMark ? `<div class="gc-sel-badge">${opts.selectedMark}</div>` : ""}
          ${locked ? `<div class="dex-lock-mark">?</div>` : `
            <span class="gc-type-tag" style="color:${gType.color || "#c7d3e3"}">${shortType}</span>
            ${opts.hideLv ? "" : `<span class="gc-lv-tag">Lv ${card.lv || 1}</span>`}
          `}
        </div>
        <div class="gc-card-foot">
          <div class="gc-name">${locked ? "???" : gName(def)}</div>
        </div>
      </div>
    </div>`;
}

// === NAVIGATION & HISTORY API ===
function navigate(tab, push = true) {
  currentTab = tab;
  if (tab !== "quest") activeZoneId = null;
  $$(".nav-btn").forEach(b => b.classList.toggle("active", b.dataset.tab === tab));
  if (push) {
    try { history.pushState({ screen: "tab", tab }, ""); } catch {}
  }
  renderView();
}

function openModal(html, onBind) {
  const root = $("#modal-root");
  root.innerHTML = `<div class="modal-box">${html}</div>`;
  root.classList.remove("hidden");
  try { history.pushState({ screen: "modal" }, ""); } catch {}
  root.onclick = (e) => {
    if (e.target === root) closeModal();
  };
  if (onBind) onBind(root);
}

function closeModal(fromPop = false) {
  const root = $("#modal-root");
  if (root.classList.contains("hidden")) return;
  root.classList.add("hidden");
  root.innerHTML = "";
}

window.addEventListener("popstate", () => {
  if (!$("#modal-root").classList.contains("hidden")) {
    closeModal(true);
    return;
  }
  if (activeHunt) {
    activeHunt.destroy();
    activeHunt = null;
    $("#hunt-stage").classList.add("hidden");
    audio.playMusic("hub");
    return;
  }
  if (battleRunning) {
    battleSkip = true;
    return;
  }
  if (activeZoneId) {
    activeZoneId = null;
    renderView();
    return;
  }
  if (currentTab !== "hub") {
    navigate("hub", false);
  }
});

// === MAIN VIEW RENDERER ===
function renderView() {
  updateHeader();
  updateStaticI18n();
  const main = $("#main-view");
  main.scrollTop = 0;

  if (currentTab === "hub") renderHub(main);
  else if (currentTab === "hunt") renderHuntList(main);
  else if (currentTab === "quest") renderQuestScreen(main);
  else if (currentTab === "arena") renderArenaScreen(main);
  else if (currentTab === "cards") renderCardsScreen(main);
}

// === HUB ===
function renderHub(main) {
  const deck = getDeckCards();
  const leader = deck[0] || state.roster[0];
  const leaderDef = GUARDIAN_MAP[leader.gid];
  const pwr = deckTotalPower();

  main.innerHTML = `
    <div class="rpg-panel hub-hero">
      <div id="hub-leader-card">${renderTCGCard(leader)}</div>
      <div class="hub-stats">
        <span class="hub-leader-lbl">${t("activeLeader")}</span>
        <div class="hub-leader-name">${gName(leaderDef)}</div>
        <div class="hub-stat-grid">
          <div class="hub-stat-box"><span class="k">${t("deckPower")}</span><span class="v">${pwr.toLocaleString()}</span></div>
          <div class="hub-stat-box"><span class="k">${t("arenaPts")}</span><span class="v">${state.colPts}</span></div>
          <div class="hub-stat-box"><span class="k">${t("collectionTitle")}</span><span class="v">${state.roster.length}</span></div>
          <div class="hub-stat-box"><span class="k">${t("winStreak")}</span><span class="v">🔥 ${state.streak}</span></div>
        </div>
      </div>
    </div>

    <div class="hub-actions">
      <button class="hub-tile primary" data-go="hunt"><span class="ti">🎯</span><span><span class="tt">${t("quickHunt")}</span><span class="ts">${t("quickHuntSub")}</span></span></button>
      <button class="hub-tile primary" data-go="quest"><span class="ti">🗺️</span><span><span class="tt">${t("quickQuest")}</span><span class="ts">${t("quickQuestSub")}</span></span></button>
      <button class="hub-tile" data-go="arena"><span class="ti">⚔️</span><span><span class="tt">${t("quickArena")}</span><span class="ts">${t("quickArenaSub")}</span></span></button>
      <button class="hub-tile" data-go="deck"><span class="ti">🛡️</span><span><span class="tt">${t("quickDeck")}</span><span class="ts">${t("quickDeckSub")}</span></span></button>
      <button class="hub-tile" data-go="enhance"><span class="ti">✨</span><span><span class="tt">${t("quickEnhance")}</span><span class="ts">${t("quickEnhanceSub")}</span></span></button>
      <button class="hub-tile" data-go="cards"><span class="ti">🃏</span><span><span class="tt">${t("quickCards")}</span><span class="ts">${t("quickCardsSub")}</span></span></button>
    </div>

    <div class="rpg-panel" style="margin-top:10px;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:7px;">
        <span style="font-size:11px;font-weight:900;color:var(--gold);letter-spacing:0.6px;">🛡️ ${t("deckTitle")} (${deck.length}/10)</span>
        <button class="btn-rpg btn-sm" data-go="deck">${t("quickDeck")}</button>
      </div>
      <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:5px;">
        ${deck.slice(0, 5).map(c => renderTCGCard(c, { uidAttr: true })).join("")}
      </div>
    </div>
  `;

  $("#hub-leader-card").onclick = () => openCardInspector(leader.uid);
  $$("[data-uid]", main).forEach(el => el.onclick = () => openCardInspector(el.dataset.uid));
  $$("[data-go]", main).forEach(btn => {
    btn.onclick = () => {
      audio.sfx("tap");
      const g = btn.dataset.go;
      if (g === "deck" || g === "enhance" || g === "cards") {
        cardSubMode = g === "cards" ? "collection" : g;
        navigate("cards");
      } else {
        navigate(g);
      }
    };
  });
}

// === HUNTING GROUNDS LIST & FULL-SCREEN SNIPER HUNT ===
function renderHuntList(main) {
  main.innerHTML = `
    <div class="sec-head">
      <h2 class="sec-title">🎯 ${t("huntTitle")}</h2>
      <span style="font-size:12px;color:var(--gold);font-weight:800;">🎫 ${state.tix} · 🎟️ ${state.goldTix}</span>
    </div>
    <p style="font-size:12px;color:var(--text-dim);margin:0 0 10px;">${t("huntHint")}</p>
    ${HUNT_GROUNDS.map(g => {
      const unlocked = isGroundUnlocked(g);
      const name = state.lang === "ja" ? g.ja : g.en;
      const desc = state.lang === "ja" ? g.descJa : g.descEn;
      return `
        <div class="ground-card">
          <div class="ground-banner" style="background-image:url('${g.bg}${ART_Q}')">
            <div class="ground-banner-txt">
              <div class="ground-name">${name}</div>
              <div class="ground-desc">${desc}</div>
            </div>
          </div>
          ${unlocked ? `
            <div class="ground-btns">
              <button class="btn-rpg btn-blue" data-hunt="${g.id}" data-gold="0">🎫 ${t("normalHunt")} (1)</button>
              <button class="btn-rpg btn-gold" data-hunt="${g.id}" data-gold="1">🎟️ ${t("goldHunt")} (1)</button>
            </div>
          ` : `<div class="locked-note">🔒 ${t("lockedGround")}</div>`}
        </div>`;
    }).join("")}
  `;

  $$("[data-hunt]", main).forEach(btn => {
    btn.onclick = () => {
      const g = HUNT_GROUNDS.find(x => x.id === btn.dataset.hunt);
      const isGold = btn.dataset.gold === "1";
      if (isGold && state.goldTix < 1) { showToast(t("needTix")); return; }
      if (!isGold && state.tix < 1) { showToast(t("needTix")); return; }
      if (isGold) state.goldTix--; else state.tix--;
      saveState();
      updateHeader();
      launchHunt(g, isGold);
    };
  });
}

function launchHunt(ground, isGold) {
  const stage = $("#hunt-stage");
  stage.classList.remove("hidden");
  $("#hunt-ground-name").textContent = state.lang === "ja" ? ground.ja : ground.en;
  $("#hunt-haul-strip").innerHTML = "";
  $("#hunt-bonus-banner").classList.add("hidden");
  const zoomBtn = $("#hunt-zoom-btn");
  const fireBtn = $("#hunt-fire-btn");
  zoomBtn.classList.remove("active");
  try { history.pushState({ screen: "hunt" }, ""); } catch {}

  const haulStrip = $("#hunt-haul-strip");
  activeHunt = new HuntingSession({
    canvas: $("#hunt-canvas"),
    ground,
    isGold,
    onCatch: (card, tier) => {
      const orb = document.createElement("span");
      orb.className = `haul-orb ${tier}`;
      haulStrip.appendChild(orb);
    },
    onHudUpdate: (hud) => {
      $("#hunt-timer").textContent = hud.timeLeft.toFixed(1);
      $("#hunt-caught").textContent = `🎯 ${hud.caught}`;
      $("#hunt-bonus-banner").classList.toggle("hidden", !hud.bonusTime);
      zoomBtn.classList.toggle("active", hud.zoomed);
      fireBtn.classList.toggle("locked", hud.locked);
    },
    onFinish: (captured) => {
      activeHunt = null;
      stage.classList.add("hidden");
      audio.playMusic("hub");
      showHuntRevealCeremony(captured, ground, isGold);
    }
  });

  zoomBtn.onclick = () => activeHunt && activeHunt.toggleZoom();
  fireBtn.onclick = () => activeHunt && activeHunt.fire();
  $("#hunt-exit-btn").onclick = () => activeHunt && activeHunt.finish();

  window.__AEGIS_ACTIVE_HUNT__ = activeHunt;
  activeHunt.start();
}

function showHuntRevealCeremony(captured, ground, isGold) {
  const cards = captured.map(raw => {
    const c = raw.uid ? raw : makeCard(raw.gid, 1, raw.type);
    c._tier = raw.tier || "normal";
    return c;
  });
  const newFlags = cards.map(c => !state.seenIds.includes(c.gid));
  for (const c of cards) {
    state.roster.push(c);
    if (!state.seenIds.includes(c.gid)) state.seenIds.push(c.gid);
  }
  saveState();
  updateHeader();

  if (!cards.length) {
    openModal(`
      <div class="modal-head"><h3 class="modal-title">${t("huntEndTitle")}</h3></div>
      <p style="font-size:13px;color:var(--text-dim);text-align:center;">${t("noCatch")}</p>
      <div style="display:flex;gap:8px;justify-content:center;margin-top:12px;">
        <button class="btn-rpg btn-gold" id="rev-done">${t("toHub")}</button>
      </div>
    `, root => {
      $("#rev-done", root).onclick = () => closeModal();
    });
    return;
  }

  openModal(`
    <div class="modal-head">
      <h3 class="modal-title">✨ ${t("huntEndTitle")}</h3>
      <button class="btn-rpg btn-sm btn-gold" id="rev-all">${t("revealAll")}</button>
    </div>
    <p style="font-size:12px;color:var(--text-dim);margin:0 0 8px;">${t("huntEndSub")}</p>
    <div class="reveal-grid">
      ${cards.map((c, i) => `
        <div class="reveal-slot" data-rev-idx="${i}">
          <div class="reveal-inner">
            <div class="reveal-face reveal-back ${c._tier === "mighty" || c._tier === "golden" ? "golden" : ""}">
              <span class="sigil">✦</span>
              <span style="font-size:9px;font-weight:900;color:var(--gold);">${c._tier === "mighty" || c._tier === "golden" ? "ALMIGHTY" : c._tier === "great" ? "GREAT" : "TAP"}</span>
            </div>
            <div class="reveal-face reveal-front">
              ${newFlags[i] ? `<span class="new-ribbon">${t("newBadge")}</span>` : ""}
              ${renderTCGCard(c)}
            </div>
          </div>
        </div>
      `).join("")}
    </div>
    <div style="display:flex;gap:8px;margin-top:12px;">
      <button class="btn-rpg btn-blue" style="flex:1" id="rev-again">${t("huntAgain")}</button>
      <button class="btn-rpg btn-gold" style="flex:1" id="rev-done">${t("continueBtn")}</button>
    </div>
  `, root => {
    const slots = $$(".reveal-slot", root);
    slots.forEach(s => {
      s.onclick = () => {
        if (!s.classList.contains("flipped")) {
          s.classList.add("flipped");
          audio.sfx("flip");
        }
      };
    });
    $("#rev-all", root).onclick = () => {
      slots.forEach((s, idx) => setTimeout(() => s.classList.add("flipped"), idx * 65));
      audio.sfx("captureGold");
    };
    $("#rev-done", root).onclick = () => { closeModal(); renderView(); };
    $("#rev-again", root).onclick = () => {
      closeModal();
      if (isGold && state.goldTix >= 1) { state.goldTix--; saveState(); updateHeader(); launchHunt(ground, true); }
      else if (!isGold && state.tix >= 1) { state.tix--; saveState(); updateHeader(); launchHunt(ground, false); }
      else showToast(t("needTix"));
    };
  });
}

// === QUEST STEP-BY-STEP EXPLORATION ===
function renderQuestScreen(main) {
  if (!activeZoneId) {
    main.innerHTML = `
      <div class="sec-head">
        <h2 class="sec-title">🗺️ ${t("questTitle")}</h2>
        <span style="font-size:12px;color:#6ef09c;font-weight:800;">⚡ ${state.energy}/${state.maxEnergy}</span>
      </div>
      <div class="zone-list">
        ${QUEST_ZONES.map(z => {
          const unlocked = isZoneUnlocked(z);
          const prog = state.zoneProg[z.id] || 0;
          const cleared = state.clearedZones.includes(z.id);
          const title = state.lang === "ja" ? z.ja : z.en;
          const sub = state.lang === "ja" ? z.jaSub : z.subEn;
          return `
            <div class="zone-card">
              <div class="ground-banner" style="background-image:url('${z.bg}${ART_Q}')">
                <div class="ground-banner-txt">
                  <div class="ground-name">${cleared ? "✅ " : ""}${title}</div>
                  <div class="ground-desc">${sub} · ${t("recPower")} ${z.rec}</div>
                </div>
              </div>
              <div style="padding:8px 10px;display:flex;align-items:center;justify-content:space-between;gap:8px;">
                <div style="flex:1">
                  <div style="font-size:11px;font-weight:800;color:var(--text-dim);">${t("progress")}: ${prog}%</div>
                  <div class="zone-prog-track"><div class="zone-prog-fill" style="width:${prog}%"></div></div>
                </div>
                ${unlocked
                  ? `<button class="btn-rpg btn-gold btn-sm" data-open-zone="${z.id}">${prog >= 100 ? t("bossReady") : t("advance")}</button>`
                  : `<span style="font-size:11px;color:#f5b665;font-weight:800;">🔒 ${t("lockedZone")}</span>`}
              </div>
            </div>`;
        }).join("")}
      </div>
    `;
    $$("[data-open-zone]", main).forEach(b => {
      b.onclick = () => {
        audio.sfx("tap");
        activeZoneId = b.dataset.openZone;
        zoneEvent = null;
        try { history.pushState({ screen: "zone", id: activeZoneId }, ""); } catch {}
        renderView();
      };
    });
    return;
  }

  const zone = QUEST_ZONES.find(z => z.id === activeZoneId) || QUEST_ZONES[0];
  const prog = state.zoneProg[zone.id] || 0;
  const title = state.lang === "ja" ? zone.ja : zone.en;
  const bossReady = prog >= 100;

  let evHtml = `<div style="font-size:13px;color:var(--text-dim);">${state.lang === "ja" ? zone.jaSub : zone.subEn}</div>`;
  if (zoneEvent) {
    if (zoneEvent.kind === "dialogue") {
      evHtml = `
        <img class="zone-speaker-img" src="art/cards/${zoneEvent.speaker}.webp${ART_Q}" alt="" />
        <div>
          <div style="font-size:12px;font-weight:900;color:var(--gold);margin-bottom:2px;">${zoneEvent.name}</div>
          <div style="font-size:12.5px;line-height:1.35;">${zoneEvent.text}</div>
        </div>`;
    } else if (zoneEvent.kind === "chest") {
      evHtml = `
        <div style="font-size:32px;">🎁</div>
        <div>
          <div style="font-size:13px;font-weight:900;color:#ffe066;">${t("chestFound")}</div>
          <div style="font-size:12.5px;color:#e6f6ff;">${zoneEvent.text}</div>
        </div>`;
    }
  }

  main.innerHTML = `
    <div class="sec-head">
      <button class="btn-rpg btn-sm" id="zone-back-btn">← ${t("zoneSelect")}</button>
      <span style="font-size:12px;color:#6ef09c;font-weight:800;">⚡ ${state.energy}/${state.maxEnergy}</span>
    </div>

    <div class="zone-hero" id="zone-hero" style="background-image:url('${zone.bg}${ART_Q}')">
      <div class="zone-hero-info">
        <div class="ground-name">${title}</div>
        <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:900;margin-top:4px;">
          <span>${t("progress")}</span><span style="color:#6ef09c;">${prog}%</span>
        </div>
        <div class="zone-prog-track"><div class="zone-prog-fill" style="width:${prog}%"></div></div>
      </div>
    </div>

    <div class="rpg-panel zone-event-box">${evHtml}</div>

    ${bossReady ? `
      <button class="btn-rpg btn-red zone-advance-btn" id="btn-zone-boss">⚔️ ${t("bossReady")}</button>
    ` : `
      <button class="btn-rpg btn-gold zone-advance-btn" id="btn-zone-step">👣 ${t("advance")} (⚡-${zone.energyCost})</button>
    `}
    ${state.energy < zone.energyCost ? `
      <button class="btn-rpg btn-blue" style="width:100%;margin-top:8px;" id="btn-refill-en">⚡ ${t("refillEnergy")}</button>
    ` : ""}

    <div class="rpg-panel" style="margin-top:10px;">
      <div style="font-size:11px;font-weight:900;color:var(--gold);letter-spacing:0.6px;margin-bottom:6px;">📜 ${t("questLogTitle")}</div>
      <div class="quest-feed">
        ${(state.questLog && state.questLog.length)
          ? state.questLog.slice(0, 4).map(it => `<div class="quest-feed-item"><span>${it.icon}</span><span>${it.text}</span></div>`).join("")
          : `<div class="quest-feed-item"><span>🧭</span><span>${t("questStepReady")}</span></div>`}
      </div>
    </div>

    <div class="rpg-panel" style="margin-top:10px;display:flex;align-items:center;gap:10px;">
      <div style="width:74px;flex-shrink:0;">${renderTCGCard(makeCard(zone.bossReward.card, zone.bossFoes[zone.bossFoes.length - 1][1], "ace"))}</div>
      <div style="flex:1;min-width:0;">
        <div style="font-size:10.5px;font-weight:900;color:#ff8a96;letter-spacing:0.6px;">AREA BOSS (100%)</div>
        <div style="font-family:Georgia,serif;font-size:15px;font-weight:900;color:#fff;margin:2px 0;">${state.lang === "ja" ? zone.bossNameJa : zone.bossNameEn}</div>
        <div style="font-size:11.5px;color:var(--gold);font-weight:800;">🏆 +${zone.bossReward.gp} GP · 🎫${zone.bossReward.tix} · 🎟️${zone.bossReward.goldTix} · ${gName(GUARDIAN_MAP[zone.bossReward.card])}</div>
      </div>
    </div>
  `;

  $("#zone-back-btn").onclick = () => { activeZoneId = null; zoneEvent = null; renderView(); };
  const refillBtn = $("#btn-refill-en");
  if (refillBtn) {
    refillBtn.onclick = () => {
      if (state.gp < 150) { showToast(t("notEnoughGp")); return; }
      state.gp -= 150;
      state.energy = state.maxEnergy;
      saveState();
      renderView();
    };
  }

  const stepBtn = $("#btn-zone-step");
  if (stepBtn) {
    stepBtn.onclick = () => {
      if (state.energy < zone.energyCost) { showToast(t("notEnoughEnergy")); return; }
      state.energy -= zone.energyCost;
      const gain = zone.stepMin + Math.floor(Math.random() * (zone.stepMax - zone.stepMin + 1));
      const nextProg = Math.min(100, (state.zoneProg[zone.id] || 0) + gain);
      state.zoneProg[zone.id] = nextProg;
      audio.sfx("step");

      const hero = $("#zone-hero");
      hero.classList.remove("walking");
      void hero.offsetWidth;
      hero.classList.add("walking");

      // Roll step encounter: Wild Guardian (38%), Treasure Chest (34%), Cast Story Dialogue (28%)
      const r = Math.random();
      if (nextProg < 100 && r < 0.38) {
        const pick = zone.wildPool[Math.floor(Math.random() * zone.wildPool.length)];
        const foes = [makeCard(pick[0], pick[1])];
        if (Math.random() < 0.45) {
          const pick2 = zone.wildPool[Math.floor(Math.random() * zone.wildPool.length)];
          foes.push(makeCard(pick2[0], pick2[1]));
        }
        saveState();
        startBattle({
          bg: zone.bg,
          rivalName: t("wildEncounter"),
          enemyDeck: foes,
          rewards: { gp: 220 + pick[1] * 14, tix: Math.random() < 0.35 ? 1 : 0, stone: ["hp","mp","atk","def","agi","wis"][Math.floor(Math.random()*6)] },
        });
        return;
      } else if (r < 0.72) {
        audio.sfx("chest");
        const gp = 180 + Math.floor(Math.random() * 180);
        const stKey = ["hp", "mp", "atk", "def", "agi", "wis"][Math.floor(Math.random() * 6)];
        const gotTix = Math.random() < 0.38 ? 1 : 0;
        state.gp += gp;
        state.stones[stKey] = (state.stones[stKey] || 0) + 1;
        state.tix += gotTix;
        zoneEvent = {
          kind: "chest",
          text: `+${gp} GP, +1 ${stKey.toUpperCase()} Stone${gotTix ? `, +1 🎫` : ""}`
        };
      } else {
        const dl = zone.dialogues[Math.floor(Math.random() * zone.dialogues.length)];
        zoneEvent = {
          kind: "dialogue",
          speaker: dl.speaker,
          name: state.lang === "ja" ? dl.nameJa : dl.nameEn,
          text: state.lang === "ja" ? dl.ja : dl.en,
        };
      }
      saveState();
      renderView();
    };
  }

  const bossBtn = $("#btn-zone-boss");
  if (bossBtn) {
    bossBtn.onclick = () => {
      const foes = zone.bossFoes.map(([gid, lv]) => makeCard(gid, lv, "ace"));
      startBattle({
        bg: zone.bg,
        rivalName: state.lang === "ja" ? zone.bossNameJa : zone.bossNameEn,
        enemyDeck: foes,
        rewards: {
          gp: zone.bossReward.gp,
          tix: zone.bossReward.tix,
          goldTix: zone.bossReward.goldTix,
          stone: zone.bossReward.stone,
          bossCard: !state.clearedZones.includes(zone.id) ? zone.bossReward.card : null,
        },
        onWin: () => {
          if (!state.clearedZones.includes(zone.id)) state.clearedZones.push(zone.id);
          state.zoneProg[zone.id] = 0; // Reset for replayable exploration!
          state.tamerLv++;
          saveState();
        }
      });
    };
  }
}

// === COLISEUM & STANDALONE OFFLINE EVENT CUPS ===
function renderArenaScreen(main) {
  main.innerHTML = `
    <div class="sec-head">
      <h2 class="sec-title">⚔️ ${t("arenaTitle")}</h2>
      <span style="font-size:12px;color:var(--gold);font-weight:800;">🏆 ${state.colPts} · 🔥 ${state.streak}</span>
    </div>
    <div class="arena-mode-tabs">
      <button class="btn-rpg btn-sm ${arenaMode === "cups" ? "btn-gold" : ""}" id="tab-arena-cups">🏅 ${t("arenaEventCups")}</button>
      <button class="btn-rpg btn-sm ${arenaMode === "standard" ? "btn-blue" : ""}" id="tab-arena-std">⚔️ ${t("arenaStandard")}</button>
    </div>
    <div id="arena-body"></div>
  `;

  $("#tab-arena-cups", main).onclick = () => { audio.sfx("tap"); arenaMode = "cups"; renderView(); };
  $("#tab-arena-std", main).onclick = () => { audio.sfx("tap"); arenaMode = "standard"; renderView(); };

  const body = $("#arena-body", main);
  if (arenaMode === "standard") {
    renderStandardColiseum(body);
  } else {
    renderEventCups(body);
  }
}

function renderStandardColiseum(body) {
  body.innerHTML = `
    <div class="zone-list">
      ${COLISEUM_TIERS.map(tier => {
        const unlocked = state.colPts >= tier.minPts || state.cheatUsed;
        const name = state.lang === "ja" ? tier.ja : tier.en;
        return `
          <div class="rpg-panel" style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
            <div>
              <div style="font-family:Georgia,serif;font-size:15px;font-weight:900;color:var(--gold);">${name}</div>
              <div style="font-size:11.5px;color:var(--text-dim);margin-top:2px;">${tier.count} Cards · Lv ${tier.lv} · +${tier.gp} GP · 🎫${tier.tix}${tier.goldTix ? ` · 🎟️${tier.goldTix}` : ""}</div>
            </div>
            ${unlocked
              ? `<button class="btn-rpg btn-red btn-sm" data-arena="${tier.id}">${t("challenge")}</button>`
              : `<span style="font-size:11px;color:#f5b665;font-weight:800;">🔒 ${tier.minPts} Pt</span>`}
          </div>`;
      }).join("")}
    </div>
  `;

  $$("[data-arena]", body).forEach(btn => {
    btn.onclick = () => {
      const tier = COLISEUM_TIERS.find(x => x.id === Number(btn.dataset.arena));
      const enemyDeck = [];
      for (let i = 0; i < tier.count; i++) {
        const gid = tier.pool[i % tier.pool.length];
        enemyDeck.push(makeCard(gid, tier.lv, i === tier.count - 1 ? "ace" : null));
      }
      startBattle({
        bg: "art/bg/coliseum.webp",
        rivalName: state.lang === "ja" ? tier.ja : tier.en,
        enemyDeck,
        rewards: { gp: tier.gp, tix: tier.tix, goldTix: tier.goldTix, colPts: 55 + tier.id * 25 },
        onWin: () => { state.streak++; saveState(); },
        onLose: () => { state.streak = 0; saveState(); },
      });
    };
  });
}

function renderEventCups(body) {
  const cup = EVENT_CUPS.find(c => c.id === activeCupId) || EVENT_CUPS[0];
  const prog = getCupProgress(cup.id);
  const maxEp = cup.milestones[cup.milestones.length - 1].ep;
  const pct = Math.min(100, Math.round((prog.ep / maxEp) * 100));
  const mult = streakMult(prog.streak);
  const allClaimed = cup.milestones.every((_, i) => prog.claimed.includes(i));

  body.innerHTML = `
    <div style="font-size:11.5px;color:#cfdcf2;margin-bottom:8px;line-height:1.3;">✨ ${t("eventCupSub")}</div>
    <div class="cup-pills">
      ${EVENT_CUPS.map(c => `
        <button class="cup-pill ${c.id === cup.id ? "active" : ""}" data-cup="${c.id}">
          ${state.lang === "ja" ? c.ja : c.en}
        </button>
      `).join("")}
    </div>

    <div class="cup-hero" style="background-image:url('${cup.bg}${ART_Q}');border-color:${cup.accent};">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
        <div>
          <div style="font-family:Georgia,serif;font-size:17px;font-weight:900;color:#fff;text-shadow:0 2px 6px #000;">${state.lang === "ja" ? cup.ja : cup.en}</div>
          <div style="font-size:11.5px;color:#dce6f8;margin-top:2px;">${state.lang === "ja" ? cup.descJa : cup.descEn}</div>
        </div>
        <div style="text-align:right;flex-shrink:0;">
          <div style="font-size:13px;font-weight:900;color:#ffe066;">${prog.ep} ${t("eventPoints")}</div>
          <div style="font-size:10.5px;font-weight:800;color:#6ef09c;">🔥 ${prog.streak} (${mult.toFixed(1)}×)</div>
        </div>
      </div>
      <div class="dex-progress-track" style="margin-top:8px;"><div class="dex-progress-fill" style="width:${pct}%;"></div></div>
      <div class="cup-featured-strip">
        ${cup.featured.map(gid => renderTCGCard(makeCard(gid, 1, "ace"), { gidAttr: true, hideLv: true })).join("")}
      </div>
    </div>

    <div class="cup-rival-grid">
      ${cup.rivals.map(rv => {
        const isEx = rv.id === "ex";
        return `
          <div class="cup-rival-card ${isEx ? "ex" : ""}">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <strong style="font-size:13px;color:${isEx ? "#ff8aa8" : "#ffe082"};">${state.lang === "ja" ? rv.ja : rv.en}</strong>
              <span style="font-size:10.5px;font-weight:900;color:#6ef09c;">+${Math.round(rv.ep * mult)} EP</span>
            </div>
            <div style="font-size:10.5px;color:var(--text-dim);">${t("recPower")} ${rv.rec} · +${rv.gp} GP</div>
            ${isEx ? `<div style="font-size:9.5px;color:#ffd866;font-weight:800;">★ 45% Bonus ACE Limited Drop</div>` : ""}
            <button class="btn-rpg btn-sm ${isEx ? "btn-red" : "btn-gold"}" style="margin-top:4px;width:100%;" data-cup-rival="${rv.id}">${t("challenge")}</button>
          </div>`;
      }).join("")}
    </div>

    <div class="rpg-panel">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:7px;">
        <strong style="font-size:12.5px;color:var(--gold);">🎁 ${t("milestonesTitle")} (${prog.claimed.length}/${cup.milestones.length})</strong>
        ${allClaimed ? `<button class="btn-rpg btn-sm btn-blue" id="btn-reset-cup">${t("resetTrack")}</button>` : ""}
      </div>
      <div class="milestone-list">
        ${cup.milestones.map((m, idx) => {
          const done = prog.claimed.includes(idx);
          const ready = !done && prog.ep >= m.ep;
          return `
            <div class="milestone-row ${done ? "done" : ready ? "ready" : ""}">
              <div style="min-width:0;">
                <div style="font-size:10px;font-weight:900;color:${ready ? "#ffe066" : "var(--text-dim)"};">${m.ep} ${t("eventPoints")}</div>
                <div style="font-size:12px;font-weight:800;color:#fff;">${state.lang === "ja" ? m.labelJa : m.labelEn}</div>
              </div>
              ${done
                ? `<span style="font-size:10.5px;font-weight:900;color:#6ef09c;">✓ ${t("claimedTag")}</span>`
                : ready
                  ? `<button class="btn-rpg btn-sm btn-gold" data-claim-ms="${idx}">${t("claimBtn")}</button>`
                  : `<span style="font-size:10.5px;color:var(--text-dim);">${m.ep - prog.ep} EP</span>`}
            </div>`;
        }).join("")}
      </div>
    </div>
  `;

  $$("[data-cup]", body).forEach(b => {
    b.onclick = () => { audio.sfx("tap"); activeCupId = b.dataset.cup; renderView(); };
  });

  $$("[data-gid]", body).forEach(el => {
    el.onclick = () => openDexPreviewModal(el.dataset.gid);
  });

  $$("[data-claim-ms]", body).forEach(b => {
    b.onclick = () => {
      const idx = Number(b.dataset.claimMs);
      const m = cup.milestones[idx];
      if (!m || prog.claimed.includes(idx) || prog.ep < m.ep) return;
      prog.claimed.push(idx);
      const r = m.reward;
      const got = [];
      if (r.gp) { state.gp += r.gp; got.push(`+${r.gp} GP`); }
      if (r.goldTix) { state.goldTix += r.goldTix; got.push(`+${r.goldTix} 🎟️`); }
      if (r.stone) { state.stones[r.stone] = (state.stones[r.stone] || 0) + (r.stoneQty || 1); got.push(`+${r.stoneQty || 1} ${r.stone.toUpperCase()} Stone`); }
      for (const cid of [r.card, r.card2].filter(Boolean)) {
        const nc = makeCard(cid, 1, r.forceType || rollGuardianType(true));
        state.roster.push(nc);
        if (!state.seenIds.includes(nc.gid)) state.seenIds.push(nc.gid);
        got.push(`★ ${gName(GUARDIAN_MAP[cid])} (${typeName(nc.type)})`);
      }
      saveState();
      audio.sfx("captureGold");
      showToast(got.join(" · "));
      renderView();
    };
  });

  const resetBtn = $("#btn-reset-cup", body);
  if (resetBtn) {
    resetBtn.onclick = () => {
      prog.ep = 0;
      prog.claimed = [];
      prog.clears = (prog.clears || 0) + 1;
      saveState();
      audio.sfx("tap");
      showToast(t("resetTrackOk"));
      renderView();
    };
  }

  $$("[data-cup-rival]", body).forEach(b => {
    b.onclick = () => {
      const rv = cup.rivals.find(x => x.id === b.dataset.cupRival);
      if (!rv) return;
      const enemyDeck = rv.foes.map(([gid, lv], i) => makeCard(gid, lv, i === rv.foes.length - 1 ? "ace" : null));
      const earnedEp = Math.round(rv.ep * streakMult(prog.streak));
      const bonusDrop = (rv.aceDrop && Math.random() < (rv.dropRate || 0.45)) ? rv.aceDrop : null;
      startBattle({
        bg: cup.bg,
        rivalName: `${state.lang === "ja" ? cup.ja : cup.en} · ${state.lang === "ja" ? rv.ja : rv.en}`,
        enemyDeck,
        rewards: { gp: rv.gp, colPts: Math.round(earnedEp * 0.25), bossCard: bonusDrop },
        onWin: () => {
          prog.ep += earnedEp;
          prog.streak += 1;
          state.streak += 1;
          saveState();
          showToast(`+${earnedEp} EP! (${streakMult(prog.streak).toFixed(1)}× Streak)`);
        },
        onLose: () => {
          prog.streak = 0;
          state.streak = 0;
          saveState();
        },
      });
    };
  });
}

function openDexPreviewModal(gid) {
  const def = GUARDIAN_MAP[gid];
  if (!def) return;
  const owned = state.seenIds.includes(gid);
  const cupObj = def.cup ? EVENT_CUPS.find(c => c.id === def.cup) : null;
  const obtain = def.edition
    ? `🏅 ${t("obtainEventCup")}${cupObj ? `: ${state.lang === "ja" ? cupObj.ja : cupObj.en}` : ""}`
    : `🎯 ${t("obtainHunt")}`;
  openModal(`
    <div class="modal-head">
      <h3 class="modal-title">${owned ? gName(def) : t("undiscovered")}</h3>
      <button class="btn-rpg btn-sm" id="dex-close">✕</button>
    </div>
    <div style="display:flex;gap:12px;align-items:center;">
      <div style="width:128px;flex-shrink:0;">${renderTCGCard(makeCard(gid, 1, "ace"), { lg: false, hideLv: true, lockedDex: !owned })}</div>
      <div style="flex:1;min-width:0;font-size:12px;line-height:1.45;">
        <div style="font-weight:900;color:var(--gold);margin-bottom:4px;">${RARITY_INFO[def.r].stars} · ${elName(def.elem)}</div>
        <div style="color:#b8d7ff;font-weight:800;margin-bottom:6px;">${obtain}</div>
        <div style="color:var(--text-dim);">${owned ? (state.lang === "ja" ? def.loreJa : def.loreEn) : "Capture or win this Guardian to reveal its full art & lore!"}</div>
      </div>
    </div>
  `, root => {
    $("#dex-close", root).onclick = () => closeModal();
  });
}

// === FULL-SCREEN ANIMATED GUARDIAN CROSS BATTLE ENGINE ===
async function startBattle({ bg, rivalName, enemyDeck, rewards, onWin, onLose }) {
  const playerDeck = getDeckCards();
  if (!playerDeck.length) { showToast(t("deckEmpty")); return; }

  battleRunning = true;
  battleSkip = false;
  audio.playMusic("battle");
  try { history.pushState({ screen: "battle" }, ""); } catch {}

  const stage = $("#battle-stage");
  stage.classList.remove("hidden");
  $("#battle-bg").style.backgroundImage = `url('${bg}${ART_Q}')`;
  $("#b-pname").textContent = `${t("tamerLv")}.${state.tamerLv}`;
  $("#b-ename").textContent = rivalName;
  $("#battle-log-lines").innerHTML = "";
  $("#b-floats").innerHTML = "";
  $("#b-cutin").classList.add("hidden");

  const spdBtn = $("#b-speed-btn");
  spdBtn.textContent = `${battleSpeed}×`;
  spdBtn.onclick = () => {
    battleSpeed = battleSpeed === 1 ? 2 : 1;
    spdBtn.textContent = `${battleSpeed}×`;
    audio.sfx("tap");
  };
  $("#b-skip-btn").onclick = () => { battleSkip = true; };

  // Build Left & Right 10-card mini deck trays
  const renderTray = (el, deck) => {
    el.innerHTML = deck.map((c, i) => {
      const def = GUARDIAN_MAP[c.gid];
      const elem = ELEMENTS[def.elem] || ELEMENTS.fire;
      return `<div class="b-mini-slot" data-slot="${i}">
        <img src="art/cards/${def.id}.webp${ART_Q}" alt="" />
        <span class="b-mini-elem" style="background:${elem.color}"></span>
      </div>`;
    }).join("");
  };
  const trayP = $("#b-tray-p");
  const trayE = $("#b-tray-e");
  renderTray(trayP, playerDeck);
  renderTray(trayE, enemyDeck);

  // Start Canvas VFX
  if (battleVfx) battleVfx.stop();
  battleVfx = new BattleVFX($("#battle-vfx"));
  battleVfx.start();

  const sim = simulateBattle(playerDeck, enemyDeck);
  const logLines = [];
  const pushLog = (line) => {
    logLines.push(line);
    if (logLines.length > 3) logLines.shift();
    $("#battle-log-lines").innerHTML = logLines.map(l => `<div>${l}</div>`).join("");
  };

  const wait = (ms) => new Promise(res => {
    if (battleSkip) return res();
    setTimeout(res, Math.round(ms / battleSpeed));
  });

  const getCardCenter = (side) => {
    const arenaRect = $(".battle-arena-row").getBoundingClientRect();
    const wrap = $(side === "p" ? "#b-card-p" : "#b-card-e").getBoundingClientRect();
    return {
      x: wrap.left - arenaRect.left + wrap.width * 0.5,
      y: wrap.top - arenaRect.top + wrap.height * 0.48,
    };
  };

  const spawnFloat = (side, text, cls = "") => {
    const pt = getCardCenter(side);
    const f = document.createElement("div");
    f.className = `b-float-num ${cls}`;
    f.style.left = `${pt.x}px`;
    f.style.top = `${pt.y}px`;
    f.textContent = text;
    $("#b-floats").appendChild(f);
    setTimeout(() => f.remove(), 750);
  };

  const updateFighterUI = (side, f) => {
    const hpPct = Math.max(0, Math.min(100, (f.hp / Math.max(1, f.maxHp)) * 100));
    const mpPct = Math.max(0, Math.min(100, (f.mp / Math.max(1, f.maxMp)) * 100));
    $(`#b-hp-${side}`).style.width = `${hpPct}%`;
    $(`#b-mp-${side}`).style.width = `${mpPct}%`;
    $(`#b-hp-txt-${side}`).textContent = f.hp;
    $(`#b-mp-txt-${side}`).textContent = f.mp;

    const buffsEl = $(`#b-buffs-${side}`);
    const chips = [];
    for (const k of ["atk", "def", "agi", "wis"]) {
      if (f.buffs[k] > 0) chips.push(`<span class="b-buff-chip">${k.toUpperCase()}↑</span>`);
      if (f.buffs[k] < 0) chips.push(`<span class="b-buff-chip down">${k.toUpperCase()}↓</span>`);
    }
    if (f.buffs.psn) chips.push(`<span class="b-buff-chip psn">PSN</span>`);
    buffsEl.innerHTML = chips.join("");
  };

  const setTrayActive = (side, idx) => {
    const tray = side === "p" ? trayP : trayE;
    $$(".b-mini-slot", tray).forEach((s, i) => {
      s.classList.toggle("active", i === idx);
      if (i < idx) s.classList.add("ko");
    });
  };

  // Play choreographed events
  for (const ev of sim.events) {
    if (ev.type === "enter") {
      const f = ev.fighter;
      const wrap = $(ev.side === "p" ? "#b-card-p" : "#b-card-e");
      wrap.classList.remove("ko-shatter", "enter-p", "enter-e");
      wrap.innerHTML = renderTCGCard(f);
      void wrap.offsetWidth;
      wrap.classList.add(ev.side === "p" ? "enter-p" : "enter-e");
      setTrayActive(ev.side, f.idx);
      updateFighterUI(ev.side, f);
      pushLog(`${gName(GUARDIAN_MAP[f.gid])} enters the arena!`);
      await wait(360);
    } else if (ev.type === "skill") {
      updateFighterUI(ev.side, ev.actor);
      const def = GUARDIAN_MAP[ev.actor.gid];
      const skLabel = skName(ev.skId);
      pushLog(`${gName(def)}'s ${skLabel}!`);
      if (!battleSkip) {
        audio.sfx("cutin");
        const ci = $("#b-cutin");
        ci.classList.toggle("enemy", ev.side === "e");
        $("#b-cutin-img").src = `art/cards/${def.id}.webp${ART_Q}`;
        $("#b-cutin-actor").textContent = gName(def);
        $("#b-cutin-skill").textContent = skLabel;
        ci.classList.remove("hidden");
        await wait(440);
        ci.classList.add("hidden");
      }
    } else if (ev.type === "attack") {
      const atkWrap = $(ev.side === "p" ? "#b-card-p" : "#b-card-e");
      const defWrap = $(ev.targetSide === "p" ? "#b-card-p" : "#b-card-e");
      if (!battleSkip) {
        atkWrap.classList.add(ev.side === "p" ? "lunge-p" : "lunge-e");
        await wait(140);
        const pt = getCardCenter(ev.targetSide);
        if (ev.isMag) {
          audio.sfx("skill");
          battleVfx.spawnSpell(pt.x, pt.y, ev.elem);
        } else {
          audio.sfx("hit");
          battleVfx.spawnSlash(pt.x, pt.y, ev.elem);
        }
        defWrap.classList.remove("hit-shake");
        void defWrap.offsetWidth;
        defWrap.classList.add("hit-shake");
        const effTag = ev.eff === "crit" ? ` ${t("crit")}` : ev.eff === "weak" ? ` ${t("weak")}` : ev.eff === "resist" ? ` ${t("resist")}` : "";
        spawnFloat(ev.targetSide, `-${ev.dmg}${effTag}`, ev.eff);
        atkWrap.classList.remove("lunge-p", "lunge-e");
      }
      updateFighterUI(ev.side, ev.actor);
      updateFighterUI(ev.targetSide, ev.target);
      pushLog(`${gName(GUARDIAN_MAP[ev.target.gid])} took ${ev.dmg} DMG!`);
      await wait(420);
    } else if (ev.type === "heal") {
      if (!battleSkip) {
        audio.sfx("heal");
        const pt = getCardCenter(ev.side);
        battleVfx.spawnHeal(pt.x, pt.y);
        spawnFloat(ev.side, `+${ev.amt}`, "heal");
      }
      updateFighterUI(ev.side, ev.actor);
      pushLog(`${gName(GUARDIAN_MAP[ev.actor.gid])} recovered +${ev.amt} HP!`);
      await wait(340);
    } else if (ev.type === "buff") {
      updateFighterUI(ev.side, ev.actor);
      const arrow = ev.dir > 0 ? "↑" : "↓";
      if (!battleSkip) spawnFloat(ev.side, `${ev.stat.toUpperCase()}${arrow}`, ev.dir > 0 ? "heal" : "resist");
      pushLog(`${gName(GUARDIAN_MAP[ev.actor.gid])} ${ev.stat.toUpperCase()}${arrow}!`);
      await wait(280);
    } else if (ev.type === "poison") {
      updateFighterUI(ev.side, ev.target);
      if (!battleSkip) spawnFloat(ev.side, `-${ev.dmg} PSN`, "resist");
      await wait(240);
    } else if (ev.type === "ko") {
      const wrap = $(ev.side === "p" ? "#b-card-p" : "#b-card-e");
      if (!battleSkip) {
        audio.sfx("ko");
        const pt = getCardCenter(ev.side);
        battleVfx.spawnKO(pt.x, pt.y);
      }
      wrap.classList.add("ko-shatter");
      const tray = ev.side === "p" ? trayP : trayE;
      const slot = $(`[data-slot="${ev.idx}"]`, tray);
      if (slot) { slot.classList.remove("active"); slot.classList.add("ko"); }
      pushLog(`${gName(GUARDIAN_MAP[ev.target.gid])} ${t("ko")}!`);
      await wait(440);
    }
  }

  battleRunning = false;
  if (battleVfx) { battleVfx.stop(); battleVfx = null; }

  // Apply rewards & show result modal
  const win = sim.win;
  audio.sfx(win ? "win" : "lose");
  const rewLines = [];
  if (win) {
    if (rewards.gp) { state.gp += rewards.gp; rewLines.push(`+${rewards.gp.toLocaleString()} GP`); }
    if (rewards.tix) { state.tix += rewards.tix; rewLines.push(`+${rewards.tix} 🎫`); }
    if (rewards.goldTix) { state.goldTix += rewards.goldTix; rewLines.push(`+${rewards.goldTix} 🎟️`); }
    if (rewards.colPts) { state.colPts += rewards.colPts; rewLines.push(`+${rewards.colPts} 🏆`); }
    if (rewards.stone) { state.stones[rewards.stone] = (state.stones[rewards.stone] || 0) + 1; rewLines.push(`+1 ${rewards.stone.toUpperCase()} Stone`); }
    if (rewards.bossCard) {
      const nc = makeCard(rewards.bossCard, 5, "ace");
      state.roster.push(nc);
      if (!state.seenIds.includes(nc.gid)) state.seenIds.push(nc.gid);
      rewLines.push(`🌟 ${gName(GUARDIAN_MAP[nc.gid])}`);
    }
    if (onWin) onWin();
  } else {
    if (onLose) onLose();
  }
  saveState();

  openModal(`
    <div style="text-align:center;">
      <div style="font-size:38px;">${win ? "🏆" : "💀"}</div>
      <h2 style="margin:6px 0;font-family:Georgia,serif;color:${win ? "var(--gold)" : "#ff7a88"};">${win ? t("victory") : t("defeat")}</h2>
      ${rewLines.length ? `<div class="rpg-panel" style="margin:10px 0;font-size:13px;font-weight:800;color:#ffe588;">${rewLines.join(" · ")}</div>` : ""}
      <button class="btn-rpg btn-gold" style="width:100%;margin-top:8px;" id="b-res-ok">${t("continueBtn")}</button>
    </div>
  `, root => {
    $("#b-res-ok", root).onclick = () => {
      closeModal();
      stage.classList.add("hidden");
      audio.playMusic("hub");
      renderView();
    };
  });
}

// === CARDS / ENCYCLOPEDIA (108) / DECK / ENHANCE ===
function renderCardsScreen(main) {
  const uniqueOwned = new Set(state.seenIds.filter(id => GUARDIAN_MAP[id])).size;
  const totalCards = GUARDIANS.length;
  const pct = Math.round((uniqueOwned / totalCards) * 100);
  main.innerHTML = `
    <div class="dex-progress-bar">
      <div style="display:flex;justify-content:space-between;font-size:11.5px;font-weight:900;">
        <span style="color:var(--gold);">📖 ${t("collectedCount")}: ${uniqueOwned} / ${totalCards}</span>
        <span style="color:#6ef09c;">${pct}%</span>
      </div>
      <div class="dex-progress-track"><div class="dex-progress-fill" style="width:${pct}%"></div></div>
    </div>
    <div class="filter-row">
      <button class="chip-btn ${cardSubMode === "collection" ? "active" : ""}" data-sub="collection">🃏 ${t("collectionTitle")} (${state.roster.length})</button>
      <button class="chip-btn ${cardSubMode === "dex" ? "active" : ""}" data-sub="dex">📖 ${t("tabDex")}</button>
      <button class="chip-btn ${cardSubMode === "deck" ? "active" : ""}" data-sub="deck">🛡️ ${t("deckTitle")} (${state.deck.length}/10)</button>
      <button class="chip-btn ${cardSubMode === "enhance" ? "active" : ""}" data-sub="enhance">✨ ${t("quickEnhance")}</button>
    </div>
    <div id="cards-sub-body"></div>
  `;
  $$("[data-sub]", main).forEach(b => {
    b.onclick = () => {
      audio.sfx("tap");
      cardSubMode = b.dataset.sub;
      fuseBaseUid = null;
      fuseFodderUids = [];
      renderView();
    };
  });

  const body = $("#cards-sub-body", main);
  if (cardSubMode === "collection") renderCollection(body);
  else if (cardSubMode === "dex") renderEncyclopedia(body);
  else if (cardSubMode === "deck") renderDeckBuilder(body);
  else renderEnhance(body);
}

function getSortedRoster() {
  let list = [...state.roster];
  if (cardFilter === "cast") list = list.filter(c => GUARDIAN_MAP[c.gid].cast);
  else if (cardFilter === "event") list = list.filter(c => GUARDIAN_MAP[c.gid].edition === "event");
  else if (cardFilter === "limited") list = list.filter(c => GUARDIAN_MAP[c.gid].edition === "limited");
  if (cardRarityFlt !== "all") list = list.filter(c => String(GUARDIAN_MAP[c.gid].r) === cardRarityFlt);
  if (cardElemFlt !== "all") list = list.filter(c => GUARDIAN_MAP[c.gid].elem === cardElemFlt);
  if (cardTypeFlt !== "all") list = list.filter(c => c.type === cardTypeFlt);
  list.sort((a, b) => {
    if (cardSort === "power") return calcCardStats(b).power - calcCardStats(a).power;
    if (cardSort === "level") return b.lv - a.lv;
    const dr = GUARDIAN_MAP[b.gid].r - GUARDIAN_MAP[a.gid].r;
    return dr !== 0 ? dr : calcCardStats(b).power - calcCardStats(a).power;
  });
  return list;
}

function renderFilterSelects(includeType = true) {
  return `
    <div class="filter-select-row">
      <select class="filter-sel" id="flt-rarity">
        <option value="all">${t("filterRarity")}: ${t("filterAll")}</option>
        <option value="5" ${cardRarityFlt === "5" ? "selected" : ""}>★★★★★ (5★)</option>
        <option value="4" ${cardRarityFlt === "4" ? "selected" : ""}>★★★★ (4★)</option>
        <option value="3" ${cardRarityFlt === "3" ? "selected" : ""}>★★★ (3★)</option>
        <option value="2" ${cardRarityFlt === "2" ? "selected" : ""}>★★ (2★)</option>
        <option value="1" ${cardRarityFlt === "1" ? "selected" : ""}>★ (1★)</option>
      </select>
      <select class="filter-sel" id="flt-elem">
        <option value="all">${t("filterElem")}: ${t("filterAll")}</option>
        ${Object.values(ELEMENTS).map(e => `<option value="${e.id}" ${cardElemFlt === e.id ? "selected" : ""}>${state.lang === "ja" ? e.ja : e.en}</option>`).join("")}
      </select>
      ${includeType ? `
      <select class="filter-sel" id="flt-type">
        <option value="all">${t("filterType")}: ${t("filterAll")}</option>
        ${Object.values(GUARDIAN_TYPES).map(gt => `<option value="${gt.id}" ${cardTypeFlt === gt.id ? "selected" : ""}>${state.lang === "ja" ? gt.ja : gt.en}</option>`).join("")}
      </select>` : `
      <select class="filter-sel" id="flt-sort-dex" disabled>
        <option>Total: ${GUARDIANS.length}</option>
      </select>`}
    </div>`;
}

function bindFilterSelects(body) {
  const fr = $("#flt-rarity", body);
  if (fr) fr.onchange = () => { cardRarityFlt = fr.value; renderView(); };
  const fe = $("#flt-elem", body);
  if (fe) fe.onchange = () => { cardElemFlt = fe.value; renderView(); };
  const ft = $("#flt-type", body);
  if (ft) ft.onchange = () => { cardTypeFlt = ft.value; renderView(); };
}

function renderCollection(body) {
  const list = getSortedRoster();
  body.innerHTML = `
    <div class="filter-row">
      <button class="chip-btn ${cardFilter === "all" ? "active" : ""}" data-flt="all">${t("filterAll")}</button>
      <button class="chip-btn ${cardFilter === "cast" ? "active" : ""}" data-flt="cast">${t("filterCast")}</button>
      <button class="chip-btn ${cardFilter === "event" ? "active" : ""}" data-flt="event">${t("filterEvent")}</button>
      <button class="chip-btn ${cardFilter === "limited" ? "active" : ""}" data-flt="limited">${t("filterLimited")}</button>
      <button class="chip-btn ${cardSort === "rarity" ? "active" : ""}" data-srt="rarity">${t("sortRarity")}</button>
      <button class="chip-btn ${cardSort === "power" ? "active" : ""}" data-srt="power">${t("sortPower")}</button>
    </div>
    ${renderFilterSelects(true)}
    <div class="cards-grid">
      ${list.map(c => renderTCGCard(c, { uidAttr: true, showDeckBadge: true })).join("")}
    </div>
  `;
  $$("[data-flt]", body).forEach(b => b.onclick = () => { cardFilter = b.dataset.flt; renderView(); });
  $$("[data-srt]", body).forEach(b => b.onclick = () => { cardSort = b.dataset.srt; renderView(); });
  bindFilterSelects(body);
  $$("[data-uid]", body).forEach(el => el.onclick = () => openCardInspector(el.dataset.uid));
}

function renderEncyclopedia(body) {
  let list = [...GUARDIANS];
  if (cardFilter === "cast") list = list.filter(g => g.cast);
  else if (cardFilter === "event") list = list.filter(g => g.edition === "event");
  else if (cardFilter === "limited") list = list.filter(g => g.edition === "limited");
  if (cardRarityFlt !== "all") list = list.filter(g => String(g.r) === cardRarityFlt);
  if (cardElemFlt !== "all") list = list.filter(g => g.elem === cardElemFlt);
  list.sort((a, b) => b.r - a.r);

  const ownedSet = new Set(state.seenIds);
  body.innerHTML = `
    <div class="filter-row">
      <button class="chip-btn ${cardFilter === "all" ? "active" : ""}" data-flt="all">${t("filterAll")} (${GUARDIANS.length})</button>
      <button class="chip-btn ${cardFilter === "cast" ? "active" : ""}" data-flt="cast">${t("filterCast")}</button>
      <button class="chip-btn ${cardFilter === "event" ? "active" : ""}" data-flt="event">${t("filterEvent")}</button>
      <button class="chip-btn ${cardFilter === "limited" ? "active" : ""}" data-flt="limited">${t("filterLimited")}</button>
    </div>
    ${renderFilterSelects(false)}
    <div class="cards-grid">
      ${list.map(g => renderTCGCard(makeCard(g.id, 1, "ace"), { gidAttr: true, hideLv: true, lockedDex: !ownedSet.has(g.id) })).join("")}
    </div>
  `;
  $$("[data-flt]", body).forEach(b => b.onclick = () => { cardFilter = b.dataset.flt; renderView(); });
  bindFilterSelects(body);
  $$("[data-gid]", body).forEach(el => el.onclick = () => openDexPreviewModal(el.dataset.gid));
}

function renderDeckBuilder(body) {
  const deckCards = getDeckCards();
  const slots = [];
  for (let i = 0; i < 10; i++) {
    slots.push(deckCards[i]
      ? renderTCGCard(deckCards[i], { uidAttr: true, showDeckBadge: true })
      : `<div class="deck-empty-slot">#${i + 1}</div>`);
  }
  const rest = getSortedRoster().filter(c => !state.deck.includes(c.uid));

  body.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
      <span style="font-size:12px;color:var(--text-dim);">${t("deckHint")}</span>
      <button class="btn-rpg btn-sm btn-gold" id="btn-auto-deck">${t("autoDeck")}</button>
    </div>
    <div class="deck-slots">${slots.join("")}</div>
    <div class="sec-head"><h3 class="sec-title" style="font-size:14px;">${t("collectionTitle")}</h3></div>
    <div class="cards-grid">
      ${rest.map(c => renderTCGCard(c, { uidAttr: true })).join("")}
    </div>
  `;

  $("#btn-auto-deck", body).onclick = () => {
    audio.sfx("tap");
    const best = [...state.roster].sort((a, b) => calcCardStats(b).power - calcCardStats(a).power).slice(0, 10);
    state.deck = best.map(c => c.uid);
    saveState();
    renderView();
  };

  $$(".deck-slots [data-uid]", body).forEach(el => {
    el.onclick = () => {
      audio.sfx("tap");
      state.deck = state.deck.filter(u => u !== el.dataset.uid);
      saveState();
      renderView();
    };
  });
  $$(".cards-grid [data-uid]", body).forEach(el => {
    el.onclick = () => {
      if (state.deck.length >= 10) { showToast("Deck full (10/10)"); return; }
      audio.sfx("tap");
      state.deck.push(el.dataset.uid);
      saveState();
      renderView();
    };
  });
}

function renderEnhance(body) {
  const baseCard = state.roster.find(c => c.uid === fuseBaseUid) || null;
  const cost = fuseFodderUids.length * 100;
  const expGain = fuseFodderUids.reduce((s, uid) => {
    const fc = state.roster.find(c => c.uid === uid);
    if (!fc) return s;
    return s + GUARDIAN_MAP[fc.gid].r * 130 + fc.lv * 35;
  }, 0);

  const candidates = getSortedRoster().filter(c => !baseCard || c.uid !== baseCard.uid);

  body.innerHTML = `
    <div class="rpg-panel" style="margin-bottom:10px;">
      <div style="font-size:12px;font-weight:900;color:var(--gold);margin-bottom:6px;">
        ${baseCard ? t("selectFodder") : t("selectBase")}
      </div>
      ${baseCard ? `
        <div style="display:flex;align-items:center;gap:10px;">
          <div style="width:74px;flex-shrink:0;" id="clear-base">${renderTCGCard(baseCard)}</div>
          <div style="flex:1;">
            <div style="font-weight:900;font-size:14px;">${gName(GUARDIAN_MAP[baseCard.gid])}</div>
            <div style="font-size:12px;color:var(--text-dim);">Lv ${baseCard.lv} → +${expGain} EXP</div>
            <div style="font-size:12px;color:#ffd970;margin:4px 0;">${t("fuseCost")}: ${cost} GP (${fuseFodderUids.length}/6)</div>
            <button class="btn-rpg btn-gold btn-sm" id="btn-do-fuse" ${fuseFodderUids.length ? "" : "disabled"}>✨ ${t("fuseBtn")}</button>
          </div>
        </div>
      ` : `<div style="font-size:12px;color:var(--text-dim);">${t("needBaseFodder")}</div>`}
    </div>
    <div class="cards-grid">
      ${candidates.map(c => {
        const isFodder = fuseFodderUids.includes(c.uid);
        return renderTCGCard(c, { uidAttr: true, showDeckBadge: true, selectedMark: isFodder ? "✓" : null });
      }).join("")}
    </div>
  `;

  if (baseCard) {
    $("#clear-base", body).onclick = () => { fuseBaseUid = null; fuseFodderUids = []; renderView(); };
    $("#btn-do-fuse", body).onclick = () => {
      if (state.gp < cost) { showToast(t("notEnoughGp")); return; }
      state.gp -= cost;
      const prevLv = baseCard.lv;
      const prevSkills = unlockedSkills(baseCard).length;
      const maxLv = RARITY_INFO[GUARDIAN_MAP[baseCard.gid].r].maxLv;
      baseCard.exp += expGain;
      while (baseCard.lv < maxLv && baseCard.exp >= expForLevel(baseCard.lv)) {
        baseCard.exp -= expForLevel(baseCard.lv);
        baseCard.lv++;
      }
      // Remove consumed fodder
      const del = new Set(fuseFodderUids);
      state.roster = state.roster.filter(c => !del.has(c.uid));
      state.deck = state.deck.filter(u => !del.has(u));
      fuseFodderUids = [];
      saveState();
      audio.sfx("fuse");
      const newSkills = unlockedSkills(baseCard).length > prevSkills;
      showToast(`${t("fuseSuccess")} Lv.${prevLv} → Lv.${baseCard.lv}${newSkills ? ` · ${t("skillUnlocked")}` : ""}`);
      renderView();
    };
  }

  $$("[data-uid]", body).forEach(el => {
    el.onclick = () => {
      audio.sfx("tap");
      const uid = el.dataset.uid;
      if (!baseCard) {
        fuseBaseUid = uid;
        fuseFodderUids = [];
      } else {
        if (state.deck.includes(uid)) { showToast(t("cannotSellDeck")); return; }
        if (fuseFodderUids.includes(uid)) fuseFodderUids = fuseFodderUids.filter(u => u !== uid);
        else if (fuseFodderUids.length < 6) fuseFodderUids.push(uid);
      }
      renderView();
    };
  });
}

// === FULL-SCREEN VERTICAL CARD INSPECTOR + MAGIC STONES ===
function openCardInspector(uid, activeTab = "stats") {
  const card = state.roster.find(c => c.uid === uid);
  if (!card) return;
  const def = GUARDIAN_MAP[card.gid];
  const st = calcCardStats(card);
  const inDeck = state.deck.includes(card.uid);
  const stoneCap = def.r * 50;

  let tabHtml = "";
  if (activeTab === "stats") {
    const sks = def.skills.map((sid, idx) => {
      const req = idx === 0 ? 1 : idx === 1 ? 12 : 25;
      const unlocked = card.lv >= req;
      return `<div style="display:flex;justify-content:space-between;font-size:12px;padding:4px 0;border-bottom:1px solid rgba(100,120,155,0.2);opacity:${unlocked ? 1 : 0.5};">
        <strong>${skName(sid)}</strong><span>${unlocked ? `MP ${SKILLS[sid]?.mp || 0}` : `${t("unlocksAt")} ${req}`}</span>
      </div>`;
    }).join("");

    tabHtml = `
      <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:8px;">
        <span>${t("typeLabel")}: <strong style="color:var(--gold);">${typeName(card.type)}</strong></span>
        <span>${t("powerLabel")}: <strong style="color:var(--cyan);">${st.power}</strong></span>
      </div>
      <div class="stat-bars">
        ${["hp","mp","atk","def","agi","wis"].map(k => {
          const pct = Math.min(100, Math.round((st[k] / 2400) * 100));
          return `<div class="stat-row">
            <strong>${k.toUpperCase()}</strong>
            <div class="stat-track"><div class="stat-fill" style="width:${pct}%"></div></div>
            <span style="text-align:right;font-weight:800;">${st[k]}</span>
          </div>`;
        }).join("")}
      </div>
      <div style="margin-top:10px;font-size:11px;font-weight:900;color:var(--gold);">${t("skillsLabel")}</div>
      ${sks}
    `;
  } else if (activeTab === "stones") {
    tabHtml = `
      <div class="stat-bars">
        ${["hp","mp","atk","def","agi","wis"].map(k => {
          const cur = (card.stones && card.stones[k]) || 0;
          const pct = Math.min(100, Math.round((cur / stoneCap) * 100));
          const inv = state.stones[k] || 0;
          const maxed = cur >= stoneCap;
          return `<div class="stone-row">
            <strong>${k.toUpperCase()}</strong>
            <div>
              <div style="font-size:10.5px;color:var(--text-dim);margin-bottom:2px;">+${cur} / +${stoneCap} (💎 ${inv})</div>
              <div class="stat-track"><div class="stat-fill" style="width:${pct}%"></div></div>
            </div>
            <button class="btn-rpg btn-sm btn-gold" data-infuse="${k}" ${maxed || inv < 1 ? "disabled" : ""}>${maxed ? t("stoneMax") : "+25"}</button>
          </div>`;
        }).join("")}
      </div>
    `;
  } else {
    tabHtml = `<p style="font-size:13px;line-height:1.5;color:#dce4f5;margin:4px 0;">${state.lang === "ja" ? def.loreJa : def.loreEn}</p>`;
  }

  openModal(`
    <div class="modal-head">
      <h3 class="modal-title">${gName(def)}</h3>
      <button class="btn-rpg btn-sm" id="insp-close">✕</button>
    </div>
    <div class="insp-card-wrap">${renderTCGCard(card, { lg: true })}</div>
    <div class="insp-tabs">
      <button class="chip-btn ${activeTab === "stats" ? "active" : ""}" data-itab="stats">${t("statsTab")}</button>
      <button class="chip-btn ${activeTab === "stones" ? "active" : ""}" data-itab="stones">${t("stonesTab")}</button>
      <button class="chip-btn ${activeTab === "lore" ? "active" : ""}" data-itab="lore">${t("loreTab")}</button>
    </div>
    ${tabHtml}
    <div style="display:flex;gap:8px;margin-top:12px;">
      <button class="btn-rpg ${inDeck ? "btn-red" : "btn-blue"}" style="flex:1" id="insp-deck">${inDeck ? t("removeFromDeck") : t("addToDeck")}</button>
      <button class="btn-rpg btn-sm" id="insp-sell">${t("sellCard")} (+${def.r * 120} GP)</button>
    </div>
  `, root => {
    $("#insp-close", root).onclick = () => closeModal();
    $$("[data-itab]", root).forEach(b => {
      b.onclick = () => {
        audio.sfx("tap");
        openCardInspector(uid, b.dataset.itab);
      };
    });
    $$("[data-infuse]", root).forEach(b => {
      b.onclick = () => {
        const k = b.dataset.infuse;
        if ((state.stones[k] || 0) < 1) return;
        state.stones[k]--;
        card.stones = card.stones || { hp: 0, mp: 0, atk: 0, def: 0, agi: 0, wis: 0 };
        card.stones[k] = Math.min(stoneCap, (card.stones[k] || 0) + 25);
        saveState();
        audio.sfx("fuse");
        openCardInspector(uid, "stones");
      };
    });
    $("#insp-deck", root).onclick = () => {
      if (inDeck) state.deck = state.deck.filter(u => u !== uid);
      else if (state.deck.length < 10) state.deck.push(uid);
      saveState();
      closeModal();
      renderView();
    };
    $("#insp-sell", root).onclick = () => {
      if (state.deck.includes(uid)) { showToast(t("cannotSellDeck")); return; }
      state.gp += def.r * 120;
      state.roster = state.roster.filter(c => c.uid !== uid);
      saveState();
      closeModal();
      renderView();
    };
  });
}

// === OPTIONS MODAL (EN/JP, AUDIO, AMSABABY, RESET) ===
function openOptionsModal() {
  openModal(`
    <div class="modal-head">
      <h3 class="modal-title">⚙️ ${t("options")}</h3>
      <button class="btn-rpg btn-sm" id="opt-close">✕</button>
    </div>
    <div style="display:flex;flex-direction:column;gap:10px;">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <strong>${t("language")}</strong>
        <div style="display:flex;gap:6px;">
          <button class="btn-rpg btn-sm ${state.lang === "en" ? "btn-gold" : ""}" id="lang-en">English</button>
          <button class="btn-rpg btn-sm ${state.lang === "ja" ? "btn-gold" : ""}" id="lang-ja">日本語</button>
        </div>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <strong>${t("music")}</strong>
        <button class="btn-rpg btn-sm ${state.musicOn ? "btn-blue" : ""}" id="opt-bgm">${state.musicOn ? t("on") : t("off")}</button>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <strong>${t("sfx")}</strong>
        <button class="btn-rpg btn-sm ${state.sfxOn ? "btn-blue" : ""}" id="opt-sfx">${state.sfxOn ? t("on") : t("off")}</button>
      </div>
      <div class="rpg-panel">
        <div style="font-size:12px;font-weight:800;color:var(--gold);margin-bottom:6px;">${t("cheatLabel")}</div>
        <div style="display:flex;gap:6px;">
          <input id="cheat-input" type="text" placeholder="${t("cheatPlaceholder")}" style="flex:1;padding:8px;border-radius:6px;border:1px solid #526482;background:#0d121d;color:#fff;font-size:13px;" />
          <button class="btn-rpg btn-sm btn-gold" id="cheat-apply">${t("cheatApply")}</button>
        </div>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:4px;">
        <span style="font-size:11px;color:var(--text-dim);">Aegis Cross ${BUILD_VER}</span>
        <button class="btn-rpg btn-sm btn-red" id="opt-reset">${t("resetSave")}</button>
      </div>
    </div>
  `, root => {
    $("#opt-close", root).onclick = () => closeModal();
    $("#lang-en", root).onclick = () => { state.lang = "en"; saveState(); openOptionsModal(); renderView(); };
    $("#lang-ja", root).onclick = () => { state.lang = "ja"; saveState(); openOptionsModal(); renderView(); };
    $("#opt-bgm", root).onclick = () => { state.musicOn = !state.musicOn; audio.setPrefs(state.musicOn, state.sfxOn); saveState(); openOptionsModal(); };
    $("#opt-sfx", root).onclick = () => { state.sfxOn = !state.sfxOn; audio.setPrefs(state.musicOn, state.sfxOn); saveState(); openOptionsModal(); };
    $("#cheat-apply", root).onclick = () => {
      const code = ($("#cheat-input", root).value || "").trim().toUpperCase();
      if (code === "AMSABABY") {
        state.cheatUsed = true;
        state.gp = Math.max(state.gp, 99999);
        state.tix = Math.max(state.tix, 99);
        state.goldTix = Math.max(state.goldTix, 50);
        state.energy = state.maxEnergy;
        for (const k of ["hp","mp","atk","def","agi","wis"]) state.stones[k] = Math.max(state.stones[k] || 0, 50);
        for (const c of EVENT_CUPS) { const p = getCupProgress(c.id); p.ep = Math.max(p.ep, 450); }
        saveState();
        audio.sfx("captureGold");
        showToast(t("cheatOk"));
        closeModal();
        renderView();
      } else {
        showToast(t("cheatBad"));
      }
    };
    $("#opt-reset", root).onclick = () => {
      if (confirm(t("resetConfirm"))) {
        localStorage.removeItem(SAVE_KEY);
        state = defaultState();
        saveState();
        closeModal();
        renderView();
      }
    };
  });
}

// === VERSION.JSON UPDATE BANNER ===
async function checkVersionBanner() {
  try {
    const res = await fetch(`version.json?t=${Date.now()}`, { cache: "no-store" });
    if (!res.ok) return;
    const data = await res.json();
    if (data.build && data.build !== BUILD_VER) {
      const b = $("#update-banner");
      b.textContent = `${t("updateBanner")} (${data.build})`;
      b.classList.remove("hidden");
      b.onclick = () => location.reload();
    }
  } catch {}
}

// === BOOTSTRAP ===
function init() {
  audio.setPrefs(state.musicOn, state.sfxOn);
  updateStaticI18n();

  $("#btn-start").onclick = () => {
    audio.ensure();
    audio.sfx("tap");
    audio.playMusic("hub");
    $("#screen-title").classList.add("hidden");
    $("#app-shell").classList.remove("hidden");
    try { history.replaceState({ screen: "tab", tab: "hub" }, ""); } catch {}
    renderView();
  };

  $$(".nav-btn").forEach(btn => {
    btn.onclick = () => {
      audio.sfx("tap");
      navigate(btn.dataset.tab);
    };
  });

  $("#btn-options").onclick = () => {
    audio.sfx("tap");
    openOptionsModal();
  };

  // Gentle Energy regeneration (+1 every 25s)
  setInterval(() => {
    if (state.energy < state.maxEnergy) {
      state.energy++;
      saveState();
      updateHeader();
    }
  }, 25000);

  window.addEventListener("resize", () => {
    if (activeHunt) activeHunt.resize();
    if (battleVfx) battleVfx.resize();
  });

  // Expose light QA hook for automated Puppeteer flow verification
  window.__AEGIS_QA__ = {
    getState: () => state,
    finishHunt: () => activeHunt && activeHunt.finish(),
    fireHunt: () => activeHunt && activeHunt.fire(),
    aimAtTarget: () => {
      if (!activeHunt || !activeHunt.targets.length) return false;
      const tg = activeHunt.targets[0];
      activeHunt.camX = tg.x;
      activeHunt.camY = tg.y;
      return true;
    },
  };

  checkVersionBanner();
}

init();
