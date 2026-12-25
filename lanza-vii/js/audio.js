// LANZA VII: Reactor One — original Web Audio soundtrack (100% original compositions)
export class AudioEngine {
  constructor() {
    this.ctx = null; this.master = null; this.music = null; this.sfx = null;
    this.muted = localStorage.getItem('lv7_muted') === '1';
    this.track = null; this.timer = null; this.step = 0; this.nextTime = 0; this.alarm = false;
  }
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain(); this.master.gain.value = this.muted ? 0 : 0.8;
    const comp = this.ctx.createDynamicsCompressor();
    this.master.connect(comp); comp.connect(this.ctx.destination);
    this.music = this.ctx.createGain(); this.music.gain.value = 0.55; this.music.connect(this.master);
    this.sfx = this.ctx.createGain(); this.sfx.gain.value = 0.8; this.sfx.connect(this.master);
    // simple feedback delay for space
    this.delay = this.ctx.createDelay(1.0); this.delay.delayTime.value = 0.27;
    this.fb = this.ctx.createGain(); this.fb.gain.value = 0.28;
    this.wet = this.ctx.createGain(); this.wet.gain.value = 0.22;
    this.delay.connect(this.fb); this.fb.connect(this.delay); this.delay.connect(this.wet); this.wet.connect(this.music);
    this.noiseBuf = this.ctx.createBuffer(1, this.ctx.sampleRate, this.ctx.sampleRate);
    const d = this.noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    if (this.track) { const t = this.track; this.track = null; this.play(t); }
  }
  setMuted(m) { this.muted = m; localStorage.setItem('lv7_muted', m ? '1' : '0'); if (this.master) this.master.gain.value = m ? 0 : 0.8; }
  midi(n) { return 440 * Math.pow(2, (n - 69) / 12); }

  tone(freq, t, dur, type, vol, dest, opts = {}) {
    const c = this.ctx; const o = c.createOscillator(); const g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (opts.slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, opts.slide), t + dur);
    if (opts.detune) o.detune.value = opts.detune;
    const a = opts.attack ?? 0.01;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + a);
    g.gain.setValueAtTime(vol, t + Math.max(a, dur * (opts.sustain ?? 0.6)));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let node = o;
    if (opts.filter) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(opts.filter, t); if (opts.filterEnd) f.frequency.exponentialRampToValueAtTime(opts.filterEnd, t + dur); o.connect(f); node = f; }
    node.connect(g); g.connect(dest || this.music);
    if (opts.echo) g.connect(this.delay);
    o.start(t); o.stop(t + dur + 0.05);
  }
  noise(t, dur, vol, freq, type = 'bandpass', dest) {
    const c = this.ctx; const s = c.createBufferSource(); s.buffer = this.noiseBuf;
    const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = 0.9;
    const g = c.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(dest || this.music); s.start(t); s.stop(t + dur + 0.02);
  }
  kick(t, vol = 0.9) { this.tone(150, t, 0.22, 'sine', vol, this.music, { slide: 40, attack: 0.002 }); }
  snare(t, vol = 0.35) { this.noise(t, 0.16, vol, 1800); this.tone(220, t, 0.08, 'triangle', vol * 0.5, this.music, { slide: 120 }); }
  hat(t, vol = 0.12) { this.noise(t, 0.04, vol, 8000, 'highpass'); }

  // ---------- music ----------
  play(name) {
    if (this.track === name) return;
    this.stop();
    this.track = name;
    if (!this.ctx || name === 'none') return;
    this.step = 0; this.nextTime = this.ctx.currentTime + 0.08;
    const T = TRACKS[name]; if (!T) return;
    this.timer = setInterval(() => this.schedule(), 40);
  }
  stop() { if (this.timer) clearInterval(this.timer); this.timer = null; this.track = null; }
  schedule() {
    const T = TRACKS[this.track]; if (!T || !this.ctx) return;
    const spb = 60 / T.bpm / 4; // 16th
    while (this.nextTime < this.ctx.currentTime + 0.25) {
      T.fn(this, this.step, this.nextTime, spb);
      this.step++; this.nextTime += spb;
    }
  }

  // ---------- sfx ----------
  s(name) {
    if (!this.ctx) return; const t = this.ctx.currentTime + 0.01; const S = this.sfx; const m = this.midi.bind(this);
    switch (name) {
      case 'cursor': this.tone(m(88), t, 0.05, 'square', 0.08, S); break;
      case 'ok': this.tone(m(76), t, 0.06, 'square', 0.1, S); this.tone(m(83), t + 0.06, 0.1, 'square', 0.1, S); break;
      case 'cancel': this.tone(m(70), t, 0.08, 'square', 0.09, S, { slide: m(62) }); break;
      case 'step': this.noise(t, 0.05, 0.08, 500, 'lowpass', S); break;
      case 'hit': this.noise(t, 0.12, 0.5, 900, 'lowpass', S); this.tone(180, t, 0.12, 'sawtooth', 0.25, S, { slide: 50 }); break;
      case 'slash': this.noise(t, 0.18, 0.35, 3500, 'bandpass', S); this.tone(m(90), t, 0.15, 'sawtooth', 0.08, S, { slide: m(60) }); break;
      case 'crit': this.noise(t, 0.25, 0.6, 1200, 'lowpass', S); this.tone(120, t, 0.3, 'square', 0.25, S, { slide: 30 }); break;
      case 'bolt': for (let i = 0; i < 6; i++) { this.noise(t + i * 0.05, 0.06, 0.35, 2000 + Math.random() * 4000, 'bandpass', S); this.tone(m(70 + (i % 3) * 7), t + i * 0.05, 0.06, 'sawtooth', 0.12, S); } this.tone(60, t + 0.25, 0.5, 'sine', 0.5, S, { slide: 25 }); break;
      case 'fire': this.noise(t, 0.7, 0.5, 700, 'lowpass', S); this.tone(90, t, 0.6, 'sawtooth', 0.2, S, { slide: 40, filter: 600 }); break;
      case 'cure': [72, 76, 79, 84, 88].forEach((n, i) => this.tone(m(n), t + i * 0.07, 0.35, 'sine', 0.12, S)); break;
      case 'limit': [60, 64, 67, 72, 76, 79, 84].forEach((n, i) => this.tone(m(n), t + i * 0.05, 0.3, 'sawtooth', 0.09, S, { filter: 3000 })); this.noise(t, 0.5, 0.3, 4000, 'highpass', S); break;
      case 'laser': this.tone(m(96), t, 0.5, 'sawtooth', 0.18, S, { slide: m(50), filter: 4000, filterEnd: 400 }); this.noise(t + 0.1, 0.4, 0.3, 2500, 'bandpass', S); break;
      case 'encounter': for (let i = 0; i < 8; i++) this.tone(m(60 + (i % 2) * 6), t + i * 0.045, 0.05, 'square', 0.12, S); this.noise(t, 0.4, 0.3, 3000, 'highpass', S); break;
      case 'chest': [67, 72, 76, 79, 84].forEach((n, i) => this.tone(m(n), t + i * 0.06, 0.25, 'triangle', 0.14, S)); break;
      case 'save': [60, 67, 72, 76, 79, 84].forEach((n, i) => this.tone(m(n), t + i * 0.08, 0.6, 'sine', 0.1, S)); break;
      case 'door': this.noise(t, 0.6, 0.3, 400, 'lowpass', S); this.tone(80, t, 0.6, 'sawtooth', 0.12, S, { slide: 160, filter: 500 }); break;
      case 'beep': this.tone(m(84), t, 0.08, 'square', 0.12, S); break;
      case 'alarm': this.tone(m(70), t, 0.35, 'sawtooth', 0.12, S, { slide: m(77), filter: 1500 }); this.tone(m(77), t + 0.4, 0.35, 'sawtooth', 0.12, S, { slide: m(70), filter: 1500 }); break;
      case 'bomb': this.tone(m(90), t, 0.05, 'square', 0.12, S); this.tone(m(90), t + 0.15, 0.05, 'square', 0.12, S); break;
      case 'explosion': this.noise(t, 1.6, 0.9, 300, 'lowpass', S); this.tone(70, t, 1.4, 'sine', 0.7, S, { slide: 20 }); break;
      case 'train': this.noise(t, 1.8, 0.35, 600, 'bandpass', S); [78, 82, 85].forEach(n => this.tone(m(n), t + 0.3, 1.2, 'sawtooth', 0.06, S, { filter: 1800 })); break;
      case 'steam': this.noise(t, 1.2, 0.3, 5000, 'highpass', S); break;
      case 'jump': this.tone(m(60), t, 0.25, 'triangle', 0.15, S, { slide: m(72) }); break;
      case 'fail': [64, 63, 62, 57].forEach((n, i) => this.tone(m(n), t + i * 0.25, 0.4, 'sawtooth', 0.12, S, { filter: 1200 })); break;
    }
  }
}

