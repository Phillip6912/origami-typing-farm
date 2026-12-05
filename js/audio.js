// Web Audio API gentle paper & marimba sound synthesizer (zero external assets)

class OrigamiAudio {
  constructor() {
    this.ctx = null;
    this.muted = localStorage.getItem('origami_farm_muted') === '1';
  }

  ensureCtx() {
    if (this.muted) return null;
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

  toggleMute() {
    this.muted = !this.muted;
    localStorage.setItem('origami_farm_muted', this.muted ? '1' : '0');
    if (!this.muted) {
      this.playTone(523.25, 0.08, 'sine', 0.08);
    }
    return this.muted;
  }

  playTone(freq, duration = 0.12, type = 'triangle', gainVal = 0.12, delay = 0) {
    const ctx = this.ensureCtx();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playKeyTap() {
    this.playTone(620, 0.045, 'triangle', 0.05);
  }

  playSoftError() {
    this.playTone(220, 0.11, 'sine', 0.07);
  }

  playFoldSuccess() {
    // Gentle pentatonic paper chime
    this.playTone(523.25, 0.12, 'triangle', 0.1, 0);
    this.playTone(659.25, 0.14, 'triangle', 0.1, 0.06);
    this.playTone(783.99, 0.2, 'sine', 0.11, 0.12);
  }

  playHarvest() {
    this.playTone(523.25, 0.1, 'triangle', 0.1, 0);
    this.playTone(659.25, 0.1, 'triangle', 0.1, 0.06);
    this.playTone(783.99, 0.12, 'triangle', 0.1, 0.12);
    this.playTone(1046.5, 0.25, 'sine', 0.12, 0.18);
  }

  playLevelUp() {
    const notes = [523.25, 587.33, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => this.playTone(n, 0.18, 'triangle', 0.11, i * 0.07));
  }
}

export const soundFX = new OrigamiAudio();
