import { useRef, useState, type ReactNode } from "react";
import type { Settings, Output, Meters } from "../engine/types";
export type DynamicsProps = {
  s: Settings;
  update: (p: Partial<Settings>) => void;
  meters?: Meters;
  options: Output;
  configure: (o: Output) => void;
};
const clamp = (n: number) => Math.max(0, Math.min(1, n));
const ticks = (n: number) => Array.from({ length: n }, (_, i) => i);
function Slider({
  name,
  value,
  steps = 100,
  set,
  children,
  travel = 145,
  display,
}: {
  name: string;
  value: number;
  steps?: number;
  set: (v: number) => void;
  children: ReactNode;
  travel?: number;
  display: string;
}) {
  const drag = useRef({ y: 0, v: 0 });
  const change = (v: number) => set(Math.round(clamp(v) * steps) / steps);
  return (
    <div
      role="slider"
      title={name + " · " + display + " · Drag vertically or use arrow keys"}
      aria-orientation="vertical"
      tabIndex={0}
      aria-label={name}
      aria-valuenow={value * 100}
      aria-valuetext={display}
      style={{ cursor: "ns-resize", touchAction: "none" }}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = { y: e.clientY, v: value };
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId))
          change(drag.current.v + (drag.current.y - e.clientY) / travel);
      }}
      onKeyDown={(e) => {
        const d: Record<string, number> = {
          ArrowRight: 1,
          ArrowUp: 1,
          ArrowLeft: -1,
          ArrowDown: -1,
          Home: -steps,
          End: steps,
        };
        if (e.key in d) {
          e.preventDefault();
          change(value + d[e.key] / steps);
        }
      }}
    >
      {children}
    </div>
  );
}

