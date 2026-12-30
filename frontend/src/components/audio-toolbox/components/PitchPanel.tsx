"use client";

import { useEffect, useRef, useState } from "react";
import { analyze } from "../engine/analysis";
import { formatSemitones, transposeMusicalKey } from "../engine/pitch";
import { PitchPlayer } from "../engine/pitchPlayer";
import { time } from "../engine/types";
import { Icon } from "./catalog";
import { Wave } from "./Visuals";

interface PitchPanelProps {
  ctx: AudioContext;
  audio: AudioBuffer;
  name: string;
  video: boolean;
  semitones: number;
  tempo: number;
  formant: number;
  resetSignal: number;
  onChangeParams: (next: {
    pitch?: number;
    tempo?: number;
    formant?: number;
  }) => void;
  onChooseFile: () => void;
}

export function PitchPanel({
  ctx,
  audio,
  name,
  video,
  semitones,
  tempo,
  formant,
  resetSignal,
  onChangeParams,
  onChooseFile,
}: PitchPanelProps) {
  const [player] = useState(() => new PitchPlayer(ctx, audio));
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [loop, setLoop] = useState(true);
  const [abMode, setAbMode] = useState<"modified" | "original">("modified");
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [lastFormant, setLastFormant] = useState(100);
  const [analysis, setAnalysis] = useState<{
    done: boolean;
    key: string | null;
    bpm: number | null;
  }>({ done: false, key: null, bpm: null });

  const liveWaveRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    player.onPosition = (sec) => setPosition(sec);
    player.onPlayChange = (isPlaying) => setPlaying(isPlaying);
    return () => {
      player.destroy();
    };
  }, [player]);

  // Reset local Pitch UI playback state when Reset All is triggered in parent
  useEffect(() => {
    if (resetSignal === 0) return;
    queueMicrotask(() => {
      setLoop(true);
      setAbMode("modified");
      setVolume(1);
      setMuted(false);
      setPosition(0);
    });
    player.pause();
    player.seek(0);
  }, [resetSignal, player]);

  // Sync live audio parameters without interrupting playback
  useEffect(() => {
    player.configure({
      semitones,
      tempo,
      formant,
      loop,
      bypass: abMode === "original",
      volume: muted ? 0 : volume,
    });
  }, [player, semitones, tempo, formant, loop, abMode, volume, muted]);

  // Auto-detect original musical key & BPM on track load
  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) setAnalysis({ done: false, key: null, bpm: null });
    });
    const timer = window.setTimeout(() => {
      if (cancelled) return;
      const rate = audio.sampleRate;
      const len = Math.min(60 * rate, audio.length);
      const startIdx = Math.max(0, Math.floor((audio.length - len) / 2));
      const mono = audio.getChannelData(0).slice(startIdx, startIdx + len);
      if (audio.numberOfChannels > 1) {
        const right = audio.getChannelData(1);
        for (let i = 0; i < mono.length; i++) {
          mono[i] = (mono[i] + right[startIdx + i]) * 0.5;
        }
      }
      const res = analyze(mono, rate);
      if (!cancelled) {
        setAnalysis({ done: true, key: res.key, bpm: res.bpm });
      }
    }, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [audio]);

  // Real-time live waveform oscilloscope visualizer
  useEffect(() => {
    let raf = 0;
    const samples = new Float32Array(player.analyser.fftSize);

    const draw = () => {
      const canvas = liveWaveRef.current;
      if (canvas) {
        const container = canvas.parentElement;
        const w = Math.max(
          220,
          Math.min(1800, Math.round((container?.clientWidth || 600) - 24)),
        );
        const h = 82;
        if (canvas.width !== w * 2 || canvas.height !== h * 2) {
          canvas.width = w * 2;
          canvas.height = h * 2;
        }
        const g = canvas.getContext("2d");
        if (g) {
          g.setTransform(2, 0, 0, 2, 0, 0);
          g.clearRect(0, 0, w, h);

          // Center reference line
          g.strokeStyle = "rgba(148, 163, 184, 0.24)";
          g.lineWidth = 1;
          g.beginPath();
          g.moveTo(0, h / 2);
          g.lineTo(w, h / 2);
          g.stroke();

          player.analyser.getFloatTimeDomainData(samples);
          const grad = g.createLinearGradient(0, 0, w, 0);
          if (abMode === "original") {
            grad.addColorStop(0, "#65eeff");
            grad.addColorStop(1, "#4263ff");
          } else {
            grad.addColorStop(0, "#ff92e0");
            grad.addColorStop(0.5, "#9281ff");
            grad.addColorStop(1, "#5bf2c2");
          }

          g.beginPath();
          const step = Math.max(1, Math.floor(samples.length / w));
          for (let x = 0; x < w; x++) {
            const idx = Math.min(samples.length - 1, x * step);
            const v = playing ? samples[idx] : 0;
            const y = h / 2 + Math.max(-0.95, Math.min(0.95, v)) * (h * 0.42);
            if (x === 0) g.moveTo(x, y);
            else g.lineTo(x, y);
          }
          g.lineWidth = 2.2;
          g.strokeStyle = grad;
          g.stroke();
        }
      }
      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [player, playing, abMode]);

  const modifiedKey = analysis.done
    ? transposeMusicalKey(analysis.key, semitones)
    : null;
  const modifiedBpm =
    analysis.done && analysis.bpm ? Math.round(analysis.bpm * tempo) : null;
  const pitchFactor = Math.pow(2, semitones / 12);
  const effectiveDuration = audio.duration / tempo;

  function togglePlay() {
    if (playing) player.pause();
    else player.play();
  }

  function resetPitchControls() {
    onChangeParams({ pitch: 0, tempo: 1, formant: 100 });
    setLastFormant(100);
    setAbMode("modified");
    setLoop(true);
    setMuted(false);
    setVolume(1);
    player.seek(0);
  }

  function toggleFormantPreservation() {
    if (formant > 0) {
      setLastFormant(formant);
      onChangeParams({ formant: 0 });
    } else {
      onChangeParams({ formant: lastFormant > 0 ? lastFormant : 100 });
    }
  }

  return (
    <div id="left" className="pitchWorkspaceCol">
      <div className="panel compactPlayer" id="player">
        <div className="align trackHeader">
          <div className="grow">
            <h3 id="track">{name}</h3>
            <small id="meta">
              {video ? "Audio extracted · " : ""}
              {audio.numberOfChannels === 1 ? "Mono" : "Stereo"} ·{" "}
              {Math.round(audio.sampleRate / 100) / 10} kHz ·{" "}
              {audio.duration.toFixed(2)}s → {effectiveDuration.toFixed(2)}s
            </small>
          </div>
          <button
            className="btn fileAction"
            id="replace"
            onClick={onChooseFile}
          >
            <Icon d="M12 16V3m-5 5 5-5 5 5M4 14v6h16v-6" />
            Choose file
          </button>
        </div>

        {/* Full-track seekable overview waveform */}
        <Wave
          audio={audio}
          position={position}
          onSeek={(sec) => player.seek(sec)}
        />

        {/* Real-time live waveform oscilloscope */}
        <div className="pitchLiveBox">
          <div className="pitchLiveHead">
            <span>Real-Time Waveform</span>
            <small>
              {abMode === "original"
                ? "A: Original Audio"
                : `B: Modified (${formatSemitones(semitones)} · ${tempo.toFixed(2)}× · Formant ${formant}%)`}
            </small>
          </div>
          <canvas
            ref={liveWaveRef}
            className="pitchLiveWave"
            aria-label="Real-time audio waveform visualizer"
          />
        </div>

        {/* Accessible Seek Bar + Play / Loop / A-B / Volume Controls */}
        <div className="pitchSeekRow">
          <span className="mono">{time(position)}</span>
          <input
            type="range"
            min={0}
            max={Math.max(0.01, audio.duration)}
            step={0.01}
            value={Math.min(position, audio.duration)}
            aria-label="Seek audio position"
            onChange={(e) => player.seek(parseFloat(e.target.value))}
          />
          <span className="mono">{time(audio.duration)}</span>
        </div>

        <div className="pitchTransport" id="transport">
          <button
            type="button"
            id="pitch-play"
            className="btn primary"
            onClick={togglePlay}
          >
            <Icon d={playing ? "M8 5v14M16 5v14" : "M6 4v16l13-8z"} />
            {playing ? "Pause" : "Play"}
          </button>

          <button
            type="button"
            id="pitch-loop"
            className={"btn" + (loop ? " active" : "")}
            aria-pressed={loop}
            onClick={() => setLoop((v) => !v)}
            title="Toggle continuous loop playback"
          >
            <Icon d="M17 2l4 4-4 4M3 11V9a4 4 0 0 1 4-4h14M7 22l-4-4 4-4M21 13v2a4 4 0 0 1-4 4H3" />
            {loop ? "Loop: On" : "Loop: Off"}
          </button>

          <div
            className="pitchAB"
            role="group"
            aria-label="A/B audio comparison"
          >
            <button
              type="button"
              id="pitch-ab-a"
              aria-pressed={abMode === "original"}
              onClick={() => setAbMode("original")}
            >
              A · Original
            </button>
            <button
              type="button"
              id="pitch-ab-b"
              aria-pressed={abMode === "modified"}
              onClick={() => setAbMode("modified")}
            >
              B · Modified
            </button>
          </div>

          <div className="pitchVol">
            <button
              type="button"
              className="btn pitchMuteBtn"
              aria-label={muted ? "Unmute audio" : "Mute audio"}
              aria-pressed={muted}
              onClick={() => setMuted((m) => !m)}
            >
              <Icon
                d={
                  muted || volume === 0
                    ? "M11 5L6 9H2v6h4l5 4V5zM23 9l-6 6M17 9l6 6"
                    : "M11 5L6 9H2v6h4l5 4V5zM15.54 8.46a5 5 0 0 1 0 7.07M19.07 4.93a10 10 0 0 1 0 14.14"
                }
              />
            </button>
            <input
              type="range"
              min={0}
              max={1.5}
              step={0.01}
              value={muted ? 0 : volume}
              aria-label="Output volume"
              onChange={(e) => {
                const v = parseFloat(e.target.value);
                setMuted(v === 0);
                setVolume(v);
              }}
            />
            <span className="pitchVolVal">
              {Math.round((muted ? 0 : volume) * 100)}%
            </span>
          </div>
        </div>
      </div>

      {/* Key & BPM Readout + Independent Pitch & Tempo Controls */}
      <div className="panel pitchPanel">
        <div className="pitchHeadRow">
          <h1 className="editorToolTitle">Audio Pitch Changer &amp; Tempo Shifter</h1>
          <button
            type="button"
            id="pitch-reset"
            className="btn"
            onClick={resetPitchControls}
          >
            Reset Pitch &amp; Tempo
          </button>
        </div>

        <div className="pitchMatrix" aria-live="polite">
          <div className="pitchStatCard">
            <span>Original Key</span>
            <strong>
              {analysis.done ? (analysis.key ?? "Unclear") : "Analyzing…"}
            </strong>
          </div>
          <div className="pitchStatCard modified">
            <span>Modified Key</span>
            <strong>
              {analysis.done
                ? modifiedKey
                  ? `${modifiedKey} (${formatSemitones(semitones)})`
                  : semitones === 0
                    ? "Unclear"
                    : formatSemitones(semitones)
                : "Analyzing…"}
            </strong>
          </div>
          <div className="pitchStatCard">
            <span>Original BPM</span>
            <strong>
              {analysis.done
                ? analysis.bpm
                  ? `${analysis.bpm} BPM`
                  : "Unclear"
                : "Analyzing…"}
            </strong>
          </div>
          <div className="pitchStatCard modified">
            <span>Modified BPM</span>
            <strong>
              {analysis.done
                ? modifiedBpm
                  ? `${modifiedBpm} BPM (${Math.round(tempo * 100)}%)`
                  : `${Math.round(tempo * 100)}% speed`
                : "Analyzing…"}
            </strong>
          </div>
        </div>

        <div className="pitchControlsGrid">
          {/* Pitch (-12 to +12 semitones) */}
          <div className="pitchControlBox">
            <div className="pitchControlHead">
              <label htmlFor="pitch-semitones">Pitch Shift</label>
              <div className="pitchControlActions">
                <output className="pitchValBadge">
                  {formatSemitones(semitones)} · ×{pitchFactor.toFixed(2)}
                </output>
                <button
                  type="button"
                  className="btn pitchMiniBtn"
                  onClick={() => onChangeParams({ pitch: 0 })}
                  disabled={semitones === 0}
                >
                  0 st
                </button>
              </div>
            </div>
            <input
              id="pitch-semitones"
              type="range"
              min={-12}
              max={12}
              step={1}
              value={semitones}
              onChange={(e) =>
                onChangeParams({ pitch: parseInt(e.target.value, 10) })
              }
            />
            <div className="pitchNudgeRow">
              <button
                type="button"
                className="btn"
                onClick={() =>
                  onChangeParams({ pitch: Math.max(-12, semitones - 1) })
                }
                disabled={semitones <= -12}
              >
                −1 st
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => onChangeParams({ pitch: -12 })}
              >
                −1 Oct
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => onChangeParams({ pitch: 0 })}
              >
                Original (0)
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => onChangeParams({ pitch: 12 })}
              >
                +1 Oct
              </button>
              <button
                type="button"
                className="btn"
                onClick={() =>
                  onChangeParams({ pitch: Math.min(12, semitones + 1) })
                }
                disabled={semitones >= 12}
              >
                +1 st
              </button>
            </div>
          </div>

          {/* Tempo (0.50x to 2.00x) */}
          <div className="pitchControlBox">
            <div className="pitchControlHead">
              <label htmlFor="pitch-tempo">Tempo / Speed</label>
              <div className="pitchControlActions">
                <output className="pitchValBadge">
                  {tempo.toFixed(2)}× ({Math.round(tempo * 100)}%)
                </output>
                <button
                  type="button"
                  className="btn pitchMiniBtn"
                  onClick={() => onChangeParams({ tempo: 1 })}
                  disabled={Math.abs(tempo - 1) < 0.001}
                >
                  1.00×
                </button>
              </div>
            </div>
            <input
              id="pitch-tempo"
              type="range"
              min={0.5}
              max={2.0}
              step={0.01}
              value={tempo}
              onChange={(e) =>
                onChangeParams({ tempo: parseFloat(e.target.value) })
              }
            />
            <div className="pitchNudgeRow">
              {[0.5, 0.75, 1.0, 1.25, 1.5, 2.0].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  className={
                    "btn" + (Math.abs(tempo - preset) < 0.005 ? " active" : "")
                  }
                  onClick={() => onChangeParams({ tempo: preset })}
                >
                  {preset.toFixed(2)}×
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Formant Preservation (Spectral Envelope Separation) */}
        <div className="pitchFormantBar">
          <div className="pitchFormantTop">
            <div className="pitchFormantLabel">
              <button
                type="button"
                id="pitch-formant-toggle"
                className={"btn pitchTogglePill" + (formant > 0 ? " active" : "")}
                aria-pressed={formant > 0}
                onClick={toggleFormantPreservation}
              >
                Formant Preservation: {formant > 0 ? "On" : "Off"}
              </button>
              <small>
                Separates vocal tract spectral envelope to prevent chipmunk/deep distortion
              </small>
            </div>
            <output className="pitchValBadge">{formant}%</output>
          </div>
          <input
            id="pitch-formant"
            type="range"
            min={0}
            max={100}
            step={5}
            value={formant}
            aria-label="Formant preservation strength"
            onChange={(e) => {
              const val = parseInt(e.target.value, 10);
              if (val > 0) setLastFormant(val);
              onChangeParams({ formant: val });
            }}
          />
        </div>

        <small className="pitchHint">
          Uses a polyphonic identity-phase-locked phase vocoder with cepstral spectral envelope separation — shifting pitch never changes speed, and changing tempo never alters pitch. Supports MP3, WAV, M4A, FLAC &amp; OGG locally with WAV/MP3 export.
        </small>
      </div>
    </div>
  );
}
