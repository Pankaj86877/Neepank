import { LiveEnhancer } from "./enhance";
import { amp, clamp, db, defaults, dynamics } from "./dsp";
import type { Settings, Meters } from "./types";

export class LiveDynamics {
  private enhancers = [new LiveEnhancer(), new LiveEnhancer()];
  private channels = Array.from({ length: 2 }, () => ({
    env: 0,
    g: 1,
    level: 1,
  }));
  private gain = 1;
  private energy = 0;
  private normalization = 1;
  private count = 0;
  private frames = 0;
  private meter = {
    gr: 0,
    lr: 0,
    clipped: false,
    inputPeaks: [0, 0],
    outputPeaks: [0, 0],
  };
  private delay: Float32Array[];
  private peaks: Float32Array;
  private indices: Int32Array;
  private head = 0;
  private tail = 0;
  private settings = { ...defaults };
  private rate: number;
  constructor(rate: number, s: Settings) {
    this.rate = rate;
    this.configure(s);
    const size = Math.round(rate * 0.005) + 1;
    this.delay = [new Float32Array(size), new Float32Array(size)];
    this.peaks = new Float32Array(size + 1);
    this.indices = new Int32Array(size + 1);
  }
  configure(s: Settings) {
    Object.assign(this.settings, s);
    for (const e of this.enhancers) e.configure(this.settings, this.rate);
  }
  process(input: Float32Array[], output: Float32Array[]): Meters | undefined {
    const s = this.settings,
      m = this.meter,
      sr = this.rate;
    const n = output[0].length;
    for (let c = 0; c < output.length; c++) {
      output[c].set(input[c] ?? input[0]);
      this.enhancers[c].process(output[c], s, sr);
      m.gr = Math.max(m.gr, dynamics(output[c], s, sr, m, this.channels[c]));
    }
    const drive = s.limiter ? amp(-s.limitThreshold) : 1,
      cap = amp(s.ceiling - 0.4);
    const size = this.delay[0].length,
      capacity = this.peaks.length;
    let release = Math.exp(-1000 / (sr * s.limitRelease));
    // Estimate loudness from recent audio. The export pass measures the complete selection.
    const target =
      s.normalize && this.energy > 1e-6
        ? amp(clamp(s.target + 0.691 - 10 * Math.log10(this.energy), -18, 18))
        : 1;
    const smoothing = 1 - Math.exp(-1 / (sr * 0.12));
    for (let j = 0; j < n; j++, this.frames++) {
      const index = this.frames % size;
      let power = 0,
        peak = 0;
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
      // Keep the maximum of the 5 ms lookahead window across audio blocks.
      while (
        this.head < this.tail &&
        this.indices[this.head % capacity] <= this.frames - size
      )
        this.head++;
      while (
        this.tail > this.head &&
        this.peaks[(this.tail - 1) % capacity] <= peak
      )
        this.tail--;
      this.indices[this.tail % capacity] = this.frames;
      this.peaks[this.tail++ % capacity] = peak;
      const want = s.limiter
        ? Math.min(1, cap / (this.peaks[this.head % capacity] || 1e-12))
        : 1;
      if (s.arc)
        release = Math.exp(
          -1000 / (sr * s.limitRelease * (0.5 + 4 * (1 - this.gain))),
        );
      this.gain =
        !s.limiter || want < this.gain
          ? want
          : release * this.gain + (1 - release) * want;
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
      outputPeaks: m.outputPeaks.slice(0, output.length).map(db),
    };
    m.gr = m.lr = 0;
    m.clipped = false;
    m.inputPeaks.fill(0);
    m.outputPeaks.fill(0);
    return result;
  }
}
