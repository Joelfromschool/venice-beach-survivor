// LANZA Card Fighters — Main RPG Overworld, Venues, Shop, Trader, Deck Builder, Album & Options
import {
  BUILD_VER, CARDS, CARD_MAP, VENUES, SHOP_PACKS, FEATURED_PROMOS,
  STARTER_LANZA, STARTER_NEON, buildRivalDeck, cardName, cardAbName, cardAbDesc
} from "./data.js?v=v2.0.0";
import { t, getLang, setLang } from "./i18n.js?v=v2.0.0";
import { audio } from "./audio.js?v=v2.0.0";
import { BattleEngine, renderCardHTML } from "./battle.js?v=v2.0.0";
import { AnimeIntro } from "./intro.js?v=v2.0.0";
import { OverworldMapCanvas, VenueRoomCanvas } from "./overworld.js?v=v2.0.0";

const SAVE_KEY = "cfc_save_v1";

function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch { return null; }
}

function writeSave(save) {
  localStorage.setItem(SAVE_KEY, JSON.stringify(save));
}

function createFreshSave(starterChoice) {
  const deck = (starterChoice === "NEON" ? STARTER_NEON : STARTER_LANZA).slice();
  const collection = {};
  for (const id of deck) collection[id] = (collection[id] || 0) + 1;
  // Give 6 extra bonus cards so deck editing works right away
  const bonus = starterChoice === "NEON"
    ? ["n_akane_shrine","n_wolf_garou","a_card_search","a_overdrive","l_pinco_striker","l_pooh_sunny"]
    : ["l_asmon_greatsword","l_kaise_tactician","a_card_search","a_overdrive","n_ryuji_flame","n_kuro_blade"];
  for (const id of bonus) collection[id] = (collection[id] || 0) + 1;
  return {
    coins: 500,
    badges: [], // venue ids cleared
    defeated: {}, // rivalId -> count
    collection,
    decks: [deck.slice(), deck.slice(), deck.slice()],
    activeDeckIdx: 0,
    promoIdx: 0,
    seenIntro: true,
  };
}

class App {
  constructor() {
    this.root = document.getElementById("app");
    this.introEl = document.getElementById("anime-intro-layer");
    this.modalEl = document.getElementById("card-modal");
    this.save = loadSave();
    this.screen = "title"; // title | starter | map | venue | battle | drops | shop | trader | deck | album | options
    this.currentVenueId = "honeyvale";
    this.activeBattle = null;
    this.activeCanvas = null;
    this.showDpad = false;
    this.pendingDrops = null;
    this.deckFilter = "ALL";
    this.albumFilter = "ALL";
    this.albumRarity = "ALL";
    this.resetArmed = false;

    this.intro = new AnimeIntro(this.introEl, () => {
      this.render();
      audio.playBgm(this.screen === "map" ? "worldMap" : "venue");
    });

    this.checkUpdate();
    this.render();
  }

  async checkUpdate() {
    try {
      const r = await fetch(`version.json?ts=${Date.now()}`);
      if (!r.ok) return;
      const d = await r.json();
      if (d && d.build && d.build !== BUILD_VER) {
        const b = document.getElementById("update-banner");
        if (b) {
          b.textContent = t("updateBanner");
          b.classList.remove("hidden");
          b.onclick = () => location.reload();
        }
      }
    } catch {}
  }

  persist() {
    if (this.save) writeSave(this.save);
  }

  destroyCanvas() {
    if (this.activeCanvas) {
      this.activeCanvas.destroy();
      this.activeCanvas = null;
    }
  }

  go(screen, extra = {}) {
    this.destroyCanvas();
    if (this.activeBattle) {
      this.activeBattle.destroy();
      this.activeBattle = null;
    }
    this.screen = screen;
    if (extra.venueId) this.currentVenueId = extra.venueId;
    this.resetArmed = false;
    this.render();
    if (screen === "map") audio.playBgm("worldMap");
    else if (screen === "venue" || screen === "shop" || screen === "trader") audio.playBgm("venue");
  }

  playAnimeIntro() {
    audio.unlock();
    this.intro.start();
  }

  openInspect(card) {
    const lang = getLang();
    const owned = this.save ? (this.save.collection[card.id] || 0) : 0;
    const abLabel = card.abType === "enter" ? t("abEnter")
      : card.abType === "active" ? t("abActive")
      : card.abType === "auto" ? t("abAuto")
      : card.abType === "action" ? "ACTION"
      : t("abNone");
    this.modalEl.classList.remove("hidden");
    this.modalEl.innerHTML = `
      <div class="modal-backdrop"></div>
      <div class="modal-card">
        <div class="modal-card-visual">${renderCardHTML(card)}</div>
        <div class="modal-card-info">
          <div class="mci-title">${cardName(card, lang)}</div>
          <div class="mci-tags">
            <span class="tag tag-${card.faction.toLowerCase()}">${card.faction}</span>
            <span class="tag tag-rar-${card.rarity}">RANK ${card.rarity}</span>
            ${card.faction !== "ACTION" ? `<span class="tag">${card.bp} BP</span><span class="tag">+${card.sp} SP</span>` : `<span class="tag">-${card.sp} SP</span>`}
          </div>
          ${card.faction !== "ACTION" ? `
            <div class="mci-row"><b>${t("symbol")}:</b> ${card.sym} &nbsp;|&nbsp; <b>${t("backupSyms")}:</b> [${card.backups.join("] [")}]</div>
          ` : ""}
          <div class="mci-ab">
            <div class="mci-ab-head">${abLabel} ${cardAbName(card, lang) ? "— " + cardAbName(card, lang) : ""}</div>
            <div class="mci-ab-desc">${cardAbDesc(card, lang) || "—"}</div>
          </div>
          <div class="mci-owned">${t("owned")}: <b>${owned}</b></div>
          <button id="modal-close-btn" class="arc-btn primary">${t("close")}</button>
        </div>
      </div>
    `;
    const close = () => this.modalEl.classList.add("hidden");
    this.modalEl.querySelector("#modal-close-btn").onclick = close;
    this.modalEl.querySelector(".modal-backdrop").onclick = close;
  }

