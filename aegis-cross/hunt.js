// Aegis Cross v3.0.0 — Authentic Guardian Cross Full-Screen Sniper Hunting Engine
// Illustrated Dark-Fantasy Shadow Beast Silhouettes + Swirling Mist + Tier Auras
import { GUARDIAN_MAP, rollGuardianType } from "./data.js";
import { audio } from "./audio.js";

const WORLD_W = 1480;
const WORLD_H = 860;

const SIL_IDS = [
  "sil_dragon", "sil_fenrir", "sil_demon",
  "sil_valkyrie", "sil_leviathan", "sil_golem",
  "sil_reaper", "sil_phoenix", "sil_cerberus",
];

const TIER_BEASTS = {
  normal: ["sil_fenrir", "sil_golem", "sil_leviathan", "sil_reaper", "sil_cerberus"],
  great:  ["sil_valkyrie", "sil_demon", "sil_reaper", "sil_cerberus", "sil_leviathan", "sil_dragon"],
  mighty: ["sil_dragon", "sil_phoenix", "sil_demon", "sil_valkyrie", "sil_cerberus"],
};

// Shared preloaded silhouette image cache
const SIL_IMGS = {};
for (const id of SIL_IDS) {
  const img = new Image();
  img.src = `art/silhouettes/${id}.webp?v=3.0.0`;
  SIL_IMGS[id] = img;
}

export class HuntingSession {
  constructor({ canvas, ground, isGold, onCatch, onFinish, onHudUpdate }) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.ground = ground;
    this.isGold = !!isGold;
    this.onCatch = onCatch;
    this.onFinish = onFinish;
    this.onHudUpdate = onHudUpdate;

    this.running = false;
    this.raf = null;
    this.lastT = 0;

    this.timeLeft = 60.0;
    this.zoomed = false;
    this.zoomScale = 1.0;
    this.camX = WORLD_W * 0.5;
    this.camY = WORLD_H * 0.5;
    this.velX = 0;
    this.velY = 0;

    this.recoil = 0;
    this.muzzleFlash = 0;
    this.reloadTimer = 0;
    this.reloadDur = 0.34;
    this.hitStop = 0;
    this.screenShake = 0;

    this.streak = 0;
    this.bonusTime = false;
    this.lockedTarget = null;
    this.lastLockedId = null;

    this.targets = [];
    this.particles = [];
    this.floats = [];
    this.ambients = [];
    this.captured = [];
    this.nextId = 1;

    this.bgImg = new Image();
    this.bgReady = false;
    this.bgImg.onload = () => { this.bgReady = true; };
    this.bgImg.src = ground.bg + "?v=3.0.0";

    this.dragging = false;
    this.lastPointerX = 0;
    this.lastPointerY = 0;