// Note helpers: patterns are arrays of midi numbers, 0 = rest, -1 = hold
const TRACKS = {
  // Title: slow, brooding industrial pad with a lonely bell motif
  title: { bpm: 72, fn(A, s, t, q) {
    const bar = Math.floor(s / 16) % 8, b = s % 16;
    const roots = [38, 38, 34, 34, 36, 36, 33, 37];
    const r = roots[bar];
    if (b === 0) { [0, 7, 12, 15].forEach((iv, i) => A.tone(A.midi(r + 12 + iv), t, q * 16, i % 2 ? 'sawtooth' : 'triangle', 0.05, A.music, { attack: 0.8, filter: 900, detune: i * 4 - 6, echo: true })); }
    if (b % 4 === 0) A.tone(A.midi(r - 12), t, q * 3.5, 'sine', 0.35);
    const mel = [[74,0,0,0, 0,0,77,0, 76,0,0,0, 0,0,0,0],[0,0,72,0, 0,0,0,0, 74,0,0,0, 70,0,0,0],
                 [70,0,0,0, 0,0,74,0, 73,0,0,0, 0,0,0,0],[0,0,69,0, 0,0,0,0, 70,0,0,0, 0,0,0,0],
                 [72,0,0,0, 0,0,75,0, 79,0,0,0, 0,0,77,0],[0,0,75,0, 0,0,72,0, 0,0,0,0, 0,0,0,0],
                 [69,0,0,0, 0,0,72,0, 76,0,0,0, 0,0,0,0],[73,0,0,0, 76,0,0,0, 79,0,0,0, 0,0,0,0]];
    const n = mel[bar][b]; if (n) A.tone(A.midi(n), t, q * 5, 'triangle', 0.16, A.music, { echo: true });
    if (b === 8 && bar % 2 === 1) A.noise(t, 0.8, 0.05, 3000, 'highpass');
  } },
  // Intro cinematic: swelling strings-like build into driving pulse
  intro: { bpm: 100, fn(A, s, t, q) {
    const bar = Math.floor(s / 16), b = s % 16;
    const prog = [40, 40, 43, 38, 40, 36, 43, 35];
    const r = prog[bar % 8];
    if (b === 0) [0, 7, 12, 15, 19].forEach((iv, i) => A.tone(A.midi(r + iv), t, q * 16, 'sawtooth', 0.035, A.music, { attack: 0.5, filter: 700 + bar * 60, detune: (i - 2) * 5 }));
    if (bar >= 2 && b % 2 === 0) A.tone(A.midi(r - 12 + (b % 4 === 2 ? 12 : 0)), t, q * 1.6, 'sawtooth', 0.16, A.music, { filter: 500, filterEnd: 200 });
    if (bar >= 4) { if (b % 4 === 0) A.kick(t, 0.7); if (b % 8 === 4) A.snare(t, 0.3); if (b % 2 === 1) A.hat(t, 0.08); }
    const mel = [76,0,0,79, 0,0,83,0, 82,0,79,0, 0,0,0,0, 77,0,0,0, 79,0,74,0, 76,0,0,0, 0,0,71,0];
    if (bar >= 1) { const n = mel[((bar % 2) * 16) + b]; if (n) { A.tone(A.midi(n), t, q * 3, 'square', 0.06, A.music, { filter: 2200, echo: true }); A.tone(A.midi(n), t, q * 3, 'sawtooth', 0.05, A.music, { detune: 8 }); } }
  } },
  // Field: "Reactor Raid" — driving industrial march, original motif
  field: { bpm: 138, fn(A, s, t, q) {
    const bar = Math.floor(s / 16) % 16, b = s % 16;
    const prog = [33, 33, 36, 31, 33, 33, 38, 40, 33, 33, 36, 31, 29, 31, 32, 32];
    const r = prog[bar];
    // galloping bass
    const bassPat = [0, 0, 12, 0, 0, 12, 0, 0, 0, 0, 12, 0, 10, 0, 12, 0];
    if (b % 2 === 0 || bassPat[b]) A.tone(A.midi(r + bassPat[b]), t, q * 1.5, 'sawtooth', 0.2, A.music, { filter: 700, filterEnd: 250 });
    if (b % 4 === 0) A.kick(t, 0.85);
    if (b % 8 === 4) A.snare(t, 0.32);
    A.hat(t, b % 2 ? 0.1 : 0.05);
    if (bar % 4 === 3 && b >= 12) A.snare(t, 0.2 + (b - 12) * 0.05);
    // staccato brass-ish chords on offbeats
    if (b === 2 || b === 6 || b === 11 || b === 14) [0, 3, 7].forEach(iv => A.tone(A.midi(r + 24 + iv), t, q * 1.2, 'sawtooth', 0.035, A.music, { filter: 1800, detune: iv }));
    const lead = [
      [69,0,69,0, 72,0,0,71, 69,0,0,0, 67,0,64,0],[0,0,69,0, 72,0,76,0, 75,0,0,72, 0,0,0,0],
      [72,0,72,0, 75,0,0,74, 72,0,0,0, 70,0,67,0],[67,0,0,70, 0,0,74,0, 73,0,70,0, 67,0,0,0],
      [69,0,69,0, 72,0,0,71, 69,0,0,0, 67,0,64,0],[76,0,0,75, 0,0,72,0, 69,0,72,0, 75,0,0,0],
      [74,0,74,0, 77,0,0,76, 74,0,0,0, 72,0,69,0],[76,0,79,0, 76,0,74,0, 72,0,0,0, 71,0,0,0],
      [81,0,0,79, 0,76,0,0, 77,0,0,76, 0,72,0,0],[69,0,72,0, 76,0,0,0, 75,0,72,0, 69,0,0,0],
      [72,0,75,0, 79,0,0,0, 77,0,75,0, 72,0,0,0],[67,0,70,0, 73,0,0,74, 73,0,0,0, 70,0,67,0],
      [65,0,0,68, 0,0,72,0, 71,0,68,0, 65,0,0,0],[67,0,0,70, 0,0,73,0, 74,0,0,73, 0,70,0,0],
      [68,0,71,0, 74,0,0,0, 80,0,0,0, 79,0,74,0],[71,0,0,0, 68,0,0,0, 64,0,0,0, 68,0,71,0]];
    const n = lead[bar][b];
    if (n) { A.tone(A.midi(n), t, q * 2.4, 'square', 0.055, A.music, { filter: 2600, echo: true }); A.tone(A.midi(n - 12), t, q * 2.4, 'sawtooth', 0.04, A.music, { filter: 2000 }); }
  } },
  // Battle: fast, urgent, syncopated
  battle: { bpm: 160, fn(A, s, t, q) {
    const bar = Math.floor(s / 16) % 8, b = s % 16;
    const prog = [35, 35, 41, 40, 35, 38, 41, 42];
    const r = prog[bar];
    if (b % 2 === 0) A.tone(A.midi(r + (b % 8 === 6 ? 12 : 0)), t, q * 1.4, 'sawtooth', 0.2, A.music, { filter: 800, filterEnd: 300 });
    if (b === 0 || b === 6 || b === 8 || b === 10) A.kick(t, 0.9);
    if (b === 4 || b === 12) A.snare(t, 0.38);
    A.hat(t, b % 4 === 2 ? 0.13 : 0.06);
    if (b === 0 || b === 3 || b === 8 || b === 11) [0, 3, 7, 10].forEach(iv => A.tone(A.midi(r + 24 + iv), t, q * 1.0, 'sawtooth', 0.03, A.music, { filter: 2200 }));
    const lead = [
      [71,0,74,71, 0,77,0,74, 71,0,0,69, 71,0,0,0],[71,0,74,71, 0,77,0,79, 81,0,79,0, 77,0,74,0],
      [77,0,81,77, 0,84,0,81, 77,0,0,76, 77,0,0,0],[76,0,79,76, 0,82,0,79, 76,0,74,0, 72,0,0,0],
      [71,0,74,71, 0,77,0,74, 71,0,0,69, 71,0,0,0],[74,0,77,74, 0,81,0,77, 74,0,0,72, 74,0,0,0],
      [77,0,81,77, 0,84,0,86, 84,0,81,0, 77,0,0,0],[78,0,81,78, 0,84,0,81, 78,0,0,0, 76,0,74,0]];
    const n = lead[bar][b];
    if (n) { A.tone(A.midi(n), t, q * 1.8, 'square', 0.06, A.music, { filter: 3200, echo: true }); A.tone(A.midi(n), t, q * 1.8, 'sawtooth', 0.035, A.music, { detune: -9 }); }
  } },
  // Boss: heavy, menacing half-time with chromatic menace
  boss: { bpm: 150, fn(A, s, t, q) {
    const bar = Math.floor(s / 16) % 8, b = s % 16;
    const prog = [28, 28, 29, 28, 28, 31, 30, 27];
    const r = prog[bar];
    const bp = [0, 0, 0, 12, 0, 0, 6, 0, 0, 0, 0, 12, 0, 7, 6, 1];
    A.tone(A.midi(r + 12 + bp[b]), t, q * 0.9, 'sawtooth', 0.2, A.music, { filter: 900, filterEnd: 200 });
    if (b === 0 || b === 3 || b === 8 || b === 11 || b === 14) A.kick(t, 1.0);
    if (b === 4 || b === 12) { A.snare(t, 0.45); A.noise(t, 0.3, 0.15, 600, 'lowpass'); }
    if (b % 2 === 1) A.hat(t, 0.09);
    if (b === 0) [0, 6, 12].forEach(iv => A.tone(A.midi(r + 36 + iv), t, q * 6, 'sawtooth', 0.03, A.music, { attack: 0.05, filter: 1400, detune: iv }));
    const lead = [
      [64,0,0,65, 0,0,64,0, 0,0,70,0, 69,0,65,0],[0,0,64,0, 0,0,0,0, 63,0,64,0, 0,0,0,0],
      [65,0,0,66, 0,0,65,0, 0,0,71,0, 70,0,66,0],[64,0,0,0, 70,0,0,0, 69,0,0,0, 66,0,65,0],
      [64,0,0,65, 0,0,64,0, 0,0,70,0, 69,0,65,0],[67,0,0,0, 70,0,73,0, 72,0,70,0, 67,0,0,0],
      [66,0,0,69, 0,0,72,0, 71,0,0,69, 0,66,0,0],[63,0,66,0, 69,0,0,0, 75,0,0,0, 74,0,70,0]];
    const n = lead[bar][b];
    if (n) { A.tone(A.midi(n + 12), t, q * 2.2, 'sawtooth', 0.06, A.music, { filter: 2400, echo: true }); A.tone(A.midi(n), t, q * 2.2, 'square', 0.04, A.music, { filter: 1500 }); }
  } },
  // Escape: frantic alarm-driven chase
  escape: { bpm: 172, fn(A, s, t, q) {
    const bar = Math.floor(s / 16) % 8, b = s % 16;
    const prog = [34, 34, 33, 33, 34, 34, 37, 36];
    const r = prog[bar];
    A.tone(A.midi(r + (b % 4 === 3 ? 12 : 0)), t, q * 0.8, 'sawtooth', 0.2, A.music, { filter: 1000, filterEnd: 300 });
    if (b % 4 === 0) A.kick(t, 0.95);
    if (b % 8 === 4) A.snare(t, 0.36);
    A.hat(t, 0.08);
    if (b === 0 || b === 8) A.tone(A.midi(b === 0 ? 82 : 85), t, q * 6, 'sawtooth', 0.035, A.music, { filter: 1800, attack: 0.05 });
    const lead = [
      [70,70,0,73, 0,70,0,75, 0,73,70,0, 68,0,70,0],[70,0,73,0, 77,0,0,75, 73,0,70,0, 0,0,0,0],
      [69,69,0,72, 0,69,0,74, 0,72,69,0, 67,0,69,0],[69,0,72,0, 76,0,0,74, 72,0,69,0, 68,0,0,0],
      [70,70,0,73, 0,70,0,75, 0,73,70,0, 68,0,70,0],[82,0,0,80, 0,77,0,0, 75,0,77,0, 80,0,0,0],
      [73,73,0,76, 0,73,0,78, 0,76,73,0, 71,0,73,0],[72,0,76,0, 79,0,0,78, 76,0,72,0, 71,0,70,0]];
    const n = lead[bar][b];
    if (n) A.tone(A.midi(n), t, q * 1.6, 'square', 0.055, A.music, { filter: 3000, echo: true });
  } },
};