  navBarHTML(active) {
    const items = [
      ["map", "🗺", t("worldMap")],
      ["deck", "🃏", t("deck")],
      ["album", "📖", t("album")],
      ["shop", "🏪", t("shop")],
      ["trader", "🔄", t("trader")],
      ["options", "⚙", t("options")],
    ];
    return `
      <nav class="bottom-nav">
        ${items.map(([id, ico, lbl]) => `
          <button class="nav-btn ${active === id ? "active" : ""}" data-nav="${id}">
            <span class="nav-ico">${ico}</span>
            <span class="nav-lbl">${lbl}</span>
          </button>
        `).join("")}
      </nav>
    `;
  }

  topBarHTML(title) {
    return `
      <header class="top-bar">
        <a class="home-link" href="../" title="${t("home")}">🏠</a>
        <div class="top-title">${title}</div>
        <div class="top-stats">
          <span class="stat-chip">🪙 <b>${this.save ? this.save.coins : 0}</b></span>
          <span class="stat-chip">🏅 <b>${this.save ? this.save.badges.length : 0}/6</b></span>
        </div>
      </header>
    `;
  }

  wireNav() {
    this.root.querySelectorAll("[data-nav]").forEach(btn => {
      btn.addEventListener("click", () => {
        audio.sfx("tap");
        this.go(btn.dataset.nav);
      });
    });
  }

  render() {
    this.destroyCanvas();
    switch (this.screen) {
      case "title": return this.renderTitle();
      case "starter": return this.renderStarter();
      case "map": return this.renderMap();
      case "venue": return this.renderVenue();
      case "drops": return this.renderDrops();
      case "shop": return this.renderShop();
      case "trader": return this.renderTrader();
      case "deck": return this.renderDeck();
      case "album": return this.renderAlbum();
      case "options": return this.renderOptions();
    }
  }

  // === TITLE SCREEN ===
  renderTitle() {
    const lang = getLang();
    this.root.innerHTML = `
      <div class="scr-title">
        <div class="title-top-row">
          <a class="arc-pill-link" href="../">🏠 LANZAGAMES</a>
          <button id="title-lang-btn" class="arc-pill-btn">${lang === "ja" ? "日本語 / EN" : "EN / 日本語"}</button>
        </div>

        <div class="title-hero">
          <div class="title-cards-fan">
            <img class="fan-l" src="${CARD_MAP.l_pinco_champion.art}" alt="Pinco" />
            <img class="fan-c" src="${CARD_MAP.l_asmon_greatsword.art}" alt="Asmon" />
            <img class="fan-r" src="${CARD_MAP.n_neo_ryuji.art}" alt="Ryuji" />
          </div>
          <div class="title-badge">LANZA × NEON</div>
          <h1 class="title-logo">${t("gameTitle")}</h1>
          <div class="title-sub">${t("subtitle")} • 108 CARDS</div>
        </div>

        <div class="title-actions">
          ${this.save ? `<button id="btn-continue" class="arc-btn primary lg">${t("continueGame")}</button>` : ""}
          <button id="btn-new" class="arc-btn ${this.save ? "ghost" : "primary"} lg">${t("newGame")}</button>
          <button id="btn-watch-intro" class="arc-btn gold">${t("watchIntro")}</button>
        </div>
      </div>
    `;

    this.root.querySelector("#title-lang-btn").onclick = () => {
      setLang(lang === "ja" ? "en" : "ja");
      audio.sfx("tap");
      this.render();
    };
    const cont = this.root.querySelector("#btn-continue");
    if (cont) cont.onclick = () => { audio.sfx("tap"); this.go("map"); };
    this.root.querySelector("#btn-new").onclick = () => {
      audio.sfx("tap");
      if (!this.save) {
        // Fresh launch: play the awesome Anime Intro then go to Starter selection!
        this.screen = "starter";
        this.playAnimeIntro();
      } else {
        this.go("starter");
      }
    };
    this.root.querySelector("#btn-watch-intro").onclick = () => {
      audio.sfx("tap");
      this.playAnimeIntro();
    };
  }

  // === STARTER DECK PICKER ===
  renderStarter() {
    this.root.innerHTML = `
      <div class="scr-starter">
        <h2 class="starter-h">${t("chooseStarter")}</h2>
        <p class="starter-p">${t("starterHint")}</p>
        <div class="starter-grid">
          <div class="starter-card lanza" id="pick-lanza">
            <div class="sc-arts">
              <img src="${CARD_MAP.l_pinco_striker.art}" alt="Pinco" />
              <img src="${CARD_MAP.l_pooh_sunny.art}" alt="Pooh" />
              <img src="${CARD_MAP.l_asmon_brawler.art}" alt="Asmon" />
            </div>
            <h3>${t("lanzaStarter")}</h3>
            <p>${t("lanzaDesc")}</p>
            <span class="arc-btn primary">${t("lanzaStarter")}</span>
          </div>
          <div class="starter-card neon" id="pick-neon">
            <div class="sc-arts">
              <img src="${CARD_MAP.n_ryuji_flame.art}" alt="Ryuji" />
              <img src="${CARD_MAP.n_kuro_blade.art}" alt="Kurogane" />
              <img src="${CARD_MAP.n_akane_shrine.art}" alt="Akane" />
            </div>
            <h3>${t("neonStarter")}</h3>
            <p>${t("neonDesc")}</p>
            <span class="arc-btn danger">${t("neonStarter")}</span>
          </div>
        </div>
      </div>
    `;
    this.root.querySelector("#pick-lanza").onclick = () => {
      audio.sfx("unite");
      this.save = createFreshSave("LANZA");
      this.persist();
      this.go("map");
    };
    this.root.querySelector("#pick-neon").onclick = () => {
      audio.sfx("unite");
      this.save = createFreshSave("NEON");
      this.persist();
      this.go("map");
    };
  }

