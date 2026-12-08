/**
 * Procedural Web Audio synthesizer for Wild River (zero external assets).
 */
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  _ensureContext() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  _playTone(freq, endFreq, duration, type = "sine", gainVal = 0.12) {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  playSplash() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const duration = 0.16;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 900;
    filter.Q.value = 1.1;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.11, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
  }

  playBoost() {
    this.playSplash();
    this._playTone(260, 520, 0.14, "triangle", 0.09);
  }

  playStar() {
    this._playTone(587.33, 880, 0.12, "sine", 0.12);
    setTimeout(() => this._playTone(880, 1174.66, 0.15, "sine", 0.1), 65);
  }

  playHit() {
    this._playTone(150, 55, 0.22, "sawtooth", 0.16);
    this.playSplash();
  }

  playTick() {
    this._playTone(740, 680, 0.05, "square", 0.04);
  }

  playWin() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      setTimeout(() => this._playTone(n, n, 0.22, "triangle", 0.12), idx * 90);
    });
  }

  playLose() {
    const notes = [330, 261.63, 196];
    notes.forEach((n, idx) => {
      setTimeout(() => this._playTone(n, n * 0.9, 0.24, "sawtooth", 0.1), idx * 120);
    });
  }
}

window.SoundEngine = SoundEngine;