export function playVictory(A) {
  if (!A.ctx) return; A.stop(); A.track = 'victory';
  const t0 = A.ctx.currentTime + 0.05; const m = n => A.midi(n); const q = 60 / 132 / 2;
  const mel = [[67,1],[67,1],[67,1],[67,3],[63,3],[65,3],[67,2],[65,1],[67,6]];
  let t = t0;
  mel.forEach(([n, d]) => { A.tone(m(n), t, q * d * 0.95, 'square', 0.08, A.music, { filter: 3000 }); A.tone(m(n - 12), t, q * d * 0.95, 'sawtooth', 0.06, A.music, { filter: 1800 }); A.tone(m(n + 4), t, q * d * 0.95, 'sawtooth', 0.04, A.music, { filter: 2200, echo: true }); t += q * d; });
  const chords = [[48, 4], [44, 3], [46, 3], [48, 9]]; let tc = t0;
  chords.forEach(([r, d]) => { [0, 7, 12, 16].forEach(iv => A.tone(m(r + iv), tc, q * d, 'sawtooth', 0.035, A.music, { filter: 1600 })); for (let i = 0; i < d; i++) { A.kick(tc + q * i, 0.6); if (i % 2) A.snare(tc + q * i, 0.25); } tc += q * d; });
}
export function playFanfareShort(A) { playVictory(A); }
