import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MainApplication } from "@/components/MainApplication";
import { OG_IMAGE_URL, TOOLS_BY_SLUG, TOOLS_REGISTRY } from "@/lib/toolsRegistry";

export const dynamicParams = false;

export function generateStaticParams() {
  return TOOLS_REGISTRY.map((tool) => ({
    slug: tool.slug,
  }));
}

type ToolPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: ToolPageProps): Promise<Metadata> {
  const { slug } = await params;
  const tool = TOOLS_BY_SLUG[slug];

  if (!tool) {
    return {};
  }

  return {
    title: {
      absolute: tool.metaTitle,
    },
    description: tool.metaDescription,
    keywords: [tool.primaryKeyword, tool.finalName, "Neepank", "Neepank Toolbox"],
    alternates: {
      canonical: tool.canonicalUrl,
    },
    openGraph: {
      title: tool.metaTitle,
      description: tool.metaDescription,
      url: tool.canonicalUrl,
      siteName: "Neepank",
      type: "website",
      images: [
        {
          url: OG_IMAGE_URL,
          width: 1200,
          height: 630,
          alt: tool.metaTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: tool.metaTitle,
      description: tool.metaDescription,
      images: [OG_IMAGE_URL],
    },
  };
}

export default async function ToolSlugPage({ params }: ToolPageProps) {
  const { slug } = await params;
  const tool = TOOLS_BY_SLUG[slug];

  if (!tool) {
    notFound();
  }

  return <MainApplication initialToolId={tool.id} />;
}
