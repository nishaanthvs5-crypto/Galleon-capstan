// Procedural Web Audio API sound engine (zero external audio files needed)
(function () {
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.noiseBuffer = null;
      this.oceanNode = null;
      this.oceanGain = null;
      this.windGain = null;
      this.musicTimer = null;
      this.musicStep = 0;
      this.currentTheme = 'sunny';
      this.lastStepSound = 0;
      this.lastRatchetSound = 0;
      this.coinStreak = 0;
      this.coinStreakTimer = 0;
      this.unlocked = false;
    }

    init() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        return;
      }
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.getVolume();
      this.masterGain.connect(this.ctx.destination);

      // Build 2-second white/pink noise buffer for waves, wind, thunder, splashes
      const sr = this.ctx.sampleRate;
      const len = sr * 2;
      const buffer = this.ctx.createBuffer(1, len, sr);
      const data = buffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.950 * b2 + white * 0.048;
        data[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.06) * 2.2));
      }
      this.noiseBuffer = buffer;
      this.unlocked = true;

      this.startAmbience();
      this.startMusicLoop();
    }

    getSettings() {
      return window.GameStorage ? window.GameStorage.getState().settings : { volume: 0.7, sfx: true, music: true };
    }

    getVolume() {
      const s = this.getSettings();
      return Math.max(0, Math.min(1, s.volume));
    }

    syncSettings() {
      if (!this.ctx || !this.masterGain) return;
      const s = this.getSettings();
      this.masterGain.gain.setTargetAtTime(s.volume, this.ctx.currentTime, 0.05);
      if (this.oceanGain) {
        const target = s.music ? (this.currentTheme === 'cargo' ? 0.035 : 0.075) : 0;
        this.oceanGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.12);
      }
      if (this.windGain) {
        const targetW = s.music && (this.currentTheme === 'storm' || this.currentTheme === 'ghost') ? 0.065 : 0;
        this.windGain.gain.setTargetAtTime(targetW, this.ctx.currentTime, 0.15);
      }
    }

    setTheme(theme) {
      this.currentTheme = theme;
      this.syncSettings();
    }

    startAmbience() {
      if (!this.ctx || !this.noiseBuffer || this.oceanNode) return;
      // Gentle rolling ocean waves
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 340;

      const lfo = this.ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.14;
      const lfoGain = this.ctx.createGain();
      lfoGain.gain.value = 180;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);

      this.oceanGain = this.ctx.createGain();
      this.oceanGain.gain.value = 0;

      src.connect(filter);
      filter.connect(this.oceanGain);
      this.oceanGain.connect(this.masterGain);
      src.start();
      lfo.start();
      this.oceanNode = src;

      // Howling storm/ghost wind
      const wSrc = this.ctx.createBufferSource();
      wSrc.buffer = this.noiseBuffer;
      wSrc.loop = true;

      const wFilter = this.ctx.createBiquadFilter();
      wFilter.type = 'bandpass';
      wFilter.frequency.value = 520;
      wFilter.Q.value = 1.6;

      const wLfo = this.ctx.createOscillator();
      wLfo.type = 'sine';
      wLfo.frequency.value = 0.23;
      const wLfoGain = this.ctx.createGain();
      wLfoGain.gain.value = 240;
      wLfo.connect(wLfoGain);
      wLfoGain.connect(wFilter.frequency);

      this.windGain = this.ctx.createGain();
      this.windGain.gain.value = 0;

      wSrc.connect(wFilter);
      wFilter.connect(this.windGain);
      this.windGain.connect(this.masterGain);
      wSrc.start();
      wLfo.start();

      this.syncSettings();
    }

