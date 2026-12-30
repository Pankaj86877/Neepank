import { joinClips } from "../engine/join";
import { useEffect, useRef, useState } from "react";
import { time, download, type Media } from "../engine/types";
type Open = (audio: AudioBuffer, name: string) => void;
type Clip = Pick<Media, "audio" | "name">;
async function decode(blob: Blob) {
  if (blob.size > 200 * 1024 * 1024)
    throw Error("Choose files under 200 MB each.");
  const audio = await new OfflineAudioContext(2, 1, 44100).decodeAudioData(
    await blob.arrayBuffer(),
  );
  if (
    audio.numberOfChannels > 2 ||
    audio.duration > 1200 ||
    audio.duration < 0.001
  )
    throw Error("Use mono or stereo clips up to 20 minutes.");
  return audio;
}
export function Joiner({
  current,
  open,
}: {
  current: Media | null;
  open: Open;
}) {
  const [clips, set] = useState<Clip[]>(() => (current ? [current] : []));
  const [busy, lock] = useState(false),
    [error, report] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const total = clips.reduce((n, c) => n + c.audio.length, 0);
  async function add(files: File[]) {
    lock(true);
    report("");
    try {
      const pending: Clip[] = [];
      let samples = total;
      for (const file of files) {
        const audio = await decode(file);
        samples += audio.length;
        if (samples > 1200 * 44100)
          throw Error("The joined audio can be up to 20 minutes.");
        pending.push({ name: file.name, audio });
      }
      set([...clips, ...pending]);
    } catch (e) {
      report(e instanceof Error ? e.message : "Could not open this clip.");
    } finally {
      lock(false);
    }
  }
  function join() {
    try {
      const result = new AudioBuffer({
        sampleRate: 44100,
        length: total,
        numberOfChannels: Math.max(
          ...clips.map((c) => c.audio.numberOfChannels),
        ),
      });
      joinClips(
        clips.map((c) => c.audio),
        result,
      );
      open(result, "Joined audio.wav");
    } catch {
      report("Unable to combine these clips. Try shorter files.");
    }
  }
  function swap(i: number, j: number) {
    const next = [...clips];
    [next[i], next[j]] = [next[j], next[i]];
    set(next);
  }
  return (
    <section
      className="panel captureTool"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        if (!busy) void add(Array.from(e.dataTransfer.files));
      }}
    >
      <h1 className="captureToolTitle">Audio Joiner &amp; MP3 Merger</h1>
      <p>
        Add two or more clips, arrange them in order, then open the joined track
        to listen or export.
      </p>
      <input
        hidden
        multiple
        type="file"
        accept="audio/*,.wav,.mp3,.flac,.m4a,.ogg"
        ref={input}
        onChange={(e) => {
          void add(Array.from(e.target.files ?? []));
          e.target.value = "";
        }}
      />
      <div inert={busy}>
        {clips.map(({ audio, name }, i) => (
          <div className="clipRow" key={i}>
            <span>{i + 1}</span>
            <div className="grow">
              <strong>{name}</strong>
              <small>{audio.duration.toFixed(2)} s</small>
            </div>
            <button
              aria-label={"Move clip " + (i + 1) + " up"}
              disabled={i === 0}
              onClick={() => swap(i, i - 1)}
            >
              ↑
            </button>
            <button
              aria-label={"Move clip " + (i + 1) + " down"}
              disabled={i === clips.length - 1}
              onClick={() => swap(i, i + 1)}
            >
              ↓
            </button>
            <button
              aria-label={"Remove clip " + (i + 1)}
              onClick={() => set(clips.filter((_, j) => i !== j))}
            >
              ×
            </button>
          </div>
        ))}
        <div className="row">
          <button className="btn" onClick={() => input.current?.click()}>
            + Add audio files
          </button>
          <button
            className="btn primary"
            disabled={clips.length < 2}
            onClick={join}
          >
            Join &amp; open
          </button>
        </div>
      </div>
      <small role="status">
        {error ||
          (busy
            ? "Reading audio…"
            : clips.length + " clips · " + (total / 44100).toFixed(2) + " s")}
      </small>
    </section>
  );
}
export function Recorder({ open }: { open: Open }) {
  const recorder = useRef<MediaRecorder | null>(null);
  const [phase, change] = useState<"idle" | "waiting" | "recording" | "saving">(
    "idle",
  );
  const [take, save] = useState<Blob>(),
    [url, source] = useState(""),
    [elapsed, tick] = useState(0),
    [error, report] = useState("");
  const mounted = useRef(false);
  const preview = useRef<HTMLAudioElement>(null);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      const r = recorder.current;
      if (r && r.state !== "inactive") r.stop();
      r?.stream.getTracks().forEach((t) => t.stop());
    };
  }, []);
  useEffect(() => {
    if (!take) return;
    const src = URL.createObjectURL(take);
    source(src);
    return () => URL.revokeObjectURL(src);
  }, [take]);
  useEffect(() => {
    if (phase !== "recording") return;
    const start = performance.now();
    const timer = setInterval(() => {
      const t = (performance.now() - start) / 1000;
      tick(t);
      if (t >= 1200 && recorder.current?.state === "recording")
        recorder.current.stop();
    }, 200);
    return () => clearInterval(timer);
  }, [phase]);
  async function start() {
    preview.current?.pause();
    report("");
    change("waiting");
    let stream: MediaStream | undefined;
    try {
      if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder)
        throw Error(
          "Microphone recording requires a supported browser on HTTPS or localhost.",
        );
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!mounted.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      const r = (recorder.current = new MediaRecorder(stream));
      const chunks: Blob[] = [];
      r.ondataavailable = (e) => {
        if (e.data.size) chunks.push(e.data);
      };
      r.onstop = () => {
        r.stream.getTracks().forEach((t) => t.stop());
        if (!mounted.current) return;
        if (chunks.length)
          save(new Blob(chunks, { type: r.mimeType || chunks[0].type }));
        else report("No audio captured. Check your microphone and try again.");
        change("idle");
      };
      r.onerror = () => {
        r.stream.getTracks().forEach((t) => t.stop());
        report("Recording stopped. Check your microphone.");
        change("idle");
      };
      r.start(1000);
      tick(0);
      change("recording");
    } catch (e) {
      stream?.getTracks().forEach((t) => t.stop());
      report(
        e instanceof Error ? e.message : "Could not access the microphone.",
      );
      change("idle");
    }
  }
  async function edit() {
    if (!take) return;
    change("saving");
    try {
      open(await decode(take), "Recording.wav");
    } catch {
      report(
        "Could not decode the recording. You can still save the original.",
      );
      change("idle");
    }
  }
  return (
    <section className="panel captureTool">
      <h1 className="captureToolTitle">Free Online Voice Recorder</h1>
      <p>
        Record up to 20 minutes on this device. Save your take before leaving
        this tool.
      </p>
      <div className="takeClock" data-active={phase === "recording"}>
        {time(elapsed)}
      </div>
      <div className="row">
        {phase === "recording" ? (
          <button
            className="btn primary"
            onClick={() => {
              change("saving");
              recorder.current?.stop();
            }}
          >
            Stop recording
          </button>
        ) : (
          <button
            className="btn primary"
            disabled={phase !== "idle"}
            onClick={start}
          >
            {phase === "waiting"
              ? "Waiting for microphone…"
              : phase === "saving"
                ? "Preparing audio…"
                : take
                  ? "Record new take"
                  : "Start recording"}
          </button>
        )}
      </div>
      {take && phase === "idle" && (
        <>
          <audio ref={preview} src={url} controls />
          <div className="row">
            <button
              className="btn"
              onClick={() =>
                download(
                  take,
                  "Recording." +
                    (take.type.includes("mp4")
                      ? "m4a"
                      : take.type.includes("ogg")
                        ? "ogg"
                        : "webm"),
                )
              }
            >
              Save recording
            </button>
            <button className="btn primary" onClick={edit}>
              Open in editor
            </button>
          </div>
        </>
      )}
      <small role="status">{error}</small>
    </section>
  );
}
