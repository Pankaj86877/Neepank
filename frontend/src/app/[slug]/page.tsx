import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MainApplication } from "@/components/MainApplication";
import { OG_IMAGE_URL, TOOLS_BY_SLUG, TOOLS_REGISTRY } from "@/lib/toolsRegistry";
import { CONVERSION_PAGES, CONVERSION_PAGES_BY_SLUG } from "@/lib/conversionPages";

export const dynamicParams = false;

export function generateStaticParams() {
  return [
    ...TOOLS_REGISTRY.map((tool) => ({ slug: tool.slug })),
    ...CONVERSION_PAGES.map((conv) => ({ slug: conv.slug })),
  ];
}

type ToolPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: ToolPageProps): Promise<Metadata> {
  const { slug } = await params;
  const tool = TOOLS_BY_SLUG[slug];
  const conversion = CONVERSION_PAGES_BY_SLUG[slug];
  const entry = tool || conversion;

  if (!entry) {
    return {};
  }

  return {
    title: {
      absolute: entry.metaTitle,
    },
    description: entry.metaDescription,
    keywords: [entry.primaryKeyword, entry.finalName, "Neepank", "Neepank Toolbox"],
    alternates: {
      canonical: entry.canonicalUrl,
    },
    openGraph: {
      title: entry.metaTitle,
      description: entry.metaDescription,
      url: entry.canonicalUrl,
      siteName: "Neepank",
      type: "website",
      images: [
        {
          url: OG_IMAGE_URL,
          width: 1200,
          height: 630,
          alt: entry.metaTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: entry.metaTitle,
      description: entry.metaDescription,
      images: [OG_IMAGE_URL],
    },
  };
}

export default async function ToolSlugPage({ params }: ToolPageProps) {
  const { slug } = await params;
  const tool = TOOLS_BY_SLUG[slug];
  const conversion = CONVERSION_PAGES_BY_SLUG[slug];

  if (!tool && !conversion) {
    notFound();
  }

  if (conversion) {
    return (
      <MainApplication
        initialToolId={conversion.toolId}
        conversionPage={conversion}
      />
    );
  }

  return <MainApplication initialToolId={tool.id} />;
}
