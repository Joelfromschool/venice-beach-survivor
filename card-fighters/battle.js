// LANZA Card Fighters — Authentic NGPC Card Fighters' Clash Battle Engine + Canvas VFX + Tactical AI
import { CARD_MAP, cardName, cardAbName, cardAbDesc } from "./data.js?v=v1.0.0";
import { t, getLang } from "./i18n.js?v=v1.0.0";
import { audio } from "./audio.js?v=v1.0.0";

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function renderCardHTML(card, opts = {}) {
  const lang = getLang();
  const isAction = card.faction === "ACTION";
  const bpVal = opts.bp !== undefined ? opts.bp : card.bp;
  const baseBp = card.bp;
  const bpClass = bpVal > baseBp ? "bp-up" : bpVal < baseBp ? "bp-down" : "";
  const abGlyph = card.abType === "enter" ? "▲" : card.abType === "active" ? "●" : card.abType === "auto" ? "■" : "";
  const spLabel = isAction ? `-${card.sp}` : `+${card.sp}`;
  const compact = opts.compact ? "card-mini" : "";
  const frozenCls = opts.frozen ? "is-frozen" : "";
  const selCls = opts.selected ? "is-selected" : "";
  const atkCls = opts.attacking ? "is-attacking" : "";
  const blkCls = opts.blocking ? "is-blocking" : "";
  const rarCls = `rar-${card.rarity}`;
  const facCls = `fac-${card.faction.toLowerCase()}`;

  return `
    <div class="cfc-card ${facCls} ${rarCls} ${compact} ${frozenCls} ${selCls} ${atkCls} ${blkCls}" ${opts.attrs || ""}>
      <div class="cfc-top">
        <span class="cfc-rar">${card.rarity}</span>
        <span class="cfc-fac">${card.faction === "ACTION" ? "ACT" : card.faction}</span>
        <span class="cfc-sp">${spLabel}<small>SP</small></span>
      </div>
      <div class="cfc-art">
        <img src="${card.art}" alt="${cardName(card, lang)}" decoding="async" />
        ${opts.frozen ? `<div class="cfc-freeze-tag">${t("frozen")}</div>` : ""}
        ${opts.backupCount > 0 ? `<div class="cfc-backup-tag">BK+${opts.backupCount}</div>` : ""}
        ${abGlyph ? `<div class="cfc-ab-pip ab-${card.abType}">${abGlyph}</div>` : ""}
        ${opts.badge ? `<div class="cfc-custom-badge">${opts.badge}</div>` : ""}
      </div>
      <div class="cfc-bot">
        <div class="cfc-name">${cardName(card, lang)}</div>
        <div class="cfc-stats">
          ${isAction
            ? `<span class="cfc-act-pill">ACTION</span>`
            : `<span class="cfc-bp ${bpClass}">${bpVal}<small>BP</small></span>
               <span class="cfc-syms">${card.sym ? `<b>${card.sym}</b>` : ""}${card.backups.length ? `:${card.backups.join("")}` : ""}</span>`
          }
        </div>
      </div>
    </div>
  `;
}

export class BattleEngine {
  constructor(container, opts) {
    this.container = container;
    this.rival = opts.rival;
    this.playerDeckIds = opts.playerDeck;
    this.rivalDeckIds = opts.rivalDeck;
    this.onFinish = opts.onFinish;
    this.onInspect = opts.onInspect;

    this.state = {
      turn: 1,
      firstSide: "player",
      activeSide: "player",
      phase: "coin", // coin | main | attack | block | resolving | over
      playedFighterThisTurn: false,
      freeUniteThisTurn: false,
      selectedHandIdx: null,
      mode: null, // null | "place" | "backup" | "attack" | "unite" | "block"
      attackers: [], // array of { slots: [idx] or [i,j], united: bool }
      unitePick: [],
      pendingAttacks: [], // rival attacks during player block phase
      selectedIncomingIdx: 0,
      blockMap: {}, // incomingIdx -> playerSlotIdx
      log: [],
      winner: null,
      player: this.makeSide(this.playerDeckIds),
      rival: this.makeSide(this.rivalDeckIds),
    };

    this.particles = [];
    this.popups = [];
    this.vfxRaf = null;
    this.destroyed = false;
  }

  makeSide(deckIds) {
    const deck = shuffle(deckIds);
    const hand = deck.splice(0, 5);
    return {
      hp: 3000,
      maxHp: 3000,
      sp: 0,
      deck,
      hand,
      discard: [],
      ring: [null, null, null], // { id, bp, maxBp, frozen, backedThisTurn, backupCount }
    };
  }

  mount() {
    this.renderShell();
    this.initVfx();
    this.showCoinToss();
  }

  destroy() {
    this.destroyed = true;
    if (this.vfxRaf) cancelAnimationFrame(this.vfxRaf);
  }

  addLog(msg) {
    this.state.log.unshift(msg);
    if (this.state.log.length > 18) this.state.log.length = 18;
    const el = this.container.querySelector("#btl-log-mini");
    if (el) el.textContent = msg;
  }

  renderShell() {
    const lang = getLang();
    const rName = lang === "ja" ? (this.rival.nameJa || this.rival.name) : this.rival.name;
    this.container.innerHTML = `
      <div class="btl-wrap">
        <canvas id="btl-vfx-canvas" class="btl-vfx"></canvas>

        <!-- Opponent HUD -->
        <div class="btl-hud btl-hud-top">
          <div class="btl-who">
            <img class="btl-avatar" src="${CARD_MAP[this.rival.portrait]?.art}" alt="${rName}" />
            <div class="btl-who-txt">
              <div class="btl-who-name">${rName}</div>
              <div class="btl-hp-bar"><div id="r-hp-fill" class="btl-hp-fill rival" style="width:100%"></div><span id="r-hp-txt">3000 / 3000</span></div>
            </div>
          </div>
          <div class="btl-meters">
            <div class="btl-pill sp-pill">SP <b id="r-sp">0</b></div>
            <div class="btl-pill">🃏 <b id="r-hand">5</b></div>
            <div class="btl-pill">📚 <b id="r-deck">45</b></div>
            <button id="btl-forfeit" class="btl-mini-btn" title="${t("surrender")}">🏳</button>
          </div>
        </div>

        <!-- Opponent Ring (3 slots) -->
        <div class="btl-ring btl-ring-top" id="rival-ring"></div>

        <!-- Center Phase & Hint Bar -->
        <div class="btl-midbar">
          <div class="btl-phase-chip" id="btl-phase-chip">${t("phaseMain")}</div>
          <div class="btl-log-mini" id="btl-log-mini">${t("coinToss")}</div>
        </div>

        <!-- Player Ring (3 slots) -->
        <div class="btl-ring btl-ring-bot" id="player-ring"></div>

        <!-- Player HUD + Action Controls -->
        <div class="btl-hud btl-hud-bot">
          <div class="btl-who">
            <div class="btl-who-txt">
              <div class="btl-who-name">YOU <span id="p-turn-tag" class="turn-tag">T1</span></div>
              <div class="btl-hp-bar"><div id="p-hp-fill" class="btl-hp-fill player" style="width:100%"></div><span id="p-hp-txt">3000 / 3000</span></div>
            </div>
          </div>
          <div class="btl-meters">
            <div class="btl-pill sp-pill player-sp">SP <b id="p-sp">0</b></div>
            <div class="btl-pill">📚 <b id="p-deck">45</b></div>
          </div>
        </div>

        <!-- Action Buttons Row -->
        <div class="btl-controls" id="btl-controls"></div>

        <!-- Player Hand Tray -->
        <div class="btl-hand-tray" id="player-hand"></div>

        <!-- Card Action Popup (Play / Backup / Ability / Inspect) -->
        <div id="btl-card-menu" class="btl-card-menu hidden"></div>

        <!-- Cut-In & Action Flash Overlay -->
        <div id="btl-cutin" class="btl-cutin hidden"></div>

        <!-- Coin Toss Overlay -->
        <div id="btl-coin-overlay" class="btl-overlay hidden"></div>
      </div>
    `;

    this.container.querySelector("#btl-forfeit").addEventListener("click", () => {
      if (this.state.phase === "over") return;
      audio.sfx("defeat");
      this.endBattle("rival");
    });

    this.updateView();
  }

