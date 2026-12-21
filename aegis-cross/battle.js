// Aegis Cross v2.0.0 — Authentic Guardian Cross Battle Simulation & Full-Stage VFX Engine
import { GUARDIAN_MAP, SKILLS, ELEMENTS, calcCardStats, unlockedSkills, elementMultiplier } from "./data.js";

function makeFighter(card, side, idx) {
  const def = GUARDIAN_MAP[card.gid];
  const st = calcCardStats(card);
  return {
    side,
    idx,
    card,
    def,
    maxHp: st.hp,
    hp: st.hp,
    maxMp: st.mp,
    mp: st.mp,
    base: st,
    buffs: { atk: 0, def: 0, agi: 0, wis: 0, psn: false },
    skills: unlockedSkills(card),
    revived: false,
    usedOpener: false,
  };
}

function statVal(f, k) {
  const b = f.buffs[k] || 0;
  return Math.max(40, Math.round(f.base[k] * (1 + b * 0.22)));
}

export function simulateBattle(playerCards, enemyCards) {
  const pTeam = playerCards.map((c, i) => makeFighter(c, "p", i));
  const eTeam = enemyCards.map((c, i) => makeFighter(c, "e", i));
  const events = [];

  let pi = 0, ei = 0;
  const snap = (f) => ({
    idx: f.idx,
    gid: f.card.gid,
    lv: f.card.lv,
    type: f.card.type,
    hp: f.hp,
    maxHp: f.maxHp,
    mp: f.mp,
    maxMp: f.maxMp,
    buffs: { ...f.buffs },
  });

  if (pTeam[pi]) events.push({ type: "enter", side: "p", fighter: snap(pTeam[pi]) });
  if (eTeam[ei]) events.push({ type: "enter", side: "e", fighter: snap(eTeam[ei]) });

  let guard = 0;
  while (pi < pTeam.length && ei < eTeam.length && guard < 260) {
    guard++;
    const pf = pTeam[pi];
    const ef = eTeam[ei];

    // Determine turn order by AGI (Quick Strike goes first on opener)
    const pQuick = !pf.usedOpener && pf.skills.includes("quick");
    const eQuick = !ef.usedOpener && ef.skills.includes("quick");
    let order = [pf, ef];
    if (eQuick && !pQuick) order = [ef, pf];
    else if (!pQuick && !eQuick && statVal(ef, "agi") > statVal(pf, "agi")) order = [ef, pf];

    for (const actor of order) {
      if (pf.hp <= 0 || ef.hp <= 0) break;
      const target = actor === pf ? ef : pf;

      // Choose skill or basic physical attack
      let chosenSkill = null;
      if (!actor.usedOpener && actor.skills.includes("quick") && actor.mp >= (SKILLS.quick?.mp || 120)) {
        chosenSkill = "quick";
        actor.usedOpener = true;
      } else {
        actor.usedOpener = true;
        // Prefer heal if below 48% HP
        const healSk = actor.skills.find(s => SKILLS[s]?.kind === "heal" && actor.mp >= SKILLS[s].mp);
        if (healSk && actor.hp < actor.maxHp * 0.48 && Math.random() < 0.72) {
          chosenSkill = healSk;
        } else {
          // Otherwise roll buff or offensive skill
          const usable = actor.skills.filter(s => {
            const sk = SKILLS[s];
            if (!sk || actor.mp < sk.mp || sk.kind === "passive" || s === "revival") return false;
            if (sk.kind === "heal") return actor.hp < actor.maxHp * 0.55;
            if (sk.kind === "buff") return Math.random() < 0.35;
            return true;
          });
          if (usable.length && Math.random() < 0.64) {
            chosenSkill = usable[Math.floor(Math.random() * usable.length)];
          }
        }
      }

      if (chosenSkill) {
        const sk = SKILLS[chosenSkill];
        actor.mp = Math.max(0, actor.mp - sk.mp);
        events.push({
          type: "skill",
          side: actor.side,
          skId: chosenSkill,
          elem: sk.elem || actor.def.elem,
          actor: snap(actor),
        });

        if (sk.kind === "heal") {
          const amt = Math.round(actor.maxHp * (sk.pow || 0.38));
          actor.hp = Math.min(actor.maxHp, actor.hp + amt);
          events.push({
            type: "heal",
            side: actor.side,
            amt,
            actor: snap(actor),
          });
        } else if (sk.kind === "buff") {
          const stat = sk.stat || "atk";
          actor.buffs[stat] = Math.min(2, (actor.buffs[stat] || 0) + 1);
          events.push({
            type: "buff",
            side: actor.side,
            stat,
            dir: 1,
            actor: snap(actor),
          });
        } else if (sk.kind === "debuff") {
          const stat = sk.stat || "wis";
          target.buffs[stat] = Math.max(-2, (target.buffs[stat] || 0) - 1);
          if (sk.elem === "poison") target.buffs.psn = true;
          events.push({
            type: "buff",
            side: target.side,
            stat,
            dir: -1,
            actor: snap(target),
          });
        } else {
          // Offensive magic or physical skill
          const isMag = sk.kind === "mag" || sk.kind === "drain";
          const atkStat = isMag ? statVal(actor, "wis") : statVal(actor, "atk");
          const defStat = isMag ? statVal(target, "wis") * 0.62 : statVal(target, "def") * 0.62;
          const elem = sk.elem || actor.def.elem;
          const mult = elementMultiplier(elem, target.def.elem);
          const crit = Math.random() < 0.14;
          const raw = Math.max(45, (atkStat * (sk.pow || 1.35) - defStat * 0.55));
          const dmg = Math.max(35, Math.round(raw * mult * (crit ? 1.35 : 1) * (0.92 + Math.random() * 0.16)));
          target.hp = Math.max(0, target.hp - dmg);
          const eff = crit ? "crit" : mult > 1.05 ? "weak" : mult < 0.95 ? "resist" : "normal";

          if (sk.kind === "drain") {
            const heal = Math.round(dmg * 0.45);
            actor.hp = Math.min(actor.maxHp, actor.hp + heal);
          }

          events.push({
            type: "attack",
            side: actor.side,
            targetSide: target.side,
            isMag,
            elem,
            skId: chosenSkill,
            dmg,
            eff,
            actor: snap(actor),
            target: snap(target),
          });
        }
      } else {
        // Basic physical lunge clash
        const atkStat = statVal(actor, "atk");
        const defStat = statVal(target, "def") * 0.65;
        const mult = elementMultiplier(actor.def.elem, target.def.elem);
        const crit = Math.random() < 0.12;
        const raw = Math.max(40, atkStat * 0.96 - defStat * 0.52);
        const dmg = Math.max(28, Math.round(raw * mult * (crit ? 1.35 : 1) * (0.92 + Math.random() * 0.16)));
        target.hp = Math.max(0, target.hp - dmg);
        const eff = crit ? "crit" : mult > 1.05 ? "weak" : mult < 0.95 ? "resist" : "normal";

        events.push({
          type: "attack",
          side: actor.side,
          targetSide: target.side,
          isMag: false,
          elem: actor.def.elem,
          skId: null,
          dmg,
          eff,
          actor: snap(actor),
          target: snap(target),
        });
      }

      // Poison tick
      if (target.hp > 0 && target.buffs.psn) {
        const pdmg = Math.max(25, Math.round(target.maxHp * 0.08));
        target.hp = Math.max(0, target.hp - pdmg);
        events.push({
          type: "poison",
          side: target.side,
          dmg: pdmg,
          target: snap(target),
        });
      }

      // Check KO & Revival
      if (target.hp <= 0) {
        if (!target.revived && target.skills.includes("revival") && Math.random() < 0.65) {
          target.revived = true;
          target.hp = Math.round(target.maxHp * 0.42);
          events.push({ type: "skill", side: target.side, skId: "revival", elem: "light", actor: snap(target) });
          events.push({ type: "heal", side: target.side, amt: target.hp, actor: snap(target) });
        } else {
          events.push({ type: "ko", side: target.side, idx: target.idx, target: snap(target) });
          if (target.side === "p") {
            pi++;
            if (pTeam[pi]) events.push({ type: "enter", side: "p", fighter: snap(pTeam[pi]) });
          } else {
            ei++;
            if (eTeam[ei]) events.push({ type: "enter", side: "e", fighter: snap(eTeam[ei]) });
          }
          break;
        }
      }
    }
  }

  const win = ei >= eTeam.length && pi < pTeam.length;
  events.push({ type: "end", win });
  return { win, events };
}

