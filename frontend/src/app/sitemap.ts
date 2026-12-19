import { MetadataRoute } from "next";
import { HOMEPAGE_SEO, PRODUCTION_BASE_URL, TOOLS_REGISTRY } from "@/lib/toolsRegistry";
import { CONVERSION_PAGES } from "@/lib/conversionPages";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  return [
    {
      url: HOMEPAGE_SEO.canonical,
      lastModified,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${PRODUCTION_BASE_URL}/neepank-toolbox`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    ...TOOLS_REGISTRY.map((tool) => ({
      url: tool.canonicalUrl,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.9,
    })),
    ...CONVERSION_PAGES.map((conv) => ({
      url: conv.canonicalUrl,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.85,
    })),
  ];
}
