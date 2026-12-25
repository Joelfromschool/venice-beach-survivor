// Outer Space Jam — original chilled synthwave engine (Web Audio)
// 108 BPM, A minor: pulsing saw arpeggio bass, detuned Juno-style pads,
// warm electric-piano chords, soft lead melody, gated-reverb snare & kick,
// plus pentatonic lock-on chimes synced to the song key.

const BPM = 108;
const STEP = 60 / BPM / 4; // 16th note
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

// chords: Am9, Fmaj7, Cmaj7, G6  (2 bars each)
const PROG = [
  { root: 33, tones: [57, 60, 64, 71, 72] },
  { root: 29, tones: [57, 60, 64, 65, 69] },
  { root: 36, tones: [55, 59, 60, 64, 67] },
  { root: 31, tones: [55, 59, 62, 64, 67] },
];
// lead melody (midi, 0 = rest), 16th grid, 64 steps per 4 bars, 2 phrases
const MEL_A = [
  76,0,0,72, 0,0,74,0, 0,76,0,0, 79,0,0,0,
  77,0,0,0, 76,0,72,0, 0,0,69,0, 0,0,0,0,
  72,0,0,76, 0,0,79,0, 0,81,0,0, 79,0,76,0,
  74,0,0,0, 71,0,0,74, 0,0,0,0, 0,0,0,0,
];
const MEL_B = [
  81,0,0,0, 79,0,76,0, 0,0,77,0, 76,0,0,0,
  72,0,0,74, 0,0,76,0, 0,0,0,0, 74,0,72,0,
  76,0,0,79, 0,0,81,0, 84,0,0,0, 81,0,79,0,
  79,0,0,0, 74,0,0,71, 0,0,74,0, 0,0,0,0,
];
// lock-on scale in A minor pentatonic ascending: A C D E G A C D
const LOCK_SCALE = [69, 72, 74, 76, 79, 81, 84, 86];

class SynthAudio {
  constructor() {
    this.ctx = null;
    this.bgmOn = localStorage.getItem("osj_bgm") !== "0";
    this.sfxOn = localStorage.getItem("osj_sfx") !== "0";
    this.track = null;
    this.step = 0;
    this.nextTime = 0;
    this.timer = null;
    this.intensity = 0; // 0 title, 1 stage, 2 boss
  }

  init() {
    if (this.ctx) { if (this.ctx.state === "suspended") this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ctx = this.ctx = new AC();
    this.master = ctx.createGain(); this.master.gain.value = 0.9;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.ratio.value = 4;
    this.master.connect(comp); comp.connect(ctx.destination);

    this.bgmBus = ctx.createGain(); this.bgmBus.gain.value = this.bgmOn ? 0.55 : 0;
    this.sfxBus = ctx.createGain(); this.sfxBus.gain.value = this.sfxOn ? 0.8 : 0;
    this.bgmBus.connect(this.master); this.sfxBus.connect(this.master);

    // delay (dotted 8th) for lead & chimes
    this.delay = ctx.createDelay(2);
    this.delay.delayTime.value = STEP * 3;
    const fb = ctx.createGain(); fb.gain.value = 0.38;
    const dlp = ctx.createBiquadFilter(); dlp.type = "lowpass"; dlp.frequency.value = 3200;
    this.delay.connect(dlp); dlp.connect(fb); fb.connect(this.delay);
    this.delaySend = ctx.createGain(); this.delaySend.gain.value = 0.35;
    this.delaySend.connect(this.delay); dlp.connect(this.bgmBus);
    this.sfxDelaySend = ctx.createGain(); this.sfxDelaySend.gain.value = 0.3;
    this.sfxDelaySend.connect(this.delay);

    // reverb (generated impulse)
    this.reverb = ctx.createConvolver();
    const len = Math.floor(ctx.sampleRate * 2.4);
    const ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
    }
    this.reverb.buffer = ir;
    this.revSend = ctx.createGain(); this.revSend.gain.value = 0.5;
    this.revSend.connect(this.reverb); this.reverb.connect(this.bgmBus);
    this.sfxRev = ctx.createGain(); this.sfxRev.gain.value = 0.35;
    this.sfxRev.connect(this.reverb); this.reverb.connect(this.sfxBus);

    // sidechain duck bus for pads
    this.padBus = ctx.createGain(); this.padBus.gain.value = 1;
    this.padBus.connect(this.bgmBus); this.padBus.connect(this.revSend);

    // noise buffer
    const nl = ctx.sampleRate * 1.5;
    this.noise = ctx.createBuffer(1, nl, ctx.sampleRate);
    const nd = this.noise.getChannelData(0);
    for (let i = 0; i < nl; i++) nd[i] = Math.random() * 2 - 1;
  }

