export class SFX {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  init() {
    if (this.ctx) return;
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      this.enabled = false;
    }
  }

  _play(freq, duration, type = 'square', volume = 0.15, freqEnd = null) {
    if (!this.ctx || !this.enabled) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    if (freqEnd) {
      osc.frequency.exponentialRampToValueAtTime(freqEnd, this.ctx.currentTime + duration);
    }
    gain.gain.setValueAtTime(volume, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  flap() {
    this._play(600, 0.08, 'square', 0.12, 900);
  }

  score() {
    this._play(880, 0.06, 'square', 0.1, null);
    setTimeout(() => this._play(1100, 0.1, 'square', 0.1, null), 60);
  }

  hit() {
    this._play(200, 0.15, 'sawtooth', 0.2, 80);
  }

  die() {
    this._play(400, 0.1, 'square', 0.15, 150);
    setTimeout(() => this._play(300, 0.1, 'square', 0.12, 100), 100);
    setTimeout(() => this._play(200, 0.2, 'square', 0.1, 60), 200);
  }

  swoosh() {
    this._play(150, 0.12, 'sawtooth', 0.08, 400);
  }
}
