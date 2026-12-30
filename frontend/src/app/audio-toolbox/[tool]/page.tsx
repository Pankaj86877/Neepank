import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { OG_IMAGE_URL, PRODUCTION_BASE_URL } from "@/lib/toolsRegistry";
import { JsonLdScript } from "@/components/seo/StructuredData";
import AudioToolboxApp from "@/components/audio-toolbox/AudioToolboxApp";
import { StemSplitterSeoContent } from "@/components/audio-toolbox/StemSplitterSeoContent";
import { AudioToolSeoContent } from "@/components/audio-toolbox/AudioToolSeoContent";
import {
  AUDIO_TOOL_SEO_DATA,
  type AudioToolSeoEntry,
} from "@/components/audio-toolbox/audioToolSeoData";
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
    title: { absolute: meta.title },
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

function buildStemSplitterJsonLd() {
  const url = `${PRODUCTION_BASE_URL}/audio-toolbox/ai-stem-splitter`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        name: "Free AI Stem Splitter & Vocal Remover Online",
        url,
        description:
          "Split songs into vocals, drums, bass and instrumental stems with Neepank's free AI Stem Splitter. Process audio locally in your browser without uploading files.",
        applicationCategory: "MultimediaApplication",
        operatingSystem: "Any (Web Browser)",
        browserRequirements: "Requires JavaScript and WebAssembly support.",
        isAccessibleForFree: true,
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
        },
        featureList: [
          "4-stem separation (vocals, drums, bass, other)",
          "2-stem vocal remover and instrumental mode",
          "Browser-only local audio processing with zero uploads",
          "On-demand AI model download cached in IndexedDB",
          "WAV stem export and in-browser stem mixer",
        ],
        publisher: {
          "@type": "Organization",
          name: "Neepank",
          url: PRODUCTION_BASE_URL,
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: PRODUCTION_BASE_URL,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Audio Toolbox",
            item: `${PRODUCTION_BASE_URL}/audio-toolbox`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: "AI Stem Splitter & Vocal Remover",
            item: url,
          },
        ],
      },
    ],
  };
}

function buildAudioToolJsonLd(
  seo: AudioToolSeoEntry,
  path: string,
  description: string,
) {
  const url = `${PRODUCTION_BASE_URL}${path}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        name: seo.h1,
        url,
        description,
        applicationCategory: "MultimediaApplication",
        operatingSystem: "Any (Web Browser)",
        browserRequirements: "Requires JavaScript and Web Audio API support.",
        isAccessibleForFree: true,
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
        },
        featureList: seo.featureList,
        publisher: {
          "@type": "Organization",
          name: "Neepank",
          url: PRODUCTION_BASE_URL,
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: PRODUCTION_BASE_URL,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Audio Toolbox",
            item: `${PRODUCTION_BASE_URL}/audio-toolbox`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: seo.breadcrumbName,
            item: url,
          },
        ],
      },
    ],
  };
}

export default async function AudioToolSubpage({ params }: PageProps) {
  const { tool } = await params;
  const meta = AUDIO_TOOL_BY_SLUG.get(tool);
  if (!meta) notFound();

  const isStemSplitter = meta.slug === "ai-stem-splitter";
  const toolSeo = !isStemSplitter ? AUDIO_TOOL_SEO_DATA[meta.slug] : undefined;

  return (
    <>
      {isStemSplitter && <JsonLdScript data={buildStemSplitterJsonLd()} />}
      {toolSeo && (
        <JsonLdScript
          data={buildAudioToolJsonLd(toolSeo, meta.path, meta.description)}
        />
      )}
      <AudioToolboxApp
        initialToolId={meta.id}
        ssrHeading={
          isStemSplitter
            ? "Free AI Stem Splitter & Vocal Remover Online"
            : toolSeo?.h1
        }
        ssrDescription={
          isStemSplitter
            ? "Split songs into vocals, drums, bass and instrumental stems locally in your browser without uploading files."
            : toolSeo
              ? meta.description
              : undefined
        }
        seoContent={
          isStemSplitter ? (
            <StemSplitterSeoContent />
          ) : toolSeo ? (
            <AudioToolSeoContent data={toolSeo} />
          ) : undefined
        }
      />
    </>
  );
}
