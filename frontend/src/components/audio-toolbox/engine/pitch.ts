import { clamp } from "./dsp";

const KEY_NOTES = [
  "C",
  "C♯",
  "D",
  "E♭",
  "E",
  "F",
  "F♯",
  "G",
  "A♭",
  "A",
  "B♭",
  "B",
] as const;

export function transposeMusicalKey(
  originalKey: string | null,
  semitones: number,
): string | null {
  if (!originalKey) return null;
  const rounded = Math.round(semitones);
  const parts = originalKey.trim().split(/\s+/);
  const note = parts[0];
  const mode = parts.slice(1).join(" ");
  const idx = KEY_NOTES.indexOf(note as (typeof KEY_NOTES)[number]);
  if (idx === -1) return originalKey;
  const nextIdx = (((idx + rounded) % 12) + 12) % 12;
  return mode ? `${KEY_NOTES[nextIdx]} ${mode}` : KEY_NOTES[nextIdx];
}

export function formatSemitones(semitones: number): string {
  const rounded = Math.round(semitones * 10) / 10;
  if (rounded === 0) return "0 st";
  return `${rounded > 0 ? "+" : ""}${rounded} st`;
}

/**
 * Fast radix-2 complex FFT with precomputed bit-reversal & twiddle tables.
 */
class FastFFT {
  public readonly n: number;
  private readonly bitRev: Uint16Array;
  private readonly cosTab: Float64Array;
  private readonly sinTab: Float64Array;

  constructor(n: number) {
    this.n = n;
    this.bitRev = new Uint16Array(n);
    const bits = Math.round(Math.log2(n));
    for (let i = 0; i < n; i++) {
      let x = i;
      let r = 0;
      for (let b = 0; b < bits; b++) {
        r = (r << 1) | (x & 1);
        x >>= 1;
      }
      this.bitRev[i] = r;
    }
    this.cosTab = new Float64Array(n / 2);
    this.sinTab = new Float64Array(n / 2);
    for (let i = 0; i < n / 2; i++) {
      const a = (-2 * Math.PI * i) / n;
      this.cosTab[i] = Math.cos(a);
      this.sinTab[i] = Math.sin(a);
    }
  }

  public transform(re: Float64Array, im: Float64Array, inverse = false) {
    const n = this.n;
    const bitRev = this.bitRev;
    for (let i = 0; i < n; i++) {
      const j = bitRev[i];
      if (i < j) {
        const tr = re[i];
        re[i] = re[j];
        re[j] = tr;
        const ti = im[i];
        im[i] = im[j];
        im[j] = ti;
      }
    }
    const cosTab = this.cosTab;
    const sinTab = this.sinTab;
    const invSign = inverse ? -1 : 1;
    for (let size = 2; size <= n; size <<= 1) {
      const half = size >> 1;
      const step = n / size;
      for (let i = 0; i < n; i += size) {
        for (let j = 0, tw = 0; j < half; j++, tw += step) {
          const wr = cosTab[tw];
          const wi = invSign * sinTab[tw];
          const u = i + j;
          const v = u + half;
          const tr = re[v] * wr - im[v] * wi;
          const ti = re[v] * wi + im[v] * wr;
          re[v] = re[u] - tr;
          im[v] = im[u] - ti;
          re[u] += tr;
          im[u] += ti;
        }
      }
    }
    if (inverse) {
      const invN = 1 / n;
      for (let i = 0; i < n; i++) {
        re[i] *= invN;
        im[i] *= invN;
      }
    }
  }
}

function princArg(a: number): number {
  const twoPi = 2 * Math.PI;
  let r = (a + Math.PI) % twoPi;
  if (r < 0) r += twoPi;
  return r - Math.PI;
}

export interface PhaseVocoderOptions {
  semitones: number;
  tempo: number;
  formant: number; // 0..100 (% spectral envelope preservation)
  loop?: boolean;
  bypass?: boolean;
}

