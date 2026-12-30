"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { NeepankCoverBanner } from "./NeepankCoverBanner";
import { trackEvent } from "@/lib/analytics";

const TOOLBOXES = [
  { id: "neepank", name: "Neepank Toolbox", path: "/neepank-toolbox" },
  { id: "sarkari", name: "Sarkari Toolbox", path: "/sarkari-toolbox" },
  { id: "audio", name: "Audio Toolbox", path: "/audio-toolbox" },
  { id: "social", name: "Social Media Toolbox", path: "/social-media-toolbox" },
] as const;
type Toolbox = (typeof TOOLBOXES)[number]["id"];
type Specialty = Exclude<Toolbox, "neepank">;

const CONTENT = {
  sarkari: {
    heading: "Sarkari",
    description: "Mock tests, typing and exam prep.",
    cta: "Open toolbox",
    path: "/sarkari-toolbox",
    slides: [
      { name: "Typing practice", path: "/sarkari-toolbox/typing-test", demo: "typing" },
      { name: "Mock tests", path: "/sarkari-toolbox/exam-practice", demo: "mock" },
      { name: "Photo & signature", path: "/sarkari-toolbox/photo-signature", demo: "photo" },
      { name: "Sarkari job updates", path: "/sarkari-toolbox/updates", demo: "updates" },
    ],
  },
  audio: {
    heading: "Audio",
    description: "Split, enhance and convert audio.",
    cta: "Open toolbox",
    path: "/audio-toolbox",
    slides: [
      { name: "AI Stem Splitter", path: "/audio-toolbox/ai-stem-splitter", demo: "stems" },
      { name: "Noise Reduction", path: "/audio-toolbox/noise-reduction", demo: "noise" },
      { name: "10-band Equalizer", path: "/audio-toolbox/equalizer", demo: "eq" },
      { name: "Pitch & Tempo", path: "/audio-toolbox/pitch", demo: "pitch" },
      { name: "Audio Converter", path: "/audio-toolbox/audio-converter", demo: "convert" },
    ],
  },
  social: {
    heading: "Social Media",
    description: "Record. Enhance. Mix. Create.",
    cta: "Open studio",
    path: "/social-media-toolbox",
    slides: [
      { name: "Record voiceover", path: "/social-media-toolbox", demo: "voiceover" },
      { name: "Auto audio ducking", path: "/social-media-toolbox", demo: "ducking" },
      { name: "Enhance video audio", path: "/social-media-toolbox", demo: "social-noise" },
      { name: "Export MP4", path: "/social-media-toolbox", demo: "mp4" },
    ],
  },
} as const;

function Wave({ variant = "clean" }: { variant?: "clean" | "noisy" | "stem" }) {
  return <div className={`tb-wave tb-wave--${variant}`} aria-hidden="true">
    {Array.from({ length: 29 }, (_, i) => {
      const envelope = Math.sin(((i + 1) / 30) * Math.PI);
      const height = 12 + Math.round(envelope * (variant === "noisy" ? 65 : 74) * (0.27 + 0.73 * Math.abs(Math.sin(i * 1.67 + 0.5))));
      return <i key={i} style={{ height: `${height}%`, animationDelay: `${i * -0.083}s` }} />;
    })}
  </div>;
}
function DemoCard({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`tb-demo-card ${className}`}>{children}</div>;
}
function DemoArrow() { return <div className="tb-demo-arrow" aria-hidden="true"><span>→</span></div>; }

