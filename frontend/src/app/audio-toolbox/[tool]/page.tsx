import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { OG_IMAGE_URL, PRODUCTION_BASE_URL } from "@/lib/toolsRegistry";
import AudioToolboxApp from "@/components/audio-toolbox/AudioToolboxApp";
import {
  AUDIO_TOOL_BY_SLUG,
  AUDIO_TOOL_ROUTES,
} from "@/components/audio-toolbox/audioMeta";

type PageProps = {
  params: Promise<{ tool: string }>;
};

export function generateStaticParams() {
  return AUDIO_TOOL_ROUTES.map((entry) => ({ tool: entry.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { tool } = await params;
  const meta = AUDIO_TOOL_BY_SLUG.get(tool);
  if (!meta) return {};
  const url = `${PRODUCTION_BASE_URL}${meta.path}`;
  return {
    title: meta.title,
    description: meta.description,
    alternates: { canonical: url },
    openGraph: {
      title: meta.title,
      description: meta.description,
      url,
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
}

export default async function AudioToolSubpage({ params }: PageProps) {
  const { tool } = await params;
  const meta = AUDIO_TOOL_BY_SLUG.get(tool);
  if (!meta) notFound();
  return <AudioToolboxApp initialToolId={meta.id} />;
}
