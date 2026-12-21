// Aegis Cross — 60-second Sniper Hunting Grounds Canvas Engine (Touch-First)
import { GUARDIAN_MAP, GUARDIAN_TYPES, RARITY_INFO, rollGuardianType } from "./data.js";
import { audio } from "./audio.js";
import { t } from "./i18n.js";

export class HuntEngine {
  constructor(canvas, opts) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.ground = opts.ground;
    this.isGolden = !!opts.isGolden;
    this.lang = opts.lang || "en";
    this.onCapture = opts.onCapture;
    this.onFinish = opts.onFinish;
    this.onHudUpdate = opts.onHudUpdate;

    this.worldW = 1480;
    this.worldH = 820;
    this.camX = this.worldW * 0.5;
    this.camY = this.worldH * 0.52;
    this.targetCamX = this.camX;
    this.targetCamY = this.camY;

    this.timeLeft = 60.0;
    this.running = false;
    this.raf = null;
    this.lastTs = 0;

    this.targets = [];
    this.particles = [];
    this.captured = [];
    this.recoil = 0;
    this.flash = 0;
    this.shotsFired = 0;
    this.cooldown = 0;
    this.banner = null;

    this.bgImg = new Image();
    this.bgImg.src = this.ground.bg + "?v=1.0.0";

    this.dragging = false;
    this.dragId = null;
    this.lastPx = 0;
    this.lastPy = 0;
    this.movedDist = 0;