// === Full-Stage Canvas VFX Renderer for Guardian Cross Battles ===
export class BattleVFX {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.particles = [];
    this.slashes = [];
    this.rings = [];
    this.bolts = [];
    this.running = false;
    this.raf = null;
    this.lastT = 0;
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.resize();
    this.lastT = performance.now();
    const loop = (now) => {
      if (!this.running) return;
      const dt = Math.min(0.05, (now - this.lastT) / 1000);
      this.lastT = now;
      this._update(dt);
      this._draw();
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  stop() {
    this.running = false;
    if (this.raf) cancelAnimationFrame(this.raf);
    this.particles = [];
    this.slashes = [];
    this.rings = [];
    this.bolts = [];
  }

  resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const r = this.canvas.getBoundingClientRect();
    const w = Math.max(240, Math.round(r.width));
    const h = Math.max(200, Math.round(r.height));
    if (this.canvas.width !== w * dpr || this.canvas.height !== h * dpr) {
      this.canvas.width = w * dpr;
      this.canvas.height = h * dpr;
    }
    this.w = w;
    this.h = h;
    this.dpr = dpr;
  }

  spawnSlash(x, y, elem = "fire") {
    const col = ELEMENTS[elem]?.color || "#ffffff";
    this.slashes.push({ x, y, ang: -0.7 + Math.random() * 0.4, life: 0.28, maxLife: 0.28, col });
    this.slashes.push({ x, y, ang: 0.55 + Math.random() * 0.3, life: 0.28, maxLife: 0.28, col: "#fff6d6" });
    for (let i = 0; i < 18; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = 90 + Math.random() * 200;
      this.particles.push({
        x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
        r: 2.5 + Math.random() * 3.5, life: 0.38, maxLife: 0.38, col: i % 2 ? col : "#fff5cc"
      });
    }
  }

