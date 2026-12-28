import {
  coeff,
  declick,
  deess,
  filter,
  H,
  N,
  spectrum,
  suppressFrame,
  win,
  type defaults,
} from "./dsp";

// Overlap-add streaming denoiser. Estimate the noise floor per frequency
// from recent audio, since the live path cannot inspect future samples.
class NoiseReducer {
  private input = new Float32Array(N);
  private output = new Float32Array(N);
  private r = new Float64Array(N);
  private i = new Float64Array(N);
  private floor = new Float64Array(N / 2 + 1);
  private gain = new Float64Array(N / 2 + 1);
  private previous = new Float64Array(N / 2 + 1).fill(1);
  private cursor = 0;
  private frames = 0;
  process(x: Float32Array, s: typeof defaults) {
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
        this.floor[b] +=
          diff * (diff < 0 ? 0.18 : this.frames <= 4 ? 0.04 : 0.002);
      }
      suppressFrame(s, this.r, this.i, this.floor, this.previous, this.gain);
      this.output.copyWithin(0, H);
      this.output.fill(0, N - H);
      for (let k = 0; k < N; k++) this.output[k] += this.r[k] * win[k] * 0.5;
      this.input.copyWithin(0, H);
    }
  }
}
export class LiveEnhancer {
  private noise?: NoiseReducer;
  private filters = Array.from({ length: 6 }, () => ({ z1: 0, z2: 0 }));
  private deesser = { e: 0, g: 1, z1: 0, z2: 0 };
  private scratch = new Float32Array(0);
  private low: number[] = [];
  private hum: number[][] = [];
  private high: number[] = [];
  configure(s: typeof defaults, rate: number) {
    this.low = s.hp ? coeff("hp", s.hp, rate) : [];
    this.hum = s.hum
      ? Array.from({ length: 5 }, (_, i) =>
          coeff("notch", s.hum * (i + 1), rate, 0, 25),
        )
      : [];
    this.high = coeff("hp", s.dsFreq * 0.75, rate);
    if (s.noise) this.noise ??= new NoiseReducer();
    else this.noise = undefined;
  }
  process(x: Float32Array, s: typeof defaults, rate: number) {
    if (this.scratch.length !== x.length)
      this.scratch = new Float32Array(x.length);
    if (this.low.length) filter(x, this.low, this.filters[0]);
    if (this.hum.length) {
      this.scratch.set(x);
      for (let i = 0; i < this.hum.length; i++)
        filter(this.scratch, this.hum[i], this.filters[i + 1]);
      for (let i = 0; i < x.length; i++)
        x[i] += ((this.scratch[i] - x[i]) * s.humStrength) / 100;
    }
    this.noise?.process(x, s);
    if (s.declick) declick(x, s, rate);
    if (s.deess) deess(x, s, rate, this.deesser, this.scratch, this.high);
  }
}
