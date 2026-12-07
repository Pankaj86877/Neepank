import { MetadataRoute } from "next";
import { HOMEPAGE_SEO, TOOLS_REGISTRY } from "@/lib/toolsRegistry";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  return [
    {
      url: HOMEPAGE_SEO.canonical,
      lastModified,
      changeFrequency: "weekly",
      priority: 1,
    },
    ...TOOLS_REGISTRY.map((tool) => ({
      url: tool.canonicalUrl,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.9,
    })),
  ];
}
