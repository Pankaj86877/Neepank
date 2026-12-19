import type { MetadataRoute } from "next";
import { HOMEPAGE_SEO } from "@/lib/toolsRegistry";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Neepank Toolbox",
    short_name: "Neepank",
    description: HOMEPAGE_SEO.description,
    start_url: "/",
    display: "standalone",
    background_color: "#0a0a0b",
    theme_color: "#0a0a0b",
    icons: [
      {
        src: "/icon-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}
