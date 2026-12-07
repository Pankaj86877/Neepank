import { MetadataRoute } from "next";
import { PRODUCTION_BASE_URL } from "@/lib/toolsRegistry";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: `${PRODUCTION_BASE_URL}/sitemap.xml`,
  };
}
