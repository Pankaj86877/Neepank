import { useState, useRef } from "react";
import Link from "next/link";
import { ToolArt, toolColor } from "./ToolArt";
import type { CSSProperties } from "react";
import { Icon, items, cards } from "./catalog";
import { time } from "../engine/types";
export function Dashboard({
  choose,
  select,
}: {
  choose: (i: number) => void;
  select: (i: number) => void;
}) {
  const ref = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false),
    [t, seek] = useState(0),
    [duration, setDuration] = useState(8.12);
  return (
    <div className="dashGrid">
      <section className="toolBoard">
        <div className="row boardHeading">
          <div className="grow">
            <h1>Audio Toolbox</h1>
            <p>Pick a tool to try it with demo audio.</p>
          </div>
          <button
            id="open"
            className="btn fileAction"
            onClick={() => choose(0)}
          >
            <Icon d="M12 16V3m-5 5 5-5 5 5M4 14v6h16v-6" />
            Choose file
          </button>
        </div>
        <div className="toolGrid">
          {[0, 6, 3, 1, 7, 2, 4, 8, 5, 10].map((id) => {
            const [, title, , , description] = cards.find(([i]) => i === id)!;
            return (
              <button
                key={id}
                className="toolCard"
                title={description || items[id][2]}
                style={
                  {
                    "--glow": toolColor(id),
                    "--delay": `-${id * 0.63}s`,
                  } as CSSProperties
                }
                onClick={() => select(id)}
              >
                <ToolArt id={id} />
                <span>{title}</span>
              </button>
            );
          })}
        </div>
      </section>
      <aside className="rightRail">
        <section className="demoPlayer">
          <div className="cover">
            <div className={"record" + (playing ? " spinning" : "")}>
              <i />
            </div>
          </div>
          <div className="demoContent">
            <h3>Voice demo</h3>
            <small>Sample recording · MP3</small>
            <audio
              ref={ref}
              preload="none"
              src="/audio-assets/demo.mp3"
              onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              onTimeUpdate={(e) => seek(e.currentTarget.currentTime)}
            />
            <input
              type="range"
              min={0}
              max={duration}
              step=".01"
              value={t}
              aria-label="Seek demo"
              onChange={(e) => {
                if (ref.current) ref.current.currentTime = +e.target.value;
                seek(+e.target.value);
              }}
            />
            <div className="align">
              <small>{time(t)}</small>
              <span className="grow" />
              <small>{time(duration)}</small>
            </div>
            <div className="previewActions">
              <button
                aria-label="Restart demo"
                onClick={() => {
                  if (ref.current) ref.current.currentTime = 0;
                  seek(0);
                }}
              >
                <Icon d="M4 5v14M20 5v14L8 12z" />
              </button>
              <button
                className="listen"
                aria-label={playing ? "Pause demo" : "Play demo"}
                onClick={() => {
                  const a = ref.current;
                  if (a) a.paused ? void a.play() : a.pause();
                }}
              >
                <Icon d={playing ? "M8 5v14M16 5v14" : "M6 4v16l13-8z"} />
              </button>
              <button onClick={() => select(1)} aria-label="Edit demo">
                <Icon d={items[2][4]} />
              </button>
            </div>
            <button id="demo" className="btn" onClick={() => select(1)}>
              Open dashboard <Icon d="M4 12h16m-7-7 7 7-7 7" />
            </button>
          </div>
        </section>
        <section className="formats">
          <h3>File formats</h3>
          {[
            ["Audio", "MP3, WAV, FLAC, M4A, OGG"],
            ["Video", "MP4, MOV, WebM"],
            ["Export", "WAV or MP3"],
          ].map(([title, v], i) => (
            <div className="align" key={title}>
              <span className="railIcon">
                <Icon d={items[[5, 6, 0][i]][4]} />
              </span>
              <div>
                <strong>{title}</strong>
                <small>{v}</small>
              </div>
            </div>
          ))}
          <small>Up to 200 MB · 20 minutes per file</small>
        </section>
        <section className="audioDashboardLinks" aria-label="Direct audio tool links">
          <h3>Quick links</h3>
          <nav className="audioQuickLinksNav">
            <Link href="/audio-toolbox/video-to-audio">Video to Audio Converter</Link>
            <Link href="/audio-toolbox/cutter">MP3 Cutter &amp; Audio Trimmer</Link>
            <Link href="/audio-toolbox/joiner">Audio Joiner &amp; MP3 Merger</Link>
            <Link href="/audio-toolbox/audio-converter">Audio Converter</Link>
            <Link href="/audio-toolbox/recorder">Online Voice Recorder</Link>
            <Link href="/audio-toolbox/key-bpm-finder">Key &amp; BPM Finder</Link>
            <Link href="/audio-toolbox/pitch">Pitch &amp; Tempo Shifter</Link>
            <Link href="/audio-toolbox/equalizer">10-Band Audio Equalizer</Link>
            <Link href="/audio-toolbox/noise-reduction">Noise Reduction</Link>
            <Link href="/audio-toolbox/audio-enhancer">Audio Enhancer</Link>
            <Link href="/audio-toolbox/compressor-limiter">Compressor &amp; Limiter</Link>
            <Link href="/audio-toolbox/loudness-normalizer">Loudness Normalizer</Link>
            <Link href="/audio-toolbox/ai-stem-splitter">
              AI Stem Splitter &amp; Vocal Remover
            </Link>
          </nav>
        </section>
      </aside>
    </div>
  );
}
