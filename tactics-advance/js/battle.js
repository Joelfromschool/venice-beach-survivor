import { CAST as SPRITES } from "./sprites.js";
import { gridToCanvas } from "./pixel.js";
import { JOBS, SKILLS, ITEMS, MAPS, LAWS } from "./data.js";
import { t, n } from "./i18n.js";
import * as audio from "./audio.js";

const TW = 32, TH = 16, HS = 7;
const DIRS = { se: [1, 0], nw: [-1, 0], sw: [0, 1], ne: [0, -1] };

const TERRAIN = {
  g: { top: "#6fbf4a", top2: "#5aa83c", left: "#8a6238", right: "#6b4828", edge: "#3e6e28" },
  d: { top: "#c8a060", top2: "#b08848", left: "#8a6238", right: "#6b4828", edge: "#8a6a38" },
  c: { top: "#c5c2b8", top2: "#aaa79c", left: "#8d8a80", right: "#6e6b62", edge: "#7a776e" },
  s: { top: "#b7b3c4", top2: "#9a96a8", left: "#7d798c", right: "#5e5a6c", edge: "#6a6678" },
  n: { top: "#eef4fb", top2: "#d5e2f0", left: "#a9bdd4", right: "#8499b4", edge: "#b8cbe0" },
  w: { top: "#3f86d8", top2: "#2f6cba", left: "#2a5a9a", right: "#1e4478", edge: "#2a6ab8" },
  l: { top: "#f07828", top2: "#d84818", left: "#8a3018", right: "#642010", edge: "#f0a030" },
  b: { top: "#c08a48", top2: "#a06e34", left: "#7a5024", right: "#5c3a18", edge: "#8a5c2c" },
  f: { top: "#4e9a3c", top2: "#3d7e30", left: "#7a5630", right: "#5c3e22", edge: "#2f6424" },
};

const spriteCache = new Map();
export function spriteCanvas(id, view, frame, flip) {
  const key = id + "|" + view + "|" + frame + "|" + (flip ? 1 : 0);
  if (!spriteCache.has(key)) {
    const fn = SPRITES[id] || SPRITES.bandit;
    spriteCache.set(key, gridToCanvas(fn(view, frame), 1, flip));
  }
  return spriteCache.get(key);
}
// facing -> view/flip. Front views face toward camera (south). 
export function facingView(facing) {
  if (facing === "se") return { view: "front", flip: false };
  if (facing === "sw") return { view: "front", flip: true };
  if (facing === "ne") return { view: "back", flip: false };
  return { view: "back", flip: true };
}

export function statsFor(jobId, level, weaponId, armorId) {
  const j = JOBS[jobId] || JOBS.soldier;
  const w = ITEMS[weaponId] || {};
  const a = ITEMS[armorId] || {};
  const L = level;
  return {
    maxhp: Math.round((46 + L * 9) * j.hp) + (a.hp || 0),
    maxmp: Math.round((14 + L * 3) * j.mp) + (a.mp || 0),
    atk: Math.round((6 + L * 1.6) * j.atk) + (w.atk || 0),
    mag: Math.round((6 + L * 1.6) * j.mag) + (w.mag || 0),
    def: Math.round((4 + L * 1.1) * j.def) + (a.def || 0),
    spd: j.spd + Math.floor(L / 3),
    move: j.move, jump: j.jump, range: j.range,
    weaponType: j.weapon,
  };
}

let uidSeq = 1;

