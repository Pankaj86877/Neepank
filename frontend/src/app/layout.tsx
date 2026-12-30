import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Inter, Space_Grotesk, Syne, JetBrains_Mono } from "next/font/google";
import { HOMEPAGE_SEO, OG_IMAGE_URL, PRODUCTION_BASE_URL } from "@/lib/toolsRegistry";
import "./landing.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-inter",
  preload: true,
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["600", "700"],
  display: "swap",
  variable: "--font-space-grotesk",
  preload: true,
});

const syne = Syne({
  subsets: ["latin"],
  weight: ["500", "700", "800"],
  display: "swap",
  variable: "--font-syne",
  preload: false,
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
  variable: "--font-jetbrains-mono",
  preload: false,
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  metadataBase: new URL(PRODUCTION_BASE_URL),
  title: HOMEPAGE_SEO.title,
  description: HOMEPAGE_SEO.description,
  keywords: [
    "Neepank Toolbox",
    "online digital toolbox",
    "OCR",
    "image to PDF converter",
    "image format converter",
    "MP4 to GIF converter",
    "QR code generator",
    "P2P file transfer",
    "SVG optimizer",
  ],
  authors: [{ name: "Neepank" }],
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon-48x48.png", type: "image/png", sizes: "48x48" },
      { url: "/icon-96x96.png", type: "image/png", sizes: "96x96" },
      { url: "/icon-192x192.png", type: "image/png", sizes: "192x192" },
      { url: "/icon-512x512.png", type: "image/png", sizes: "512x512" },
    ],
    shortcut: [{ url: "/favicon.ico", type: "image/x-icon" }],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  manifest: "/manifest.webmanifest",
  verification: {
    google: "q5bHCZOlzfJS8qgI-ItTBrU5JOh1M_gwOF4tZmPmdH0",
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
        alt: "Neepank — Online Digital Toolbox: Creative Tools",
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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${spaceGrotesk.variable} ${syne.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body className="antialiased" suppressHydrationWarning>
        <Script id="gtm-datalayer" strategy="afterInteractive">
          {`window.dataLayer = window.dataLayer || [];\nfunction gtag(){dataLayer.push(arguments);}\ngtag('js', new Date());`}
        </Script>
        <Script
          id="gtm-script"
          src="https://www.googletagmanager.com/gtm.js?id=GTM-PJ4XC9JP"
          strategy="lazyOnload"
        />
        {children}
      </body>
    </html>
  );
}
