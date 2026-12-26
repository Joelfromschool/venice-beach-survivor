/* Original synth soundtrack and sound effects, all generated live with Web Audio. */
export const TRACKS = ['Concrete Sunshine (Ska-Punk)', 'Boardwalk Groove (Surf-Funk)', 'Pier Golden Hour (Chill-Hop)'];
let ac, master, musicBus, sfxBus, noiseBuf, roll, rollF, rollG, timer, step = 0, nextT = 0, track = 0;
let musicOn = true, sfxOn = true, playing = false;

export function unlock() {
  if (!ac) {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    ac = new C();
    const comp = ac.createDynamicsCompressor(); comp.connect(ac.destination);
    master = ac.createGain(); master.gain.value = 0.9; master.connect(comp);
    musicBus = ac.createGain(); musicBus.gain.value = musicOn ? 0.42 : 0; musicBus.connect(master);
    sfxBus = ac.createGain(); sfxBus.gain.value = sfxOn ? 0.8 : 0; sfxBus.connect(master);
    noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    roll = ac.createBufferSource(); roll.buffer = noiseBuf; roll.loop = true;
    rollF = ac.createBiquadFilter(); rollF.type = 'bandpass'; rollF.frequency.value = 400; rollF.Q.value = 0.8;
    rollG = ac.createGain(); rollG.gain.value = 0;
    roll.connect(rollF); rollF.connect(rollG); rollG.connect(sfxBus); roll.start();
  }
  if (ac.state !== 'running') ac.resume();
}
export function setMusic(on) { musicOn = on; if (musicBus) musicBus.gain.value = on ? 0.42 : 0; }
export function setSfx(on) { sfxOn = on; if (sfxBus) sfxBus.gain.value = on ? 0.8 : 0; }

const hz = (n) => 440 * Math.pow(2, (n - 69) / 12);
function tone(n, t, dur, type, vol, bus, cut, slide) {
  const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(hz(n), t);
  if (slide) o.frequency.exponentialRampToValueAtTime(hz(n + slide), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  let out = o; if (cut) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = cut; o.connect(f); out = f; }
  out.connect(g); g.connect(bus || sfxBus); o.start(t); o.stop(t + dur + 0.05);
}
function hit(t, dur, freq, vol, type, bus) {
  const s = ac.createBufferSource(); s.buffer = noiseBuf; const f = ac.createBiquadFilter(); f.type = type || 'highpass'; f.frequency.value = freq;
  const g = ac.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(bus || sfxBus); s.start(t, Math.random()); s.stop(t + dur + 0.05);
}
const kick = (t, v) => tone(40, t, 0.18, 'sine', v, musicBus, 0, -14);
const snare = (t, v) => { hit(t, 0.14, 1500, v, 'highpass', musicBus); tone(55, t, 0.08, 'triangle', v * 0.6, musicBus); };
const hat = (t, v, d = 0.04) => hit(t, d, 7500, v, 'highpass', musicBus);
const chord = (ns, t, d, type, v, cut) => ns.forEach((n) => tone(n, t, d, type, v, musicBus, cut));

