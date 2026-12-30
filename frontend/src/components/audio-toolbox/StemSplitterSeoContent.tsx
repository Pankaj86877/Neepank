import Link from "next/link";

const FAQS = [
  {
    q: "Is it free and private?",
    a: "Yes. Processing runs locally in your browser with no sign-up, watermarks, or server uploads.",
  },
  {
    q: "Why does a model download on first use?",
    a: "The AI model (~172 MB) downloads only when you start separation and is cached in IndexedDB for future visits.",
  },
  {
    q: "Which formats and stems are supported?",
    a: "MP3, WAV, FLAC, M4A, OGG, and video audio (MP4, MOV, WebM, MKV, AVI) up to 200 MB / 20 minutes. Export 4 stems (vocals, drums, bass, other) or 2 stems (vocals, instrumental) as WAV.",
  },
  {
    q: "Can I make karaoke or acapella tracks?",
    a: "Yes. Mute vocals for an instrumental, solo vocals for an acapella, or mute drums or bass in the mixer.",
  },
];

const RELATED_TOOLS = [
  { href: "/audio-toolbox", label: "Audio Toolbox" },
  { href: "/audio-toolbox/pitch", label: "Pitch & Tempo Shifter" },
  { href: "/audio-toolbox/key-bpm-finder", label: "Key & BPM Finder" },
  { href: "/audio-toolbox/noise-reduction", label: "Noise Reduction" },
  { href: "/audio-toolbox/audio-enhancer", label: "Audio Enhancer" },
  { href: "/audio-toolbox/equalizer", label: "10-Band Equalizer" },
  { href: "/audio-toolbox/cutter", label: "Audio Cutter & Trimmer" },
  { href: "/audio-toolbox/audio-converter", label: "Audio Converter" },
  { href: "/audio-toolbox/loudness-normalizer", label: "Loudness Normalizer" },
];

export function StemSplitterSeoContent() {
  return (
    <article
      className="audioSeoContent"
      aria-label="About AI Stem Splitter and Vocal Remover"
    >
      <section className="audioSeoCard">
        <h2>About this AI stem splitter &amp; vocal remover</h2>
        <p>
          Split songs into vocals, drums, bass, and other instruments, or switch
          to 2-stem mode to separate vocals from music directly in your browser.
          Mute or solo any track in the mixer to extract an acapella, remove
          vocals, or create drumless and bass-free practice mixes, then export
          your result as WAV.
        </p>
        <p>
          All separation runs locally on your device using WebAssembly and a Web
          Worker—your audio files are never uploaded. On first use, the browser
          downloads the AI model (~172 MB) on demand and saves it in IndexedDB.
          For faster processing on longer songs, trim a section first with the{" "}
          <Link href="/audio-toolbox/cutter">Audio Cutter</Link>.
        </p>
      </section>

      <section className="audioSeoCard" id="ai-stem-splitter-faq">
        <h2>FAQ</h2>
        <div className="audioSeoFaqList">
          {FAQS.map((item) => (
            <details key={item.q} className="audioSeoFaqItem">
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      <nav className="audioSeoLinksBar" aria-label="Related audio tools">
        <span>Related tools:</span>
        <div className="audioSeoPills">
          {RELATED_TOOLS.map((tool) => (
            <Link key={tool.href} href={tool.href} className="audioSeoPill">
              {tool.label}
            </Link>
          ))}
        </div>
      </nav>
    </article>
  );
}