  setBgm(on) {
    this.bgmOn = on; localStorage.setItem("osj_bgm", on ? "1" : "0");
    if (this.bgmBus) this.bgmBus.gain.setTargetAtTime(on ? 0.55 : 0, this.ctx.currentTime, 0.05);
  }
  setSfx(on) {
    this.sfxOn = on; localStorage.setItem("osj_sfx", on ? "1" : "0");
    if (this.sfxBus) this.sfxBus.gain.setTargetAtTime(on ? 0.8 : 0, this.ctx.currentTime, 0.05);
  }

  // ---------- instruments ----------
  env(g, t, a, d, s, r, peak, dur) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.linearRampToValueAtTime(peak * s, t + a + d);
    g.gain.setValueAtTime(peak * s, t + Math.max(a + d, dur));
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(a + d, dur) + r);
  }
  osc(type, freq, t, detune = 0) {
    const o = this.ctx.createOscillator(); o.type = type; o.frequency.value = freq; o.detune.value = detune; o.start(t); return o;
  }
  bass(m, t, dur) {
    const ctx = this.ctx, f = mtof(m);
    const g = ctx.createGain();
    const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.Q.value = 7;
    lp.frequency.setValueAtTime(1800, t); lp.frequency.exponentialRampToValueAtTime(260, t + dur * 0.9);
    const o1 = this.osc("sawtooth", f, t, -6), o2 = this.osc("sawtooth", f, t, 7), o3 = this.osc("square", f / 2, t);
    const g3 = ctx.createGain(); g3.gain.value = 0.35;
    o1.connect(lp); o2.connect(lp); o3.connect(g3); g3.connect(lp); lp.connect(g);
    g.connect(this.bgmBus);
    this.env(g, t, 0.005, 0.08, 0.55, 0.05, 0.22, dur * 0.8);
    const end = t + dur + 0.1; o1.stop(end); o2.stop(end); o3.stop(end);
  }
  pad(tones, t, dur) {
    const ctx = this.ctx;
    const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 1500; lp.Q.value = 0.8;
    const g = ctx.createGain();
    lp.connect(g); g.connect(this.padBus);
    const oscs = [];
    for (const m of tones) for (const dt of [-9, 8]) {
      const o = this.osc("sawtooth", mtof(m), t, dt); o.connect(lp); oscs.push(o);
    }
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.045, t + 0.9);
    g.gain.setValueAtTime(0.045, t + dur - 0.3);
    g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.6);
    for (const o of oscs) o.stop(t + dur + 0.8);
  }
  epiano(tones, t, dur) {
    const ctx = this.ctx;
    for (const m of tones) {
      const f = mtof(m);
      const o = this.osc("sine", f, t);
      const mod = this.osc("sine", f * 2, t);
      const mg = ctx.createGain(); mg.gain.setValueAtTime(f * 0.6, t); mg.gain.exponentialRampToValueAtTime(1, t + 0.4);
      mod.connect(mg); mg.connect(o.frequency);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.05, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(this.bgmBus); g.connect(this.revSend);
      o.stop(t + dur + 0.05); mod.stop(t + dur + 0.05);
    }
  }
  lead(m, t, dur) {
    const ctx = this.ctx, f = mtof(m);
    const o = this.osc("triangle", f, t);
    const o2 = this.osc("sawtooth", f, t, 5);
    const g2 = ctx.createGain(); g2.gain.value = 0.25;
    const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 2600;
    // vibrato
    const lfo = this.osc("sine", 5.2, t); const lg = ctx.createGain(); lg.gain.value = 4;
    lfo.connect(lg); lg.connect(o.detune); lg.connect(o2.detune);
    const g = ctx.createGain();
    o.connect(lp); o2.connect(g2); g2.connect(lp); lp.connect(g);
    g.connect(this.bgmBus); g.connect(this.delaySend); g.connect(this.revSend);
    this.env(g, t, 0.03, 0.15, 0.7, 0.25, 0.11, dur);
    const end = t + dur + 0.3; o.stop(end); o2.stop(end); lfo.stop(end);
  }
  kick(t) {
    const ctx = this.ctx, o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
    g.gain.setValueAtTime(0.7, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
    o.connect(g); g.connect(this.bgmBus); o.start(t); o.stop(t + 0.35);
    // duck pads
    const p = this.padBus.gain; p.cancelScheduledValues(t); p.setValueAtTime(0.35, t); p.linearRampToValueAtTime(1, t + 0.3);
  }
  noiseSrc(t, dur) {
    const s = this.ctx.createBufferSource(); s.buffer = this.noise; s.start(t); s.stop(t + dur); return s;
  }
  snare(t) {
    const ctx = this.ctx;
    // gated reverb: noise burst through bandpass, flat gate then hard cut
    const s = this.noiseSrc(t, 0.3);
    const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 1900; bp.Q.value = 0.7;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.32, t + 0.004);
    g.gain.setValueAtTime(0.26, t + 0.2); g.gain.linearRampToValueAtTime(0.0001, t + 0.23);
    s.connect(bp); bp.connect(g); g.connect(this.bgmBus); g.connect(this.revSend);
    const o = ctx.createOscillator(); o.frequency.setValueAtTime(210, t); o.frequency.exponentialRampToValueAtTime(150, t + 0.08);
    const og = ctx.createGain(); og.gain.setValueAtTime(0.3, t); og.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    o.connect(og); og.connect(this.bgmBus); o.start(t); o.stop(t + 0.14);
  }
  hat(t, open) {
    const ctx = this.ctx, s = this.noiseSrc(t, open ? 0.25 : 0.06);
    const hp = ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 7500;
    const g = ctx.createGain(); const d = open ? 0.22 : 0.05;
    g.gain.setValueAtTime(open ? 0.08 : 0.06, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
    s.connect(hp); hp.connect(g); g.connect(this.bgmBus);
  }

  // ---------- sequencer ----------
  playBgm(track) {
    this.init(); if (!this.ctx) return;
    if (this.track === track && this.timer) return;
    this.track = track;
    this.intensity = track === "boss" ? 2 : track === "title" ? 0 : 1;
    if (!this.timer) {
      this.step = 0;
      this.nextTime = this.ctx.currentTime + 0.08;
      this.timer = setInterval(() => this.schedule(), 25);
    }
  }
  stopBgm() { if (this.timer) { clearInterval(this.timer); this.timer = null; } this.track = null; }
  schedule() {
    const ctx = this.ctx;
    while (this.nextTime < ctx.currentTime + 0.15) {
      this.playStep(this.step, this.nextTime);
      this.nextTime += STEP;
      this.step++;
    }
  }
  playStep(step, t) {
    const s16 = step % 16;           // bar position
    const bar = Math.floor(step / 16);
    const chord = PROG[Math.floor(bar / 2) % 4];
    const phrase = Math.floor(bar / 8) % 2;
    const inPhrase = step % 128;
    const inten = this.intensity;

    // drums
    if (inten > 0 || s16 % 8 === 0) {
      if (s16 % 4 === 0) this.kick(t);
    }
    if (inten > 0 && (s16 === 4 || s16 === 12)) this.snare(t);
    if (inten === 0 && s16 === 12 && bar % 2 === 1) this.snare(t);
    if (s16 % 2 === 1) this.hat(t, s16 === 15 && inten > 0);
    if (inten === 2 && s16 % 4 === 2) this.hat(t, false);

    // bass arpeggio: root, octave, fifth, octave pattern
    const arp = [0, 12, 7, 12, 0, 12, 10, 12];
    if (inten > 0 || s16 % 2 === 0) {
      const off = inten === 0 ? 0 : arp[s16 % 8];
      this.bass(chord.root + off + (inten === 0 ? 0 : 0), t, STEP * (inten === 0 ? 1.8 : 0.9));
    }
    // pads each 2 bars
    if (step % 32 === 0) this.pad(chord.tones, t, STEP * 32);
    // e-piano stab on offbeat "and" of 2
    if (s16 === 6 || (inten === 2 && s16 === 14)) this.epiano(chord.tones.slice(1, 4).map(m => m + 12), t, STEP * 6);
    // melody
    if (bar >= 4 || inten > 0) {
      const mel = (phrase === 0 ? MEL_A : MEL_B)[inPhrase % 64];
      if (mel) {
        let len = 1; while (len < 6 && ((phrase === 0 ? MEL_A : MEL_B)[(inPhrase + len) % 64]) === 0) len++;
        this.lead(mel + (inten === 2 ? 0 : 0), t, STEP * Math.max(2, len) * 0.9);
      }
    }
  }

  // ---------- sfx ----------
  tone(type, f0, f1, t, dur, peak, dest) {
    const ctx = this.ctx, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest || this.sfxBus);
    o.start(t); o.stop(t + dur + 0.05);
    return g;
  }
  sfx(name, arg = 0) {
    this.init(); if (!this.ctx) return;
    const t = this.ctx.currentTime + 0.001;
    switch (name) {
      case "tap": this.tone("sine", 880, 1320, t, 0.08, 0.15); break;
      case "pulse": {
        this.tone("square", 1400, 500, t, 0.12, 0.09);
        this.tone("sawtooth", 900, 300, t, 0.1, 0.05);
        break;
      }
      case "lock": {
        const m = LOCK_SCALE[Math.min(7, arg)];
        const f = mtof(m + 12);
        const g = this.tone("sine", f, f, t, 0.55, 0.22);
        g.connect(this.sfxDelaySend);
        this.tone("triangle", f * 2, f * 2, t, 0.25, 0.06);
        this.tone("sine", f * 3, f * 3, t, 0.12, 0.03);
        break;
      }
      case "launch": {
        const n = Math.max(1, arg);
        for (let i = 0; i < n; i++) {
          const tt = t + i * 0.045;
          this.tone("sawtooth", 300 + i * 60, 1800 + i * 120, tt, 0.28, 0.07);
        }
        break;
      }
      case "explode": {
        const s = this.noiseSrc(t, 0.6);
        const lp = this.ctx.createBiquadFilter(); lp.type = "lowpass";
        lp.frequency.setValueAtTime(4000, t); lp.frequency.exponentialRampToValueAtTime(200, t + 0.5);
        const g = this.ctx.createGain(); g.gain.setValueAtTime(0.35 + arg * 0.05, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
        s.connect(lp); lp.connect(g); g.connect(this.sfxBus); g.connect(this.sfxRev);
        this.tone("sine", 180, 40, t, 0.4, 0.3);
        const fm = LOCK_SCALE[Math.min(7, arg)];
        const cg = this.tone("sine", mtof(fm + 12), mtof(fm + 12), t + 0.02, 0.5, 0.1);
        cg.connect(this.sfxDelaySend);
        break;
      }
      case "orbpop": this.tone("sine", 1200, 2400, t, 0.12, 0.12); this.tone("triangle", 600, 1800, t, 0.1, 0.06); break;
      case "hit": {
        this.tone("sawtooth", 220, 60, t, 0.35, 0.25);
        const s = this.noiseSrc(t, 0.3); const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.25, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
        s.connect(g); g.connect(this.sfxBus);
        break;
      }
      case "nova": {
        this.tone("sawtooth", 80, 900, t, 1.2, 0.18);
        this.tone("sine", 60, 30, t, 1.4, 0.5);
        const s = this.noiseSrc(t, 1.4); const bp = this.ctx.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = 1.2;
        bp.frequency.setValueAtTime(300, t); bp.frequency.exponentialRampToValueAtTime(6000, t + 0.8);
        const g = this.ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.3, t + 0.3); g.gain.exponentialRampToValueAtTime(0.001, t + 1.4);
        s.connect(bp); bp.connect(g); g.connect(this.sfxBus); g.connect(this.sfxRev);
        [0, 2, 4, 7].forEach((iv, i) => this.tone("triangle", mtof(81 + iv), mtof(81 + iv), t + 0.5 + i * 0.06, 0.8, 0.08));
        break;
      }
      case "charge": this.tone("sine", 600, 1200, t, 0.2, 0.08); break;
      case "clear": [69, 72, 76, 81, 84].forEach((m, i) => this.tone("triangle", mtof(m), mtof(m), t + i * 0.13, 0.6, 0.14)); break;
      case "over": [69, 65, 64, 57].forEach((m, i) => this.tone("sawtooth", mtof(m), mtof(m), t + i * 0.25, 0.7, 0.1)); break;
      case "warn": this.tone("square", 660, 660, t, 0.12, 0.06); this.tone("square", 660, 660, t + 0.2, 0.12, 0.06); break;
      case "boss": this.tone("sawtooth", 55, 40, t, 1.6, 0.3); break;
    }
  }
}

export const audio = new SynthAudio();
