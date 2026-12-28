"use strict";
(() => {
  // engine/dsp.ts
  var clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  var db = (x) => 20 * Math.log10(Math.max(1e-12, x));
  var amp = (x) => 10 ** (x / 20);
  var defaults = {
    noise: 85,
    engine: "spectral",
    hp: 80,
    hum: 0,
    harmonics: true,
    humStrength: 90,
    declick: true,
    sensitivity: 40,
    largeClick: false,
    deess: true,
    dsFreq: 6500,
    dsThreshold: -28,
    dsAmount: 6,
    dsAttack: 3,
    dsRelease: 70,
    leveler: true,
    compress: true,
    threshold: -20,
    ratio: 3,
    attack: 10,
    release: 120,
    knee: 6,
    makeup: 0,
    range: 70,
    wet: 100,
    soft: false,
    autoRelease: false,
    limitThreshold: 0,
    limitRelease: 80,
    arc: false,
    warmth: 0,
    clarity: 0,
    air: 0,
    eqOn: true,
    eq: Array(10).fill(0),
    sat: false,
    drive: 3,
    mix: 20,
    target: -16,
    normalize: true,
    ceiling: -1,
    limiter: true,
    smoothing: 65,
    temporal: 70,
    profile: null,
    edits: [],
    effects: []
  };
  function fft(r, i, inverse = false) {
    const n = r.length;
    for (let j = 1, k = 0; j < n; j++) {
      let b = n >> 1;
      while (k & b) {
        k ^= b;
        b >>= 1;
      }
      k ^= b;
      if (j < k) {
        [r[j], r[k]] = [r[k], r[j]];
        [i[j], i[k]] = [i[k], i[j]];
      }
    }
    for (let l = 2; l <= n; l *= 2) {
      const a = (inverse ? 2 : -2) * Math.PI / l, cr = Math.cos(a), ci = Math.sin(a);
      for (let s = 0; s < n; s += l) {
        let wr = 1, wi = 0;
        for (let j = 0; j < l / 2; j++) {
          let u = s + j, v = u + l / 2, tr = r[v] * wr - i[v] * wi, ti = r[v] * wi + i[v] * wr;
          r[v] = r[u] - tr;
          i[v] = i[u] - ti;
          r[u] += tr;
          i[u] += ti;
          let t = wr * cr - wi * ci;
          wi = wr * ci + wi * cr;
          wr = t;
        }
      }
    }
    if (inverse)
      for (let j = 0; j < n; j++) {
        r[j] /= n;
        i[j] /= n;
      }
  }
  function coeff(type, f, sr, gain = 0, q = 0.707) {
    f = clamp(f, 10, sr * 0.48);
    const w = 2 * Math.PI * f / sr, c = Math.cos(w), s = Math.sin(w), a = s / (2 * q), A = 10 ** (gain / 40);
    let b0, b1, b2, a0, a1, a2;
    if (type === "hp") {
      b0 = (1 + c) / 2;
      b1 = -(1 + c);
      b2 = b0;
      a0 = 1 + a;
      a1 = -2 * c;
      a2 = 1 - a;
    } else if (type === "lp") {
      b0 = (1 - c) / 2;
      b1 = 1 - c;
      b2 = b0;
      a0 = 1 + a;
      a1 = -2 * c;
      a2 = 1 - a;
    } else if (type === "notch") {
      b0 = 1;
      b1 = -2 * c;
      b2 = 1;
      a0 = 1 + a;
      a1 = -2 * c;
      a2 = 1 - a;
    } else if (type === "shelf") {
      let t = 2 * Math.sqrt(A) * a;
      b0 = A * (A + 1 + (A - 1) * c + t);
      b1 = -2 * A * (A - 1 + (A + 1) * c);
      b2 = A * (A + 1 + (A - 1) * c - t);
      a0 = A + 1 - (A - 1) * c + t;
      a1 = 2 * (A - 1 - (A + 1) * c);
      a2 = A + 1 - (A - 1) * c - t;
    } else {
      b0 = 1 + a * A;
      b1 = -2 * c;
      b2 = 1 - a * A;
      a0 = 1 + a / A;
      a1 = -2 * c;
      a2 = 1 - a / A;
    }
    return [b0 / a0, b1 / a0, b2 / a0, a1 / a0, a2 / a0];
  }
  function filter(x, c, state = { z1: 0, z2: 0 }) {
    const [b0, b1, b2, a1, a2] = c;
    let { z1, z2 } = state;
    for (let j = 0; j < x.length; j++) {
      let v = x[j], y = b0 * v + z1;
      z1 = b1 * v - a1 * y + z2;
      z2 = b2 * v - a2 * y;
      x[j] = y;
    }
    state.z1 = z1;
    state.z2 = z2;
    return x;
  }
  var N = 1024;
  var H = 256;
  var win = Float64Array.from(
    { length: N },
    (_, j) => Math.sqrt(0.5 - 0.5 * Math.cos(2 * Math.PI * j / N))
  );
  function spectrum(x, start, r, i) {
    for (let j = 0; j < N; j++) {
      r[j] = (x[start + j] || 0) * win[j];
      i[j] = 0;
    }
    fft(r, i);
  }
  function suppressFrame(s, r, i, p, old, g) {
    let a = s.noise / 100, t = s.temporal / 100, fs = s.smoothing / 100;
    for (let b = 0; b < p.length; b++) {
      let power = r[b] ** 2 + i[b] ** 2;
      g[b] = Math.max(
        0.035,
        Math.sqrt(Math.max(0, 1 - 1.7 * p[b] / (power + 1e-12)))
      );
    }
    for (let b = 0; b < p.length; b++) {
      let v = g[b] * (1 - fs) + (g[Math.max(0, b - 1)] + g[Math.min(p.length - 1, b + 1)]) * 0.5 * fs;
      old[b] = old[b] * t + v * (1 - t);
      let gain = 1 - a + a * old[b];
      r[b] *= gain;
      i[b] *= gain;
      if (b && b < N / 2) {
        r[N - b] *= gain;
        i[N - b] *= gain;
      }
    }
    fft(r, i, true);
  }
  function declick(x, s, sr) {
    let hits = [];
    if (!s.declick) return hits;
    const factor = 12 - 8 * s.sensitivity / 100;
    for (let j = 12; j < x.length - 12; j++) {
      let base = 0;
      for (let k = 3; k < 11; k++)
        base += Math.abs(x[j - k] - x[j - k - 1]) + Math.abs(x[j + k] - x[j + k + 1]);
      base = base / 16 + 2e-3;
      let a = x[j] - x[j - 1], b = x[j] - x[j + 1];
      if (a * b > 0 && Math.min(Math.abs(a), Math.abs(b)) > factor * base && Math.abs(x[j - 1] - x[j + 1]) < Math.abs(a) * 0.5) {
        let n = s.largeClick ? Math.min(3, Math.floor(sr * 1e-4)) : 1;
        for (let k = 0; k < n; k++)
          x[j + k] = x[j - 1] + (x[j + n] - x[j - 1]) * (k + 1) / (n + 1);
        hits.push(j / sr);
        j += n;
      }
    }
    return hits;
  }
  function dynamics(x, s, sr, meter, state = { env: 0, g: 1, level: 1 }) {
    let { env, g, level } = state;
    let maxGR = 0;
    let at = Math.exp(-1 / (sr * s.attack / 1e3)), re = Math.exp(-1 / (sr * s.release / 1e3)), la = Math.exp(-1 / (sr * 0.25));
    for (let j = 0; j < x.length; j++) {
      let v = Math.abs(x[j]);
      if (s.compress && s.autoRelease)
        re = Math.exp(-1 / (sr * (0.08 + 0.7 * (1 - g))));
      env = (v > env ? at : re) * env + (1 - (v > env ? at : re)) * v;
      if (s.leveler) {
        let target = env > 3e-3 ? clamp(0.1 / Math.max(env, 5e-3), 0.4, 3) : 1;
        level = la * level + (1 - la) * target;
        x[j] *= level;
      }
      if (s.compress) {
        let over = db(env * level) - s.threshold, k = s.knee, red = over <= -k / 2 ? 0 : over >= k / 2 ? over * (1 - 1 / s.ratio) : (over + k / 2) ** 2 / (2 * k) * (1 - 1 / s.ratio);
        let want = amp(-Math.min(red, s.range));
        let smooth = want < g ? at : re;
        g = smooth * g + (1 - smooth) * want;
        let wet = x[j] * g * amp(s.makeup);
        if (s.soft && Math.abs(wet) > 0.8) {
          meter.clipped = true;
          wet = Math.sign(wet) * (0.8 + 0.2 * Math.tanh((Math.abs(wet) - 0.8) * 5));
        }
        x[j] += (wet - x[j]) * (s.wet / 100);
        maxGR = Math.max(maxGR, -db(g));
      }
    }
    state.env = env;
    state.g = s.compress ? g : 1;
    state.level = s.leveler ? level : 1;
    return maxGR;
  }
  function deess(x, s, sr, state = { g: 1, e: 0, z1: 0, z2: 0 }, scratch, high = coeff("hp", s.dsFreq * 0.75, sr)) {
    if (!s.deess) return 0;
    scratch ??= new Float32Array(x.length);
    scratch.set(x);
    let h = filter(scratch, high, state), g = state.g, e = state.e, m = 0, at = Math.exp(-1 / (sr * s.dsAttack / 1e3)), re = Math.exp(-1 / (sr * s.dsRelease / 1e3));
    for (let j = 0; j < x.length; j++) {
      let v = Math.abs(h[j]), a = v > e ? at : re;
      e = a * e + (1 - a) * v;
      let want = amp(-clamp(db(e) - s.dsThreshold, 0, s.dsAmount)), k = want < g ? at : re;
      g = k * g + (1 - k) * want;
      x[j] -= h[j] * (1 - g);
      m = Math.max(m, -db(g));
    }
    state.g = g;
    state.e = e;
    return m;
  }

  // engine/enhance.ts
  var NoiseReducer = class {
    input = new Float32Array(N);
    output = new Float32Array(N);
    r = new Float64Array(N);
    i = new Float64Array(N);
    floor = new Float64Array(N / 2 + 1);
    gain = new Float64Array(N / 2 + 1);
    previous = new Float64Array(N / 2 + 1).fill(1);
    cursor = 0;
    frames = 0;
    process(x, s) {
      for (let j = 0; j < x.length; j++) {
        this.input[N - H + this.cursor] = x[j];
        x[j] = this.output[this.cursor++];
        if (this.cursor !== H) continue;
        this.cursor = 0;
        spectrum(this.input, 0, this.r, this.i);
        this.frames++;
        for (let b = 0; b < this.floor.length; b++) {
          const power = this.r[b] ** 2 + this.i[b] ** 2;
          const diff = power - this.floor[b];
          this.floor[b] += diff * (diff < 0 ? 0.18 : this.frames <= 4 ? 0.04 : 2e-3);
        }
        suppressFrame(s, this.r, this.i, this.floor, this.previous, this.gain);
        this.output.copyWithin(0, H);
        this.output.fill(0, N - H);
        for (let k = 0; k < N; k++) this.output[k] += this.r[k] * win[k] * 0.5;
        this.input.copyWithin(0, H);
      }
    }
  };
  var LiveEnhancer = class {
    noise;
    filters = Array.from({ length: 6 }, () => ({ z1: 0, z2: 0 }));
    deesser = { e: 0, g: 1, z1: 0, z2: 0 };
    scratch = new Float32Array(0);
    low = [];
    hum = [];
    high = [];
    configure(s, rate) {
      this.low = s.hp ? coeff("hp", s.hp, rate) : [];
      this.hum = s.hum ? Array.from(
        { length: 5 },
        (_, i) => coeff("notch", s.hum * (i + 1), rate, 0, 25)
      ) : [];
      this.high = coeff("hp", s.dsFreq * 0.75, rate);
      if (s.noise) this.noise ??= new NoiseReducer();
      else this.noise = void 0;
    }
    process(x, s, rate) {
      if (this.scratch.length !== x.length)
        this.scratch = new Float32Array(x.length);
      if (this.low.length) filter(x, this.low, this.filters[0]);
      if (this.hum.length) {
        this.scratch.set(x);
        for (let i = 0; i < this.hum.length; i++)
          filter(this.scratch, this.hum[i], this.filters[i + 1]);
        for (let i = 0; i < x.length; i++)
          x[i] += (this.scratch[i] - x[i]) * s.humStrength / 100;
      }
      this.noise?.process(x, s);
      if (s.declick) declick(x, s, rate);
      if (s.deess) deess(x, s, rate, this.deesser, this.scratch, this.high);
    }
  };

  // engine/live.ts
  var LiveDynamics = class {
    enhancers = [new LiveEnhancer(), new LiveEnhancer()];
    channels = Array.from({ length: 2 }, () => ({
      env: 0,
      g: 1,
      level: 1
    }));
    gain = 1;
    energy = 0;
    normalization = 1;
    count = 0;
    frames = 0;
    meter = {
      gr: 0,
      lr: 0,
      clipped: false,
      inputPeaks: [0, 0],
      outputPeaks: [0, 0]
    };
    delay;
    peaks;
    indices;
    head = 0;
    tail = 0;
    settings = { ...defaults };
    rate;
    constructor(rate, s) {
      this.rate = rate;
      this.configure(s);
      const size = Math.round(rate * 5e-3) + 1;
      this.delay = [new Float32Array(size), new Float32Array(size)];
      this.peaks = new Float32Array(size + 1);
      this.indices = new Int32Array(size + 1);
    }
    configure(s) {
      Object.assign(this.settings, s);
      for (const e of this.enhancers) e.configure(this.settings, this.rate);
    }
    process(input, output) {
      const s = this.settings, m = this.meter, sr = this.rate;
      const n = output[0].length;
      for (let c = 0; c < output.length; c++) {
        output[c].set(input[c] ?? input[0]);
        this.enhancers[c].process(output[c], s, sr);
        m.gr = Math.max(m.gr, dynamics(output[c], s, sr, m, this.channels[c]));
      }
      const drive = s.limiter ? amp(-s.limitThreshold) : 1, cap = amp(s.ceiling - 0.4);
      const size = this.delay[0].length, capacity = this.peaks.length;
      let release = Math.exp(-1e3 / (sr * s.limitRelease));
      const target = s.normalize && this.energy > 1e-6 ? amp(clamp(s.target + 0.691 - 10 * Math.log10(this.energy), -18, 18)) : 1;
      const smoothing = 1 - Math.exp(-1 / (sr * 0.12));
      for (let j = 0; j < n; j++, this.frames++) {
        const index = this.frames % size;
        let power = 0, peak = 0;
        this.normalization += (target - this.normalization) * smoothing;
        for (let c = 0; c < output.length; c++) {
          const dry = output[c][j];
          power += dry * dry;
          const sample = dry * this.normalization;
          m.inputPeaks[c] = Math.max(m.inputPeaks[c], Math.abs(sample));
          peak = Math.max(peak, Math.abs(sample * drive));
          this.delay[c][index] = sample * drive;
        }
        this.energy += (power - this.energy) / (sr * 0.6);
        while (this.head < this.tail && this.indices[this.head % capacity] <= this.frames - size)
          this.head++;
        while (this.tail > this.head && this.peaks[(this.tail - 1) % capacity] <= peak)
          this.tail--;
        this.indices[this.tail % capacity] = this.frames;
        this.peaks[this.tail++ % capacity] = peak;
        const want = s.limiter ? Math.min(1, cap / (this.peaks[this.head % capacity] || 1e-12)) : 1;
        if (s.arc)
          release = Math.exp(
            -1e3 / (sr * s.limitRelease * (0.5 + 4 * (1 - this.gain)))
          );
        this.gain = !s.limiter || want < this.gain ? want : release * this.gain + (1 - release) * want;
        m.lr = Math.max(m.lr, 1 - this.gain);
        for (let c = 0; c < output.length; c++) {
          const sample = this.delay[c][(index + 1) % size] * this.gain;
          output[c][j] = sample;
          m.outputPeaks[c] = Math.max(m.outputPeaks[c], Math.abs(sample));
        }
      }
      this.count += n;
      if (this.count < sr / 24) return;
      this.count = 0;
      const result = {
        ...m,
        lr: -db(1 - m.lr),
        inputPeaks: m.inputPeaks.slice(0, output.length).map(db),
        outputPeaks: m.outputPeaks.slice(0, output.length).map(db)
      };
      m.gr = m.lr = 0;
      m.clipped = false;
      m.inputPeaks.fill(0);
      m.outputPeaks.fill(0);
      return result;
    }
  };

  // engine/live-worklet.ts
  var LiveProcessor = class extends AudioWorkletProcessor {
    stopped = false;
    engine;
    constructor({ processorOptions }) {
      super();
      this.engine = new LiveDynamics(sampleRate, processorOptions);
      this.port.onmessage = ({ data }) => {
        if (data) this.engine.configure(data);
        else this.stopped = true;
      };
    }
    process(inputs, outputs) {
      if (this.stopped) return false;
      if (inputs[0]?.length) {
        const meter = this.engine.process(inputs[0], outputs[0]);
        if (meter) this.port.postMessage(meter);
      }
      return true;
    }
  };
  registerProcessor("neepank-dynamics", LiveProcessor);
})();
