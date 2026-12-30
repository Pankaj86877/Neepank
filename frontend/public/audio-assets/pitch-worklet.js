// Real-time Polyphonic Identity-Phase-Locked Phase Vocoder + Cepstral Formant Preservation AudioWorklet

const FFT_SIZE = 2048;
const HALF_BINS = FFT_SIZE >> 1;
const SYNTH_HOP = 512;

class WorkletFFT {
  constructor(n) {
    this.n = n;
    this.bitRev = new Uint16Array(n);
    const bits = Math.round(Math.log2(n));
    for (let i = 0; i < n; i++) {
      let x = i,
        r = 0;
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

  transform(re, im, inverse) {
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

function princArg(a) {
  const twoPi = 2 * Math.PI;
  let r = (a + Math.PI) % twoPi;
  if (r < 0) r += twoPi;
  return r - Math.PI;
}

class NeepankPitchWorklet extends AudioWorkletProcessor {
  constructor(options) {
    super();
    const opts = (options && options.processorOptions) || {};
    this.sr = sampleRate || opts.sampleRate || 44100;
    this.channels = [];
    this.chCount = 0;
    this.length = 0;
    this.playing = false;
    this.loop = opts.loop !== false;
    this.semitones = typeof opts.semitones === "number" ? opts.semitones : 0;
    this.tempo = typeof opts.tempo === "number" ? opts.tempo : 1;
    this.formant = typeof opts.formant === "number" ? opts.formant : 100;
    this.bypass = Boolean(opts.bypass);

    this.fft = new WorkletFFT(FFT_SIZE);
    this.win = new Float64Array(FFT_SIZE);
    for (let i = 0; i < FFT_SIZE; i++) {
      this.win[i] = 0.5 * (1 - Math.cos((2 * Math.PI * i) / FFT_SIZE));
    }
    this.olaNorm = 1 / 1.5;
    this.lifterBins = Math.max(18, Math.min(72, Math.round(this.sr / 900)));

    this.re = new Float64Array(FFT_SIZE);
    this.im = new Float64Array(FFT_SIZE);
    this.cepRe = new Float64Array(FFT_SIZE);
    this.cepIm = new Float64Array(FFT_SIZE);
    this.jointMag = new Float64Array(HALF_BINS + 1);
    this.peaks = new Int32Array(HALF_BINS + 1);
    this.nearestPeak = new Int32Array(HALF_BINS + 1);
    this.peakOutPh = new Float64Array(HALF_BINS + 1);

    this.fifoCap = FFT_SIZE * 4;
    this.readPos = 0;
    this.olaPos = 0;
    this.fifoHead = 0;
    this.fifoTail = 0;
    this.lastAnalysisHop = SYNTH_HOP;
    this.prevTotalEnergy = 0;
    this.hasPrevFrame = false;
    this.tick = 0;

    if (Array.isArray(opts.channels) && opts.channels.length) {
      this.setChannels(opts.channels);
    }

    this.port.onmessage = ({ data }) => {
      if (!data) return;
      if (data.type === "load" && Array.isArray(data.channels)) {
        this.setChannels(data.channels);
      } else if (data.type === "params") {
        if (typeof data.semitones === "number")
          this.semitones = Math.max(-12, Math.min(12, data.semitones));
        if (typeof data.tempo === "number")
          this.tempo = Math.max(0.5, Math.min(2.0, data.tempo));
        if (typeof data.formant === "number")
          this.formant = Math.max(0, Math.min(100, data.formant));
        if (typeof data.loop === "boolean") this.loop = data.loop;
        if (typeof data.bypass === "boolean") this.bypass = data.bypass;
        if (typeof data.playing === "boolean") this.playing = data.playing;
      } else if (data.type === "seek") {
        this.resetState(
          Math.max(
            0,
            Math.min(this.length - 1, Math.round((data.seconds || 0) * this.sr)),
          ),
        );
      }
    };
  }

  setChannels(channels) {
    this.channels = channels;
    this.chCount = Math.min(2, channels.length);
    this.length = channels[0] ? channels[0].length : 0;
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
    this.resetState(0);
  }

  resetState(samplePos) {
    this.readPos = samplePos;
    this.olaPos = 0;
    this.fifoHead = 0;
    this.fifoTail = 0;
    this.hasPrevFrame = false;
    this.prevTotalEnergy = 0;
    if (!this.chCount) return;
    for (let c = 0; c < this.chCount; c++) {
      this.olaRing[c].fill(0);
      this.prevAnaPhase[c].fill(0);
      this.synthPhase[c].fill(0);
    }
  }

  sampleAt(c, pos) {
    const arr = this.channels[c];
    const n = this.length;
    if (!arr || n === 0) return 0;
    if (this.loop) return arr[((pos % n) + n) % n];
    return pos >= 0 && pos < n ? arr[pos] : 0;
  }

  extractSpectralEnvelope(mag, envOut) {
    const cepRe = this.cepRe;
    const cepIm = this.cepIm;
    cepIm.fill(0);
    for (let k = 0; k <= HALF_BINS; k++) {
      const logM = Math.log(Math.max(1e-7, mag[k]));
      cepRe[k] = logM;
      if (k > 0 && k < HALF_BINS) cepRe[FFT_SIZE - k] = logM;
    }
    this.fft.transform(cepRe, cepIm, true);
    const cutoff = this.lifterBins;
    const taper = Math.min(12, cutoff >> 1);
    for (let q = 1; q < FFT_SIZE; q++) {
      const dist = q <= HALF_BINS ? q : FFT_SIZE - q;
      let w = 0;
      if (dist <= cutoff - taper) w = 1;
      else if (dist < cutoff)
        w = 0.5 * (1 + Math.cos((Math.PI * (dist - (cutoff - taper))) / taper));
      cepRe[q] *= w;
      cepIm[q] *= w;
    }
    this.fft.transform(cepRe, cepIm, false);
    for (let k = 0; k <= HALF_BINS; k++) {
      const v = cepRe[k] < -16 ? -16 : cepRe[k] > 16 ? 16 : cepRe[k];
      envOut[k] = Math.exp(v);
    }
  }

  processVocoderFrame(pitchRatio, tempoRatio, formantAlpha) {
    const ha = SYNTH_HOP * tempoRatio;
    const pos = Math.round(this.readPos);
    const halfN = FFT_SIZE >> 1;
    const twoPi = 2 * Math.PI;
    const omegaStep = twoPi / FFT_SIZE;
    const re = this.re;
    const im = this.im;

    this.jointMag.fill(0);
    let totalEnergy = 0;

    for (let c = 0; c < this.chCount; c++) {
      for (let i = 0; i < FFT_SIZE; i++) {
        const s = this.sampleAt(c, pos + i - halfN) * this.win[i];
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
          fb[k] =
            k + (delta * FFT_SIZE) / (twoPi * Math.max(1e-3, this.lastAnalysisHop));
        }
        prevPh[k] = phk;
      }

      if (formantAlpha > 0.001) {
        this.extractSpectralEnvelope(m, this.envSpec[c]);
      }
    }

    const isTransient =
      !this.hasPrevFrame ||
      (this.prevTotalEnergy > 1e-6 && totalEnergy > this.prevTotalEnergy * 3.2);
    this.prevTotalEnergy = totalEnergy * 0.65 + this.prevTotalEnergy * 0.35;

    let numPeaks = 0;
    for (let k = 1; k < HALF_BINS; k++) {
      if (
        this.jointMag[k] >= this.jointMag[k - 1] &&
        this.jointMag[k] >= this.jointMag[k + 1]
      ) {
        this.peaks[numPeaks++] = k;
      }
    }
    if (numPeaks === 0) this.peaks[numPeaks++] = 1;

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

    for (let c = 0; c < this.chCount; c++) {
      const m = this.mag[c];
      const ph = this.anaPhase[c];
      const fb = this.freqBins[c];
      const env = this.envSpec[c];
      const sp = this.synthPhase[c];
      const oMag = this.outMag[c];
      const oPh = this.outPhase[c];
      const peakOutPh = this.peakOutPh;

      oMag.fill(0);
      oPh.fill(0);

      if (isTransient) {
        for (let k = 0; k <= HALF_BINS; k++) sp[k] = ph[k];
      }

      for (let idx = 0; idx < numPeaks; idx++) {
        const p = this.peaks[idx];
        const destP = Math.round(p * pitchRatio);
        if (destP <= 0 || destP >= HALF_BINS) continue;
        if (isTransient) {
          peakOutPh[p] = ph[p];
        } else {
          const scaledFreq = fb[p] * pitchRatio;
          peakOutPh[p] = princArg(
            sp[destP] + scaledFreq * omegaStep * SYNTH_HOP,
          );
        }
      }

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
          const blendedEnv =
            Math.pow(dstEnv, formantAlpha) * Math.pow(srcEnv, 1 - formantAlpha);
          shiftedMag = Math.min(shiftedMag * 4.5, fineExcitation * blendedEnv);
        }

        if (oMag[destK] === 0) {
          oMag[destK] = shiftedMag;
          oPh[destK] = lockedPhase;
        } else {
          const cx =
            oMag[destK] * Math.cos(oPh[destK]) +
            shiftedMag * Math.cos(lockedPhase);
          const cy =
            oMag[destK] * Math.sin(oPh[destK]) +
            shiftedMag * Math.sin(lockedPhase);
          oMag[destK] = Math.hypot(cx, cy);
          oPh[destK] = Math.atan2(cy, cx);
        }
      }

      oMag[0] = m[0];
      oPh[0] = ph[0];
      oMag[HALF_BINS] = 0;
      oPh[HALF_BINS] = 0;

      for (let k = 0; k <= HALF_BINS; k++) sp[k] = oPh[k];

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

      const ring = this.olaRing[c];
      const ringMask = ring.length - 1;
      for (let i = 0; i < FFT_SIZE; i++) {
        const v =
          re[(i + halfN) & (FFT_SIZE - 1)] * this.win[i] * this.olaNorm;
        ring[(this.olaPos + i) & ringMask] += v;
      }
    }

    const ringMask = this.olaRing[0].length - 1;
    for (let c = 0; c < this.chCount; c++) {
      const ring = this.olaRing[c];
      const fifo = this.outFifo[c];
      for (let i = 0; i < SYNTH_HOP; i++) {
        const rIdx = (this.olaPos + i) & ringMask;
        const v = ring[rIdx];
        fifo[(this.fifoTail + i) % this.fifoCap] =
          v < -0.995 ? -0.995 : v > 0.995 ? 0.995 : v;
        ring[rIdx] = 0;
      }
    }
    this.olaPos = (this.olaPos + SYNTH_HOP) & ringMask;
    this.fifoTail += SYNTH_HOP;

    this.lastAnalysisHop = ha;
    this.hasPrevFrame = true;
    this.readPos += ha;
    if (this.loop && this.length > 0) {
      this.readPos = ((this.readPos % this.length) + this.length) % this.length;
    } else if (!this.loop && this.readPos >= this.length) {
      this.playing = false;
      this.readPos = 0;
      this.port.postMessage({ type: "ended" });
    }
  }

  process(_inputs, outputs) {
    const out = outputs[0];
    if (!out || !out.length) return true;
    const frames = out[0].length;

    if (!this.playing || this.length === 0) {
      for (let c = 0; c < out.length; c++) out[c].fill(0);
      return true;
    }

    const bypass =
      this.bypass || (this.semitones === 0 && Math.abs(this.tempo - 1) < 1e-4);

    if (bypass) {
      const n = this.length;
      for (let i = 0; i < frames; i++) {
        const pos = Math.floor(this.readPos);
        if (!this.loop && pos >= n) {
          for (let c = 0; c < out.length; c++) out[c][i] = 0;
          this.playing = false;
          this.readPos = 0;
          this.port.postMessage({ type: "ended" });
          break;
        }
        const wrapped = this.loop ? ((pos % n) + n) % n : pos;
        for (let c = 0; c < out.length; c++) {
          const src = this.channels[Math.min(c, this.channels.length - 1)];
          out[c][i] = wrapped >= 0 && wrapped < n ? src[wrapped] : 0;
        }
        this.readPos += 1;
        if (this.loop && this.readPos >= n) this.readPos -= n;
      }
      this.fifoHead = 0;
      this.fifoTail = 0;
      this.hasPrevFrame = false;
    } else {
      const pitchRatio = Math.pow(2, this.semitones / 12);
      const tempoRatio = this.tempo;
      const formantAlpha = this.formant / 100;

      while (this.fifoTail - this.fifoHead < frames) {
        this.processVocoderFrame(pitchRatio, tempoRatio, formantAlpha);
        if (!this.playing) break;
      }
      const avail = Math.min(frames, this.fifoTail - this.fifoHead);
      for (let c = 0; c < out.length; c++) {
        const fifo = this.outFifo[Math.min(c, this.chCount - 1)];
        const dst = out[c];
        for (let i = 0; i < avail; i++) {
          dst[i] = fifo[(this.fifoHead + i) % this.fifoCap];
        }
        for (let i = avail; i < frames; i++) {
          dst[i] = 0;
        }
      }
      this.fifoHead += avail;
    }

    this.tick++;
    if (this.tick % 16 === 0) {
      this.port.postMessage({
        type: "pos",
        seconds: this.readPos / this.sr,
      });
    }
    return true;
  }
}

registerProcessor("neepank-pitch-worklet", NeepankPitchWorklet);
