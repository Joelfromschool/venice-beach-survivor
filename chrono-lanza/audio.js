// Chrono Lanza — original 16-bit style Web Audio soundtrack & SFX (all compositions original)
let ctx = null, master = null, musicGain = null, sfxGain = null;
let muted = false;
try { muted = localStorage.getItem('cl_mute') === '1'; } catch {}
export function audioReady() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain(); master.gain.value = muted ? 0 : 0.8; master.connect(ctx.destination);
  musicGain = ctx.createGain(); musicGain.gain.value = 0.55; musicGain.connect(master);
  sfxGain = ctx.createGain(); sfxGain.gain.value = 0.7; sfxGain.connect(master);
  if (current) { const c = current; current = null; playBgm(c); }
}
export function setMuted(m) { muted = m; try { localStorage.setItem('cl_mute', m ? '1' : '0'); } catch {} if (master) master.gain.value = m ? 0 : 0.8; }
export function isMuted() { return muted; }

const N = (n) => 440 * Math.pow(2, (n - 69) / 12);
// note names helper: parse "C5" etc
const NM = { C:0, D:2, E:4, F:5, G:7, A:9, B:11 };
function p(s) {
  if (s === '.' || s === '-') return s;
  const m = /^([A-G])([#b]?)(\d)$/.exec(s);
  let v = NM[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (parseInt(m[3]) + 1) * 12;
  return v;
}
const seq = (str) => str.trim().split(/\s+/).map(p);

// Tracks: tempo (bpm), step = 8th note? use 16th steps. Each track: lead, harmony, bass, drums
const TRACKS = {
  title: { bpm: 112, lead: 'triangle',
    mel: seq("G4 . B4 . D5 . G5 . F#5 . E5 . D5 . . . E5 . D5 . C5 . B4 . A4 . . . . . . . B4 . D5 . G5 . B5 . A5 . G5 . F#5 . . . G5 . F#5 . E5 . D5 . C5 . B4 . A4 . G4 ."),
    harm: seq("D4 . . . . . . . C4 . . . . . . . B3 . . . . . . . . . . . . . . . G4 . . . . . . . F#4 . . . . . . . E4 . . . . . . . D4 . . . . . . ."),
    bass: seq("G2 . . . D3 . . . C3 . . . G2 . . . D3 . . . A2 . . . D3 . . . A2 . . . G2 . . . D3 . . . D3 . . . A2 . . . C3 . . . G2 . . . D3 . . . D3 . . ."),
    drum: "k.h.s.h.k.h.s.h.k.h.s.h.k.h.s.hh" + "k.h.s.h.k.h.s.h.k.h.s.h.k.hh s.hh" },
  fair: { bpm: 138, lead: 'square',
    mel: seq("C5 E5 G5 E5 A5 . G5 . F5 A5 C6 A5 G5 . . . F5 A5 C6 A5 B5 . A5 . G5 E5 C5 E5 D5 . . . E5 G5 C6 G5 D6 . C6 . B5 G5 D5 G5 A5 . . . G5 F5 E5 D5 C5 D5 E5 F5 G5 . . . . . . ."),
    harm: seq("E4 . . . F4 . . . F4 . . . E4 . . . C4 . . . D4 . . . E4 . . . G4 . . . C4 . . . B3 . . . D4 . . . G4 . . . B3 . . . G3 . . . C4 . . . . . . ."),
    bass: seq("C3 . G3 . C3 . G3 . F2 . C3 . F2 . C3 . F2 . C3 . G2 . D3 . C3 . G3 . G2 . D3 . C3 . G3 . G2 . D3 . G2 . D3 . C3 . G3 . G2 . B2 . C3 . G3 . C3 . . ."),
    drum: "k.h.s.h.k.hh s.h.k.h.s.h.k.hh s.hh k.h.s.h.k.hh s.h.k.h.s.h.k.hh s.hh" },
  forest: { bpm: 92, lead: 'triangle',
    mel: seq("A4 . . . C5 . . . E5 . . . D5 . C5 . B4 . . . . . . . G4 . . . B4 . . . D5 . . . C5 . B4 . A4 . . . . . . . F4 . . . A4 . . . C5 . . . B4 . A4 . G#4 . . . E4 . . . . . . ."),
    harm: seq("E4 . . . . . . . . . . . . . . . D4 . . . . . . . . . . . . . . . C4 . . . . . . . . . . . . . . . B3 . . . . . . . . . . . . . . ."),
    bass: seq("A2 . . . . . E3 . . . . . A2 . . . G2 . . . . . D3 . . . . . G2 . . . F2 . . . . . C3 . . . . . F2 . . . E2 . . . . . B2 . . . . . E2 . . ."),
    drum: "k.......h.......s.......h.......k.......h.......s.......h.h...." },
  battle: { bpm: 160, lead: 'square',
    mel: seq("E5 E5 . E5 G5 . E5 . A5 . G5 . E5 . D5 . E5 E5 . E5 G5 . A5 . B5 . A5 . G5 . . . C6 . B5 . A5 . G5 . A5 . G5 . E5 . D5 . E5 . D5 . C5 . B4 . E5 . . . . . . ."),
    harm: seq("B4 . . . . . . . C5 . . . . . . . B4 . . . . . . . D5 . . . . . . . E5 . . . . . . . C5 . . . . . . . B4 . . . . . . . B4 . . . . . . ."),
    bass: seq("E2 E2 . E2 E2 . E2 . C3 C3 . C3 C3 . C3 . E2 E2 . E2 E2 . E2 . D3 D3 . D3 B2 . . . A2 A2 . A2 A2 . A2 . C3 C3 . C3 C3 . C3 . B2 B2 . B2 B2 . B2 . E2 E2 . E2 B2 . . ."),
    drum: "k.h.s.hh k.h.s.h.k.h.s.hh k.hh s.hh k.h.s.hh k.h.s.h.k.h.s.hh k.k.s.ss" },
  boss: { bpm: 172, lead: 'sawtooth',
    mel: seq("D5 . D5 Eb5 . D5 . . A5 . . . G5 . F5 . Eb5 . D5 . C5 . D5 . Eb5 . Eb5 F5 . Eb5 . . Bb5 . . . A5 . G5 . F5 . Eb5 . D5 . Eb5 . D5 . C5 . Bb4 . A4 . D5 . . . . . . ."),
    harm: seq("A4 . . . . . . . . . . . . . . . G4 . . . . . . . . . . . . . . . Bb4 . . . . . . . . . . . . . . . A4 . . . . . . . . . . . . . . ."),
    bass: seq("D2 D2 D3 D2 D2 D2 D3 D2 D2 D2 D3 D2 C3 D2 Bb2 D2 D2 D2 D3 D2 D2 D2 D3 D2 Eb2 Eb2 Eb3 Eb2 Eb2 Eb2 Eb3 Eb2 G2 G2 G3 G2 G2 G2 G3 G2 G2 G2 G3 G2 F3 G2 Eb3 G2 A2 A2 A3 A2 A2 A2 A3 A2 A2 A2 C3 A2 Bb2 A2 G2 A2"),
    drum: "k.k.s.hh k.k.s.h.k.k.s.hh k.hh s.ss k.k.s.hh k.k.s.h.k.k.s.hh k.k.s.ss" },
  warp: { bpm: 150, lead: 'square',
    mel: seq("C4 E4 G4 B4 C5 E5 G5 B5 C6 B5 G5 E5 C5 B4 G4 E4 D4 F4 A4 C5 D5 F5 A5 C6 D6 C6 A5 F5 D5 C5 A4 F4"),
    harm: seq("G3 . . . . . . . . . . . . . . . A3 . . . . . . . . . . . . . . ."),
    bass: seq("C2 . C3 . C2 . C3 . C2 . C3 . C2 . C3 . D2 . D3 . D2 . D3 . D2 . D3 . D2 . D3 ."),
    drum: "k.h.k.h.s.h.k.h.k.h.k.h.s.h.s.h." },
  ending: { bpm: 104, lead: 'triangle',
    mel: seq("F5 . A5 . C6 . . . A5 . G5 . F5 . . . G5 . Bb5 . D6 . . . C6 . Bb5 . A5 . . . Bb5 . A5 . G5 . F5 . E5 . G5 . C6 . . . F5 . . . . . . ."),
    harm: seq("C5 . . . . . . . . . . . . . . . D5 . . . . . . . . . . . . . . . D5 . . . . . . . C5 . . . . . . . A4 . . . . . . ."),
    bass: seq("F2 . . . C3 . . . F2 . . . C3 . . . G2 . . . D3 . . . G2 . . . D3 . . . Bb2 . . . F3 . . . C3 . . . G3 . . . F2 . . . C3 . . ."),
    drum: "k...h...s...h...k...h...s...h..." },
};

let current = null, timer = null, stepIdx = 0, nextTime = 0, noiseBuf = null;
function noise() {
  if (!noiseBuf) { noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  return noiseBuf;
}
function voice(type, midi, t, dur, vol, dest) {
  const o = ctx.createOscillator(); o.type = type; o.frequency.value = N(midi);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
  g.gain.setValueAtTime(vol, t + dur * 0.6);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(dest || musicGain);
  o.start(t); o.stop(t + dur + 0.02);
}
function drumHit(ch, t) {
  if (ch === 'k') {
    const o = ctx.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.9, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    o.connect(g); g.connect(musicGain); o.start(t); o.stop(t + 0.18);
  } else if (ch === 's' || ch === 'h') {
    const s = ctx.createBufferSource(); s.buffer = noise();
    const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = ch === 's' ? 1400 : 6000;
    const g = ctx.createGain(); const dur = ch === 's' ? 0.12 : 0.04;
    g.gain.setValueAtTime(ch === 's' ? 0.45 : 0.18, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f); f.connect(g); g.connect(musicGain); s.start(t); s.stop(t + dur + 0.02);
  }
}
function scheduleStep(tr, i, t) {
  const stepDur = 60 / tr.bpm / 2; // 8th notes
  const m = tr.mel[i % tr.mel.length];
  if (typeof m === 'number') {
    // sustain through following '.'
    let len = 1; const L = tr.mel.length;
    while (len < 8 && tr.mel[(i + len) % L] === '.') len++;
    voice(tr.lead, m, t, stepDur * len * 0.92, tr.lead === 'sawtooth' ? 0.09 : 0.13);
  }
  const h = tr.harm[i % tr.harm.length];
  if (typeof h === 'number') voice('triangle', h, t, stepDur * 3.6, 0.07);
  const b = tr.bass[i % tr.bass.length];
  if (typeof b === 'number') voice('square', b, t, stepDur * 0.85, 0.07);
  const d = tr.drum[i % tr.drum.length];
  drumHit(d, t);
}
export function playBgm(name) {
  if (current === name) return;
  current = name;
  if (!ctx) return;
  if (timer) { clearInterval(timer); timer = null; }
  const tr = TRACKS[name];
  if (!tr) return;
  stepIdx = 0; nextTime = ctx.currentTime + 0.06;
  const myName = name;
  timer = setInterval(() => {
    if (!ctx || current !== myName) return;
    const stepDur = 60 / tr.bpm / 2;
    while (nextTime < ctx.currentTime + 0.25) {
      scheduleStep(tr, stepIdx, nextTime);
      nextTime += stepDur; stepIdx++;
    }
  }, 60);
}
export function stopBgm() { current = null; if (timer) { clearInterval(timer); timer = null; } }
export function currentBgm() { return current; }

function tone(type, f0, f1, t, dur, vol) {
  const o = ctx.createOscillator(); o.type = type;
  o.frequency.setValueAtTime(f0, t);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g); g.connect(sfxGain); o.start(t); o.stop(t + dur + 0.02);
}
function nz(t, dur, vol, hp) {
  const s = ctx.createBufferSource(); s.buffer = noise();
  const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp || 800;
  const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  s.connect(f); f.connect(g); g.connect(sfxGain); s.start(t); s.stop(t + dur + 0.02);
}
export function sfx(name) {
  if (!ctx) return;
  const t = ctx.currentTime;
  switch (name) {
    case 'blip': tone('square', 880, 880, t, 0.05, 0.12); break;
    case 'ok': tone('square', 660, 990, t, 0.08, 0.14); tone('square', 990, 1320, t + 0.07, 0.1, 0.12); break;
    case 'cancel': tone('square', 500, 300, t, 0.1, 0.12); break;
    case 'hit': nz(t, 0.09, 0.5, 1200); tone('square', 220, 80, t, 0.1, 0.2); break;
    case 'slash': nz(t, 0.14, 0.4, 3000); tone('sawtooth', 1400, 400, t, 0.12, 0.08); break;
    case 'fire': nz(t, 0.35, 0.45, 400); tone('sawtooth', 300, 90, t, 0.3, 0.1); break;
    case 'cyclone': for (let i = 0; i < 6; i++) tone('triangle', 400 + i * 160, 900 + i * 160, t + i * 0.05, 0.12, 0.1); break;
    case 'dual': for (let i = 0; i < 8; i++) tone('square', 523 * Math.pow(1.12, i), 523 * Math.pow(1.12, i + 1), t + i * 0.045, 0.1, 0.1); nz(t + 0.3, 0.4, 0.5, 500); break;
    case 'heal': [72, 76, 79, 84].forEach((m, i) => tone('sine', N(m), N(m), t + i * 0.07, 0.2, 0.18)); break;
    case 'coin': tone('square', 988, 988, t, 0.06, 0.14); tone('square', 1319, 1319, t + 0.06, 0.18, 0.14); break;
    case 'bell': [88, 88].forEach((m, i) => tone('triangle', N(m), N(m), t + i * 0.02, 1.2, 0.25)); tone('sine', N(100), N(100), t, 0.6, 0.1); break;
    case 'win': [72, 76, 79, 84, 79, 84].forEach((m, i) => tone('square', N(m), N(m), t + i * 0.09, 0.16, 0.12)); break;
    case 'warp': for (let i = 0; i < 14; i++) tone('sawtooth', 200 + i * 90, 300 + i * 120, t + i * 0.08, 0.14, 0.07); break;
    case 'bump': tone('square', 300, 150, t, 0.12, 0.2); break;
    case 'step': nz(t, 0.03, 0.08, 500); break;
    case 'ready': tone('triangle', 1200, 1600, t, 0.08, 0.12); break;
    case 'lose': [64, 62, 60, 57].forEach((m, i) => tone('square', N(m), N(m), t + i * 0.18, 0.25, 0.12)); break;
  }
}
