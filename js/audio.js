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

    startMusicLoop() {
      if (this.musicTimer) return;
      // Gentle nautical plucked melody (D minor / D Dorian pirate feel)
      const patterns = {
        sunny: [293.66, 349.23, 392.0, 440.0, 392.0, 349.23, 329.63, 293.66, 261.63, 293.66, 349.23, 440.0, 523.25, 440.0, 392.0, 329.63],
        storm: [293.66, 261.63, 233.08, 220.0, 293.66, 349.23, 329.63, 293.66, 220.0, 233.08, 261.63, 220.0, 196.0, 220.0, 233.08, 220.0],
        cargo: [220.0, 0, 261.63, 293.66, 329.63, 0, 293.66, 261.63, 246.94, 0, 220.0, 261.63, 293.66, 329.63, 261.63, 220.0],
        ghost: [196.0, 0, 233.08, 0, 293.66, 277.18, 0, 233.08, 196.0, 0, 220.0, 0, 233.08, 220.0, 185.0, 0],
        island: [329.63, 392.0, 440.0, 523.25, 440.0, 392.0, 329.63, 392.0, 293.66, 349.23, 392.0, 440.0, 523.25, 587.33, 523.25, 440.0]
      };

      const tick = () => {
        if (!this.ctx || !this.getSettings().music || this.ctx.state !== 'running') return;
        const pat = patterns[this.currentTheme] || patterns.sunny;
        const freq = pat[this.musicStep % pat.length];
        if (freq > 0) {
          const now = this.ctx.currentTime;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = this.currentTheme === 'ghost' ? 'sine' : 'triangle';
          osc.frequency.setValueAtTime(freq, now);
          const vol = this.currentTheme === 'ghost' ? 0.028 : 0.032;
          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.linearRampToValueAtTime(vol, now + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
          osc.connect(gain);
          gain.connect(this.masterGain);
          osc.start(now);
          osc.stop(now + 0.36);

          // Occasional low drone / bass pluck
          if (this.musicStep % 4 === 0) {
            const bOsc = this.ctx.createOscillator();
            const bGain = this.ctx.createGain();
            bOsc.type = 'sine';
            bOsc.frequency.setValueAtTime(freq * 0.5, now);
            bGain.gain.setValueAtTime(0.0001, now);
            bGain.gain.linearRampToValueAtTime(0.038, now + 0.03);
            bGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);
            bOsc.connect(bGain);
            bGain.connect(this.masterGain);
            bOsc.start(now);
            bOsc.stop(now + 0.62);
          }
        }
        this.musicStep++;
      };

      this.musicTimer = setInterval(tick, 340);
    }

    canSfx() {
      return this.ctx && this.getSettings().sfx && this.ctx.state === 'running';
    }

    tone(type, freqStart, freqEnd, duration, gainVal = 0.14, delay = 0) {
      if (!this.canSfx()) return;
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainVal, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    noiseBurst(filterType, freq, duration, gainVal = 0.12, q = 1, delay = 0) {
      if (!this.canSfx() || !this.noiseBuffer) return;
      const now = this.ctx.currentTime + delay;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.setValueAtTime(freq, now);
      filter.Q.value = q;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(gainVal, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      src.start(now, Math.random() * 0.8);
      src.stop(now + duration + 0.02);
    }

    playJump() {
      this.tone('triangle', 190, 420, 0.13, 0.14);
      this.noiseBurst('bandpass', 700, 0.08, 0.04, 1.5);
    }

    playLand() {
      this.tone('sine', 120, 52, 0.09, 0.16);
      this.noiseBurst('lowpass', 300, 0.08, 0.08);
    }

    playFootstep(onWood = true) {
      const nowMs = performance.now();
      if (nowMs - this.lastStepSound < 210) return;
      this.lastStepSound = nowMs;
      if (onWood) {
        this.tone('sine', 110 + Math.random() * 35, 58, 0.045, 0.06);
        this.noiseBurst('bandpass', 420 + Math.random() * 140, 0.04, 0.045, 2.0);
      } else {
        this.noiseBurst('lowpass', 500, 0.05, 0.04);
      }
    }

    playCoin() {
      const nowMs = performance.now();
      if (nowMs - this.coinStreakTimer < 2600) {
        this.coinStreak = Math.min(4, this.coinStreak + 1);
      } else {
        this.coinStreak = 0;
      }
      this.coinStreakTimer = nowMs;
      const base = 660 * Math.pow(1.06, this.coinStreak);
      this.tone('sine', base, base * 1.01, 0.11, 0.14, 0);
      this.tone('triangle', base * 1.5, base * 1.5, 0.22, 0.12, 0.065);
    }

    playCapstanRatchet() {
      const nowMs = performance.now();
      if (nowMs - this.lastRatchetSound < 190) return;
      this.lastRatchetSound = nowMs;
      // Heavy wooden creak + iron pawl clack
      this.tone('sawtooth', 105 + Math.random() * 25, 72, 0.09, 0.05);
      this.tone('square', 680 + Math.random() * 80, 320, 0.04, 0.045, 0.04);
      this.noiseBurst('bandpass', 380, 0.08, 0.06, 2.4);
    }

    playAnchorLock() {
      // Heavy metallic clank + resonant gong
      this.tone('triangle', 220, 110, 0.28, 0.22, 0);
      this.tone('square', 520, 260, 0.16, 0.09, 0.04);
      this.tone('sine', 440, 660, 0.35, 0.14, 0.14);
      this.tone('sine', 660, 880, 0.42, 0.12, 0.24);
    }

    playKey() {
      this.tone('sine', 784, 784, 0.12, 0.14, 0);
      this.tone('sine', 1046, 1046, 0.14, 0.13, 0.08);
      this.tone('triangle', 1318, 1318, 0.24, 0.11, 0.16);
    }

    playDoorOpen() {
      this.tone('sawtooth', 95, 65, 0.35, 0.08);
      this.noiseBurst('lowpass', 360, 0.38, 0.12);
      this.tone('triangle', 330, 495, 0.25, 0.1, 0.15);
    }

    playHurt() {
      this.tone('sawtooth', 240, 75, 0.22, 0.18);
      this.noiseBurst('lowpass', 600, 0.16, 0.12);
    }

    playSplash() {
      this.noiseBurst('bandpass', 480, 0.42, 0.18, 0.8);
      this.tone('sine', 220, 80, 0.22, 0.09);
    }

    playThunder() {
      this.noiseBurst('lowpass', 220, 1.35, 0.22, 0.7);
      this.tone('sine', 68, 34, 0.9, 0.16);
    }

    playBossHit() {
      this.tone('square', 300, 120, 0.18, 0.14);
      this.tone('triangle', 520, 780, 0.16, 0.12, 0.06);
      this.noiseBurst('bandpass', 420, 0.14, 0.1);
    }

    playChestOpen() {
      this.tone('sawtooth', 120, 180, 0.26, 0.07);
      const chord = [523.25, 659.25, 783.99, 1046.5];
      chord.forEach((f, idx) => {
        this.tone('triangle', f, f * 1.005, 0.55, 0.13, 0.15 + idx * 0.07);
      });
    }

    playVictory() {
      const notes = [
        [392.0, 0], [523.25, 0.12], [659.25, 0.24], [783.99, 0.36],
        [659.25, 0.50], [783.99, 0.62], [1046.5, 0.76]
      ];
      notes.forEach(([f, d]) => {
        this.tone('triangle', f, f, 0.34, 0.14, d);
        this.tone('sine', f * 0.5, f * 0.5, 0.32, 0.08, d);
      });
    }

    playGameOver() {
      const notes = [[293.66, 0], [261.63, 0.22], [233.08, 0.44], [196.0, 0.68]];
      notes.forEach(([f, d]) => {
        this.tone('triangle', f, f * 0.96, 0.38, 0.13, d);
      });
    }

    playClick() {
      this.tone('sine', 520, 620, 0.055, 0.08);
    }
  }

  window.Sound = new SoundEngine();
})();
