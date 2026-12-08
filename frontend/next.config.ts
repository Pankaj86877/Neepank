import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
        destination: "/Neepank-toolbox",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
