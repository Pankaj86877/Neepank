import type { Metadata } from "next";
import Link from "next/link";
import { OG_IMAGE_URL, PRODUCTION_BASE_URL } from "@/lib/toolsRegistry";
import { StaticPageShell } from "@/components/StaticPageShell";
import { SocialLinks } from "@/components/SocialLinks";

const PAGE_TITLE = "About Neepank – Free Online Toolbox for Everyday Tasks | Neepank";
const PAGE_DESCRIPTION =
  "Learn about Neepank, founded by Pankaj from India: four free browser-based toolboxes for PDF, image, exam preparation, audio editing, and social video creation.";
const PAGE_URL = `${PRODUCTION_BASE_URL}/about`;

export const metadata: Metadata = {
  title: { absolute: PAGE_TITLE },
  description: PAGE_DESCRIPTION,
  alternates: { canonical: PAGE_URL },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: PAGE_URL,
    siteName: "Neepank",
    type: "website",
    images: [{ url: OG_IMAGE_URL, width: 1200, height: 630, alt: PAGE_TITLE }],
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: [OG_IMAGE_URL],
  },
};

const YOUTUBE_VIDEOS = [
  {
    id: "6-ybxl2XIVQ",
    title: "Meet Neepank Toolbox | 18 Free Online Tools in One Workspace",
    watchUrl: "https://www.youtube.com/watch?v=6-ybxl2XIVQ",
  },
  {
    id: "QbQkLrEbUsE",
    title: "Preparing for a Government Job? Don't Fear the Typing Test!",
    watchUrl: "https://www.youtube.com/watch?v=QbQkLrEbUsE",
  },
  {
    id: "ctx0DoJ9Le0",
    title: "PDF to Excel",
    watchUrl: "https://www.youtube.com/watch?v=ctx0DoJ9Le0",
  },
  {
    id: "abdZeMOPixA",
    title: "Photo Upload Reject Ho Gaya? Har Exam Ka Size Alag Hai",
    watchUrl: "https://www.youtube.com/watch?v=abdZeMOPixA",
  },
];

export default function AboutPage() {
  return (
    <StaticPageShell currentPath="/about" updatedLabel="Founded in India">
      <h1 className="nk-legal-h1">About Neepank</h1>

      <section className="nk-legal-section">
        <p>
          Neepank is a free online toolbox for the small digital jobs that waste
          the most time — resizing a photo to exactly 50 KB for a government job
          form, turning images into a PDF, extracting text from a screenshot,
          making a QR code, or sending a large file without uploading it anywhere.
        </p>
      </section>

      <section className="nk-legal-section">
        <h2>Why we built it</h2>
        <p>
          In India, one wrong file size can reject an entire application. Photo
          too big, signature too heavy, PDF in the wrong format — students and
          job seekers lose hours, and sometimes the form itself, over problems
          that should take ten seconds to fix. Neepank exists to end that tension.
        </p>
      </section>

      <section className="nk-legal-section">
        <h2>One website, four toolboxes</h2>
        <p>
          <strong>
            <Link href="/neepank-toolbox">Neepank Toolbox</Link>
          </strong>{" "}
          — 18 free tools for everyday files: Image to PDF (also merges PDFs,
          compresses to a target size and reorders pages), PDF to Excel, PDF to
          Word, Image Extractor, Image Format Converter, Image to Text (OCR),
          Photo &amp; Signature Resizer, QR Code Generator, P2P File Transfer,
          MP4 to GIF, HEIC to JPG, and design/developer tools like Icon Recolor,
          Color Palette, JSON Formatter and SVG Optimizer.
        </p>
        <p>
          <strong>
            <Link href="/sarkari-toolbox">Sarkari Toolbox</Link>
          </strong>{" "}
          — built for government exam preparation: Mock Tests from previous year
          papers (SSC, Banking, Railway and more), exam-wise Photo &amp;
          Signature preparation, Typing Tests (English, Hindi Mangal and Kruti
          Dev), a personal Dashboard of your attempts, and Sarkari Naukri updates.
        </p>
        <p>
          <strong>
            <Link href="/audio-toolbox">Audio Toolbox</Link>
          </strong>{" "}
          — 12 free tools for creators and music lovers: AI Stem Splitter
          (separate vocals, drums, bass and music), Key &amp; BPM Finder, Audio
          Cutter and Joiner, Pitch &amp; Tempo Shifter, Voice Recorder, Audio
          Converter, Video to Audio, Audio Enhancer, Noise Reduction, Equalizer,
          Compressor &amp; Limiter and Loudness Normalizer.
        </p>
        <p>
          <strong>
            <Link href="/social-media-toolbox">Social Media Toolbox</Link>
          </strong>{" "}
          — a video and audio studio for creators: add your video, enhance or
          remove background noise, record multi-track voiceovers, add background
          music with automatic ducking and export MP4 — right in your browser.
        </p>
      </section>

      <section className="nk-legal-section">
        <h2>How Neepank is different</h2>
        <ul>
          <li>
            <strong>Free, with no sign-up.</strong> Open the tool, do the job,
            download the result. No account, no watermark.
          </li>
          <li>
            <strong>Made for Indian forms.</strong> Exact KB presets for exam
            and job applications — photo to 50 KB, signature to 20 KB — not
            generic settings you have to guess.
          </li>
          <li>
            <strong>Private by design.</strong> Our tools are built to process
            your files in your own browser wherever possible, so your documents
            stay on your device. See our{" "}
            <Link href="/privacy-policy">Privacy Policy</Link> for exactly how
            each type of tool works.
          </li>
          <li>
            <strong>One toolbox, not ten websites.</strong> Convert, resize,
            practise, create — without opening a different site for every small
            task.
          </li>
        </ul>
      </section>

      <section className="nk-legal-section">
        <h2>Who runs Neepank</h2>
        <p>
          Neepank is built and run by Pankaj, founder, from India. Every tool is
          tested against real use cases — real forms, real file sizes, real
          deadlines.
        </p>
      </section>

      <section className="nk-legal-section" id="youtube-videos">
        <h2>Watch Neepank in action</h2>
        <p>
          Watch tutorials and walkthroughs right here, or visit our YouTube
          channel —{" "}
          <a
            href="https://www.youtube.com/@Neepank-m9g"
            target="_blank"
            rel="noopener noreferrer"
          >
            Neepank on YouTube
          </a>
          .
        </p>

        <div className="nk-video-grid">
          {YOUTUBE_VIDEOS.map((video) => (
            <article key={video.id} className="nk-video-card">
              <div className="nk-video-frame">
                <iframe
                  src={`https://www.youtube.com/embed/${video.id}?rel=0`}
                  title={video.title}
                  loading="lazy"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              </div>
              <div className="nk-video-meta">
                <h3>{video.title}</h3>
                <a
                  href={video.watchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Watch on YouTube ↗
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="nk-legal-section">
        <h2>Talk to us</h2>
        <p>
          Found a bug, need a tool we don&apos;t have yet, or want to say thanks?
          Write to us from the <Link href="/contact">Contact page</Link> — real
          feedback from students, creators and office users decides what we
          build next.
        </p>
      </section>

      <section className="nk-legal-section" id="social-links">
        <h2>Follow Neepank</h2>
        <p>Stay connected with us for new tools, tutorials and updates.</p>
        <SocialLinks variant="chips" />
      </section>
    </StaticPageShell>
  );
}
