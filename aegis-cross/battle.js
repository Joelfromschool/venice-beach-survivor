// Aegis Cross — Guardian Cross Sequential 1v1 Auto-Turn Battle Engine
import { GUARDIAN_MAP, SKILLS, ELEMENTS, elementMultiplier, calcCardStats, unlockedSkills } from "./data.js";
import { audio } from "./audio.js";
import { t } from "./i18n.js";

function makeFighter(card, side) {
  const def = GUARDIAN_MAP[card.gid];
  const st = calcCardStats(card);
  return {
    side,
    card,
    def,
    maxHp: st.hp,
    hp: st.hp,
    maxMp: st.mp,
    mp: st.mp,
    atk: st.atk,
    defStat: st.def,
    agi: st.agi,
    wis: st.wis,
    skills: unlockedSkills(card),
    revivedOnce: false,
  };
}

export class BattleEngine {
  constructor(opts) {
    this.lang = opts.lang || "en";
    this.playerQueue = opts.playerDeck.map(c => makeFighter(c, "player"));
    this.foeQueue = opts.foeDeck.map(c => makeFighter(c, "foe"));
    this.pIdx = 0;
    this.fIdx = 0;
    this.speed = 1;
    this.running = false;
    this.timer = null;
    this.onRender = opts.onRender;
    this.onComplete = opts.onComplete;
    this.logs = [];
    this.fx = null;
  }

  get player() { return this.playerQueue[this.pIdx]; }
  get foe() { return this.foeQueue[this.fIdx]; }

  setSpeed(sp) { this.speed = sp; }

  start() {
    this.running = true;
    audio.playMusic("battle");
    this._log(t(this.lang, "battleIntro", { a: this._name(this.player) }));
    this._emit();
    this._scheduleNext(550);
  }

  stop() {
    this.running = false;
    if (this.timer) { clearTimeout(this.timer); this.timer = null; }
  }

  skip() {
    if (!this.running) return;
    if (this.timer) clearTimeout(this.timer);
    let guard = 0;
    while (this.running && guard++ < 250) {
      this._stepTurn(true);
    }
  }

  _name(f) {
    return this.lang === "ja" ? f.def.ja : f.def.en;
  }

  _log(msg) {
    this.logs.unshift(msg);
    if (this.logs.length > 6) this.logs.pop();
  }

  _scheduleNext(ms) {
    if (!this.running) return;
    this.timer = setTimeout(() => this._stepTurn(false), Math.max(120, ms / this.speed));
  }

  _emit() {
    if (this.onRender) {
      this.onRender({
        player: this.player,
        foe: this.foe,
        playerLeft: this.playerQueue.length - this.pIdx,
        foeLeft: this.foeQueue.length - this.fIdx,
        logs: this.logs,
        fx: this.fx,
      });
    }
  }

  _pickSkill(actor) {
    const usable = actor.skills
      .map(id => SKILLS[id])
      .filter(sk => sk && actor.mp >= sk.mp);
    if (!usable.length) return null;
    // Heal if below 48% HP
    const healSk = usable.find(s => s.kind === "heal");
    if (healSk && actor.hp < actor.maxHp * 0.48) return healSk;
    // Prefer offensive/buff skills 68% of turns
    const pool = usable.filter(s => s.kind !== "revive" && s.kind !== "heal");
    if (!pool.length) return null;
    if (Math.random() < 0.72) {
      return pool[Math.floor(Math.random() * pool.length)];
    }
    return null;
  }

