import type { Metadata } from "next";
import { OG_IMAGE_URL, PRODUCTION_BASE_URL } from "@/lib/toolsRegistry";
import { JsonLdScript } from "@/components/seo/StructuredData";
import { SarkariApp } from "@/components/sarkari/SarkariApp";
import { SARKARI_ROUTE_META, buildSarkariJsonLd } from "@/components/sarkari/sarkariMeta";

const meta = SARKARI_ROUTE_META.dashboard;

export const metadata: Metadata = {
  title: meta.title,
  description: meta.description,
  alternates: {
    canonical: `${PRODUCTION_BASE_URL}${meta.path}`,
  },
  openGraph: {
    title: meta.title,
    description: meta.description,
    url: `${PRODUCTION_BASE_URL}${meta.path}`,
    siteName: "Neepank",
    type: "website",
    images: [{ url: OG_IMAGE_URL, width: 1200, height: 630, alt: meta.title }],
  },
  twitter: {
    card: "summary_large_image",
    title: meta.title,
    description: meta.description,
    images: [OG_IMAGE_URL],
  },
};

export default function SarkariDashboardPage() {
  return (
    <>
      <JsonLdScript data={buildSarkariJsonLd("dashboard")} />
      <SarkariApp initialPage="dashboard" />
    </>
  );
}
