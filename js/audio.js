/**
 * Studio-Mixed Web Audio Synthesizer for NEON DRIFT: OVERDRIVE.
 * Features master dynamics compression, warm filtering, SFX ducking during meme drops,
 * and zero external dependencies.
 */
(function (global) {
  'use strict';

  const BGM_SECTIONS = {
    menu: { file: 'assets/bgm_menu.mp3', vol: 0.36 },
    combat: { file: 'assets/bgm_combat.mp3', vol: 0.38 },
    boss: { file: 'assets/bgm_boss.mp3', vol: 0.44 },
    overdrive: { file: 'assets/bgm_overdrive.mp3', vol: 0.46 },
    gameover: { file: 'assets/bgm_gameover.mp3', vol: 0.30 }
  };

  class SoundFX {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.noiseBuffer = null;
      this.masterGain = null;
      this.sfxBus = null;
      this.memeBus = null;
      this.bgmBus = null;
      this._distCurve = null;
      this.bgmBuffers = {};
      this.bgmLoadingMap = {};
      this.bgmMode = null;
      this._desiredBgmMode = 'menu';
      this._activeBgm = null; // { source, gain, mode }
    }

    init() {
      if (!this.ctx) {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
        this.noiseBuffer = this._createNoiseBuffer();
        this._distCurve = this._makeDistortionCurve(28);

        // Master compressor + warm EQ ceiling prevents harsh clipping on mobile/PC speakers
        const comp = this.ctx.createDynamicsCompressor();
        comp.threshold.setValueAtTime(-16, this.ctx.currentTime);
        comp.knee.setValueAtTime(14, this.ctx.currentTime);
        comp.ratio.setValueAtTime(5, this.ctx.currentTime);
        comp.attack.setValueAtTime(0.004, this.ctx.currentTime);
        comp.release.setValueAtTime(0.16, this.ctx.currentTime);

        const warmFilter = this.ctx.createBiquadFilter();
        warmFilter.type = 'lowpass';
        warmFilter.frequency.setValueAtTime(7600, this.ctx.currentTime);
        warmFilter.Q.value = 0.5;

        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.setValueAtTime(this.muted ? 0 : 0.92, this.ctx.currentTime);

        this.sfxBus = this.ctx.createGain();
        this.sfxBus.gain.setValueAtTime(0.75, this.ctx.currentTime);

        this.memeBus = this.ctx.createGain();
        this.memeBus.gain.setValueAtTime(1.0, this.ctx.currentTime);

        this.bgmBus = this.ctx.createGain();
        this.bgmBus.gain.setValueAtTime(1.0, this.ctx.currentTime);

        this.sfxBus.connect(this.masterGain);
        this.memeBus.connect(this.masterGain);
        this.bgmBus.connect(this.masterGain);
        this.masterGain.connect(warmFilter);
        warmFilter.connect(comp);
        comp.connect(this.ctx.destination);
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().then(() => this._syncBgmPlayback()).catch(() => {});
      } else {
        this._syncBgmPlayback();
      }
      this._loadBgm(this._desiredBgmMode || 'menu');
    }

    _loadBgm(mode) {
      const target = BGM_SECTIONS[mode] ? mode : 'menu';
      if (this.bgmBuffers[target] || this.bgmLoadingMap[target] || !this.ctx || typeof fetch !== 'function') return;
      this.bgmLoadingMap[target] = true;
      fetch(BGM_SECTIONS[target].file)
        .then((res) => (res.ok ? res.arrayBuffer() : null))
        .then((buf) => (buf && this.ctx ? this.ctx.decodeAudioData(buf) : null))
        .then((decoded) => {
          this.bgmLoadingMap[target] = false;
          if (!decoded) return;
          this.bgmBuffers[target] = decoded;
          this._syncBgmPlayback();
        })
        .catch(() => {
          this.bgmLoadingMap[target] = false;
        });
    }

    setBgmMode(mode) {
      const target = BGM_SECTIONS[mode] ? mode : 'menu';
      if (this._desiredBgmMode === target && this._activeBgm && this._activeBgm.mode === target) return;
      this._desiredBgmMode = target;
      this._loadBgm(target);
      this._syncBgmPlayback();
    }

    _syncBgmPlayback() {
      if (!this.ctx || !this.bgmBus) return;
      if (this.ctx.state === 'suspended') return;
      const mode = this._desiredBgmMode || 'menu';
      if (this._activeBgm && this._activeBgm.mode === mode) return;

      const buf = this.bgmBuffers[mode];
      if (!buf) {
        this._loadBgm(mode);
        return;
      }

      const sec = BGM_SECTIONS[mode] || BGM_SECTIONS.menu;
      const now = this.ctx.currentTime;

      // Crossfade out previous section cleanly
      if (this._activeBgm) {
        const prev = this._activeBgm;
        try {
          prev.gain.gain.cancelScheduledValues(now);
          prev.gain.gain.setValueAtTime(prev.gain.gain.value, now);
          prev.gain.gain.linearRampToValueAtTime(0.0001, now + 0.45);
          prev.source.stop(now + 0.48);
        } catch (_) {}
      }

      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;

      const fadeGain = this.ctx.createGain();
      fadeGain.gain.setValueAtTime(0.0001, now);
      fadeGain.gain.linearRampToValueAtTime(sec.vol, now + 0.55);

      src.connect(fadeGain);
      fadeGain.connect(this.bgmBus);
      src.start(now, 0);

      this.bgmMode = mode;
      this._activeBgm = { source: src, gain: fadeGain, mode };
    }

    setMuted(muted) {
      this.muted = Boolean(muted);
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.92, this.ctx.currentTime, 0.02);
      }
    }

    _duckSfxForMeme(durSec = 0.7) {
      if (!this.sfxBus || !this.ctx) return;
      const now = this.ctx.currentTime;
      this.sfxBus.gain.cancelScheduledValues(now);
      this.sfxBus.gain.setTargetAtTime(0.24, now, 0.02);
      this.sfxBus.gain.setTargetAtTime(0.75, now + durSec, 0.14);
      if (this.bgmBus) {
        this.bgmBus.gain.cancelScheduledValues(now);
        this.bgmBus.gain.setTargetAtTime(0.18, now, 0.02);
        this.bgmBus.gain.setTargetAtTime(1.0, now + durSec + 0.05, 0.22);
      }
    }

    _createNoiseBuffer() {
      const length = this.ctx.sampleRate * 0.55;
      const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      return buffer;
    }

    _makeDistortionCurve(amount = 28) {
      const n = 256;
      const curve = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const x = (i * 2) / n - 1;
        curve[i] = ((3 + amount) * x * 20 * (Math.PI / 180)) / (Math.PI + amount * Math.abs(x));
      }
      return curve;
    }

    _tone(type, startFreq, endFreq, duration, volume = 0.14, delay = 0, opts = {}) {
      this.init();
      if (this.muted || !this.ctx || !this.sfxBus) return;
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const targetBus = opts.bus === 'meme' ? this.memeBus : this.sfxBus;

      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(20, startFreq), now);
      if (endFreq !== startFreq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
      }

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + (opts.attack || 0.01));
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      // Warm lowpass filter tames harsh square/sawtooth harmonics
      if (opts.cutoff || type === 'sawtooth' || type === 'square') {
        const filter = this.ctx.createBiquadFilter();
        filter.type = opts.filterType || 'lowpass';
        filter.frequency.setValueAtTime(opts.cutoff || 2600, now);
        if (opts.cutoffEnd) {
          filter.frequency.exponentialRampToValueAtTime(Math.max(80, opts.cutoffEnd), now + duration);
        }
        filter.Q.value = opts.q || 1.2;
        osc.connect(filter);
        filter.connect(gain);
      } else {
        osc.connect(gain);
      }

      gain.connect(targetBus);
      osc.start(now);
      osc.stop(now + duration + 0.03);
    }

    _noise(duration, filterFreq, volume = 0.16, delay = 0, opts = {}) {
      this.init();
      if (this.muted || !this.ctx || !this.noiseBuffer || !this.sfxBus) return;
      const now = this.ctx.currentTime + delay;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = opts.filterType || 'bandpass';
      filter.frequency.setValueAtTime(filterFreq, now);
      if (opts.filterEnd) {
        filter.frequency.exponentialRampToValueAtTime(Math.max(60, opts.filterEnd), now + duration);
      }
      filter.Q.value = opts.q || 1.0;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      const targetBus = opts.bus === 'meme' ? this.memeBus : this.sfxBus;
      src.connect(filter);
      filter.connect(gain);
      gain.connect(targetBus);
      src.start(now);
      src.stop(now + duration + 0.02);
    }

    playClick() {
      this._tone('sine', 740, 1080, 0.05, 0.09, 0);
      this._tone('triangle', 1480, 1960, 0.04, 0.04, 0.01);
    }

    playDash() {
      this._tone('sine', 340, 95, 0.15, 0.16, 0);
      this._noise(0.14, 2400, 0.12, 0, { filterType: 'lowpass', filterEnd: 420 });
    }

    playSlice(combo = 1) {
      const pitchBoost = Math.min(combo, 12) * 45;
      this._tone('triangle', 480 + pitchBoost, 960 + pitchBoost, 0.11, 0.13, 0);
      this._tone('sine', 190, 72, 0.1, 0.15, 0);
      this._noise(0.08, 2200, 0.09);
    }

    playOrb(combo = 1) {
      const base = 580 + Math.min(combo, 14) * 35;
      this._tone('sine', base, base * 1.35, 0.09, 0.09);
    }

    playCoin() {
      this._tone('sine', 1046.5, 1318.5, 0.065, 0.09, 0);
      this._tone('sine', 1567.98, 2093.0, 0.085, 0.07, 0.035);
    }

    playDiamond() {
      this._tone('sine', 1046.5, 1567.98, 0.09, 0.12, 0);
      this._tone('triangle', 1567.98, 2093.0, 0.12, 0.1, 0.05);
      this._tone('sine', 2093.0, 2637.02, 0.16, 0.09, 0.1);
    }

    playLaser() {
      // Soft sci-fi blaster zap (non-fatiguing during rapid fire)
      this._tone('sine', 660, 230, 0.06, 0.045, 0);
      this._tone('triangle', 980, 340, 0.045, 0.025, 0);
    }

    playGadget() {
      this._tone('sine', 440, 880, 0.13, 0.13, 0);
      this._tone('triangle', 660, 1320, 0.16, 0.11, 0.045);
    }

    playMissile() {
      this._tone('sawtooth', 380, 140, 0.15, 0.1, 0, { cutoff: 1400, cutoffEnd: 400 });
      this._noise(0.14, 1500, 0.1, 0, { filterType: 'lowpass', filterEnd: 450 });
    }

    playDangerSiren() {
      this._tone('triangle', 340, 620, 0.28, 0.16, 0);
      this._tone('triangle', 620, 310, 0.28, 0.16, 0.28);
      this._tone('triangle', 340, 700, 0.3, 0.17, 0.56);
    }

    playMissionComplete() {
      this._tone('sine', 587.33, 587.33, 0.08, 0.12, 0);
      this._tone('sine', 739.99, 739.99, 0.08, 0.12, 0.06);
      this._tone('triangle', 880, 1174.66, 0.18, 0.15, 0.12);
    }

    playGraze() {
      this._tone('sine', 1200, 1650, 0.045, 0.045);
    }

    playNovaBeam() {
      this._tone('sawtooth', 160, 520, 0.35, 0.14, 0, { cutoff: 2000 });
      this._tone('sine', 520, 240, 0.65, 0.18, 0.12);
      this._noise(0.5, 1400, 0.14, 0, { filterType: 'lowpass', filterEnd: 380 });
    }

    playSlingshot() {
      this._tone('sine', 280, 1180, 0.24, 0.15, 0);
      this._tone('triangle', 560, 1560, 0.2, 0.11, 0.06);
    }

    // ---- VIRAL INSTA / SHORTS MEME SOUND EFFECTS (PUNCHY & DUCKED ABOVE SFX) ----
    playMemeVineBoom() {
      this.init();
      if (this.muted || !this.ctx || !this.memeBus) return;
      this._duckSfxForMeme(0.75);
      const now = this.ctx.currentTime;

      // Iconic Deep 808 Sub Drop + Punchy Saturation
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const shaper = this.ctx.createWaveShaper();
      shaper.curve = this._distCurve;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(210, now);
      osc.frequency.exponentialRampToValueAtTime(36, now + 0.16);
      osc.frequency.exponentialRampToValueAtTime(27, now + 0.85);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.62, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.92);

      osc.connect(shaper);
      shaper.connect(gain);
      gain.connect(this.memeBus);
      osc.start(now);
      osc.stop(now + 0.94);

      this._noise(0.36, 260, 0.34, 0, { bus: 'meme', filterType: 'lowpass', filterEnd: 90 });
    }

    playMemeAirhorn() {
      this.init();
      if (this.muted || !this.ctx || !this.memeBus) return;
      this._duckSfxForMeme(0.8);
      // Classic Triple MLG / Insta Hype Airhorn: short, short, long!
      const blasts = [
        { delay: 0, dur: 0.13 },
        { delay: 0.16, dur: 0.13 },
        { delay: 0.32, dur: 0.52 }
      ];
      const freqs = [466.16, 471.2, 587.33];
      for (const b of blasts) {
        const start = this.ctx.currentTime + b.delay;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(2900, start);
        filter.Q.value = 1.4;

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(0.18, start + 0.015);
        gain.gain.setValueAtTime(0.16, start + b.dur * 0.78);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + b.dur);

        filter.connect(gain);
        gain.connect(this.memeBus);

        for (const f of freqs) {
          const osc = this.ctx.createOscillator();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(f * 0.93, start);
          osc.frequency.linearRampToValueAtTime(f, start + 0.028);
          osc.connect(filter);
          osc.start(start);
          osc.stop(start + b.dur + 0.02);
        }
      }
    }

    playMemeAura() {
      this.init();
      if (this.muted || !this.ctx || !this.memeBus) return;
      this._duckSfxForMeme(0.88);
      // Viral Insta Phonk Edit: Heavy 808 Bass Hits + Classic 808 Cowbell Riff
      this._tone('sine', 145, 36, 0.24, 0.45, 0, { bus: 'meme' });
      this._tone('sine', 145, 36, 0.24, 0.42, 0.3, { bus: 'meme' });
      this._tone('sine', 145, 34, 0.32, 0.45, 0.6, { bus: 'meme' });

      const cowbellNotes = [
        [698.46, 0.0],
        [698.46, 0.14],
        [830.61, 0.28],
        [783.99, 0.42],
        [622.25, 0.56],
        [698.46, 0.7]
      ];
      for (const [freq, d] of cowbellNotes) {
        this._tone('square', freq, freq * 0.995, 0.12, 0.14, d, {
          bus: 'meme',
          filterType: 'bandpass',
          cutoff: freq * 1.15,
          q: 2.8
        });
        this._tone('triangle', freq * 1.5, freq * 1.49, 0.1, 0.09, d, { bus: 'meme' });
      }
    }

    playMemeNani() {
      this.init();
      if (this.muted || !this.ctx || !this.memeBus) return;
      this._duckSfxForMeme(0.65);
      // Anime Flash Ring + Sharp Rising Screech + Impact Slam
      this._tone('sine', 1760, 2637, 0.16, 0.18, 0, { bus: 'meme' });
      this._tone('sawtooth', 780, 2200, 0.24, 0.18, 0.02, { bus: 'meme', cutoff: 3400 });
      this._tone('sine', 210, 34, 0.44, 0.45, 0.18, { bus: 'meme' });
      this._noise(0.18, 2200, 0.2, 0.18, { bus: 'meme' });
    }

    playMemeEmotional() {
      this.init();
      if (this.muted || !this.ctx || !this.memeBus) return;
      this._duckSfxForMeme(0.8);
      // Dramatic Descending Violin/Brass + Gong Impact
      this._tone('sawtooth', 392, 220, 0.22, 0.18, 0, { bus: 'meme', cutoff: 1900 });
      this._tone('sawtooth', 293.66, 73.42, 0.48, 0.24, 0.18, { bus: 'meme', cutoff: 1500 });
      this._tone('sine', 150, 32, 0.55, 0.45, 0.18, { bus: 'meme' });
      this._noise(0.32, 950, 0.22, 0.18, { bus: 'meme' });
    }

    playMemeCelebrate() {
      this.init();
      if (this.muted || !this.ctx || !this.memeBus) return;
      this._duckSfxForMeme(0.75);
      // Viral Hype Fanfare Chord + Sparkle Rise
      const chord = [523.25, 659.25, 783.99, 1046.5];
      chord.forEach((f, i) => {
        this._tone('triangle', f, f * 1.02, 0.24, 0.16, i * 0.05, { bus: 'meme' });
      });
      this._tone('sawtooth', 523.25, 523.25, 0.36, 0.11, 0.2, { bus: 'meme', cutoff: 2400 });
      this._tone('sawtooth', 783.99, 783.99, 0.36, 0.11, 0.2, { bus: 'meme', cutoff: 2400 });
      this._tone('sine', 1046.5, 1318.5, 0.4, 0.16, 0.2, { bus: 'meme' });
    }

    playPowerup() {
      this._tone('sine', 523.25, 523.25, 0.08, 0.13, 0);
      this._tone('sine', 659.25, 659.25, 0.08, 0.13, 0.055);
      this._tone('triangle', 783.99, 1046.5, 0.18, 0.15, 0.11);
    }

    playShieldBreak() {
      this._tone('triangle', 360, 95, 0.22, 0.18);
      this._noise(0.2, 820, 0.16, 0, { filterType: 'lowpass', filterEnd: 240 });
    }

    playWaveClear() {
      const notes = [440, 554.37, 659.25, 880];
      notes.forEach((n, i) => this._tone('triangle', n, n, 0.15, 0.12, i * 0.065));
    }

    playExplosion() {
      this._tone('sine', 150, 34, 0.32, 0.26);
      this._noise(0.3, 720, 0.2, 0, { filterType: 'lowpass', filterEnd: 160 });
    }

    playGameOver() {
      this._tone('sawtooth', 320, 90, 0.38, 0.14, 0, { cutoff: 1400 });
      this._tone('sine', 220, 48, 0.46, 0.22, 0.16);
    }

    playThunder() {
      this._tone('sawtooth', 1480, 260, 0.14, 0.16, 0, { cutoff: 3600 });
      this._tone('sine', 180, 38, 0.42, 0.34, 0.04);
      this._noise(0.36, 1800, 0.24, 0, { filterType: 'lowpass', filterEnd: 220 });
    }

    playDeathBlade() {
      this._tone('triangle', 340, 820, 0.14, 0.14, 0);
      this._tone('sine', 960, 440, 0.18, 0.12, 0.08);
      this._noise(0.18, 2600, 0.11);
    }

    playNanoShield() {
      this._tone('sine', 440, 880, 0.18, 0.14, 0);
      this._tone('triangle', 660, 1320, 0.24, 0.12, 0.06);
      this._tone('sine', 1320, 1760, 0.22, 0.1, 0.12);
    }

    playKamehamehaCharge() {
      this._duckSfxForMeme(0.95);
      this._tone('sine', 220, 880, 0.78, 0.2, 0, { bus: 'meme' });
      this._tone('triangle', 330, 1320, 0.78, 0.14, 0.05, { bus: 'meme' });
    }

    playKamehamehaBlast() {
      this._duckSfxForMeme(1.4);
      this._tone('sawtooth', 190, 520, 0.45, 0.22, 0, { bus: 'meme', cutoff: 3200 });
      this._tone('sine', 140, 46, 0.9, 0.42, 0, { bus: 'meme' });
      this._noise(0.9, 2200, 0.28, 0, { bus: 'meme', filterType: 'lowpass', filterEnd: 420 });
    }
  }

  global.SoundFX = new SoundFX();
})(window);
