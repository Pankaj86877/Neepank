import { PhaseVocoderPitchProcessor } from "./pitch";

const workletModules = new WeakMap<AudioContext, Promise<boolean>>();

export interface PitchPlayerState {
  playing: boolean;
  position: number;
  semitones: number;
  tempo: number;
  formant: number;
  volume: number;
  loop: boolean;
  bypass: boolean;
}

export class PitchPlayer {
  public analyser: AnalyserNode;
  public gain: GainNode;
  public playing = false;
  public position = 0;

  private ctx: AudioContext;
  private audio: AudioBuffer;
  private channels: Float32Array[];
  private worklet?: AudioWorkletNode;
  private fallbackNode?: ScriptProcessorNode;
  private fallbackEngine?: PhaseVocoderPitchProcessor;

  private semitones = 0;
  private tempo = 1;
  private formant = 100;
  private volume = 1;
  private loop = true;
  private bypass = false;
  private destroyed = false;

  public onPosition?: (seconds: number) => void;
  public onPlayChange?: (playing: boolean) => void;

  constructor(ctx: AudioContext, audio: AudioBuffer) {
    this.ctx = ctx;
    this.audio = audio;
    this.channels = Array.from({ length: audio.numberOfChannels }, (_, c) =>
      audio.getChannelData(c).slice(),
    );
    this.gain = ctx.createGain();
    this.gain.gain.value = 1;
    this.analyser = ctx.createAnalyser();
    this.analyser.fftSize = 2048;
    this.gain.connect(this.analyser);
    this.analyser.connect(ctx.destination);
    void this.initGraph();
  }

  private async ensureWorklet(): Promise<boolean> {
    if (!this.ctx.audioWorklet) return false;
    if (!workletModules.has(this.ctx)) {
      workletModules.set(
        this.ctx,
        this.ctx.audioWorklet.addModule("/audio-assets/pitch-worklet.js").then(
          () => true,
          () => false,
        ),
      );
    }
    return (await workletModules.get(this.ctx)) ?? false;
  }

  private async initGraph() {
    const ok = await this.ensureWorklet();
    if (this.destroyed) return;

    if (ok) {
      const chCount = Math.min(2, this.audio.numberOfChannels);
      const node = new AudioWorkletNode(this.ctx, "neepank-pitch-worklet", {
        numberOfInputs: 0,
        numberOfOutputs: 1,
        outputChannelCount: [chCount],
        processorOptions: {
          sampleRate: this.audio.sampleRate,
          semitones: this.semitones,
          tempo: this.tempo,
          formant: this.formant,
          loop: this.loop,
          bypass: this.bypass,
        },
      });
      const transfers = this.channels.map((ch) => ch.slice());
      node.port.postMessage(
        { type: "load", channels: transfers },
        transfers.map((c) => c.buffer),
      );
      node.port.postMessage({
        type: "params",
        playing: this.playing,
        semitones: this.semitones,
        tempo: this.tempo,
        formant: this.formant,
        loop: this.loop,
        bypass: this.bypass,
      });
      if (this.position > 0) {
        node.port.postMessage({ type: "seek", seconds: this.position });
      }
      node.port.onmessage = ({ data }) => {
        if (!data || this.destroyed) return;
        if (data.type === "pos") {
          this.position = data.seconds;
          this.onPosition?.(data.seconds);
        } else if (data.type === "ended") {
          this.playing = false;
          this.position = 0;
          this.onPlayChange?.(false);
          this.onPosition?.(0);
        }
      };
      node.connect(this.gain);
      this.worklet = node;
      return;
    }

    const chCount = Math.min(2, this.audio.numberOfChannels);
    const engine = new PhaseVocoderPitchProcessor(
      this.channels,
      this.audio.sampleRate,
    );
    engine.seek(Math.round(this.position * this.audio.sampleRate));
    const scriptNode = this.ctx.createScriptProcessor(2048, 0, chCount);
    scriptNode.onaudioprocess = (ev) => {
      const outs = Array.from({ length: chCount }, (_, i) =>
        ev.outputBuffer.getChannelData(i),
      );
      if (!this.playing || this.destroyed) {
        for (const o of outs) o.fill(0);
        return;
      }
      engine.processBlock(outs, {
        semitones: this.semitones,
        tempo: this.tempo,
        formant: this.formant,
        loop: this.loop,
        bypass: this.bypass,
      });
      if (engine.ended && !this.loop) {
        this.playing = false;
        this.position = 0;
        this.onPlayChange?.(false);
        this.onPosition?.(0);
      } else {
        this.position = engine.readPos / this.audio.sampleRate;
        this.onPosition?.(this.position);
      }
    };
    scriptNode.connect(this.gain);
    this.fallbackEngine = engine;
    this.fallbackNode = scriptNode;
  }

  public configure(next: Partial<Omit<PitchPlayerState, "position">>) {
    if (typeof next.semitones === "number") this.semitones = next.semitones;
    if (typeof next.tempo === "number") this.tempo = next.tempo;
    if (typeof next.formant === "number") this.formant = next.formant;
    if (typeof next.loop === "boolean") this.loop = next.loop;
    if (typeof next.bypass === "boolean") this.bypass = next.bypass;
    if (typeof next.playing === "boolean") this.playing = next.playing;
    if (typeof next.volume === "number") {
      this.volume = next.volume;
      this.gain.gain.setTargetAtTime(next.volume, this.ctx.currentTime, 0.015);
    }

    if (this.playing) void this.ctx.resume();

    this.worklet?.port.postMessage({
      type: "params",
      semitones: this.semitones,
      tempo: this.tempo,
      formant: this.formant,
      loop: this.loop,
      bypass: this.bypass,
      playing: this.playing,
    });
  }

  public play() {
    this.configure({ playing: true });
    this.onPlayChange?.(true);
  }

  public pause() {
    this.configure({ playing: false });
    this.onPlayChange?.(false);
  }

  public seek(seconds: number) {
    const clamped = Math.max(0, Math.min(this.audio.duration, seconds));
    this.position = clamped;
    this.worklet?.port.postMessage({ type: "seek", seconds: clamped });
    this.fallbackEngine?.seek(Math.round(clamped * this.audio.sampleRate));
    this.onPosition?.(clamped);
  }

  public destroy() {
    this.destroyed = true;
    this.playing = false;
    if (this.worklet) {
      this.worklet.port.onmessage = null;
      this.worklet.port.close();
      this.worklet.disconnect();
      this.worklet = undefined;
    }
    if (this.fallbackNode) {
      this.fallbackNode.onaudioprocess = null;
      this.fallbackNode.disconnect();
      this.fallbackNode = undefined;
    }
    this.gain.disconnect();
    this.analyser.disconnect();
  }
}
