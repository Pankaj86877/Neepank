import type { Metadata } from "next";
import { LandingView } from "@/components/LandingView";
import { HOMEPAGE_SEO, OG_IMAGE_URL } from "@/lib/toolsRegistry";

export const metadata: Metadata = {
  title: {
    absolute: HOMEPAGE_SEO.title,
  },
  description: HOMEPAGE_SEO.description,
  alternates: {
    canonical: HOMEPAGE_SEO.canonical,
  },
  openGraph: {
    title: HOMEPAGE_SEO.title,
    description: HOMEPAGE_SEO.description,
    url: HOMEPAGE_SEO.canonical,
    siteName: "Neepank",
    type: "website",
    images: [
      {
        url: OG_IMAGE_URL,
        width: 1200,
        height: 630,
        alt: HOMEPAGE_SEO.title,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: HOMEPAGE_SEO.title,
    description: HOMEPAGE_SEO.description,
    images: [OG_IMAGE_URL],
  },
};

export default function HomePage() {
  return <LandingView />;
}
