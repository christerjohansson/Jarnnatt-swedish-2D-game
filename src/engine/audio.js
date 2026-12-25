// Järnnatt – enkla procedurella ljud via WebAudio (inga ljudfiler behövs).
window.JN = window.JN || {};
JN.Sound = class Sound {
  constructor() { this.ctx = null; this.enabled = true; }

  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      const ctx = this.ctx = new AC();
      this.master = ctx.createGain(); this.master.gain.value = this.enabled ? .8 : 0; this.master.connect(ctx.destination);
      const len = ctx.sampleRate * 3, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      this.noise = buf;
      // vind
      const w = ctx.createBufferSource(); w.buffer = buf; w.loop = true;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420;
      this.windGain = ctx.createGain(); this.windGain.gain.value = .0;
      const lfo = ctx.createOscillator(); lfo.frequency.value = .07; const lfoG = ctx.createGain(); lfoG.gain.value = .05;
      lfo.connect(lfoG); lfoG.connect(this.windGain.gain); lfo.start();
      w.connect(lp); lp.connect(this.windGain); this.windGain.connect(this.master); w.start();
      // radiobrus
      const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true;
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2400; bp.Q.value = .6;
      this.staticGain = ctx.createGain(); this.staticGain.gain.value = 0;
      s.connect(bp); bp.connect(this.staticGain); this.staticGain.connect(this.master); s.start();
      // brum (lysrör/maskiner)
      const hum = ctx.createOscillator(); hum.type = 'sawtooth'; hum.frequency.value = 50;
      const hf = ctx.createBiquadFilter(); hf.type = 'lowpass'; hf.frequency.value = 180;
      this.humGain = ctx.createGain(); this.humGain.gain.value = 0;
      hum.connect(hf); hf.connect(this.humGain); this.humGain.connect(this.master); hum.start();
    } catch (e) { this.ctx = null; }
  }
  setEnabled(on) { this.enabled = on; if (this.master) this.master.gain.value = on ? .8 : 0; }
  ambience({wind = .12, hum = 0} = {}) {
    if (!this.ctx) return; const t = this.ctx.currentTime;
    this.windGain.gain.setTargetAtTime(wind, t, .8); this.humGain.gain.setTargetAtTime(hum, t, .8);
  }
  setStatic(v) { if (this.ctx) this.staticGain.gain.setTargetAtTime(v, this.ctx.currentTime, .05); }
  tone(freq, dur = .15, type = 'sine', vol = .15, at = 0) {
    if (!this.ctx) return; const t = this.ctx.currentTime + at;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain(); o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur + .05);
  }
  beep(ok = true) { ok ? (this.tone(880, .12, 'square', .06), this.tone(1320, .18, 'square', .06, .13)) : this.tone(220, .35, 'square', .07); }
  jingle() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, .22, 'triangle', .09, i * .14)); }
  chime() { [784, 659, 523].forEach((f, i) => this.tone(f, .5, 'sine', .08, i * .22)); }
  thud() {
    if (!this.ctx) return; const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain(); o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(40, t + .3);
    g.gain.setValueAtTime(.4, t); g.gain.exponentialRampToValueAtTime(.001, t + .4); o.connect(g); g.connect(this.master); o.start(t); o.stop(t + .5);
  }
  clank() { this.tone(180, .3, 'square', .07); this.tone(95, .5, 'sawtooth', .06, .05); }
  rumble(dur = 2.5) {
    if (!this.ctx) return; const t = this.ctx.currentTime;
    const s = this.ctx.createBufferSource(); s.buffer = this.noise; const lp = this.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 120;
    const g = this.ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.6, t + .4); g.gain.linearRampToValueAtTime(0, t + dur);
    s.connect(lp); lp.connect(g); g.connect(this.master); s.start(t); s.stop(t + dur + .1);
  }
};