const FFT_SIZE = 2048;
const HALF_BINS = FFT_SIZE >> 1; // 1024
const SYNTH_HOP = 512; // 75% overlap (4x COLA)

/**
 * Polyphonic Identity-Phase-Locked Phase Vocoder with Cepstral Spectral Envelope
 * Separation (Formant Preservation).
 *
 * Pitch shifting (-12..+12 semitones) and tempo scaling (0.50x..2.00x) are
 * completely decoupled:
 * - Tempo strictly governs analysis hop H_a = H_s * tempo while synthesis hop H_s is fixed.
 * - Pitch strictly maps spectral peaks/regions k -> k * 2^(st/12) without altering speed.
 * - Cepstral liftering separates fine harmonic structure from vocal/instrument formants.
 */
export class PhaseVocoderPitchProcessor {
  private readonly channels: Float32Array[];
  private readonly chCount: number;
  private readonly sr: number;
  private readonly length: number;
  private readonly fft = new FastFFT(FFT_SIZE);
  private readonly win = new Float64Array(FFT_SIZE);
  private readonly olaNorm: number;
  private readonly lifterBins: number;

  public readPos = 0;
  public ended = false;

  // Per-channel vocoder state
  private readonly prevAnaPhase: Float64Array[];
  private readonly synthPhase: Float64Array[];
  private readonly mag: Float64Array[];
  private readonly anaPhase: Float64Array[];
  private readonly freqBins: Float64Array[];
  private readonly envSpec: Float64Array[];
  private readonly outMag: Float64Array[];
  private readonly outPhase: Float64Array[];

  // Shared scratch buffers
  private readonly re = new Float64Array(FFT_SIZE);
  private readonly im = new Float64Array(FFT_SIZE);
  private readonly cepRe = new Float64Array(FFT_SIZE);
  private readonly cepIm = new Float64Array(FFT_SIZE);
  private readonly jointMag = new Float64Array(HALF_BINS + 1);
  private readonly peaks = new Int32Array(HALF_BINS + 1);
  private readonly nearestPeak = new Int32Array(HALF_BINS + 1);

  // Synthesis OLA accumulator & FIFO queue
  private readonly olaRing: Float32Array[];
  private olaPos = 0;
  private readonly outFifo: Float32Array[];
  private fifoHead = 0;
  private fifoTail = 0;
  private readonly fifoCap = FFT_SIZE * 4;
  private lastAnalysisHop = SYNTH_HOP;
  private prevTotalEnergy = 0;
  private hasPrevFrame = false;

  constructor(channels: Float32Array[], sampleRate: number) {
    this.channels = channels.length ? channels : [new Float32Array(1)];
    this.chCount = Math.min(2, this.channels.length);
    this.sr = Math.max(8000, sampleRate || 44100);
    this.length = this.channels[0].length;

    // Periodic Hann window; with 4x overlap, sum(w^2) across frames == 1.5
    for (let i = 0; i < FFT_SIZE; i++) {
      this.win[i] = 0.5 * (1 - Math.cos((2 * Math.PI * i) / FFT_SIZE));
    }
    this.olaNorm = 1 / 1.5;
    // Cepstral cutoff ~ 1.1ms (~48 bins at 44.1 kHz) captures smooth formant envelope
    this.lifterBins = Math.max(18, Math.min(72, Math.round(this.sr / 900)));

    this.prevAnaPhase = Array.from(
      { length: this.chCount },
      () => new Float64Array(HALF_BINS + 1),
    );
    this.synthPhase = Array.from(
      { length: this.chCount },
      () => new Float64Array(HALF_BINS + 1),
    );
    this.mag = Array.from(
      { length: this.chCount },
      () => new Float64Array(HALF_BINS + 1),
    );
    this.anaPhase = Array.from(
      { length: this.chCount },
      () => new Float64Array(HALF_BINS + 1),
    );
    this.freqBins = Array.from(
      { length: this.chCount },
      () => new Float64Array(HALF_BINS + 1),
    );
    this.envSpec = Array.from(
      { length: this.chCount },
      () => new Float64Array(HALF_BINS + 1),
    );
    this.outMag = Array.from(
      { length: this.chCount },
      () => new Float64Array(HALF_BINS + 1),
    );
    this.outPhase = Array.from(
      { length: this.chCount },
      () => new Float64Array(HALF_BINS + 1),
    );

    this.olaRing = Array.from(
      { length: this.chCount },
      () => new Float32Array(FFT_SIZE * 2),
    );
    this.outFifo = Array.from(
      { length: this.chCount },
      () => new Float32Array(this.fifoCap),
    );
  }

