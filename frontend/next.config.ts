import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async headers() {
    const cacheHeaders = [
      {
        key: "Cache-Control",
        value: "public, max-age=2592000, stale-while-revalidate=86400",
      },
    ];
    return [
      { source: "/landing/assets/:path*", headers: cacheHeaders },
      { source: "/resizer-codecs/:path*", headers: cacheHeaders },
      { source: "/audio-assets/logo.webp", headers: cacheHeaders },
      { source: "/audio-assets/inter-latin-wght-normal.woff2", headers: cacheHeaders },
      { source: "/audio-assets/space-grotesk-latin-wght-normal.woff2", headers: cacheHeaders },
      { source: "/sarkari-assets/inter.woff2", headers: cacheHeaders },
      { source: "/sarkari-assets/space-grotesk.woff2", headers: cacheHeaders },
      { source: "/neepank-mark.webp", headers: cacheHeaders },
      { source: "/neepank-toolbox-dark.png", headers: cacheHeaders },
      { source: "/neepank-toolbox-logo.png", headers: cacheHeaders },
    ];
  },
  async redirects() {
    return [
      {
        source: "/pdf-ppt-doc-to-image",
        destination: "/image-extractor",
        permanent: true,
      },
      {
        source: "/image-converter",
        destination: "/image-format-converter",
        permanent: true,
      },
      {
        source: "/jpeg-to-pdf",
        destination: "/jpg-to-pdf",
        permanent: true,
      },
      {
        source: "/toolbox",
        destination: "/neepank-toolbox",
        statusCode: 301,
      },
    ];
  },
};

export default nextConfig;