function Toggle({
  label,
  on,
  change,
}: {
  label: string;
  on: boolean;
  change: () => void;
}) {
  return (
    <button
      className="dynSwitch"
      role="switch"
      aria-checked={on}
      onClick={change}
    >
      {label}
      <span />
    </button>
  );
}
function Compressor({ s, update, meters }: DynamicsProps) {
  const set = (p: Partial<Settings>) => update({ compress: true, ...p });
  function dial(
    name: string,
    value: number,
    display: string,
    change: (v: number) => void,
    steps: number,
  ) {
    return (
      <div className="dynDial">
        <span>{name}</span>
        <Slider
          name={name}
          value={value}
          display={display}
          set={change}
          steps={steps}
        >
          <svg viewBox="-44 -44 88 88" fill="none" aria-hidden="true">
            {ticks(11).map((i) => (
              <path
                key={i}
                transform={`rotate(${i * 26 - 130})`}
                d="M0 -39v-3"
                stroke="var(--muted)"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            ))}
            <circle
              r="34"
              stroke="var(--border)"
              strokeWidth="5"
              strokeDasharray="154.29 214"
              transform="rotate(140)"
            />
            <circle
              r="34"
              stroke="var(--accent)"
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray={`${154.29 * value} 214`}
              transform="rotate(140)"
            />
            <circle
              r="26"
              fill="var(--card)"
              stroke="var(--border)"
              strokeWidth="1.5"
            />
            <path
              transform={`rotate(${260 * value - 130})`}
              d="M0 -10V-21"
              stroke="var(--ink)"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </svg>
        </Slider>
        <strong>{display}</strong>
      </div>
    );
  }
  function stepped(
    name: string,

    list: number[],
    v: number,
    set: (n: number) => void,
    unit: string,
  ) {
    const i = list.findIndex((n) => n >= v);
    const index =
      i < 0
        ? list.length - 1
        : i === 0
          ? 0
          : i - 1 + (v - list[i - 1]) / (list[i] - list[i - 1]);
    return dial(
      name,

      index / (list.length - 1),
      v === 2000 ? "Auto" : v + unit,
      (f) => set(list[Math.round(f * (list.length - 1))]),
      list.length - 1,
    );
  }
  return (
    <>
      <div className="dynMeter">
        <svg viewBox="220 72 422 234" textAnchor="middle" fontSize="25">
          {[0, 5, 10, 15, 20].map((n) => (
            <g key={n} transform={`rotate(${(n - 10) * 5} 431 330)`}>
              <path d="M431 140v28" stroke="#646382" strokeWidth="5" />
              <text
                x="431"
                y="128"
                fill="#ddddec"
                transform={`rotate(${(10 - n) * 5} 431 118)`}
              >
                {n}
              </text>
            </g>
          ))}
          <path
            d="M431 330V140"
            stroke="#7ceb8a"
            strokeWidth="6"
            transform={`rotate(${-50 + 100 * clamp((meters?.gr ?? 0) / 20)} 431 330)`}
          />
        </svg>
        <span>Gain reduction</span>
        <strong>{meters ? meters.gr.toFixed(1) : "—"} dB</strong>
      </div>
      <div className="dynKnobs">
        {stepped(
          "Attack",
          [0.01, 0.1, 0.3, 1, 3, 10, 30],
          s.attack,
          (attack) => set({ attack }),
          " ms",
        )}
        {stepped(
          "Release",
          [100, 200, 400, 600, 800, 1200, 2000],
          s.autoRelease ? 2000 : s.release,
          (release) =>
            set(
              release === 2000
                ? { autoRelease: true }
                : { release, autoRelease: false },
            ),
          " ms",
        )}
        {stepped("Ratio", [2, 4, 10], s.ratio, (ratio) => set({ ratio }), ":1")}
        {dial(
          "Threshold",
          1 + s.threshold / 50,
          s.threshold.toFixed(1) + " dB",
          (v) => set({ threshold: Math.round(v * 500 - 500) / 10 }),
          500,
        )}
        {dial(
          "Makeup",
          s.makeup / 20,
          s.makeup.toFixed(1) + " dB",
          (v) => set({ makeup: Math.round(v * 200) / 10 }),
          200,
        )}
        {dial(
          "Range",
          s.range / 70,
          s.range.toFixed(1) + " dB",
          (v) => set({ range: Math.round(v * 700) / 10 }),
          700,
        )}
        {dial(
          "Dry/Wet",
          s.wet / 100,
          s.wet + " %",
          (v) => set({ wet: Math.round(v * 100) }),
          100,
        )}

        <div className="dynClip">
          <Toggle
            label="Soft clip"
            on={s.soft}
            change={() => set({ soft: !s.soft })}
          />
          {meters?.clipped && <small>Clip active</small>}
        </div>
      </div>
    </>
  );
}
function Limiter({ s, update, meters, options, configure }: DynamicsProps) {
  const [linked, link] = useState(false);
  const set = (p: Partial<Settings>) => update({ limiter: true, ...p });
  function pair(threshold: boolean) {
    const value = threshold ? s.limitThreshold : s.ceiling;
    const name = threshold ? "Threshold" : "Ceiling";
    const levels = threshold ? meters?.inputPeaks : meters?.outputPeaks;
    function move(v: number) {
      const n = Math.round(400 * (v - 1)) / 10;
      const delta = Math.max(
        -400 - Math.min(s.limitThreshold, s.ceiling) * 10,
        Math.min(
          -Math.max(s.limitThreshold, s.ceiling) * 10,
          Math.round((n - value) * 10),
        ),
      );
      set(
        linked
          ? {
              limitThreshold: (s.limitThreshold * 10 + delta) / 10,
              ceiling: (s.ceiling * 10 + delta) / 10,
            }
          : threshold
            ? { limitThreshold: n }
            : { ceiling: n },
      );
    }

    return (
      <div className="dynFader">
        <span>{name}</span>
        <Slider
          name={"Limiter " + name}
          value={1 + value / 40}
          steps={400}
          set={move}
          display={value.toFixed(1) + " dB"}
          travel={150}
        >
          {[0, 1].map((i) => {
            const level = levels?.[i] ?? levels?.[0];
            return (
              <div className="dynBar" key={i}>
                <i
                  style={{
                    height:
                      (level == null ? 0 : 100 * clamp(1 + level / 40)) + "%",
                  }}
                />
              </div>
            );
          })}
          <div className="dynRail">
            <strong style={{ top: -value * 2.5 + "%" }}>
              {value.toFixed(1)}
            </strong>
          </div>
        </Slider>
        <div className="dynLevels">
          {[0, 1].map((i) => {
            const v = levels?.[i] ?? levels?.[0];
            return (
              <span key={i}>
                {v == null ? "—" : v < -99 ? "−∞" : v.toFixed(1)}
              </span>
            );
          })}
        </div>
      </div>
    );
  }
  const release = (Math.log10(s.limitRelease) + 2) / 5;
  const integer = options.format === "WAV" && options.bits !== 32;

  return (
    <>
      <div className="dynFaders">
        {pair(true)}
        {pair(false)}
        <div className="dynFader dynRelease">
          <span>Release</span>
          <Slider
            name="Limiter release"
            value={release}
            steps={500}
            display={s.limitRelease + " ms"}
            set={(v) => set({ limitRelease: +(10 ** (5 * v - 2)).toFixed(2) })}
            travel={150}
          >
            <div className="dynRail">
              <strong style={{ top: (1 - release) * 100 + "%" }}>
                {s.limitRelease.toFixed(2)}
              </strong>
            </div>
          </Slider>
          <span>ms</span>
        </div>
        <div className="dynFader dynReduction">
          <span>Atten.</span>
          <div className="dynScale">
            <div className="dynBar">
              <i
                style={{ height: 100 * clamp((meters?.lr ?? 0) / 30) + "%" }}
              />
            </div>
            {ticks(6).map((i) => (
              <span key={i}>{6 * i}</span>
            ))}
          </div>
          <strong>{meters ? (-meters.lr).toFixed(1) : "—"}</strong>
        </div>
      </div>
      <div className="dynLinks">
        <Toggle label="Link faders" on={linked} change={() => link(!linked)} />
        <Toggle
          label="Auto release"
          on={s.arc}
          change={() => set({ arc: !s.arc })}
        />
      </div>
      <div className="dynWav">
        <label>
          Bit depth
          <select
            aria-label="WAV quantize"
            disabled={options.format !== "WAV"}
            value={options.format === "WAV" ? options.bits : 0}
            onChange={(e) => configure({ ...options, bits: +e.target.value })}
          >
            {options.format !== "WAV" && <option value="0">MP3</option>}
            {[16, 24, 32].map((v) => (
              <option key={v} value={v}>
                {v} Bits
              </option>
            ))}
          </select>
        </label>
        <label>
          Dither
          <select
            aria-label="WAV dither"
            disabled={!integer}
            value={s.dither}
            onChange={(e) => update({ dither: +e.target.value })}
          >
            <option value="0">Off</option>
            <option value="1">Type1</option>
            <option value="2">Type2</option>
          </select>
        </label>
        <label>
          Shaping
          <select
            aria-label="WAV noise shaping"
            disabled={!integer}
            value={s.shaping}
            onChange={(e) => update({ shaping: +e.target.value })}
          >
            <option value="0">Off</option>
            <option value="0.5">Moderate</option>
            <option value="0.75">Normal</option>
            <option value="1">Ultra</option>
          </select>
        </label>
      </div>
    </>
  );
}
export function Dynamics(props: DynamicsProps) {
  return (
    <div className="dynamics">
      <div className="dynPair">
        {(["compress", "limiter"] as const).map((key) => (
          <section className="dynSection" key={key}>
            <div className="dynTitle">
              <Toggle
                label={key === "compress" ? "Compressor" : "Peak limiter"}
                on={props.s[key]}
                change={() => props.update({ [key]: !props.s[key] })}
              />
            </div>
            {key === "compress" ? (
              <Compressor {...props} />
            ) : (
              <Limiter {...props} />
            )}
          </section>
        ))}
      </div>
      <p>
        Drag up or down to adjust. Live previews dynamics as you play. Apply
        changes for full-track loudness and true-peak checks. Dither and shaping
        apply to integer WAV exports.
      </p>
    </div>
  );
}