function Demo({ demo }: { demo: string }) {
  switch (demo) {
    case "typing":
      return <div className="tb-demo-pair"><DemoCard className="tb-typing-card"><div className="tb-card-top"><span>Typing test</span><b>01:00</b></div><div className="tb-typing-text"><span>Practice makes</span><span className="tb-typed">progress</span><i /></div><div className="tb-keyboard">{Array.from({ length: 18 }, (_, i) => <i key={i} style={{ animationDelay: `${(i % 9) * .16}s` }} />)}</div></DemoCard><DemoArrow /><DemoCard className="tb-result-card"><span className="tb-check">✓</span><strong>42 <small>WPM</small></strong><span>98% accuracy</span><div className="tb-progress"><i /></div></DemoCard></div>;
    case "mock":
      return <div className="tb-demo-pair"><DemoCard><div className="tb-card-top"><span>Mock test</span><b>Q 04</b></div><div className="tb-question">What is 15 × 6?</div>{["75", "90", "95"].map((answer, i) => <div key={answer} className={`tb-answer ${i === 1 ? "tb-answer-ok" : ""}`}><span>{String.fromCharCode(65 + i)}</span>{answer}{i === 1 && <b>✓</b>}</div>)}</DemoCard><DemoArrow /><DemoCard className="tb-result-card"><span className="tb-check">✓</span><strong>18/20</strong><span>Attempt complete</span><div className="tb-progress"><i /></div></DemoCard></div>;
    case "photo":
      return <div className="tb-demo-pair"><DemoCard className="tb-photo-card"><div className="tb-card-top"><span>Original photo</span></div><div className="tb-portrait"><i /><b /></div><div className="tb-demo-label">250 KB</div></DemoCard><DemoArrow /><DemoCard className="tb-photo-card"><div className="tb-card-top"><span>Exam ready</span><b>✓</b></div><div className="tb-portrait tb-portrait-small"><i /><b /></div><div className="tb-demo-label tb-success">50 KB</div></DemoCard></div>;
    case "updates":
      return <div className="tb-demo-pair"><DemoCard><div className="tb-card-top"><span>Official notices</span></div><div className="tb-notice"><b>SSC</b><span>Recruitment</span></div><div className="tb-notice"><b>RRB</b><span>Admit card</span></div><div className="tb-notice"><b>UPSC</b><span>Exam updates</span></div></DemoCard><DemoArrow /><DemoCard className="tb-result-card"><span className="tb-check">✓</span><strong className="tb-verified">Official</strong><span>Check notifications</span></DemoCard></div>;
    case "stems":
      return <div className="tb-demo-pair"><DemoCard className="tb-audio-card"><div className="tb-card-top"><span>Original mix</span></div><Wave variant="noisy" /><div className="tb-demo-label">Audio file</div></DemoCard><DemoArrow /><DemoCard className="tb-stems-card">{["Vocals", "Drums", "Bass", "Other"].map((stem, i) => <div key={stem} className={`tb-stem tb-stem-${i}`}><span>{stem}</span><Wave variant="stem" /></div>)}</DemoCard></div>;
    case "social-noise":
    case "noise":
      return <div className="tb-demo-pair"><DemoCard className="tb-audio-card"><div className="tb-card-top"><span>Before</span></div><Wave variant="noisy" /><div className="tb-demo-label">Background noise</div></DemoCard><DemoArrow /><DemoCard className="tb-audio-card"><div className="tb-card-top"><span>After</span><b>✓</b></div><Wave /><div className="tb-demo-label tb-success">Clean recording</div></DemoCard></div>;
    case "eq":
      return <div className="tb-demo-pair"><DemoCard className="tb-audio-card"><div className="tb-card-top"><span>Original audio</span></div><Wave /><div className="tb-demo-label">Flat EQ</div></DemoCard><DemoArrow /><DemoCard><div className="tb-card-top"><span>10-band EQ</span></div><div className="tb-eq-demo">{[18, 28, 47, 64, 76, 57, 42, 26, 39, 53].map((h,i) => <div key={i}><i style={{ height: `${h}%`, animationDelay: `${i * -.15}s` }} /></div>)}</div><div className="tb-demo-label tb-success">Sound shaped</div></DemoCard></div>;
    case "pitch":
      return <div className="tb-demo-pair"><DemoCard className="tb-result-card"><span>Original key</span><strong>C</strong><Wave /><span>100 BPM</span></DemoCard><DemoArrow /><DemoCard className="tb-result-card"><span>Shifted key</span><strong>D <small>+2 st</small></strong><Wave /><span>110 BPM</span></DemoCard></div>;
    case "voiceover":
      return <div className="tb-demo-pair"><DemoCard className="tb-video-card"><div className="tb-card-top"><span>Video</span></div><div className="tb-video-frame"><span>▶</span></div><div className="tb-video-track"><i /></div></DemoCard><DemoArrow /><DemoCard className="tb-audio-card"><div className="tb-card-top"><span><i className="tb-record-dot" /> REC</span><b>00:08</b></div><Wave /><div className="tb-demo-label tb-success">Voiceover</div></DemoCard></div>;
    case "ducking":
      return <div className="tb-demo-pair"><DemoCard><div className="tb-card-top"><span>Background mix</span></div><div className="tb-mix-label">Music</div><Wave variant="noisy" /><div className="tb-mix-label">Voice</div><Wave /></DemoCard><DemoArrow /><DemoCard className="tb-ducked"><div className="tb-card-top"><span>Auto ducking</span><b>✓</b></div><div className="tb-mix-label">Music ↓</div><Wave variant="noisy" /><div className="tb-mix-label">Voice</div><Wave /></DemoCard></div>;
    case "mp4":
      return <div className="tb-demo-pair"><DemoCard className="tb-video-card"><div className="tb-card-top"><span>Video + audio</span></div><div className="tb-video-frame"><span>▶</span></div><div className="tb-video-track"><i /></div></DemoCard><DemoArrow /><DemoCard className="tb-result-card"><span className="tb-check">✓</span><strong>MP4</strong><span>Export complete</span><div className="tb-progress"><i /></div></DemoCard></div>;
    default:
      return <div className="tb-demo-pair"><DemoCard className="tb-audio-card"><div className="tb-card-top"><span>Source</span></div><Wave /><div className="tb-demo-label">WAV</div></DemoCard><DemoArrow /><DemoCard className="tb-audio-card"><div className="tb-card-top"><span>Output</span><b>✓</b></div><Wave /><div className="tb-demo-label tb-success">MP3</div></DemoCard></div>;
  }
}

