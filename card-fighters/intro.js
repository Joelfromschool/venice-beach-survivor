// LANZA Card Fighters — High-Energy 5-Scene Anime OP Intro (Canvas + CSS)
import { CARD_MAP } from "./data.js?v=v2.0.0";
import { t, getLang } from "./i18n.js?v=v2.0.0";
import { audio } from "./audio.js?v=v2.0.0";

const LANZA_CAST = [
  { id: "l_pinco_champion", name: "PINCO", jp: "ピンコ", color: "#38bdf8" },
  { id: "l_asmon_greatsword", name: "ASMON", jp: "アズモン", color: "#60a5fa" },
  { id: "l_bean_samurai", name: "MR. BEAN", jp: "ミスター・ビーン", color: "#34d399" },
  { id: "l_pooh_legend", name: "POOH", jp: "プー", color: "#fbbf24" },
  { id: "l_kaise_valkyrie", name: "KAISE", jp: "カイセ", color: "#c084fc" },
  { id: "l_bronny_mvp", name: "BRONNY", jp: "ブロニー", color: "#f59e0b" },
];

const NEON_CAST = [
  { id: "n_neo_ryuji", name: "RYUJI", jp: "リュウジ", color: "#f43f5e" },
  { id: "n_eclipse_kuro", name: "KUROGANE", jp: "クロガネ", color: "#a855f7" },
  { id: "n_akane_shrine", name: "AKANE", jp: "アカネ", color: "#fb7185" },
  { id: "n_omega_boss", name: "OMEGA", jp: "オメガ", color: "#ef4444" },
];

export class AnimeIntro {
  constructor(container, onFinish) {
    this.container = container;
    this.onFinish = onFinish;
    this.raf = null;
    this.running = false;
    this.startTime = 0;
    this.imgs = {};
    this.clashSoundPlayed = false;
    this.slamSoundPlayed = false;
  }

  preload() {
    const allIds = [
      ...LANZA_CAST.map(c => c.id),
      ...NEON_CAST.map(c => c.id),
      "l_pinco_striker", "n_ryuji_flame", "a_overdrive", "a_all_out"
    ];
    for (const id of allIds) {
      if (this.imgs[id]) continue;
      const im = new Image();
      im.src = CARD_MAP[id]?.art || "";
      this.imgs[id] = im;
    }
  }

