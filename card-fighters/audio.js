// LANZA Card Fighters — Original Neo-Geo / 90s-Anime Arcade Web Audio Synth
// 100% original compositions & SFX (never reused from other games)

class ArcadeAudio {
  constructor() {
    this.ctx = null;
    this.bgmOn = localStorage.getItem("cfc_bgm") !== "off";
    this.sfxOn = localStorage.getItem("cfc_sfx") !== "off";
    this.currentTrack = null;
    this.step = 0;
    this.timer = null;
    this.master = null;
  }

  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.24;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  }

  setBgm(on) {
    this.bgmOn = !!on;
    localStorage.setItem("cfc_bgm", this.bgmOn ? "on" : "off");
    if (!this.bgmOn) this.stopBgm();
    else if (this.currentTrack) this.playBgm(this.currentTrack, true);
  }

  setSfx(on) {
    this.sfxOn = !!on;
    localStorage.setItem("cfc_sfx", this.sfxOn ? "on" : "off");
  }

  freq(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  tone(freq, dur, type = "square", vol = 0.16, delay = 0, slideTo = null) {
    if (!this.ctx || !this.master) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), now + dur);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  noise(dur, vol = 0.12, delay = 0, hiPass = 1200) {
    if (!this.ctx || !this.master) return;
    const now = this.ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const flt = this.ctx.createBiquadFilter();
    flt.type = "highpass";
    flt.frequency.value = hiPass;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(flt);
    flt.connect(g);
    g.connect(this.master);
    src.start(now);
  }

  kick(delay = 0, vol = 0.32) {
    this.tone(155, 0.11, "triangle", vol, delay, 42);
  }

  snare(delay = 0, vol = 0.14) {
    this.noise(0.1, vol, delay, 1600);
    this.tone(220, 0.06, "triangle", vol * 0.6, delay, 110);
  }

  hat(delay = 0, vol = 0.05) {
    this.noise(0.035, vol, delay, 6500);
  }

  stopBgm() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  playBgm(trackName, force = false) {
    if (!force && this.currentTrack === trackName && this.timer) return;
    this.currentTrack = trackName;
    this.stopBgm();
    if (!this.bgmOn) return;
    this.unlock();
    if (!this.ctx) return;

    // 5 Original Neo-Geo / 90s-Anime Synth Tracks
    const TRACKS = {
      animeIntro: {
        tempoMs: 112, // ~134 BPM 16th-note feel
        lead: [76,0,76,79, 81,0,79,76, 74,0,76,79, 76,0,0,0,  81,0,81,83, 84,0,83,81, 79,0,81,83, 88,0,86,83],
        bass: [45,45,57,45, 48,48,60,48, 50,50,62,50, 52,52,64,52,  41,41,53,41, 43,43,55,43, 45,45,57,45, 47,47,59,52],
        arp:  [69,72,76,72, 72,76,79,76, 74,77,81,77, 76,79,83,79,  65,69,72,69, 67,71,74,71, 69,72,76,72, 71,76,79,83],
        wave: "sawtooth"
      },
      worldMap: {
        tempoMs: 155,
        lead: [72,0,76,79, 84,0,79,0, 77,0,74,77, 79,0,0,0,  76,0,79,81, 84,0,86,84, 83,0,79,74, 72,0,0,0],
        bass: [48,0,55,48, 53,0,60,53, 50,0,57,50, 55,0,62,55,  48,0,55,48, 53,0,60,53, 55,0,62,55, 48,55,60,0],
        arp:  [60,64,67,72, 65,69,72,69, 62,65,69,74, 67,71,74,71],
        wave: "square"
      },
      venue: {
        tempoMs: 168,
        lead: [69,0,72,76, 74,0,72,69, 67,0,69,72, 76,0,0,0,  79,0,76,74, 72,0,74,76, 72,0,69,67, 69,0,0,0],
        bass: [45,0,52,45, 43,0,50,43, 41,0,48,41, 40,0,47,40,  45,0,52,45, 43,0,50,43, 41,0,48,41, 45,52,45,0],
        arp:  [60,64,69,64, 59,62,67,62, 57,60,65,60, 59,64,67,64],
        wave: "triangle"
      },
      battle: {
        tempoMs: 122,
        lead: [74,74,0,77, 81,0,79,77, 76,0,74,72, 74,0,0,0,  81,81,0,84, 86,0,84,81, 79,0,81,83, 86,0,81,0],
        bass: [50,50,62,50, 48,48,60,48, 46,46,58,46, 45,45,57,45,  50,50,62,50, 53,53,65,53, 55,55,67,55, 57,57,69,57],
        arp:  [62,65,69,74, 60,64,67,72, 58,62,65,70, 57,61,64,69],
        wave: "square"
      },
      boss: {
        tempoMs: 108,
        lead: [76,79,83,82, 81,0,79,76, 74,76,79,76, 75,0,71,0,  83,86,88,86, 85,0,83,81, 79,81,83,86, 88,0,0,0],
        bass: [40,40,52,40, 40,40,52,43, 45,45,57,45, 47,47,59,47,  40,40,52,40, 43,43,55,43, 45,45,57,45, 47,52,55,59],
        arp:  [64,67,71,76, 64,69,72,76, 62,67,71,74, 63,66,71,75],
        wave: "sawtooth"
      }
    };

    const tr = TRACKS[trackName] || TRACKS.worldMap;
    this.step = 0;
    this.timer = setInterval(() => {
      if (!this.bgmOn || !this.ctx || this.ctx.state !== "running") return;
      const i = this.step;
      const l = tr.lead[i % tr.lead.length];
      const b = tr.bass[i % tr.bass.length];
      const a = tr.arp[i % tr.arp.length];
      const dur = tr.tempoMs / 1000;

      if (l) this.tone(this.freq(l), dur * 1.45, tr.wave, 0.11);
      if (b) this.tone(this.freq(b), dur * 0.9, "triangle", 0.16);
      if (a && i % 2 === 0) this.tone(this.freq(a), dur * 0.65, "square", 0.045);

      if (i % 4 === 0) this.kick(0, 0.24);
      if (i % 4 === 2) this.snare(0, 0.11);
      if (i % 2 === 1) this.hat(0, 0.04);

      this.step++;
    }, tr.tempoMs);
  }

  sfx(name) {
    if (!this.sfxOn) return;
    this.unlock();
    if (!this.ctx) return;
    switch (name) {
      case "tap":
        this.tone(660, 0.06, "square", 0.12, 0, 880);
        break;
      case "card":
        this.noise(0.05, 0.09, 0, 2600);
        this.tone(520, 0.09, "triangle", 0.16, 0.01, 780);
        break;
      case "backup":
        this.tone(440, 0.09, "square", 0.14, 0);
        this.tone(660, 0.09, "square", 0.14, 0.07);
        this.tone(880, 0.18, "sawtooth", 0.16, 0.14);
        break;
      case "ability":
        this.tone(587, 0.08, "sawtooth", 0.14, 0);
        this.tone(880, 0.12, "sawtooth", 0.15, 0.07);
        this.tone(1174, 0.22, "triangle", 0.18, 0.14);
        break;
      case "hit":
        this.kick(0, 0.42);
        this.noise(0.14, 0.24, 0, 800);
        this.tone(240, 0.12, "sawtooth", 0.2, 0, 70);
        break;
      case "block":
        this.tone(920, 0.08, "square", 0.18, 0, 420);
        this.noise(0.08, 0.14, 0, 3200);
        break;
      case "ko":
        this.noise(0.28, 0.28, 0, 500);
        this.tone(360, 0.28, "sawtooth", 0.22, 0, 55);
        break;
      case "unite":
        this.tone(523, 0.1, "sawtooth", 0.18, 0);
        this.tone(659, 0.1, "sawtooth", 0.18, 0.08);
        this.tone(784, 0.1, "sawtooth", 0.2, 0.16);
        this.tone(1046, 0.35, "sawtooth", 0.24, 0.24);
        this.noise(0.22, 0.18, 0.24, 2400);
        break;
      case "clash":
        this.kick(0, 0.48);
        this.noise(0.35, 0.32, 0, 1100);
        this.tone(880, 0.3, "sawtooth", 0.2, 0, 110);
        break;
      case "flip":
        this.tone(740, 0.07, "triangle", 0.14, 0, 1100);
        break;
      case "rare":
        [523, 659, 784, 1046, 1318].forEach((f, idx) =>
          this.tone(f, 0.18, "triangle", 0.16, idx * 0.07)
        );
        break;
      case "victory":
        [523, 659, 784, 1046, 987, 1046].forEach((f, idx) =>
          this.tone(f, 0.2, "square", 0.15, idx * 0.11)
        );
        break;
      case "defeat":
        [440, 415, 392, 330].forEach((f, idx) =>
          this.tone(f, 0.26, "triangle", 0.16, idx * 0.16)
        );
        break;
    }
  }
}

export const audio = new ArcadeAudio();