  public seek(sampleIndex: number) {
    this.readPos = Math.max(0, Math.min(this.length - 1, sampleIndex));
    this.ended = false;
    this.olaPos = 0;
    this.fifoHead = 0;
    this.fifoTail = 0;
    this.hasPrevFrame = false;
    this.prevTotalEnergy = 0;
    for (let c = 0; c < this.chCount; c++) {
      this.olaRing[c].fill(0);
      this.prevAnaPhase[c].fill(0);
      this.synthPhase[c].fill(0);
    }
  }

  private sampleAt(chIdx: number, pos: number, loop: boolean): number {
    const arr = this.channels[chIdx];
    const n = this.length;
    if (n === 0) return 0;
    if (loop) return arr[((pos % n) + n) % n];
    return pos >= 0 && pos < n ? arr[pos] : 0;
  }

  private extractSpectralEnvelope(mag: Float64Array, envOut: Float64Array) {
    const cepRe = this.cepRe;
    const cepIm = this.cepIm;
    cepIm.fill(0);
    for (let k = 0; k <= HALF_BINS; k++) {
      const logM = Math.log(Math.max(1e-7, mag[k]));
      cepRe[k] = logM;
      if (k > 0 && k < HALF_BINS) {
        cepRe[FFT_SIZE - k] = logM;
      }
    }
    this.fft.transform(cepRe, cepIm, true);
    // Low-pass quefrency lifter with raised-cosine taper
    const cutoff = this.lifterBins;
    const taper = Math.min(12, cutoff >> 1);
    cepRe[0] *= 1;
    for (let q = 1; q < FFT_SIZE; q++) {
      const dist = q <= HALF_BINS ? q : FFT_SIZE - q;
      let w = 0;
      if (dist <= cutoff - taper) {
        w = 1;
      } else if (dist < cutoff) {
        w = 0.5 * (1 + Math.cos((Math.PI * (dist - (cutoff - taper))) / taper));
      }
      cepRe[q] *= w;
      cepIm[q] *= w;
    }
    this.fft.transform(cepRe, cepIm, false);
    for (let k = 0; k <= HALF_BINS; k++) {
      envOut[k] = Math.exp(clamp(cepRe[k], -16, 16));
    }
  }

