import { LiveDynamics } from "./live";
import { centers, type Settings, type Meters } from "./types";
export type Mode = "Original" | "Live EQ" | "Live" | "Processed";
const modules = new WeakMap<AudioContext, Promise<boolean>>();
export class Player {
  liveMeters?: Meters;
  private settings!: Settings;
  private ready = false;
  private worklet?: AudioWorkletNode;
  private fallback?: ScriptProcessorNode;
  private realtime?: LiveDynamics;
  prepareLive() {
    if (!this.ctx.audioWorklet) return;
    if (!modules.has(this.ctx))
      modules.set(
        this.ctx,
        this.ctx.audioWorklet.addModule("/audio-assets/live.js").then(
          () => true,
          () => false,
        ),
      );
    modules.get(this.ctx)?.then((ok) => {
      this.ready = ok;
    });
  }
  private stopLive() {
    if (this.worklet) {
      this.worklet.port.postMessage(null);
      this.worklet.port.onmessage = null;
      this.worklet.port.close();
      this.worklet.disconnect();
      this.worklet = undefined;
    }
    if (this.fallback) {
      this.fallback.onaudioprocess = null;
      this.fallback.disconnect();
      this.fallback = undefined;
      this.realtime = undefined;
    }
    this.liveMeters = undefined;
  }
  private route(n: AudioBufferSourceNode) {
    if (this.mode !== "Live") {
      n.connect(
        this.mode === "Live EQ" ? this.filters[0] : this.ctx.destination,
      );
      return;
    }
    const channels = Math.min(2, this.raw.numberOfChannels);
    if (this.ready) {
      const node = new AudioWorkletNode(this.ctx, "neepank-dynamics", {
        outputChannelCount: [channels],
        channelCount: channels,
        channelCountMode: "explicit",
        processorOptions: this.settings,
      });
      this.worklet = node;
      node.port.onmessage = ({ data }) => {
        this.liveMeters = data;
      };
      n.connect(node).connect(this.ctx.destination);
    } else {
      // Older browsers and phone previews on non-secure local networks.
      const node = this.ctx.createScriptProcessor(1024, channels, channels);
      this.fallback = node;
      const engine = (this.realtime = new LiveDynamics(
        this.ctx.sampleRate,
        this.settings,
      ));
      const arrays = (b: AudioBuffer) =>
        Array.from({ length: channels }, (_, i) => b.getChannelData(i));
      node.onaudioprocess = (e) => {
        const m = engine.process(arrays(e.inputBuffer), arrays(e.outputBuffer));
        if (m) this.liveMeters = m;
      };
      n.connect(node).connect(this.ctx.destination);
    }
  }
  onFinish = () => {};
  source: AudioBufferSourceNode | null = null;
  position = 0;
  origin = 0;
  filters: BiquadFilterNode[];
  analyser: AnalyserNode;
  mode: Mode = "Original";
  buffer: AudioBuffer;
  constructor(
    public ctx: AudioContext,
    public raw: AudioBuffer,
  ) {
    this.buffer = raw;
    this.analyser = ctx.createAnalyser();
    this.analyser.fftSize = 4096;
    this.filters = Array.from({ length: 13 }, () => ctx.createBiquadFilter());
    this.filters
      .reduce((a, b) => {
        a.connect(b);
        return b;
      })
      .connect(this.analyser);
  }
  configure(s: Settings) {
    this.settings = s;
    this.worklet?.port.postMessage(s);
    this.realtime?.configure(s);
    const defs: [BiquadFilterType, number, number?, number?][] = [
      ["lowpass", s.lp],
      ["peaking", s.midFreq, s.midGain, s.q],
      ["highpass", s.hp],
      ...centers.map((f, i): [BiquadFilterType, number, number, number] => [
        "peaking",
        f,
        s.eq[i],
        1.4,
      ]),
    ];
    this.filters.forEach((node, i) => {
      const [type, f, g = 0, q = -3.0116] = defs[i];
      node.type = f ? type : "peaking";
      node.frequency.value = f || 1000;
      node.Q.value = q;
      node.gain.value = g;
    });
  }
  now() {
    return this.source
      ? Math.min(this.buffer.duration, this.ctx.currentTime - this.origin)
      : this.position;
  }
  pause() {
    this.position = this.now();
    this.stopLive();
    if (this.source) {
      this.source.onended = null;
      this.source.stop();
      this.source.disconnect();
      this.source = null;
    }
  }
  private trim?: [number, number];
  setTrim(bounds?: [number, number]) {
    const changed =
      this.trim?.[0] !== bounds?.[0] || this.trim?.[1] !== bounds?.[1];
    this.trim = bounds;
    if (changed && this.source) this.play();
  }
  play() {
    void this.ctx.resume();
    this.pause();
    const [start, end] = this.trim ?? [0, this.buffer.duration];
    if (this.position < start || this.position >= end) this.position = start;
    const n = this.ctx.createBufferSource();
    n.buffer = this.buffer;
    this.route(n);
    n.onended = () => {
      this.source = null;
      this.position = start;
      n.disconnect();
      this.stopLive();
      this.onFinish();
    };
    this.source = n;
    this.origin = this.ctx.currentTime - this.position;
    n.start(0, this.position, end - this.position);
  }
  seek(t: number) {
    const running = !!this.source;
    this.pause();
    this.position = Math.max(0, Math.min(t, this.buffer.duration));
    if (running) this.play();
  }
  switch(mode: Mode, processed: AudioBuffer | null, start: number) {
    if (mode === this.mode) return;
    const next = mode === "Processed" ? processed : this.raw;
    if (!next) return;
    if (this.buffer === next) {
      this.mode = mode;
      if (this.source) {
        this.source.disconnect();
        this.stopLive();
        this.route(this.source);
      }
      return;
    }
    const running = !!this.source;
    this.pause();
    this.buffer = next;
    this.mode = mode;
    this.seek(this.position + (mode === "Processed" ? -start : start));
    if (running) this.play();
  }
}
