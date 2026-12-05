// Web Audio API gentle paper & marimba sound synthesizer with separate SFX & keystroke toggles

class OrigamiAudio {
  constructor() {
    this.ctx = null;
    this.sfxEnabled = localStorage.getItem('origami_sfx_on') !== '0';
    this.keySfxEnabled = localStorage.getItem('origami_key_sfx_on') !== '0';
  }

  ensureCtx() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setSfxEnabled(val) {
    this.sfxEnabled = Boolean(val);
    localStorage.setItem('origami_sfx_on', this.sfxEnabled ? '1' : '0');
  }

  setKeySfxEnabled(val) {
    this.keySfxEnabled = Boolean(val);
    localStorage.setItem('origami_key_sfx_on', this.keySfxEnabled ? '1' : '0');
  }

  playTone(freq, duration = 0.12, type = 'triangle', gainVal = 0.11, delay = 0) {
    const ctx = this.ensureCtx();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playKeyTap() {
    if (!this.keySfxEnabled) return;
    this.playTone(660, 0.04, 'triangle', 0.045);
  }

  playSoftError() {
    if (!this.sfxEnabled) return;
    this.playTone(230, 0.11, 'sine', 0.07);
  }

  playAction() {
    if (!this.sfxEnabled) return;
    this.playTone(523.25, 0.1, 'triangle', 0.09, 0);
    this.playTone(659.25, 0.14, 'triangle', 0.09, 0.055);
  }

  playHarvest() {
    if (!this.sfxEnabled) return;
    this.playTone(523.25, 0.09, 'triangle', 0.1, 0);
    this.playTone(659.25, 0.09, 'triangle', 0.1, 0.06);
    this.playTone(783.99, 0.11, 'triangle', 0.1, 0.12);
    this.playTone(1046.5, 0.22, 'sine', 0.11, 0.18);
  }

  playSleep() {
    if (!this.sfxEnabled) return;
    this.playTone(659.25, 0.16, 'sine', 0.08, 0);
    this.playTone(523.25, 0.2, 'sine', 0.08, 0.12);
    this.playTone(392.0, 0.3, 'sine', 0.08, 0.26);
  }

  playUpgrade() {
    if (!this.sfxEnabled) return;
    [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => {
      this.playTone(n, 0.15, 'triangle', 0.1, i * 0.065);
    });
  }
}

export const soundFX = new OrigamiAudio();
