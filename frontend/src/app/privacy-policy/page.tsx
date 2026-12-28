import type { Metadata } from "next";
import { OG_IMAGE_URL, PRODUCTION_BASE_URL } from "@/lib/toolsRegistry";
import { PrivacyPolicyView } from "@/components/PrivacyPolicyView";

const PAGE_TITLE = "Privacy Policy | Neepank";
const PAGE_DESCRIPTION =
  "Read the Privacy Policy for Neepank online tools. Learn how browser-based file processing works, how cookies and third-party analytics/ads work, and your privacy rights.";
const PAGE_URL = `${PRODUCTION_BASE_URL}/privacy-policy`;

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: PAGE_URL,
  },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: PAGE_URL,
    siteName: "Neepank",
    type: "website",
    images: [{ url: OG_IMAGE_URL, width: 1200, height: 630, alt: PAGE_TITLE }],
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: [OG_IMAGE_URL],
  },
};

export default function PrivacyPolicyPage() {
  return <PrivacyPolicyView />;
}
