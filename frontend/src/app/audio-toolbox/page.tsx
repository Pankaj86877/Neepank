import type { Metadata } from "next";
import { OG_IMAGE_URL, PRODUCTION_BASE_URL } from "@/lib/toolsRegistry";
import AudioToolboxApp from "@/components/audio-toolbox/AudioToolboxApp";

const PAGE_TITLE = "Audio Toolbox | Neepank";
const PAGE_DESCRIPTION =
  "Edit, convert, trim, enhance, join, record, and split audio stems directly on your device with no server uploads.";
const PAGE_URL = `${PRODUCTION_BASE_URL}/audio-toolbox`;

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: PAGE_URL,
  },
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

export default function AudioToolboxPage() {
  return <AudioToolboxApp />;
}
