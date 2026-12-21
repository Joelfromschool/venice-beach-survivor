// Aegis Cross v2.0.0 — Authentic Guardian Cross Full-Screen Sniper Hunting Engine
import { GUARDIAN_MAP, rollGuardianType } from "./data.js";
import { audio } from "./audio.js";

const WORLD_W = 1680;
const WORLD_H = 980;
const ARCHETYPES = ["quadruped", "winged", "knight", "spirit"];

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
    this.bgImg.src = ground.bg + "?v=2.0.0";

    this.dragging = false;
    this.dragStartX = 0;
    this.dragStartY = 0;
    this.lastPointerX = 0;
    this.lastPointerY = 0;

    this._initAmbients();
    this._bindEvents();
  }

  _initAmbients() {
    for (let i = 0; i < 28; i++) {
      this.ambients.push({
        x: Math.random() * WORLD_W,
        y: Math.random() * WORLD_H,
        vx: (Math.random() - 0.3) * 18,
        vy: (Math.random() - 0.5) * 10,
        r: 1.5 + Math.random() * 2.5,
        a: 0.25 + Math.random() * 0.45,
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
      this.dragStartX = pt.clientX;
      this.dragStartY = pt.clientY;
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
      const sens = this.zoomed ? 1.15 : 1.75;
      this.camX -= dx * sens;
      this.camY -= dy * sens;
      this.velX = -dx * sens * 14;
      this.velY = -dy * sens * 14;
      this._clampCam();
    };
    this._onUp = () => {
      this.dragging = false;
    };
    c.addEventListener("pointerdown", this._onDown, { passive: false });
    window.addEventListener("pointermove", this._onMove, { passive: false });
    window.addEventListener("pointerup", this._onUp);
    window.addEventListener("pointercancel", this._onUp);
  }

  _clampCam() {
    const marginX = 210;
    const marginY = 170;
    this.camX = Math.max(marginX, Math.min(WORLD_W - marginX, this.camX));
    this.camY = Math.max(marginY, Math.min(WORLD_H - marginY, this.camY));
  }

  start() {
    this.running = true;
    this.resize();
    // Spawn initial wave of 6 silhouettes across the hunting plain
    for (let i = 0; i < 6; i++) this._spawnTarget(true);
    this.lastT = performance.now();
    audio.playMusic("hunt");
    const loop = (now) => {
      if (!this.running) return;
      const dt = Math.min(0.05, (now - this.lastT) / 1000);
      this.lastT = now;
      this._update(dt, now / 1000);
      this._draw(now / 1000);
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const rect = this.canvas.getBoundingClientRect();
    const w = Math.max(300, Math.round(rect.width));
    const h = Math.max(300, Math.round(rect.height));
    if (this.canvas.width !== w * dpr || this.canvas.height !== h * dpr) {
      this.canvas.width = w * dpr;
      this.canvas.height = h * dpr;
    }
    this.viewW = w;
    this.viewH = h;
    this.dpr = dpr;
  }

  toggleZoom() {
    if (!this.running) return;
    this.zoomed = !this.zoomed;
    audio.sfx("tap");
    this._emitHud();
  }

  fire() {
    if (!this.running || this.reloadTimer > 0) return null;
    this.reloadTimer = this.reloadDur;
    this.recoil = 1.0;
    this.muzzleFlash = 1.0;
    audio.sfx("shot");

    // Check hit against silhouettes near reticle center
    const sway = this._getSway(performance.now() / 1000);
    const aimX = this.camX + sway.x;
    const aimY = this.camY + sway.y;

    let hit = null;
    let bestD = Infinity;
    for (const t of this.targets) {
      const dx = t.x - aimX;
      const dy = t.y - aimY;
      const d = Math.hypot(dx, dy);
      const hitR = t.radius * (this.zoomed ? 1.25 : 1.18);
      if (d <= hitR && d < bestD) {
        bestD = d;
        hit = t;
      }
    }

    if (hit) {
      this.targets = this.targets.filter(t => t.id !== hit.id);
      this.streak++;
      this.hitStop = 0.055;
      const card = this._rollCapturedCard(hit.tier);
      this.captured.push(card);
      audio.sfx(hit.tier === "golden" ? "captureGold" : "capture");

      // Burst particles
      const col = hit.tier === "golden" ? "#ffd859" : hit.tier === "great" ? "#67e8ff" : "#b8d4ff";
      for (let i = 0; i < 24; i++) {
        const ang = (Math.PI * 2 * i) / 24 + Math.random() * 0.2;
        const spd = 70 + Math.random() * 190;
        this.particles.push({
          x: hit.x, y: hit.y,
          vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
          life: 0.45 + Math.random() * 0.35, maxLife: 0.8,
          r: 2.5 + Math.random() * 3.5, col
        });
      }
      const def = GUARDIAN_MAP[card.gid];
      const stars = "★".repeat(def.r);
      this.floats.push({
        x: hit.x, y: hit.y - 16,
        text: hit.tier === "golden" ? `MIGHTY ${stars}` : hit.tier === "great" ? `RARE ${stars}` : `CAPTURED ${stars}`,
        col, life: 1.15, maxLife: 1.15
      });

      if (this.onCatch) this.onCatch(card, hit.tier);
      this._emitHud();
      return card;
    } else {
      this.streak = 0;
      // Dust puff at aim point
      for (let i = 0; i < 8; i++) {
        const ang = Math.random() * Math.PI * 2;
        this.particles.push({
          x: aimX, y: aimY,
          vx: Math.cos(ang) * 45, vy: Math.sin(ang) * 45,
          life: 0.32, maxLife: 0.32, r: 2.2, col: "#d5cbb8"
        });
      }
      this._emitHud();
      return null;
    }
  }

  _rollCapturedCard(tier) {
    const pool = this.ground.pool;
    let bucket = pool.common;
    const r = Math.random();
    if (tier === "golden") {
      bucket = pool.mighty;
    } else if (tier === "great") {
      bucket = (this.isGold && r < 0.48) || r < 0.28 ? pool.mighty : pool.rare;
    } else {
      bucket = this.isGold ? (r < 0.30 ? pool.mighty : pool.rare) : (r < 0.22 ? pool.rare : pool.common);
    }
    const gid = bucket[Math.floor(Math.random() * bucket.length)];
    const type = rollGuardianType(tier === "golden" || this.isGold);
    return {
      uid: "c_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 7),
      gid,
      type,
      lv: 1,
      exp: 0,
      stones: { hp: 0, mp: 0, atk: 0, def: 0, agi: 0, wis: 0 },
      tier,
    };
  }

  _spawnTarget(initial = false) {
    // Roll tier
    let tier = "normal";
    const r = Math.random();
    const goldChance = this.isGold ? 0.34 : (this.bonusTime ? 0.22 : 0.11);
    const greatChance = this.isGold ? 0.78 : (this.bonusTime ? 0.56 : 0.36);
    if (r < goldChance) tier = "golden";
    else if (r < greatChance) tier = "great";

    const arch = ARCHETYPES[Math.floor(Math.random() * ARCHETYPES.length)];
    const depth = 0.78 + Math.random() * 0.42; // parallax depth scale
    const speedBase = tier === "golden" ? 168 : tier === "great" ? 118 : 78;
    const speed = speedBase * (0.85 + Math.random() * 0.35);

    // Spawn near edges or scattered if initial
    let x, y;
    if (initial) {
      x = 240 + Math.random() * (WORLD_W - 480);
      y = 200 + Math.random() * (WORLD_H - 400);
    } else {
      const side = Math.floor(Math.random() * 4);
      if (side === 0) { x = 140; y = 180 + Math.random() * (WORLD_H - 360); }
      else if (side === 1) { x = WORLD_W - 140; y = 180 + Math.random() * (WORLD_H - 360); }
      else if (side === 2) { x = 180 + Math.random() * (WORLD_W - 360); y = 140; }
      else { x = 180 + Math.random() * (WORLD_W - 360); y = WORLD_H - 140; }
    }
    const ang = Math.atan2(WORLD_H * 0.5 - y + (Math.random() - 0.5) * 420, WORLD_W * 0.5 - x + (Math.random() - 0.5) * 640);

    this.targets.push({
      id: this.nextId++,
      x, y,
      vx: Math.cos(ang) * speed,
      vy: Math.sin(ang) * speed,
      speed,
      tier,
      arch,
      depth,
      radius: (tier === "golden" ? 36 : 42) * depth,
      phase: Math.random() * Math.PI * 2,
      turnTimer: 1.5 + Math.random() * 2.5,
      life: 14 + Math.random() * 8,
    });
  }

  _getSway(t) {
    if (!this.zoomed) return { x: 0, y: 0 };
    return {
      x: Math.sin(t * 2.1) * 7 + Math.cos(t * 3.7) * 3,
      y: Math.cos(t * 1.8) * 6 + Math.sin(t * 4.1) * 2.5,
    };
  }

  _update(dt, t) {
    if (this.hitStop > 0) {
      this.hitStop -= dt;
      return;
    }

    this.timeLeft = Math.max(0, this.timeLeft - dt);
    if (this.timeLeft <= 0) {
      this.finish();
      return;
    }

    this.bonusTime = this.timeLeft <= 15 || this.streak >= 4;
    if (this.reloadTimer > 0) this.reloadTimer = Math.max(0, this.reloadTimer - dt);
    if (this.recoil > 0) this.recoil = Math.max(0, this.recoil - dt * 5.5);
    if (this.muzzleFlash > 0) this.muzzleFlash = Math.max(0, this.muzzleFlash - dt * 9);

    // Smooth zoom interpolation
    const targetZoom = this.zoomed ? 1.62 : 1.0;
    this.zoomScale += (targetZoom - this.zoomScale) * Math.min(1, dt * 10);

    // Camera inertia when not dragging
    if (!this.dragging) {
      this.camX += this.velX * dt;
      this.camY += this.velY * dt;
      this.velX *= Math.pow(0.06, dt);
      this.velY *= Math.pow(0.06, dt);
      this._clampCam();
    }

    // Maintain 6–8 active silhouettes
    const desired = this.bonusTime ? 8 : 6;
    if (this.targets.length < desired && Math.random() < dt * 2.6) {
      this._spawnTarget(false);
    }

    // Move targets
    for (const tg of this.targets) {
      tg.phase += dt * (tg.tier === "golden" ? 13 : 9);
      tg.turnTimer -= dt;
      tg.life -= dt;
      if (tg.turnTimer <= 0) {
        tg.turnTimer = 1.6 + Math.random() * 2.4;
        const curAng = Math.atan2(tg.vy, tg.vx);
        const newAng = curAng + (Math.random() - 0.5) * 1.1;
        tg.vx = Math.cos(newAng) * tg.speed;
        tg.vy = Math.sin(newAng) * tg.speed;
      }
      tg.x += tg.vx * dt;
      tg.y += tg.vy * dt;

      // Soft bounce off outer borders
      if (tg.x < 120) { tg.x = 120; tg.vx = Math.abs(tg.vx); }
      if (tg.x > WORLD_W - 120) { tg.x = WORLD_W - 120; tg.vx = -Math.abs(tg.vx); }
      if (tg.y < 120) { tg.y = 120; tg.vy = Math.abs(tg.vy); }
      if (tg.y > WORLD_H - 120) { tg.y = WORLD_H - 120; tg.vy = -Math.abs(tg.vy); }

      // Trail dust / sparkle
      if (Math.random() < dt * (tg.tier === "golden" ? 14 : 4)) {
        this.particles.push({
          x: tg.x - tg.vx * 0.06,
          y: tg.y + 12 * tg.depth,
          vx: (Math.random() - 0.5) * 16,
          vy: -8 - Math.random() * 14,
          life: 0.45, maxLife: 0.45,
          r: tg.tier === "golden" ? 3.2 : 2.2,
          col: tg.tier === "golden" ? "#ffe066" : tg.tier === "great" ? "#7ce7ff" : "rgba(210,198,176,0.65)"
        });
      }
    }
    this.targets = this.targets.filter(tg => tg.life > 0);

    // Check reticle lock-on
    const sway = this._getSway(t);
    const aimX = this.camX + sway.x;
    const aimY = this.camY + sway.y;
    let locked = null;
    for (const tg of this.targets) {
      if (Math.hypot(tg.x - aimX, tg.y - aimY) <= tg.radius * 1.18) {
        locked = tg;
        break;
      }
    }
    this.lockedTarget = locked;
    if (locked && locked.id !== this.lastLockedId) {
      this.lastLockedId = locked.id;
      audio.sfx("lockon");
    } else if (!locked) {
      this.lastLockedId = null;
    }

    // Update particles & floating text
    for (const p of this.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
    }
    this.particles = this.particles.filter(p => p.life > 0);

    for (const f of this.floats) {
      f.y -= 36 * dt;
      f.life -= dt;
    }
    this.floats = this.floats.filter(f => f.life > 0);

    // Ambients
    for (const a of this.ambients) {
      a.x = (a.x + a.vx * dt + WORLD_W) % WORLD_W;
      a.y = (a.y + a.vy * dt + WORLD_H) % WORLD_H;
    }

    this._emitHud();
  }

  _emitHud() {
    if (this.onHudUpdate) {
      this.onHudUpdate({
        timeLeft: this.timeLeft,
        caught: this.captured.length,
        bonusTime: this.bonusTime,
        zoomed: this.zoomed,
        reloading: this.reloadTimer > 0,
        reloadPct: this.reloadTimer > 0 ? 1 - this.reloadTimer / this.reloadDur : 1,
        locked: !!this.lockedTarget,
        lockedTier: this.lockedTarget ? this.lockedTarget.tier : null,
      });
    }
  }

  _draw(t) {
    const ctx = this.ctx;
    const dpr = this.dpr || 1;
    const w = this.viewW;
    const h = this.viewH;
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    const sway = this._getSway(t);
    const recoilY = this.recoil * 16;
    const scale = this.zoomScale * Math.max(w / 760, h / 680, 0.92);

    // World space transform
    ctx.save();
    ctx.translate(w * 0.5, h * 0.5 + recoilY);
    ctx.scale(scale, scale);
    ctx.translate(-(this.camX + sway.x), -(this.camY + sway.y));

    // Draw 2D illustrated aerial terrain map
    if (this.bgReady) {
      ctx.drawImage(this.bgImg, 0, 0, WORLD_W, WORLD_H);
    } else {
      ctx.fillStyle = "#263325";
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);
    }

    // Subtle atmospheric particles (embers / snow / mist)
    const ambCol = this.ground.id === "caldera" ? "#ff944d" : this.ground.id === "frost" ? "#eef7ff" : "#fff7d6";
    ctx.fillStyle = ambCol;
    for (const a of this.ambients) {
      ctx.globalAlpha = a.a;
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Draw animated dark silhouettes sorted by Y
    const sorted = [...this.targets].sort((a, b) => a.y - b.y);
    for (const tg of sorted) {
      this._drawSilhouette(ctx, tg, t);
    }

    // Draw hit/dust particles
    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.col;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Draw floating capture banners
    for (const f of this.floats) {
      ctx.globalAlpha = Math.min(1, f.life / 0.35);
      ctx.font = "900 18px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.lineWidth = 4;
      ctx.strokeStyle = "rgba(8,10,18,0.9)";
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.col;
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;

    ctx.restore(); // end world space

    // Draw Authentic Guardian Cross Mechanical Sniper Scope Overlay
    this._drawScopeOverlay(ctx, w, h, t, sway, scale);

    // Muzzle flash
    if (this.muzzleFlash > 0) {
      ctx.fillStyle = `rgba(255, 245, 210, ${this.muzzleFlash * 0.28})`;
      ctx.fillRect(0, 0, w, h);
    }

    ctx.restore();
  }

  _drawSilhouette(ctx, tg, t) {
    ctx.save();
    ctx.translate(tg.x, tg.y);
    const dir = tg.vx >= 0 ? 1 : -1;
    const sc = tg.depth * 1.05;
    ctx.scale(dir * sc, sc);

    // Ground contact shadow
    ctx.fillStyle = "rgba(0,0,0,0.34)";
    ctx.beginPath();
    ctx.ellipse(0, tg.arch === "winged" ? 28 : 20, 26, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // Silhouette aura & fill (faithful to Guardian Cross dark indigo beast + glowing rim)
    const isGold = tg.tier === "golden";
    const isGreat = tg.tier === "great";
    ctx.shadowBlur = isGold ? 18 : isGreat ? 13 : 6;
    ctx.shadowColor = isGold ? "#ffd54a" : isGreat ? "#5ce1ff" : "#3a4cff";
    ctx.fillStyle = isGold ? "#3b2606" : "#0b0e22";
    ctx.strokeStyle = isGold ? "#ffe37a" : isGreat ? "#6de6ff" : "#3948a8";
    ctx.lineWidth = isGold ? 2.6 : 1.8;

    const p = tg.phase;
    if (tg.arch === "quadruped") {
      // Galloping 4-legged beast (wolf / panther / kirin)
      const stride = Math.sin(p) * 10;
      const bob = Math.abs(Math.cos(p)) * -4;
      ctx.translate(0, bob);
      ctx.beginPath();
      // Torso + spiked mane
      ctx.moveTo(-22, 0);
      ctx.quadraticCurveTo(-14, -18, 4, -14);
      ctx.lineTo(14, -22); // ears
      ctx.lineTo(24, -10); // snout
      ctx.lineTo(18, -2);
      ctx.lineTo(14, 6);
      // Front legs
      ctx.lineTo(18 + stride, 20);
      ctx.lineTo(11 + stride, 20);
      ctx.lineTo(7, 7);
      // Belly + back legs
      ctx.lineTo(-10, 7);
      ctx.lineTo(-14 - stride, 20);
      ctx.lineTo(-21 - stride, 20);
      ctx.lineTo(-19, 4);
      // Sweeping tail
      ctx.quadraticCurveTo(-36, -6 + Math.sin(p * 1.3) * 7, -28, -18);
      ctx.quadraticCurveTo(-24, -8, -22, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Glowing RED eyes (classic Guardian Cross!)
      ctx.shadowBlur = 8;
      ctx.shadowColor = "#ff2222";
      ctx.fillStyle = isGold ? "#fff4a8" : "#ff2c2c";
      ctx.beginPath();
      ctx.ellipse(16, -11, 3.2, 2.0, -0.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (tg.arch === "winged") {
      // Flapping dragon / phoenix / garuda
      const flap = Math.sin(p * 1.1) * 18;
      ctx.translate(0, -10 + Math.cos(p) * 5);
      ctx.beginPath();
      // Wings
      ctx.moveTo(-4, -4);
      ctx.quadraticCurveTo(-26, -26 - flap, -34, -4 - flap * 0.6);
      ctx.quadraticCurveTo(-18, 4, -6, 6);
      // Body & head
      ctx.lineTo(14, 2);
      ctx.lineTo(26, -10);
      ctx.lineTo(16, -14);
      ctx.lineTo(6, -6);
      // Second wing
      ctx.quadraticCurveTo(10, -28 + flap * 0.5, -10, -22 - flap * 0.7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.shadowBlur = 8;
      ctx.shadowColor = "#ff2222";
      ctx.fillStyle = isGold ? "#fff4a8" : "#ff2c2c";
      ctx.beginPath();
      ctx.arc(19, -10, 2.6, 0, Math.PI * 2);
      ctx.fill();
    } else if (tg.arch === "knight") {
      // Menacing horned armored Guardian silhouette with flowing jagged cloak & greatsword
      const stride = Math.sin(p) * 9;
      const swayC = Math.cos(p) * 6;
      ctx.beginPath();
      // Horned helm & crest
      ctx.moveTo(-4, -28);
      ctx.quadraticCurveTo(-16, -38, -20, -28);
      ctx.quadraticCurveTo(-12, -26, -9, -18);
      // Spiked shoulder pauldrons & flowing cloak
      ctx.lineTo(-24, -10);
      ctx.quadraticCurveTo(-28 + swayC, 8, -22 + swayC, 22);
      ctx.lineTo(-10 - stride * 0.6, 16);
      ctx.lineTo(-12 - stride, 26);
      ctx.lineTo(-4 - stride, 26);
      ctx.lineTo(0, 10);
      ctx.lineTo(5 + stride, 26);
      ctx.lineTo(13 + stride, 26);
      ctx.lineTo(11, 10);
      // Raised greatsword silhouette
      ctx.lineTo(26, -4);
      ctx.lineTo(32, -24);
      ctx.lineTo(24, -16);
      ctx.lineTo(18, -10);
      // Right horn
      ctx.lineTo(9, -18);
      ctx.quadraticCurveTo(12, -26, 20, -28);
      ctx.quadraticCurveTo(16, -38, 4, -28);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.shadowBlur = 9;
      ctx.shadowColor = "#ff2222";
      ctx.fillStyle = isGold ? "#fff4a8" : "#ff2c2c";
      ctx.beginPath();
      ctx.ellipse(-4, -21, 3.0, 1.8, 0.15, 0, Math.PI * 2);
      ctx.ellipse(4, -21, 3.0, 1.8, -0.15, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Spectral wraith / mystic spirit with jagged floating tendrils
      const bob = Math.sin(p * 0.85) * 6;
      const wave = Math.cos(p * 1.1) * 7;
      ctx.translate(0, bob - 6);
      ctx.beginPath();
      ctx.moveTo(0, -30);
      ctx.quadraticCurveTo(14, -22, 19, -8);
      ctx.quadraticCurveTo(26, 6, 14 + wave, 22);
      ctx.lineTo(5, 14);
      ctx.lineTo(0 - wave * 0.5, 28);
      ctx.lineTo(-6, 14);
      ctx.lineTo(-16 + wave, 22);
      ctx.quadraticCurveTo(-26, 6, -19, -8);
      ctx.quadraticCurveTo(-14, -22, 0, -30);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.shadowBlur = 9;
      ctx.shadowColor = "#ff2222";
      ctx.fillStyle = isGold ? "#fff4a8" : "#ff2c2c";
      ctx.beginPath();
      ctx.ellipse(-5, -12, 2.8, 1.8, 0.2, 0, Math.PI * 2);
      ctx.ellipse(5, -12, 2.8, 1.8, -0.2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  _drawScopeOverlay(ctx, w, h, t, sway, scale) {
    const cx = w * 0.5;
    const cy = h * 0.5;
    const radius = Math.min(w, h) * (this.zoomed ? 0.41 : 0.44);

    // Outer dark scope mask vignette
    ctx.save();
    ctx.fillStyle = this.zoomed ? "rgba(6, 9, 16, 0.72)" : "rgba(6, 9, 16, 0.42)";
    ctx.beginPath();
    ctx.rect(0, 0, w, h);
    ctx.arc(cx, cy, radius, 0, Math.PI * 2, true);
    ctx.fill("evenodd");

    // Outer metallic ring & graduated mechanical ticks (just like Guardian Cross!)
    ctx.strokeStyle = "rgba(220, 236, 250, 0.72)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();

    // Inner rangefinder ring
    const innerR = radius * 0.56;
    ctx.strokeStyle = "rgba(215, 232, 248, 0.52)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
    ctx.stroke();

    // Graduated compass ticks along outer ring
    const ticks = 72;
    ctx.strokeStyle = "rgba(220, 236, 250, 0.55)";
    for (let i = 0; i < ticks; i++) {
      const ang = (Math.PI * 2 * i) / ticks;
      const major = i % 9 === 0;
      const r0 = radius - (major ? 14 : 7);
      ctx.lineWidth = major ? 2 : 1;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0);
      ctx.lineTo(cx + Math.cos(ang) * (radius - 1), cy + Math.sin(ang) * (radius - 1));
      ctx.stroke();
    }

    // Fine crosshair hairlines
    ctx.strokeStyle = "rgba(225, 240, 255, 0.48)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx - radius, cy); ctx.lineTo(cx - 16, cy);
    ctx.moveTo(cx + 16, cy); ctx.lineTo(cx + radius, cy);
    ctx.moveTo(cx, cy - radius); ctx.lineTo(cx, cy - 16);
    ctx.moveTo(cx, cy + 16); ctx.lineTo(cx, cy + radius);
    ctx.stroke();

    // Reload progress arc around center if chambering next round
    if (this.reloadTimer > 0) {
      const pct = 1 - this.reloadTimer / this.reloadDur;
      ctx.strokeStyle = "#f7c95c";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(cx, cy, 26, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct);
      ctx.stroke();
    }

    // Classic Guardian Cross Glowing Cyan 4-Wedge Center Lock-On Reticle!
    const locked = !!this.lockedTarget;
    const pulse = locked ? 1 + Math.sin(t * 18) * 0.14 : 1;
    const gap = locked ? 5 : 10;
    const sz = locked ? 14 * pulse : 10;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.shadowBlur = locked ? 14 : 5;
    ctx.shadowColor = locked ? (this.lockedTarget.tier === "golden" ? "#ffd859" : "#38d9ff") : "#38d9ff";
    ctx.fillStyle = locked ? (this.lockedTarget.tier === "golden" ? "#ffe37a" : "#44e0ff") : "rgba(110, 224, 255, 0.42)";
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = locked ? 1.5 : 0.8;
    const dirs = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    for (const [sx, sy] of dirs) {
      ctx.beginPath();
      ctx.moveTo(sx * gap, sy * gap);
      ctx.lineTo(sx * (gap + sz), sy * gap);
      ctx.lineTo(sx * gap, sy * (gap + sz));
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();

    // Red Directional Warning Triangles on outer scope ring for off-screen/distant silhouettes!
    const aimX = this.camX + sway.x;
    const aimY = this.camY + sway.y;
    for (const tg of this.targets) {
      const dx = (tg.x - aimX) * scale;
      const dy = (tg.y - aimY) * scale;
      const dist = Math.hypot(dx, dy);
      if (dist > radius * 0.82) {
        const ang = Math.atan2(dy, dx);
        ctx.save();
        ctx.translate(cx + Math.cos(ang) * (radius - 16), cy + Math.sin(ang) * (radius - 16));
        ctx.rotate(ang);
        ctx.fillStyle = tg.tier === "golden" ? "#ffd84d" : "#ff2e2e";
        ctx.shadowBlur = 8;
        ctx.shadowColor = tg.tier === "golden" ? "#ffd84d" : "#ff2e2e";
        ctx.beginPath();
        ctx.moveTo(11, 0);
        ctx.lineTo(-6, -7);
        ctx.lineTo(-6, 7);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }

    ctx.restore();
  }

  finish() {
    if (!this.running) return;
    this.running = false;
    if (this.raf) cancelAnimationFrame(this.raf);
    this._unbind();
    if (this.onFinish) this.onFinish(this.captured);
  }

  destroy() {
    this.running = false;
    if (this.raf) cancelAnimationFrame(this.raf);
    this._unbind();
  }

  _unbind() {
    if (this._onDown) {
      this.canvas.removeEventListener("pointerdown", this._onDown);
      window.removeEventListener("pointermove", this._onMove);
      window.removeEventListener("pointerup", this._onUp);
      window.removeEventListener("pointercancel", this._onUp);
    }
  }
}
