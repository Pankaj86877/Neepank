import {
  useEffect,
  useState,
  useRef,
  useCallback,
  type CSSProperties,
} from "react";
import { download, time, type Track } from "../engine/types";
import { Icon } from "./catalog";
import { Wave } from "./Visuals";

const clock = (t: number) => time(t) + "." + Math.floor((t * 10) % 10);
type Voice = { src: AudioBufferSourceNode; gain: GainNode };
export function Mixer({
  ctx,
  lanes,
  ready,
  tracks,
  name,
  duration,
  onPlay,
  halt,
}: {
  ctx: AudioContext;
  lanes: string[][];
  ready: boolean;
  tracks: Track[];
  name: string;
  duration: number;
  onPlay: () => void;
  halt: number;
}) {
  const clean = () =>
    lanes.map(() => ({
      volume: 100,
      mute: false,
      solo: false,
    }));
  const [mix, setMix] = useState(clean),
    [position, move] = useState(0),
    [playing, setPlaying] = useState(false);
  const nodes = useRef<Voice[]>([]),
    origin = useRef(0);
  const stop = useCallback(() => {
    for (const { src, gain } of nodes.current) {
      src.stop();
      src.disconnect();
      gain.disconnect();
    }
    nodes.current = [];
  }, []);
  useEffect(() => {
    stop();
    setPlaying(false);
    return stop;
  }, [stop, halt]);
  const level = (i: number) =>
    mix[i].mute || (!mix[i].solo && mix.some((t) => t.solo))
      ? 0
      : mix[i].volume / 100;
  useEffect(() => {
    nodes.current.forEach(({ gain }, i) =>
      gain.gain.setTargetAtTime(level(i), ctx.currentTime, 0.008),
    );
  }, [mix, ctx]);
  function start(offset: number) {
    if (!ready) return;
    stop();
    onPlay();
    void ctx.resume();
    const when = ctx.currentTime + 0.045;
    origin.current = when - offset;
    nodes.current = lanes.map(([key], i) => {
      const src = ctx.createBufferSource(),
        gain = ctx.createGain();
      src.buffer = tracks.find((t) => t.name === key)!.audio;
      gain.gain.value = level(i);
      src.connect(gain).connect(ctx.destination);
      src.start(when, offset);
      return { src, gain };
    });
    setPlaying(true);
  }
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      const t = ctx.currentTime - origin.current;
      if (t >= duration) {
        stop();
        setPlaying(false);
        move(0);
      } else move(Math.max(0, t));
    }, 32);
    return () => clearInterval(timer);
  }, [playing, ctx, duration, stop]);
  function seek(t: number) {
    if (!ready) return;
    const x = Math.max(0, Math.min(t, duration - 0.0001));
    move(x);
    if (playing) start(x);
  }
  return (
    <div id="stems">
      <div className="mixbar">
        <button
          disabled={!ready}
          aria-label="Return to start"
          onClick={() => seek(0)}
        >
          <Icon d="M5 5v14M19 5 8 12l11 7z" />
        </button>
        <button
          id="mixPlay"
          disabled={!ready}
          onClick={() => {
            if (playing) {
              stop();
              setPlaying(false);
            } else start(position);
          }}
        >
          {playing ? "Pause stems" : "Play stems"}
        </button>
        <span id="counter">
          {clock(position)} / {clock(duration)}
        </span>
        <span className="grow" />
        <button disabled={!ready} onClick={() => setMix(clean())}>
          Reset mix
        </button>
      </div>
      <div id="desk">
        <div className="lane topLane">
          <small>TRACKS</small>
          <div
            id="scale"
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              seek((duration * (e.clientX - r.left)) / r.width);
            }}
          >
            {[0, 1, 2, 3, 4].map((j) => (
              <span key={j}>{clock((j * duration) / 4)}</span>
            ))}
          </div>
        </div>
        <div id="cursorArea">
          <div
            id="needle"
            style={{ left: (100 * position) / duration + "%" }}
          />
        </div>
        {lanes.map(([key, title, color, path], i) => {
          const track = tracks.find((t) => t.name === key),
            setting = mix[i];
          const patch = (v: Partial<typeof setting>) =>
            setMix((m) => m.map((x, j) => (j === i ? { ...x, ...v } : x)));
          return (
            <div
              key={key}
              id={"lane-" + key}
              className={"lane" + (level(i) ? "" : " quiet")}
              style={{ "--tone": color } as CSSProperties}
            >
              <div className="channel">
                <strong>
                  <Icon d={path} />
                  {title}
                </strong>
                <div className="rack">
                  {(["mute", "solo"] as const).map((k) => (
                    <button
                      key={k}
                      className={k}
                      disabled={!ready}
                      aria-label={k + " " + title}
                      aria-pressed={setting[k]}
                      onClick={() => patch({ [k]: !setting[k] })}
                    >
                      {k === "mute" ? "M" : "S"}
                    </button>
                  ))}
                  <input
                    type="range"
                    aria-label={title + " volume"}
                    disabled={!ready}
                    value={setting.volume}
                    onChange={(e) => patch({ volume: +e.target.value })}
                  />
                  <button
                    className="stemDL"
                    aria-label={"Download " + title + " WAV"}
                    disabled={!track}
                    onClick={() =>
                      track &&
                      download(
                        track.blob,
                        name + "-" + title.replaceAll(" ", "-") + ".wav",
                      )
                    }
                  >
                    <Icon d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5" />
                  </button>
                </div>
              </div>
              <div className="clip">
                {track ? (
                  <Wave
                    audio={track.audio}
                    tone={color}
                    position={position}
                    onSeek={seek}
                  />
                ) : (
                  <span>Awaiting separation</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <small className="mixhint">
        {ready
          ? "M mutes a track. S plays it solo. Each arrow downloads the original stem as WAV."
          : "Separate once, then switch between both layouts without running the AI again."}
      </small>
    </div>
  );
}
