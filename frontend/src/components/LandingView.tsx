"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LandingToolItem,
  resolveLandingTool,
} from "@/lib/landingTools";
import type { HomepageFaqGroup } from "@/lib/homepageFaqs";
import { trackEvent } from "@/lib/analytics";
import { ToolboxCoverGrid } from "./ToolboxCoverGrid";
import { SARKARI_ROUTE_META } from "@/components/sarkari/sarkariMeta";
import { AUDIO_TOOL_BY_SLUG } from "@/components/audio-toolbox/audioMeta";
import { Icon as AudioCatalogIcon, cards as AUDIO_CARDS, items as AUDIO_ITEMS } from "@/components/audio-toolbox/components/catalog";

const TOOL_ICON_NODES: Record<string, React.ReactNode> = {
  pdfConverter: (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <path d="M14 3v5h5" />
      <path d="M9 13h6" />
      <path d="M9 17h4" />
    </svg>
  ),
  customShapes: (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3l7.8 4.5v9L12 21l-7.8-4.5v-9z" />
      <circle cx="12" cy="3" r="1.4" fill="currentColor" />
      <circle cx="19.8" cy="16.5" r="1.4" fill="currentColor" />
      <circle cx="4.2" cy="16.5" r="1.4" fill="currentColor" />
    </svg>
  ),
  shapePresets: (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="8" height="8" rx="1.5" />
      <circle cx="17" cy="7" r="4" />
      <path d="M7 14l4 7H3z" />
      <rect x="14" y="14" width="7" height="7" rx="3.5" />
    </svg>
  ),
  shapeYourImage: (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 2v14a2 2 0 0 0 2 2h14" />
      <path d="M2 6h14a2 2 0 0 1 2 2v14" />
    </svg>
  ),
  imageExtractor: (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3v11" />
      <path d="M8 10l4 4 4-4" />
      <path d="M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" />
    </svg>
  ),
  ocr: (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 8V6a2 2 0 0 1 2-2h2" />
      <path d="M16 4h2a2 2 0 0 1 2 2v2" />
      <path d="M20 16v2a2 2 0 0 1-2 2h-2" />
      <path d="M8 20H6a2 2 0 0 1-2-2v-2" />
      <path d="M8.5 9h7" />
      <path d="M12 9v7" />
    </svg>
  ),
  pngColorOverlay: (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="9" cy="12" r="6" />
      <circle cx="15" cy="12" r="6" />
    </svg>
  ),
  imageConverter: (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 4l3 3-3 3" />
      <path d="M20 7H8a4 4 0 0 0-4 4" />
      <path d="M7 20l-3-3 3-3" />
      <path d="M4 17h12a4 4 0 0 0 4-4" />
    </svg>
  ),
  mp4ToGif: (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M8 5v14" />
      <path d="M16 5v14" />
      <path d="M3 9.5h5" />
      <path d="M3 14.5h5" />
      <path d="M16 9.5h5" />
      <path d="M16 14.5h5" />
    </svg>
  ),
  qrGenerator: (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <path d="M14 14h3v3h-3z" />
      <path d="M20 14h1" />
      <path d="M14 20h1" />
      <path d="M18 20h3v-3" />
    </svg>
  ),
  dataTransfer: (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="5" cy="12" r="2.5" />
      <circle cx="19" cy="12" r="2.5" />
      <path d="M8 12h8" />
      <path d="M13 9l3 3-3 3" />
    </svg>
  ),
  jsonConverter: (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 3H7a2 2 0 0 0-2 2v4a2 2 0 0 1-2 2 2 2 0 0 1 2 2v4a2 2 0 0 0 2 2h1" />
      <path d="M16 3h1a2 2 0 0 1 2 2v4a2 2 0 0 0 2 2 2 2 0 0 0-2 2v4a2 2 0 0 1-2 2h-1" />
    </svg>
  ),
  colorPalette: (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3a9 9 0 1 0 0 18c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.3-.3-.4-.5-.8-.5-1.3 0-1.1.9-2 2-2h2.3A3.7 3.7 0 0 0 21 11.7C21 6.9 17 3 12 3z" />
      <circle cx="7.5" cy="11" r="1" fill="currentColor" />
      <circle cx="11" cy="7" r="1" fill="currentColor" />
      <circle cx="16" cy="8" r="1" fill="currentColor" />
    </svg>
  ),
  svgOptimizer: (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M13 2L4 14h7l-1 8 9-12h-7z" />
    </svg>
  ),
  photoSigResizer: (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M15 3h6v6" />
      <path d="M9 21H3v-6" />
      <path d="M21 3l-7 7" />
      <path d="M3 21l7-7" />
    </svg>
  ),
  imageToCss: (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 8l-4 4 4 4" />
      <path d="M16 8l4 4-4 4" />
      <path d="M13.5 6l-3 12" />
    </svg>
  ),
  pdfToExcel: (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M3 9h18" />
      <path d="M3 15h18" />
      <path d="M9 3v18" />
      <path d="M15 9v12" />
    </svg>
  ),
  pdfToWord: (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <path d="M14 3v5h5" />
      <path d="M8.5 12.5l1.2 4.5 1.3-3 1.3 3 1.2-4.5" />
    </svg>
  ),
};

