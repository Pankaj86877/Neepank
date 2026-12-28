import { Dynamics, type DynamicsProps } from "./Dynamics";
import { centers, type Settings, type Output } from "../engine/types";
import type { Player } from "../engine/player";
import { Response } from "./Visuals";
type Props = DynamicsProps & {
  tab: number;
  video: boolean;
  s: Settings;
  update: (value: Partial<Settings>) => void;
  player: Player;
  trim: () => void;
  ready: boolean;
  twoStems: boolean;
};
export function Controls({
  tab,
  video,
  s,
  update,
  player,
  trim,
  ready,
  twoStems,
  meters,
  options,
  configure,
}: Props) {
  const fields = (
    rows: [keyof Settings, string, number, number, string?, number?][],
  ) => (
    <div className="fields">
      {rows.map(([key, title, min, max, unit = "", step = 1]) => (
        <label key={key}>
          {title}
          <output>
            {Number(s[key])}
            {unit}
          </output>
          <input
            type="range"
            min={min}
            max={max}
            step={step}
            value={Number(s[key])}
            onChange={(e) => update({ [key]: +e.target.value })}
          />
        </label>
      ))}
    </div>
  );
  const presets = (values: Record<string, Partial<Settings>>) => (
    <div className="row checks">
      {Object.entries(values).map(([label, value]) => (
        <button key={label} className="btn" onClick={() => update(value)}>
          {label}
        </button>
      ))}
    </div>
  );
  const checks = (values: Partial<Record<keyof Settings, string>>) => (
    <div className="row checks">
      {(Object.keys(values) as (keyof Settings)[]).map((k) => (
        <label key={k}>
          <input
            type="checkbox"
            checked={!!s[k]}
            onChange={(e) => update({ [k]: e.target.checked })}
          />{" "}
          {values[k]}
        </label>
      ))}
    </div>
  );
  if (tab === 6)
    return (
      <div id="videoInfo">
        <strong>
          {video ? "Audio extracted on your device" : "Audio preview"}
        </strong>
        <p>
          {video
            ? "Preview the soundtrack and export it as MP3 or WAV."
            : "Use Choose video to extract audio from an MP4 or another supported video. You can preview and export the current audio below."}
        </p>
        <button className="btn" onClick={trim}>
          Trim audio
        </button>
      </div>
    );
  if (tab === 1)
    return (
      <>
        {presets({
          "Clean voice": { hp: 80, noise: 55, deess: true, declick: true },
          Podcast: {
            hp: 75,
            noise: 40,
            deess: true,
            compress: true,
            normalize: true,
            limiter: true,
          },
          "Remove 50 Hz hum": { hum: 50 },
          "Remove 60 Hz hum": { hum: 60 },
          "Hum off": { hum: 0 },
        })}
        {fields([
          ["noise", "Noise reduction", 0, 100, "%"],
          ["hp", "Low cut", 0, 300, " Hz"],
          ["dsAmount", "De-ess depth", 0, 15, " dB"],
        ])}
        {checks({ deess: "De-esser", declick: "Remove clicks" })}
        <p>
          Choose Live to hear adjustments while playing. Hum filter{" "}
          {s.hum ? s.hum + " Hz" : "off"} · De-ess depth applies when the
          de-esser is on.
        </p>
      </>
    );
  if (tab === 2) {
    const band = (i: number, v: number) =>
      update({ eq: s.eq.map((x, k) => (i === k ? v : x)) });
    return (
      <>
        {presets({
          "Vocal cleanup": {
            hp: 85,
            lp: 0,
            midGain: -3,
            midFreq: 3600,
            q: 2,
            eq: [0, 0, 0, -3, -1, 0, 0, 0, 1, 1],
          },
          Kick: {
            hp: 30,
            lp: 8500,
            midGain: 0,
            eq: [0, 2, 0, -3, -2, 0, 1, 1, 0, 0],
          },
          "Soften highs": { midGain: -4, midFreq: 4200, q: 1.6 },
          Flat: { hp: 0, lp: 0, midGain: 0, eq: Array<number>(10).fill(0) },
        })}
        <Response player={player} />
        <div id="bank">
          {centers.map((f, i) => (
            <label key={f}>
              <output>
                {s.eq[i] > 0 ? "+" : ""}
                {s.eq[i]}
              </output>
              <input
                type="range"
                min="-12"
                max="12"
                step=".5"
                aria-orientation="vertical"
                aria-label={f + " Hz gain"}
                value={s.eq[i]}
                onChange={(e) => band(i, +e.target.value)}
                onDoubleClick={() => band(i, 0)}
              />
              <span>{f >= 1000 ? f / 1000 + "k" : Math.round(f)}</span>
            </label>
          ))}
        </div>
        <small>
          Frequency (Hz) · Gain (dB) · Live EQ previews the EQ only. Apply
          changes to hear all effects.
        </small>
        <details className="eqExtra">
          <summary>Low cut, high cut &amp; parametric EQ</summary>
          {fields([
            ["hp", "Low cut", 0, 400, " Hz"],
            ["lp", "High cut", 0, 20000, " Hz", 50],
            ["midFreq", "Focus", 50, 15000, " Hz", 10],
            ["midGain", "Focus gain", -12, 12, " dB", 0.5],
            ["q", "Q", 0.2, 10, "", 0.1],
          ])}
          <small>Set a cut to 0 Hz to turn it off.</small>
        </details>
      </>
    );
  }
  if (tab === 3) {
    const duration = player.raw.duration;
    const set = (k: "start" | "end", x: number) =>
      update(
        k === "start"
          ? { start: Math.max(0, Math.min(x, s.end - 0.001)) }
          : { end: Math.min(duration, Math.max(x, s.start + 0.001)) },
      );
    const now = () =>
      player.now() + (player.mode === "Processed" ? s.start : 0);
    return (
      <>
        <p>
          Drag the arrows on the waveform to trim. Play previews the selection.
        </p>
        <div className="row checks">
          <button className="btn" onClick={() => set("start", now())}>
            Set start here
          </button>
          <button className="btn" onClick={() => set("end", now())}>
            Set end here
          </button>
          <button
            className="btn"
            onClick={() =>
              update({ start: 0, end: duration, fadeIn: 0, fadeOut: 0 })
            }
          >
            Full track
          </button>
        </div>
        <div className="fields">
          {(["start", "end"] as const).map((k) => (
            <label key={k}>
              {k === "start" ? "Start" : "End"} (seconds)
              <input
                type="number"
                min={0}
                max={duration}
                step=".001"
                key={String(s[k])}
                defaultValue={s[k].toFixed(3)}
                onBlur={(e) => {
                  set(k, +e.target.value);
                  e.target.value = s[k].toFixed(3);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") e.currentTarget.blur();
                }}
              />
            </label>
          ))}
        </div>
        {fields([
          ["fadeIn", "Fade in", 0, 10, " s", 0.1],
          ["fadeOut", "Fade out", 0, 10, " s", 0.1],
        ])}
      </>
    );
  }
  if (tab === 4)
    return (
      <>
        {presets({
          Speech: {
            compress: true,
            limiter: true,
            normalize: true,
            threshold: -20,
            ratio: 3,
            target: -16,
          },
          "Gentle mix": {
            compress: true,
            limiter: true,
            normalize: true,
            threshold: -12,
            ratio: 2,
            target: -14,
          },
        })}
        {checks({
          leveler: "Auto level",
          normalize: "Loudness normalization",
        })}
        <Dynamics
          s={s}
          update={update}
          meters={meters}
          options={options}
          configure={configure}
        />
        {s.normalize && fields([["target", "Target", -30, -8, " LUFS"]])}
      </>
    );
  if (tab === 5)
    return (
      <>
        <p>
          {twoStems
            ? "Vocals and one backing track with drums, bass and all other instruments."
            : "Four separate tracks for vocals, drums, bass and other instruments."}
        </p>
        {!ready && (
          <p>
            Separate stems downloads the AI model (about 172 MB) once and caches
            it in your browser. Your audio stays on this device.
          </p>
        )}
      </>
    );
  return (
    <p>
      Choose your format and quality in Export. Download includes all current
      settings.
    </p>
  );
}
export function ExportPanel({
  options: o,
  set,
  save,
  stems,
}: {
  options: Output;
  set: (v: Output) => void;
  save: () => void;
  stems: boolean;
}) {
  const wav = o.format === "WAV";
  return (
    <aside className="panel" id="exportPanel">
      <h3>Export</h3>
      {stems && (
        <small id="exportNote">
          Exports the main track. Use the mixer arrows for individual WAV files.
        </small>
      )}
      <label htmlFor="format">Format</label>
      <select
        id="format"
        value={o.format}
        onChange={(e) =>
          set({
            ...o,
            format: e.target.value === "WAV" ? "WAV" : "MP3",
            bits: e.target.value === "WAV" ? 24 : 320,
          })
        }
      >
        <option>WAV</option>
        <option>MP3</option>
      </select>
      <label htmlFor="quality">Quality</label>
      <select
        id="quality"
        value={o.bits}
        onChange={(e) => set({ ...o, bits: +e.target.value })}
      >
        {(wav ? [16, 24, 32] : [128, 192, 256, 320]).map((v) => (
          <option value={v} key={v}>
            {v}
            {wav ? (v === 32 ? "-bit float" : "-bit") : " kbps"}
          </option>
        ))}
      </select>
      <label htmlFor="rate">Sample rate</label>
      <select
        id="rate"
        value={o.rate}
        onChange={(e) => set({ ...o, rate: +e.target.value })}
      >
        <option value="44100">44.1 kHz</option>
        <option value="48000">48 kHz</option>
      </select>
      <label className="align">
        <input
          type="checkbox"
          checked={o.mono}
          onChange={(e) => set({ ...o, mono: e.target.checked })}
        />{" "}
        Mono
      </label>
      <button id="save" className="btn black" onClick={save}>
        Download
      </button>
    </aside>
  );
}
