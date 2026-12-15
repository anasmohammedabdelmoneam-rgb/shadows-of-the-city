/* =========================================================================
   محرك الصوت — جميع المؤثرات مُولّدة إجرائياً عبر WebAudio (بدون ملفات خارجية)
   ========================================================================= */

class AudioEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.sfx = null;
    this.ambient = null;
    this.noiseBuffer = null;
    this.started = false;
    this.muted = false;
    this.volume = SETTINGS.volume;
    this._growlTimer = 0;
  }

  init() {
    if (this.ctx) {
      this.resume();
      return;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : this.volume;
      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.value = -18;
      compressor.knee.value = 22;
      compressor.ratio.value = 9;
      compressor.attack.value = 0.004;
      compressor.release.value = 0.22;
      this.master.connect(compressor);
      compressor.connect(this.ctx.destination);

      this.sfx = this.ctx.createGain();
      this.sfx.gain.value = 0.9;
      this.sfx.connect(this.master);

      this.ambient = this.ctx.createGain();
      this.ambient.gain.value = 0.8;
      this.ambient.connect(this.master);

      this.noiseBuffer = this.createNoiseBuffer(2);
      this.startAmbience();
    } catch (err) {
      console.warn('Audio init failed:', err);
    }
  }

  resume() {
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
  }

  createNoiseBuffer(seconds) {
    const length = Math.max(1, Math.floor(this.ctx.sampleRate * seconds));
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      last = 0.985 * last + 0.015 * white;
      data[i] = (white * 0.75 + last * 0.9) * 0.6;
    }
    return buffer;
  }

  startAmbience() {
    if (!this.ctx || this.started) return;
    this.started = true;
    const ctx = this.ctx;
    const t = ctx.currentTime;

    // رياح ليلية
    const wind = ctx.createBufferSource();
    wind.buffer = this.noiseBuffer;
    wind.loop = true;
    const windFilter = ctx.createBiquadFilter();
    windFilter.type = 'lowpass';
    windFilter.frequency.value = 380;
    windFilter.Q.value = 0.8;
    const windGain = ctx.createGain();
    windGain.gain.value = 0.018;
    wind.connect(windFilter).connect(windGain).connect(this.ambient);
    wind.start(t);

    const windLfo = ctx.createOscillator();
    windLfo.frequency.value = 0.07;
    const windLfoGain = ctx.createGain();
    windLfoGain.gain.value = 0.012;
    windLfo.connect(windLfoGain).connect(windGain.gain);
    windLfo.start(t);

    // مطر خافت
    const rain = ctx.createBufferSource();
    rain.buffer = this.noiseBuffer;
    rain.loop = true;
    const rainHp = ctx.createBiquadFilter();
    rainHp.type = 'highpass';
    rainHp.frequency.value = 1100;
    const rainLp = ctx.createBiquadFilter();
    rainLp.type = 'lowpass';
    rainLp.frequency.value = 7200;
    const rainGain = ctx.createGain();
    rainGain.gain.value = 0.016;
    rain.connect(rainHp).connect(rainLp).connect(rainGain).connect(this.ambient);
    rain.start(t);

    // طنين عميق للمدينة
    const droneGain = ctx.createGain();
    droneGain.gain.value = 0.012;
    const droneFilter = ctx.createBiquadFilter();
    droneFilter.type = 'lowpass';
    droneFilter.frequency.value = 180;
    droneGain.connect(droneFilter).connect(this.ambient);
    [43.65, 55, 82.4].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = i === 2 ? 'sine' : 'triangle';
      osc.frequency.value = freq;
      osc.detune.value = i === 0 ? -6 : i === 1 ? 4 : 0;
      const g = ctx.createGain();
      g.gain.value = i === 2 ? 0.18 : 0.55;
      osc.connect(g).connect(droneGain);
      osc.start(t);
    });

    // نبضات مدينة بعيدة (كل بضع ثوانٍ)
    this.scheduleCityPulse();
  }

  scheduleCityPulse() {
    if (!this.ctx) return;
    const delay = rand(5, 12);
    setTimeout(() => {
      if (!this.ctx) return;
      this.distantPulse();
      this.scheduleCityPulse();
    }, delay * 1000);
  }

  distantPulse() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(rand(48, 62), t);
    osc.frequency.exponentialRampToValueAtTime(32, t + 2.5);
    filter.type = 'lowpass';
    filter.frequency.value = 160;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.035, t + 0.8);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 3.2);
    osc.connect(filter).connect(gain).connect(this.ambient);
    osc.start(t);
    osc.stop(t + 3.3);
  }

  setVolume(v) {
    this.volume = clamp(v, 0, 1);
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.08);
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.06);
    }
    return this.muted;
  }

  get ready() {
    return !!(this.ctx && this.ctx.state === 'running');
  }

  out(pan = 0) {
    if (!this.ctx) return null;
    if (this.ctx.createStereoPanner) {
      const panner = this.ctx.createStereoPanner();
      panner.pan.value = clamp(pan, -1, 1);
      panner.connect(this.sfx);
      return panner;
    }
    return this.sfx;
  }

  noise(duration = 0.4, opts = {}) {
    if (!this.ready) return;
    const ctx = this.ctx;
    const t = ctx.currentTime + (opts.delay || 0);
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = duration > 1.9;
    const filter = ctx.createBiquadFilter();
    filter.type = opts.filter || 'lowpass';
    filter.frequency.setValueAtTime(opts.freq ?? 1800, t);
    if (opts.freqEnd) filter.frequency.exponentialRampToValueAtTime(Math.max(40, opts.freqEnd), t + duration);
    filter.Q.value = opts.q ?? 0.7;
    const gain = ctx.createGain();
    const peak = opts.volume ?? 0.25;
    const attack = opts.attack ?? 0.004;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(peak, t + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    src.connect(filter).connect(gain).connect(this.out(opts.pan || 0));
    src.start(t);
    src.stop(t + duration + 0.02);
  }

  tone(freq, duration = 0.3, opts = {}) {
    if (!this.ready) return;
    const ctx = this.ctx;
    const t = ctx.currentTime + (opts.delay || 0);
    const osc = ctx.createOscillator();
    osc.type = opts.type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    if (opts.freqEnd) osc.frequency.exponentialRampToValueAtTime(Math.max(20, opts.freqEnd), t + duration);
    if (opts.detune) osc.detune.value = opts.detune;
    const filter = ctx.createBiquadFilter();
    filter.type = opts.filter || 'lowpass';
    filter.frequency.value = opts.filterFreq ?? 2200;
    const gain = ctx.createGain();
    const peak = opts.volume ?? 0.16;
    const attack = opts.attack ?? 0.006;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(peak, t + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(filter).connect(gain).connect(this.out(opts.pan || 0));
    osc.start(t);
    osc.stop(t + duration + 0.03);
  }

  gunshot() {
    if (!this.ready) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    // فرقعة الهواء
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(3200, t);
    bp.frequency.exponentialRampToValueAtTime(380, t + 0.14);
    bp.Q.value = 0.55;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.55, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
    src.connect(bp).connect(gain).connect(this.out(0));
    src.start(t);
    src.stop(t + 0.26);

    // ارتداد منخفض
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(150, t);
    osc.frequency.exponentialRampToValueAtTime(42, t + 0.16);
    const og = ctx.createGain();
    og.gain.setValueAtTime(0.4, t);
    og.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
    osc.connect(og).connect(this.out(0));
    osc.start(t);
    osc.stop(t + 0.21);

    // صدى شارع بعيد
    this.noise(0.7, { delay: 0.12, volume: 0.055, freq: 900, freqEnd: 180, filter: 'lowpass' });
  }

  dryFire() {
    this.noise(0.05, { volume: 0.09, freq: 3300, filter: 'highpass' });
    this.tone(180, 0.04, { type: 'square', volume: 0.03 });
  }

  reloadStart() {
    this.noise(0.09, { volume: 0.08, freq: 1200, filter: 'bandpass' });
    this.tone(340, 0.05, { type: 'square', volume: 0.035, delay: 0.05 });
  }

  reloadDone() {
    this.noise(0.06, { volume: 0.11, freq: 1900, filter: 'bandpass' });
    this.tone(240, 0.06, { type: 'square', volume: 0.04, delay: 0.06 });
    this.tone(480, 0.05, { type: 'sine', volume: 0.025, delay: 0.11 });
  }

  footstep(running = false, pan = 0) {
    if (!this.ready) return;
    const vol = running ? 0.065 : 0.038;
    this.noise(running ? 0.13 : 0.1, { volume: vol, freq: running ? 320 : 240, freqEnd: 90, filter: 'lowpass', pan });
    if (chance(0.35)) this.noise(0.16, { volume: 0.012, freq: 2800, filter: 'highpass', pan });
  }

  heartbeat(intensity = 0.5) {
    if (!this.ready || SETTINGS.calmMode) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const vol = clamp(0.05 + intensity * 0.22, 0.03, 0.27);
    const beat = (delay, freq, volume) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t + delay);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.62, t + delay + 0.12);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, t + delay);
      gain.gain.linearRampToValueAtTime(volume, t + delay + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + delay + 0.17);
      osc.connect(gain).connect(this.out(0));
      osc.start(t + delay);
      osc.stop(t + delay + 0.18);
    };
    beat(0, 56, vol);
    beat(0.19, 44, vol * 0.72);
  }

  monsterGrowl(pan = 0, distanceFactor = 1) {
    if (!this.ready) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const base = rand(78, 148);
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(base, t);
    osc.frequency.linearRampToValueAtTime(base * 0.68, t + 0.55);
    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(base * 2.02, t);
    osc2.frequency.linearRampToValueAtTime(base * 1.3, t + 0.5);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 420;
    filter.Q.value = 2.4;
    const tremolo = ctx.createOscillator();
    tremolo.frequency.value = rand(14, 25);
    const tremGain = ctx.createGain();
    tremGain.gain.value = 0.035;
    tremolo.connect(tremGain);
    const gain = ctx.createGain();
    const vol = 0.06 * distanceFactor;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.09);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.68);
    tremGain.connect(gain.gain);
    const out = this.out(pan);
    osc.connect(filter);
    osc2.connect(filter);
    filter.connect(gain).connect(out);
    osc.start(t); osc2.start(t); tremolo.start(t);
    osc.stop(t + 0.7); osc2.stop(t + 0.7); tremolo.stop(t + 0.7);
    this.noise(0.6, { volume: 0.025 * distanceFactor, freq: 300, freqEnd: 110, filter: 'lowpass', pan });
  }

  monsterScream(pan = 0, volume = 0.15) {
    if (!this.ready) return;
    if (SETTINGS.calmMode) volume *= 0.35;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(rand(280, 380), t);
    osc.frequency.linearRampToValueAtTime(rand(520, 760), t + 0.35);
    osc.frequency.exponentialRampToValueAtTime(140, t + 1.15);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1100, t);
    filter.frequency.exponentialRampToValueAtTime(300, t + 1.1);
    filter.Q.value = 1.8;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(volume, t + 0.07);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.25);
    osc.connect(filter).connect(gain).connect(this.out(pan));
    osc.start(t);
    osc.stop(t + 1.3);
    this.noise(1.1, { volume: volume * 0.45, freq: 1600, freqEnd: 240, filter: 'bandpass', q: 1.2, pan });
  }

  monsterHit(headshot = false) {
    this.noise(0.14, { volume: headshot ? 0.13 : 0.085, freq: 620, freqEnd: 180, filter: 'lowpass' });
    this.tone(headshot ? 180 : 120, 0.12, { type: 'triangle', volume: 0.05, freqEnd: 60 });
  }

  monsterDeath() {
    this.monsterScream(0, 0.1);
    this.tone(70, 1.2, { type: 'sawtooth', volume: 0.06, freqEnd: 28, filterFreq: 240 });
    this.noise(1.1, { volume: 0.06, freq: 440, freqEnd: 80, filter: 'lowpass', delay: 0.15 });
  }

  impact() {
    this.noise(0.08, { volume: 0.06, freq: 2400, freqEnd: 500, filter: 'bandpass' });
  }

  ricochet() {
    this.tone(rand(1200, 2200), 0.18, { type: 'sine', volume: 0.025, freqEnd: 400 });
  }

  hurt() {
    this.noise(0.18, { volume: 0.12, freq: 500, freqEnd: 100, filter: 'lowpass' });
    this.tone(80, 0.25, { type: 'sine', volume: 0.08, freqEnd: 45 });
  }

  correct() {
    if (!this.ready) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => this.tone(freq, 0.32, { type: 'sine', volume: 0.075, delay: i * 0.085, filterFreq: 3400 }));
    this.tone(261.63, 0.5, { type: 'triangle', volume: 0.035, delay: 0.1 });
  }

  wrong() {
    if (!this.ready) return;
    this.tone(146.83, 0.45, { type: 'sawtooth', volume: 0.08, freqEnd: 92, filterFreq: 600 });
    this.tone(138.59, 0.5, { type: 'sawtooth', volume: 0.06, freqEnd: 82, filterFreq: 500, delay: 0.04 });
    this.noise(0.5, { volume: 0.045, freq: 480, freqEnd: 120, filter: 'lowpass' });
  }

  alarm() {
    if (!this.ready || SETTINGS.calmMode) return;
    for (let i = 0; i < 3; i++) {
      this.tone(620, 0.18, { type: 'square', volume: 0.03, delay: i * 0.26, filterFreq: 1500 });
      this.tone(460, 0.18, { type: 'square', volume: 0.025, delay: i * 0.26 + 0.09, filterFreq: 1200 });
    }
  }

  pickup() {
    this.tone(720, 0.09, { type: 'sine', volume: 0.05 });
    this.tone(1080, 0.14, { type: 'sine', volume: 0.04, delay: 0.07 });
  }

  switchCharacter() {
    this.noise(0.45, { volume: 0.05, freq: 800, freqEnd: 4000, filter: 'bandpass' });
    this.tone(180, 0.45, { type: 'sine', volume: 0.04, freqEnd: 520, filterFreq: 900 });
  }

  ability() {
    this.tone(120, 0.55, { type: 'sawtooth', volume: 0.04, freqEnd: 420, filterFreq: 950 });
    this.tone(240, 0.65, { type: 'sine', volume: 0.035, freqEnd: 720, delay: 0.04 });
    this.noise(0.5, { volume: 0.035, freq: 500, freqEnd: 2600, filter: 'bandpass' });
  }

  unlock() {
    [329.63, 415.3, 523.25, 659.25].forEach((freq, i) => this.tone(freq, 0.45, { volume: 0.05, delay: i * 0.1, type: 'sine', filterFreq: 2500 }));
    this.noise(0.5, { volume: 0.03, freq: 800, filter: 'bandpass' });
  }

  gateOpen() {
    this.tone(55, 1.6, { type: 'sawtooth', volume: 0.07, freqEnd: 36, filterFreq: 180 });
    this.noise(1.5, { volume: 0.05, freq: 500, freqEnd: 90, filter: 'lowpass' });
    setTimeout(() => this.unlock(), 300);
  }

  thunder() {
    if (!this.ready) return;
    const delay = rand(0.5, 1.8);
    setTimeout(() => {
      if (!this.ready) return;
      this.noise(2.4, { volume: 0.1, freq: 320, freqEnd: 40, filter: 'lowpass', delay: 0 });
      this.noise(1.2, { volume: 0.055, freq: 900, freqEnd: 80, filter: 'lowpass', delay: 0.5 });
      this.tone(38, 2.2, { type: 'sine', volume: 0.06, freqEnd: 24, filterFreq: 90, delay: 0.2 });
    }, delay * 1000);
  }

  uiClick() {
    this.tone(880, 0.04, { type: 'sine', volume: 0.025, filterFreq: 5000 });
  }

  uiBack() {
    this.tone(330, 0.06, { type: 'sine', volume: 0.02 });
  }

  doorOpen() {
    this.noise(0.9, { volume: 0.06, freq: 240, freqEnd: 600, filter: 'bandpass' });
    this.tone(90, 0.7, { type: 'triangle', volume: 0.035, freqEnd: 160 });
  }

  trapDisarm() {
    this.tone(600, 0.1, { type: 'square', volume: 0.03 });
    this.tone(450, 0.18, { type: 'sine', volume: 0.04, freqEnd: 140, delay: 0.12 });
  }

  trapTrigger() {
    this.noise(0.35, { volume: 0.14, freq: 1900, freqEnd: 300, filter: 'bandpass' });
    this.tone(140, 0.32, { type: 'sawtooth', volume: 0.09, freqEnd: 60 });
  }
}