  initVfx() {
    this.vfxCanvas = this.container.querySelector("#btl-vfx-canvas");
    this.vfxCtx = this.vfxCanvas.getContext("2d");
    const resize = () => {
      if (!this.vfxCanvas) return;
      const r = this.container.getBoundingClientRect();
      this.vw = Math.max(320, r.width);
      this.vh = Math.max(400, r.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.vfxCanvas.width = Math.floor(this.vw * dpr);
      this.vfxCanvas.height = Math.floor(this.vh * dpr);
      this.vfxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    this._onResize = resize;
    window.addEventListener("resize", resize);

    const tick = () => {
      if (this.destroyed) return;
      const ctx = this.vfxCtx;
      ctx.clearRect(0, 0, this.vw, this.vh);
      // Particles
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.035;
        if (p.life <= 0) { this.particles.splice(i, 1); continue; }
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      // Floating damage/heal popups
      for (let i = this.popups.length - 1; i >= 0; i--) {
        const f = this.popups[i];
        f.y -= 0.9;
        f.life -= 0.022;
        if (f.life <= 0) { this.popups.splice(i, 1); continue; }
        ctx.save();
        ctx.globalAlpha = Math.min(1, f.life * 1.6);
        ctx.font = "900 " + Math.round(Math.min(20, Math.max(14, (this.vw || 390) * 0.048))) + "px 'Sora', system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.strokeStyle = "#000";
        ctx.lineWidth = 4;
        ctx.strokeText(f.text, f.x, f.y);
        ctx.fillStyle = f.color;
        ctx.fillText(f.text, f.x, f.y);
        ctx.restore();
      }
      this.vfxRaf = requestAnimationFrame(tick);
    };
    this.vfxRaf = requestAnimationFrame(tick);
  }

  spawnBurst(xRatio, yRatio, color = "#fbbf24", count = 18, label = "") {
    const x = (this.vw || 390) * xRatio;
    const y = (this.vh || 760) * yRatio;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + Math.random() * 0.4;
      const sp = 2 + Math.random() * 5.5;
      this.particles.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        size: 3 + Math.random() * 5,
        color,
        life: 0.9 + Math.random() * 0.35
      });
    }
    if (label) {
      const clampedX = Math.max(76, Math.min((this.vw || 390) - 76, x));
      this.popups.push({ x: clampedX, y: y - 10, text: label, color, life: 1.1 });
    }
  }

  async showCutIn(title, cards, subtext, theme = "gold") {
    const el = this.container.querySelector("#btl-cutin");
    if (!el || this.destroyed) return;
    el.className = `btl-cutin theme-${theme}`;
    el.innerHTML = `
      <div class="cutin-strip">
        <div class="cutin-title">${title}</div>
        <div class="cutin-cards">
          ${cards.map(c => `<img src="${c.art}" alt="${c.name}" />`).join("")}
        </div>
        <div class="cutin-sub">${subtext}</div>
      </div>
    `;
    await this.wait(1150);
    if (!this.destroyed && el) el.classList.add("hidden");
  }

  wait(ms) {
    return new Promise(r => setTimeout(r, ms));
  }

  showCoinToss() {
    const ov = this.container.querySelector("#btl-coin-overlay");
    ov.classList.remove("hidden");
    ov.innerHTML = `
      <div class="coin-box">
        <div class="coin-title">${t("coinToss")}</div>
        <div class="coin-disc">⚡</div>
        <div class="coin-sub">${t("coinTossSub")}</div>
        <button id="coin-tap-btn" class="arc-btn primary">${t("battle")}</button>
      </div>
    `;
    ov.querySelector("#coin-tap-btn").addEventListener("click", () => {
      audio.sfx("tap");
      // Player goes first ~60% of the time for snappy UX
      const pFirst = Math.random() < 0.62;
      this.state.firstSide = pFirst ? "player" : "rival";
      this.state.activeSide = this.state.firstSide;
      ov.innerHTML = `
        <div class="coin-box">
          <div class="coin-title">${pFirst ? t("youGoFirst") : t("rivalGoesFirst")}</div>
          <div class="coin-disc">${pFirst ? "🔵" : "🔴"}</div>
        </div>
      `;
      setTimeout(() => {
        if (this.destroyed) return;
        ov.classList.add("hidden");
        this.startTurn(this.state.activeSide, true);
      }, 850);
    });
  }

  startTurn(side, isVeryFirstTurn = false) {
    if (this.state.phase === "over") return;
    this.state.activeSide = side;
    this.state.playedFighterThisTurn = false;
    this.state.freeUniteThisTurn = false;
    this.state.selectedHandIdx = null;
    this.state.mode = null;
    this.state.attackers = [];
    this.state.unitePick = [];
    this.hideCardMenu();

    const s = this.state[side];

    // Phase 1: Activate (Unfreeze all)
    if (!isVeryFirstTurn) {
      for (const f of s.ring) {
        if (f) {
          f.frozen = false;
          f.backedThisTurn = false;
        }
      }
    }

    // Phase 2: Draw 1 card (deck-out = lose!)
    if (s.deck.length === 0) {
      this.addLog(side === "player" ? "Deck out!" : "Rival decked out!");
      this.endBattle(side === "player" ? "rival" : "player");
      return;
    }
    if (s.hand.length < 8) {
      s.hand.push(s.deck.shift());
    } else {
      s.discard.push(s.deck.shift());
    }
    audio.sfx("card");

    this.state.phase = "main";
    this.addLog(`${side === "player" ? t("yourTurn") : t("rivalTurn")} — ${t("phaseMain")}`);
    this.updateView();

    if (side === "rival") {
      this.runAiTurn();
    }
  }

  canAttackThisTurn() {
    return !(this.state.turn === 1 && this.state.activeSide === this.state.firstSide);
  }

  unfrozenSlots(side) {
    const out = [];
    this.state[side].ring.forEach((f, i) => { if (f && !f.frozen) out.push(i); });
    return out;
  }

  getUniteCost(count) {
    if (this.state.freeUniteThisTurn) return 0;
    return count >= 3 ? 10 : 5;
  }

  // === ABILITY & ACTION EXECUTION ===
  async triggerEffect(side, card, ringSlotIdx = -1) {
    const code = card.abCode;
    if (!code) return;
    const me = this.state[side];
    const foeSide = side === "player" ? "rival" : "player";
    const foe = this.state[foeSide];
    const yMe = side === "player" ? 0.62 : 0.25;
    const yFoe = side === "player" ? 0.25 : 0.62;
    const lang = getLang();

    const dmgFoeOne = (amt, strongest = false) => {
      const targets = foe.ring.map((f, i) => ({ f, i })).filter(x => x.f);
      if (!targets.length) return;
      targets.sort((a, b) => strongest ? b.f.bp - a.f.bp : a.f.bp - b.f.bp);
      const tObj = targets[0];
      tObj.f.bp -= amt;
      this.spawnBurst(0.22 + tObj.i * 0.28, yFoe, "#f43f5e", 18, `-${amt} BP`);
      audio.sfx("hit");
      if (tObj.f.bp <= 0) {
        foe.discard.push(tObj.f.id);
        foe.ring[tObj.i] = null;
        audio.sfx("ko");
      }
    };

    const dmgFoeAll = (amt) => {
      foe.ring.forEach((f, i) => {
        if (!f) return;
        f.bp -= amt;
        this.spawnBurst(0.22 + i * 0.28, yFoe, "#f43f5e", 16, `-${amt} BP`);
        if (f.bp <= 0) {
          foe.discard.push(f.id);
          foe.ring[i] = null;
          audio.sfx("ko");
        }
      });
      audio.sfx("hit");
    };

    const dmgFoeHp = (amt) => {
      foe.hp = Math.max(0, foe.hp - amt);
      this.spawnBurst(0.5, foeSide === "rival" ? 0.08 : 0.78, "#ef4444", 24, `-${amt} HP`);
      audio.sfx("hit");
    };

    const healMeHp = (amt) => {
      me.hp = Math.min(me.maxHp, me.hp + amt);
      this.spawnBurst(0.5, side === "player" ? 0.78 : 0.08, "#34d399", 18, `+${amt} HP`);
      audio.sfx("ability");
    };

    const buffAll = (amt) => {
      me.ring.forEach((f, i) => {
        if (!f) return;
        f.bp += amt;
        this.spawnBurst(0.22 + i * 0.28, yMe, "#38bdf8", 12, `+${amt} BP`);
      });
      audio.sfx("backup");
    };

    const freezeOne = () => {
      const target = foe.ring.map((f, i) => ({ f, i }))
        .filter(x => x.f && !x.f.frozen && CARD_MAP[x.f.id].abCode !== "unfreezable")
        .sort((a, b) => b.f.bp - a.f.bp)[0];
      if (target) {
        target.f.frozen = true;
        this.spawnBurst(0.22 + target.i * 0.28, yFoe, "#38bdf8", 18, "FREEZE!");
        audio.sfx("ability");
      }
    };

    const drawN = (n) => {
      for (let i = 0; i < n; i++) {
        if (me.deck.length > 0 && me.hand.length < 8) {
          me.hand.push(me.deck.shift());
        }
      }
      audio.sfx("card");
    };

    switch (code) {
      case "dmg_foe_200": dmgFoeOne(200); break;
      case "dmg_foe_300": dmgFoeOne(300, true); break;
      case "dmg_foe_400": dmgFoeOne(400, true); break;
      case "dmg_foe_500": dmgFoeOne(500, true); break;
      case "dmg_strongest_300": dmgFoeOne(300, true); break;
      case "dmg_strongest_400": dmgFoeOne(400, true); break;
      case "dmg_hp_200": dmgFoeHp(200); break;
      case "dmg_hp_300": dmgFoeHp(300); break;
      case "heal_hp_300": healMeHp(300); break;
      case "heal_hp_400": healMeHp(400); break;
      case "heal_600_draw": healMeHp(600); drawN(1); break;
      case "buff_all_100": buffAll(100); break;
      case "buff_all_200": buffAll(200); break;
      case "gain_sp_2": me.sp += 2; audio.sfx("ability"); break;
      case "gain_sp_3": me.sp += 3; audio.sfx("ability"); break;
      case "freeze_foe_1": freezeOne(); break;
      case "rush":
        if (ringSlotIdx >= 0 && me.ring[ringSlotIdx]) {
          me.ring[ringSlotIdx].frozen = false;
          this.spawnBurst(0.22 + ringSlotIdx * 0.28, yMe, "#fbbf24", 16, "RUSH!");
        }
        break;
      case "rush_buff_200":
        if (ringSlotIdx >= 0 && me.ring[ringSlotIdx]) {
          me.ring[ringSlotIdx].frozen = false;
          me.ring[ringSlotIdx].bp += 200;
          this.spawnBurst(0.22 + ringSlotIdx * 0.28, yMe, "#fbbf24", 20, "RUSH +200!");
        }
        break;
      case "rush_sp2":
        if (ringSlotIdx >= 0 && me.ring[ringSlotIdx]) me.ring[ringSlotIdx].frozen = false;
        me.sp += 2;
        break;
      case "rush_hp_300":
        if (ringSlotIdx >= 0 && me.ring[ringSlotIdx]) me.ring[ringSlotIdx].frozen = false;
        dmgFoeHp(300);
        break;
      case "underdog_200":
        if (me.hp < foe.hp && ringSlotIdx >= 0 && me.ring[ringSlotIdx]) {
          me.ring[ringSlotIdx].bp += 200;
          this.spawnBurst(0.22 + ringSlotIdx * 0.28, yMe, "#fbbf24", 16, "+200 BP!");
        }
        break;
      case "draw_1": drawN(1); break;
      case "draw_2": drawN(2); break;
      case "draw1_sp2": drawN(1); me.sp += 2; break;
      case "dmg_400_heal_200": dmgFoeOne(400, true); healMeHp(200); break;
      case "aoe_foe_200": dmgFoeAll(200); break;
      case "aoe_foe_300": dmgFoeAll(300); break;
      case "heal_all_bp_300": buffAll(300); break;
      case "drain_sp_3": {
        const stolen = Math.min(3, foe.sp);
        foe.sp -= stolen; me.sp += stolen;
        audio.sfx("ability");
        break;
      }
      case "sp2_heal200": me.sp += 2; healMeHp(200); break;
      case "heal400_sp2": healMeHp(400); me.sp += 2; break;
      case "buff_ally_300": {
        const tAlly = me.ring.map((f, i) => ({ f, i })).filter(x => x.f && x.i !== ringSlotIdx)[0] ||
                      (ringSlotIdx >= 0 ? { f: me.ring[ringSlotIdx], i: ringSlotIdx } : null);
        if (tAlly && tAlly.f) {
          tAlly.f.bp += 300;
          this.spawnBurst(0.22 + tAlly.i * 0.28, yMe, "#38bdf8", 16, "+300 BP!");
          audio.sfx("backup");
        }
        break;
      }
      case "aoe_300_sp2": dmgFoeAll(300); me.sp += 2; break;
      case "drain_hp_300": dmgFoeHp(300); healMeHp(300); break;
      case "drain3_freeze1": {
        const st = Math.min(3, foe.sp); foe.sp -= st; me.sp += st;
        freezeOne();
        break;
      }
      case "heal500_buff200": healMeHp(500); buffAll(200); break;
      case "omega_entry": dmgFoeHp(400); buffAll(200); break;
      case "nova_entry": drawN(2); dmgFoeAll(300); break;

      // === ACTION CARD EFFECTS ===
      case "act_dmg_500": dmgFoeOne(500, true); break;
      case "act_buff_all_300": buffAll(300); break;
      case "act_freeze_all":
        foe.ring.forEach((f, i) => {
          if (f && CARD_MAP[f.id].abCode !== "unfreezable") {
            f.frozen = true;
            this.spawnBurst(0.22 + i * 0.28, yFoe, "#38bdf8", 14, "FREEZE!");
          }
        });
        audio.sfx("ability");
        break;
      case "act_heal_600": healMeHp(600); break;
      case "act_sp_4": me.sp += 4; this.spawnBurst(0.5, yMe, "#fbbf24", 18, "+4 SP!"); audio.sfx("ability"); break;
      case "act_free_unite":
        this.state.freeUniteThisTurn = true;
        this.spawnBurst(0.5, yMe, "#fbbf24", 24, "0 SP UNITE!");
        audio.sfx("unite");
        break;
      case "act_aoe_400": dmgFoeAll(400); break;
      case "act_aoe_300": dmgFoeAll(300); break;
      case "act_aoe_600": dmgFoeAll(600); break;
      case "act_unfreeze_all":
        me.ring.forEach((f, i) => { if (f) { f.frozen = false; this.spawnBurst(0.22 + i * 0.28, yMe, "#34d399", 12, "READY!"); } });
        audio.sfx("ability");
        break;
      case "act_ko_700": {
        const tg = foe.ring.map((f, i) => ({ f, i })).filter(x => x.f && x.f.bp <= 700).sort((a, b) => b.f.bp - a.f.bp)[0];
        if (tg) {
          foe.discard.push(tg.f.id);
          foe.ring[tg.i] = null;
          this.spawnBurst(0.22 + tg.i * 0.28, yFoe, "#f43f5e", 24, "K.O.!");
          audio.sfx("ko");
        }
        break;
      }
      case "act_draw_2": drawN(2); break;
      case "act_revive": {
        const fighters = me.discard.filter(id => CARD_MAP[id] && CARD_MAP[id].faction !== "ACTION");
        if (fighters.length && me.hand.length < 8) {
          fighters.sort((a, b) => CARD_MAP[b].bp - CARD_MAP[a].bp);
          const pick = fighters[0];
          const idx = me.discard.indexOf(pick);
          if (idx >= 0) me.discard.splice(idx, 1);
          me.hand.push(pick);
          audio.sfx("ability");
        }
        break;
      }
      case "act_steal_4": {
        const st = Math.min(4, foe.sp); foe.sp -= st; me.sp += st;
        this.spawnBurst(0.5, yMe, "#c084fc", 18, `+${st} SP`);
        audio.sfx("ability");
        break;
      }
      case "act_buff_best_500": {
        const best = me.ring.map((f, i) => ({ f, i })).filter(x => x.f).sort((a, b) => b.f.bp - a.f.bp)[0];
        if (best) {
          best.f.bp += 500;
          this.spawnBurst(0.22 + best.i * 0.28, yMe, "#fbbf24", 22, "+500 BP!");
          audio.sfx("backup");
        }
        break;
      }
      case "act_hp300_freeze": dmgFoeHp(300); freezeOne(); break;
      case "act_final_round":
        me.ring.forEach((f, i) => {
          if (f) { f.bp += 400; f.frozen = false; this.spawnBurst(0.22 + i * 0.28, yMe, "#fbbf24", 18, "+400 & READY!"); }
        });
        audio.sfx("unite");
        break;
      case "act_mirror": healMeHp(500); buffAll(200); break;
      case "act_draw1_sp3": drawN(1); me.sp += 3; break;
      case "act_rush_one": {
        const fr = me.ring.map((f, i) => ({ f, i })).filter(x => x.f && x.f.frozen)[0] ||
                   me.ring.map((f, i) => ({ f, i })).filter(x => x.f)[0];
        if (fr) {
          fr.f.frozen = false;
          fr.f.bp += 200;
          this.spawnBurst(0.22 + fr.i * 0.28, yMe, "#fbbf24", 18, "+200 READY!");
          audio.sfx("ability");
        }
        break;
      }
      case "act_hp_600": dmgFoeHp(600); break;
      case "act_hp_900": dmgFoeHp(900); break;
      case "act_ramen": healMeHp(800); drawN(1); break;
      case "act_tag": drawN(2); me.sp += 1; break;
    }

    this.addLog(`${cardName(card, lang)}: ${cardAbName(card, lang) || cardAbDesc(card, lang)}`);
    this.checkWin();
  }

  // === PLAYER ACTIONS ===
  async playFighterToSlot(side, handIdx, slotIdx) {
    const s = this.state[side];
    const id = s.hand[handIdx];
    const card = CARD_MAP[id];
    if (!card || card.faction === "ACTION" || s.ring[slotIdx]) return;
    s.hand.splice(handIdx, 1);
    s.sp += card.sp;
    s.ring[slotIdx] = {
      id,
      bp: card.bp,
      maxBp: card.bp,
      frozen: true, // Summoning sickness until next Activate phase (unless Rush!)
      backedThisTurn: false,
      backupCount: 0,
    };
    this.state.playedFighterThisTurn = true;
    this.state.mode = null;
    this.state.selectedHandIdx = null;
    audio.sfx("card");
    this.spawnBurst(0.22 + slotIdx * 0.28, side === "player" ? 0.62 : 0.25, "#38bdf8", 14, `+${card.sp} SP`);
    this.addLog(`${cardName(card, getLang())} enters the ring! (+${card.sp} SP)`);
    this.updateView();

    if (card.abType === "enter" && card.abCode) {
      await this.wait(220);
      await this.triggerEffect(side, card, slotIdx);
      this.updateView();
    }
  }

  canBackupOnto(handCard, ringFighter) {
    if (!handCard || handCard.faction === "ACTION" || !ringFighter) return false;
    if (ringFighter.frozen || ringFighter.backedThisTurn) return false;
    const rc = CARD_MAP[ringFighter.id];
    return rc && rc.backups.includes(handCard.sym);
  }

  applyBackup(side, handIdx, slotIdx) {
    const s = this.state[side];
    const id = s.hand[handIdx];
    const card = CARD_MAP[id];
    const target = s.ring[slotIdx];
    if (!this.canBackupOnto(card, target)) return false;
    s.hand.splice(handIdx, 1);
    s.discard.push(id);
    target.bp += 300;
    target.backedThisTurn = true;
    target.backupCount += 1;
    this.state.mode = null;
    this.state.selectedHandIdx = null;
    audio.sfx("backup");
    this.spawnBurst(0.22 + slotIdx * 0.28, side === "player" ? 0.62 : 0.25, "#fbbf24", 20, "BACKUP +300!");
    this.addLog(`${cardName(CARD_MAP[target.id], getLang())} Backed Up! (+300 BP)`);
    this.updateView();
    return true;
  }

  async playActionCard(side, handIdx) {
    const s = this.state[side];
    const id = s.hand[handIdx];
    const card = CARD_MAP[id];
    if (!card || card.faction !== "ACTION" || s.sp < card.sp) return;
    s.sp -= card.sp;
    s.hand.splice(handIdx, 1);
    s.discard.push(id);
    this.state.mode = null;
    this.state.selectedHandIdx = null;
    audio.sfx("ability");
    await this.showCutIn(`ACTION! ${cardName(card, getLang())}`, [card], cardAbDesc(card, getLang()), "green");
    await this.triggerEffect(side, card, -1);
    this.updateView();
  }

  async activateRingAbility(side, slotIdx) {
    const s = this.state[side];
    const f = s.ring[slotIdx];
    if (!f || f.frozen) return;
    const card = CARD_MAP[f.id];
    if (card.abType !== "active") return;
    f.frozen = true;
    audio.sfx("ability");
    await this.showCutIn(`● ${cardAbName(card, getLang())}`, [card], cardAbDesc(card, getLang()), side === "player" ? "blue" : "red");
    await this.triggerEffect(side, card, slotIdx);
    this.updateView();
  }

  // === ATTACK & BLOCK RESOLUTION ===
  async launchPlayerAttacks() {
    if (this.state.attackers.length === 0) return;
    this.state.phase = "resolving";
    this.state.mode = null;
    this.hideCardMenu();

    // Freeze attackers & pay SP for United Attacks
    for (const atk of this.state.attackers) {
      if (atk.united) {
        const cost = this.getUniteCost(atk.slots.length);
        this.state.player.sp = Math.max(0, this.state.player.sp - cost);
        const cards = atk.slots.map(i => CARD_MAP[this.state.player.ring[i].id]);
        const totalBp = atk.slots.reduce((sum, i) => sum + this.effectiveAtkBp(this.state.player.ring[i]), 0);
        audio.sfx("unite");
        await this.showCutIn(t("unitedAttack"), cards, `${totalBp} BP — ${t("pierceDmg")}`, "gold");
      }
      for (const idx of atk.slots) {
        if (this.state.player.ring[idx]) this.state.player.ring[idx].frozen = true;
      }
    }
    this.updateView();

    // AI picks smart blockers
    const aiBlocks = this.chooseAiBlockers(this.state.attackers);
    await this.resolveCombats("player", this.state.attackers, aiBlocks);

    if (this.state.phase !== "over") {
      this.endCurrentTurn();
    }
  }

  effectiveAtkBp(fighter) {
    if (!fighter) return 0;
    const c = CARD_MAP[fighter.id];
    return fighter.bp + (c.abType === "auto" && c.abCode === "atk_200" ? 200 : 0);
  }

  chooseAiBlockers(attacks) {
    const blocks = {}; // attackIdx -> rivalSlotIdx
    const avail = this.unfrozenSlots("rival");
    // Sort attacks by highest BP first
    const order = attacks.map((a, idx) => ({
      idx,
      a,
      bp: a.slots.reduce((s, i) => s + this.effectiveAtkBp(this.state.player.ring[i]), 0)
    })).sort((x, y) => y.bp - x.bp);

    for (const item of order) {
      if (!avail.length) break;
      const lethal = item.bp >= this.state.rival.hp;
      // Pick best blocker: one that KOs attacker, or absorbs lethal/united
      let pickIdx = -1;
      for (const rSlot of avail) {
        const rf = this.state.rival.ring[rSlot];
        if (!item.a.united && rf.bp >= item.bp) { pickIdx = rSlot; break; }
      }
      if (pickIdx < 0 && (lethal || item.a.united || item.bp >= 700)) {
        // Pick highest BP blocker to minimize pierce or save HP
        avail.sort((a, b) => this.state.rival.ring[b].bp - this.state.rival.ring[a].bp);
        pickIdx = avail[0];
      }
      if (pickIdx >= 0) {
        blocks[item.idx] = pickIdx;
        avail.splice(avail.indexOf(pickIdx), 1);
      }
    }
    return blocks;
  }

  async resolveCombats(atkSide, attacks, blockMap) {
    const defSide = atkSide === "player" ? "rival" : "player";
    const atkState = this.state[atkSide];
    const defState = this.state[defSide];
    const yAtk = atkSide === "player" ? 0.62 : 0.25;
    const yDef = atkSide === "player" ? 0.25 : 0.62;
    const yDefHp = defSide === "rival" ? 0.08 : 0.78;

    for (let i = 0; i < attacks.length; i++) {
      if (this.destroyed || this.state.phase === "over") return;
      const atk = attacks[i];
      const liveSlots = atk.slots.filter(s => atkState.ring[s]);
      if (!liveSlots.length) continue;

      const totalAtkBp = liveSlots.reduce((sum, s) => sum + this.effectiveAtkBp(atkState.ring[s]), 0);
      const blkSlot = blockMap[i];
      const blocker = blkSlot !== undefined ? defState.ring[blkSlot] : null;

      if (!blocker) {
        // DIRECT HIT!
        defState.hp = Math.max(0, defState.hp - totalAtkBp);
        audio.sfx("hit");
        this.spawnBurst(0.5, yDefHp, "#ef4444", 26, `-${totalAtkBp} HP!`);
        this.addLog(`${t("directHit")} -${totalAtkBp} HP!`);
      } else {
        // BLOCKED COUNTER-CLASH!
        audio.sfx("block");
        const blkCard = CARD_MAP[blocker.id];
        const guardRed = (blkCard.abType === "auto" && blkCard.abCode === "guard_200") ? 200 : 0;
        const dmgToBlocker = Math.max(0, totalAtkBp - guardRed);
        const dmgToAttacker = blocker.bp;

        // United Attack PIERCE overflow calculation!
        const overflow = atk.united ? Math.max(0, dmgToBlocker - blocker.bp) : 0;

        blocker.bp -= dmgToBlocker;
        const leadIdx = liveSlots[0];
        const leadF = atkState.ring[leadIdx];
        if (leadF) leadF.bp -= dmgToAttacker;

        this.spawnBurst(0.22 + blkSlot * 0.28, yDef, "#fbbf24", 20, `-${dmgToBlocker} BP`);
        this.spawnBurst(0.22 + leadIdx * 0.28, yAtk, "#f43f5e", 16, `-${dmgToAttacker} BP`);

        if (blocker.bp <= 0) {
          defState.discard.push(blocker.id);
          defState.ring[blkSlot] = null;
          audio.sfx("ko");
        }
        if (leadF && leadF.bp <= 0) {
          atkState.discard.push(leadF.id);
          atkState.ring[leadIdx] = null;
          audio.sfx("ko");
        }
        if (overflow > 0) {
          defState.hp = Math.max(0, defState.hp - overflow);
          this.spawnBurst(0.5, yDefHp, "#fbbf24", 28, `PIERCE -${overflow} HP!`);
          this.addLog(`${t("unitedAttack")} ${t("pierceDmg")} -${overflow} HP!`);
        } else {
          this.addLog(`${t("blocked")} (${totalAtkBp} vs ${dmgToAttacker})`);
        }
      }

      this.updateView();
      if (this.checkWin()) return;
      await this.wait(520);
    }
  }

  // === SMART TACTICAL AI TURN ===
  async runAiTurn() {
    await this.wait(480);
    if (this.destroyed || this.state.phase === "over") return;
    const ai = this.state.rival;

    // 1. Play best Fighter into an empty slot
    const emptySlot = ai.ring.findIndex(x => x === null);
    if (emptySlot >= 0) {
      const fIdx = ai.hand
        .map((id, i) => ({ id, i, c: CARD_MAP[id] }))
        .filter(x => x.c && x.c.faction !== "ACTION")
        .sort((a, b) => (b.c.bp + b.c.sp * 60) - (a.c.bp + a.c.sp * 60))[0];
      if (fIdx) {
        await this.playFighterToSlot("rival", fIdx.i, emptySlot);
        await this.wait(420);
        if (this.destroyed || this.state.phase === "over") return;
      }
    }

    // 2. Apply compatible Backups (+300 BP)
    for (let slot = 0; slot < 3; slot++) {
      const rf = ai.ring[slot];
      if (!rf || rf.frozen || rf.backedThisTurn) continue;
      const bIdx = ai.hand.findIndex(id => this.canBackupOnto(CARD_MAP[id], rf));
      if (bIdx >= 0) {
        this.applyBackup("rival", bIdx, slot);
        await this.wait(360);
      }
    }

    // 3. Play up to 1 affordable Action card
    const actIdx = ai.hand.findIndex(id => {
      const c = CARD_MAP[id];
      return c && c.faction === "ACTION" && ai.sp >= c.sp && c.abCode !== "act_revive";
    });
    if (actIdx >= 0) {
      await this.playActionCard("rival", actIdx);
      await this.wait(360);
      if (this.destroyed || this.state.phase === "over") return;
    }

    // 4. Decide Attacks (United Attack if 2+ unfrozen & >=5 SP & player has blockers!)
    if (this.canAttackThisTurn()) {
      const ready = this.unfrozenSlots("rival");
      if (ready.length > 0) {
        const attacks = [];
        const pBlockers = this.unfrozenSlots("player").length;
        const uCost = this.getUniteCost(2);
        if (ready.length >= 2 && ai.sp >= uCost && pBlockers >= 1) {
          // Execute a United Attack with top 2 fighters!
          ready.sort((a, b) => ai.ring[b].bp - ai.ring[a].bp);
          const pair = [ready[0], ready[1]];
          ai.sp = Math.max(0, ai.sp - uCost);
          attacks.push({ slots: pair, united: true });
          const cards = pair.map(i => CARD_MAP[ai.ring[i].id]);
          const tot = pair.reduce((s, i) => s + this.effectiveAtkBp(ai.ring[i]), 0);
          audio.sfx("unite");
          await this.showCutIn(`RIVAL ${t("unitedAttack")}`, cards, `${tot} BP!`, "red");
          if (ready.length === 3) attacks.push({ slots: [ready[2]], united: false });
        } else {
          for (const slot of ready) {
            // Attack if player has fewer blockers or fighter has >= 500 BP
            if (pBlockers === 0 || ai.ring[slot].bp >= 500 || Math.random() < 0.7) {
              attacks.push({ slots: [slot], united: false });
            }
          }
        }

        if (attacks.length > 0) {
          for (const atk of attacks) {
            for (const s of atk.slots) if (ai.ring[s]) ai.ring[s].frozen = true;
          }
          // If player has unfrozen fighters, let player interactively Block!
          if (this.unfrozenSlots("player").length > 0) {
            this.state.phase = "block";
            this.state.pendingAttacks = attacks;
            this.state.selectedIncomingIdx = 0;
            this.state.blockMap = {};
            this.addLog(t("selectBlocker"));
            this.updateView();
            return; // Wait for player to confirm blocks!
          } else {
            await this.resolveCombats("rival", attacks, {});
          }
        }
      }
    }

    if (this.state.phase !== "over") {
      this.endCurrentTurn();
    }
  }

  async confirmPlayerBlocks() {
    if (this.state.phase !== "block") return;
    this.state.phase = "resolving";
    this.updateView();
    await this.resolveCombats("rival", this.state.pendingAttacks, this.state.blockMap);
    this.state.pendingAttacks = [];
    this.state.blockMap = {};
    if (this.state.phase !== "over") {
      this.endCurrentTurn();
    }
  }

  endCurrentTurn() {
    const next = this.state.activeSide === "player" ? "rival" : "player";
    if (next === this.state.firstSide) {
      this.state.turn += 1;
    }
    this.startTurn(next, false);
  }

  checkWin() {
    if (this.state.rival.hp <= 0) {
      this.endBattle("player");
      return true;
    }
    if (this.state.player.hp <= 0) {
      this.endBattle("rival");
      return true;
    }
    return false;
  }

  endBattle(winner) {
    if (this.state.phase === "over") return;
    this.state.phase = "over";
    this.state.winner = winner;
    this.hideCardMenu();
    this.updateView();
    audio.sfx(winner === "player" ? "victory" : "defeat");
    setTimeout(() => {
      if (!this.destroyed && this.onFinish) this.onFinish(winner === "player");
    }, 900);
  }

  // === UI RENDERING & INTERACTION ===
  hideCardMenu() {
    const m = this.container.querySelector("#btl-card-menu");
    if (m) m.classList.add("hidden");
  }

  showHandCardMenu(handIdx) {
    const p = this.state.player;
    const id = p.hand[handIdx];
    const card = CARD_MAP[id];
    const menu = this.container.querySelector("#btl-card-menu");
    if (!card || !menu) return;
    const isAction = card.faction === "ACTION";
    const hasEmptySlot = p.ring.some(x => x === null);
    const hasBackupTarget = p.ring.some(f => this.canBackupOnto(card, f));
    const canPlayF = !isAction && !this.state.playedFighterThisTurn && hasEmptySlot;
    const canPlayA = isAction && p.sp >= card.sp;

    menu.classList.remove("hidden");
    menu.innerHTML = `
      <div class="cm-head">
        <strong>${cardName(card, getLang())}</strong>
        <span>${isAction ? `-${card.sp} SP` : `${card.bp} BP / +${card.sp} SP`}</span>
      </div>
      <div class="cm-desc">${cardAbDesc(card, getLang()) || "—"}</div>
      <div class="cm-btns">
        ${!isAction ? `
          <button id="cm-play" class="arc-btn primary" ${canPlayF ? "" : "disabled"}>${t("playFighter")}</button>
          <button id="cm-backup" class="arc-btn gold" ${hasBackupTarget ? "" : "disabled"}>${t("useBackup")}</button>
        ` : `
          <button id="cm-action" class="arc-btn green" ${canPlayA ? "" : "disabled"}>${t("playAction")} (-${card.sp} SP)</button>
        `}
        <button id="cm-inspect" class="arc-btn ghost">${t("inspect")}</button>
        <button id="cm-close" class="arc-btn ghost">✕</button>
      </div>
    `;

    const playBtn = menu.querySelector("#cm-play");
    if (playBtn) playBtn.onclick = () => {
      this.hideCardMenu();
      const emptySlots = p.ring.map((x, i) => x === null ? i : -1).filter(i => i >= 0);
      if (emptySlots.length === 1) {
        this.playFighterToSlot("player", handIdx, emptySlots[0]);
      } else {
        this.state.selectedHandIdx = handIdx;
        this.state.mode = "place";
        this.addLog(t("selectSlot"));
        this.updateView();
      }
    };

    const bkBtn = menu.querySelector("#cm-backup");
    if (bkBtn) bkBtn.onclick = () => {
      this.hideCardMenu();
      this.state.selectedHandIdx = handIdx;
      this.state.mode = "backup";
      this.addLog(t("selectBackupTarget"));
      this.updateView();
    };

    const actBtn = menu.querySelector("#cm-action");
    if (actBtn) actBtn.onclick = () => {
      this.hideCardMenu();
      this.playActionCard("player", handIdx);
    };

    menu.querySelector("#cm-inspect").onclick = () => {
      if (this.onInspect) this.onInspect(card);
    };
    menu.querySelector("#cm-close").onclick = () => this.hideCardMenu();
  }

  showRingCardMenu(slotIdx) {
    const f = this.state.player.ring[slotIdx];
    if (!f) return;
    const card = CARD_MAP[f.id];
    const menu = this.container.querySelector("#btl-card-menu");
    const canActive = !f.frozen && card.abType === "active" && this.state.phase === "main" && this.state.activeSide === "player";

    menu.classList.remove("hidden");
    menu.innerHTML = `
      <div class="cm-head">
        <strong>${cardName(card, getLang())}</strong>
        <span>${f.bp} BP ${f.frozen ? "• " + t("frozen") : ""}</span>
      </div>
      <div class="cm-desc">${cardAbDesc(card, getLang()) || "—"}</div>
      <div class="cm-btns">
        ${canActive ? `<button id="cm-active" class="arc-btn gold">${t("useAbility")}</button>` : ""}
        <button id="cm-inspect" class="arc-btn ghost">${t("inspect")}</button>
        <button id="cm-close" class="arc-btn ghost">✕</button>
      </div>
    `;
    const ab = menu.querySelector("#cm-active");
    if (ab) ab.onclick = () => { this.hideCardMenu(); this.activateRingAbility("player", slotIdx); };
    menu.querySelector("#cm-inspect").onclick = () => { if (this.onInspect) this.onInspect(card); };
    menu.querySelector("#cm-close").onclick = () => this.hideCardMenu();
  }

  updateView() {
    if (this.destroyed) return;
    const st = this.state;
    const p = st.player, r = st.rival;

    // HUD bars
    const setText = (sel, v) => { const e = this.container.querySelector(sel); if (e) e.textContent = v; };
    setText("#r-hp-txt", `${r.hp} / ${r.maxHp}`);
    setText("#p-hp-txt", `${p.hp} / ${p.maxHp}`);
    setText("#r-sp", r.sp);
    setText("#p-sp", p.sp);
    setText("#r-hand", r.hand.length);
    setText("#r-deck", r.deck.length);
    setText("#p-deck", p.deck.length);
    setText("#p-turn-tag", `${t("turn")} ${st.turn}`);

    const rFill = this.container.querySelector("#r-hp-fill");
    const pFill = this.container.querySelector("#p-hp-fill");
    if (rFill) rFill.style.width = `${Math.max(0, (r.hp / r.maxHp) * 100)}%`;
    if (pFill) pFill.style.width = `${Math.max(0, (p.hp / p.maxHp) * 100)}%`;

    const chip = this.container.querySelector("#btl-phase-chip");
    if (chip) {
      chip.textContent = st.phase === "block" ? t("phaseBlock")
        : st.mode === "attack" || st.mode === "unite" ? t("phaseAttack")
        : st.activeSide === "rival" ? t("rivalTurn")
        : t("phaseMain");
      chip.className = "btl-phase-chip " + (st.phase === "block" ? "p-block" : st.mode === "unite" ? "p-unite" : st.activeSide === "rival" ? "p-rival" : "p-main");
    }

    // Rival Ring
    const rRingEl = this.container.querySelector("#rival-ring");
    rRingEl.innerHTML = r.ring.map((f, i) => {
      if (!f) return `<div class="ring-slot empty rival-slot"></div>`;
      // Check if this rival slot is part of an incoming attack in block phase
      let incIdx = -1;
      if (st.phase === "block") {
        incIdx = st.pendingAttacks.findIndex(a => a.slots.includes(i));
      }
      const badge = incIdx >= 0 ? (st.pendingAttacks[incIdx].united ? `UNITE #${incIdx+1}` : `ATK #${incIdx+1}`) : "";
      const sel = st.phase === "block" && incIdx === st.selectedIncomingIdx;
      return `<div class="ring-slot filled" data-rslot="${i}" data-inc="${incIdx}">${renderCardHTML(CARD_MAP[f.id], { bp: f.bp, frozen: f.frozen, backupCount: f.backupCount, attacking: incIdx >= 0, selected: sel, badge })}</div>`;
    }).join("");

    rRingEl.querySelectorAll(".ring-slot.filled").forEach(el => {
      el.addEventListener("click", () => {
        const inc = parseInt(el.dataset.inc, 10);
        const rslot = parseInt(el.dataset.rslot, 10);
        if (st.phase === "block" && inc >= 0) {
          st.selectedIncomingIdx = inc;
          audio.sfx("tap");
          this.updateView();
        } else if (r.ring[rslot] && this.onInspect) {
          this.onInspect(CARD_MAP[r.ring[rslot].id]);
        }
      });
    });

    // Player Ring
    const pRingEl = this.container.querySelector("#player-ring");
    const handCard = st.selectedHandIdx !== null ? CARD_MAP[p.hand[st.selectedHandIdx]] : null;
    pRingEl.innerHTML = p.ring.map((f, i) => {
      if (!f) {
        const canPlace = st.mode === "place";
        return `<div class="ring-slot empty ${canPlace ? "slot-target" : ""}" data-pslot="${i}">${canPlace ? "+" : ""}</div>`;
      }
      const isBkTarget = st.mode === "backup" && this.canBackupOnto(handCard, f);
      const isAtkPicked = st.attackers.some(a => a.slots.includes(i));
      const isUnitePicked = st.unitePick.includes(i);
      const blockedInc = Object.entries(st.blockMap).find(([, s]) => s === i);
      const badge = isUnitePicked ? "UNITE!" : isAtkPicked ? "ATK!" : blockedInc ? `BLK #${Number(blockedInc[0])+1}` : "";
      return `<div class="ring-slot filled ${isBkTarget ? "slot-target" : ""}" data-pslot="${i}">${renderCardHTML(CARD_MAP[f.id], { bp: f.bp, frozen: f.frozen, backupCount: f.backupCount, selected: isBkTarget || isUnitePicked, attacking: isAtkPicked, blocking: !!blockedInc, badge })}</div>`;
    }).join("");

    pRingEl.querySelectorAll(".ring-slot").forEach(el => {
      el.addEventListener("click", () => {
        const i = parseInt(el.dataset.pslot, 10);
        const f = p.ring[i];
        if (st.mode === "place" && !f && st.selectedHandIdx !== null) {
          this.playFighterToSlot("player", st.selectedHandIdx, i);
          return;
        }
        if (st.mode === "backup" && f && st.selectedHandIdx !== null) {
          if (this.canBackupOnto(CARD_MAP[p.hand[st.selectedHandIdx]], f)) {
            this.applyBackup("player", st.selectedHandIdx, i);
          }
          return;
        }
        if (st.mode === "attack" && f && !f.frozen) {
          const existing = st.attackers.findIndex(a => !a.united && a.slots[0] === i);
          if (existing >= 0) st.attackers.splice(existing, 1);
          else if (!st.attackers.some(a => a.slots.includes(i))) st.attackers.push({ slots: [i], united: false });
          audio.sfx("tap");
          this.updateView();
          return;
        }
        if (st.mode === "unite" && f && !f.frozen) {
          const idx = st.unitePick.indexOf(i);
          if (idx >= 0) st.unitePick.splice(idx, 1);
          else if (st.unitePick.length < 3) st.unitePick.push(i);
          audio.sfx("tap");
          this.updateView();
          return;
        }
        if (st.phase === "block" && f && !f.frozen) {
          // Toggle this fighter blocking the selected incoming attack
          const inc = st.selectedIncomingIdx;
          if (st.blockMap[inc] === i) {
            delete st.blockMap[inc];
          } else {
            // Remove this fighter from any other block
            for (const k of Object.keys(st.blockMap)) if (st.blockMap[k] === i) delete st.blockMap[k];
            st.blockMap[inc] = i;
          }
          audio.sfx("tap");
          this.updateView();
          return;
        }
        if (f && st.activeSide === "player" && st.phase === "main") {
          this.showRingCardMenu(i);
        }
      });
    });

    // Controls Row
    const ctrl = this.container.querySelector("#btl-controls");
    if (st.phase === "block") {
      ctrl.innerHTML = `
        <button id="btn-confirm-blk" class="arc-btn primary">${Object.keys(st.blockMap).length ? t("confirmBlock") : t("noBlock")}</button>
      `;
      ctrl.querySelector("#btn-confirm-blk").onclick = () => this.confirmPlayerBlocks();
    } else if (st.activeSide === "player" && st.phase === "main") {
      const ready = this.unfrozenSlots("player");
      const canAtk = this.canAttackThisTurn() && ready.length > 0;
      const canUnite2 = canAtk && ready.length >= 2 && p.sp >= this.getUniteCost(2);

      if (st.mode === "attack") {
        ctrl.innerHTML = `
          <button id="btn-go-atk" class="arc-btn danger" ${st.attackers.length ? "" : "disabled"}>${t("confirmAttack")} (${st.attackers.length})</button>
          <button id="btn-cancel-mode" class="arc-btn ghost">${t("cancel")}</button>
        `;
        ctrl.querySelector("#btn-go-atk").onclick = () => this.launchPlayerAttacks();
        ctrl.querySelector("#btn-cancel-mode").onclick = () => { st.mode = null; st.attackers = []; this.updateView(); };
      } else if (st.mode === "unite") {
        const uCost = this.getUniteCost(st.unitePick.length);
        const valid = st.unitePick.length >= 2 && p.sp >= uCost;
        ctrl.innerHTML = `
          <button id="btn-go-unite" class="arc-btn gold" ${valid ? "" : "disabled"}>${t("unitedAttack")} (-${uCost} SP)</button>
          <button id="btn-cancel-mode" class="arc-btn ghost">${t("cancel")}</button>
        `;
        ctrl.querySelector("#btn-go-unite").onclick = () => {
          st.attackers = [{ slots: st.unitePick.slice(), united: true }];
          this.launchPlayerAttacks();
        };
        ctrl.querySelector("#btn-cancel-mode").onclick = () => { st.mode = null; st.unitePick = []; this.updateView(); };
      } else if (st.mode === "place" || st.mode === "backup") {
        ctrl.innerHTML = `<button id="btn-cancel-mode" class="arc-btn ghost">${t("cancel")}</button>`;
        ctrl.querySelector("#btn-cancel-mode").onclick = () => { st.mode = null; st.selectedHandIdx = null; this.updateView(); };
      } else {
        ctrl.innerHTML = `
          <button id="btn-atk" class="arc-btn danger" ${canAtk ? "" : "disabled"}>${t("attackBtn")}</button>
          <button id="btn-unite" class="arc-btn gold" ${canUnite2 ? "" : "disabled"}>${this.state.freeUniteThisTurn ? "UNITE (0 SP)" : t("uniteBtn")}</button>
          <button id="btn-end" class="arc-btn ghost">${t("endTurn")}</button>
        `;
        ctrl.querySelector("#btn-atk").onclick = () => {
          st.mode = "attack";
          st.attackers = ready.map(s => ({ slots: [s], united: false }));
          this.addLog(t("selectAttackers"));
          audio.sfx("tap");
          this.updateView();
        };
        ctrl.querySelector("#btn-unite").onclick = () => {
          st.mode = "unite";
          st.unitePick = ready.slice(0, 2);
          this.addLog(t("selectUnite"));
          audio.sfx("tap");
          this.updateView();
        };
        ctrl.querySelector("#btn-end").onclick = () => {
          audio.sfx("tap");
          this.endCurrentTurn();
        };
      }
    } else {
      ctrl.innerHTML = `<div class="btl-waiting">${st.phase === "over" ? (st.winner === "player" ? t("victory") : t("defeat")) : "..."}</div>`;
    }

    // Player Hand Tray
    const handEl = this.container.querySelector("#player-hand");
    handEl.innerHTML = p.hand.map((id, idx) => {
      const c = CARD_MAP[id];
      return `<div class="hand-slot" data-hidx="${idx}">${renderCardHTML(c, { compact: true, selected: st.selectedHandIdx === idx })}</div>`;
    }).join("");

    handEl.querySelectorAll(".hand-slot").forEach(el => {
      el.addEventListener("click", () => {
        if (st.activeSide !== "player" || st.phase !== "main") return;
        const idx = parseInt(el.dataset.hidx, 10);
        audio.sfx("tap");
        this.showHandCardMenu(idx);
      });
    });
  }
}
