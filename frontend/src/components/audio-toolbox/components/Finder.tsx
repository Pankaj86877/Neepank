import { useEffect, useState } from "react";
import { analyze } from "../engine/analysis";
export function Finder({
  audio,
  start,
  end,
}: {
  audio: AudioBuffer;
  start: number;
  end: number;
}) {
  const [result, set] = useState<ReturnType<typeof analyze>>();
  useEffect(() => {
    set(undefined);
    const task = window.setTimeout(() => {
      const rate = audio.sampleRate;
      const length = Math.min(60 * rate, Math.round((end - start) * rate));
      const index = Math.max(
        0,
        Math.round(((start + end) * rate) / 2 - length / 2),
      );
      const x = audio.getChannelData(0).slice(index, index + length);
      if (audio.numberOfChannels === 2) {
        const y = audio.getChannelData(1);
        for (let i = 0; i < x.length; i++) x[i] = (x[i] + y[i + index]) * 0.5;
      }
      set(analyze(x, rate));
    }, 0);
    return () => clearTimeout(task);
  }, [audio, start, end]);
  return (
    <>
      <div className="finderStats" aria-live="polite">
        <div>
          Musical key
          <strong>{result ? (result.key ?? "Unclear") : "Analyzing…"}</strong>
        </div>
        <div>
          Tempo
          <strong>
            {result
              ? result.bpm
                ? result.bpm + " BPM"
                : "Unclear"
              : "Analyzing…"}
          </strong>
        </div>
      </div>
      <p>
        Estimates from {end - start > 60 ? "the middle 60 seconds of " : ""}your
        selection. Use music with a steady beat and clear notes. Speech may give
        unreliable results.
      </p>
    </>
  );
}
