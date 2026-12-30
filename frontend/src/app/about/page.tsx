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
          Neepank is a free, browser-based digital platform that brings
          productivity, creativity, education, and everyday digital utilities
          together in one place.
        </p>
        <p>
          Designed for students, professionals, creators, developers, and
          businesses, Neepank makes it easier to manage documents, edit images,
          process audio, create social media content, and prepare for
          competitive examinations.
        </p>
        <p>
          With a privacy-first approach, Neepank processes files directly on
          your device wherever possible, giving you greater control over your
          data.
        </p>
      </section>

      <section className="nk-legal-section">
        <h2>Why We Built Neepank</h2>
        <p>
          We believe powerful digital tools should be accessible to everyone,
          regardless of their technical knowledge, financial background, or
          profession.
        </p>
        <p>
          Simple tasks often require multiple websites, paid subscriptions,
          software installations, and unnecessary account registrations. We
          built Neepank to simplify this experience.
        </p>
        <p>
          From a student preparing for a government examination to a creator
          producing their next video or a professional managing everyday
          documents, our goal is to help people accomplish more with less
          effort.
        </p>
      </section>

      <section className="nk-legal-section">
        <h2>Explore Our Toolboxes</h2>
        <p>
          <strong>
            <Link href="/neepank-toolbox">Neepank Toolbox</Link>
          </strong>
          <br />
          Simplify everyday digital tasks with PDF conversion, image editing,
          file compression, text extraction, QR code generation, secure
          peer-to-peer file transfer, and design and developer utilities.
        </p>
        <p>
          <strong>
            <Link href="/sarkari-toolbox">Sarkari Toolbox</Link>
          </strong>
          <br />
          Prepare for government examinations with mock tests, previous-year
          question papers, Hindi and English typing practice, exam-specific
          photo and signature preparation, performance tracking, and government
          job updates.
        </p>
        <p>
          <strong>
            <Link href="/audio-toolbox">Audio Toolbox</Link>
          </strong>
          <br />
          Explore audio production and editing with AI-powered stem separation,
          key and BPM detection, pitch and tempo adjustment, noise reduction,
          audio enhancement, recording, conversion, and mixing tools.
        </p>
        <p>
          <strong>
            <Link href="/social-media-toolbox">Social Media Toolbox</Link>
          </strong>
          <br />
          Create engaging social media content with video audio enhancement,
          background noise removal, multi-track voiceover recording, automatic
          music ducking, audio mixing, and MP4 export directly in your browser.
        </p>
      </section>

      <section className="nk-legal-section">
        <h2>Our Mission</h2>
        <p>
          To make digital technology accessible, affordable, and easy to use
          while respecting user privacy and empowering people to learn, work,
          and create independently.
        </p>
      </section>

      <section className="nk-legal-section">
        <h2>Our Vision</h2>
        <p>
          To build a trusted digital ecosystem where anyone can access the tools
          they need to turn ideas into results, regardless of their location,
          resources, or experience.
        </p>
        <p>
          <strong>Neepank — Simplify. Create. Achieve.</strong>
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
