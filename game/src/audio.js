// Tiny synthesized sound: plucked notes for pickups, a warm chord for quest
// steps, cart rumble while driving and soft birdsong by day. No audio files.

export class ValeAudio {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.engine = null;
  }

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx?.state === "suspended") this.ctx.resume();
    return this.ctx;
  }

  pluck(freq, delay = 0, gain = 0.16, length = 0.5) {
    if (!this.enabled || !this.ensure()) return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const amp = this.ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, t);
    amp.gain.setValueAtTime(gain, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + length);
    osc.connect(amp).connect(this.ctx.destination);
    osc.start(t); osc.stop(t + length + 0.05);
  }

  collect() { this.pluck(880); this.pluck(1318, 0.09); }
  herb() { this.pluck(659); this.pluck(988, 0.1); }
  questDone() { [523, 659, 784, 1046].forEach((f, i) => this.pluck(f, i * 0.13, 0.18, 0.9)); }
  discover() { this.pluck(784, 0, 0.14); this.pluck(1174, 0.12, 0.14); }
  hurt() { this.pluck(196, 0, 0.2, 0.35); }
  talk() { this.pluck(587, 0, 0.08, 0.25); }
  birdsong() {
    if (Math.random() < 0.5) this.pluck(2200 + Math.random() * 900, 0, 0.025, 0.18);
    this.pluck(2600 + Math.random() * 700, 0.16, 0.02, 0.14);
  }

  setEngine(on, speed) {
    if (!this.enabled || !this.ensure()) return;
    if (on && !this.engine) {
      const osc = this.ctx.createOscillator();
      const amp = this.ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.value = 55;
      amp.gain.value = 0.015;
      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass"; filter.frequency.value = 240;
      osc.connect(filter).connect(amp).connect(this.ctx.destination);
      osc.start();
      this.engine = { osc, amp };
    }
    if (this.engine) {
      this.engine.osc.frequency.value = 48 + Math.abs(speed) * 0.14;
      this.engine.amp.gain.value = on ? 0.012 + Math.abs(speed) * 0.00005 : 0;
      if (!on) { this.engine.osc.stop(); this.engine = null; }
    }
  }
}