  start() {
    this.preload();
    this.running = true;
    this.clashSoundPlayed = false;
    this.slamSoundPlayed = false;
    this.container.classList.remove("hidden");
    this.container.innerHTML = `
      <canvas id="intro-canvas"></canvas>
      <div class="intro-hud">
        <button id="intro-skip-btn" class="intro-skip-btn">${t("skipIntro")}</button>
        <div id="intro-tap-prompt" class="intro-tap-prompt hidden">${t("tapToStart")}</div>
      </div>
    `;
    this.canvas = this.container.querySelector("#intro-canvas");
    this.ctx = this.canvas.getContext("2d");
    this.tapPrompt = this.container.querySelector("#intro-tap-prompt");
    this.resize();
    this._onResize = () => this.resize();
    window.addEventListener("resize", this._onResize);

    const skipBtn = this.container.querySelector("#intro-skip-btn");
    skipBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      audio.sfx("tap");
      this.stop();
    });
    this.container.addEventListener("click", () => {
      audio.unlock();
      if (audio.bgmOn && audio.currentTrack !== "animeIntro") {
        audio.playBgm("animeIntro", true);
      }
      const elapsed = (performance.now() - this.startTime) / 1000;
      if (elapsed >= 13.0) {
        audio.sfx("tap");
        this.stop();
      }
    });

    // Try starting anime OP BGM immediately (will unlock on first tap on iOS)
    audio.playBgm("animeIntro", true);
    this.startTime = performance.now();
    this.sparks = Array.from({ length: 65 }, (_, i) => ({
      a: (i / 65) * Math.PI * 2 + Math.random() * 0.3,
      sp: 180 + Math.random() * 420,
      sz: 2 + Math.random() * 4,
      col: i % 3 === 0 ? "#38bdf8" : i % 3 === 1 ? "#fbbf24" : "#f43f5e",
    }));
    this.loop();
  }

  resize() {
    if (!this.canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = this.container.getBoundingClientRect();
    this.w = Math.max(320, rect.width || window.innerWidth);
    this.h = Math.max(320, rect.height || window.innerHeight);
    this.canvas.width = Math.floor(this.w * dpr);
    this.canvas.height = Math.floor(this.h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  stop() {
    if (!this.running) return;
    this.running = false;
    if (this.raf) cancelAnimationFrame(this.raf);
    window.removeEventListener("resize", this._onResize);
    this.container.classList.add("hidden");
    this.container.innerHTML = "";
    if (this.onFinish) this.onFinish();
  }

  drawSpeedlines(ctx, cx, cy, count, color, rot = 0, alpha = 0.25) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.strokeStyle = color;
    ctx.globalAlpha = alpha;
    const maxR = Math.hypot(this.w, this.h);
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2;
      const r0 = 70 + ((i * 37) % 90);
      ctx.lineWidth = (i % 4 === 0) ? 3 : 1.3;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * r0, Math.sin(ang) * r0);
      ctx.lineTo(Math.cos(ang) * maxR, Math.sin(ang) * maxR);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawCardImage(ctx, id, x, y, w, h, borderCol = "#38bdf8") {
    const im = this.imgs[id];
    ctx.save();
    ctx.fillStyle = "#0b1224";
    ctx.fillRect(x, y, w, h);
    if (im && im.complete && im.naturalWidth > 0) {
      const ar = im.naturalWidth / im.naturalHeight;
      const tar = w / h;
      let sx = 0, sy = 0, sw = im.naturalWidth, sh = im.naturalHeight;
      if (ar > tar) {
        sw = im.naturalHeight * tar;
        sx = (im.naturalWidth - sw) / 2;
      } else {
        sh = im.naturalWidth / tar;
        sy = (im.naturalHeight - sh) * 0.15;
      }
      ctx.drawImage(im, sx, sy, sw, sh, x, y, w, h);
    }
    ctx.strokeStyle = borderCol;
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, w, h);
    ctx.restore();
  }

  renderFrame(elapsed) {
    const ctx = this.ctx;
    const w = this.w, h = this.h;
    const cx = w / 2, cy = h / 2;

    // Base midnight arcade sky
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#050816");
    bg.addColorStop(0.5, "#0e1736");
    bg.addColorStop(1, "#060913");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // === SCENE 1 (0.0 – 2.8s): Neon Pulse Grid + Spiraling Holo Cards ===
    if (elapsed < 2.8) {
      const p = elapsed / 2.8;
      // Perspective neon grid
      ctx.save();
      ctx.strokeStyle = "rgba(56,189,248,0.28)";
      ctx.lineWidth = 1.2;
      const horizon = h * 0.52;
      for (let i = -8; i <= 8; i++) {
        ctx.beginPath();
        ctx.moveTo(cx + i * 26, horizon);
        ctx.lineTo(cx + i * 165, h + 40);
        ctx.stroke();
      }
      for (let r = 0; r < 10; r++) {
        const y = horizon + Math.pow(((r + p * 6) % 10) / 10, 2) * (h - horizon + 40);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      ctx.restore();

      // Spiraling holo cards
      const cardIds = ["l_pinco_striker","n_ryuji_flame","l_asmon_greatsword","n_eclipse_kuro","l_pooh_legend","a_overdrive"];
      for (let i = 0; i < cardIds.length; i++) {
        const ang = elapsed * 2.2 + (i / cardIds.length) * Math.PI * 2;
        const rad = (1 - p * 0.45) * Math.min(w, h) * 0.36;
        const cw = 64 + p * 30, ch = cw * 1.4;
        ctx.save();
        ctx.translate(cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad * 0.65);
        ctx.rotate(ang * 0.35);
        ctx.globalAlpha = Math.min(1, p * 2.2);
        this.drawCardImage(ctx, cardIds[i], -cw / 2, -ch / 2, cw, ch, i % 2 === 0 ? "#38bdf8" : "#f43f5e");
        ctx.restore();
      }

      // LANZA x NEON pulsing emblem
      const pulse = 1 + Math.sin(elapsed * 12) * 0.05;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(pulse, pulse);
      ctx.textAlign = "center";
      ctx.font = "900 " + Math.round(Math.min(w * 0.11, 44)) + "px 'Sora', system-ui, sans-serif";
      ctx.fillStyle = "#38bdf8";
      ctx.shadowColor = "#38bdf8";
      ctx.shadowBlur = 18;
      ctx.fillText("LANZA", -w * 0.17, 6);
      ctx.fillStyle = "#fbbf24";
      ctx.shadowColor = "#fbbf24";
      ctx.fillText("×", 0, 8);
      ctx.fillStyle = "#f43f5e";
      ctx.shadowColor = "#f43f5e";
      ctx.fillText("NEON", w * 0.17, 6);
      ctx.restore();
    }

    // === SCENE 2 (2.8 – 6.6s): LANZA Cast Diagonal Slash-Panel Montage ===
    else if (elapsed < 6.6) {
      const local = elapsed - 2.8;
      const idx = Math.min(LANZA_CAST.length - 1, Math.floor(local / (3.8 / LANZA_CAST.length)));
      const subP = (local % (3.8 / LANZA_CAST.length)) / (3.8 / LANZA_CAST.length);
      const hero = LANZA_CAST[idx];

      // Deep royal blue radial aura + speedlines
      const rg = ctx.createRadialGradient(cx, cy, 20, cx, cy, Math.max(w, h) * 0.7);
      rg.addColorStop(0, "rgba(37,99,235,0.55)");
      rg.addColorStop(1, "rgba(5,8,22,1)");
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, w, h);
      this.drawSpeedlines(ctx, cx, cy, 42, hero.color, elapsed * 1.4, 0.32);

      // Diagonal manga slash-panel clip
      const slideX = (1 - Math.min(1, subP * 4.5)) * (idx % 2 === 0 ? -w * 0.45 : w * 0.45);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, h * 0.16);
      ctx.lineTo(w, h * 0.08);
      ctx.lineTo(w, h * 0.78);
      ctx.lineTo(0, h * 0.86);
      ctx.closePath();
      ctx.clip();

      const pw = Math.min(w * 0.82, 340);
      const ph = pw * 1.38;
      this.drawCardImage(ctx, hero.id, cx - pw / 2 + slideX, cy - ph / 2 - 10, pw, ph, hero.color);
      ctx.restore();

      // Diagonal white border slash lines
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.16); ctx.lineTo(w, h * 0.08);
      ctx.moveTo(0, h * 0.86); ctx.lineTo(w, h * 0.78);
      ctx.stroke();

      // Nameplate banner
      ctx.save();
      ctx.fillStyle = "rgba(5,10,28,0.88)";
      ctx.fillRect(0, h * 0.75, w, 74);
      ctx.fillStyle = hero.color;
      ctx.fillRect(0, h * 0.75, w, 4);
      ctx.textAlign = "left";
      ctx.font = "900 13px 'Sora', system-ui, sans-serif";
      ctx.fillStyle = "#38bdf8";
      ctx.fillText("LANZA FIGHTER // " + hero.jp, 22, h * 0.75 + 24);
      ctx.font = "900 32px 'Sora', system-ui, sans-serif";
      ctx.fillStyle = "#ffffff";
      ctx.fillText(hero.name, 20, h * 0.75 + 58);
      ctx.restore();

      // Crisp white impact flash on cut change
      if (subP < 0.14) {
        ctx.fillStyle = `rgba(255,255,255,${(1 - subP / 0.14) * 0.65})`;
        ctx.fillRect(0, 0, w, h);
      }
    }

    // === SCENE 3 (6.6 – 10.0s): NEON Rivals Diagonal Slash-Panel Montage ===
    else if (elapsed < 10.0) {
      const local = elapsed - 6.6;
      const idx = Math.min(NEON_CAST.length - 1, Math.floor(local / (3.4 / NEON_CAST.length)));
      const subP = (local % (3.4 / NEON_CAST.length)) / (3.4 / NEON_CAST.length);
      const rival = NEON_CAST[idx];

      const rg = ctx.createRadialGradient(cx, cy, 20, cx, cy, Math.max(w, h) * 0.7);
      rg.addColorStop(0, "rgba(220,38,38,0.58)");
      rg.addColorStop(1, "rgba(10,5,18,1)");
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, w, h);
      this.drawSpeedlines(ctx, cx, cy, 48, rival.color, -elapsed * 1.8, 0.36);

      const slideX = (1 - Math.min(1, subP * 4.5)) * (idx % 2 === 0 ? w * 0.45 : -w * 0.45);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, h * 0.09);
      ctx.lineTo(w, h * 0.17);
      ctx.lineTo(w, h * 0.85);
      ctx.lineTo(0, h * 0.77);
      ctx.closePath();
      ctx.clip();

      const pw = Math.min(w * 0.82, 340);
      const ph = pw * 1.38;
      this.drawCardImage(ctx, rival.id, cx - pw / 2 + slideX, cy - ph / 2 - 10, pw, ph, rival.color);
      ctx.restore();

      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.09); ctx.lineTo(w, h * 0.17);
      ctx.moveTo(0, h * 0.77); ctx.lineTo(w, h * 0.85);
      ctx.stroke();

      ctx.save();
      ctx.fillStyle = "rgba(22,5,15,0.9)";
      ctx.fillRect(0, h * 0.75, w, 74);
      ctx.fillStyle = rival.color;
      ctx.fillRect(0, h * 0.75, w, 4);
      ctx.textAlign = "right";
      ctx.font = "900 13px 'Sora', system-ui, sans-serif";
      ctx.fillStyle = "#fb7185";
      ctx.fillText("NEON RIVAL // " + rival.jp, w - 22, h * 0.75 + 24);
      ctx.font = "900 32px 'Sora', system-ui, sans-serif";
      ctx.fillStyle = "#ffffff";
      ctx.fillText(rival.name, w - 20, h * 0.75 + 58);
      ctx.restore();

      if (subP < 0.15) {
        ctx.fillStyle = `rgba(255,235,200,${(1 - subP / 0.15) * 0.68})`;
        ctx.fillRect(0, 0, w, h);
      }
    }

    // === SCENE 4 (10.0 – 12.8s): Split-Screen Clash & United Attack Burst ===
    else if (elapsed < 12.8) {
      const local = elapsed - 10.0;
      const p = local / 2.8;
      if (!this.clashSoundPlayed && local > 0.45) {
        this.clashSoundPlayed = true;
        audio.sfx("clash");
      }
      const shake = local > 0.45 ? Math.max(0, (1 - (local - 0.45) / 1.5)) * 12 : 0;
      ctx.save();
      ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);

      // Left LANZA half (Blue)
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(cx + 26, 0); ctx.lineTo(cx - 26, h); ctx.lineTo(0, h);
      ctx.closePath();
      ctx.clip();
      ctx.fillStyle = "#0b2559";
      ctx.fillRect(0, 0, w, h);
      const slideL = Math.min(1, local / 0.5) * 1;
      const cw = Math.min(w * 0.62, 260), ch = cw * 1.4;
      this.drawCardImage(ctx, "l_pinco_champion", -cw * 0.4 + slideL * (cx * 0.42), cy - ch / 2, cw, ch, "#38bdf8");
      ctx.restore();

      // Right NEON half (Crimson)
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx + 26, 0); ctx.lineTo(w, 0); ctx.lineTo(w, h); ctx.lineTo(cx - 26, h);
      ctx.closePath();
      ctx.clip();
      ctx.fillStyle = "#5c0b1e";
      ctx.fillRect(0, 0, w, h);
      const slideR = Math.min(1, local / 0.5) * 1;
      this.drawCardImage(ctx, "n_neo_ryuji", w - cw * 0.6 - slideR * (cx * 0.42), cy - ch / 2, cw, ch, "#f43f5e");
      ctx.restore();

      // Blinding lightning divider + shockwave burst
      this.drawSpeedlines(ctx, cx, cy, 56, "#fde047", elapsed * 3, 0.45);
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 6;
      ctx.shadowColor = "#fbbf24";
      ctx.shadowBlur = 24;
      ctx.beginPath();
      ctx.moveTo(cx + 26, 0);
      ctx.lineTo(cx - 26, h);
      ctx.stroke();

      if (local > 0.45) {
        const bp = (local - 0.45) / 2.35;
        // Expanding golden energy ring
        ctx.strokeStyle = `rgba(251,191,36,${Math.max(0, 1 - bp)})`;
        ctx.lineWidth = 10 * (1 - bp * 0.7);
        ctx.beginPath();
        ctx.arc(cx, cy, 24 + bp * Math.max(w, h) * 0.65, 0, Math.PI * 2);
        ctx.stroke();

        // Flying sparks
        for (const sp of this.sparks) {
          const dist = bp * sp.sp;
          ctx.fillStyle = sp.col;
          ctx.globalAlpha = Math.max(0, 1 - bp * 0.9);
          ctx.fillRect(cx + Math.cos(sp.a) * dist, cy + Math.sin(sp.a) * dist, sp.sz, sp.sz);
        }
        ctx.globalAlpha = 1;

        // "UNITED CLASH!" banner
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(-0.08);
        ctx.fillStyle = "rgba(5,8,22,0.9)";
        ctx.fillRect(-w, -38, w * 2, 76);
        ctx.fillStyle = "#fde047";
        ctx.fillRect(-w, -38, w * 2, 3);
        ctx.fillRect(-w, 35, w * 2, 3);
        ctx.font = "900 " + Math.round(Math.min(w * 0.068, 27)) + "px 'Sora', system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(getLang() === "ja" ? "究極激突!! CLASH!!" : "ULTIMATE CARD CLASH!", 0, 4);
        ctx.fillStyle = "#38bdf8";
        ctx.font = "900 11px 'Sora', system-ui, sans-serif";
        ctx.fillText("LANZA  ×  NEON  //  UNITED ATTACK", 0, 24);
        ctx.restore();
      }
      ctx.restore();

      if (local > 2.45) {
        ctx.fillStyle = `rgba(255,255,255,${(local - 2.45) / 0.35})`;
        ctx.fillRect(0, 0, w, h);
      }
    }

    // === SCENE 5 (12.8s+): Anime Title Logo Slam + Shimmering Lens Flare ===
    else {
      const local = elapsed - 12.8;
      if (!this.slamSoundPlayed) {
        this.slamSoundPlayed = true;
        audio.sfx("unite");
        if (this.tapPrompt) this.tapPrompt.classList.remove("hidden");
      }

      // Rich starry arcade backdrop with subtle floating cards
      this.drawSpeedlines(ctx, cx, cy, 36, "#38bdf8", elapsed * 0.3, 0.16);
      const rg = ctx.createRadialGradient(cx, cy - 20, 10, cx, cy - 20, Math.max(w, h) * 0.6);
      rg.addColorStop(0, "rgba(251,191,36,0.28)");
      rg.addColorStop(0.5, "rgba(37,99,235,0.2)");
      rg.addColorStop(1, "rgba(5,8,22,0.95)");
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, w, h);

      // Flanking fighter cards
      const fw = Math.min(w * 0.34, 145), fh = fw * 1.4;
      ctx.save();
      ctx.translate(cx - fw * 0.85, cy - 10);
      ctx.rotate(-0.14);
      this.drawCardImage(ctx, "l_pinco_champion", -fw / 2, -fh / 2, fw, fh, "#38bdf8");
      ctx.restore();
      ctx.save();
      ctx.translate(cx + fw * 0.85, cy - 10);
      ctx.rotate(0.14);
      this.drawCardImage(ctx, "n_neo_ryuji", -fw / 2, -fh / 2, fw, fh, "#f43f5e");
      ctx.restore();

      // Title Logo Slam
      const slam = Math.min(1, local / 0.32);
      const scale = 1.9 - 0.9 * slam;
      ctx.save();
      ctx.translate(cx, cy - 6);
      ctx.scale(scale, scale);
      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(6,10,26,0.86)";
      ctx.strokeStyle = "#fbbf24";
      ctx.lineWidth = 3;
      const bw = Math.min(w * 0.88, 360), bh = 112;
      ctx.fillRect(-bw / 2, -bh / 2, bw, bh);
      ctx.strokeRect(-bw / 2, -bh / 2, bw, bh);

      ctx.font = "900 14px 'Sora', system-ui, sans-serif";
      ctx.fillStyle = "#38bdf8";
      ctx.fillText("LANZAGAMES PRESENTS", 0, -28);

      ctx.font = "900 " + Math.round(Math.min(w * 0.088, 33)) + "px 'Sora', system-ui, sans-serif";
      ctx.fillStyle = "#fde047";
      ctx.shadowColor = "#f59e0b";
      ctx.shadowBlur = 14;
      ctx.fillText("LANZA CARD", 0, 8);
      ctx.fillStyle = "#ffffff";
      ctx.shadowColor = "#38bdf8";
      ctx.fillText("FIGHTERS", 0, 42);
      ctx.restore();

      // Lens flare shimmer sweep
      const flareX = ((local * 260) % (w + 240)) - 120;
      const fg = ctx.createLinearGradient(flareX - 40, 0, flareX + 40, 0);
      fg.addColorStop(0, "rgba(255,255,255,0)");
      fg.addColorStop(0.5, "rgba(255,255,255,0.22)");
      fg.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = fg;
      ctx.fillRect(0, cy - 65, w, 120);

      if (local < 0.22) {
        ctx.fillStyle = `rgba(255,255,255,${(1 - local / 0.22) * 0.9})`;
        ctx.fillRect(0, 0, w, h);
      }

      // Auto-advance gracefully after 16.5s
      if (elapsed >= 16.5) {
        this.stop();
      }
    }
  }

  loop() {
    if (!this.running) return;
    const elapsed = (performance.now() - this.startTime) / 1000;
    this.renderFrame(elapsed);
    this.raf = requestAnimationFrame(() => this.loop());
  }
}