  // === WALKABLE PIXEL-ART OVERWORLD MAP ===
  isVenueUnlocked(idx) {
    if (idx === 0) return true;
    const prevId = VENUES[idx - 1].id;
    return this.save && this.save.badges.includes(prevId);
  }

  dpadHTML() {
    return `
      <div class="dpad-overlay ${this.showDpad ? "" : "hidden"}" id="dpad-overlay">
        <div class="dpad-cross">
          <button class="dpad-btn up" data-dir="up" aria-label="Up">▲</button>
          <button class="dpad-btn left" data-dir="left" aria-label="Left">◀</button>
          <div class="dpad-center"></div>
          <button class="dpad-btn right" data-dir="right" aria-label="Right">▶</button>
          <button class="dpad-btn down" data-dir="down" aria-label="Down">▼</button>
        </div>
        <button class="dpad-a-btn" id="dpad-a-btn">A</button>
      </div>
    `;
  }

  wireDpad(controller) {
    const toggle = this.root.querySelector("#btn-toggle-dpad");
    const overlay = this.root.querySelector("#dpad-overlay");
    if (toggle && overlay) {
      toggle.onclick = () => {
        this.showDpad = !this.showDpad;
        overlay.classList.toggle("hidden", !this.showDpad);
        toggle.classList.toggle("active", this.showDpad);
        audio.sfx("tap");
      };
    }
    const dirMap = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
    this.root.querySelectorAll(".dpad-btn").forEach(btn => {
      const [dx, dy] = dirMap[btn.dataset.dir];
      btn.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        controller.moveStep(dx, dy);
      });
    });
    const aBtn = this.root.querySelector("#dpad-a-btn");
    if (aBtn) {
      aBtn.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        controller.interact();
      });
    }
  }

  renderMap() {
    const lang = getLang();
    this.root.innerHTML = `
      <div class="scr-shell">
        ${this.topBarHTML(t("worldMap"))}
        <div class="map-stage">
          <div class="px-canvas-frame">
            <canvas id="overworld-canvas" class="px-canvas"></canvas>
            <div class="px-hud-pill top-left">${lang === "ja" ? "タップで移動・入場" : "TAP VENUE TO WALK & ENTER"}</div>
            <button id="btn-toggle-dpad" class="px-dpad-toggle ${this.showDpad ? "active" : ""}">🎮 D-PAD</button>
            ${this.dpadHTML()}
          </div>
          <div class="map-strip">
            ${VENUES.map((v, idx) => {
              const unlocked = this.isVenueUnlocked(idx);
              const cleared = this.save.badges.includes(v.id);
              return `<button class="map-chip ${unlocked ? "" : "locked"} ${cleared ? "cleared" : ""}" data-vid="${v.id}" data-vidx="${idx}">${cleared ? "★" : unlocked ? (idx+1)+"." : "🔒"} ${lang === "ja" ? v.nameJa : v.name}</button>`;
            }).join("")}
          </div>
        </div>
        ${this.navBarHTML("map")}
      </div>
    `;

    const canvas = this.root.querySelector("#overworld-canvas");
    const ctrl = new OverworldMapCanvas(canvas, {
      venues: VENUES,
      isUnlocked: (idx) => this.isVenueUnlocked(idx),
      isCleared: (vid) => this.save.badges.includes(vid),
      onEnterVenue: (vid) => this.go("venue", { venueId: vid }),
    });
    this.activeCanvas = ctrl;
    this.wireDpad(ctrl);

    this.root.querySelectorAll("[data-vid]").forEach(el => {
      el.addEventListener("click", () => {
        const idx = parseInt(el.dataset.vidx, 10);
        if (!this.isVenueUnlocked(idx)) {
          audio.sfx("block");
          return;
        }
        ctrl.walkToVenue(el.dataset.vid);
      });
    });
    this.wireNav();
  }

  // === WALKABLE PIXEL-ART VENUE INTERIOR + RPG DIALOGUE BOX ===
  renderVenue() {
    const lang = getLang();
    const venue = VENUES.find(v => v.id === this.currentVenueId) || VENUES[0];
    const vName = lang === "ja" ? venue.nameJa : venue.name;
    const hasCoin = this.save.badges.includes(venue.id);

    this.root.innerHTML = `
      <div class="scr-shell">
        ${this.topBarHTML(vName)}
        <div class="venue-room-stage">
          <div class="venue-room-bar">
            <button id="venue-back" class="arc-pill-btn">← ${t("back")}</button>
            <div class="venue-coin-status">${hasCoin ? "★ " : "○ "}${lang === "ja" ? venue.coinNameJa : venue.coinName}</div>
            <button id="btn-toggle-dpad" class="arc-pill-btn ${this.showDpad ? "active" : ""}">🎮 D-PAD</button>
          </div>
          <div class="px-canvas-frame room-frame">
            <canvas id="venue-canvas" class="px-canvas"></canvas>
            <div class="px-hud-pill top-left">${lang === "ja" ? "タップで移動・会話" : "TAP FLOOR, RIVAL, SHOP OR TRADER"}</div>
            ${this.dpadHTML()}
            <div id="rpg-dialog-box" class="rpg-dialog hidden"></div>
          </div>
          <div class="venue-quick-strip">
            ${venue.rivals.map(r => {
              const wins = this.save.defeated[r.id] || 0;
              const rName = lang === "ja" ? r.nameJa : r.name;
              return `<button class="rival-chip ${r.isBoss ? "boss" : ""} ${wins > 0 ? "won" : ""}" data-talk="${r.id}">${r.isBoss ? "★" : wins > 0 ? "✓" : "!"} ${rName}</button>`;
            }).join("")}
          </div>
        </div>
        ${this.navBarHTML("map")}
      </div>
    `;

    const dialogEl = this.root.querySelector("#rpg-dialog-box");
    const openRivalDialog = (rival) => {
      const wins = this.save.defeated[rival.id] || 0;
      const rName = lang === "ja" ? rival.nameJa : rival.name;
      const rTitle = lang === "ja" ? rival.titleJa : rival.title;
      const rLine = lang === "ja" ? rival.lineJa : rival.lineEn;
      dialogEl.classList.remove("hidden");
      dialogEl.innerHTML = `
        <div class="rpg-dlg-inner ${rival.isBoss ? "is-boss" : ""}">
          <img class="rpg-dlg-port" src="${CARD_MAP[rival.portrait]?.art}" alt="${rName}" />
          <div class="rpg-dlg-body">
            <div class="rpg-dlg-head">
              <span class="rpg-role ${rival.isBoss ? "boss" : ""}">${rival.isBoss ? t("venueMaster") : t("rival")}</span>
              <span class="rpg-name">${rName}</span>
              ${wins > 0 ? `<span class="rpg-wins">✓×${wins}</span>` : ""}
            </div>
            <div class="rpg-title">${rTitle} • 🪙+${rival.rewardCoins} • 🃏${rival.dropCount}</div>
            <div class="rpg-quote">“${rLine}”</div>
            <div class="rpg-btns">
              <button class="arc-btn ${rival.isBoss ? "gold" : "primary"} sm" id="rpg-duel-btn">${t("battle")}</button>
              <button class="arc-btn ghost sm" id="rpg-later-btn">${lang === "ja" ? "また今度" : "LATER"}</button>
            </div>
          </div>
        </div>
      `;
      dialogEl.querySelector("#rpg-duel-btn").onclick = () => {
        audio.sfx("unite");
        this.startBattle(venue, rival);
      };
      dialogEl.querySelector("#rpg-later-btn").onclick = () => {
        audio.sfx("tap");
        dialogEl.classList.add("hidden");
      };
    };

    const canvas = this.root.querySelector("#venue-canvas");
    const room = new VenueRoomCanvas(canvas, {
      venue,
      save: this.save,
      onTalkRival: (rival) => openRivalDialog(rival),
      onOpenShop: () => this.go("shop"),
      onOpenTrader: () => this.go("trader"),
      onExit: () => this.go("map"),
    });
    this.activeCanvas = room;
    this.wireDpad(room);

    this.root.querySelector("#venue-back").onclick = () => { audio.sfx("tap"); this.go("map"); };
    this.root.querySelectorAll("[data-talk]").forEach(btn => {
      btn.onclick = () => {
        const npc = room.npcs.find(n => n.rival.id === btn.dataset.talk);
        if (!npc) return;
        audio.sfx("tap");
        room.walkToAdjacentAndAct(npc.tx, npc.ty, () => room.triggerNpc(npc));
      };
    });
    this.wireNav();
  }

  startBattle(venue, rival) {
    this.destroyCanvas();
    const pDeck = this.save.decks[this.save.activeDeckIdx];
    const validDeck = pDeck && pDeck.length === 50 ? pDeck.slice() : STARTER_LANZA.slice();
    const rDeck = buildRivalDeck(rival);

    this.screen = "battle";
    this.root.innerHTML = `<div id="battle-mount" class="battle-mount"></div>`;
    audio.playBgm(rival.isBoss ? "boss" : "battle", true);

    this.activeBattle = new BattleEngine(this.root.querySelector("#battle-mount"), {
      rival,
      playerDeck: validDeck,
      rivalDeck: rDeck,
      onInspect: (c) => this.openInspect(c),
      onFinish: (playerWon) => {
        this.handleBattleEnd(venue, rival, playerWon);
      }
    });
    this.activeBattle.mount();
  }

  rollDrops(count, diff, isBoss) {
    const out = [];
    for (let i = 0; i < count; i++) {
      const r = Math.random();
      let wantRar = "C";
      if (isBoss && i === 0) wantRar = r < 0.45 ? "S" : "A";
      else if (r < 0.06 + diff * 0.03) wantRar = "S";
      else if (r < 0.25 + diff * 0.05) wantRar = "A";
      else if (r < 0.62) wantRar = "B";
      else if (r < 0.88) wantRar = "C";
      else wantRar = "D";
      const pool = CARDS.filter(c => c.rarity === wantRar);
      const pick = pool[Math.floor(Math.random() * pool.length)] || CARDS[0];
      out.push(pick.id);
    }
    return out;
  }

  handleBattleEnd(venue, rival, playerWon) {
    if (this.activeBattle) {
      this.activeBattle.destroy();
      this.activeBattle = null;
    }
    let earnedCoins = playerWon ? rival.rewardCoins : Math.round(rival.rewardCoins * 0.25);
    let drops = [];
    let newBadge = false;

    this.save.coins += earnedCoins;
    if (playerWon) {
      this.save.defeated[rival.id] = (this.save.defeated[rival.id] || 0) + 1;
      drops = this.rollDrops(rival.dropCount, rival.diff, rival.isBoss);
      for (const id of drops) this.save.collection[id] = (this.save.collection[id] || 0) + 1;
      if (rival.isBoss && !this.save.badges.includes(venue.id)) {
        this.save.badges.push(venue.id);
        newBadge = true;
      }
      this.save.promoIdx = (this.save.promoIdx + 1) % FEATURED_PROMOS.length;
    } else {
      // Consolation 1 card drop so losing still grows collection
      drops = this.rollDrops(1, 1, false);
      for (const id of drops) this.save.collection[id] = (this.save.collection[id] || 0) + 1;
    }
    this.persist();

    this.pendingDrops = {
      venue, rival, playerWon, earnedCoins, drops, newBadge,
      flipped: drops.map(() => false),
      source: "battle"
    };
    this.screen = "drops";
    this.render();
  }

  // === POST-BATTLE CARD DROP & PACK OPENING CEREMONY ===
  renderDrops() {
    const d = this.pendingDrops;
    if (!d) return this.go("map");
    const lang = getLang();
    const allFlipped = d.flipped.every(Boolean);

    this.root.innerHTML = `
      <div class="scr-drops">
        <div class="drops-header">
          <h2 class="drops-title ${d.playerWon === false ? "lost" : "won"}">
            ${d.source === "pack" ? d.packName : (d.playerWon ? t("victory") : t("defeat"))}
          </h2>
          ${d.earnedCoins ? `<div class="drops-coins">🪙 +${d.earnedCoins} ${t("coins")}</div>` : ""}
          ${d.newBadge ? `<div class="drops-badge-won">🏅 ${t("coinWon")} (${lang === "ja" ? d.venue.coinNameJa : d.venue.coinName})</div>` : ""}
          ${d.rival && d.playerWon ? `<div class="drops-quote">“${lang === "ja" ? d.rival.winJa : d.rival.winEn}”</div>` : ""}
          <div class="drops-hint">${allFlipped ? t("cardDrops") : t("tapToFlip")}</div>
        </div>

        <div class="drops-grid">
          ${d.drops.map((id, i) => {
            const c = CARD_MAP[id];
            const isOpen = d.flipped[i];
            return `
              <div class="drop-slot ${isOpen ? "flipped" : ""}" data-didx="${i}">
                ${isOpen
                  ? renderCardHTML(c)
                  : `<div class="card-back"><span>LANZA<br/>×<br/>NEON</span></div>`
                }
              </div>
            `;
          }).join("")}
        </div>

        <div class="drops-actions">
          ${!allFlipped ? `<button id="btn-flip-all" class="arc-btn gold">FLIP ALL</button>` : ""}
          <button id="btn-drops-done" class="arc-btn primary">${t("continueBtn")}</button>
          ${d.source === "battle" ? `<button id="btn-rematch" class="arc-btn ghost">${t("rematch")}</button>` : ""}
        </div>
      </div>
    `;

    this.root.querySelectorAll(".drop-slot").forEach(el => {
      el.addEventListener("click", () => {
        const i = parseInt(el.dataset.didx, 10);
        if (!d.flipped[i]) {
          d.flipped[i] = true;
          const rar = CARD_MAP[d.drops[i]].rarity;
          audio.sfx(rar === "S" || rar === "A" ? "rare" : "flip");
          this.renderDrops();
        } else {
          this.openInspect(CARD_MAP[d.drops[i]]);
        }
      });
    });

    const flipAll = this.root.querySelector("#btn-flip-all");
    if (flipAll) flipAll.onclick = () => {
      d.flipped = d.flipped.map(() => true);
      audio.sfx("rare");
      this.renderDrops();
    };
    this.root.querySelector("#btn-drops-done").onclick = () => {
      audio.sfx("tap");
      if (d.source === "pack") this.go("shop");
      else if (d.source === "trader") this.go("trader");
      else this.go("venue", { venueId: d.venue.id });
    };
    const rem = this.root.querySelector("#btn-rematch");
    if (rem) rem.onclick = () => {
      audio.sfx("unite");
      this.startBattle(d.venue, d.rival);
    };
  }

  // === CARD SHOP ===
  renderShop() {
    const lang = getLang();
    this.root.innerHTML = `
      <div class="scr-shell">
        ${this.topBarHTML(t("shopTitle"))}
        <div class="scroll-body">
          <div class="pack-grid">
            ${SHOP_PACKS.map(pk => {
              const canBuy = this.save.coins >= pk.price;
              return `
                <div class="pack-card" style="--pack-col:${pk.color}">
                  <div class="pack-foil">
                    <div class="pack-foil-left">
                      <div class="pack-foil-tag">5 CARDS</div>
                      <div class="pack-foil-name">${lang === "ja" ? pk.nameJa : pk.name}</div>
                    </div>
                    <div class="pack-mini-fan">
                      ${({pack_lanza:["l_pinco_champion","l_pooh_legend","l_asmon_greatsword"],pack_neon:["n_neo_ryuji","n_eclipse_kuro","n_akane_shrine"],pack_action:["a_overdrive","a_ring_quake","a_grand_finale"],pack_legend:["l_bronny_mvp","n_omega_boss","n_zero_boss"]}[pk.id] || []).map(cid => `<img src="${CARD_MAP[cid].art}" alt="" />`).join("")}
                    </div>
                  </div>
                  <p class="pack-desc">${lang === "ja" ? pk.descJa : pk.desc}</p>
                  <button class="arc-btn primary buy-pack-btn" data-pk="${pk.id}" ${canBuy ? "" : "disabled"}>
                    ${t("buyPack")} • 🪙 ${pk.price}
                  </button>
                </div>
              `;
            }).join("")}
          </div>
        </div>
        ${this.navBarHTML("shop")}
      </div>
    `;

    this.root.querySelectorAll(".buy-pack-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const pk = SHOP_PACKS.find(x => x.id === btn.dataset.pk);
        if (!pk || this.save.coins < pk.price) return;
        this.save.coins -= pk.price;
        const cards = this.openBoosterPack(pk);
        for (const id of cards) this.save.collection[id] = (this.save.collection[id] || 0) + 1;
        this.persist();
        audio.sfx("rare");
        this.pendingDrops = {
          source: "pack",
          packName: lang === "ja" ? pk.nameJa : pk.name,
          drops: cards,
          flipped: cards.map(() => false),
          playerWon: true,
        };
        this.screen = "drops";
        this.render();
      });
    });
    this.wireNav();
  }

  openBoosterPack(pk) {
    const out = [];
    for (let i = 0; i < 5; i++) {
      let pool = CARDS;
      if (pk.faction === "ACTION" && i < 3) pool = CARDS.filter(c => c.faction === "ACTION");
      else if (pk.faction === "LANZA") pool = CARDS.filter(c => c.faction === "LANZA" || (i === 4 && c.faction === "ACTION"));
      else if (pk.faction === "NEON") pool = CARDS.filter(c => c.faction === "NEON" || (i === 4 && c.faction === "ACTION"));

      let rar = "C";
      const r = Math.random();
      if (pk.id === "pack_legend" && i === 0) rar = r < 0.55 ? "S" : "A";
      else if (i === 0) rar = r < 0.14 ? "S" : r < 0.5 ? "A" : "B";
      else rar = r < 0.05 ? "S" : r < 0.22 ? "A" : r < 0.58 ? "B" : r < 0.85 ? "C" : "D";

      const sub = pool.filter(c => c.rarity === rar);
      const finalPool = sub.length ? sub : pool;
      out.push(finalPool[Math.floor(Math.random() * finalPool.length)].id);
    }
    return out;
  }

  // === CARD TRADER ===
  getDupeIds(rarities) {
    const dupes = [];
    for (const [id, cnt] of Object.entries(this.save.collection)) {
      const c = CARD_MAP[id];
      if (!c || !rarities.includes(c.rarity)) continue;
      for (let k = 1; k < cnt; k++) dupes.push(id);
    }
    return dupes;
  }

  consumeDupes(dupes, n) {
    for (let i = 0; i < n; i++) {
      const id = dupes[i];
      this.save.collection[id] = Math.max(1, (this.save.collection[id] || 1) - 1);
    }
  }

  renderTrader() {
    const lang = getLang();
    const cbDupes = this.getDupeIds(["D", "C", "B"]);
    const aDupes = this.getDupeIds(["A"]);
    const promoId = FEATURED_PROMOS[(this.save.promoIdx || 0) % FEATURED_PROMOS.length];
    const promoCard = CARD_MAP[promoId];

    this.root.innerHTML = `
      <div class="scr-shell">
        ${this.topBarHTML(t("traderTitle"))}
        <div class="scroll-body">
          <p class="trader-sub">${t("traderSub")}</p>

          <div class="trader-box featured">
            <div class="tb-head">★ ${t("tradeFeatured")}</div>
            <div class="tb-promo-row">
              <div class="tb-promo-card" id="promo-inspect">${renderCardHTML(promoCard)}</div>
              <div class="tb-promo-info">
                <h4>${cardName(promoCard, lang)}</h4>
                <p>${cardAbDesc(promoCard, lang)}</p>
                <button id="trade-promo-coins" class="arc-btn gold" ${this.save.coins >= 600 ? "" : "disabled"}>🪙 600 ${t("coins")}</button>
                <button id="trade-promo-dupes" class="arc-btn primary" ${aDupes.length >= 3 ? "" : "disabled"}>3× A Dupes (${aDupes.length}/3)</button>
              </div>
            </div>
          </div>

          <div class="trader-box">
            <div class="tb-head">${t("trade3B")}</div>
            <div class="tb-row">
              <span>Available D/C/B Dupes: <b>${cbDupes.length}</b></span>
              <button id="trade-cb" class="arc-btn primary" ${cbDupes.length >= 3 ? "" : "disabled"}>${t("tradeNow")}</button>
            </div>
          </div>

          <div class="trader-box">
            <div class="tb-head">${t("trade3A")}</div>
            <div class="tb-row">
              <span>Available A-Rank Dupes: <b>${aDupes.length}</b></span>
              <button id="trade-a" class="arc-btn gold" ${aDupes.length >= 3 ? "" : "disabled"}>${t("tradeNow")}</button>
            </div>
          </div>
        </div>
        ${this.navBarHTML("trader")}
      </div>
    `;

    this.root.querySelector("#promo-inspect").onclick = () => this.openInspect(promoCard);

    const giveOne = (id) => {
      this.save.collection[id] = (this.save.collection[id] || 0) + 1;
      this.save.promoIdx = (this.save.promoIdx + 1) % FEATURED_PROMOS.length;
      this.persist();
      audio.sfx("rare");
      this.pendingDrops = { source: "trader", packName: t("traderTitle"), drops: [id], flipped: [false], playerWon: true };
      this.screen = "drops";
      this.render();
    };

    this.root.querySelector("#trade-promo-coins").onclick = () => {
      if (this.save.coins < 600) return;
      this.save.coins -= 600;
      giveOne(promoId);
    };
    this.root.querySelector("#trade-promo-dupes").onclick = () => {
      if (aDupes.length < 3) return;
      this.consumeDupes(aDupes, 3);
      giveOne(promoId);
    };
    this.root.querySelector("#trade-cb").onclick = () => {
      if (cbDupes.length < 3) return;
      this.consumeDupes(cbDupes, 3);
      const pool = CARDS.filter(c => c.rarity === "A");
      giveOne(pool[Math.floor(Math.random() * pool.length)].id);
    };
    this.root.querySelector("#trade-a").onclick = () => {
      if (aDupes.length < 3) return;
      this.consumeDupes(aDupes, 3);
      const pool = CARDS.filter(c => c.rarity === "S");
      giveOne(pool[Math.floor(Math.random() * pool.length)].id);
    };
    this.wireNav();
  }

  // === 50-CARD DECK BUILDER ===
  autoBuildDeck(preset) {
    const owned = Object.entries(this.save.collection).filter(([, cnt]) => cnt > 0);
    const score = (c) => {
      const rarW = { S: 500, A: 340, B: 200, C: 100, D: 40 }[c.rarity] || 0;
      let facW = 0;
      if (preset === "LANZA" && c.faction === "LANZA") facW = 300;
      if (preset === "NEON" && c.faction === "NEON") facW = 300;
      return rarW + facW + c.bp * 0.4 + c.sp * 30;
    };
    const fighters = owned.map(([id, cnt]) => ({ c: CARD_MAP[id], cnt })).filter(x => x.c && x.c.faction !== "ACTION").sort((a, b) => score(b.c) - score(a.c));
    const actions = owned.map(([id, cnt]) => ({ c: CARD_MAP[id], cnt })).filter(x => x.c && x.c.faction === "ACTION").sort((a, b) => score(b.c) - score(a.c));

    const deck = [];
    const fill = (list, target) => {
      for (const item of list) {
        const take = Math.min(4, item.cnt, target - deck.length);
        for (let k = 0; k < take; k++) deck.push(item.c.id);
        if (deck.length >= target) break;
      }
    };
    fill(fighters, 38);
    fill(actions, 50);
    fill(fighters, 50);
    this.save.decks[this.save.activeDeckIdx] = deck;
    this.persist();
    audio.sfx("backup");
    this.renderDeck();
  }

  renderDeck() {
    const lang = getLang();
    const deck = this.save.decks[this.save.activeDeckIdx] || [];
    const inDeck = {};
    for (const id of deck) inDeck[id] = (inDeck[id] || 0) + 1;

    const ownedCards = CARDS.filter(c => (this.save.collection[c.id] || 0) > 0)
      .filter(c => this.deckFilter === "ALL" || c.faction === this.deckFilter)
      .sort((a, b) => (inDeck[b.id] || 0) - (inDeck[a.id] || 0) || b.bp - a.bp);

    this.root.innerHTML = `
      <div class="scr-shell">
        ${this.topBarHTML(t("deckTitle"))}
        <div class="deck-toolbar">
          <div class="deck-slots">
            ${[0, 1, 2].map(i => `<button class="pill-tab ${this.save.activeDeckIdx === i ? "active" : ""}" data-dslot="${i}">${t("deckSlot")} ${i+1}</button>`).join("")}
            <span class="deck-count ${deck.length === 50 ? "ok" : "bad"}">${deck.length} / 50</span>
          </div>
          <div class="deck-presets">
            <button class="mini-pill" data-auto="BALANCED">⚡ ${t("presetBalanced")}</button>
            <button class="mini-pill" data-auto="LANZA">🔵 ${t("presetLanza")}</button>
            <button class="mini-pill" data-auto="NEON">🔴 ${t("presetNeon")}</button>
          </div>
          <div class="filter-row">
            ${["ALL","LANZA","NEON","ACTION"].map(f => `<button class="pill-tab ${this.deckFilter === f ? "active" : ""}" data-df="${f}">${f === "ALL" ? t("all") : f}</button>`).join("")}
          </div>
        </div>
        <div class="scroll-body">
          <div class="deck-grid">
            ${ownedCards.map(c => {
              const own = this.save.collection[c.id] || 0;
              const used = inDeck[c.id] || 0;
              const canAdd = deck.length < 50 && used < Math.min(4, own);
              return `
                <div class="deck-item">
                  <div class="di-card" data-ins="${c.id}">${renderCardHTML(c, { compact: true, badge: used > 0 ? `×${used}` : "" })}</div>
                  <div class="di-ctrl">
                    <button class="di-btn" data-rem="${c.id}" ${used > 0 ? "" : "disabled"}>−</button>
                    <span>${used}/${own}</span>
                    <button class="di-btn" data-add="${c.id}" ${canAdd ? "" : "disabled"}>+</button>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        </div>
        ${this.navBarHTML("deck")}
      </div>
    `;

    this.root.querySelectorAll("[data-dslot]").forEach(b => b.onclick = () => {
      this.save.activeDeckIdx = parseInt(b.dataset.dslot, 10);
      this.persist(); audio.sfx("tap"); this.renderDeck();
    });
    this.root.querySelectorAll("[data-auto]").forEach(b => b.onclick = () => this.autoBuildDeck(b.dataset.auto));
    this.root.querySelectorAll("[data-df]").forEach(b => b.onclick = () => {
      this.deckFilter = b.dataset.df; audio.sfx("tap"); this.renderDeck();
    });
    this.root.querySelectorAll("[data-add]").forEach(b => b.onclick = () => {
      const id = b.dataset.add;
      if (deck.length < 50 && (inDeck[id] || 0) < Math.min(4, this.save.collection[id] || 0)) {
        deck.push(id); this.persist(); audio.sfx("tap"); this.renderDeck();
      }
    });
    this.root.querySelectorAll("[data-rem]").forEach(b => b.onclick = () => {
      const id = b.dataset.rem;
      const idx = deck.indexOf(id);
      if (idx >= 0) { deck.splice(idx, 1); this.persist(); audio.sfx("tap"); this.renderDeck(); }
    });
    this.root.querySelectorAll("[data-ins]").forEach(el => el.onclick = () => this.openInspect(CARD_MAP[el.dataset.ins]));
    this.wireNav();
  }

  // === 108-CARD ALBUM ===
  renderAlbum() {
    const ownedUnique = CARDS.filter(c => (this.save.collection[c.id] || 0) > 0).length;
    const list = CARDS.filter(c =>
      (this.albumFilter === "ALL" || c.faction === this.albumFilter) &&
      (this.albumRarity === "ALL" || c.rarity === this.albumRarity)
    );

    this.root.innerHTML = `
      <div class="scr-shell">
        ${this.topBarHTML(`${t("albumTitle")} (${ownedUnique}/108)`)}
        <div class="deck-toolbar">
          <div class="filter-row">
            ${["ALL","LANZA","NEON","ACTION"].map(f => `<button class="pill-tab ${this.albumFilter === f ? "active" : ""}" data-af="${f}">${f === "ALL" ? t("all") : f}</button>`).join("")}
          </div>
          <div class="filter-row">
            ${["ALL","S","A","B","C","D"].map(r => `<button class="mini-pill ${this.albumRarity === r ? "active" : ""}" data-ar="${r}">${r === "ALL" ? t("all") : "RANK " + r}</button>`).join("")}
          </div>
        </div>
        <div class="scroll-body">
          <div class="album-grid">
            ${list.map(c => {
              const cnt = this.save.collection[c.id] || 0;
              if (cnt <= 0) {
                return `<div class="album-unknown"><span>???</span><small>${c.rarity} • ${c.faction}</small></div>`;
              }
              return `<div class="album-cell" data-ins="${c.id}">${renderCardHTML(c, { compact: true, badge: `×${cnt}` })}</div>`;
            }).join("")}
          </div>
        </div>
        ${this.navBarHTML("album")}
      </div>
    `;

    this.root.querySelectorAll("[data-af]").forEach(b => b.onclick = () => { this.albumFilter = b.dataset.af; audio.sfx("tap"); this.renderAlbum(); });
    this.root.querySelectorAll("[data-ar]").forEach(b => b.onclick = () => { this.albumRarity = b.dataset.ar; audio.sfx("tap"); this.renderAlbum(); });
    this.root.querySelectorAll("[data-ins]").forEach(el => el.onclick = () => this.openInspect(CARD_MAP[el.dataset.ins]));
    this.wireNav();
  }

  // === OPTIONS & AMSABABY CHEAT ===
  renderOptions() {
    const lang = getLang();
    this.root.innerHTML = `
      <div class="scr-shell">
        ${this.topBarHTML(t("optionsTitle"))}
        <div class="scroll-body opt-body">
          <div class="opt-card">
            <div class="opt-row">
              <span>${t("language")}</span>
              <button id="opt-lang" class="arc-btn primary">${lang === "ja" ? "日本語" : "English"}</button>
            </div>
            <div class="opt-row">
              <span>${t("music")}</span>
              <button id="opt-bgm" class="arc-btn ${audio.bgmOn ? "green" : "ghost"}">${audio.bgmOn ? t("on") : t("off")}</button>
            </div>
            <div class="opt-row">
              <span>${t("sfx")}</span>
              <button id="opt-sfx" class="arc-btn ${audio.sfxOn ? "green" : "ghost"}">${audio.sfxOn ? t("on") : t("off")}</button>
            </div>
            <div class="opt-row">
              <span>Anime Opening</span>
              <button id="opt-intro" class="arc-btn gold">${t("watchIntro")}</button>
            </div>
          </div>

          <div class="opt-card">
            <div class="opt-label">${t("cheatCode")}</div>
            <div class="cheat-row">
              <input id="cheat-input" type="text" placeholder="${t("cheatPlaceholder")}" autocomplete="off" />
              <button id="cheat-apply" class="arc-btn gold">${t("applyCode")}</button>
            </div>
            <div id="cheat-msg" class="cheat-msg"></div>
          </div>

          <div class="opt-card">
            <a href="../" class="arc-btn ghost full">🏠 ${t("home")} (LANZAGAMES)</a>
            <button id="opt-reset" class="arc-btn danger full">${this.resetArmed ? t("resetConfirm") : t("resetSave")}</button>
            <div class="opt-ver">LANZA Card Fighters • ${BUILD_VER}</div>
          </div>
        </div>
        ${this.navBarHTML("options")}
      </div>
    `;

    this.root.querySelector("#opt-lang").onclick = () => { setLang(lang === "ja" ? "en" : "ja"); audio.sfx("tap"); this.renderOptions(); };
    this.root.querySelector("#opt-bgm").onclick = () => { audio.setBgm(!audio.bgmOn); this.renderOptions(); };
    this.root.querySelector("#opt-sfx").onclick = () => { audio.setSfx(!audio.sfxOn); audio.sfx("tap"); this.renderOptions(); };
    this.root.querySelector("#opt-intro").onclick = () => { audio.sfx("tap"); this.playAnimeIntro(); };

    this.root.querySelector("#cheat-apply").onclick = () => {
      const val = (this.root.querySelector("#cheat-input").value || "").trim().toUpperCase();
      const msg = this.root.querySelector("#cheat-msg");
      if (val === "AMSABABY") {
        this.save.coins = 99999;
        this.save.badges = VENUES.map(v => v.id);
        for (const c of CARDS) this.save.collection[c.id] = Math.max(4, this.save.collection[c.id] || 0);
        this.persist();
        audio.sfx("victory");
        msg.textContent = t("cheatOk");
        msg.className = "cheat-msg ok";
      } else {
        audio.sfx("block");
        msg.textContent = t("cheatBad");
        msg.className = "cheat-msg bad";
      }
    };

    this.root.querySelector("#opt-reset").onclick = () => {
      if (!this.resetArmed) {
        this.resetArmed = true;
        audio.sfx("tap");
        this.renderOptions();
      } else {
        localStorage.removeItem(SAVE_KEY);
        this.save = null;
        this.go("title");
      }
    };
    this.wireNav();
  }
}

window.addEventListener("DOMContentLoaded", () => {
  window.__cfcApp = new App();
});
