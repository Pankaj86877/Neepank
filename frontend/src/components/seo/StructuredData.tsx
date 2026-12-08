import React from "react";
import { PRODUCTION_BASE_URL, HOMEPAGE_SEO, ToolFaqItem } from "@/lib/toolsRegistry";

export function JsonLdScript({ data }: { data: Record<string, unknown> | Array<Record<string, unknown>> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

export function buildHomepageJsonLd(faqs: ToolFaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${PRODUCTION_BASE_URL}/#organization`,
        name: "Neepank",
        url: `${PRODUCTION_BASE_URL}/`,
        logo: {
          "@type": "ImageObject",
          url: `${PRODUCTION_BASE_URL}/neepank-toolbox-logo.png`,
        },
      },
      {
        "@type": "WebSite",
        "@id": `${PRODUCTION_BASE_URL}/#website`,
        url: `${PRODUCTION_BASE_URL}/`,
        name: "Neepank Toolbox",
        description: HOMEPAGE_SEO.description,
        publisher: {
          "@id": `${PRODUCTION_BASE_URL}/#organization`,
        },
      },
      {
        "@type": "WebPage",
        "@id": `${PRODUCTION_BASE_URL}/#webpage`,
        url: `${PRODUCTION_BASE_URL}/`,
        name: HOMEPAGE_SEO.title,
        description: HOMEPAGE_SEO.description,
        isPartOf: {
          "@id": `${PRODUCTION_BASE_URL}/#website`,
        },
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.answer,
          },
        })),
      },
    ],
  };
}

export function buildToolJsonLd({
  name,
  description,
  canonicalUrl,
  category,
  faqs,
  breadcrumbs,
}: {
  name: string;
  description: string;
  canonicalUrl: string;
  category: string;
  faqs: ToolFaqItem[];
  breadcrumbs: Array<{ name: string; url: string }>;
}) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${canonicalUrl}#webpage`,
        url: canonicalUrl,
        name,
        description,
        isPartOf: {
          "@id": `${PRODUCTION_BASE_URL}/#website`,
        },
        breadcrumb: {
          "@id": `${canonicalUrl}#breadcrumb`,
        },
      },
      {
        "@type": "SoftwareApplication",
        name,
        description,
        url: canonicalUrl,
        applicationCategory: category,
        operatingSystem: "Any (Web Browser)",
        browserRequirements: "Requires a modern web browser with JavaScript enabled",
        publisher: {
          "@type": "Organization",
          name: "Neepank",
          url: `${PRODUCTION_BASE_URL}/`,
        },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${canonicalUrl}#breadcrumb`,
        itemListElement: breadcrumbs.map((item, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          name: item.name,
          item: item.url,
        })),
      },
      ...(faqs.length > 0
        ? [
            {
              "@type": "FAQPage",
              mainEntity: faqs.map((faq) => ({
                "@type": "Question",
                name: faq.question,
                acceptedAnswer: {
                  "@type": "Answer",
                  text: faq.answer,
                },
              })),
            },
          ]
        : []),
    ],
  };
}