  private processVocoderFrame(
    pitchRatio: number,
    tempoRatio: number,
    formantAlpha: number,
    loop: boolean,
  ) {
    const ha = SYNTH_HOP * tempoRatio;
    const pos = Math.round(this.readPos);
    const halfN = FFT_SIZE >> 1;
    const twoPi = 2 * Math.PI;
    const omegaStep = twoPi / FFT_SIZE;
    const re = this.re;
    const im = this.im;

    this.jointMag.fill(0);
    let totalEnergy = 0;

    // 1. Analysis FFT + Instantaneous Frequency + Cepstral Envelope per channel
    for (let c = 0; c < this.chCount; c++) {
      for (let i = 0; i < FFT_SIZE; i++) {
        // Zero-phase centered window shift (fftshift) simplifies phase continuity
        const s = this.sampleAt(c, pos + i - halfN, loop) * this.win[i];
        re[(i + halfN) & (FFT_SIZE - 1)] = s;
        im[i] = 0;
      }
      this.fft.transform(re, im, false);

      const m = this.mag[c];
      const ph = this.anaPhase[c];
      const prevPh = this.prevAnaPhase[c];
      const fb = this.freqBins[c];

      for (let k = 0; k <= HALF_BINS; k++) {
        const rk = re[k];
        const ik = im[k];
        const magk = Math.hypot(rk, ik);
        const phk = Math.atan2(ik, rk);
        m[k] = magk;
        ph[k] = phk;
        this.jointMag[k] += magk;
        totalEnergy += magk * magk;

        if (!this.hasPrevFrame) {
          fb[k] = k;
        } else {
          const expected = k * omegaStep * this.lastAnalysisHop;
          const delta = princArg(phk - prevPh[k] - expected);
          fb[k] = k + (delta * FFT_SIZE) / (twoPi * Math.max(1e-3, this.lastAnalysisHop));
        }
        prevPh[k] = phk;
      }

      if (formantAlpha > 0.001) {
        this.extractSpectralEnvelope(m, this.envSpec[c]);
      }
    }

    // Transient detection resets synthesis phases cleanly on sharp drum/percussion hits
    const isTransient =
      !this.hasPrevFrame ||
      (this.prevTotalEnergy > 1e-6 && totalEnergy > this.prevTotalEnergy * 3.2);
    this.prevTotalEnergy = totalEnergy * 0.65 + this.prevTotalEnergy * 0.35;

    // 2. Joint Spectral Peak Picking & Region-of-Influence Assignment
    let numPeaks = 0;
    for (let k = 1; k < HALF_BINS; k++) {
      if (
        this.jointMag[k] >= this.jointMag[k - 1] &&
        this.jointMag[k] >= this.jointMag[k + 1]
      ) {
        this.peaks[numPeaks++] = k;
      }
    }
    if (numPeaks === 0) {
      this.peaks[numPeaks++] = 1;
    }

    let pIdx = 0;
    for (let k = 0; k <= HALF_BINS; k++) {
      while (
        pIdx + 1 < numPeaks &&
        Math.abs(this.peaks[pIdx + 1] - k) < Math.abs(this.peaks[pIdx] - k)
      ) {
        pIdx++;
      }
      this.nearestPeak[k] = this.peaks[pIdx];
    }

    // 3. Identity Phase-Locked Spectral Shifting + Formant Envelope Preservation
    for (let c = 0; c < this.chCount; c++) {
      const m = this.mag[c];
      const ph = this.anaPhase[c];
      const fb = this.freqBins[c];
      const env = this.envSpec[c];
      const sp = this.synthPhase[c];
      const oMag = this.outMag[c];
      const oPh = this.outPhase[c];

      oMag.fill(0);
      oPh.fill(0);

      if (isTransient) {
        for (let k = 0; k <= HALF_BINS; k++) sp[k] = ph[k];
      }

      // First advance peak synthesis phases smoothly (or map from nearest peak)
      const peakOutPh = new Float64Array(HALF_BINS + 1);
      for (let idx = 0; idx < numPeaks; idx++) {
        const p = this.peaks[idx];
        const destP = Math.round(p * pitchRatio);
        if (destP <= 0 || destP >= HALF_BINS) continue;
        if (isTransient) {
          peakOutPh[p] = ph[p];
        } else {
          const scaledFreq = fb[p] * pitchRatio;
          peakOutPh[p] = princArg(sp[destP] + scaledFreq * omegaStep * SYNTH_HOP);
        }
      }

      // Map all source bins k -> destK = round(k * pitchRatio) with phase locking
      for (let k = 1; k < HALF_BINS; k++) {
        const destK = Math.round(k * pitchRatio);
        if (destK <= 0 || destK >= HALF_BINS) continue;

        const peak = this.nearestPeak[k];
        const lockedPhase = princArg(peakOutPh[peak] + (ph[k] - ph[peak]));

        let shiftedMag = m[k];
        if (formantAlpha > 0.001) {
          const srcEnv = Math.max(1e-6, env[k]);
          const dstEnv = Math.max(1e-6, env[destK]);
          const fineExcitation = shiftedMag / srcEnv;
          // Log-domain morph between original spectral shape & target formant envelope
          const blendedEnv = Math.pow(dstEnv, formantAlpha) * Math.pow(srcEnv, 1 - formantAlpha);
          // Clamp boost so extreme upward/downward shifts stay free of noise floor amplification
          shiftedMag = Math.min(shiftedMag * 4.5, fineExcitation * blendedEnv);
        }

        // Accumulate if multiple source bins collide (pitch shifting down)
        if (oMag[destK] === 0) {
          oMag[destK] = shiftedMag;
          oPh[destK] = lockedPhase;
        } else {
          const cx = oMag[destK] * Math.cos(oPh[destK]) + shiftedMag * Math.cos(lockedPhase);
          const cy = oMag[destK] * Math.sin(oPh[destK]) + shiftedMag * Math.sin(lockedPhase);
          oMag[destK] = Math.hypot(cx, cy);
          oPh[destK] = Math.atan2(cy, cx);
        }
      }

      // DC & Nyquist
      oMag[0] = m[0];
      oPh[0] = ph[0];
      oMag[HALF_BINS] = 0;
      oPh[HALF_BINS] = 0;

      for (let k = 0; k <= HALF_BINS; k++) {
        sp[k] = oPh[k];
      }

      // Reconstruct complex Hermitian spectrum for IFFT
      re[0] = oMag[0] * Math.cos(oPh[0]);
      im[0] = 0;
      re[HALF_BINS] = 0;
      im[HALF_BINS] = 0;
      for (let k = 1; k < HALF_BINS; k++) {
        const rk = oMag[k] * Math.cos(oPh[k]);
        const ik = oMag[k] * Math.sin(oPh[k]);
        re[k] = rk;
        im[k] = ik;
        re[FFT_SIZE - k] = rk;
        im[FFT_SIZE - k] = -ik;
      }

      this.fft.transform(re, im, true);

      // Windowed Overlap-Add into OLA ring buffer
      const ring = this.olaRing[c];
      const ringMask = ring.length - 1;
      for (let i = 0; i < FFT_SIZE; i++) {
        const v = re[(i + halfN) & (FFT_SIZE - 1)] * this.win[i] * this.olaNorm;
        ring[(this.olaPos + i) & ringMask] += v;
      }
    }

    // Emit SYNTH_HOP finalized samples to FIFO and clear consumed OLA slots
    const ringMask = this.olaRing[0].length - 1;
    for (let c = 0; c < this.chCount; c++) {
      const ring = this.olaRing[c];
      const fifo = this.outFifo[c];
      for (let i = 0; i < SYNTH_HOP; i++) {
        const rIdx = (this.olaPos + i) & ringMask;
        fifo[(this.fifoTail + i) % this.fifoCap] = clamp(ring[rIdx], -0.995, 0.995);
        ring[rIdx] = 0;
      }
    }
    this.olaPos = (this.olaPos + SYNTH_HOP) & ringMask;
    this.fifoTail += SYNTH_HOP;

    this.lastAnalysisHop = ha;
    this.hasPrevFrame = true;
    this.readPos += ha;
    if (loop && this.length > 0) {
      this.readPos = ((this.readPos % this.length) + this.length) % this.length;
    } else if (!loop && this.readPos >= this.length) {
      this.ended = true;
    }
  }

