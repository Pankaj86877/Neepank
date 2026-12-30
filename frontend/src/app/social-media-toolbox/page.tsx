import type { Metadata } from "next";
import { SocialMediaToolboxShell } from "@/components/social/SocialMediaToolboxShell";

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
  return <SocialMediaToolboxShell />;
}
