import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    absolute: "Free Video Audio Enhancer & Voiceover Editor Online | Neepank",
  },
  description:
    "Record voiceovers, enhance video audio, mix background music and export MP4 with Neepank Social Studio. Free, on-device editing in your browser.",
  alternates: {
    canonical: "https://www.neepank.com/social-media-toolbox",
  },
};

export default function SocialMediaToolboxPage() {
  return (
    <iframe
      title="Neepank Social Studio"
      src="/neepank-studio.html"
      allow="fullscreen; autoplay; microphone"
      style={{ display: "block", width: "100%", height: "100dvh", border: 0 }}
    />
  );
}