type PopularLink = {
  id: string;
  finalName: string;
  href: string;
  category: string;
  color: string;
  rgb: string;
  icon: React.ReactNode;
  workspaceId?: string;
};

const POPULAR_NEEPANK_IDS = [
  "pdf-converter",
  "pdf-to-excel",
  "pdf-to-word",
  "extractor",
  "photo-resizer",
  "qr-generator",
  "ocr",
  "format-converter",
] as const;

const SARKARI_POPULAR: PopularLink[] = [
  { id: "exam-practice", finalName: "Government Exam Practice Tests", href: SARKARI_ROUTE_META.pdf.path, icon: TOOL_ICON_NODES.pdfConverter },
  { id: "mock-test-papers", finalName: "Mock Test Papers", href: `${SARKARI_ROUTE_META.pdf.path}?view=mock-tests`, icon: TOOL_ICON_NODES.pdfToWord },
  { id: "paper-to-mock-test", finalName: "PDF Paper to Mock Test", href: `${SARKARI_ROUTE_META.pdf.path}?view=upload-paper`, icon: TOOL_ICON_NODES.imageExtractor },
  { id: "exam-photo-signature", finalName: "Prepare Photo & Signature", href: SARKARI_ROUTE_META.photo.path, icon: TOOL_ICON_NODES.photoSigResizer },
  { id: "typing-test", finalName: "Typing Test", href: SARKARI_ROUTE_META.typing.path, icon: TOOL_ICON_NODES.jsonConverter },
].map(tool => ({ ...tool, category: "Sarkari", color: "#cf8a25", rgb: "207, 138, 37" }));

const AUDIO_POPULAR_META = [
  ["ai-stem-splitter", "AI Stem Splitter"],
  ["video-to-audio", "Video to Audio Converter"],
  ["key-bpm-finder", "Key & BPM Finder"],
  ["noise-reduction", "Noise Reduction"],
  ["pitch", "Pitch & Tempo Shifter"],
] as const;

const AUDIO_POPULAR: PopularLink[] = AUDIO_POPULAR_META.flatMap(([slug, label]) => {
  const route = AUDIO_TOOL_BY_SLUG.get(slug);
  if (!route) return [];
  const card = AUDIO_CARDS.find(item => item[0] === route.id);
  const catalogItem = AUDIO_ITEMS[route.id];
  const color = card?.[2] ?? catalogItem?.[3] ?? "#42c69c";
  const hex = color.replace("#", "");
  const rgb = [0, 2, 4].map(start => parseInt(hex.slice(start, start + 2), 16)).join(", ");
  const iconPath = card?.[3] ?? catalogItem?.[4];
  return [{
    id: `audio-${slug}`,
    finalName: label,
    href: route.path,
    category: "Audio",
    color,
    rgb,
    icon: iconPath ? <AudioCatalogIcon d={iconPath} /> : TOOL_ICON_NODES.imageConverter,
  }];
});

interface LandingViewProps {
  tools: LandingToolItem[];
  popularTools: LandingToolItem[];
  faqGroups: HomepageFaqGroup[];
  totalFaqCount: number;
  howAndAboutSlot: React.ReactNode;
  footerSlot: React.ReactNode;
  onOpenTool?: (toolId?: string) => void;
}

