import type { Metadata } from "next";
import { LandingView } from "@/components/LandingView";
import { LandingFooter, LandingHowAndAbout } from "@/components/LandingStaticSections";
import { JsonLdScript, buildHomepageJsonLd } from "@/components/seo/StructuredData";
import { HOMEPAGE_FAQ_GROUPS, HOMEPAGE_FAQS } from "@/lib/homepageFaqs";
import {
  HOMEPAGE_SEO,
  OG_IMAGE_URL,
  POPULAR_TOOLS,
  TOOLS_REGISTRY,
  ToolRegistryEntry,
} from "@/lib/toolsRegistry";
import type { LandingToolItem } from "@/lib/landingTools";

function toLandingToolItem(tool: ToolRegistryEntry): LandingToolItem {
  return {
    priority: tool.priority,
    id: tool.id,
    num: tool.num,
    slug: tool.slug,
    finalName: tool.finalName,
    shortDesc: tool.shortDesc,
    landingDesc: tool.landingDesc,
    icon: tool.icon,
    color: tool.color,
    rgb: tool.rgb,
    category: tool.category,
    alternativeNames: tool.alternativeNames,
    searchKeywords: tool.searchKeywords,
  };
}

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
  const tools = TOOLS_REGISTRY.map(toLandingToolItem);
  const popularTools = POPULAR_TOOLS.map(toLandingToolItem);

  return (
    <>
      <JsonLdScript data={buildHomepageJsonLd(HOMEPAGE_FAQS)} />
      <LandingView
        tools={tools}
        popularTools={popularTools}
        faqGroups={HOMEPAGE_FAQ_GROUPS}
        totalFaqCount={HOMEPAGE_FAQS.length}
        howAndAboutSlot={<LandingHowAndAbout toolCount={tools.length} />}
        footerSlot={<LandingFooter />}
      />
    </>
  );
}
