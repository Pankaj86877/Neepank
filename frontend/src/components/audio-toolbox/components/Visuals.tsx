import { useEffect, useRef } from "react";
import { time, centers } from "../engine/types";
import type { Player } from "../engine/player";
import { surface } from "./Art";

export function Wave({
  audio,
  position,
  start = 0,
  end = audio.duration,
  tone,
  onSeek,
  onTrim,
}: {
  audio: AudioBuffer;
  position?: number;
  start?: number;
  end?: number;
  tone?: string;
  onSeek?: (t: number) => void;
  onTrim?: (edge: "start" | "end", seconds: number) => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!,
      data = audio.getChannelData(0),
      right = audio.getChannelData(audio.numberOfChannels - 1);
    const draw = () => {
      const c = surface(canvas);
      if (!c) return;
      const [g, w, h, grad] = c;
      const peaks: number[] = [];
      let max = 0.01;
      for (let i = 0; i < w; i += 3) {
        let v = 0;
        for (
          let j = Math.floor((i * audio.length) / w);
          j < Math.min(audio.length, ((i + 3) * audio.length) / w);
          j++
        )
          v = Math.max(v, Math.abs(data[j]), Math.abs(right[j]));
        peaks.push(v);
        max = Math.max(max, v);
      }
      g.fillStyle = tone || grad;
      peaks.forEach((v, i) => {
        const a = 1 + (h * 0.44 * v) / max;
        g.fillRect(i * 3, h / 2 - a, 2, a * 2);
      });
    };
    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    draw();
    return () => observer.disconnect();
  }, [audio, tone]);
  const offset = useRef(0);
  const percent = (t: number) => (100 * t) / audio.duration + "%";
  function handle(edge: "start" | "end") {
    const left = edge === "start";
    const t = left ? start : end;
    const min = left ? 0 : Math.min(audio.duration, start + 0.001);
    const max = left ? Math.max(0, end - 0.001) : audio.duration;
    const move = (v: number) =>
      onTrim?.(edge, Math.max(min, Math.min(max, Math.round(v * 1000) / 1000)));
    return (
      <div
        className={"trimHandle " + edge}
        style={{ left: percent(t) }}
        role="slider"
        tabIndex={0}
        aria-label={"Trim " + edge}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={t}
        aria-valuetext={t.toFixed(3) + " seconds"}
        onPointerDown={(e) => {
          const r = ref.current!.getBoundingClientRect();
          offset.current = e.clientX - r.left - (r.width * t) / audio.duration;
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
          const r = ref.current!.getBoundingClientRect();
          move(
            ((e.clientX - r.left - offset.current) * audio.duration) / r.width,
          );
        }}
        onKeyDown={(e) => {
          const step = e.shiftKey ? 1 : e.altKey ? 0.001 : 0.01;
          const values: Record<string, number> = {
            ArrowLeft: t - step,
            ArrowRight: t + step,
            Home: min,
            End: max,
          };
          if (e.key in values) {
            e.preventDefault();
            move(values[e.key]);
          }
        }}
      >
        <span>{left ? "▶" : "◀"}</span>
      </div>
    );
  }
  return (
    <div
      className={onTrim ? "trimTimeline" : undefined}
      style={tone ? { width: "100%", height: "100%" } : undefined}
    >
      <div
        style={{
          position: "relative",
          height: tone ? "100%" : undefined,
          width: "100%",
        }}
      >
        <canvas
          id={tone ? undefined : "wave"}
          ref={ref}
          tabIndex={0}
          role="slider"
          aria-label="Seek audio"
          aria-valuemin={0}
          aria-valuemax={audio.duration}
          aria-valuenow={position ?? 0}
          onClick={(e) =>
            onSeek?.(
              (audio.duration * e.nativeEvent.offsetX) /
                e.currentTarget.clientWidth,
            )
          }
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
              e.preventDefault();
              onSeek?.((position ?? 0) + (e.key === "ArrowLeft" ? -1 : 1));
            }
          }}
        />
        <div className="waveShade" style={{ left: 0, width: percent(start) }} />
        <div
          className="waveShade"
          style={{ right: 0, width: percent(audio.duration - end) }}
        />
        {onTrim && (
          <>
            <div
              className="trimRegion"
              style={{
                left: percent(start),
                right: percent(audio.duration - end),
              }}
            />
            {handle("start")}
            {handle("end")}
          </>
        )}
        {!tone && (
          <div
            style={{
              position: "absolute",
              inset:
                "0 auto 0 " + (100 * (position ?? 0)) / audio.duration + "%",
              width: 2,
              background: "white",
              pointerEvents: "none",
            }}
          />
        )}
      </div>
      {onTrim && (
        <div className="trimReadout">
          <span>{start.toFixed(3)} s</span>
          <b>{(end - start).toFixed(3)} s</b>
          <span>{end.toFixed(3)} s</span>
        </div>
      )}
    </div>
  );
}
export function Response({ player }: { player: Player }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const { filters, analyser, ctx } = player;
    let frame = 0,
      last = -100;
    function tick(t: number) {
      frame = requestAnimationFrame(tick);
      if (t - last < 50) return;
      last = t;
      plotEQ();
    }
    function plotEQ() {
      const c = ref.current!,
        w = c.clientWidth,
        h = c.clientHeight;
      if (!w) return;
      if (c.width !== w * 2 || c.height !== h * 2) {
        c.width = w * 2;
        c.height = h * 2;
      }
      const g = c.getContext("2d")!;
      g.setTransform(2, 0, 0, 2, 0, 0);
      g.clearRect(0, 0, w, h);
      const xs = (f: number) => (w * (Math.log2(f / 31.25) + 0.5)) / 10,
        ys = (v: number) => h / 2 - (v * (h - 28)) / 24;
      g.font = "10px Inter";
      g.textBaseline = "middle";
      g.strokeStyle = "#ffffff15";
      g.lineWidth = 1;
      for (const f of centers) {
        let x = xs(f);
        g.fillRect(x, 0, 0, h);
        g.beginPath();
        g.moveTo(x, 0);
        g.lineTo(x, h);
        g.stroke();
      }
      for (const v of [-12, -6, 0, 6, 12]) {
        g.strokeStyle = v ? "#ffffff19" : "#ffffff60";
        g.beginPath();
        g.moveTo(0, ys(v));
        g.lineTo(w, ys(v));
        g.stroke();
      }
      if (player.source && player.mode === "Live EQ") {
        const bins = new Float32Array(analyser.frequencyBinCount);
        analyser.getFloatFrequencyData(bins);
        g.beginPath();
        g.moveTo(0, h);
        for (let k = 1; k < bins.length; k++)
          g.lineTo(
            xs((k * ctx.sampleRate) / analyser.fftSize),
            h * Math.min(1, Math.max(0, -bins[k] / 92)),
          );
        g.lineTo(w, h);
        g.fillStyle = "#69c6ff44";
        g.fill();
      }
      const n = 360,
        fr = Float32Array.from({ length: n }, (_, k) =>
          Math.min(
            ctx.sampleRate * 0.499,
            31.25 * 2 ** ((10 * k) / (n - 1) - 0.5),
          ),
        ),
        mag = new Float32Array(n),
        phase = new Float32Array(n),
        db = new Float32Array(n);
      for (const node of filters) {
        node.getFrequencyResponse(fr, mag, phase);
        for (let j = 0; j < n; j++)
          db[j] += 20 * Math.log10(Math.max(1e-7, mag[j]));
      }
      const grad = g.createLinearGradient(0, 0, w, 0);
      ["#61eaff", "#9281ff", "#ea72ff", "#ff9960"].forEach((v, i) =>
        grad.addColorStop(i / 3, v),
      );
      const y = (j: number) => Math.max(2, Math.min(h - 2, ys(db[j])));
      g.beginPath();
      for (let j = 0; j < n; j++) g.lineTo((w * j) / (n - 1), y(j));
      g.lineWidth = 2.5;
      g.strokeStyle = grad;
      g.stroke();
      g.lineTo(w, h);
      g.lineTo(0, h);
      g.fillStyle = "#9e78ff20";
      g.fill();
      centers.forEach((f, i) => {
        g.beginPath();
        g.arc(
          xs(f),
          y(Math.round(((i + 0.5) * (n - 1)) / 10)),
          3.6,
          0,
          Math.PI * 2,
        );
        g.fillStyle = "#fff";
        g.fill();
      });
      g.fillStyle = "#c3c4dc";
      g.fillText("+12 dB", 6, 12);
      g.fillText("−12 dB", 6, h - 11);
    }
    tick(0);
    return () => cancelAnimationFrame(frame);
  }, [player]);
  return <canvas id="response" ref={ref} aria-label="EQ frequency response" />;
}
