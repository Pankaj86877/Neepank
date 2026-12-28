"use strict";
(() => {
  // ../NeepankToolkit/frontend/src/components/audio-toolbox/engine/stems.ts
  function combineMusic({
    drums,
    bass,
    other
  }) {
    if (!drums || !bass || !other) throw Error("Missing instrument stem.");
    const length = drums.left.length;
    const music = {
      left: new Float32Array(length),
      right: new Float32Array(length)
    };
    let peak = 1;
    for (const side of ["left", "right"]) {
      const a = drums[side], b = bass[side], c = other[side];
      if (a.length !== length || b.length !== length || c.length !== length)
        throw Error("Instrument lengths differ.");
      const out = music[side];
      for (let i = 0; i < length; i++) {
        out[i] = a[i] + b[i] + c[i];
        peak = Math.max(peak, Math.abs(out[i]));
      }
    }
    if (peak > 1)
      for (const channel of [music.left, music.right])
        for (let i = 0; i < length; i++) channel[i] /= peak;
    return music;
  }

  // ../NeepankToolkit/frontend/src/components/audio-toolbox/engine/dsp.ts
  var clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  var db = (x) => 20 * Math.log10(Math.max(1e-12, x));
  var amp = (x) => 10 ** (x / 20);
  var bands = [
    31.25,
    62.5,
    125,
    250,
    500,
    1e3,
    2e3,
    4e3,
    8e3,
    16e3
  ];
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
  function resample(x, from, to) {
    if (from === to) return x.slice();
    let a = from, b = to;
    while (b) [a, b] = [b, a % b];
    const phases = to / a, step = from / a, cut = Math.min(1, to / from);
    const table = /* @__PURE__ */ new Map(), y = new Float32Array(Math.round(x.length * to / from));
    for (let j = 0; j < y.length; j++) {
      const k = Math.floor(j * step / phases), r = j * step % phases;
      let taps = table.get(r);
      if (!taps) {
        taps = new Float64Array(25);
        for (let l = -12; l <= 12; l++) {
          let d = r / phases - l, z = Math.PI * d * cut;
          if (Math.abs(d) <= 12)
            taps[l + 12] = (z ? Math.sin(z) / z : 1) * (0.5 + 0.5 * Math.cos(Math.PI * d / 12)) * cut;
        }
        table.set(r, taps);
      }
      let v = 0, w = 0;
      for (let i = Math.max(-12, -k); i <= Math.min(12, x.length - 1 - k); i++) {
        v += x[k + i] * taps[i + 12];
        w += taps[i + 12];
      }
      y[j] = w ? v / w : 0;
    }
    return y;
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
  function spectral(x, s, sr, progress = () => {
  }) {
    if (!s.noise) return x;
    let r = new Float64Array(N), i = new Float64Array(N), p = new Float64Array(N / 2 + 1), out = new Float32Array(x.length), weights = new Float32Array(x.length), frames = [];
    let start = s.profile ? Math.floor(s.profile[0] * sr) : 0, end = s.profile ? Math.min(x.length, Math.ceil(s.profile[1] * sr)) : x.length;
    let step = Math.max(H, Math.floor((end - start) / 240 / H) * H);
    for (let k = start; k < end; k += step) {
      let e = 0;
      for (let j = 0; j < N && k + j < end; j++) e += x[k + j] ** 2;
      frames.push([e, k]);
    }
    if (!frames.length) return x;
    frames.sort((a, b) => a[0] - b[0]);
    let chosen = s.profile ? frames : frames.slice(0, Math.max(1, Math.ceil(frames.length * 0.15)));
    for (const [, k] of chosen) {
      spectrum(x, k, r, i);
      for (let b = 0; b < p.length; b++)
        p[b] += (r[b] ** 2 + i[b] ** 2) / chosen.length;
    }
    let old = new Float64Array(p.length).fill(1), g = new Float64Array(p.length);
    for (let k = -N + H; k < x.length; k += H) {
      spectrum(x, k, r, i);
      suppressFrame(s, r, i, p, old, g);
      for (let j = 0; j < N; j++) {
        let n = k + j;
        if (n >= 0 && n < x.length) {
          out[n] += r[j] * win[j];
          weights[n] += win[j] ** 2;
        }
      }
      if (k % (H * 128) === 0) progress(clamp(k / x.length, 0, 1));
    }
    for (let j = 0; j < x.length; j++) out[j] /= weights[j] || 1;
    return out;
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
  function edit(x, e, sr) {
    let a = clamp(Math.round(e.a * sr), 0, x.length), b = clamp(Math.round(e.b * sr), a, x.length), f = Math.min(Math.floor(sr * 8e-3), Math.floor((b - a) / 2));
    for (let j = a; j < b; j++) {
      let w = f ? Math.min(1, (j - a) / f, (b - 1 - j) / f) : 1;
      let v = e.kind === "repair" && b - a < sr * 0.025 ? (x[a - 1] || 0) + ((x[b] || 0) - (x[a - 1] || 0)) * (j - a + 1) / (b - a + 1) : x[j] * amp(-36);
      x[j] = x[j] * (1 - w) + v * w;
    }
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
  function eqCoeffs(s, sr) {
    let c = [];
    if (!s.eqOn) return c;
    for (let j = 0; j < bands.length; j++)
      if (bands[j] < sr * 0.48 && s.eq[j])
        c.push(coeff("peak", bands[j], sr, s.eq[j], 1.4));
    for (const [f, g] of [
      [180, s.warmth],
      [3e3, s.clarity],
      [11e3, s.air]
    ])
      if (g) c.push(coeff(f === 11e3 ? "shelf" : "peak", f, sr, g, 0.7));
    return c;
  }
  function effects(x, s, sr) {
    for (const e of s.effects) {
      let a = Math.floor(e.a * sr), b = Math.min(x.length, Math.ceil(e.b * sr));
      if (b <= a) continue;
      let source = x.slice(a, b), wet = e.mix / 100;
      if (e.kind === "echo") {
        let delay = Math.max(1, Math.round(e.time * sr / 1e3)), tone = filter(source.slice(), coeff("lp", e.tone, sr));
        for (let k = 1; k <= e.repeats; k++) {
          let g = wet * (e.feedback / 100) ** (k - 1);
          for (let j = 0; j < tone.length && a + j + k * delay < x.length; j++)
            x[a + j + k * delay] += tone[j] * g;
        }
      } else {
        let n = Math.round(e.time * sr / 1e3), start = Math.max(0, a - n), tone = filter(source.slice().reverse(), coeff("lp", e.tone, sr));
        for (let j = start; j < a; j++) {
          let u = (j - start) / Math.max(1, a - start), p = Math.floor(u * (tone.length - 1));
          x[j] += tone[p] * wet * u * u;
        }
      }
    }
  }
  function loudness(ch, sr) {
    let xs = ch.map((x) => {
      let y = sr === 48e3 ? x.slice() : resample(x, sr, 48e3);
      filter(
        y,
        [
          1.53512485958697,
          -2.69169618940638,
          1.19839281085285,
          -1.69065929318241,
          0.73248077421585
        ]
      );
      filter(y, [1, -2, 1, -1.99004745483398, 0.99007225036621]);
      return y;
    });
    let n = xs[0].length, block = 19200, hop = 4800, es = [], sum = 0, ring = new Float64Array(block);
    for (let j = 0; j < n; j++) {
      let v = 0;
      for (let c = 0; c < xs.length; c++) v += xs[c][j] ** 2;
      sum += v - ring[j % block];
      ring[j % block] = v;
      if (j >= block - 1 && (j - block + 1) % hop === 0) es.push(sum / block);
    }
    if (n < block && n) es.push(sum / block);
    let gate = es.filter((v) => v > 10 ** ((-70 + 0.691) / 10));
    if (!gate.length) return -Infinity;
    let mean = gate.reduce((a, b) => a + b, 0) / gate.length;
    gate = gate.filter((v) => v >= mean * 0.1);
    return -0.691 + 10 * Math.log10(gate.reduce((a, b) => a + b, 0) / gate.length);
  }
  function peaks(ch) {
    let peak = 0, tp = 0, ss = 0, n = 0;
    for (const x of ch) {
      for (let j = 0; j < x.length; j++) {
        let v = Math.abs(x[j]);
        peak = Math.max(peak, v);
        ss += v * v;
        n++;
        if (v < peak * 0.35 && Math.abs(x[j + 1] || 0) < peak * 0.35) continue;
        for (let f = 1; f < 4; f++) {
          let p = f / 4, y = 0, w = 0;
          for (let k = -3; k <= 4; k++) {
            let d = p - k, co = Math.sin(Math.PI * d) / (Math.PI * d) * (0.5 + 0.5 * Math.cos(Math.PI * d / 4));
            y += (x[j + k] || 0) * co;
            w += co;
          }
          tp = Math.max(tp, Math.abs(y / (w || 1)));
        }
      }
    }
    return {
      peak: db(peak),
      truePeak: db(Math.max(tp, peak)),
      rms: db(Math.sqrt(ss / Math.max(n, 1)))
    };
  }
  function metrics(ch, sr) {
    return { ...peaks(ch), lufs: loudness(ch, sr) };
  }
  function limit(ch, sr, ceil, ms = 80, arc = false) {
    let n = ch[0].length, look = Math.max(1, Math.floor(sr * 5e-3)), cap = amp(ceil - 0.4), p = new Float32Array(n), q = new Int32Array(n), head = 0, tail = 0, g = 1, min = 1, release = Math.exp(-1e3 / (sr * ms));
    for (let j = 0; j < n; j++)
      for (const x of ch) p[j] = Math.max(p[j], Math.abs(x[j]));
    for (let j = 0, k = 0; j < n; j++) {
      while (k < n && k <= j + look) {
        while (tail > head && p[q[tail - 1]] <= p[k]) tail--;
        q[tail++] = k++;
      }
      while (tail > head && q[head] < j) head++;
      let want = Math.min(1, cap / (p[q[head]] || 1e-12));
      if (arc) release = Math.exp(-1e3 / (sr * ms * (0.5 + 4 * (1 - g))));
      g = want < g ? want : release * g + (1 - release) * want;
      min = Math.min(min, g);
      for (const x of ch) x[j] *= g;
    }
    let t = peaks(ch).truePeak, correction = t > ceil ? amp(ceil - t - 0.05) : 1;
    if (correction < 1)
      for (const x of ch) for (let j = 0; j < n; j++) x[j] *= correction;
    return -db(min * correction);
  }
  async function processPCM(input, sr, s, progress = () => {
  }, neural = null) {
    const meter = { clipped: false };
    let markers = [], gr = 0, ds = 0;
    let ch = [];
    for (let c = 0; c < input.length; c++) {
      let x = input[c].slice();
      if (s.hp) filter(x, coeff("hp", s.hp, sr));
      if (s.hum) {
        let h = x.slice();
        for (let j = 1; j <= (s.harmonics ? 5 : 1); j++)
          filter(h, coeff("notch", s.hum * j, sr, 0, 25));
        for (let j = 0; j < x.length; j++)
          x[j] += (h[j] - x[j]) * s.humStrength / 100;
      }
      if (s.noise) {
        if (s.engine === "rnnoise") {
          if (!neural)
            throw Error(
              "RNNoise is not installed. Choose spectral mode or install optional model assets."
            );
          x = await neural(
            x,
            sr,
            s.noise / 100,
            (p) => progress((c + p) * 65 / input.length)
          );
        } else
          x = spectral(x, s, sr, (p) => progress((c + p) * 65 / input.length));
      }
      markers.push(...declick(x, s, sr));
      for (const e of s.edits) edit(x, e, sr);
      for (const co of eqCoeffs(s, sr)) filter(x, co);
      ds = Math.max(ds, deess(x, s, sr));
      gr = Math.max(gr, dynamics(x, s, sr, meter));
      if (s.sat) {
        let d = amp(s.drive), mix = s.mix / 100;
        for (let j = 0; j < x.length; j++)
          x[j] = x[j] * (1 - mix) + Math.tanh(x[j] * d) / d * mix;
      }
      effects(x, s, sr);
      ch.push(x);
    }
    progress(70);
    let l = loudness(ch, sr), gain = s.normalize && Number.isFinite(l) ? clamp(s.target - l, -30, 30) : 0;
    for (const x of ch) for (let j = 0; j < x.length; j++) x[j] *= amp(gain);
    function channelPeak(x) {
      let peak = 0;
      for (let j = 0; j < x.length; j++) peak = Math.max(peak, Math.abs(x[j]));
      return db(peak);
    }
    const inputPeaks = ch.map(channelPeak);
    if (s.limiter && s.limitThreshold < 0) {
      const drive = amp(-s.limitThreshold);
      for (const x of ch) for (let j = 0; j < x.length; j++) x[j] *= drive;
    }
    let lr = s.limiter ? limit(ch, sr, s.ceiling, s.limitRelease, s.arc) : 0;
    progress(90);
    let stats = metrics(ch, sr);
    progress(100);
    return {
      ch,
      markers,
      stats: {
        ...stats,
        gain,
        gr,
        ds,
        lr,
        ...meter,
        inputPeaks,
        outputPeaks: ch.map(channelPeak)
      }
    };
  }
  function wav(ch, sr, bits = 24, dither = 1, shaping = 0) {
    const errors = ch.map(() => 0);
    let n = ch[0].length, bytes = bits / 8, align = bytes * ch.length, buf = new ArrayBuffer(44 + n * align), v = new DataView(buf);
    let str = (o2, s) => {
      for (let j = 0; j < s.length; j++) v.setUint8(o2 + j, s.charCodeAt(j));
    };
    str(0, "RIFF");
    v.setUint32(4, buf.byteLength - 8, true);
    str(8, "WAVE");
    str(12, "fmt ");
    v.setUint32(16, 16, true);
    v.setUint16(20, bits === 32 ? 3 : 1, true);
    v.setUint16(22, ch.length, true);
    v.setUint32(24, sr, true);
    v.setUint32(28, sr * align, true);
    v.setUint16(32, align, true);
    v.setUint16(34, bits, true);
    str(36, "data");
    v.setUint32(40, n * align, true);
    let o = 44;
    for (let j = 0; j < n; j++)
      for (let c = 0; c < ch.length; c++) {
        let a = ch[c][j];
        if (bits === 32) v.setFloat32(o, a, true);
        else {
          let max = 2 ** (bits - 1), scaled = a * max - errors[c] * shaping, noise = dither === 1 ? Math.random() - Math.random() : dither === 2 ? Math.random() - 0.5 : 0, k = clamp(Math.round(scaled + noise), -max, max - 1);
          errors[c] = clamp(k - scaled, -1.5, 1.5);
          if (bits === 16) v.setInt16(o, k, true);
          else {
            v.setUint8(o, k & 255);
            v.setUint8(o + 1, k >> 8 & 255);
            v.setUint8(o + 2, k >> 16 & 255);
          }
        }
        o += bytes;
      }
    return buf;
  }

  // ../NeepankToolkit/frontend/src/components/audio-toolbox/engine/worker.ts
  var DEFAULT_MODEL_URL = "https://shtaaglqfs6smsgd.public.blob.vercel-storage.com/model.onnx";
  var MODEL_DB_NAME = "neepank-audio-models";
  var MODEL_DB_VERSION = 1;
  var MODEL_STORE_NAME = "onnx";
  var MIN_MODEL_BYTES = 100 * 1024 * 1024;
  var send = (data, transfer = []) => self.postMessage(data, transfer);
  var report = (p, message) => send({ p, message });
  function openModelDb() {
    if (typeof indexedDB === "undefined") return Promise.resolve(null);
    return new Promise((resolve) => {
      try {
        const req = indexedDB.open(MODEL_DB_NAME, MODEL_DB_VERSION);
        req.onupgradeneeded = () => {
          const db2 = req.result;
          if (!db2.objectStoreNames.contains(MODEL_STORE_NAME)) {
            db2.createObjectStore(MODEL_STORE_NAME, { keyPath: "url" });
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
        req.onblocked = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
  }
  async function readCachedModel(url) {
    const db2 = await openModelDb();
    if (!db2) return null;
    try {
      return await new Promise((resolve) => {
        try {
          const tx = db2.transaction(MODEL_STORE_NAME, "readonly");
          const req = tx.objectStore(MODEL_STORE_NAME).get(url);
          req.onsuccess = () => {
            const rec = req.result;
            if (rec?.bytes instanceof ArrayBuffer && rec.bytes.byteLength >= MIN_MODEL_BYTES) {
              resolve(rec.bytes);
            } else {
              resolve(null);
            }
          };
          req.onerror = () => resolve(null);
          tx.onabort = () => resolve(null);
        } catch {
          resolve(null);
        }
      });
    } finally {
      db2.close();
    }
  }
  async function writeCachedModel(url, bytes) {
    if (bytes.byteLength < MIN_MODEL_BYTES) return;
    const db2 = await openModelDb();
    if (!db2) return;
    try {
      await new Promise((resolve) => {
        try {
          const tx = db2.transaction(MODEL_STORE_NAME, "readwrite");
          tx.objectStore(MODEL_STORE_NAME).put({
            url,
            bytes,
            size: bytes.byteLength,
            cachedAt: Date.now()
          });
          tx.oncomplete = () => resolve();
          tx.onerror = () => resolve();
          tx.onabort = () => resolve();
        } catch {
          resolve();
        }
      });
    } finally {
      db2.close();
    }
  }
  function formatMb(bytes) {
    return (bytes / (1024 * 1024)).toFixed(1);
  }
  async function downloadModelWithProgress(url) {
    let response;
    try {
      response = await fetch(url, { mode: "cors", credentials: "omit" });
    } catch {
      throw Error(
        "Could not reach the AI model host. Check your internet connection and retry."
      );
    }
    if (!response.ok) {
      throw Error(
        `Model download failed (HTTP ${response.status}). Please retry.`
      );
    }
    const totalHeader = Number(response.headers.get("content-length") || 0);
    if (!response.body) {
      const buf = await response.arrayBuffer();
      if (buf.byteLength < MIN_MODEL_BYTES) {
        throw Error("Downloaded model was incomplete. Please retry.");
      }
      return buf;
    }
    const reader = response.body.getReader();
    const chunks = [];
    let received = 0;
    let lastReport = 0;
    while (true) {
      let readResult;
      try {
        readResult = await reader.read();
      } catch {
        throw Error(
          "Model download was interrupted before finishing. Please retry."
        );
      }
      if (readResult.done) break;
      const chunk = readResult.value;
      if (chunk && chunk.byteLength > 0) {
        chunks.push(chunk);
        received += chunk.byteLength;
        const now = Date.now();
        if (now - lastReport >= 140 || totalHeader > 0 && received >= totalHeader) {
          lastReport = now;
          if (totalHeader > 0) {
            const ratio = Math.min(1, received / totalHeader);
            const pct = Math.round(ratio * 100);
            report(
              5 + 16 * ratio,
              `Downloading AI separation model\u2026 ${pct}% (${formatMb(received)} / ${formatMb(totalHeader)} MB)`
            );
          } else {
            report(
              12,
              `Downloading AI separation model\u2026 ${formatMb(received)} MB received`
            );
          }
        }
      }
    }
    if (received < MIN_MODEL_BYTES || totalHeader > 0 && received < totalHeader) {
      throw Error("Downloaded model file was incomplete. Please retry.");
    }
    const merged = new Uint8Array(received);
    let offset = 0;
    for (const c of chunks) {
      merged.set(c, offset);
      offset += c.byteLength;
    }
    return merged.buffer;
  }
  async function getSeparationModel(modelUrl) {
    const resolvedUrl = (modelUrl || "").trim() || DEFAULT_MODEL_URL;
    report(3, "Checking browser cache for AI model\u2026");
    const cached = await readCachedModel(resolvedUrl);
    if (cached) {
      report(
        18,
        `Loaded cached AI separation model (${formatMb(cached.byteLength)} MB) from your browser.`
      );
      return cached;
    }
    report(5, "Downloading AI separation model (~172 MB)\u2026");
    const bytes = await downloadModelWithProgress(resolvedUrl);
    report(21, "Caching AI model locally for future runs\u2026");
    await writeCachedModel(resolvedUrl, bytes);
    return bytes;
  }
  async function split(ch, modelUrl) {
    importScripts("/audio-assets/demucs.js");
    const root = new URL("/audio-assets/", self.location.href).href;
    report(1, "Loading the local AI engine\u2026");
    const ort = await import(root + "ort.wasm.bundle.min.mjs");
    ort.env.wasm.numThreads = 1;
    ort.env.wasm.wasmPaths = root;
    const proc = new Demucs.DemucsProcessor({
      ort,
      sessionOptions: { executionProviders: ["wasm"] },
      onProgress: (e) => report(
        25 + 74 * e.progress,
        "Separating segment " + e.currentSegment + " of " + e.totalSegments
      )
    });
    const bytes = await getSeparationModel(modelUrl);
    report(23, "Preparing AI model in your browser\u2026");
    await proc.loadModel(bytes);
    report(25, "Separating vocals and instruments on your device\u2026");
    const tracks = await proc.separate(ch[0], ch[1] || ch[0]);
    report(99, "Preparing WAV tracks\u2026");
    if (!tracks.vocals) throw Error("Missing vocal stem.");
    const music = combineMusic(tracks);
    for (const [name, { left, right }] of Object.entries({ ...tracks, music })) {
      if (!left.every(Number.isFinite) || !right.every(Number.isFinite))
        throw Error("Invalid stem output");
      send(
        {
          name,
          left,
          right,
          blob: new Blob([wav([left, right], 44100, 24)], { type: "audio/wav" })
        },
        [left.buffer, right.buffer]
      );
    }
    send({ done: true });
  }
  self.onmessage = async ({
    data: { ch, s, job, rate, bits, mono, format, modelUrl }
  }) => {
    try {
      const sr = 44100;
      if (job === "split") return await split(ch, modelUrl);
      if (job === "apply") {
        const opts = { ...defaults, ...s };
        if (s.lp) for (const x of ch) filter(x, coeff("lp", s.lp, sr));
        if (s.midGain)
          for (const x of ch)
            filter(x, coeff("peak", s.midFreq, sr, s.midGain, s.q));
        const result = await processPCM(
          ch,
          sr,
          opts,
          (p) => report(p * 0.98, "Applying settings\u2026")
        );
        send(
          result,
          result.ch.map((x) => x.buffer)
        );
        return;
      }
      report(10, "Encoding " + format + "\u2026");
      if (mono && ch.length === 2) ch = [ch[0].map((v, i) => (v + ch[1][i]) / 2)];
      if (rate !== sr) ch = ch.map((x) => resample(x, sr, rate));
      if (format === "WAV")
        return send({
          file: new Blob([wav(ch, rate, bits, s.dither, s.shaping)], {
            type: "audio/wav"
          })
        });
      importScripts("/audio-assets/lame.min.js");
      const enc = new lamejs.Mp3Encoder(ch.length, rate, bits);
      const parts = [];
      for (let i = 0; i < ch[0].length; i += 1152) {
        const block = ch.map(
          (x) => Int16Array.from(
            x.subarray(i, i + 1152),
            (v) => clamp(Math.round(v * 32767), -32768, 32767)
          )
        );
        const bytes = enc.encodeBuffer(...block);
        if (bytes.length) parts.push(bytes);
        if (i % (1152 * 50) === 0)
          report(15 + 80 * i / ch[0].length, "Encoding MP3\u2026");
      }
      parts.push(enc.flush());
      send({ file: new Blob(parts, { type: "audio/mpeg" }) });
    } catch (e) {
      send({ error: e instanceof Error ? e.message : String(e) });
    }
  };
})();
