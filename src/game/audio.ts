import type { Settings } from "./types";

export class AudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private engineOsc: OscillatorNode | null = null;
  private engineSub: OscillatorNode | null = null;
  private engineGain: GainNode | null = null;
  private engineFilter: BiquadFilterNode | null = null;
  private musicTimer: number | null = null;
  private step = 0;
  private settings: Settings | null = null;
  private boosting = false;

  unlock() {
    if (!this.ctx) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return;
      this.ctx = new Ctor();
      this.master = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.musicGain.connect(this.master);
      this.sfxGain.connect(this.master);
      this.master.connect(this.ctx.destination);
      if (this.settings) this.setSettings(this.settings);
    }
    if (this.ctx.state === "suspended") void this.ctx.resume();
  }

  setSettings(settings: Settings) {
    this.settings = settings;
    if (!this.ctx || !this.master || !this.musicGain || !this.sfxGain) return;
    this.master.gain.setTargetAtTime(settings.master, this.ctx.currentTime, 0.05);
    this.musicGain.gain.setTargetAtTime(settings.music, this.ctx.currentTime, 0.05);
    this.sfxGain.gain.setTargetAtTime(settings.sfx, this.ctx.currentTime, 0.05);
  }

  startEngine() {
    if (!this.ctx || !this.sfxGain || this.engineOsc) return;
    const ctx = this.ctx;
    this.engineGain = ctx.createGain();
    this.engineGain.gain.value = 0.0001;
    this.engineFilter = ctx.createBiquadFilter();
    this.engineFilter.type = "lowpass";
    this.engineFilter.frequency.value = 900;
    this.engineOsc = ctx.createOscillator();
    this.engineOsc.type = "sawtooth";
    this.engineSub = ctx.createOscillator();
    this.engineSub.type = "square";
    this.engineOsc.frequency.value = 60;
    this.engineSub.frequency.value = 30;
    const subGain = ctx.createGain();
    subGain.gain.value = 0.35;
    this.engineOsc.connect(this.engineFilter);
    this.engineSub.connect(subGain);
    subGain.connect(this.engineFilter);
    this.engineFilter.connect(this.engineGain);
    this.engineGain.connect(this.sfxGain);
    this.engineOsc.start();
    this.engineSub.start();
  }

  updateEngine(speed: number, maxSpeed: number, throttle: boolean) {
    if (!this.ctx || !this.engineOsc || !this.engineSub || !this.engineGain || !this.engineFilter) return;
    const ratio = Math.min(1, speed / Math.max(1, maxSpeed));
    const t = this.ctx.currentTime;
    this.engineOsc.frequency.setTargetAtTime(48 + ratio * 210 + (throttle ? 12 : 0), t, 0.04);
    this.engineSub.frequency.setTargetAtTime(24 + ratio * 105, t, 0.04);
    this.engineGain.gain.setTargetAtTime(0.045 + ratio * 0.075, t, 0.06);
    this.engineFilter.frequency.setTargetAtTime(420 + ratio * 1900, t, 0.08);
  }

  stopEngine() {
    if (!this.engineOsc || !this.engineSub) return;
    try {
      this.engineOsc.stop();
      this.engineSub.stop();
    } catch {
      /* already stopped */
    }
    this.engineOsc.disconnect();
    this.engineSub.disconnect();
    this.engineOsc = null;
    this.engineSub = null;
    this.engineGain = null;
    this.engineFilter = null;
  }

  startMusic(theme: string) {
    if (!this.ctx || this.musicTimer !== null) return;
    const themes: Record<string, number[]> = {
      sunset: [220, 277, 330, 440, 330, 277],
      night: [165, 196, 247, 294, 247, 196],
      day: [262, 330, 392, 523, 392, 330],
      desert: [196, 233, 294, 349, 294, 233],
      frost: [233, 311, 392, 466, 392, 311],
      volcano: [147, 175, 220, 262, 220, 175],
    };
    const notes = themes[theme] ?? themes.sunset;
    this.musicTimer = window.setInterval(() => {
      if (!this.ctx || !this.musicGain) return;
      const t = this.ctx.currentTime;
      const note = notes[this.step % notes.length];
      this.tone(note, t, 0.16, "triangle", 0.11, this.musicGain);
      if (this.step % 4 === 0) this.tone(note / 2, t, 0.45, "sine", 0.14, this.musicGain);
      if (this.step % 2 === 1) this.noise(t, 0.05, 0.035, this.musicGain);
      this.step++;
    }, 210);
  }

  stopMusic() {
    if (this.musicTimer !== null) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private tone(freq: number, when: number, duration: number, type: OscillatorType, volume: number, dest: AudioNode) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.exponentialRampToValueAtTime(volume, when + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(when);
    osc.stop(when + duration + 0.02);
  }

  private noise(when: number, duration: number, volume: number, dest: AudioNode) {
    if (!this.ctx) return;
    const buffer = this.ctx.createBuffer(1, Math.ceil(this.ctx.sampleRate * duration), this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const src = this.ctx.createBufferSource();
    const gain = this.ctx.createGain();
    gain.gain.value = volume;
    src.buffer = buffer;
    src.connect(gain);
    gain.connect(dest);
    src.start(when);
  }

  playEvent(event: "beep" | "go" | "crash" | "lap" | "finish" | "boost") {
    if (!this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    switch (event) {
      case "beep":
        this.tone(660, t, 0.12, "square", 0.18, this.sfxGain);
        break;
      case "go":
        this.tone(880, t, 0.34, "square", 0.2, this.sfxGain);
        this.tone(1320, t + 0.06, 0.3, "sine", 0.12, this.sfxGain);
        break;
      case "crash":
        this.noise(t, 0.35, 0.32, this.sfxGain);
        this.tone(80, t, 0.25, "sawtooth", 0.2, this.sfxGain);
        break;
      case "lap":
        this.tone(740, t, 0.1, "sine", 0.16, this.sfxGain);
        this.tone(988, t + 0.09, 0.18, "sine", 0.16, this.sfxGain);
        break;
      case "finish":
        [523, 659, 784, 1046].forEach((f, i) => this.tone(f, t + i * 0.12, 0.32, "triangle", 0.18, this.sfxGain!));
        break;
      case "boost":
        if (!this.boosting) {
          this.boosting = true;
          this.noise(t, 0.28, 0.12, this.sfxGain);
          this.tone(320, t, 0.25, "sawtooth", 0.1, this.sfxGain);
        }
        break;
    }
    if (event !== "boost") this.boosting = false;
  }

  tick(speed: number, maxSpeed: number, throttle: boolean) {
    this.updateEngine(speed, maxSpeed, throttle);
  }
}
