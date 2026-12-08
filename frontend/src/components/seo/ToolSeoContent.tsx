"use client";

import React from "react";
import Link from "next/link";
import {
  PRODUCTION_BASE_URL,
  TOOLS_BY_ID,
  ToolRegistryEntry,
} from "@/lib/toolsRegistry";
import { ConversionLandingEntry, CONVERSION_PAGES } from "@/lib/conversionPages";
import { JsonLdScript, buildToolJsonLd } from "@/components/seo/StructuredData";
import { trackEvent } from "@/lib/analytics";

export const ToolSeoContent = ({
  tool,
  conversion,
  onSelectTool,
}: {
  tool: ToolRegistryEntry;
  conversion?: ConversionLandingEntry;
  onSelectTool?: (toolId: string) => void;
}) => {
  const active = conversion || tool;
  const relatedTools = tool.relatedToolIds
    .map((id) => TOOLS_BY_ID[id])
    .filter(Boolean);

  const relatedConversions = conversion
    ? conversion.relatedConversionSlugs
        .map((s) => CONVERSION_PAGES.find((c) => c.slug === s))
        .filter((c): c is ConversionLandingEntry => Boolean(c))
    : CONVERSION_PAGES.filter((c) => c.toolId === tool.id).slice(0, 6);

  const breadcrumbs = conversion
    ? [
        { name: "Home", url: `${PRODUCTION_BASE_URL}/` },
        { name: tool.finalName, url: tool.canonicalUrl },
        { name: conversion.finalName, url: conversion.canonicalUrl },
      ]
    : [
        { name: "Home", url: `${PRODUCTION_BASE_URL}/` },
        { name: tool.finalName, url: tool.canonicalUrl },
      ];

  const jsonLd = buildToolJsonLd({
    name: active.h1Title,
    description: active.metaDescription,
    canonicalUrl: active.canonicalUrl,
    category: `${tool.category} Application`,
    faqs: active.faqs,
    breadcrumbs,
  });

  return (
    <article className="tool-seo-article" aria-label={`${active.finalName} Guide and Information`}>
      <JsonLdScript data={jsonLd} />

      <div className="tool-seo-article-inner">
        <nav className="tool-seo-breadcrumb" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span aria-hidden="true">/</span>
          {conversion ? (
            <>
              <Link
                href={`/${tool.slug}`}
                onClick={(e) => {
                  if (onSelectTool) {
                    e.preventDefault();
                    onSelectTool(tool.id);
                  }
                }}
              >
                {tool.finalName}
              </Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{conversion.finalName}</span>
            </>
          ) : (
            <span aria-current="page">{tool.finalName}</span>
          )}
        </nav>

        <div className="tool-seo-grid">
          <section className="tool-seo-card">
            <h2>How to Use {active.finalName}</h2>
            <ol className="tool-seo-steps">
              {active.howToSteps.map((step, idx) => (
                <li key={idx}>{step}</li>
              ))}
            </ol>
          </section>

          <section className="tool-seo-card">
            <h2>Key Features</h2>
            <ul className="tool-seo-list">
              {active.keyFeatures.map((feat, idx) => (
                <li key={idx}>{feat}</li>
              ))}
            </ul>
          </section>

          <section className="tool-seo-card">
            <h2>Supported File Formats</h2>
            <div className="tool-seo-formats">
              <div>
                <div className="tool-seo-format-label">Supported Inputs</div>
                <div className="tool-seo-format-pills">
                  {active.supportedFormats.input.map((fmt) => (
                    <span key={fmt} className="tool-seo-pill">
                      {fmt}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <div className="tool-seo-format-label">Supported Outputs</div>
                <div className="tool-seo-format-pills">
                  {active.supportedFormats.output.map((fmt) => (
                    <span key={fmt} className="tool-seo-pill tool-seo-pill-out">
                      {fmt}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <section className="tool-seo-card">
            <h2>Common Use Cases</h2>
            <ul className="tool-seo-list">
              {active.useCases.map((uc, idx) => (
                <li key={idx}>{uc}</li>
              ))}
            </ul>
          </section>
        </div>

        <section className="tool-seo-card tool-seo-related">
          <h2>Related Tools</h2>
          <div className="tool-seo-related-grid">
            {relatedTools.map((rel) => (
              <Link
                key={rel.id}
                href={`/${rel.slug}`}
                className="tool-seo-related-link"
                onClick={(e) => {
                  trackEvent("related_tool_click", {
                    tool_name: rel.finalName,
                    tool_category: rel.category,
                    source_section: active.slug,
                  });
                  if (onSelectTool) {
                    e.preventDefault();
                    onSelectTool(rel.id);
                  }
                }}
              >
                <strong>{rel.finalName}</strong>
                <span>{rel.shortDesc}</span>
              </Link>
            ))}
          </div>

          {relatedConversions.length > 0 && (
            <div className="tool-seo-conv-row">
              <span className="tool-seo-conv-label">Popular workflows:</span>
              <div className="tool-seo-conv-links">
                {relatedConversions.map((conv) => (
                  <Link
                    key={conv.slug}
                    href={`/${conv.slug}`}
                    className="tool-seo-conv-chip"
                    onClick={() =>
                      trackEvent("related_tool_click", {
                        tool_name: conv.finalName,
                        tool_category: tool.category,
                        source_section: active.slug,
                      })
                    }
                  >
                    {conv.finalName}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </section>

        {active.faqs.length > 0 && (
          <section className="tool-seo-card tool-seo-faq">
            <h2>Frequently Asked Questions</h2>
            <div className="tool-seo-faq-list">
              {active.faqs.map((faq) => (
                <details key={faq.question} className="tool-seo-faq-item">
                  <summary>{faq.question}</summary>
                  <p>{faq.answer}</p>
                </details>
              ))}
            </div>
          </section>
        )}
      </div>
    </article>
  );
};
