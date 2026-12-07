import type { Metadata } from "next";
import { MainApplication } from "@/components/MainApplication";
import { HOMEPAGE_SEO, OG_IMAGE_URL, PRODUCTION_BASE_URL } from "@/lib/toolsRegistry";

const WORKSPACE_TITLE = "Neepank Toolbox — Your Digital Toolbox";
const WORKSPACE_CANONICAL = `${PRODUCTION_BASE_URL}/Neepank-toolbox`;

export const metadata: Metadata = {
  title: {
    absolute: WORKSPACE_TITLE,
  },
  description: HOMEPAGE_SEO.description,
  alternates: {
    canonical: WORKSPACE_CANONICAL,
  },
  openGraph: {
    title: WORKSPACE_TITLE,
    description: HOMEPAGE_SEO.description,
    url: WORKSPACE_CANONICAL,
    siteName: "Neepank",
    type: "website",
    images: [
      {
        url: OG_IMAGE_URL,
        width: 1200,
        height: 630,
        alt: WORKSPACE_TITLE,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: WORKSPACE_TITLE,
    description: HOMEPAGE_SEO.description,
    images: [OG_IMAGE_URL],
  },
};

export default function NeepankToolboxPage() {
  return <MainApplication initialToolId="home" />;
}