  _executeAction(actor, target, silent) {
    const sk = this._pickSkill(actor);
    const aName = this._name(actor);
    const tName = this._name(target);

    if (!sk) {
      const em = elementMultiplier(actor.def.elem, target.def.elem);
      const raw = Math.max(45, (actor.atk * 0.56 - target.defStat * 0.26) * em * (0.9 + Math.random() * 0.2));
      const dmg = Math.round(raw);
      target.hp = Math.max(0, target.hp - dmg);
      if (!silent) audio.sfx("slash");
      const eff = em > 1.05 ? " " + t(this.lang, "superEff") : em < 0.95 ? " " + t(this.lang, "resisted") : "";
      this._log(`${t(this.lang, "normalAttack", { a: aName, b: tName })} ${t(this.lang, "dealtDmg", { dmg })}${eff}`);
      this.fx = { side: target.side, text: `-${dmg}`, kind: em > 1.05 ? "crit" : "dmg" };
      return;
    }

    actor.mp = Math.max(0, actor.mp - sk.mp);
    const skName = this.lang === "ja" ? sk.ja : sk.en;

    if (sk.kind === "heal") {
      const heal = Math.round(actor.maxHp * sk.mult);
      actor.hp = Math.min(actor.maxHp, actor.hp + heal);
      if (!silent) audio.sfx("heal");
      this._log(`${t(this.lang, "usedSkill", { a: aName, s: skName })} ${t(this.lang, "healed", { val: heal })}`);
      this.fx = { side: actor.side, text: `+${heal}`, kind: "heal" };
      return;
    }

    if (sk.kind === "buff") {
      if (sk.stat === "atk") actor.atk = Math.round(actor.atk * sk.mult);
      if (sk.stat === "def") actor.defStat = Math.round(actor.defStat * sk.mult);
      if (!silent) audio.sfx("heal");
      this._log(`${t(this.lang, "usedSkill", { a: aName, s: skName })} ${t(this.lang, "buffed", { a: aName, stat: t(this.lang, sk.stat) })}`);
      this.fx = { side: actor.side, text: skName, kind: "buff" };
      return;
    }

    if (sk.kind === "debuff") {
      if (sk.stat === "wis") target.wis = Math.round(target.wis * sk.mult);
      if (!silent) audio.sfx("spell");
      this._log(`${t(this.lang, "usedSkill", { a: aName, s: skName })} ${t(this.lang, "debuffed", { b: tName, stat: t(this.lang, sk.stat) })}`);
      this.fx = { side: target.side, text: skName, kind: "debuff" };
      return;
    }

    // Physical, Quick, Magic, or Drain
    const atkElem = sk.elem || actor.def.elem;
    const em = elementMultiplier(atkElem, target.def.elem);
    const isMag = sk.kind === "mag" || sk.kind === "drain";
    const offStat = isMag ? actor.wis : actor.atk;
    const defStat = isMag ? target.wis * 0.24 : target.defStat * 0.25;
    const dmg = Math.max(70, Math.round((offStat * 0.58 * sk.mult - defStat) * em * (0.92 + Math.random() * 0.16)));
    target.hp = Math.max(0, target.hp - dmg);
    if (sk.kind === "drain") {
      actor.hp = Math.min(actor.maxHp, actor.hp + Math.round(dmg * 0.45));
    }
    if (!silent) audio.sfx(isMag ? "spell" : "slash");
    const eff = em > 1.05 ? " " + t(this.lang, "superEff") : em < 0.95 ? " " + t(this.lang, "resisted") : "";
    this._log(`${t(this.lang, "usedSkill", { a: aName, s: skName })} ${t(this.lang, "dealtDmg", { dmg })}${eff}`);
    this.fx = { side: target.side, text: `-${dmg}`, kind: em > 1.05 ? "crit" : "dmg" };
  }

  _checkKO(defender, silent) {
    if (defender.hp > 0) return false;
    // Check Revival passive skill
    if (!defender.revivedOnce && defender.skills.includes("revival") && defender.mp >= SKILLS.revival.mp) {
      defender.revivedOnce = true;
      defender.mp -= SKILLS.revival.mp;
      defender.hp = Math.round(defender.maxHp * 0.55);
      if (!silent) audio.sfx("heal");
      this._log(t(this.lang, "revived", { a: this._name(defender) }));
      this.fx = { side: defender.side, text: "REVIVE!", kind: "heal" };
      return false;
    }
    this._log(t(this.lang, "koMsg", { b: this._name(defender) }));
    if (defender.side === "foe") this.fIdx++;
    else this.pIdx++;
    return true;
  }

  _stepTurn(silent) {
    if (!this.running) return;
    if (this.fIdx >= this.foeQueue.length || this.pIdx >= this.playerQueue.length) {
      this._finish(silent);
      return;
    }

    // AGI determines who strikes first (Quick Strike gives priority!)
    const p = this.player;
    const f = this.foe;
    const pFast = p.agi + (p.skills.includes("quick") ? 180 : 0);
    const fFast = f.agi + (f.skills.includes("quick") ? 180 : 0);
    const first = pFast >= fFast ? p : f;
    const second = first === p ? f : p;

    this._executeAction(first, second, silent);
    const ko1 = this._checkKO(second, silent);

    if (!ko1 && second.hp > 0) {
      this._executeAction(second, first, silent);
      this._checkKO(first, silent);
    }

    if (this.fIdx >= this.foeQueue.length || this.pIdx >= this.playerQueue.length) {
      this._finish(silent);
      return;
    }

    if (!silent) {
      this._emit();
      this._scheduleNext(760);
    }
  }

  _finish(silent) {
    this.running = false;
    if (this.timer) { clearTimeout(this.timer); this.timer = null; }
    const win = this.fIdx >= this.foeQueue.length;
    audio.playMusic("hub");
    audio.sfx(win ? "win" : "lose");
    this._emit();
    if (this.onComplete) this.onComplete({ win, remaining: Math.max(0, this.playerQueue.length - this.pIdx) });
  }
}