  public processBlock(out: Float32Array[], opts: PhaseVocoderOptions): number {
    const frames = out[0].length;
    const loop = opts.loop !== false;
    const semi = clamp(opts.semitones, -12, 12);
    const tempo = clamp(opts.tempo, 0.5, 2.0);
    const formantAlpha = clamp(opts.formant, 0, 100) / 100;
    const bypass =
      Boolean(opts.bypass) || (semi === 0 && Math.abs(tempo - 1) < 1e-4);

    if (bypass) {
      const n = this.length;
      for (let i = 0; i < frames; i++) {
        const pos = Math.floor(this.readPos);
        if (!loop && pos >= n) {
          for (let c = 0; c < out.length; c++) out[c][i] = 0;
          this.ended = true;
          continue;
        }
        const wrapped = loop && n > 0 ? ((pos % n) + n) % n : pos;
        for (let c = 0; c < out.length; c++) {
          const src = this.channels[Math.min(c, this.channels.length - 1)];
          out[c][i] = wrapped >= 0 && wrapped < n ? src[wrapped] : 0;
        }
        this.readPos += 1;
        if (loop && n > 0 && this.readPos >= n) {
          this.readPos -= n;
        }
      }
      this.fifoHead = 0;
      this.fifoTail = 0;
      this.hasPrevFrame = false;
      return frames;
    }

    const pitchRatio = Math.pow(2, semi / 12);

    while (this.fifoTail - this.fifoHead < frames) {
      this.processVocoderFrame(pitchRatio, tempo, formantAlpha, loop);
      if (!loop && this.ended && this.fifoTail - this.fifoHead < frames) {
        break;
      }
    }

    const available = Math.min(frames, this.fifoTail - this.fifoHead);
    for (let c = 0; c < out.length; c++) {
      const srcFifo = this.outFifo[Math.min(c, this.chCount - 1)];
      const dst = out[c];
      for (let i = 0; i < available; i++) {
        dst[i] = srcFifo[(this.fifoHead + i) % this.fifoCap];
      }
      for (let i = available; i < frames; i++) {
        dst[i] = 0;
      }
    }
    this.fifoHead += available;
    return frames;
  }
}

