import { useEffect, useRef, useState } from "react";
import { Player, type Mode } from "../engine/player";
import {
  download,
  initial,
  time,
  type Job,
  type Media,
  type Meters,
  type Output,
  type RequestData,
  type Result,
  type Settings,
  type Track,
} from "../engine/types";
import { cards, items, Icon, lanes, vocalMusicLanes } from "./catalog";
import { AUDIO_TOOL_BY_ID } from "../audioMeta";
import { AUDIO_TOOL_SEO_DATA } from "../audioToolSeoData";
import { Controls, ExportPanel } from "./Controls";
import { Wave } from "./Visuals";
import { Finder } from "./Finder";
import { Mixer } from "./Mixer";
import { PitchPanel } from "./PitchPanel";

const DEFAULT_AUDIO_MODEL_URL =
  process.env.NEXT_PUBLIC_AUDIO_MODEL_URL ||
  "https://shtaaglqfs6smsgd.public.blob.vercel-storage.com/model.onnx";

function editorTab(i: number) {
  return i === 7 ? 1 : i === 8 ? 4 : i;
}
function previewMode(tab: number): Mode {
  return tab === 1 || tab === 4 ? "Live" : tab === 2 ? "Live EQ" : "Original";
}
type Props = {
  action: React.RefObject<((i: number) => void) | null>;
  active: number;
  notify: (i: number) => void;
  lock: (busy: boolean) => void;
  onSplittingChange?: (splitting: boolean) => void;
  cancelGuardRef?: React.RefObject<((onConfirm: () => void) => void) | null>;
  ctx: AudioContext;
  media: Media;
  change: (i: number) => void;
  close: () => void;
};
export default function Editor({
  ctx,
  media,
  change,
  close,
  action,
  active,
  notify,
  lock,
  onSplittingChange,
  cancelGuardRef,
}: Props) {
  const { audio, video, name } = media;
  const filename = name.replace(/\.[^.]+$/, "");
  const [player] = useState(() => new Player(ctx, audio));
  const [tab, setTab] = useState(editorTab(media.tab));
  const [s, set] = useState<Settings>(() => ({
    ...initial(audio.duration),
    ...(media.tab === 7
      ? { noise: 50 }
      : media.tab === 8
        ? { normalize: true, limiter: true }
        : {}),
  }));
  const [dirty, mark] = useState(media.tab === 7 || media.tab === 8);
  const [output, rendered] = useState<AudioBuffer | null>(null);
  const [options, configure] = useState<Output>({
    format: video ? "MP3" : "WAV",
    bits: video ? 320 : 24,
    rate: 44100,
    mono: false,
  });
  const [mode, setMode] = useState<Mode>(previewMode(tab));
  const [twoStems, setTwoStems] = useState(false);
  const [tracks, store] = useState<Track[]>([]);
  const [meters, setMeters] = useState<Meters>();
  const [stats, measure] = useState(""),
    [info, message] = useState(""),
    [progress, report] = useState<number | null>(null),
    [jobType, setJobType] = useState<Job | null>(null),
    [cancelDialogOpen, setCancelDialogOpen] = useState(false),
    [retryJob, setRetryJob] = useState<Job | null>(null);
  const [, refresh] = useState(0),
    [halt, stopMixer] = useState(0),
    [pitchResetSignal, setPitchResetSignal] = useState(0);
  const worker = useRef<Worker | null>(null);
  const pendingActionRef = useRef<(() => void) | null>(null);
  const busy = jobType !== null;
  const isSplitting = busy && jobType === "split";
  const openCancelConfirm = (onConfirm: () => void) => {
    pendingActionRef.current = onConfirm;
    setCancelDialogOpen(true);
  };
  useEffect(() => {
    player.analyser.connect(ctx.destination);
    player.onFinish = () => refresh((t) => t + 1);
    const poll = setInterval(() => {
      if (player.source) refresh((t) => t + 1);
    }, 70);
    return () => {
      clearInterval(poll);
      worker.current?.terminate();
      player.pause();
      player.analyser.disconnect();
    };
  }, [player, ctx]);
  useEffect(() => {
    if (mode === "Live") player.prepareLive();
    player.configure(s);
    player.setTrim(
      tab === 3 && mode !== "Processed" ? [s.start, s.end] : undefined,
    );
    player.switch(mode, output, s.start);
    refresh((t) => t + 1);
  }, [player, mode, output, s, tab]);
  function update(patch: Partial<Settings>) {
    const trimming = patch.start !== undefined || patch.end !== undefined;
    if (trimming) {
      player.pause();
      store([]);
    }
    if (mode === "Processed") player.switch("Original", null, s.start);
    if (trimming) player.seek(patch.start ?? s.start);
    set({ ...s, ...patch });
    mark(true);
    setMode(previewMode(tab));
    rendered(null);
    measure("");
    message("");
  }
  function reset() {
    player.pause();
    player.switch("Original", null, 0);
    player.seek(0);
    set(initial(audio.duration));
    setMode(previewMode(tab));
    store([]);
    mark(false);
    measure("");
    message("");
    rendered(null);
    stopMixer((x) => x + 1);
    setPitchResetSignal((x) => x + 1);
  }
  useEffect(() => {
    lock(busy);
    onSplittingChange?.(isSplitting);
    return () => {
      lock(false);
      onSplittingChange?.(false);
    };
  }, [busy, isSplitting, lock, onSplittingChange]);
  useEffect(() => {
    if (!cancelGuardRef) return;
    cancelGuardRef.current = (onConfirm: () => void) => {
      if (!isSplitting) {
        onConfirm();
        return;
      }
      pendingActionRef.current = onConfirm;
      setCancelDialogOpen(true);
    };
    return () => {
      cancelGuardRef.current = null;
    };
  }, [cancelGuardRef, isSplitting]);
  useEffect(() => {
    if (!isSplitting) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [isSplitting]);
  useEffect(() => {
    action.current = select;
    return () => {
      action.current = null;
    };
  });
  useEffect(() => {
    if (active === 11 || active === 12) {
      player.pause();
      stopMixer((x) => x + 1);
    }
  }, [active, player]);
  function select(index: number) {
    if (worker.current) return;
    notify(index);
    const i = editorTab(index);
    if (index === 7 || index === 8) {
      update(
        index === 7
          ? { noise: s.noise || 50 }
          : { normalize: true, limiter: true },
      );
      setMode(previewMode(i));
    }
    if (i === tab) return;
    if (i === 10 || tab === 10) {
      player.pause();
    }
    setTab(i);
    setMode(
      i === 4 || i === 1
        ? "Live"
        : i === 2
          ? "Live EQ"
          : mode === "Live" || mode === "Live EQ" || index >= 7
            ? "Original"
            : mode,
    );
    message("");
    scrollTo(0, 0);
  }
  function end(msg = "", failedJob: Job | null = null) {
    worker.current?.terminate();
    worker.current = null;
    report(null);
    setJobType(null);
    setCancelDialogOpen(false);
    pendingActionRef.current = null;
    message(msg);
    setRetryJob(failedJob);
  }
  function confirmCancelSeparation() {
    const nextAction = pendingActionRef.current;
    end("Separation cancelled.");
    nextAction?.();
  }
  function keepProcessing() {
    pendingActionRef.current = null;
    setCancelDialogOpen(false);
  }
  function run(job: Job, source = output) {
    if (worker.current) return;
    if (job === "save" && dirty && !source) {
      run("apply", null);
      return;
    }
    execute(job, source, false);
  }
  function execute(job: Job, source: AudioBuffer | null, alsoSave: boolean) {
    player.pause();
    stopMixer((x) => x + 1);
    setRetryJob(null);
    setJobType(job);
    message(job === "split" ? "Separating audio stems..." : "Working locally…");
    report(job === "split" ? null : 0);
    try {
      const processed = job === "save" && source;
      const b = processed || audio;
      const a = processed ? 0 : Math.round(s.start * 44100),
        z = processed ? b.length : Math.round(s.end * 44100);
      if (z <= a) throw Error("Choose a longer selection.");
      const ch = Array.from({ length: b.numberOfChannels }, (_, i) =>
        b.getChannelData(i).slice(a, z),
      );
      if (job === "apply")
        for (const x of ch)
          for (const k of ["fadeIn", "fadeOut"] as const) {
            const n = Math.min(
              Math.round(s[k] * 44100),
              Math.floor(x.length / 2),
            );
            for (let j = 0; j < n; j++)
              x[k === "fadeIn" ? j : x.length - j - 1] *= j / n;
          }
      const pending: Track[] = [];
      const w = new Worker("/audio-assets/processor.js");
      worker.current = w;
      w.onerror = (e) =>
        end(
          e.message || "Processing failed. Try a shorter clip.",
          job === "split" ? "split" : null,
        );
      w.onmessage = ({ data: d }: MessageEvent<Result>) => {
        if (worker.current !== w) return;
        try {
          if ("error" in d) return end(d.error, job === "split" ? "split" : null);
          if ("message" in d) {
            const isIndeterminateMsg =
              typeof d.message === "string" &&
              d.message.includes("MB received");
            const validPct =
              !isIndeterminateMsg &&
              typeof d.p === "number" &&
              Number.isFinite(d.p)
                ? Math.max(0, Math.min(100, d.p))
                : null;
            report(validPct);
            message(d.message);
            return;
          }
          if ("name" in d) {
            const buf = ctx.createBuffer(2, d.left.length, 44100);
            buf.copyToChannel(d.left as Float32Array<ArrayBuffer>, 0);
            buf.copyToChannel(d.right as Float32Array<ArrayBuffer>, 1);
            pending.push({ name: d.name, blob: d.blob, audio: buf });
            return;
          }
          if ("done" in d) {
            store(pending);
            end();
            return;
          }
          if ("file" in d) {
            download(
              d.file,
              filename + "-neepank." + options.format.toLowerCase(),
            );
            end("Export ready.");
            return;
          }
          const buf = ctx.createBuffer(d.ch.length, d.ch[0].length, 44100);
          d.ch.forEach((x, i) => buf.copyToChannel(x as Float32Array<ArrayBuffer>, i));
          setMeters(d.stats);
          measure(
            d.stats.lufs.toFixed(1) +
              " LUFS · " +
              d.stats.peak.toFixed(1) +
              " dBFS peak" +
              (d.stats.peak > 0
                ? " · Enable the limiter to prevent clipping."
                : ""),
          );
          player.switch("Processed", buf, s.start);
          player.buffer = buf;
          player.seek(0);
          rendered(buf);
          setMode("Processed");
          mark(false);
          end();
          if (alsoSave) execute("save", buf, false);
        } catch (e) {
          end(e instanceof Error ? e.message : "Processing failed.");
        }
      };
      const request: RequestData = {
        job,
        s,
        ch,
        modelUrl: DEFAULT_AUDIO_MODEL_URL,
        ...options,
      };
      w.postMessage(
        request,
        ch.map((x) => x.buffer),
      );
    } catch (e) {
      end(e instanceof Error ? e.message : "Cannot process this file.");
    }
  }
  function togglePlayback() {
    stopMixer((x) => x + 1);
    if (player.source) player.pause();
    else player.play();
    refresh((t) => t + 1);
  }
  const preview = mode === "Processed" && output ? output : audio;
  const visibleLanes = twoStems ? vocalMusicLanes : lanes;
  const ready = visibleLanes.every(([key]) =>
    tracks.some((t) => t.name === key),
  );
  const transport = (
    <div className={tab === 4 ? "dynTransport" : "row"} id="transport">
      <button
        id="play"
        className={tab === 4 ? "btn primary" : "btn black"}
        onClick={togglePlayback}
      >
        {player.source ? "Pause" : "Play"}
      </button>
      <span id="time">
        {time(player.now())} / {time(preview.duration)}
      </span>
      <span className="grow" />
      {(["Original", tab === 2 ? "Live EQ" : "Live", "Processed"] as const).map(
        (v, i) => (
          <button
            key={v}
            id={["dry", "live", "wet"][i]}
            aria-pressed={mode === v}
            hidden={i === 1 && previewMode(tab) === "Original"}
            className={"btn" + (mode === v ? " active" : "")}
            disabled={v === "Processed" && !output}
            onClick={() => setMode(v)}
          >
            {v}
          </button>
        ),
      )}
    </div>
  );
  const pct =
    typeof progress === "number" && Number.isFinite(progress)
      ? Math.max(0, Math.min(100, Math.round(progress)))
      : null;
  const ringRadius = 46;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset =
    pct !== null ? ringCircumference * (1 - pct / 100) : ringCircumference * 0.72;

  return (
    <section id="edit" className={isSplitting ? "isSplitting" : undefined}>
      <div
        className={"stemWorkWrap" + (isSplitting ? " stemBlurred" : "")}
        inert={busy && !isSplitting}
        aria-busy={isSplitting}
      >
        <div className="row">
          <button id="back" onClick={close}>
            ← Dashboard
          </button>
          <span className="grow" />
          <button id="reset" onClick={reset}>
            Reset all
          </button>
        </div>
        <div id="workspace">
          {tab === 10 ? (
            <PitchPanel
              ctx={ctx}
              audio={audio}
              name={name}
              video={video}
              semitones={s.pitch}
              tempo={s.tempo}
              formant={s.formant}
              resetSignal={pitchResetSignal}
              onChangeParams={(patch) => set((prev) => ({ ...prev, ...patch }))}
              onChooseFile={() => change(10)}
            />
          ) : (
            <div id="left">
              <div className="panel compactPlayer" id="player">
              <div className="align trackHeader">
                <div className="grow">
                  <h3 id="track">{name}</h3>
                  <small id="meta">
                    {video ? "Audio extracted · " : ""}
                    {audio.numberOfChannels === 1 ? "Mono" : "Stereo"} · 44.1
                    kHz workspace · {audio.duration.toFixed(2)} seconds
                  </small>
                </div>
                <button
                  className="btn fileAction"
                  id="replace"
                  onClick={() => change(active)}
                >
                  <Icon d="M12 16V3m-5 5 5-5 5 5M4 14v6h16v-6" />
                  {active === 6 ? "Choose video" : "Choose file"}
                </button>
              </div>
              <Wave
                audio={tab === 3 ? audio : preview}
                start={tab === 3 || preview === audio ? s.start : 0}
                end={tab === 3 || preview === audio ? s.end : preview.duration}
                onTrim={
                  tab === 3 ? (edge, t) => update({ [edge]: t }) : undefined
                }
                position={
                  player.now() +
                  (tab === 3 && mode === "Processed" ? s.start : 0)
                }
                onSeek={(t) => {
                  player.seek(
                    tab === 3 && mode === "Processed" ? t - s.start : t,
                  );
                  refresh((t) => t + 1);
                }}
              />
              {tab !== 4 && transport}
            </div>
            <div className="panel">
              <div id="controls">
                <h1 className="editorToolTitle">
                  {active === 5
                    ? "Free AI Stem Splitter & Vocal Remover Online"
                    : AUDIO_TOOL_SEO_DATA[
                        AUDIO_TOOL_BY_ID.get(active)?.slug ?? ""
                      ]?.h1 ||
                      cards.find(([i]) => i === active)?.[1] ||
                      items[tab][0]}
                </h1>
                {tab === 4 && transport}
                {tab === 5 && (
                  <div
                    className="stemChoice"
                    role="group"
                    aria-label="Stem layout"
                  >
                    <button
                      aria-pressed={!twoStems}
                      onClick={() => setTwoStems(false)}
                    >
                      4 stems
                    </button>
                    <button
                      aria-pressed={twoStems}
                      onClick={() => setTwoStems(true)}
                    >
                      Vocals + Music
                    </button>
                  </div>
                )}
                {tab === 9 ? (
                  <Finder audio={audio} start={s.start} end={s.end} />
                ) : (
                  <Controls
                    tab={tab}
                    video={video}
                    s={s}
                    update={update}
                    player={player}
                    trim={() => select(3)}
                    ready={ready}
                    twoStems={twoStems}
                    meters={
                      mode === "Live"
                        ? player.liveMeters
                        : mode === "Processed"
                          ? meters
                          : undefined
                    }
                    options={options}
                    configure={configure}
                  />
                )}
              </div>
              {tab === 5 ? (
                <Mixer
                  key={visibleLanes.length}
                  lanes={visibleLanes}
                  ready={ready}
                  ctx={ctx}
                  name={filename}
                  tracks={tracks}
                  duration={tracks[0]?.audio.duration || s.end - s.start}
                  halt={halt}
                  onPlay={() => {
                    player.pause();
                    refresh((t) => t + 1);
                  }}
                />
              ) : (
                <div id="stems" hidden />
              )}
              <div className="row">
                {tab !== 9 &&
                  tab !== 0 &&
                  tab !== 6 &&
                  !(tab === 5 && ready) && (
                    <button
                      id="apply"
                      className="btn primary"
                      onClick={() => run(tab === 5 ? "split" : "apply")}
                    >
                      {tab === 5 ? "Separate stems" : "Apply changes"}
                    </button>
                  )}
                <small id="stats">{stats}</small>
              </div>
            </div>
          </div>
          )}
          <ExportPanel
            options={options}
            set={configure}
            stems={tab === 5}
            save={() =>
              tab === 10
                ? execute("pitch", null, false)
                : dirty
                  ? execute("apply", null, true)
                  : run("save")
            }
          />
        </div>
      </div>
      {isSplitting && (
        <div
          className="stemOverlay"
          role="status"
          aria-live="polite"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              openCancelConfirm(() => {});
            }
          }}
        >
          <div className="stemOverlayCard">
            <div
              className={"stemRingWrap" + (pct === null ? " indeterminate" : "")}
            >
              <svg viewBox="0 0 112 112" aria-hidden="true">
                <circle
                  className="stemRingTrack"
                  cx="56"
                  cy="56"
                  r={ringRadius}
                />
                <circle
                  className="stemRingBar"
                  cx="56"
                  cy="56"
                  r={ringRadius}
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                />
              </svg>
              {pct !== null && (
                <span className="stemRingPct">{pct}%</span>
              )}
            </div>
            <p className="stemOverlayLabel">Separating audio stems...</p>
            {info && info !== "Separating audio stems..." && (
              <p className="stemOverlaySub">{info}</p>
            )}
            <button
              type="button"
              className="stemOverlayCancel"
              onClick={() => openCancelConfirm(() => {})}
            >
              Cancel separation
            </button>
          </div>
        </div>
      )}
      {cancelDialogOpen && (
        <div
          className="stemConfirmBackdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="stemCancelTitle"
          aria-describedby="stemCancelMsg"
        >
          <div className="stemConfirmCard">
            <h2 id="stemCancelTitle">Cancel Stem Separation?</h2>
            <p id="stemCancelMsg">
              Audio separation is currently in progress. Cancelling will discard
              your current processing progress. Are you sure you want to
              continue?
            </p>
            <div className="stemConfirmActions">
              <button
                type="button"
                className="btn"
                onClick={keepProcessing}
                autoFocus
              >
                Keep Processing
              </button>
              <button
                type="button"
                className="btn stemCancelDanger"
                onClick={confirmCancelSeparation}
              >
                Cancel Separation
              </button>
            </div>
          </div>
        </div>
      )}
      {(info || (busy && !isSplitting)) && !isSplitting && (
        <div className="workStatus" role="status">
          <div id="msg">{info}</div>
          {busy && !isSplitting && (
            <>
              <progress value={progress ?? 0} max={100} />
              <button id="cancel" onClick={() => end("Processing cancelled.")}>
                Cancel processing
              </button>
            </>
          )}
          {!busy && retryJob && (
            <div className="workStatusActions">
              <button
                type="button"
                className="btn primary"
                onClick={() => run(retryJob)}
              >
                Retry download
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => end("")}
              >
                Dismiss
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