export const LandingView: React.FC<LandingViewProps> = ({
  tools,
  popularTools,
  faqGroups,
  totalFaqCount,
  howAndAboutSlot,
  footerSlot,
  onOpenTool,
}) => {
  const router = useRouter();
  const curatedPopularTools = useMemo((): PopularLink[] => {
    const byId = new Map([...tools, ...popularTools].map(tool => [tool.id, tool]));
    const selected = POPULAR_NEEPANK_IDS.flatMap(id => {
      const tool = byId.get(id);
      return tool ? [{
        id: tool.id,
        finalName: tool.finalName,
        href: `/${tool.slug}`,
        category: tool.category,
        color: tool.color,
        rgb: tool.rgb,
        icon: TOOL_ICON_NODES[tool.icon],
        workspaceId: tool.id,
      }] : [];
    });
    return [...selected, ...SARKARI_POPULAR, ...AUDIO_POPULAR];
  }, [tools, popularTools]);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [activeFaqGroup, setActiveFaqGroup] = useState<string>("general");
  const [faqQuery, setFaqQuery] = useState<string>("");
  const trimmedFaqQuery = faqQuery.trim().toLowerCase();
  const visibleFaqGroups = useMemo(() => {
    if (trimmedFaqQuery) {
      return faqGroups.map((group) => ({
        ...group,
        items: group.items.filter((item) => {
          const answerText = item.segments
            .map((s) => (typeof s === "string" ? s : s.label))
            .join("")
            .toLowerCase();
          return (
            item.question.toLowerCase().includes(trimmedFaqQuery) ||
            answerText.includes(trimmedFaqQuery) ||
            group.title.toLowerCase().includes(trimmedFaqQuery)
          );
        }),
      })).filter((group) => group.items.length > 0);
    }
    return faqGroups.filter(
      (group) => activeFaqGroup === "all" || activeFaqGroup === group.id,
    );
  }, [activeFaqGroup, faqGroups, trimmedFaqQuery]);

  const totalVisibleFaqs = useMemo(
    () => visibleFaqGroups.reduce((acc, g) => acc + g.items.length, 0),
    [visibleFaqGroups],
  );
  const [scrolled, setScrolled] = useState<boolean>(false);
  const [mobileNavOpen, setMobileNavOpen] = useState<boolean>(false);

  // Support legacy query parameter deep links (?tool=..., ?view=toolbox, ?app=true)
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const toolParam = params.get("tool");
      const viewParam = params.get("view");
      const appParam = params.get("app");

      if (toolParam) {
        const resolved = resolveLandingTool(tools, toolParam);
        if (resolved) {
          router.replace(`/${resolved.slug}`);
          return;
        }
      }
      if (viewParam === "toolbox" || appParam === "true") {
        router.replace("/neepank-toolbox");
      }
    } catch {}
  }, [router, tools]);

  // Initialize theme
  useEffect(() => {
    try {
      const saved = localStorage.getItem("neepank-theme");
      if (saved === "dark" || saved === "light") {
        document.documentElement.setAttribute("data-theme", saved);
        queueMicrotask(() => setTheme(saved));
        return;
      }
    } catch {}

    if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      document.documentElement.setAttribute("data-theme", "dark");
      queueMicrotask(() => setTheme("dark"));
    } else {
      document.documentElement.setAttribute("data-theme", "light");
      queueMicrotask(() => setTheme("light"));
    }
  }, []);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("neepank-theme", next);
    } catch {}
  };

  // Sticky nav scroll detection
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 25);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Card mouse spotlight handler
  const handleCardMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    e.currentTarget.style.setProperty("--mouse-x", `${x.toFixed(1)}%`);
    e.currentTarget.style.setProperty("--mouse-y", `${y.toFixed(1)}%`);
  };

  const renderPopularToolButton = (tool: PopularLink) => (
    <Link
      key={`popular_tools-${tool.id}`}
      href={tool.href}
      prefetch={false}
      className="nk-popular-btn"
      onMouseMove={handleCardMouseMove}
      onClick={(e) => {
        trackEvent("popular_tool_click", {
          tool_name: tool.finalName,
          tool_category: tool.category,
          source_section: "popular_tools",
        });
        if (onOpenTool && tool.workspaceId) {
          e.preventDefault();
          onOpenTool(tool.workspaceId);
        }
      }}
      style={
        {
          "--tool-color": tool.color,
          "--tool-rgb": tool.rgb,
        } as React.CSSProperties
      }
    >
      <span className="nk-popular-btn-icon" aria-hidden="true">
        {tool.icon}
      </span>
      <span className="nk-popular-btn-text">{tool.finalName}</span>
      <span className="nk-popular-btn-arrow" aria-hidden="true">
        →
      </span>
    </Link>
  );

  return (
    <div className="nk-landing" data-theme={theme} id="top">
      {/* 1) STICKY TOP NAVIGATION */}
      <header className={`nk-header ${scrolled ? "nk-scrolled" : ""}`} role="banner">
        <div className="nk-container">
          <div className="nk-nav-inner">
            <a href="#top" className="nk-brand" aria-label="Neepank Toolbox Home">
              <img
                src="/landing/assets/neepank-logo.webp"
                alt="Neepank Toolbox"
                className="nk-brand-logo-img"
                width={143}
                height={32}
                decoding="async"
              />
            </a>

            <nav className="nk-nav-links" aria-label="Main Navigation">
              <a href="#popular-tools" className="nk-nav-link">
                Popular
              </a>
              <a href="#hero" className="nk-nav-link">
                Toolboxes
              </a>
              <Link href="/about" prefetch={false} className="nk-nav-link">
                About
              </Link>
              <a href="#how-it-works" className="nk-nav-link">
                How it works
              </a>
              <a href="#faq" className="nk-nav-link">
                FAQ
              </a>

              <button
                type="button"
                className="nk-theme-toggle nk-nav-theme-btn"
                onClick={toggleTheme}
                aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
                title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              >
                <svg
                  className="nk-theme-svg nk-theme-sun"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="5" />
                  <line x1="12" y1="1" x2="12" y2="3" />
                  <line x1="12" y1="21" x2="12" y2="23" />
                  <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                  <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                  <line x1="1" y1="12" x2="3" y2="12" />
                  <line x1="21" y1="12" x2="23" y2="12" />
                  <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                  <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                </svg>
                <svg
                  className="nk-theme-svg nk-theme-moon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>
              </button>

              <button
                type="button"
                className="nk-mobile-menu-btn"
                onClick={() => setMobileNavOpen((v) => !v)}
                aria-expanded={mobileNavOpen}
                aria-controls="nk-mobile-drawer"
                aria-label={mobileNavOpen ? "Close navigation menu" : "Open navigation menu"}
              >
                {mobileNavOpen ? (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                    <line x1="3" y1="6" x2="21" y2="6" />
                    <line x1="3" y1="12" x2="21" y2="12" />
                    <line x1="3" y1="18" x2="21" y2="18" />
                  </svg>
                )}
              </button>
            </nav>
          </div>

          {mobileNavOpen && (
            <nav
              id="nk-mobile-drawer"
              className="nk-mobile-drawer"
              aria-label="Mobile Navigation"
            >
              <a
                href="#popular-tools"
                className="nk-mobile-drawer-link"
                onClick={() => setMobileNavOpen(false)}
              >
                Popular Tools
              </a>
              <a
                href="#hero"
                className="nk-mobile-drawer-link"
                onClick={() => setMobileNavOpen(false)}
              >
                Toolboxes
              </a>
              <Link
                href="/about"
                prefetch={false}
                className="nk-mobile-drawer-link"
                onClick={() => setMobileNavOpen(false)}
              >
                About
              </Link>
              <a
                href="#how-it-works"
                className="nk-mobile-drawer-link"
                onClick={() => setMobileNavOpen(false)}
              >
                How It Works
              </a>
              <a
                href="#faq"
                className="nk-mobile-drawer-link"
                onClick={() => setMobileNavOpen(false)}
              >
                FAQ
              </a>
              <Link
                href="/neepank-toolbox"
                prefetch={false}
                className="nk-mobile-drawer-cta"
                onClick={(e) => {
                  setMobileNavOpen(false);
                  trackEvent("explore_tools_click", { source_section: "mobile_drawer" });
                  if (onOpenTool) {
                    e.preventDefault();
                    onOpenTool();
                  }
                }}
              >
                Open Toolbox Workspace →
              </Link>
            </nav>
          )}
        </div>
      </header>

      <main>
        {/* 1) ANIMATED HERO COVER BANNER */}
        <ToolboxCoverGrid />

        {/* 2) POPULAR TOOLS SECTION */}
        <section
          className="nk-popular-section"
          id="popular-tools"
          aria-labelledby="popular-tools-heading"
        >
          <div className="nk-container">
            <div className="nk-section-header nk-popular-header">
              <div>
                <h2 id="popular-tools-heading" className="nk-section-heading">
                  Popular Tools
                </h2>
              </div>
            </div>

            <div className="nk-popular-btn-grid">
              {curatedPopularTools.map(renderPopularToolButton)}
            </div>
          </div>
        </section>

        {/* 5) SERVER-RENDERED BENEFITS & INFORMATIONAL SECTIONS */}
        {howAndAboutSlot}

        {/* 6) SEO-FRIENDLY CONTENT AND FAQS */}
        <section className="nk-faq-section" id="faq" aria-labelledby="faq-heading">
          <div className="nk-container">
            <div className="nk-faq-header-card">
              <div className="nk-faq-header-copy">
                <span className="nk-section-label">HELP CENTER · {totalFaqCount} QUESTIONS</span>
                <h2 id="faq-heading" className="nk-how-title">
                  Frequently Asked Questions About Neepank&apos;s Free Online Tools
                </h2>
                <p className="nk-faq-header-sub">
                  Browse by topic or search across PDF, image, OCR, P2P transfer, Sarkari Toolbox, and Audio Toolbox guides.
                </p>
              </div>
              <div className="nk-faq-search-wrap">
                <svg
                  className="nk-faq-search-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                <input
                  type="search"
                  className="nk-faq-search-input"
                  value={faqQuery}
                  onChange={(e) => setFaqQuery(e.target.value)}
                  placeholder={`Search all ${totalFaqCount} questions…`}
                  aria-label="Search frequently asked questions"
                />
                {faqQuery && (
                  <button
                    type="button"
                    className="nk-faq-search-clear"
                    onClick={() => setFaqQuery("")}
                    aria-label="Clear FAQ search"
                  >
                    ×
                  </button>
                )}
              </div>
            </div>

            <div className="nk-faq-workspace">
              <div className="nk-faq-sidebar" role="region" aria-label="FAQ topics">
                <button
                  type="button"
                  className={`nk-faq-topic-btn ${activeFaqGroup === "all" && !trimmedFaqQuery ? "nk-active" : ""}`}
                  onClick={() => {
                    setFaqQuery("");
                    setActiveFaqGroup("all");
                  }}
                  aria-pressed={activeFaqGroup === "all" && !trimmedFaqQuery}
                >
                  <span className="nk-faq-topic-num">★</span>
                  <span className="nk-faq-topic-label">All Topics</span>
                  <span className="nk-faq-topic-count">{totalFaqCount}</span>
                </button>
                {faqGroups.map((group) => {
                  const isActive = activeFaqGroup === group.id && !trimmedFaqQuery;
                  return (
                    <button
                      key={group.id}
                      type="button"
                      className={`nk-faq-topic-btn ${isActive ? "nk-active" : ""}`}
                      onClick={() => {
                        setFaqQuery("");
                        setActiveFaqGroup(group.id);
                      }}
                      aria-pressed={isActive}
                    >
                      <span className="nk-faq-topic-num">{group.number}</span>
                      <span className="nk-faq-topic-label">{group.shortLabel}</span>
                      <span className="nk-faq-topic-count">{group.items.length}</span>
                    </button>
                  );
                })}
              </div>

              <div className="nk-faq-panel">
                {visibleFaqGroups.length > 0 ? (
                  <div className="nk-faq-groups">
                    {trimmedFaqQuery && (
                      <div className="nk-faq-search-status">
                        Showing <strong>{totalVisibleFaqs}</strong> matching question
                        {totalVisibleFaqs === 1 ? "" : "s"} for &ldquo;{faqQuery.trim()}&rdquo;
                      </div>
                    )}
                    {visibleFaqGroups.map((group) => (
                      <div key={group.id} className="nk-faq-group">
                        <div className="nk-faq-group-head">
                          <span className="nk-faq-group-badge">Section {group.number}</span>
                          <h3 className="nk-faq-group-title">{group.title}</h3>
                        </div>
                        <div className="nk-faq-list">
                          {group.items.map((faq) => (
                            <details key={faq.number} className="nk-faq-item">
                              <summary className="nk-faq-question">
                                <span className="nk-faq-q-left">
                                  <span className="nk-faq-q-num">
                                    {String(faq.number).padStart(2, "0")}
                                  </span>
                                  <span>{faq.question}</span>
                                </span>
                              </summary>
                              <p className="nk-faq-answer">
                                {faq.segments.map((seg, idx) => {
                                  if (typeof seg === "string") {
                                    return <React.Fragment key={idx}>{seg}</React.Fragment>;
                                  }
                                  if (seg.href.startsWith("mailto:")) {
                                    return (
                                      <a key={idx} href={seg.href}>
                                        {seg.label}
                                      </a>
                                    );
                                  }
                                  return (
                                    <Link key={idx} href={seg.href} prefetch={false}>
                                      {seg.label}
                                    </Link>
                                  );
                                })}
                              </p>
                            </details>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="nk-faq-empty">
                    <p>No questions matched &ldquo;{faqQuery.trim()}&rdquo;.</p>
                    <button
                      type="button"
                      className="nk-empty-btn"
                      onClick={() => setFaqQuery("")}
                    >
                      Show all {totalFaqCount} questions
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 9) EXISTING FOOTER */}
      {footerSlot}
    </div>
  );
};
