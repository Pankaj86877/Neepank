import Link from "next/link";
import { ToolArt, toolColor } from "./ToolArt";
import type { CSSProperties } from "react";
import { Icon, items, cards } from "./catalog";
import { AUDIO_AFFILIATE_PRODUCTS } from "../affiliateProducts";
import { AffiliateSidebar } from "./AffiliateSidebar";

export function Dashboard({
  choose,
  select,
}: {
  choose: (i: number) => void;
  select: (i: number) => void;
}) {
  return (
    <div className="dashWrap">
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

        <AffiliateSidebar products={AUDIO_AFFILIATE_PRODUCTS} />
      </div>

      <section
        className="dashBelowGrid"
        aria-label="Supported formats and quick links"
      >
        <div className="formats dashBelowCard">
          <h3>File formats</h3>
          <div className="dashFormatRow">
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
          </div>
          <small>Up to 200 MB · 20 minutes per file · Local browser processing</small>
        </div>

        <div className="audioDashboardLinks dashBelowCard">
          <h3>Quick links</h3>
          <nav
            className="audioQuickLinksPills"
            aria-label="Direct audio tool links"
          >
            <Link href="/audio-toolbox/video-to-audio">
              Video to Audio Converter
            </Link>
            <Link href="/audio-toolbox/cutter">MP3 Cutter &amp; Audio Trimmer</Link>
            <Link href="/audio-toolbox/joiner">Audio Joiner &amp; MP3 Merger</Link>
            <Link href="/audio-toolbox/audio-converter">Audio Converter</Link>
            <Link href="/audio-toolbox/recorder">Online Voice Recorder</Link>
            <Link href="/audio-toolbox/key-bpm-finder">Key &amp; BPM Finder</Link>
            <Link href="/audio-toolbox/pitch">Pitch &amp; Tempo Shifter</Link>
            <Link href="/audio-toolbox/equalizer">10-Band Audio Equalizer</Link>
            <Link href="/audio-toolbox/noise-reduction">Noise Reduction</Link>
            <Link href="/audio-toolbox/audio-enhancer">Audio Enhancer</Link>
            <Link href="/audio-toolbox/compressor-limiter">
              Compressor &amp; Limiter
            </Link>
            <Link href="/audio-toolbox/loudness-normalizer">
              Loudness Normalizer
            </Link>
            <Link href="/audio-toolbox/ai-stem-splitter">
              AI Stem Splitter &amp; Vocal Remover
            </Link>
          </nav>
        </div>
      </section>
    </div>
  );
}