  spawnSpell(x, y, elem = "fire") {
    const col = ELEMENTS[elem]?.color || "#ff7b3b";
    // Iconic Guardian Cross multi-orb explosion!
    this.rings.push({ x, y, r: 10, maxR: 92, life: 0.42, maxLife: 0.42, col });
    if (elem === "lightning") {
      // Jagged lightning bolt from top of stage to card
      const pts = [];
      for (let i = 0; i <= 7; i++) {
        pts.push({
          x: x + (i === 0 || i === 7 ? 0 : (Math.random() - 0.5) * 44),
          y: (y - 160) + (160 * i) / 7
        });
      }
      this.bolts.push({ pts, life: 0.34, maxLife: 0.34, col: "#fff480" });
    }
    const count = elem === "fire" ? 34 : 28;
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = 40 + Math.random() * 210;
      const ox = (Math.random() - 0.5) * 46;
      const oy = (Math.random() - 0.5) * 62;
      this.particles.push({
        x: x + ox, y: y + oy,
        vx: Math.cos(a) * s, vy: Math.sin(a) * s - (elem === "fire" ? 35 : 0),
        r: elem === "fire" ? (6 + Math.random() * 11) : (3 + Math.random() * 6),
        life: 0.45 + Math.random() * 0.25, maxLife: 0.7,
        col: i % 3 === 0 ? "#ffffff" : col
      });
    }
  }

  spawnHeal(x, y) {
    this.rings.push({ x, y, r: 14, maxR: 78, life: 0.48, maxLife: 0.48, col: "#52f29c" });
    for (let i = 0; i < 20; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 70,
        y: y + 40 + (Math.random() - 0.5) * 30,
        vx: (Math.random() - 0.5) * 24,
        vy: -80 - Math.random() * 90,
        r: 3 + Math.random() * 3,
        life: 0.55, maxLife: 0.55,
        col: i % 2 ? "#7dffb8" : "#fff7b8"
      });
    }
  }

  spawnKO(x, y) {
    this.rings.push({ x, y, r: 16, maxR: 110, life: 0.52, maxLife: 0.52, col: "#ff5c5c" });
    for (let i = 0; i < 36; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = 60 + Math.random() * 230;
      this.particles.push({
        x: x + (Math.random() - 0.5) * 60,
        y: y + (Math.random() - 0.5) * 80,
        vx: Math.cos(a) * s, vy: Math.sin(a) * s,
        r: 3.5 + Math.random() * 5,
        life: 0.62, maxLife: 0.62,
        col: i % 3 === 0 ? "#ffffff" : i % 2 ? "#ff6b6b" : "#ffd27a"
      });
    }
  }

  _update(dt) {
    for (const p of this.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= Math.pow(0.2, dt);
      p.vy *= Math.pow(0.2, dt);
      p.life -= dt;
    }
    this.particles = this.particles.filter(p => p.life > 0);
    for (const s of this.slashes) s.life -= dt;
    this.slashes = this.slashes.filter(s => s.life > 0);
    for (const r of this.rings) {
      r.life -= dt;
      r.r = r.maxR * (1 - r.life / r.maxLife);
    }
    this.rings = this.rings.filter(r => r.life > 0);
    for (const b of this.bolts) b.life -= dt;
    this.bolts = this.bolts.filter(b => b.life > 0);
  }

  _draw() {
    const ctx = this.ctx;
    const dpr = this.dpr || 1;
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, this.w, this.h);

    // Expanding shock rings
    for (const r of this.rings) {
      const a = Math.max(0, r.life / r.maxLife);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.strokeStyle = r.col;
      ctx.lineWidth = 5 * a;
      ctx.shadowBlur = 16;
      ctx.shadowColor = r.col;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Lightning bolts
    for (const b of this.bolts) {
      const a = Math.max(0, b.life / b.maxLife);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.strokeStyle = "#ffffff";
      ctx.shadowBlur = 18;
      ctx.shadowColor = b.col;
      ctx.lineWidth = 4;
      ctx.beginPath();
      b.pts.forEach((pt, idx) => idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y));
      ctx.stroke();
      ctx.restore();
    }

    // Slash arcs
    for (const s of this.slashes) {
      const a = Math.max(0, s.life / s.maxLife);
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.ang);
      ctx.globalAlpha = a;
      ctx.strokeStyle = s.col;
      ctx.shadowBlur = 14;
      ctx.shadowColor = s.col;
      ctx.lineWidth = 7 * a;
      ctx.beginPath();
      ctx.moveTo(-64, 0);
      ctx.quadraticCurveTo(0, -20, 64, 0);
      ctx.stroke();
      ctx.restore();
    }

    // Glowing elemental particles
    for (const p of this.particles) {
      const a = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = p.col;
      ctx.shadowBlur = 12;
      ctx.shadowColor = p.col;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * (0.5 + a * 0.5), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }
}
