import { LiveDynamics } from "./live";
import type { Settings } from "./types";
declare const sampleRate: number;
declare class AudioWorkletProcessor {
  port: MessagePort;
}
declare function registerProcessor(
  name: string,
  processor: typeof LiveProcessor,
): void;
class LiveProcessor extends AudioWorkletProcessor {
  stopped = false;
  engine: LiveDynamics;
  constructor({ processorOptions }: { processorOptions: Settings }) {
    super();
    this.engine = new LiveDynamics(sampleRate, processorOptions);
    this.port.onmessage = ({ data }) => {
      if (data) this.engine.configure(data);
      else this.stopped = true;
    };
  }
  process(inputs: Float32Array[][], outputs: Float32Array[][]) {
    if (this.stopped) return false;
    if (inputs[0]?.length) {
      const meter = this.engine.process(inputs[0], outputs[0]);
      if (meter) this.port.postMessage(meter);
    }
    return true;
  }
}
registerProcessor("neepank-dynamics", LiveProcessor);
