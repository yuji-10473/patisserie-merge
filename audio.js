// Patisserie Merge - Synthesized Web Audio Sound Effects
(function (global) {
class SoundManager {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setMuted(muted) {
    this.muted = !!muted;
  }

  playTone(freq, duration = 0.12, type = 'sine', volume = 0.12, slideTo = null, delay = 0) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playSpawn() {
    this.playTone(420, 0.09, 'triangle', 0.12, 680);
  }

  playSelect() {
    this.playTone(520, 0.05, 'sine', 0.06, 580);
  }

  playMove() {
    this.playTone(340, 0.07, 'sine', 0.07, 410);
  }

  playMerge(level = 1, combo = 1) {
    const base = 440 * Math.pow(1.08, Math.min(level - 1 + (combo - 1) * 0.6, 12));
    this.playTone(base, 0.13, 'triangle', 0.13, base * 1.25, 0);
    this.playTone(base * 1.5, 0.18, 'sine', 0.11, base * 1.6, 0.05);
  }

  playUnlock() {
    this.playTone(523.25, 0.1, 'triangle', 0.12, null, 0);
    this.playTone(659.25, 0.1, 'triangle', 0.12, null, 0.06);
    this.playTone(783.99, 0.18, 'sine', 0.13, null, 0.12);
  }

  playCoin() {
    this.playTone(987.77, 0.08, 'sine', 0.1, null, 0);
    this.playTone(1318.51, 0.16, 'sine', 0.11, null, 0.06);
  }

  playEnergy() {
    this.playTone(440, 0.08, 'sine', 0.1, 880, 0);
    this.playTone(660, 0.14, 'triangle', 0.1, 1100, 0.06);
  }

  playOrderComplete() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.18, 'triangle', 0.12, null, idx * 0.07);
    });
  }

  playUpgrade() {
    const notes = [392.0, 493.88, 587.33, 783.99, 987.77];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.22, 'sine', 0.12, null, idx * 0.065);
    });
  }

  playDiscovery() {
    const notes = [587.33, 739.99, 880.0, 1174.66];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.22, 'triangle', 0.13, null, idx * 0.08);
    });
  }

  playError() {
    this.playTone(210, 0.12, 'sawtooth', 0.06, 160);
  }
}

global.PatisserieSound = new SoundManager();
})(window);