    this._bindEvents();
  }

  _bindEvents() {
    this._onDown = (e) => {
      if (!this.running) return;
      e.preventDefault();
      audio.ensure();
      this.dragging = true;
      this.dragId = e.pointerId;
      this.lastPx = e.clientX;
      this.lastPy = e.clientY;
      this.movedDist = 0;
      try { this.canvas.setPointerCapture(e.pointerId); } catch {}
    };
    this._onMove = (e) => {
      if (!this.dragging || e.pointerId !== this.dragId) return;
      e.preventDefault();
      const dx = e.clientX - this.lastPx;
      const dy = e.clientY - this.lastPy;
      this.lastPx = e.clientX;
      this.lastPy = e.clientY;
      this.movedDist += Math.hypot(dx, dy);
      // Dragging pans the sniper scope naturally
      const scale = 1.65;
      const halfW = (this.canvas.clientWidth || 390) * 0.5;
      const halfH = (this.canvas.clientHeight || 420) * 0.5;
      this.targetCamX = Math.max(halfW, Math.min(this.worldW - halfW, this.targetCamX - dx * scale));
      this.targetCamY = Math.max(halfH, Math.min(this.worldH - halfH, this.targetCamY - dy * scale));
    };
    this._onUp = (e) => {
      if (e.pointerId !== this.dragId) return;
      this.dragging = false;
      this.dragId = null;
      if (this.movedDist < 10 && this.running) {
        this.fire();
      }
    };
    this.canvas.addEventListener("pointerdown", this._onDown, { passive: false });
    this.canvas.addEventListener("pointermove", this._onMove, { passive: false });
    this.canvas.addEventListener("pointerup", this._onUp);
    this.canvas.addEventListener("pointercancel", this._onUp);
  }

  destroy() {
    this.running = false;
    if (this.raf) cancelAnimationFrame(this.raf);
    this.canvas.removeEventListener("pointerdown", this._onDown);
    this.canvas.removeEventListener("pointermove", this._onMove);
    this.canvas.removeEventListener("pointerup", this._onUp);
    this.canvas.removeEventListener("pointercancel", this._onUp);
  }

  start() {
    this.running = true;
    this.timeLeft = 60.0;
    this.captured = [];
    this.targets = [];
    this.particles = [];
    this._spawnInitial();
    this.lastTs = performance.now();
    audio.playMusic("hunt");
    this._tick(this.lastTs);
  }

  _spawnInitial() {
    for (let i = 0; i < 8; i++) this._spawnTarget(true);
  }

  _spawnTarget(randomX = false) {
    // Roll silhouette tier: Normal, Rare (Glowing Cyan), Mighty (Golden)
    const r = Math.random();
    let tier = "common";
    if (this.isGolden) {
      tier = r < 0.42 ? "mighty" : (r < 0.88 ? "rare" : "common");
    } else {
      tier = r < 0.14 ? "mighty" : (r < 0.46 ? "rare" : "common");
    }
    const pool = this.ground.pool[tier] || this.ground.pool.common;
    const gid = pool[Math.floor(Math.random() * pool.length)];
    const dir = Math.random() < 0.5 ? 1 : -1;
    const depth = 0.72 + Math.random() * 0.48; // depth scale
    const speedBase = tier === "mighty" ? 130 : (tier === "rare" ? 96 : 68);
    const x = randomX ? (190 + Math.random() * (this.worldW - 380)) : (dir > 0 ? 120 : this.worldW - 120);
    const y = 320 + Math.random() * 340;
    const shape = ["beast", "wing", "knight", "spirit"][Math.floor(Math.random() * 4)];
    this.targets.push({
      id: Math.random().toString(36).slice(2, 9),
      gid, tier, shape, x, y,
      vx: dir * speedBase * (0.85 + Math.random() * 0.35),
      bobPhase: Math.random() * Math.PI * 2,
      depth,
      radius: (tier === "mighty" ? 36 : 42) * depth,
      hp: 1,
      alive: true,
    });
  }

  // Called by FIRE button or quick tap
  fire() {
    if (!this.running || this.cooldown > 0) return;
    this.cooldown = 0.28;
    this.recoil = 1.0;
    this.flash = 1.0;
    this.shotsFired++;
    audio.sfx("shot");

    // Check closest target under crosshair (camX, camY)
    let hit = null;
    let bestD = Infinity;
    for (const tg of this.targets) {
      if (!tg.alive) continue;
      const d = Math.hypot(tg.x - this.camX, tg.y - this.camY);
      const hitRad = tg.radius * 1.38; // generous touch-friendly hitbox
      if (d <= hitRad && d < bestD) {
        bestD = d;
        hit = tg;
      }
    }

    if (hit) {
      hit.alive = false;
      const def = GUARDIAN_MAP[hit.gid];
      const card = {
        uid: "c_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 6),
        gid: hit.gid,
        type: rollGuardianType(hit.tier === "mighty" || this.isGolden),
        lv: 1,
        exp: 0,
        stones: { hp: 0, mp: 0, atk: 0, def: 0, agi: 0, wis: 0 },
        locked: def.r >= 4,
        obtainedAt: Date.now(),
      };
      this.captured.push(card);
      this._spawnBurst(hit.x, hit.y, hit.tier === "mighty" ? "#ffd86b" : hit.tier === "rare" ? "#5eead4" : "#f8fafc");
      audio.sfx(def.r >= 5 ? "legendary" : "capture");
      this.banner = {
        card, def,
        timer: 2.1,
      };
      if (this.onCapture) this.onCapture(card, def, hit.tier);
      setTimeout(() => { if (this.running) this._spawnTarget(false); }, 650);
    } else {
      this._spawnBurst(this.camX, this.camY, "#94a3b8", 8);
      audio.sfx("miss");
    }
    this._emitHud();
  }

  // Helper for automated QA & accessibility: snap scope onto a live target
  snapToNearest() {
    const alive = this.targets.filter(t => t.alive);
    if (!alive.length) return false;
    const t0 = alive[0];
    const halfW = (this.canvas.clientWidth || 390) * 0.5;
    const halfH = (this.canvas.clientHeight || 420) * 0.5;
    this.targetCamX = this.camX = Math.max(halfW, Math.min(this.worldW - halfW, t0.x));
    this.targetCamY = this.camY = Math.max(halfH, Math.min(this.worldH - halfH, t0.y));
    return true;
  }

  finishNow() {
    if (!this.running) return;
    this.running = false;
    if (this.raf) cancelAnimationFrame(this.raf);
    audio.playMusic("hub");
    if (this.onFinish) this.onFinish(this.captured);
  }

  _spawnBurst(x, y, color, count = 18) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 50 + Math.random() * 190;
      this.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.55 + Math.random() * 0.35, max: 0.9, color, r: 2.5 + Math.random() * 4 });
    }
  }

  _emitHud() {
    if (this.onHudUpdate) {
      this.onHudUpdate({
        timeLeft: Math.max(0, this.timeLeft),
        captured: this.captured.length,
        locked: this._isAimedAtTarget(),
      });
    }
  }

  _isAimedAtTarget() {
    for (const tg of this.targets) {
      if (!tg.alive) continue;
      if (Math.hypot(tg.x - this.camX, tg.y - this.camY) <= tg.radius * 1.38) return tg.tier;
    }
    return null;
  }

  _tick(ts) {
    if (!this.running) return;
    const dt = Math.min(0.05, (ts - this.lastTs) / 1000);
    this.lastTs = ts;

    this.timeLeft -= dt;
    if (this.cooldown > 0) this.cooldown = Math.max(0, this.cooldown - dt);
    if (this.recoil > 0) this.recoil = Math.max(0, this.recoil - dt * 5.5);
    if (this.flash > 0) this.flash = Math.max(0, this.flash - dt * 8.0);
    if (this.banner) {
      this.banner.timer -= dt;
      if (this.banner.timer <= 0) this.banner = null;
    }

    // Smooth camera glide
    this.camX += (this.targetCamX - this.camX) * Math.min(1, dt * 14);
    this.camY += (this.targetCamY - this.camY) * Math.min(1, dt * 14);

    // Move targets
    let aliveCount = 0;
    for (const tg of this.targets) {
      if (!tg.alive) continue;
      aliveCount++;
      tg.x += tg.vx * dt;
      tg.bobPhase += dt * 4.2;
      if (tg.x < 100) { tg.x = 100; tg.vx = Math.abs(tg.vx); }
      if (tg.x > this.worldW - 100) { tg.x = this.worldW - 100; tg.vx = -Math.abs(tg.vx); }
    }
    if (aliveCount < 7 && Math.random() < dt * 2.2) this._spawnTarget(false);

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    this._render();
    this._emitHud();

    if (this.timeLeft <= 0) {
      this.finishNow();
      return;
    }
    this.raf = requestAnimationFrame((n) => this._tick(n));
  }

  _drawSilhouette(ctx, tg, sx, sy) {
    const bob = Math.sin(tg.bobPhase) * 6;
    const sc = tg.depth;
    ctx.save();
    ctx.translate(sx, sy + bob);
    ctx.scale(tg.vx < 0 ? -sc : sc, sc);

    // Aura glow for Rare (cyan) & Mighty (golden)
    if (tg.tier === "mighty") {
      ctx.shadowColor = "#ffd54f";
      ctx.shadowBlur = 24;
      ctx.fillStyle = "rgba(255, 213, 79, 0.92)";
    } else if (tg.tier === "rare") {
      ctx.shadowColor = "#38bdf8";
      ctx.shadowBlur = 20;
      ctx.fillStyle = "rgba(56, 189, 248, 0.88)";
    } else {
      ctx.shadowColor = "rgba(0,0,0,0.65)";
      ctx.shadowBlur = 10;
      ctx.fillStyle = "rgba(18, 16, 26, 0.88)";
    }

    ctx.beginPath();
    if (tg.shape === "wing") {
      // Soaring winged Guardian silhouette
      ctx.moveTo(0, -10);
      ctx.quadraticCurveTo(-34, -36, -42, -4);
      ctx.quadraticCurveTo(-20, 6, -8, 8);
      ctx.lineTo(0, 24);
      ctx.lineTo(10, 8);
      ctx.quadraticCurveTo(26, 4, 42, -6);
      ctx.quadraticCurveTo(32, -36, 0, -10);
    } else if (tg.shape === "knight") {
      // Cloaked knight silhouette
      ctx.arc(0, -24, 11, 0, Math.PI * 2);
      ctx.moveTo(-16, -12);
      ctx.lineTo(16, -12);
      ctx.lineTo(24, 28);
      ctx.lineTo(-22, 28);
      ctx.closePath();
    } else if (tg.shape === "spirit") {
      // Floating mystic silhouette
      ctx.arc(0, -14, 18, 0, Math.PI * 2);
      ctx.moveTo(-18, -10);
      ctx.quadraticCurveTo(0, 34, 18, -10);
    } else {
      // Bounding beast silhouette
      ctx.ellipse(0, 2, 28, 16, 0, 0, Math.PI * 2);
      ctx.arc(22, -12, 11, 0, Math.PI * 2);
      ctx.rect(-24, 12, 9, 18);
      ctx.rect(12, 12, 9, 18);
    }
    ctx.fill();

    // Glowing eyes inside silhouette
    ctx.shadowBlur = 0;
    ctx.fillStyle = tg.tier === "mighty" ? "#fffbeb" : tg.tier === "rare" ? "#e0f2fe" : "#facc15";
    ctx.beginPath();
    ctx.arc(tg.shape === "beast" ? 25 : 4, tg.shape === "knight" ? -25 : -14, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  _render() {
    const canvas = this.canvas;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const cw = canvas.clientWidth || 390;
    const ch = canvas.clientHeight || 520;
    if (canvas.width !== Math.round(cw * dpr) || canvas.height !== Math.round(ch * dpr)) {
      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);
    }
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(dpr, dpr);

    const recoilY = -this.recoil * 14;
    const viewX = this.camX - cw * 0.5;
    const viewY = this.camY - ch * 0.5 + recoilY;

    // Background panorama
    ctx.fillStyle = "#090a10";
    ctx.fillRect(0, 0, cw, ch);
    if (this.bgImg.complete && this.bgImg.naturalWidth) {
      ctx.drawImage(this.bgImg, -viewX, -viewY, this.worldW, this.worldH);
    }

    // Draw moving beast silhouettes
    for (const tg of this.targets) {
      if (!tg.alive) continue;
      const sx = tg.x - viewX;
      const sy = tg.y - viewY;
      if (sx < -80 || sx > cw + 80 || sy < -80 || sy > ch + 80) continue;
      this._drawSilhouette(ctx, tg, sx, sy);
    }

    // Particles
    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.max);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x - viewX, p.y - viewY, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Sniper scope vignette + ornate gold-rune reticle
    const cx = cw * 0.5;
    const cy = ch * 0.5;
    const scopeR = Math.min(cw, ch) * 0.43;

    const grad = ctx.createRadialGradient(cx, cy, scopeR * 0.78, cx, cy, Math.max(cw, ch) * 0.78);
    grad.addColorStop(0, "rgba(0,0,0,0)");
    grad.addColorStop(0.62, "rgba(6,7,12,0.38)");
    grad.addColorStop(1, "rgba(5,6,10,0.92)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, cw, ch);

    const lockedTier = this._isAimedAtTarget();
    const ringCol = lockedTier === "mighty" ? "#ffd54f" : lockedTier === "rare" ? "#38bdf8" : lockedTier ? "#4ade80" : "rgba(232, 200, 122, 0.85)";

    ctx.strokeStyle = ringCol;
    ctx.lineWidth = lockedTier ? 2.8 : 1.8;
    ctx.beginPath();
    ctx.arc(cx, cy, scopeR, 0, Math.PI * 2);
    ctx.stroke();

    // Inner lock-on circle
    ctx.lineWidth = lockedTier ? 2.4 : 1.3;
    ctx.beginPath();
    ctx.arc(cx, cy, lockedTier ? 26 : 32, 0, Math.PI * 2);
    ctx.stroke();

    // Crosshair hairlines
    ctx.beginPath();
    ctx.moveTo(cx - scopeR, cy); ctx.lineTo(cx - 14, cy);
    ctx.moveTo(cx + 14, cy); ctx.lineTo(cx + scopeR, cy);
    ctx.moveTo(cx, cy - scopeR); ctx.lineTo(cx, cy - 14);
    ctx.moveTo(cx, cy + 14); ctx.lineTo(cx, cy + scopeR);
    ctx.stroke();

    // Center dot
    ctx.fillStyle = lockedTier ? "#ef4444" : "#fde68a";
    ctx.beginPath();
    ctx.arc(cx, cy, 3.2, 0, Math.PI * 2);
    ctx.fill();

    // Mini radar strip showing silhouettes left/right of scope
    const radW = Math.min(200, cw - 60);
    const radX = (cw - radW) * 0.5;
    const radY = 14;
    ctx.fillStyle = "rgba(10,12,20,0.68)";
    ctx.fillRect(radX, radY, radW, 8);
    ctx.strokeStyle = "rgba(232,200,122,0.45)";
    ctx.lineWidth = 1;
    ctx.strokeRect(radX, radY, radW, 8);
    for (const tg of this.targets) {
      if (!tg.alive) continue;
      const rx = radX + (tg.x / this.worldW) * radW;
      ctx.fillStyle = tg.tier === "mighty" ? "#ffd54f" : tg.tier === "rare" ? "#38bdf8" : "#cbd5e1";
      ctx.fillRect(rx - 2, radY + 1, 4, 6);
    }
    const camRx = radX + (this.camX / this.worldW) * radW;
    ctx.fillStyle = "#ef4444";
    ctx.fillRect(camRx - 1.5, radY - 2, 3, 12);

    // Muzzle flash
    if (this.flash > 0) {
      ctx.fillStyle = `rgba(255, 240, 190, ${this.flash * 0.32})`;
      ctx.fillRect(0, 0, cw, ch);
    }

    // Floating capture toast inside canvas
    if (this.banner) {
      const { def, card } = this.banner;
      const rInfo = RARITY_INFO[def.r];
      const name = this.lang === "ja" ? def.ja : def.en;
      const typeName = this.lang === "ja" ? GUARDIAN_TYPES[card.type].ja : GUARDIAN_TYPES[card.type].en;
      const bw = Math.min(cw - 24, 300);
      const bx = (cw - bw) * 0.5;
      const by = ch - 78;
      ctx.fillStyle = "rgba(12, 10, 20, 0.88)";
      ctx.fillRect(bx, by, bw, 56);
      ctx.strokeStyle = def.r >= 5 ? "#ffd54f" : def.r === 4 ? "#f43f5e" : "#eab308";
      ctx.lineWidth = 2;
      ctx.strokeRect(bx, by, bw, 56);
      ctx.fillStyle = def.r >= 5 ? "#fde047" : "#f8fafc";
      ctx.font = "700 13px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`${rInfo.stars}  ${name}`, cw * 0.5, by + 23);
      ctx.fillStyle = "#cbd5e1";
      ctx.font = "500 11px system-ui, sans-serif";
      ctx.fillText(`${t(this.lang, "captured")} • ${typeName}`, cw * 0.5, by + 43);
    }

    ctx.restore();
  }
}