function SpecialtyCover({ type }: { type: Specialty }) {
  const content = CONTENT[type];
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);
  const slide = content.slides[active];
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => { if (query.matches) queueMicrotask(() => setPlaying(false)); };
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);
  useEffect(() => {
    if (!playing) return;
    const interval = window.setInterval(() => setActive(i => (i + 1) % content.slides.length), 4300);
    return () => window.clearInterval(interval);
  }, [playing, content.slides.length]);
  const step = (n: number) => {
    setPlaying(false);
    setActive(i => (i + n + content.slides.length) % content.slides.length);
  };
  return <div className="nk-cover-band">
    <div className="nk-container">
      <section className={`np-cover tb-specialty-cover tb-cover--${type}`} aria-label={TOOLBOXES.find(item => item.id === type)?.name}>
        <div className="np-inner">
          <div className="np-copy">
            <h2 className="tb-card-heading">{content.heading} <span>Toolbox</span></h2>
            <p>{content.description}</p>
            <p className="np-cta-row"><Link href={content.path} prefetch={false} className="np-cover-card-link">{content.cta} →</Link></p>
          </div>
          <div className={`np-demo tb-specialty-demo ${playing ? "" : "np-paused"}`}>
            <div key={slide.demo} className="tb-demo-stage" aria-hidden="true"><Demo demo={slide.demo} /></div>
            <div className="np-controls">
              <button type="button" aria-label="Previous tool" onClick={() => step(-1)}>‹</button>
              <Link href={slide.path} prefetch={false} onFocus={() => setPlaying(false)} onMouseEnter={() => setPlaying(false)} onClick={() => trackEvent("tool_open", { tool_name: slide.name, source_section: "hero_cover", tool_category: type })}>{slide.name} ↗</Link>
              <button type="button" aria-label="Next tool" onClick={() => step(1)}>›</button>
              <button type="button" aria-label={playing ? "Pause animation" : "Play animation"} onClick={() => setPlaying(p => !p)}>{playing ? "Ⅱ" : "▶"}</button>
            </div>
          </div>
        </div>
      </section>
    </div>
  </div>;
}

export function ToolboxCoverGrid() {
  return <div className="tb-cover-grid" id="hero" aria-label="Neepank toolboxes">
    <div className="nk-container tb-grid-container">
      <NeepankCoverBanner />
      <SpecialtyCover type="sarkari" />
      <SpecialtyCover type="audio" />
      <SpecialtyCover type="social" />
    </div>
  </div>;
}
