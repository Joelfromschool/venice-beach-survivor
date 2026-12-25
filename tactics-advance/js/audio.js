// Original GBA-style orchestral chiptune for Honeyvale Tactics Advance.
// Composed procedurally here; not shared with any other LANZAGAMES title.

let ctx = null;
let master = null, musicGain = null, sfxGain = null;
let musicOn = localStorage.getItem("hta_music") !== "0";
let sfxOn = localStorage.getItem("hta_sfx") !== "0";
let current = null;
let timer = null;
let step = 0;
let nextTime = 0;

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0.8; master.connect(ctx.destination);
    musicGain = ctx.createGain(); musicGain.gain.value = musicOn ? 0.32 : 0; musicGain.connect(master);
    sfxGain = ctx.createGain(); sfxGain.gain.value = sfxOn ? 0.5 : 0; sfxGain.connect(master);
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}
export function unlockAudio() { ac(); if (current && !timer) startLoop(); }

const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
function freq(tok) {
  if (!tok || tok === "." || tok === "-") return 0;
  const m = /^([A-G])([#b]?)(\d)$/.exec(tok);
  if (!m) return 0;
  let n = NOTE[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0) + (+m[3] + 1) * 12;
  return 440 * Math.pow(2, (n - 69) / 12);
}

// tracks: 16th-note steps
const TRACKS = {
  title: {
    bpm: 104,
    lead: "E4 . G4 . B4 . E5 . D5 . B4 . G4 . A4 . B4 . . . G4 . A4 . B4 . D5 . C5 . A4 . F#4 . G4 . . .",
    harm: "E3 . . . B3 . . . G3 . . . D4 . . . C4 . . . G3 . . . A3 . . . B3 . . .",
    bass: "E2 . . . E2 . . . G2 . . . G2 . . . C3 . . . C3 . . . A2 . . . B2 . . .",
    wave: "square",
  },
  world: {
    bpm: 112,
    lead: "G4 . . B4 . D5 . . C5 . B4 . A4 . . . G4 . . B4 . D5 . E5 D5 . B4 . G4 . . . A4 . . C5 . E5 . . D5 . C5 . B4 . . . A4 . G4 . A4 . B4 . D5 . . . . . . .",
    harm: "G3 . B3 . D4 . B3 . C4 . E4 . G4 . E4 . G3 . B3 . D4 . B3 . D4 . F#4 . A4 . F#4 .",
    bass: "G2 . . . D3 . . . C3 . . . G2 . . . G2 . . . D3 . . . D3 . . . A2 . . .",
    wave: "triangle",
  },
  battle: {
    bpm: 138,
    lead: "A4 A4 . C5 . E5 . D5 C5 . A4 . B4 . . . G4 G4 . B4 . D5 . C5 B4 . G4 . A4 . . . F4 F4 . A4 . C5 . B4 A4 . F4 . G4 . . . E4 . G4 . B4 . D5 . E5 . D5 . B4 . A4 .",
    harm: "A3 . E4 . A3 . E4 . G3 . D4 . G3 . D4 . F3 . C4 . F3 . C4 . E3 . B3 . E3 . G#3 .",
    bass: "A2 . A2 . E2 . A2 . G2 . G2 . D2 . G2 . F2 . F2 . C2 . F2 . E2 . E2 . E2 . B1 .",
    wave: "square",
  },
  pub: {
    bpm: 96,
    lead: "D4 . F4 . A4 . . G4 F4 . D4 . E4 . . . C4 . E4 . G4 . . F4 E4 . C4 . D4 . . . Bb3 . D4 . F4 . . E4 D4 . Bb3 . A3 . . . G3 . A3 . C4 . D4 . F4 . . . . . . .",
    harm: "D3 . . . A3 . . . C3 . . . G3 . . . Bb2 . . . F3 . . . A2 . . . D3 . . .",
    bass: "D2 . . . . . A2 . C2 . . . . . G2 . Bb1 . . . . . F2 . A1 . . . . . D2 .",
    wave: "triangle",
  },
  victory: {
    bpm: 126,
    lead: "C5 . E5 . G5 . C6 . B5 . G5 . A5 . . . F5 . A5 . C6 . B5 A5 G5 . . . . . . .",
    harm: "C4 . . . E4 . . . G4 . . . E4 . . . F4 . . . A4 . . . G4 . . . G4 . . .",
    bass: "C3 . . . G2 . . . C3 . . . G2 . . . F2 . . . C3 . . . G2 . . . G2 . . .",
    wave: "square",
  },
};

function parse(str) { return str.trim().split(/\s+/); }

function tone(time, f, dur, type, gain, dest) {
  if (!f) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, time);
  g.gain.setValueAtTime(0.0001, time);
  g.gain.exponentialRampToValueAtTime(gain, time + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, time + dur);
  o.connect(g); g.connect(dest);
  o.start(time); o.stop(time + dur + 0.02);
}
function noise(time, dur, gain, hp) {
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = "highpass"; f.frequency.value = hp || 4000;
  const g = ctx.createGain(); g.gain.value = gain;
  src.connect(f); f.connect(g); g.connect(sfxGain);
  src.start(time);
}
function hat(time, gain) {
  const len = Math.floor(ctx.sampleRate * 0.04);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = "highpass"; f.frequency.value = 6000;
  const g = ctx.createGain(); g.gain.value = gain;
  src.connect(f); f.connect(g); g.connect(musicGain);
  src.start(time);
}
function kick(time) {
  const o = ctx.createOscillator(); const g = ctx.createGain();
  o.frequency.setValueAtTime(140, time); o.frequency.exponentialRampToValueAtTime(45, time + 0.12);
  g.gain.setValueAtTime(0.7, time); g.gain.exponentialRampToValueAtTime(0.001, time + 0.14);
  o.connect(g); g.connect(musicGain); o.start(time); o.stop(time + 0.16);
}

let seq = null;
function startLoop() {
  if (!ctx || !current) return;
  stopLoop();
  const tr = TRACKS[current];
  seq = { lead: parse(tr.lead), harm: parse(tr.harm), bass: parse(tr.bass), wave: tr.wave, spb: 60 / tr.bpm / 4 };
  step = 0;
  nextTime = ctx.currentTime + 0.05;
  timer = setInterval(schedule, 40);
}
function stopLoop() { if (timer) clearInterval(timer); timer = null; }

function schedule() {
  if (!ctx || !seq) return;
  while (nextTime < ctx.currentTime + 0.15) {
    const L = seq.lead.length;
    const i = step % L;
    const d = seq.spb;
    const lf = freq(seq.lead[i]);
    if (lf) tone(nextTime, lf, d * 1.8, seq.wave, 0.22, musicGain);
    const hf = freq(seq.harm[i % seq.harm.length]);
    if (hf) tone(nextTime, hf, d * 3.2, "triangle", 0.12, musicGain);
    const bf = freq(seq.bass[i % seq.bass.length]);
    if (bf) tone(nextTime, bf, d * 3.4, "square", 0.16, musicGain);
    if (i % 4 === 0) kick(nextTime);
    if (i % 2 === 1) hat(nextTime, 0.05);
    nextTime += d;
    step++;
  }
}

export function playBgm(name) {
  if (current === name && timer) return;
  current = name;
  if (!ctx) return;
  startLoop();
}
export function stopBgm() { current = null; stopLoop(); }

export function setMusic(on) {
  musicOn = on; localStorage.setItem("hta_music", on ? "1" : "0");
  if (musicGain) musicGain.gain.value = on ? 0.32 : 0;
}
export function setSfx(on) { sfxOn = on; localStorage.setItem("hta_sfx", on ? "1" : "0"); if (sfxGain) sfxGain.gain.value = on ? 0.5 : 0; }
export function isMusic() { return musicOn; }
export function isSfx() { return sfxOn; }

export function sfx(kind) {
  if (!ac() || !sfxOn) return;
  const t0 = ctx.currentTime;
  const blip = (f, dt, dur, type = "square", g = 0.25) => tone(t0 + dt, f, dur, type, g, sfxGain);
  switch (kind) {
    case "tap": blip(880, 0, 0.06); break;
    case "move": blip(520, 0, 0.05, "triangle"); blip(660, 0.05, 0.05, "triangle"); break;
    case "hit": noise(t0, 0.12, 0.5, 800); blip(160, 0, 0.1, "sawtooth", 0.3); break;
    case "miss": blip(300, 0, 0.08, "triangle", 0.2); break;
    case "heal": blip(660, 0, 0.08, "sine", 0.25); blip(880, 0.08, 0.08, "sine", 0.25); blip(1320, 0.16, 0.12, "sine", 0.25); break;
    case "spell": blip(440, 0, 0.1, "sawtooth", 0.18); blip(660, 0.08, 0.1, "sawtooth", 0.18); blip(990, 0.16, 0.16, "sawtooth", 0.18); break;
    case "card": blip(740, 0, 0.1, "square", 0.25); blip(520, 0.12, 0.16, "square", 0.25); break;
    case "jp": blip(988, 0, 0.07, "sine"); blip(1319, 0.07, 0.1, "sine"); break;
    case "win": [523, 659, 784, 1046].forEach((f, i) => blip(f, i * 0.12, 0.18, "square", 0.25)); break;
    case "lose": [392, 330, 262, 196].forEach((f, i) => blip(f, i * 0.16, 0.22, "triangle", 0.25)); break;
    case "buy": blip(1200, 0, 0.05); blip(1600, 0.06, 0.08); break;
    case "cancel": blip(400, 0, 0.07, "triangle", 0.2); break;
  }
}