    this._initAmbients();
    this._bindEvents();
  }

  _initAmbients() {
    for (let i = 0; i < 32; i++) {
      this.ambients.push({
        x: Math.random() * WORLD_W,
        y: Math.random() * WORLD_H,
        vx: (Math.random() - 0.3) * 16,
        vy: (Math.random() - 0.5) * 9,
        r: 1.4 + Math.random() * 2.4,
        a: 0.22 + Math.random() * 0.42,
      });
    }
  }

  _bindEvents() {
    const c = this.canvas;
    this._onDown = (e) => {
      if (!this.running) return;
      e.preventDefault();
      const pt = e.touches ? e.touches[0] : e;
      this.dragging = true;
      this.lastPointerX = pt.clientX;
      this.lastPointerY = pt.clientY;
      this.velX = 0;
      this.velY = 0;
    };
    this._onMove = (e) => {
      if (!this.dragging || !this.running) return;
      e.preventDefault();
      const pt = e.touches ? e.touches[0] : e;
      const dx = pt.clientX - this.lastPointerX;
      const dy = pt.clientY - this.lastPointerY;
      this.lastPointerX = pt.clientX;
      this.lastPointerY = pt.clientY;
      const sens = this.zoomed ? 1.05 : 1.55;
      this.camX -= dx * sens;
      this.camY -= dy * sens;
      this.velX = -dx * sens * 13;
      this.velY = -dy * sens * 13;
      this._clampCam();
    };
    this._onUp = () => { this.dragging = false; };
    c.addEventListener("pointerdown", this._onDown, { passive: false });
    window.addEventListener("pointermove", this._onMove, { passive: false });
    window.addEventListener("pointerup", this._onUp);
    window.addEventListener("pointercancel", this._onUp);
  }

  _clampCam() {
    const mx = 190, my = 155;
    this.camX = Math.max(mx, Math.min(WORLD_W - mx, this.camX));
    this.camY = Math.max(my, Math.min(WORLD_H - my, this.camY));
  }

  start() {
    this.running = true;
    this.timeLeft = 60.0;
    this.targets = [];
    this.particles = [];
    this.floats = [];
    this.captured = [];
    this.streak = 0;
    this.bonusTime = false;
    this.camX = WORLD_W * 0.5;
    this.camY = WORLD_H * 0.5;

    // Seed 7 ominous dark-fantasy shadow beasts right away (with 2 near center so player spots them instantly!)
    for (let i = 0; i < 7; i++) {
      this._spawnTarget(i < 2, i === 0);
    }

    this.lastT = performance.now();
    this._hudPush();
    const loop = (now) => {
      if (!this.running) return;
      const dt = Math.min(0.05, (now - this.lastT) / 1000);
      this.lastT = now;
      this._update(dt, now * 0.001);
      this._draw(now * 0.001);
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  stop() {
    this.running = false;
    if (this.raf) cancelAnimationFrame(this.raf);
    this.canvas.removeEventListener("pointerdown", this._onDown);
    window.removeEventListener("pointermove", this._onMove);
    window.removeEventListener("pointerup", this._onUp);
    window.removeEventListener("pointercancel", this._onUp);
  }

  destroy() { this.stop(); }
  finish() { this.finishNow(); }
  finishNow() {
    if (!this.running) return;
    this.stop();
    if (this.onFinish) this.onFinish(this.captured);
  }

  toggleZoom() {
    this.zoomed = !this.zoomed;
    audio.sfx("tap");
    this._hudPush();
  }

  _pickTier() {
    const r = Math.random();
    if (this.isGold || this.bonusTime) {
      if (r < 0.34) return "mighty";
      if (r < 0.78) return "great";
      return "normal";
    }
    if (r < 0.14) return "mighty";
    if (r < 0.46) return "great";
    return "normal";
  }

  _spawnTarget(nearCenter = false, forceGreat = false) {
    const tier = forceGreat ? (this.isGold ? "mighty" : "great") : this._pickTier();
    const pool = this.ground.pool;
    const list = tier === "mighty" ? pool.mighty : (tier === "great" ? pool.rare : pool.common);
    const gid = list[Math.floor(Math.random() * list.length)];
    const beastList = TIER_BEASTS[tier];
    const spriteId = beastList[Math.floor(Math.random() * beastList.length)];
    const flying = spriteId === "sil_dragon" || spriteId === "sil_phoenix" || spriteId === "sil_valkyrie" || spriteId === "sil_reaper";

    let x, y;
    if (nearCenter) {
      x = WORLD_W * 0.5 + (Math.random() - 0.5) * 260;
      y = WORLD_H * 0.5 + (Math.random() - 0.5) * 180;
    } else {
      x = 220 + Math.random() * (WORLD_W - 440);
      y = 190 + Math.random() * (WORLD_H - 380);
    }

    const baseSpd = tier === "mighty" ? 132 : (tier === "great" ? 96 : 64);
    const dir = Math.random() < 0.5 ? 1 : -1;
    const angle = (Math.random() - 0.5) * 0.7;

    this.targets.push({
      id: this.nextId++,
      gid,
      tier,
      spriteId,
      flying,
      x, y,
      vx: Math.cos(angle) * baseSpd * dir,
      vy: Math.sin(angle) * baseSpd * 0.55,
      dir,
      baseSize: tier === "mighty" ? 124 : (tier === "great" ? 110 : 96),
      radius: tier === "mighty" ? 56 : (tier === "great" ? 50 : 45),
      phase: Math.random() * Math.PI * 2,
      life: 0,
      maxLife: tier === "mighty" ? 11.5 : 15.0,
      hitFlash: 0,
      dying: false,
      dieT: 0,
      smokeAcc: 0,
      dashT: 1.5 + Math.random() * 2.5,
    });
  }

  _update(dt, t) {
    if (this.hitStop > 0) {
      this.hitStop = Math.max(0, this.hitStop - dt);
      return;
    }

    this.timeLeft = Math.max(0, this.timeLeft - dt);
    if (this.timeLeft <= 12 && !this.bonusTime) {
      this.bonusTime = true;
      audio.sfx("captureGold");
      this._spawnTarget(true, true);
    }
    if (this.timeLeft <= 0) {
      this.finishNow();
      return;
    }

    // Smooth zoom & recoil recovery
    const targetZoom = this.zoomed ? 1.82 : 1.0;
    this.zoomScale += (targetZoom - this.zoomScale) * Math.min(1, dt * 10);
    this.recoil = Math.max(0, this.recoil - dt * 5.5);
    this.muzzleFlash = Math.max(0, this.muzzleFlash - dt * 8.0);
    this.reloadTimer = Math.max(0, this.reloadTimer - dt);
    this.screenShake = Math.max(0, this.screenShake - dt * 18);

    // Camera inertia when released
    if (!this.dragging) {
      this.camX += this.velX * dt;
      this.camY += this.velY * dt;
      this.velX *= Math.pow(0.06, dt);
      this.velY *= Math.pow(0.06, dt);
      this._clampCam();
    }

    // Gentle sniper scope breathing sway
    const swayAmt = this.zoomed ? 5.5 : 2.2;
    this.aimX = this.camX + Math.sin(t * 1.9) * swayAmt;
    this.aimY = this.camY + Math.cos(t * 1.35) * swayAmt * 0.7 - this.recoil * 14;

    // Update targets & spawn trailing shadow-mist particles
    for (const tg of this.targets) {
      if (tg.dying) {
        tg.dieT += dt * 3.4;
        continue;
      }
      tg.life += dt;
      tg.hitFlash = Math.max(0, tg.hitFlash - dt * 6);
      tg.dashT -= dt;
      if (tg.dashT <= 0) {
        tg.dashT = 1.6 + Math.random() * 2.6;
        const turn = (Math.random() - 0.5) * 1.4;
        const spd = Math.hypot(tg.vx, tg.vy) * (0.9 + Math.random() * 0.35);
        const clamped = Math.max(55, Math.min(tg.tier === "mighty" ? 165 : 120, spd));
        const ang = Math.atan2(tg.vy, tg.vx) + turn;
        tg.vx = Math.cos(ang) * clamped;
        tg.vy = Math.sin(ang) * clamped * 0.65;
      }

      tg.x += tg.vx * dt;
      tg.y += tg.vy * dt + Math.sin(t * (tg.flying ? 4.0 : 2.6) + tg.phase) * (tg.flying ? 26 : 10) * dt;
      if (Math.abs(tg.vx) > 6) tg.dir = tg.vx > 0 ? 1 : -1;

      // Soft boundary bounce
      if (tg.x < 170) { tg.x = 170; tg.vx = Math.abs(tg.vx); }
      if (tg.x > WORLD_W - 170) { tg.x = WORLD_W - 170; tg.vx = -Math.abs(tg.vx); }
      if (tg.y < 150) { tg.y = 150; tg.vy = Math.abs(tg.vy); }
      if (tg.y > WORLD_H - 150) { tg.y = WORLD_H - 150; tg.vy = -Math.abs(tg.vy); }

      // Emit dark swirling mist / tier embers behind beast
      tg.smokeAcc += dt;
      const emitRate = tg.tier === "mighty" ? 0.045 : (tg.tier === "great" ? 0.065 : 0.09);
      if (tg.smokeAcc >= emitRate && this.particles.length < 220) {
        tg.smokeAcc = 0;
        const mistColor = tg.tier === "mighty"
          ? (Math.random() < 0.55 ? "rgba(255,212,92,0.55)" : "rgba(38,24,66,0.55)")
          : tg.tier === "great"
            ? (Math.random() < 0.5 ? "rgba(235,72,96,0.48)" : "rgba(26,18,46,0.58)")
            : "rgba(18,24,48,0.54)";
        this.particles.push({
          x: tg.x - tg.dir * 18 + (Math.random() - 0.5) * 34,
          y: tg.y + (Math.random() - 0.5) * 32,
          vx: -tg.vx * 0.16 + (Math.random() - 0.5) * 20,
          vy: -16 - Math.random() * 20,
          r: 8 + Math.random() * 14,
          life: 0.55 + Math.random() * 0.4,
          maxLife: 0.95,
          color: mistColor,
          smoke: true,
        });
      }
    }

    // Cull expired or finished-dying targets & maintain lively population
    this.targets = this.targets.filter(tg => (!tg.dying && tg.life < tg.maxLife) || (tg.dying && tg.dieT < 1.0));
    const minCount = this.bonusTime ? 8 : 6;
    while (this.targets.filter(tg => !tg.dying).length < minCount) {
      this._spawnTarget(false);
    }

    // Check reticle lock-on
    let best = null, bestD = Infinity;
    for (const tg of this.targets) {
      if (tg.dying) continue;
      const d = Math.hypot(tg.x - this.aimX, tg.y - this.aimY);
      if (d <= tg.radius * 1.18 && d < bestD) {
        best = tg; bestD = d;
      }
    }
    this.lockedTarget = best;
    if (best && best.id !== this.lastLockedId) {
      this.lastLockedId = best.id;
      audio.sfx("lockon");
    } else if (!best) {
      this.lastLockedId = null;
    }

    // Update particles & floating labels
    for (const p of this.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.smoke) p.r += dt * 16;
      p.life -= dt;
    }
    this.particles = this.particles.filter(p => p.life > 0);

    for (const fl of this.floats) {
      fl.y -= dt * 44;
      fl.life -= dt;
    }
    this.floats = this.floats.filter(fl => fl.life > 0);

    for (const a of this.ambients) {
      a.x = (a.x + a.vx * dt + WORLD_W) % WORLD_W;
      a.y = (a.y + a.vy * dt + WORLD_H) % WORLD_H;
    }

    this._hudPush();
  }

  fire() {
    if (!this.running || this.reloadTimer > 0) return;
    this.reloadTimer = this.reloadDur;
    this.recoil = 1.0;
    this.muzzleFlash = 1.0;
    this.screenShake = 6.5;
    audio.sfx("shot");

    // Find closest hit target under reticle
    let hit = null, hitD = Infinity;
    for (const tg of this.targets) {
      if (tg.dying) continue;
      const d = Math.hypot(tg.x - this.aimX, tg.y - this.aimY);
      if (d <= tg.radius * 1.24 && d < hitD) {
        hit = tg; hitD = d;
      }
    }

    if (hit) {
      hit.dying = true;
      hit.dieT = 0;
      hit.hitFlash = 1.0;
      this.hitStop = 0.045;
      this.streak += 1;

      const def = GUARDIAN_MAP[hit.gid];
      const typeId = rollGuardianType(hit.tier === "mighty" || this.isGold);
      const catchObj = { gid: hit.gid, type: typeId, tier: hit.tier, r: def ? def.r : 1 };
      this.captured.push(catchObj);

      audio.sfx(hit.tier === "mighty" || (def && def.r >= 4) ? "captureGold" : "capture");

      // Dramatic shadow-shatter explosion!
      const burstCol = hit.tier === "mighty" ? "#ffd866" : (hit.tier === "great" ? "#ff5c7c" : "#80bfff");
      for (let i = 0; i < 28; i++) {
        const ang = (Math.PI * 2 * i) / 28 + Math.random() * 0.25;
        const spd = 75 + Math.random() * 210;
        this.particles.push({
          x: hit.x, y: hit.y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          r: i % 3 === 0 ? 11 : 4.2,
          life: 0.45 + Math.random() * 0.35,
          maxLife: 0.8,
          color: i % 3 === 0 ? "rgba(18,16,32,0.78)" : burstCol,
          smoke: i % 3 === 0,
        });
      }

      const label = hit.tier === "mighty" ? "★ ALMIGHTY CAPTURE! ★"
        : (hit.tier === "great" ? "GREAT CAPTURE!" : "CAPTURED!");
      this.floats.push({
        x: hit.x, y: hit.y - 26,
        text: label,
        color: burstCol,
        life: 1.05, maxLife: 1.05,
      });

      if (this.onCatch) this.onCatch(catchObj, this.captured.length);
    } else {
      this.streak = 0;
      for (let i = 0; i < 10; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 40 + Math.random() * 90;
        this.particles.push({
          x: this.aimX, y: this.aimY,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          r: 2.6,
          life: 0.32, maxLife: 0.32,
          color: "rgba(255,240,210,0.7)",
          smoke: false,
        });
      }
      this.floats.push({
        x: this.aimX, y: this.aimY - 14,
        text: "MISS",
        color: "#cfd8e6",
        life: 0.55, maxLife: 0.55,
      });
    }
    this._hudPush();
  }

  _hudPush() {
    if (!this.onHudUpdate) return;
    this.onHudUpdate({
      timeLeft: this.timeLeft,
      count: this.captured.length,
      caught: this.captured.length,
      captured: this.captured.length,
      zoomed: this.zoomed,
      locked: !!this.lockedTarget,
      lockedTier: this.lockedTarget ? this.lockedTarget.tier : null,
      bonusTime: this.bonusTime,
      streak: this.streak,
    });
  }

  _draw(t) {
    const canvas = this.canvas;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }

    const ctx = this.ctx;
    ctx.save();
    ctx.scale(dpr, dpr);

    // Base fill
    ctx.fillStyle = "#080b14";
    ctx.fillRect(0, 0, w, h);

    // World transform (centered on aim + crisp scale)
    const shakeX = this.screenShake > 0 ? (Math.random() - 0.5) * this.screenShake : 0;
    const shakeY = this.screenShake > 0 ? (Math.random() - 0.5) * this.screenShake : 0;
    const baseFit = Math.max(w / 980, h / 820);
    const scale = baseFit * this.zoomScale;

    ctx.save();
    ctx.translate(w * 0.5 + shakeX, h * 0.5 + shakeY);
    ctx.scale(scale, scale);
    ctx.translate(-this.camX, -this.camY);

    // 1. Crisp 2D Painted Aerial Hunting Backdrop
    if (this.bgReady) {
      ctx.drawImage(this.bgImg, 0, 0, WORLD_W, WORLD_H);
      // Slight atmospheric mood veil so dark silhouettes pop vividly
      ctx.fillStyle = this.bonusTime ? "rgba(42, 22, 10, 0.14)" : "rgba(10, 14, 28, 0.12)";
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);
    } else {
      const g = ctx.createLinearGradient(0, 0, 0, WORLD_H);
      g.addColorStop(0, "#1c334a"); g.addColorStop(1, "#0f1c2b");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);
    }

    // 2. Ambient drifting motes
    for (const a of this.ambients) {
      ctx.fillStyle = this.bonusTime ? `rgba(255,220,120,${a.a})` : `rgba(220,238,255,${a.a})`;
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Swirling Shadow Mist & Smoke Trails (behind beasts)
    for (const p of this.particles) {
      if (!p.smoke) continue;
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha * 0.72;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 4. Illustrated Dark-Fantasy Shadow Beast Silhouettes
    for (const tg of this.targets) {
      this._drawBeast(ctx, tg, t);
    }

    // 5. Crisp Sparks & Impact Particles
    for (const p of this.particles) {
      if (p.smoke) continue;
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 6. Floating Capture Text
    ctx.textAlign = "center";
    for (const fl of this.floats) {
      const alpha = Math.max(0, fl.life / fl.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = "900 18px system-ui, sans-serif";
      ctx.lineWidth = 4;
      ctx.strokeStyle = "rgba(8,10,18,0.9)";
      ctx.strokeText(fl.text, fl.x, fl.y);
      ctx.fillStyle = fl.color;
      ctx.fillText(fl.text, fl.x, fl.y);
      ctx.restore();
    }

    ctx.restore(); // end world transform

    // 7. Authentic Guardian Cross Circular Sniper Scope Mask & Reticle
    this._drawScopeOverlay(ctx, w, h, t);

    // 8. Muzzle flash
    if (this.muzzleFlash > 0) {
      ctx.fillStyle = `rgba(255, 244, 210, ${this.muzzleFlash * 0.28})`;
      ctx.fillRect(0, 0, w, h);
    }

    ctx.restore();
  }

  _drawBeast(ctx, tg, t) {
    const img = SIL_IMGS[tg.spriteId];
    const fadeIn = Math.min(1, tg.life / 0.35);
    const fadeOut = tg.dying ? Math.max(0, 1 - tg.dieT) : Math.min(1, (tg.maxLife - tg.life) / 0.6);
    const alpha = Math.max(0, Math.min(1, fadeIn * fadeOut));
    if (alpha <= 0.01) return;

    const breathe = 1 + Math.sin(t * 4.2 + tg.phase) * 0.045;
    const bobY = Math.sin(t * (tg.flying ? 4.4 : 3.2) + tg.phase) * (tg.flying ? 7 : 3.5);
    const dieExpand = tg.dying ? (1 + tg.dieT * 0.48) : 1;
    const sz = tg.baseSize * breathe * dieExpand;

    ctx.save();
    ctx.translate(tg.x, tg.y + bobY);
    ctx.globalAlpha = alpha;

    // Ground shadow & Tier Arcane Sigil
    const shadowY = tg.flying ? sz * 0.56 : sz * 0.42;
    ctx.save();
    ctx.translate(0, shadowY);
    ctx.scale(1, 0.36);

    if (tg.tier === "mighty") {
      // Radiant Golden Almighty Ring + Rotating Runes
      const pulse = 0.88 + Math.sin(t * 7 + tg.phase) * 0.14;
      const g = ctx.createRadialGradient(0, 0, 8, 0, 0, sz * 0.62 * pulse);
      g.addColorStop(0, "rgba(255, 232, 128, 0.72)");
      g.addColorStop(0.55, "rgba(255, 174, 48, 0.34)");
      g.addColorStop(1, "rgba(255, 174, 48, 0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, 0, sz * 0.62 * pulse, 0, Math.PI * 2); ctx.fill();

      ctx.strokeStyle = "rgba(255, 230, 120, 0.9)";
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, sz * 0.46, 0, Math.PI * 2); ctx.stroke();
    } else if (tg.tier === "great") {
      // Blazing Crimson-Silver Arcane Ground Sigil
      const pulse = 0.9 + Math.sin(t * 5.5 + tg.phase) * 0.12;
      const g = ctx.createRadialGradient(0, 0, 6, 0, 0, sz * 0.56 * pulse);
      g.addColorStop(0, "rgba(230, 56, 88, 0.58)");
      g.addColorStop(0.6, "rgba(130, 38, 168, 0.28)");
      g.addColorStop(1, "rgba(130, 38, 168, 0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, 0, sz * 0.56 * pulse, 0, Math.PI * 2); ctx.fill();

      ctx.strokeStyle = "rgba(255, 120, 148, 0.78)";
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(0, 0, sz * 0.42, 0, Math.PI * 2); ctx.stroke();
    } else {
      // Eerie midnight-blue shadow pool
      const g = ctx.createRadialGradient(0, 0, 4, 0, 0, sz * 0.46);
      g.addColorStop(0, "rgba(8, 10, 24, 0.72)");
      g.addColorStop(0.7, "rgba(16, 26, 56, 0.34)");
      g.addColorStop(1, "rgba(16, 26, 56, 0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, 0, sz * 0.46, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    // Backlit Tier Aura Halo behind the shadow beast
    if (tg.tier === "mighty") {
      const aura = ctx.createRadialGradient(0, 0, sz * 0.1, 0, 0, sz * 0.68);
      aura.addColorStop(0, "rgba(255, 224, 112, 0.52)");
      aura.addColorStop(0.55, "rgba(255, 152, 48, 0.22)");
      aura.addColorStop(1, "rgba(255, 152, 48, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath(); ctx.arc(0, 0, sz * 0.68, 0, Math.PI * 2); ctx.fill();
    } else if (tg.tier === "great") {
      const aura = ctx.createRadialGradient(0, 0, sz * 0.1, 0, 0, sz * 0.62);
      aura.addColorStop(0, "rgba(255, 78, 108, 0.42)");
      aura.addColorStop(0.6, "rgba(110, 42, 160, 0.18)");
      aura.addColorStop(1, "rgba(110, 42, 160, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath(); ctx.arc(0, 0, sz * 0.62, 0, Math.PI * 2); ctx.fill();
    }

    // Draw the crisp illustrated Shadow Beast sprite (flipped to face movement direction!)
    ctx.save();
    ctx.scale(tg.dir, 1);
    ctx.rotate(Math.sin(t * 3.0 + tg.phase) * 0.045);

    if (img && img.complete && img.naturalWidth > 0) {
      const aspect = img.naturalWidth / img.naturalHeight;
      const dw = aspect >= 1 ? sz : sz * aspect;
      const dh = aspect >= 1 ? sz / aspect : sz;

      // Tier glow drop shadow on silhouette
      if (tg.tier === "mighty") {
        ctx.shadowColor = "rgba(255, 214, 90, 0.95)";
        ctx.shadowBlur = 18;
      } else if (tg.tier === "great") {
        ctx.shadowColor = "rgba(245, 72, 108, 0.85)";
        ctx.shadowBlur = 14;
      } else {
        ctx.shadowColor = "rgba(28, 48, 110, 0.72)";
        ctx.shadowBlur = 9;
      }

      ctx.drawImage(img, -dw * 0.5, -dh * 0.5, dw, dh);

      // Hit-flash white overlay when shot
      if (tg.dying || tg.hitFlash > 0) {
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = alpha * 0.85;
        ctx.drawImage(img, -dw * 0.5, -dh * 0.5, dw, dh);
      }
    }
    ctx.restore();

    // Crackling Golden Lightning Arcs on Almighty/Mighty Shadow Beasts!
    if (tg.tier === "mighty" && !tg.dying) {
      ctx.strokeStyle = "rgba(255, 240, 155, 0.92)";
      ctx.lineWidth = 2.0;
      for (let b = 0; b < 2; b++) {
        const a0 = t * 4.5 + b * Math.PI + tg.phase;
        const r0 = sz * 0.34;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a0) * r0, Math.sin(a0) * r0);
        ctx.lineTo(Math.cos(a0 + 0.5) * r0 * 1.25, Math.sin(a0 + 0.5) * r0 * 1.25);
        ctx.lineTo(Math.cos(a0 + 1.1) * r0 * 0.95, Math.sin(a0 + 1.1) * r0 * 0.95);
        ctx.stroke();
      }
    }

    // Lock-on Target Bracket if locked
    if (this.lockedTarget && this.lockedTarget.id === tg.id && !tg.dying) {
      const rr = tg.radius * (1.02 + Math.sin(t * 14) * 0.06);
      ctx.strokeStyle = tg.tier === "mighty" ? "#ffd85e" : "#ff4d6d";
      ctx.lineWidth = 2.6;
      for (let k = 0; k < 4; k++) {
        const ang = k * Math.PI * 0.5 + Math.PI * 0.25;
        ctx.beginPath();
        ctx.arc(0, 0, rr, ang - 0.28, ang + 0.28);
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  _drawScopeOverlay(ctx, w, h, t) {
    const cx = w * 0.5;
    const cy = h * 0.5;
    const scopeR = Math.min(w, h) * (this.zoomed ? 0.44 : 0.46);

    // Dark vignette outside the sniper lens
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, w, h);
    ctx.arc(cx, cy, scopeR, 0, Math.PI * 2, true);
    ctx.fillStyle = this.zoomed ? "rgba(4, 6, 12, 0.88)" : "rgba(4, 6, 12, 0.62)";
    ctx.fill("evenodd");

    // Ornate metallic scope bezel
    ctx.strokeStyle = this.lockedTarget
      ? (this.lockedTarget.tier === "mighty" ? "#ffd85e" : "#ff4d6d")
      : "rgba(195, 218, 245, 0.52)";
    ctx.lineWidth = this.lockedTarget ? 3.2 : 2.2;
    ctx.beginPath();
    ctx.arc(cx, cy, scopeR, 0, Math.PI * 2);
    ctx.stroke();

    // Inner rangefinder ticks & mil-dot crosshairs
    ctx.strokeStyle = "rgba(215, 235, 255, 0.36)";
    ctx.lineWidth = 1.2;
    const gap = 22;
    ctx.beginPath();
    ctx.moveTo(cx - scopeR + 10, cy); ctx.lineTo(cx - gap, cy);
    ctx.moveTo(cx + gap, cy);         ctx.lineTo(cx + scopeR - 10, cy);
    ctx.moveTo(cx, cy - scopeR + 10); ctx.lineTo(cx, cy - gap);
    ctx.moveTo(cx, cy + gap);         ctx.lineTo(cx, cy + scopeR - 10);
    ctx.stroke();

    for (let step = 1; step <= 3; step++) {
      const d = gap + step * 24;
      if (d < scopeR - 14) {
        ctx.beginPath();
        ctx.moveTo(cx - d, cy - 5); ctx.lineTo(cx - d, cy + 5);
        ctx.moveTo(cx + d, cy - 5); ctx.lineTo(cx + d, cy + 5);
        ctx.moveTo(cx - 5, cy - d); ctx.lineTo(cx + 5, cy - d);
        ctx.moveTo(cx - 5, cy + d); ctx.lineTo(cx + 5, cy + d);
        ctx.stroke();
      }
    }

    // Center reticle dot & lock ring
    const lockCol = this.lockedTarget
      ? (this.lockedTarget.tier === "mighty" ? "#ffd85e" : "#ff4d6d")
      : "#7ee8ff";
    ctx.strokeStyle = lockCol;
    ctx.lineWidth = this.lockedTarget ? 2.4 : 1.6;
    ctx.beginPath();
    ctx.arc(cx, cy, this.lockedTarget ? 18 + Math.sin(t * 16) * 2 : 16, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = lockCol;
    ctx.beginPath();
    ctx.arc(cx, cy, 3.2, 0, Math.PI * 2);
    ctx.fill();

    // Reload progress arc right around reticle
    if (this.reloadTimer > 0) {
      const pct = 1 - this.reloadTimer / this.reloadDur;
      ctx.strokeStyle = "#ffd966";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, 26, -Math.PI * 0.5, -Math.PI * 0.5 + pct * Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }
}