/**
 * Offline full-buffer polyphonic phase vocoder + formant processor for Web Worker WAV / MP3 export.
 * Speed strictly depends ONLY on tempo (outLen = round(inLen / tempo)), independent of pitch!
 */
export function processPitchBuffer(
  channels: Float32Array[],
  sampleRate: number,
  semitones: number,
  tempo: number,
  formant = 100,
  onProgress?: (pct: number) => void,
): Float32Array[] {
  const cleanSemi = clamp(semitones, -12, 12);
  const cleanTempo = clamp(tempo, 0.5, 2.0);
  const cleanFormant = clamp(formant, 0, 100);
  if (cleanSemi === 0 && Math.abs(cleanTempo - 1) < 1e-4) {
    onProgress?.(100);
    return channels.map((ch) => ch.slice());
  }

  const inLen = channels[0].length;
  const outLen = Math.max(1, Math.round(inLen / cleanTempo));
  const result = channels.map(() => new Float32Array(outLen));

  const proc = new PhaseVocoderPitchProcessor(channels, sampleRate);
  const blockSize = 4096;
  const block = channels.map(() => new Float32Array(blockSize));
  let written = 0;

  while (written < outLen) {
    const n = Math.min(blockSize, outLen - written);
    const sliceOut =
      n === blockSize ? block : channels.map(() => new Float32Array(n));
    proc.processBlock(sliceOut, {
      semitones: cleanSemi,
      tempo: cleanTempo,
      formant: cleanFormant,
      loop: false,
      bypass: false,
    });
    for (let c = 0; c < channels.length; c++) {
      result[c].set(sliceOut[c], written);
    }
    written += n;
    if (onProgress && (written % (blockSize * 4) === 0 || written >= outLen)) {
      onProgress(Math.min(100, Math.round((written / outLen) * 100)));
    }
  }

  const fade = Math.min(Math.round(0.002 * sampleRate), Math.floor(outLen / 4));
  for (let c = 0; c < result.length; c++) {
    const ch = result[c];
    for (let i = 0; i < fade; i++) {
      const w = i / fade;
      ch[i] *= w;
      ch[outLen - 1 - i] *= w;
    }
  }

  return result;
}
