import { fft } from "./dsp";
const notes = ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"];
const profiles = [
  [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88],
  [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17],
];
export function analyze(x: Float32Array, sr: number) {
  // Positive changes in energy at 100 Hz form the beat envelope.
  const hop = Math.round(sr / 100);
  const onset = new Float64Array(Math.floor(x.length / hop));
  let last = 0,
    energy = 0;
  for (let k = 0; k < onset.length; k++) {
    let power = 0;
    for (let j = 0; j < hop; j++) power += x[k * hop + j] ** 2;
    energy += power;
    const level = Math.sqrt(power / hop);
    onset[k] = Math.max(0, level - last);
    last = level;
  }
  let best = 0.14,
    bpm: number | null = null;
  if (energy > 1e-6 && onset.length >= 300) {
    const mean = onset.reduce((a, b) => a + b, 0) / onset.length;
    for (let i = 0; i < onset.length; i++) onset[i] -= mean;
    for (let lag = 30; lag <= 100; lag++) {
      let sum = 0,
        a = 0,
        b = 0;
      for (let i = lag; i < onset.length; i++) {
        const u = onset[i],
          v = onset[i - lag];
        sum += u * v;
        a += u * u;
        b += v * v;
      }
      const score = sum / (Math.sqrt(a * b) + 1e-12);
      if (score > best + 0.005) {
        best = score;
        bpm = Math.round((60 * sr) / (hop * lag));
      }
    }
  }
  // Accumulate spectral peaks by pitch class and match major/minor profiles.
  const n = 8192,
    r = new Float64Array(n),
    im = new Float64Array(n),
    power = new Float64Array(n / 2),
    chroma = new Float64Array(12);
  const stride = Math.max(n, Math.floor(x.length / 120));
  for (let k = 0; k + n <= x.length; k += stride) {
    for (let j = 0; j < n; j++)
      r[j] = x[k + j] * (0.5 - 0.5 * Math.cos((2 * Math.PI * j) / n));
    im.fill(0);
    fft(r, im);
    for (let j = 0; j < power.length; j++) power[j] = r[j] ** 2 + im[j] ** 2;
    for (
      let j = Math.ceil((55 * n) / sr);
      j < Math.min(n / 2 - 1, (2000 * n) / sr);
      j++
    ) {
      if (power[j] <= power[j - 1] || power[j] <= power[j + 1]) continue;
      const shift =
        (0.5 * (power[j - 1] - power[j + 1])) /
        (power[j - 1] - 2 * power[j] + power[j + 1]);
      const pitch = 69 + 12 * Math.log2(((j + shift) * sr) / (n * 440));
      chroma[Math.round(pitch) % 12] += Math.sqrt(power[j]);
    }
  }
  let key: string | null = null,
    match = 0.55;
  const avg = chroma.reduce((a, b) => a + b, 0) / 12;
  if (avg > 1e-6 && chroma.filter((v) => v > avg * 0.6).length >= 3) {
    for (const [mode, p] of profiles.entries()) {
      const mean = p.reduce((a, b) => a + b, 0) / 12;
      for (let root = 0; root < 12; root++) {
        let sum = 0,
          a = 0,
          b = 0;
        for (let j = 0; j < 12; j++) {
          const u = chroma[(j + root) % 12] - avg,
            v = p[j] - mean;
          sum += u * v;
          a += u * u;
          b += v * v;
        }
        const score = sum / Math.sqrt(a * b);
        if (score > match) {
          match = score;
          key = notes[root] + (mode ? " minor" : " major");
        }
      }
    }
  }
  return { key, bpm };
}