/* 16th-note patterns; 4 bar loops with original progressions */
const SONG = [
  { bpm: 164, play(i, t, s) {   // ska-punk: E major, offbeat chops, walking bass, horn riff
    const bar = (i >> 4) % 8, k = i % 16, root = [40, 45, 47, 45, 40, 37, 45, 47][bar], minor = bar === 5;
    if (k % 8 === 0) kick(t, 0.9); if (k % 8 === 4) snare(t, 0.55); if (k % 2 === 0) hat(t, 0.14);
    if (k % 4 === 0) tone(root + [0, minor ? 3 : 4, 7, 9][k / 4], t, s * 3.4, 'sawtooth', 0.24, musicBus, 650);
    if (k % 4 === 2) chord([root + 24, root + 24 + (minor ? 3 : 4), root + 31], t, s * 1.1, 'square', 0.07, 3200);
    const riff = [[0, 76], [3, 80], [6, 83], [8, 85], [11, 83], [14, 80]];
    if (bar >= 4) for (const [a, n] of riff) if (k === a) { tone(n - (minor ? 3 : 0), t, s * 2.4, 'sawtooth', 0.085, musicBus, 2400); tone(n - 12, t, s * 2.4, 'square', 0.04, musicBus, 1800); }
  } },
  { bpm: 108, play(i, t, s) {   // surf-funk: A dorian, syncopated bass, tremolo lead
    const bar = (i >> 4) % 8, k = i % 16, root = [45, 45, 50, 50, 45, 45, 48, 43][bar];
    if (k === 0 || k === 7 || k === 10) kick(t, 0.95); if (k === 4 || k === 12) snare(t, 0.5); if (k === 15) snare(t, 0.14); hat(t, k % 4 === 2 ? 0.2 : 0.07);
    const b = { 0: 0, 3: 12, 6: 10, 8: 0, 11: 7, 14: 3 }[k]; if (b !== undefined) tone(root - 12 + b, t, s * 1.7, 'square', 0.24, musicBus, 520);
    if (k === 2 || k === 9 || k === 13) chord([root + 15, root + 19, root + 22], t, s * 0.9, 'sawtooth', 0.055, 2200);
    const mel = [[69, 0, 72, 0, 74, 76, 0, 74], [72, 0, 69, 0, 67, 0, 69, 0]][bar & 1];
    if (bar >= 2 && k % 2 === 0 && mel[k / 2]) for (let r = 0; r < 2; r++) tone(mel[k / 2] + 12, t + r * s, s * 0.95, 'triangle', 0.13, musicBus);
  } },
  { bpm: 84, play(i, t, s) {    // chill-hop: swung drums, warm seventh chords
    const bar = (i >> 4) % 4, k = i % 16, sw = k % 2 ? s * 0.28 : 0, ch = [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [55, 59, 62, 65]][bar];
    if (k === 0 || k === 10) kick(t, 0.85); if (k === 4 || k === 12) snare(t + 0.012, 0.34); if (k % 2 === 0 || k % 8 === 7) hat(t + sw, 0.08);
    if (k === 0 || k === 7) chord(ch.map((n) => n + 12), t, s * 6, 'triangle', 0.09, 1500);
    if (k === 0 || k === 6 || k === 10) tone(ch[0] - 12, t + sw, s * 3.5, 'sine', 0.42, musicBus);
    const mel = { 2: 3, 5: 2, 9: 1, 14: 2 }[k]; if (mel !== undefined && bar !== 3) tone(ch[mel] + 24, t + sw, s * 3, 'sine', 0.1, musicBus);
    if (k % 3 === 0) hit(t, 0.02, 3000, 0.03, 'bandpass', musicBus);
  } }
];
export function playTrack(i) {
  track = i % 3; if (!ac) return; step = 0; nextT = ac.currentTime + 0.08; playing = true;
  if (!timer) timer = setInterval(() => {
    if (!playing || ac.state !== 'running') return;
    const song = SONG[track], s = 60 / song.bpm / 4;
    if (nextT < ac.currentTime - 0.2) nextT = ac.currentTime + 0.05;
    while (nextT < ac.currentTime + 0.14) { if (musicOn) song.play(step, nextT, s); step++; nextT += s; }
  }, 40);
}
export function stopMusic() { playing = false; }

export function setRoll(speed, carve, grounded) {
  if (!rollG) return; const g = grounded ? Math.min(0.2, speed * 0.011 + carve * 0.09) : 0;
  rollG.gain.setTargetAtTime(g, ac.currentTime, 0.05); rollF.frequency.setTargetAtTime(220 + speed * 45 + carve * 700, ac.currentTime, 0.08);
}
export function sfx(name, n = 0) {
  if (!ac || !sfxOn) return; const t = ac.currentTime;
  if (name === 'clack') { hit(t, 0.05, 1800, 0.4, 'bandpass'); tone(50, t, 0.06, 'triangle', 0.3); }
  else if (name === 'pop') { hit(t, 0.07, 2600, 0.7, 'bandpass'); tone(52, t, 0.09, 'square', 0.22, sfxBus, 900, -10); }
  else if (name === 'land') { hit(t, 0.12, 600, 0.65, 'lowpass'); tone(38, t, 0.12, 'sine', 0.55); }
  else if (name === 'combo') { const b = 72 + Math.min(n, 14); tone(b, t, 0.12, 'square', 0.1); tone(b + 7, t + 0.06, 0.14, 'square', 0.09); }
  else if (name === 'bank') [0, 4, 7, 12].forEach((k, i) => tone(76 + k, t + i * 0.05, 0.18, 'triangle', 0.2));
  else if (name === 'special') { [0, 7, 12, 16, 19, 24].forEach((k, i) => { tone(64 + k, t + i * 0.055, 0.5, 'sawtooth', 0.09, sfxBus, 3800); tone(76 + k, t + i * 0.055, 0.35, 'sine', 0.12); }); hit(t, 0.7, 5000, 0.2); }
  else if (name === 'goal') [[0, 0], [4, 0.1], [7, 0.2], [12, 0.34], [7, 0.46], [12, 0.56]].forEach(([k, d]) => { tone(67 + k, t + d, 0.22, 'square', 0.13, sfxBus, 3000); tone(55 + k, t + d, 0.22, 'triangle', 0.2); });
  else if (name === 'letter') { tone(84 + n * 2, t, 0.1, 'square', 0.12); tone(91 + n * 2, t + 0.07, 0.25, 'triangle', 0.22); }
  else if (name === 'bail') { hit(t, 0.35, 350, 0.9, 'lowpass'); tone(48, t, 0.35, 'sawtooth', 0.25, sfxBus, 700, -20); }
  else if (name === 'bump') { hit(t, 0.08, 500, 0.4, 'lowpass'); }
  else if (name === 'ui') tone(81, t, 0.07, 'square', 0.1);
}