export class Battle {
  constructor(canvas, mission, party, opts) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.mission = mission;
    this.map = MAPS[mission.map];
    this.opts = opts || {};
    this.party = party;
    this.units = [];
    this.speed = opts.speed || 1;
    this.auto = !!opts.auto;
    this.judgeJP = opts.judgeJP || 0;
    this.items = opts.items || { potion: 3, phoenix: 1 };
    this.floats = [];
    this.fx = [];
    this.banners = [];
    this.cam = { x: 0, y: 0 };
    this.mode = "idle"; // idle | menu | move | target | busy | over
    this.selected = null;
    this.active = null;
    this.reach = new Map();
    this.targets = [];
    this.pendingSkill = null;
    this.moved = false;
    this.acted = false;
    this.origin = null;
    this.log = "";
    this.result = null;
    this.yellows = 0;
    this.reds = 0;
    this.time = 0;
    this.running = true;
    this.law = { forbid: LAWS[mission.law[0]], rec: LAWS[mission.law[1]] };
    this.judgeFlash = 0;
    this.setupUnits();
    this.bind();
    this.resize();
    this.last = performance.now();
    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
    this.beginBattle();
  }

  setupUnits() {
    const m = this.mission;
    const slots = m.allies;
    this.party.forEach((p, i) => {
      const [x, y] = slots[i % slots.length];
      const st = statsFor(p.job, p.level, p.weapon, p.armor);
      this.units.push({
        uid: uidSeq++, ref: p, id: p.id, sprite: p.sprite, team: "p", job: p.job, level: p.level,
        x, y, facing: "ne", ct: 20 + Math.random() * 10, ko: false, jailed: false, cards: 0,
        hp: st.maxhp, mp: st.maxmp, ...st, skills: this.skillsFor(p),
        ox: 0, oy: 0, flash: 0, bob: Math.random() * 6, protect: 0,
      });
    });
    const lvBase = m.lv || Math.max(1, Math.round(this.party.reduce((s, p) => s + p.level, 0) / this.party.length));
    m.foes.forEach((f) => {
      const lv = f.boss ? lvBase + 1 : lvBase;
      const jobId = f.s === "boss" ? "tyrant" : f.s;
      const st = statsFor(jobId, lv, null, null);
      const job = JOBS[jobId];
      this.units.push({
        uid: uidSeq++, id: f.s, sprite: f.s === "redmage" ? "mage" : f.s, team: "e", job: jobId, level: lv,
        x: f.x, y: f.y, facing: "sw", ct: Math.random() * 10, ko: false, jailed: false, cards: 0, boss: !!f.boss,
        hp: st.maxhp, mp: st.maxmp, ...st, skills: ["attack", ...(job.skills || [])],
        ox: 0, oy: 0, flash: 0, bob: Math.random() * 6, protect: 0,
      });
    });
  }

  skillsFor(p) {
    const job = JOBS[p.job];
    const list = ["attack", ...job.skills];
    for (const s of p.learned || []) if (!list.includes(s)) list.push(s);
    return list;
  }

  bind() {
    this.onResize = () => this.resize();
    window.addEventListener("resize", this.onResize);
    const c = this.canvas;
    this.pointers = new Map();
    c.style.touchAction = "none";
    this.pd = (e) => {
      c.setPointerCapture && c.setPointerCapture(e.pointerId);
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, moved: false });
      if (this.pointers.size === 1) this.dragStart = { x: e.clientX, y: e.clientY, cx: this.cam.x, cy: this.cam.y };
    };
    this.pm = (e) => {
      const p = this.pointers.get(e.pointerId);
      if (!p) return;
      p.x = e.clientX; p.y = e.clientY;
      if (Math.hypot(e.clientX - p.sx, e.clientY - p.sy) > 8) p.moved = true;
      if (p.moved && this.dragStart) {
        const k = this.cssPerArt();
        this.cam.x = this.dragStart.cx + (e.clientX - this.dragStart.x) / k;
        this.cam.y = this.dragStart.cy + (e.clientY - this.dragStart.y) / k;
        this.clampCam();
      }
    };
    this.pu = (e) => {
      const p = this.pointers.get(e.pointerId);
      this.pointers.delete(e.pointerId);
      if (p && !p.moved) this.tap(e.clientX, e.clientY);
    };
    c.addEventListener("pointerdown", this.pd);
    c.addEventListener("pointermove", this.pm);
    c.addEventListener("pointerup", this.pu);
    c.addEventListener("pointercancel", this.pu);
  }

  destroy() {
    this.running = false;
    window.removeEventListener("resize", this.onResize);
    const c = this.canvas;
    c.removeEventListener("pointerdown", this.pd);
    c.removeEventListener("pointermove", this.pm);
    c.removeEventListener("pointerup", this.pu);
    c.removeEventListener("pointercancel", this.pu);
  }

  resize() {
    const r = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    this.cssW = Math.max(1, r.width); this.cssH = Math.max(1, r.height);
    this.canvas.width = Math.round(this.cssW * dpr);
    this.canvas.height = Math.round(this.cssH * dpr);
    // integer art-pixel size: keep the whole isometric battlefield on screen.
    // Portrait phones get a decorated backdrop above and below the floating map.
    const b = this.mapBounds();
    const mapH = b.maxY - b.minY;
    const mapW = b.maxX - b.minX;
    const wArt = Math.max(1, Math.floor(this.canvas.width / mapW));
    const hArt = Math.max(1, Math.floor(this.canvas.height / mapH));
    let art = Math.min(wArt, hArt);
    // Fill the tall portrait stage: scale the battlefield up toward the stage height,
    // keeping at least ~half the map width on screen (drag to pan the rest).
    const fillH = Math.max(1, Math.floor(this.canvas.height / (mapH * 0.8)));
    const maxByWidth = Math.max(1, Math.round(this.canvas.width / (mapW * 0.74)));
    art = Math.max(art, Math.min(fillH, maxByWidth));
    this.art = art;
    this.lwFull = this.canvas.width / art;
    this.zoom = 1;
    this.lw = this.lwFull / this.zoom;
    this.lh = this.canvas.height / art / this.zoom;
    if (!this.camInit) { this.centerCam(); this.camInit = true; }
    this.clampCam();
  }
  cssPerArt() { return (this.art * (this.zoom || 1)) / this.dpr; }

  mapBounds() {
    const { w, h } = this.map;
    const minX = -(h - 1) * TW / 2 - TW / 2;
    const maxX = (w - 1) * TW / 2 + TW / 2;
    const maxY = (w + h - 2) * TH / 2 + TH;
    const minY = -4 * HS - 30;
    return { minX, maxX, minY, maxY };
  }
  centerCam() {
    const b = this.mapBounds();
    this.cam.x = this.lw / 2 - (b.minX + b.maxX) / 2;
    this.cam.y = this.lh / 2 - (b.minY + b.maxY) / 2 + 6;
  }
  clampCam() {
    const b = this.mapBounds();
    const mw = b.maxX - b.minX, mh = b.maxY - b.minY;
    if (mw <= this.lw) this.cam.x = this.lw / 2 - (b.minX + b.maxX) / 2;
    else this.cam.x = Math.min(-b.minX + 8, Math.max(this.lw - b.maxX - 8, this.cam.x));
    if (mh <= this.lh) this.cam.y = this.lh / 2 - (b.minY + b.maxY) / 2;
    else this.cam.y = Math.min(-b.minY + 4, Math.max(this.lh - b.maxY - 4, this.cam.y));
  }

  tileTop(x, y) {
    const h = this.map.tiles[y][x].h;
    return {
      x: (x - y) * TW / 2 + this.cam.x,
      y: (x + y) * TH / 2 - h * HS + this.cam.y,
    };
  }

  pick(lx, ly) {
    const { w, h } = this.map;
    let best = null;
    for (let s = w + h - 2; s >= 0; s--) {
      for (let x = 0; x < w; x++) {
        const y = s - x;
        if (y < 0 || y >= h) continue;
        const c = this.tileTop(x, y);
        const dx = Math.abs(lx - c.x) / (TW / 2);
        const dy = Math.abs(ly - c.y) / (TH / 2);
        if (dx + dy <= 1) return { x, y };
        // cliff faces below top
        const tile = this.map.tiles[y][x];
        const depth = tile.h * HS + 6;
        if (ly > c.y && ly < c.y + TH / 2 + depth) {
          const ddx = Math.abs(lx - c.x) / (TW / 2);
          if (ddx <= 1) { best = best || { x, y }; }
        }
      }
    }
    return best;
  }

  tap(cx, cy) {
    if (this.mode === "busy" || this.mode === "over") return;
    const r = this.canvas.getBoundingClientRect();
    const lx = (cx - r.left) / this.cssPerArt();
    const ly = (cy - r.top) / this.cssPerArt();
    const tile = this.pick(lx, ly);
    if (!tile) return;
    this.onTile(tile.x, tile.y);
  }

  unitAt(x, y) { return this.units.find(u => !u.ko && !u.jailed && u.x === x && u.y === y); }
  alive(team) { return this.units.filter(u => u.team === team && !u.ko && !u.jailed); }

  key(x, y) { return x + "," + y; }

  passable(x, y, mover) {
    if (x < 0 || y < 0 || x >= this.map.w || y >= this.map.h) return false;
    const t = this.map.tiles[y][x].t;
    if (t === "l") return false;
    const occ = this.unitAt(x, y);
    if (occ && occ !== mover && occ.team !== mover.team) return false;
    return true;
  }

  computeReach(u) {
    const start = this.key(u.x, u.y);
    const dist = new Map([[start, 0]]);
    const prev = new Map();
    const q = [[u.x, u.y]];
    while (q.length) {
      const [x, y] = q.shift();
      const d = dist.get(this.key(x, y));
      if (d >= u.move) continue;
      for (const [dx, dy] of Object.values(DIRS)) {
        const nx = x + dx, ny = y + dy;
        if (!this.passable(nx, ny, u)) continue;
        const dh = Math.abs(this.map.tiles[ny][nx].h - this.map.tiles[y][x].h);
        if (dh > u.jump) continue;
        const k = this.key(nx, ny);
        if (dist.has(k) && dist.get(k) <= d + 1) continue;
        dist.set(k, d + 1);
        prev.set(k, this.key(x, y));
        q.push([nx, ny]);
      }
    }
    // cannot end on ally
    for (const o of this.units) {
      if (o !== u && !o.ko && !o.jailed && o.team === u.team) dist.delete(this.key(o.x, o.y));
    }
    dist.set(start, 0);
    return { dist, prev };
  }

  pathTo(prev, x, y, sx, sy) {
    const path = [];
    let k = this.key(x, y);
    const start = this.key(sx, sy);
    while (k && k !== start) {
      const [px, py] = k.split(",").map(Number);
      path.push([px, py]);
      k = prev.get(k);
    }
    path.reverse();
    return path;
  }

  skillRange(u, skill) {
    const s = SKILLS[skill];
    if (!s) return u.range;
    if (skill === "attack") return u.range;
    if (s.self && s.range === 0) return 0;
    return s.range || u.range;
  }

  tilesInRange(u, range, fromX = u.x, fromY = u.y) {
    const out = [];
    for (let y = 0; y < this.map.h; y++) for (let x = 0; x < this.map.w; x++) {
      const d = Math.abs(x - fromX) + Math.abs(y - fromY);
      if (d <= range) out.push([x, y]);
    }
    return out;
  }

  // ---------- turn flow ----------
  async beginBattle() {
    this.mode = "busy";
    this.frameUnits();
    await this.banner(t("lawTitle"), this.lawText(), 1400);
    this.nextTurn();
  }

  lawText() {
    const f = this.law.forbid, r = this.law.rec;
    return t("lawForbid") + ": " + n(f.id) + "   " + t("lawRec") + ": " + n(r.id);
  }

  predictOrder(count = 8) {
    const sim = this.units.filter(u => !u.ko && !u.jailed).map(u => ({ u, ct: u.ct }));
    const order = [];
    if (this.active && !this.active.ko) order.push(this.active);
    let guard = 0;
    while (order.length < count && guard++ < 5000) {
      let ready = sim.filter(s => s.ct >= 100).sort((a, b) => b.ct - a.ct || b.u.spd - a.u.spd);
      if (!ready.length) { for (const s of sim) s.ct += s.u.spd; continue; }
      const pick = ready[0];
      if (!(order.length === 0 && pick.u === this.active)) order.push(pick.u);
      else if (order[0] === this.active && pick.u === this.active) { /* current already listed */ }
      pick.ct -= 80;
      if (order.length >= count) break;
    }
    return order.slice(0, count);
  }

  nextTurn() {
    if (this.checkEnd()) return;
    const live = this.units.filter(u => !u.ko && !u.jailed);
    let guard = 0;
    while (guard++ < 5000) {
      const ready = live.filter(u => u.ct >= 100).sort((a, b) => b.ct - a.ct || b.spd - a.spd);
      if (ready.length) { this.startTurn(ready[0]); return; }
      for (const u of live) u.ct += u.spd;
    }
  }

  startTurn(u) {
    this.active = u;
    this.moved = false;
    this.acted = false;
    this.origin = { x: u.x, y: u.y, facing: u.facing };
    this.selected = u;
    this.focusUnit(u);
    if (u.protect > 0) u.protect--;
    if (u.team === "e" || this.auto) {
      this.mode = "busy";
      this.emit();
      this.runAI(u);
    } else {
      this.mode = "menu";
      this.emit();
      this.reach = new Map();
      this.targets = [];
    }
  }

  // When the map is wider than the view, open on the middle of all units so both sides show.
  frameUnits() {
    const live = this.units.filter(u => !u.jailed);
    if (!live.length) return;
    const pts = live.map(u => this.tileTop(u.x, u.y));
    const cx = (Math.min(...pts.map(p => p.x)) + Math.max(...pts.map(p => p.x))) / 2;
    const cy = (Math.min(...pts.map(p => p.y)) + Math.max(...pts.map(p => p.y))) / 2;
    this.cam.x += this.lw / 2 - cx;
    this.cam.y += this.lh / 2 - cy;
    this.clampCam();
    // never leave a unit's sprite cut off at the screen edge if the whole group can fit
    const pad = 18;
    const xs = live.map(u => this.tileTop(u.x, u.y).x);
    const lo = Math.min(...xs) - pad, hi = Math.max(...xs) + pad;
    if (hi - lo <= this.lw) {
      if (lo < 0) this.cam.x -= lo;
      else if (hi > this.lw) this.cam.x -= hi - this.lw;
    } else if (lo < 0) {
      this.cam.x -= lo;
    }
    this.clampCam();
  }

  focusUnit(u) {
    const c = this.tileTop(u.x, u.y);
    // gently keep active unit on screen
    const margin = 30;
    if (c.x < margin || c.x > this.lw - margin || c.y < margin || c.y > this.lh - margin - 20) {
      this.cam.x += this.lw / 2 - c.x;
      this.cam.y += this.lh / 2 - c.y;
      this.clampCam();
    }
  }

  emit() { if (this.opts.onChange) this.opts.onChange(this); }

  checkEnd() {
    if (this.result) return true;
    if (!this.alive("e").length) { this.finish(true); return true; }
    if (!this.alive("p").length) { this.finish(false); return true; }
    return false;
  }

  finish(win) {
    this.result = win ? "win" : "lose";
    this.mode = "over";
    audio.sfx(win ? "win" : "lose");
    audio.playBgm(win ? "victory" : "world");
    this.emit();
    if (this.opts.onEnd) this.opts.onEnd({ win, yellows: this.yellows, reds: this.reds, judgeJP: this.judgeJP, items: this.items });
  }

  // player commands
  cmdMove() {
    if (this.mode !== "menu" || this.moved || !this.active || this.active.team !== "p" || this.auto) return;
    const r = this.computeReach(this.active);
    this.reach = r.dist; this.prev = r.prev;
    this.mode = "move";
    this.targets = [];
    audio.sfx("tap");
    this.emit();
  }
  cmdAct() {
    if (this.mode !== "menu" || this.acted || this.auto) return;
    this.mode = "actmenu";
    audio.sfx("tap");
    this.emit();
  }
  cmdSkill(skill) {
    if (this.acted || !this.active) return;
    const u = this.active;
    const s = SKILLS[skill];
    if (s.mp > u.mp) { audio.sfx("cancel"); return; }
    if (s.item && !(this.items[s.item] > 0)) { audio.sfx("cancel"); return; }
    this.pendingSkill = skill;
    const range = this.skillRange(u, skill);
    this.targets = this.tilesInRange(u, range);
    this.mode = "target";
    this.reach = new Map();
    audio.sfx("tap");
    this.emit();
  }
  cmdWait() {
    if (!this.active || this.active.team !== "p" || this.auto) return;
    if (this.mode === "busy" || this.mode === "over") return;
    audio.sfx("tap");
    this.endTurn();
  }
  cmdCancel() {
    if (this.mode === "move" || this.mode === "target" || this.mode === "actmenu") {
      this.mode = "menu";
      this.pendingSkill = null;
      this.reach = new Map();
      this.targets = [];
      audio.sfx("cancel");
      this.emit();
    }
  }
  cmdUndoMove() {
    if (this.moved && this.origin && this.active && !this.acted && this.mode !== "busy") {
      this.active.x = this.origin.x; this.active.y = this.origin.y; this.active.facing = this.origin.facing;
      this.moved = false;
      this.mode = "menu";
      this.emit();
    }
  }

  async onTile(x, y) {
    const u = this.active;
    if (!u || u.team !== "p" || this.auto) {
      const o = this.unitAt(x, y);
      if (o) { this.selected = o; this.emit(); }
      return;
    }
    if (this.mode === "menu") {
      const o = this.unitAt(x, y);
      if (o) { this.selected = o; this.emit(); return; }
      if (!this.moved) {
        const r = this.computeReach(u);
        if (r.dist.has(this.key(x, y))) {
          this.prev = r.prev;
          await this.doMove(u, x, y, r.prev);
        }
      }
      return;
    }
    if (this.mode === "move") {
      if (this.reach.has(this.key(x, y))) await this.doMove(u, x, y, this.prev);
      return;
    }
    if (this.mode === "target") {
      if (!this.targets.some(([tx, ty]) => tx === x && ty === y)) return;
      const skill = this.pendingSkill;
      this.mode = "busy";
      await this.perform(u, skill, x, y);
      this.acted = true;
      this.pendingSkill = null;
      this.targets = [];
      if (this.checkEnd()) return;
      this.mode = "menu";
      this.emit();
      if (this.moved && this.acted) this.endTurn();
    }
  }

  faceToward(u, x, y) {
    const dx = x - u.x, dy = y - u.y;
    if (dx === 0 && dy === 0) return;
    if (Math.abs(dx) >= Math.abs(dy)) u.facing = dx > 0 ? "se" : "nw";
    else u.facing = dy > 0 ? "sw" : "ne";
  }

  async doMove(u, x, y, prev) {
    this.mode = "busy";
    const sx = u.x, sy = u.y;
    const path = this.pathTo(prev, x, y, sx, sy);
    for (const [px, py] of path) {
      this.faceToward(u, px, py);
      const fx = u.x, fy = u.y;
      const steps = 6;
      for (let i = 1; i <= steps; i++) {
        u.vx = fx + (px - fx) * i / steps;
        u.vy = fy + (py - fy) * i / steps;
        await this.wait(28);
      }
      u.x = px; u.y = py; u.vx = undefined; u.vy = undefined;
    }
    if (path.length) { this.moved = true; audio.sfx("move"); }
    this.reach = new Map();
    this.mode = "menu";
    this.emit();
  }

  endTurn() {
    const u = this.active;
    if (!u) return;
    let cost = 60;
    if (this.moved) cost += 20;
    if (this.acted) cost += 20;
    u.ct -= cost;
    if (u.ct < 0) u.ct = 0;
    this.active = null;
    this.mode = "busy";
    this.reach = new Map();
    this.targets = [];
    this.emit();
    setTimeout(() => this.nextTurn(), 180 / this.speed);
  }

  facingRelation(att, def, skill) {
    const s = SKILLS[skill];
    if (s && s.ignoreFacing) return "side";
    const F = DIRS[def.facing];
    const vx = att.x - def.x, vy = att.y - def.y;
    const dot = F[0] * vx + F[1] * vy;
    if (dot > 0) return "front";
    if (dot < 0) return "back";
    return "side";
  }

  matchesLaw(law, skill, attacker) {
    if (!law) return false;
    const s = SKILLS[skill];
    const tags = [...(s.tags || [])];
    if (skill === "attack") tags.push(attacker.weaponType === "sword" ? "sword" : attacker.weaponType === "bow" ? "bow" : attacker.weaponType);
    return law.match.some(m => tags.includes(m) || m === skill);
  }

  async perform(u, skill, tx, ty) {
    const s = SKILLS[skill];
    if (s.mp) u.mp = Math.max(0, u.mp - s.mp);
    if (s.item) this.items[s.item] = Math.max(0, (this.items[s.item] || 0) - 1);
    this.faceToward(u, tx, ty);
    // lunge
    const target = this.unitAt(tx, ty);
    audio.sfx(s.kind === "heal" || s.kind === "buff" || s.kind === "revive" ? "heal" : s.kind === "magic" ? "spell" : "hit");
    this.spawnFx(skill, tx, ty, u);
    await this.wait(220);

    const aoe = s.aoe || 0;
    const affected = [];
    for (let y = 0; y < this.map.h; y++) for (let x = 0; x < this.map.w; x++) {
      if (Math.abs(x - tx) + Math.abs(y - ty) <= aoe) {
        const o = this.units.find(q => q.x === x && q.y === y && (!q.jailed) && (!q.ko || s.kind === "revive"));
        if (o) affected.push(o);
      }
    }
    if (s.self && !target) affected.push(u);
    let koByThis = false;
    let hitAny = false;
    for (const o of affected) {
      if (s.kind === "heal") {
        if (o.team !== u.team && !(s.self)) continue;
        if (o.ko) continue;
        const amt = Math.round((10 + u.mag * 1.6) * s.power);
        o.hp = Math.min(o.maxhp, o.hp + amt);
        if (s.restoreMp) o.mp = Math.min(o.maxmp, o.mp + s.restoreMp);
        this.float(o, "+" + amt, "#7dff8a");
        hitAny = true;
      } else if (s.kind === "revive") {
        if (!o.ko || o.team !== u.team) continue;
        o.ko = false; o.hp = Math.round(o.maxhp * 0.5); o.ct = 0;
        this.float(o, t("hp"), "#7dff8a");
        hitAny = true;
      } else if (s.kind === "buff") {
        if (o.team !== u.team || o.ko) continue;
        o.protect = 3;
        this.float(o, "PROTECT", "#9ad0ff");
        hitAny = true;
      } else {
        if (o.team === u.team) continue;
        if (o.ko) continue;
        const rel = this.facingRelation(u, o, skill);
        let acc = 88;
        if (rel === "side") acc += 15;
        if (rel === "back") acc += 10;
        if (s.sure) acc = 100;
        const hh = this.map.tiles[u.y][u.x].h - this.map.tiles[o.y][o.x].h;
        acc += hh * 3;
        if (Math.random() * 100 > acc) { this.float(o, t("miss"), "#ffffff"); audio.sfx("miss"); continue; }
        let dmg;
        if (s.kind === "magic") dmg = (u.mag * 1.7 + 6) * s.power - o.def * 0.4;
        else dmg = (u.atk * 1.6 + 4) * s.power - o.def * 0.7;
        if (rel === "side") dmg *= 1.15;
        if (rel === "back") dmg *= 1.3;
        dmg *= 1 + Math.max(-3, Math.min(4, hh)) * 0.1;
        if (o.protect > 0) dmg *= 0.7;
        dmg *= 0.9 + Math.random() * 0.2;
        dmg = Math.max(1, Math.round(dmg));
        o.hp -= dmg;
        o.flash = 1;
        hitAny = true;
        const label = rel === "back" ? dmg + "!" : String(dmg);
        this.float(o, label, rel === "back" ? "#ffe066" : "#ffffff");
        if (s.drain) { u.hp = Math.min(u.maxhp, u.hp + Math.round(dmg / 2)); this.float(u, "+" + Math.round(dmg / 2), "#7dff8a"); }
        if (s.slow) o.ct = Math.max(0, o.ct - 30);
        if (o.hp <= 0) { o.hp = 0; o.ko = true; koByThis = true; this.float(o, t("ko"), "#ff8080"); }
        // counter reaction if defender alive and adjacent and front/side
        if (!o.ko && skill === "attack" && Math.abs(o.x - u.x) + Math.abs(o.y - u.y) <= 1 && o.team !== u.team && Math.random() < 0.15) {
          const cd = Math.max(1, Math.round(o.atk * 1.1 - u.def * 0.5));
          u.hp -= cd; u.flash = 1;
          this.float(u, String(cd), "#ffd0d0");
          if (u.hp <= 0) { u.hp = 0; u.ko = true; }
        }
      }
    }
    if (s.recoil) {
      const r = Math.round(u.maxhp * s.recoil);
      u.hp = Math.max(1, u.hp - r);
      this.float(u, "-" + r, "#ffb0b0");
    }
    await this.judge(u, skill, koByThis);
    await this.wait(260);
    this.emit();
  }

  async judge(u, skill, ko) {
    if (u.team !== "p" && u.team !== "e") return;
    if (this.matchesLaw(this.law.forbid, skill, u)) {
      u.cards++;
      const red = ko || u.cards >= 2;
      if (red) { u.jailed = true; this.reds++; }
      else this.yellows++;
      audio.sfx("card");
      this.judgeFlash = 1;
      await this.banner(t("judge"), red ? t("redCard") + " — " + n(u.id) : t("yellowCard") + " — " + n(u.id), 1100, red ? "#d83030" : "#e8c020");
    } else if (u.team === "p" && this.matchesLaw(this.law.rec, skill, u)) {
      this.judgeJP += this.opts.jpBoost ? 4 : 2;
      audio.sfx("jp");
      this.float(u, "+JP", "#8ad0ff");
    }
  }

  async clanCombo() {
    if (this.judgeJP < 6 || !this.active || this.active.team !== "p" || this.auto) return;
    if (this.mode === "busy" || this.mode === "over") return;
    this.judgeJP -= 6;
    this.mode = "busy";
    audio.sfx("spell");
    await this.banner(t("clanCombo"), this.alive("p").map(p => n(p.id)).slice(0, 4).join(" + "), 1000, "#f0c040");
    for (const e of this.alive("e")) {
      const dmg = Math.round(18 + this.active.atk * 1.2);
      e.hp -= dmg; e.flash = 1;
      this.float(e, String(dmg), "#ffe066");
      this.spawnFx("thunder", e.x, e.y, this.active);
      if (e.hp <= 0) { e.hp = 0; e.ko = true; }
    }
    this.acted = true;
    await this.wait(400);
    if (this.checkEnd()) return;
    this.endTurn();
  }

  float(u, text, color) {
    const c = this.tileTop(u.x, u.y);
    this.floats.push({ x: c.x, y: c.y - 26, text, color, life: 1, vy: -0.25 });
  }
  spawnFx(skill, x, y, u) {
    const c = this.tileTop(x, y);
    const s = SKILLS[skill] || {};
    const color = s.element === "fire" ? "#ff7a30" : s.element === "ice" ? "#9ad8ff" : s.element === "thunder" ? "#ffe860" : s.element === "earth" ? "#c8a060" : s.kind === "heal" ? "#8aff9a" : "#ffffff";
    for (let i = 0; i < 10; i++) {
      this.fx.push({ x: c.x, y: c.y - 8, vx: (Math.random() - 0.5) * 1.6, vy: -Math.random() * 1.4, life: 1, color, kind: s.kind });
    }
    if (s.kind === "phys" || skill === "attack") this.fx.push({ x: c.x, y: c.y - 10, life: 1, color: "#ffffff", slash: true });
  }

  banner(title, sub, ms, color) {
    return new Promise(res => {
      this.banners.push({ title, sub, color: color || "#f0d070", life: ms / this.speed });
      setTimeout(res, ms / this.speed);
    });
  }
  wait(ms) { return new Promise(r => setTimeout(r, ms / this.speed)); }

  // ---------- AI ----------
  async runAI(u) {
    await this.wait(350);
    if (!this.running || this.result) return;
    if (u.ko || u.jailed) { this.endTurn(); return; }
    const plan = this.planAI(u);
    if (plan.move && (plan.move[0] !== u.x || plan.move[1] !== u.y)) {
      const r = this.computeReach(u);
      await this.doMove(u, plan.move[0], plan.move[1], r.prev);
      this.moved = true;
    }
    if (plan.skill && !u.ko) {
      this.mode = "busy";
      await this.perform(u, plan.skill, plan.tx, plan.ty);
      this.acted = true;
    }
    if (this.checkEnd()) return;
    this.endTurn();
  }

  planAI(u) {
    const reach = this.computeReach(u);
    const spots = [...reach.dist.keys()].map(k => k.split(",").map(Number));
    const foes = this.alive(u.team === "p" ? "e" : "p");
    const allies = this.alive(u.team);
    let best = { score: -1e9, move: [u.x, u.y], skill: null };
    const skills = u.skills.filter(s => {
      const sk = SKILLS[s];
      if (!sk) return false;
      if (sk.mp > u.mp) return false;
      if (sk.item && !(u.team === "p" && this.items[sk.item] > 0)) return false;
      return true;
    });
    const saveX = u.x, saveY = u.y;
    for (const [mx, my] of spots) {
      u.x = mx; u.y = my;
      // stay option score: closeness to nearest foe
      let near = 99;
      for (const f of foes) near = Math.min(near, Math.abs(f.x - mx) + Math.abs(f.y - my));
      let base = -near * 2;
      if (this.map.tiles[my][mx].t === "w") base -= 1;
      if (base > best.score && !best.skill) best = { score: base, move: [mx, my], skill: null };
      for (const skid of skills) {
        const sk = SKILLS[skid];
        const range = this.skillRange(u, skid);
        for (const [tx, ty] of this.tilesInRange(u, range, mx, my)) {
          const score = this.scoreAction(u, skid, tx, ty, mx, my) + base * 0.15;
          if (score > best.score) best = { score, move: [mx, my], skill: skid, tx, ty };
        }
      }
    }
    u.x = saveX; u.y = saveY;
    if (best.skill && best.score < 1) best.skill = null;
    return best;
  }

  scoreAction(u, skid, tx, ty, mx, my) {
    const sk = SKILLS[skid];
    const aoe = sk.aoe || 0;
    let score = 0;
    const forbidden = this.matchesLaw(this.law.forbid, skid, u);
    const recommended = this.matchesLaw(this.law.rec, skid, u);
    const targets = this.units.filter(o => !o.jailed && Math.abs(o.x - tx) + Math.abs(o.y - ty) <= aoe);
    if (sk.kind === "heal") {
      let any = false;
      for (const o of targets) {
        if (o.ko || o.team !== u.team) continue;
        const missing = o.maxhp - o.hp;
        if (missing <= 2) continue;
        any = true;
        score += Math.min(missing, 30) * (o.hp / o.maxhp < 0.45 ? 2.2 : 0.8);
      }
      if (sk.self && u.hp < u.maxhp * 0.6) { score += 20; any = true; }
      if (!any) return -50;
    } else if (sk.kind === "revive") {
      const o = targets.find(q => q.ko && q.team === u.team);
      if (!o) return -50;
      score += 40;
    } else if (sk.kind === "buff") {
      const o = targets.find(q => !q.ko && q.team === u.team && q.protect <= 0);
      if (!o) return -50;
      score += 8;
    } else {
      let hits = 0;
      for (const o of targets) {
        if (o.ko || o.team === u.team) continue;
        hits++;
        const rel = this.facingRelation({ x: mx, y: my, facing: u.facing }, o, skid);
        let dmg = (sk.kind === "magic" ? u.mag * 1.7 : u.atk * 1.6) * sk.power;
        if (rel === "back") { dmg *= 1.3; score += 8; }
        else if (rel === "side") { dmg *= 1.15; score += 3; }
        score += dmg * 0.6;
        if (dmg >= o.hp) score += 35;
        if (o.boss) score += 4;
      }
      if (!hits) return -50;
      if (skid === "attack") score += 2;
    }
    if (forbidden) score -= 60;
    if (recommended && u.team === "p") score += 6;
    return score;
  }

  // ---------- render ----------
  loop(now) {
    if (!this.running) return;
    const dt = Math.min(50, now - this.last);
    this.last = now;
    this.time += dt * this.speed;
    this.updateFx(dt * this.speed);
    this.draw();
    requestAnimationFrame(this.loop);
  }
  updateFx(dt) {
    for (const f of this.floats) { f.life -= dt / 900; f.y += f.vy * dt / 16; }
    this.floats = this.floats.filter(f => f.life > 0);
    for (const p of this.fx) { p.life -= dt / 500; p.x += (p.vx || 0) * dt / 16; p.y += (p.vy || 0) * dt / 16; }
    this.fx = this.fx.filter(p => p.life > 0);
    for (const b of this.banners) b.life -= dt;
    this.banners = this.banners.filter(b => b.life > 0);
    for (const u of this.units) if (u.flash > 0) u.flash -= dt / 200;
    if (this.judgeFlash > 0) this.judgeFlash -= dt / 600;
  }

  draw() {
    const ctx = this.ctx;
    const { canvas } = this;
    ctx.setTransform(this.art * this.zoom, 0, 0, this.art * this.zoom, 0, 0);
    ctx.imageSmoothingEnabled = false;
    // sky bands
    const bg = this.mission.map === "lava" ? ["#2a1830", "#3a2040", "#4a2848"] : this.mission.map === "snow" ? ["#b9d4ee", "#d2e6f6", "#e8f2fb"] : ["#6fb4e8", "#8cc6ee", "#b0daf4"];
    const bh = Math.ceil(this.lh / 3);
    bg.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(0, i * bh, this.lw, bh + 1); });
    // pixel clouds
    ctx.fillStyle = this.mission.map === "lava" ? "#5a3858" : "#f4fbff";
    const clouds = [[18, 18], [120, 34], [70, 52], [190, 22], [30, 78]];
    for (const [cx0, cy0] of clouds) {
      const cx = cx0 % Math.max(40, this.lw);
      ctx.fillRect(cx, cy0, 22, 4);
      ctx.fillRect(cx + 4, cy0 - 3, 12, 3);
      ctx.fillRect(cx + 8, cy0 - 5, 6, 2);
    }
    // distant hills
    const hill = this.mission.map === "snow" ? "#c5d8ea" : this.mission.map === "lava" ? "#3a2438" : "#5a9a6a";
    const hillD = this.mission.map === "snow" ? "#a9c2dc" : this.mission.map === "lava" ? "#2a1828" : "#3f7a4e";
    ctx.fillStyle = hill;
    for (let x = 0; x < this.lw; x += 2) {
      const hh = 10 + Math.round(6 * Math.sin(x / 23) + 4 * Math.sin(x / 9));
      ctx.fillRect(x, bh * 2 - hh, 2, hh + 4);
    }
    // lower meadow band so portrait letterboxing reads as scenery, not empty sky
    const groundY = Math.round(this.lh * 0.62);
    ctx.fillStyle = this.mission.map === "lava" ? "#3a2030" : this.mission.map === "snow" ? "#d5e6f4" : "#7ec86a";
    ctx.fillRect(0, groundY, this.lw, this.lh - groundY);
    ctx.fillStyle = hillD;
    for (let x = 0; x < this.lw; x += 2) {
      const hh = 8 + Math.round(5 * Math.sin(x / 17 + 1) + 3 * Math.sin(x / 7));
      ctx.fillRect(x, groundY - hh, 2, hh + 2);
    }
    // pixel trees along the lower band
    const treeCol = this.mission.map === "snow" ? "#dfeaf6" : this.mission.map === "lava" ? "#5a3040" : "#2f7a32";
    const trunk = "#6b4422";
    for (let i = 0; i < 7; i++) {
      const tx = Math.round((i + 0.5) * this.lw / 7) + ((i * 13) % 7) - 3;
      const ty = groundY + 10 + (i % 3) * 8;
      if (ty > this.lh - 8) continue;
      ctx.fillStyle = trunk; ctx.fillRect(tx, ty + 6, 2, 5);
      ctx.fillStyle = treeCol;
      ctx.fillRect(tx - 4, ty + 2, 10, 5);
      ctx.fillRect(tx - 3, ty, 8, 3);
      ctx.fillRect(tx - 1, ty - 2, 4, 2);
    }

    const { w, h } = this.map;
    const drawList = [];
    for (let s = 0; s <= w + h - 2; s++) {
      for (let x = 0; x < w; x++) {
        const y = s - x;
        if (y < 0 || y >= h) continue;
        this.drawTile(ctx, x, y);
        const u = this.units.find(q => !q.jailed && Math.round(q.vx ?? q.x) === x && Math.round(q.vy ?? q.y) === y && (q.vx !== undefined || (q.x === x && q.y === y)));
        // draw units standing on this tile
        for (const un of this.units) {
          if (un.jailed) continue;
          const ux = un.vx ?? un.x, uy = un.vy ?? un.y;
          if (Math.abs(ux - x) < 0.5 && Math.abs(uy - y) < 0.5) this.drawUnit(ctx, un);
        }
      }
    }
    // fx
    for (const p of this.fx) {
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      if (p.slash) {
        ctx.fillRect(Math.round(p.x - 6), Math.round(p.y), 12, 1);
        ctx.fillRect(Math.round(p.x - 4), Math.round(p.y - 2), 8, 1);
        ctx.fillRect(Math.round(p.x - 2), Math.round(p.y + 2), 6, 1);
      } else ctx.fillRect(Math.round(p.x), Math.round(p.y), 2, 2);
    }
    ctx.globalAlpha = 1;
    for (const f of this.floats) {
      ctx.globalAlpha = Math.max(0, Math.min(1, f.life * 1.5));
      ctx.font = "7px 'Silkscreen', monospace";
      ctx.textAlign = "center";
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#1b1424";
      ctx.strokeText(f.text, Math.round(f.x), Math.round(f.y));
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, Math.round(f.x), Math.round(f.y));
    }
    ctx.globalAlpha = 1;
    // judge banner
    if (this.banners.length) {
      const b = this.banners[this.banners.length - 1];
      const bw = Math.min(this.lw - 12, 180);
      const bx = (this.lw - bw) / 2;
      const by = this.lh * 0.28;
      ctx.fillStyle = "#1b1424";
      ctx.fillRect(bx - 2, by - 2, bw + 4, 30);
      ctx.fillStyle = "#f6efd8";
      ctx.fillRect(bx, by, bw, 26);
      ctx.fillStyle = b.color;
      ctx.fillRect(bx, by, bw, 3);
      ctx.fillStyle = "#2a2040";
      ctx.font = "8px 'Silkscreen', monospace";
      ctx.textAlign = "center";
      ctx.fillText(b.title, this.lw / 2, by + 12);
      ctx.font = "7px 'Silkscreen', monospace";
      ctx.fillText(b.sub, this.lw / 2, by + 22);
    }
  }

  drawTile(ctx, x, y) {
    const tile = this.map.tiles[y][x];
    const pal = TERRAIN[tile.t] || TERRAIN.g;
    const c = this.tileTop(x, y);
    const cx = Math.round(c.x), cy = Math.round(c.y);
    const depth = tile.h * HS + (tile.t === "w" || tile.t === "l" ? 3 : 5);
    // sides
    for (let i = 0; i < TH / 2 + depth; i++) {
      // left face
    }
    this.face(ctx, cx, cy, depth, pal);
    // top diamond
    this.diamond(ctx, cx, cy, pal.top);
    // texture pixels
    ctx.fillStyle = pal.top2;
    if (tile.t === "g" || tile.t === "f") {
      ctx.fillRect(cx - 6, cy - 1, 2, 1); ctx.fillRect(cx + 3, cy + 1, 2, 1); ctx.fillRect(cx - 1, cy + 2, 1, 1);
    } else if (tile.t === "c" || tile.t === "s") {
      ctx.fillRect(cx - 5, cy, 4, 1); ctx.fillRect(cx + 2, cy - 2, 4, 1); ctx.fillRect(cx - 1, cy + 2, 3, 1);
    } else if (tile.t === "w") {
      const ph = Math.floor(this.time / 300 + x + y) % 2;
      ctx.fillStyle = "#7fb8f0";
      ctx.fillRect(cx - 6 + ph * 2, cy, 4, 1); ctx.fillRect(cx + 2 - ph, cy + 2, 3, 1);
    } else if (tile.t === "l") {
      const ph = Math.floor(this.time / 200 + x) % 2;
      ctx.fillStyle = "#ffd060";
      ctx.fillRect(cx - 4 + ph, cy, 3, 1); ctx.fillRect(cx + 2, cy - 2 + ph, 2, 1);
    } else if (tile.t === "n") {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(cx - 4, cy, 1, 1); ctx.fillRect(cx + 5, cy - 1, 1, 1);
    } else if (tile.t === "b") {
      ctx.fillStyle = pal.top2;
      ctx.fillRect(cx - 8, cy, 16, 1); ctx.fillRect(cx - 4, cy - 2, 8, 1);
    }
    if (tile.t === "f") {
      // small tree
      ctx.fillStyle = "#5a3a1e"; ctx.fillRect(cx - 1, cy - 6, 2, 5);
      ctx.fillStyle = "#2f7a32"; ctx.fillRect(cx - 4, cy - 12, 8, 6); ctx.fillRect(cx - 3, cy - 14, 6, 2);
      ctx.fillStyle = "#4aa04a"; ctx.fillRect(cx - 3, cy - 12, 3, 2);
    }
    // highlights
    const k = this.key(x, y);
    if (this.reach.has(k)) this.diamond(ctx, cx, cy, "rgba(70,140,255,0.55)");
    if (this.targets.some(([tx, ty]) => tx === x && ty === y)) this.diamond(ctx, cx, cy, "rgba(240,70,70,0.5)");
    if (this.active && this.active.x === x && this.active.y === y) this.diamondOutline(ctx, cx, cy, "#fff4a0");
  }

  diamond(ctx, cx, cy, color) {
    ctx.fillStyle = color;
    for (let j = -TH / 2; j < TH / 2; j++) {
      const half = (TH / 2 - Math.abs(j + 0.5)) * (TW / TH);
      ctx.fillRect(Math.round(cx - half), cy + j, Math.round(half * 2), 1);
    }
  }
  diamondOutline(ctx, cx, cy, color) {
    ctx.fillStyle = color;
    for (let j = -TH / 2; j < TH / 2; j++) {
      const half = (TH / 2 - Math.abs(j + 0.5)) * (TW / TH);
      ctx.fillRect(Math.round(cx - half), cy + j, 1, 1);
      ctx.fillRect(Math.round(cx + half) - 1, cy + j, 1, 1);
    }
  }
  face(ctx, cx, cy, depth, pal) {
    // left and right cliff faces under the diamond
    for (let j = 0; j < TH / 2; j++) {
      const half = (j + 0.5) * (TW / TH);
      const y = cy + j;
      ctx.fillStyle = pal.left;
      ctx.fillRect(Math.round(cx - TW / 2), y, Math.round(TW / 2 - half) + 1, depth);
      ctx.fillStyle = pal.right;
      ctx.fillRect(cx, y, Math.round(TW / 2 - half) + 1, depth);
    }
    // bottom point extension
    ctx.fillStyle = pal.left;
    ctx.fillRect(cx - 1, cy + TH / 2, 1, depth);
    ctx.fillStyle = pal.right;
    ctx.fillRect(cx, cy + TH / 2, 1, depth);
    // brick lines
    ctx.fillStyle = "rgba(0,0,0,0.18)";
    for (let d = 4; d < depth; d += 4) {
      ctx.fillRect(cx - TW / 2 + 1, cy + TH / 4 + d, TW / 2 - 2, 1);
      ctx.fillRect(cx + 1, cy + TH / 4 + d, TW / 2 - 2, 1);
    }
  }

  drawUnit(ctx, u) {
    const ux = u.vx ?? u.x, uy = u.vy ?? u.y;
    const x0 = Math.floor(ux), y0 = Math.floor(uy);
    const h = this.map.tiles[Math.max(0, Math.min(this.map.h - 1, y0))][Math.max(0, Math.min(this.map.w - 1, x0))].h;
    const sx = (ux - uy) * TW / 2 + this.cam.x;
    const sy = (ux + uy) * TH / 2 - h * HS + this.cam.y;
    const bob = Math.round(Math.sin(this.time / 280 + u.bob) * 1);
    const { view, flip } = facingView(u.facing);
    const frame = Math.floor(this.time / 400 + u.bob) % 2;
    const img = spriteCanvas(u.sprite, view, u.ko ? 0 : frame, flip);
    // shadow
    ctx.fillStyle = "rgba(20,20,40,0.28)";
    ctx.fillRect(Math.round(sx - 6), Math.round(sy - 1), 12, 3);
    // team ring
    ctx.fillStyle = u.team === "p" ? "#3f7dff" : "#e04040";
    ctx.fillRect(Math.round(sx - 7), Math.round(sy), 14, 1);
    const dx = Math.round(sx - 16), dy = Math.round(sy - 30 + bob);
    if (u.ko) ctx.globalAlpha = 0.45;
    if (u.flash > 0 && Math.floor(u.flash * 6) % 2 === 0) {
      ctx.drawImage(img, dx, dy);
      ctx.globalCompositeOperation = "source-atop";
    }
    ctx.drawImage(img, dx, dy);
    if (u.flash > 0) {
      // white flash overlay
      ctx.save();
      ctx.globalAlpha = Math.min(0.8, u.flash);
      ctx.drawImage(img, dx, dy);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    // facing arrow
    const fv = DIRS[u.facing];
    const ax = Math.round(sx + (fv[0] - fv[1]) * 9);
    const ay = Math.round(sy + (fv[0] + fv[1]) * 4 + 3);
    ctx.fillStyle = "#1b1424";
    ctx.fillRect(ax - 1, ay - 1, 4, 4);
    ctx.fillStyle = u.team === "p" ? "#ffe58a" : "#ff8a8a";
    ctx.fillRect(ax, ay, 2, 2);
    // hp pip
    if (!u.ko) {
      const wbar = 14;
      ctx.fillStyle = "#1b1424";
      ctx.fillRect(Math.round(sx - 7), dy - 2, wbar, 2);
      ctx.fillStyle = u.hp / u.maxhp > 0.35 ? "#5ad85a" : "#f0c040";
      ctx.fillRect(Math.round(sx - 7), dy - 2, Math.round(wbar * u.hp / u.maxhp), 2);
    }
    if (u.cards > 0) {
      ctx.fillStyle = u.jailed || u.cards >= 2 ? "#e03030" : "#f0d020";
      ctx.fillRect(dx + 22, dy + 2, 4, 5);
    }
  }

  setAuto(v) {
    this.auto = v;
    if (v && this.active && this.active.team === "p" && (this.mode === "menu" || this.mode === "move" || this.mode === "target" || this.mode === "actmenu")) {
      this.mode = "busy";
      this.reach = new Map(); this.targets = [];
      this.runAI(this.active);
    }
    this.emit();
  }
  setSpeed(s) { this.speed = s; this.emit(); }

  snapshot() {
    return {
      order: this.predictOrder(7),
      active: this.active,
      selected: this.selected || this.active,
      mode: this.mode,
      moved: this.moved,
      acted: this.acted,
      law: this.lawText(),
      judgeJP: this.judgeJP,
      auto: this.auto,
      speed: this.speed,
      items: this.items,
    };
  }
}
