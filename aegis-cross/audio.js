// Aegis Cross — Original Web Audio API Soundtrack & SFX
class AegisAudio {
  constructor() {
    this.ctx = null;
    this.musicOn = true;
    this.sfxOn = true;
    this.currentTheme = null;
    this.timer = null;
    this.step = 0;
    this.master = null;
  }

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.42;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setPrefs(musicOn, sfxOn) {
    this.musicOn = musicOn;
    this.sfxOn = sfxOn;
    if (!this.musicOn) this.stopMusic();
    else if (this.currentTheme) this.playMusic(this.currentTheme, true);
  }

  tone(freq, dur, type = "triangle", gain = 0.14, delay = 0, slideTo = null) {
    const ctx = this.ensure();
    if (!ctx || !this.master) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), now + dur);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(gain, now + Math.min(0.02, dur * 0.2));
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + dur + 0.03);
  }

  noise(dur, gain = 0.16, hpFreq = 600, delay = 0) {
    const ctx = this.ensure();
    if (!ctx || !this.master) return;
    const now = ctx.currentTime + delay;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.35));
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = hpFreq;
    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.master);
    src.start(now);
  }

  playMusic(theme, force = false) {
    if (!force && this.currentTheme === theme && this.timer) return;
    this.currentTheme = theme;
    this.stopMusic(false);
    if (!this.musicOn) return;
    this.step = 0;

    // Original compositions tailored specifically for Aegis Cross
    if (theme === "hub") {
      // Noble D-Dorian fantasy harp & warm pad (tempo ~104 bpm, 8th notes)
      const arp = [293.66, 349.23, 440, 523.25, 587.33, 523.25, 440, 349.23,
                   261.63, 329.63, 392, 493.88, 523.25, 493.88, 392, 329.63,
                   233.08, 293.66, 349.23, 440, 466.16, 440, 349.23, 293.66,
                   220, 277.18, 329.63, 440, 554.37, 440, 329.63, 277.18];
      const bass = [146.83, 130.81, 116.54, 110.0];
      const mel = [587.33, 0, 659.25, 587.33, 523.25, 0, 440, 0,
                   466.16, 0, 523.25, 587.33, 554.37, 0, 440, 0];
      this.timer = setInterval(() => {
        if (!this.musicOn) return;
        const i = this.step % arp.length;
        this.tone(arp[i], 0.34, "triangle", 0.065);
        if (i % 8 === 0) this.tone(bass[(i / 8) % bass.length], 1.4, "sine", 0.09);
        if (i % 2 === 0) {
          const m = mel[(i / 2) % mel.length];
          if (m) this.tone(m, 0.52, "sine", 0.055);
        }
        this.step++;
      }, 280);
    } else if (theme === "hunt") {
      // Tense, stealthy driving sniper-hunt ostinato in E-Phrygian
      const bass = [164.81, 164.81, 174.61, 164.81, 196.0, 164.81, 146.83, 164.81];
      const lead = [659.25, 0, 698.46, 0, 783.99, 698.46, 659.25, 587.33,
                    659.25, 0, 987.77, 0, 880.0, 783.99, 698.46, 659.25];
      this.timer = setInterval(() => {
        if (!this.musicOn) return;
        const i = this.step % 16;
        this.tone(bass[i % bass.length] * 0.5, 0.17, "sawtooth", 0.048);
        if (i % 2 === 1) this.noise(0.04, 0.03, 3800);
        const l = lead[i];
        if (l) this.tone(l, 0.18, "triangle", 0.055);
        this.step++;
      }, 175);
    } else if (theme === "battle") {
      // Epic Coliseum fanfare & driving heroic clash in C-minor
      const bass = [130.81, 130.81, 155.56, 130.81, 103.83, 103.83, 116.54, 123.47];
      const lead = [523.25, 587.33, 622.25, 783.99, 698.46, 622.25, 587.33, 523.25,
                    622.25, 698.46, 783.99, 932.33, 830.61, 783.99, 698.46, 783.99];
      this.timer = setInterval(() => {
        if (!this.musicOn) return;
        const i = this.step % 16;
        this.tone(bass[i % bass.length], 0.18, "sawtooth", 0.055);
        if (i % 4 === 0) this.tone(90, 0.12, "sine", 0.12, 0, 40);
        if (i % 2 === 0) this.noise(0.045, 0.04, 2400);
        this.tone(lead[i], 0.21, "square", 0.036);
        this.step++;
      }, 165);
    }
  }

  stopMusic(clearTheme = true) {
    if (this.timer) { clearInterval(this.timer); this.timer = null; }
    if (clearTheme) this.currentTheme = null;
  }

  sfx(name) {
    if (!this.sfxOn) return;
    if (name === "tap") {
      this.tone(620, 0.06, "triangle", 0.09, 0, 740);
    } else if (name === "shot") {
      // Crisp sniper rifle crack + metallic bolt
      this.noise(0.18, 0.28, 350);
      this.tone(180, 0.14, "sawtooth", 0.18, 0, 48);
      this.tone(980, 0.06, "triangle", 0.08, 0.08, 1260);
    } else if (name === "miss") {
      this.tone(240, 0.14, "sine", 0.09, 0, 140);
    } else if (name === "capture") {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => this.tone(f, 0.18, "triangle", 0.13, idx * 0.06));
    } else if (name === "legendary") {
      [523.25, 659.25, 783.99, 1046.5, 1318.5, 1568].forEach((f, idx) => {
        this.tone(f, 0.34, "triangle", 0.14, idx * 0.075);
        this.tone(f * 0.5, 0.34, "sine", 0.08, idx * 0.075);
      });
    } else if (name === "slash") {
      this.noise(0.1, 0.18, 1400);
      this.tone(440, 0.1, "sawtooth", 0.12, 0, 160);
    } else if (name === "spell") {
      [440, 587.33, 880, 1174.66].forEach((f, idx) => this.tone(f, 0.16, "sine", 0.11, idx * 0.04));
    } else if (name === "heal") {
      [523.25, 659.25, 783.99].forEach((f, idx) => this.tone(f, 0.24, "sine", 0.11, idx * 0.07));
    } else if (name === "fuse") {
      [330, 440, 554.37, 659.25, 880].forEach((f, idx) => this.tone(f, 0.25, "triangle", 0.13, idx * 0.07));
    } else if (name === "win") {
      [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5].forEach((f, idx) => this.tone(f, 0.28, "triangle", 0.13, idx * 0.09));
    } else if (name === "lose") {
      [392, 349.23, 311.13, 261.63].forEach((f, idx) => this.tone(f, 0.32, "sawtooth", 0.08, idx * 0.12));
    }
  }
}

export const audio = new AegisAudio();
