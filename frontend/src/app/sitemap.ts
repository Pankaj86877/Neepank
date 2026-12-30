import { MetadataRoute } from "next";
import { HOMEPAGE_SEO, PRODUCTION_BASE_URL, TOOLS_REGISTRY } from "@/lib/toolsRegistry";
import { CONVERSION_PAGES } from "@/lib/conversionPages";
import { SARKARI_ROUTE_META } from "@/components/sarkari/sarkariMeta";
import { AUDIO_TOOL_ROUTES } from "@/components/audio-toolbox/audioMeta";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const sarkariEntries: MetadataRoute.Sitemap = Object.values(SARKARI_ROUTE_META).map(
    (entry) => ({
      url: `${PRODUCTION_BASE_URL}${entry.path}`,
      lastModified,
      changeFrequency: "weekly",
      priority: entry.path === "/sarkari-toolbox" ? 0.9 : 0.85,
    })
  );

  return [
    {
      url: HOMEPAGE_SEO.canonical,
      lastModified,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${PRODUCTION_BASE_URL}/about`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.75,
    },
    {
      url: `${PRODUCTION_BASE_URL}/contact`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${PRODUCTION_BASE_URL}/terms`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${PRODUCTION_BASE_URL}/privacy-policy`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${PRODUCTION_BASE_URL}/neepank-toolbox`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${PRODUCTION_BASE_URL}/audio-toolbox`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${PRODUCTION_BASE_URL}/social-media-toolbox`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    ...AUDIO_TOOL_ROUTES.map((entry) => ({
      url: `${PRODUCTION_BASE_URL}${entry.path}`,
      lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.85,
    })),
    ...sarkariEntries,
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
