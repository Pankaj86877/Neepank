"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CATEGORY_FILTERS,
  POPULAR_TOOLS,
  TOOLS_REGISTRY,
  ToolRegistryEntry,
  resolveToolByIdOrSlug,
  searchTools,
} from "@/lib/toolsRegistry";
import { HOMEPAGE_FAQ_GROUPS, HOMEPAGE_FAQS } from "@/lib/homepageFaqs";
import { trackEvent } from "@/lib/analytics";
import { JsonLdScript, buildHomepageJsonLd } from "@/components/seo/StructuredData";
import { NeepankCoverBanner } from "./NeepankCoverBanner";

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

interface LandingViewProps {
  onOpenTool?: (toolId?: string) => void;
}

export const LandingView: React.FC<LandingViewProps> = ({ onOpenTool }) => {
  const router = useRouter();
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [activeCategory, setActiveCategory] = useState<string>("All Tools");
  const [activeFaqGroup, setActiveFaqGroup] = useState<string>("general");
  const [faqQuery, setFaqQuery] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const trimmedFaqQuery = faqQuery.trim().toLowerCase();
  const visibleFaqGroups = useMemo(() => {
    if (trimmedFaqQuery) {
      return HOMEPAGE_FAQ_GROUPS.map((group) => ({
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
    return HOMEPAGE_FAQ_GROUPS.filter(
      (group) => activeFaqGroup === "all" || activeFaqGroup === group.id,
    );
  }, [activeFaqGroup, trimmedFaqQuery]);

  const totalVisibleFaqs = useMemo(
    () => visibleFaqGroups.reduce((acc, g) => acc + g.items.length, 0),
    [visibleFaqGroups],
  );
  const [scrolled, setScrolled] = useState<boolean>(false);
  const [mobileNavOpen, setMobileNavOpen] = useState<boolean>(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchEventTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Support legacy query parameter deep links (?tool=..., ?view=toolbox, ?app=true)
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const toolParam = params.get("tool");
      const viewParam = params.get("view");
      const appParam = params.get("app");

      if (toolParam) {
        const resolved = resolveToolByIdOrSlug(toolParam);
        if (resolved) {
          router.replace(`/${resolved.slug}`);
          return;
        }
      }
      if (viewParam === "toolbox" || appParam === "true") {
        router.replace("/neepank-toolbox");
      }
    } catch {}
  }, [router]);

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

  // Global hotkey '/' to focus search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === "/" &&
        searchInputRef.current &&
        document.activeElement !== searchInputRef.current
      ) {
        const activeTag = document.activeElement
          ? document.activeElement.tagName.toLowerCase()
          : "";
        if (activeTag !== "input" && activeTag !== "textarea") {
          e.preventDefault();
          searchInputRef.current.focus();
          searchInputRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Smart search results across all 16 tools (Section 7)
  const searchResults = useMemo(
    () => searchTools(TOOLS_REGISTRY, searchQuery),
    [searchQuery]
  );

  // Filtered tools inside Explore All Tools (maintains priority order inside category)
  const categoryFilteredTools = useMemo(() => {
    const baseList =
      activeCategory === "All Tools"
        ? TOOLS_REGISTRY
        : TOOLS_REGISTRY.filter((t) => t.category === activeCategory);

    if (!searchQuery.trim()) return baseList;
    return searchTools(baseList, searchQuery);
  }, [activeCategory, searchQuery]);

  // Privacy-safe search engagement signal (never transmits raw search string)
  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    if (searchEventTimerRef.current) {
      clearTimeout(searchEventTimerRef.current);
    }
    if (value.trim().length >= 2) {
      searchEventTimerRef.current = setTimeout(() => {
        trackEvent("tool_search", { source_section: "homepage_search" });
      }, 800);
    }
  };

  // Card mouse spotlight handler
  const handleCardMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    e.currentTarget.style.setProperty("--mouse-x", `${x.toFixed(1)}%`);
    e.currentTarget.style.setProperty("--mouse-y", `${y.toFixed(1)}%`);
  };

  const renderPopularToolButton = (tool: ToolRegistryEntry) => (
    <Link
      key={`popular_tools-${tool.id}`}
      href={`/${tool.slug}`}
      className="nk-popular-btn"
      onMouseMove={handleCardMouseMove}
      onClick={(e) => {
        trackEvent("popular_tool_click", {
          tool_name: tool.finalName,
          tool_category: tool.category,
          source_section: "popular_tools",
        });
        if (onOpenTool) {
          e.preventDefault();
          onOpenTool(tool.id);
        }
      }}
      style={
        {
          "--tool-color": tool.color,
          "--tool-rgb": tool.rgb,
        } as React.CSSProperties
      }
      aria-label={`${tool.finalName} — ${tool.landingDesc}`}
    >
      <span className="nk-popular-btn-icon" aria-hidden="true">
        {TOOL_ICON_NODES[tool.icon]}
      </span>
      <span className="nk-popular-btn-text">{tool.finalName}</span>
      <span className="nk-popular-btn-arrow" aria-hidden="true">
        →
      </span>
    </Link>
  );

  const renderToolCard = (
    tool: ToolRegistryEntry,
    sourceSection: "popular_tools" | "all_tools" | "search_results",
    isPopular = false
  ) => (
    <Link
      key={`${sourceSection}-${tool.id}`}
      href={`/${tool.slug}`}
      className={`nk-tool-card ${isPopular ? "nk-popular-card" : ""}`}
      onMouseMove={handleCardMouseMove}
      onClick={(e) => {
        trackEvent(isPopular ? "popular_tool_click" : "tool_open", {
          tool_name: tool.finalName,
          tool_category: tool.category,
          source_section: sourceSection,
        });
        if (onOpenTool) {
          e.preventDefault();
          onOpenTool(tool.id);
        }
      }}
      style={
        {
          "--tool-color": tool.color,
          "--tool-rgb": tool.rgb,
        } as React.CSSProperties
      }
      aria-label={`${tool.finalName} — ${tool.landingDesc}`}
    >
      <div className="nk-card-thumb-wrap">
        <div className="nk-thumb-badge-row">
          <span className="nk-card-num">{isPopular ? `TOP ${tool.num}` : tool.num}</span>
          <span className="nk-card-category">{tool.category}</span>
        </div>
        <div className="nk-card-thumb-fallback" aria-hidden="true">
          <div className="nk-thumb-pattern"></div>
          <div className="nk-thumb-icon-box">
            <span className="nk-thumb-svg-icon">{TOOL_ICON_NODES[tool.icon]}</span>
          </div>
        </div>
      </div>
      <div className="nk-card-body">
        <h3 className="nk-card-title">{tool.finalName}</h3>
        <p className="nk-card-desc">{tool.landingDesc}</p>
        <span className="nk-card-btn">
          Explore the Tool <span className="nk-arrow-icon" aria-hidden="true">→</span>
        </span>
      </div>
    </Link>
  );

  return (
    <div className="nk-landing" data-theme={theme} id="top">
      <JsonLdScript data={buildHomepageJsonLd(HOMEPAGE_FAQS)} />

      {/* 1) STICKY TOP NAVIGATION */}
      <header className={`nk-header ${scrolled ? "nk-scrolled" : ""}`} role="banner">
        <div className="nk-container">
          <div className="nk-nav-inner">
            <a href="#top" className="nk-brand" aria-label="Neepank Toolbox Home">
              <img
                src="/landing/assets/neepank-logo.png"
                alt="Neepank Toolbox"
                className="nk-brand-logo-img"
              />
            </a>

            <nav className="nk-nav-links" aria-label="Main Navigation">
              <a href="#popular-tools" className="nk-nav-link">
                Popular
              </a>
              <a href="#tools" className="nk-nav-link">
                All Tools
              </a>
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
                href="#tool-search"
                className="nk-mobile-drawer-link"
                onClick={() => setMobileNavOpen(false)}
              >
                Quick Tool Finder
              </a>
              <a
                href="#popular-tools"
                className="nk-mobile-drawer-link"
                onClick={() => setMobileNavOpen(false)}
              >
                Popular Tools
              </a>
              <a
                href="#tools"
                className="nk-mobile-drawer-link"
                onClick={() => setMobileNavOpen(false)}
              >
                Explore All Tools
              </a>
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
        <NeepankCoverBanner />

        {/* 2) POPULAR TOOLS SECTION */}
        <section
          className="nk-popular-section"
          id="popular-tools"
          aria-labelledby="popular-tools-heading"
        >
          <div className="nk-container">
            <div className="nk-section-header nk-popular-header">
              <div>
                <span className="nk-section-label">RECOMMENDED STARTING POINTS</span>
                <h2 id="popular-tools-heading" className="nk-section-heading">
                  Popular Tools
                </h2>
              </div>
              <div className="nk-popular-actions">
                <Link
                  href="/neepank-toolbox"
                  className="nk-neepank-entry-btn"
                  onClick={(e) => {
                    trackEvent("explore_tools_click", { source_section: "popular_tools" });
                    if (onOpenTool) {
                      e.preventDefault();
                      onOpenTool();
                    }
                  }}
                >
                  <span className="nk-neepank-icon-wrap" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="nk-neepank-grid-svg">
                      <rect x="3" y="3" width="7" height="7" rx="1.5" />
                      <rect x="14" y="3" width="7" height="7" rx="1.5" />
                      <rect x="3" y="14" width="7" height="7" rx="1.5" />
                      <rect x="14" y="14" width="7" height="7" rx="1.5" />
                    </svg>
                  </span>
                  <span className="nk-sarkari-label-group">
                    <span className="nk-sarkari-title">Neepank Toolbox</span>
                  </span>
                  <span className="nk-arrow-icon" aria-hidden="true">→</span>
                </Link>
                <Link
                  href="/sarkari-toolbox"
                  className="nk-sarkari-entry-btn"
                  onClick={() =>
                    trackEvent("popular_tool_click", {
                      tool_name: "Sarkari Exam Practice",
                      source_section: "popular_tools",
                    })
                  }
                >
                  <span className="nk-sarkari-gif-wrap" aria-hidden="true">
                    <img
                      src="/landing/assets/sarkari-prep.gif"
                      alt=""
                      className="nk-sarkari-gif"
                      width={54}
                      height={40}
                    />
                  </span>
                  <span className="nk-sarkari-label-group">
                    <span className="nk-sarkari-title">Sarkari Toolbox</span>
                  </span>
                  <span className="nk-new-badge">NEW</span>
                  <span className="nk-arrow-icon" aria-hidden="true">→</span>
                </Link>
                <Link
                  href="/audio-toolbox"
                  className="nk-audio-entry-btn"
                  onClick={() =>
                    trackEvent("popular_tool_click", {
                      tool_name: "Audio Toolbox",
                      source_section: "popular_tools",
                    })
                  }
                >
                  <span className="nk-audio-icon-wrap" aria-hidden="true">
                    <svg viewBox="0 0 36 24" fill="none" className="nk-audio-eq-svg">
                      <rect x="4" y="9" width="3.5" height="6" rx="1.75" fill="#7ceb8a" className="nk-eq-bar nk-eq-b1" />
                      <rect x="10.5" y="5" width="3.5" height="14" rx="1.75" fill="#78b6ff" className="nk-eq-bar nk-eq-b2" />
                      <rect x="17" y="2.5" width="3.5" height="19" rx="1.75" fill="#bb9dff" className="nk-eq-bar nk-eq-b3" />
                      <rect x="23.5" y="6.5" width="3.5" height="11" rx="1.75" fill="#7ceb8a" className="nk-eq-bar nk-eq-b4" />
                      <rect x="30" y="9.5" width="3.5" height="5" rx="1.75" fill="#78b6ff" className="nk-eq-bar nk-eq-b5" />
                    </svg>
                  </span>
                  <span className="nk-sarkari-label-group">
                    <span className="nk-sarkari-title">Audio Toolbox</span>
                  </span>
                  <span className="nk-audio-new-badge">NEW</span>
                  <span className="nk-arrow-icon" aria-hidden="true">→</span>
                </Link>
              </div>
            </div>

            <div className="nk-popular-btn-grid">
              {POPULAR_TOOLS.map((tool) => renderPopularToolButton(tool))}
            </div>
          </div>
        </section>

        {/* 3) QUICK TOOL FINDER (AFTER POPULAR TOOLS) */}
        <section className="nk-search-band" id="tool-search" aria-label="Quick Tool Finder">
          <div className="nk-container">
            <div className="nk-search-band-inner">
              <div className="nk-search-band-head">
                <span className="nk-section-label">QUICK TOOL FINDER</span>
                <div className="nk-header-controls-right">
                  <button
                    type="button"
                    className="nk-theme-toggle nk-section-theme-btn"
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
                    <span className="nk-theme-btn-label">
                      {theme === "dark" ? "Dark" : "Light"}
                    </span>
                  </button>
                  <span className="nk-tool-count-badge">
                    {searchQuery.trim()
                      ? `${searchResults.length} ${searchResults.length === 1 ? "Match" : "Matches"}`
                      : `${TOOLS_REGISTRY.length} Tools`}
                  </span>
                </div>
              </div>

              <div className="nk-search-box nk-search-box-wide">
                <svg
                  className="nk-search-icon"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <circle cx="8.5" cy="8.5" r="5.5" />
                  <path d="M13 13L17.5 17.5" strokeLinecap="round" />
                </svg>
                <input
                  ref={searchInputRef}
                  type="search"
                  id="nk-tool-search"
                  className="nk-search-input"
                  placeholder="Find the tool you need..."
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") {
                      setSearchQuery("");
                      searchInputRef.current?.blur();
                    } else if (e.key === "Enter" && searchQuery.trim() && searchResults.length > 0) {
                      const topMatch = searchResults[0];
                      trackEvent("tool_open", {
                        tool_name: topMatch.finalName,
                        tool_category: topMatch.category,
                        source_section: "search_enter",
                      });
                      router.push(`/${topMatch.slug}`);
                    }
                  }}
                  autoComplete="off"
                  aria-label="Find the tool you need"
                />
                {searchQuery && (
                  <button
                    type="button"
                    id="nk-search-clear"
                    className="nk-search-clear-btn"
                    onClick={() => {
                      setSearchQuery("");
                      searchInputRef.current?.focus();
                    }}
                    aria-label="Clear search"
                  >
                    ×
                  </button>
                )}
                <kbd className="nk-search-kbd" title="Press / to focus search">
                  /
                </kbd>
              </div>

              <div className="nk-search-hints" aria-label="Example searches">
                <span className="nk-search-hint-label">Try:</span>
                {[
                  "JPG to PDF",
                  "PDF to JPG",
                  "Extract images from PDF",
                  "Signature to 20 KB",
                  "OCR online",
                  "HEIC to JPG",
                  "Video to GIF",
                ].map((hint) => (
                  <button
                    key={hint}
                    type="button"
                    className="nk-search-hint-pill"
                    onClick={() => {
                      handleSearchChange(hint);
                      searchInputRef.current?.focus();
                    }}
                  >
                    {hint}
                  </button>
                ))}
              </div>
            </div>

            {/* Instant Search Results Preview when typing */}
            {searchQuery.trim() !== "" && (
              <div className="nk-search-results-wrap" aria-live="polite">
                {searchResults.length > 0 ? (
                  <div className="nk-tools-grid">
                    {searchResults.map((tool) => renderToolCard(tool, "search_results", false))}
                  </div>
                ) : (
                  <div id="nk-tools-empty-state" className="nk-empty-state" style={{ display: "flex" }}>
                    <div className="nk-empty-icon" aria-hidden="true">
                      🔍
                    </div>
                    <h3 className="nk-empty-title">
                      No tools found matching &ldquo;{searchQuery}&rdquo;
                    </h3>
                    <p className="nk-empty-sub">
                      Try keywords like &ldquo;JPG to PDF&rdquo;, &ldquo;PDF to JPG&rdquo;, &ldquo;OCR&rdquo;, &ldquo;Photo to 50 KB&rdquo;, or clear the search to browse all tools.
                    </p>
                    <button
                      type="button"
                      className="nk-empty-btn"
                      onClick={() => {
                        setSearchQuery("");
                        searchInputRef.current?.focus();
                      }}
                    >
                      Clear search
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        {/* 4) EXPLORE ALL TOOLS SECTION WITH CATEGORY FILTERS */}
        <section className="nk-tools-section" id="tools" aria-labelledby="tools-heading">
          <div className="nk-container">
            <div className="nk-section-header">
              <div className="nk-section-label-row">
                <div>
                  <span className="nk-section-label">NEEPANK TOOLBOX — COMPLETE DIRECTORY</span>
                  <h2 id="tools-heading" className="nk-section-heading">
                    Explore All Tools
                  </h2>
                </div>
                <span id="nk-tool-count" className="nk-tool-count-badge">
                  {activeCategory === "All Tools"
                    ? `${categoryFilteredTools.length} Tools`
                    : `${categoryFilteredTools.length} in ${activeCategory}`}
                </span>
              </div>

              <div className="nk-controls-bar">
                <div className="nk-filter-row" role="group" aria-label="Filter tools by category">
                  {CATEGORY_FILTERS.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      className={`nk-filter-chip ${activeCategory === cat ? "nk-active" : ""}`}
                      onClick={() => {
                        setActiveCategory(cat);
                        trackEvent("category_select", {
                          tool_category: cat,
                          source_section: "explore_all_tools",
                        });
                      }}
                      aria-pressed={activeCategory === cat}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="nk-tools-grid">
              {categoryFilteredTools.map((tool) => renderToolCard(tool, "all_tools", false))}
              {categoryFilteredTools.length === 0 && (
                <div className="nk-empty-state" style={{ display: "flex" }}>
                  <div className="nk-empty-icon" aria-hidden="true">
                    🔍
                  </div>
                  <h3 className="nk-empty-title">
                    No matching tools in {activeCategory}
                  </h3>
                  <p className="nk-empty-sub">
                    Reset filters or clear your search query to see all {TOOLS_REGISTRY.length} browser tools.
                  </p>
                  <button
                    type="button"
                    className="nk-empty-btn"
                    onClick={() => {
                      setSearchQuery("");
                      setActiveCategory("All Tools");
                    }}
                  >
                    Show All Tools
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 5) EXISTING BENEFITS & INFORMATIONAL SECTIONS */}
        <section className="nk-how-section" id="how-it-works" aria-labelledby="how-heading">
          <div className="nk-container">
            <div className="nk-how-header">
              <h2 id="how-heading" className="nk-how-title">
                How It Works
              </h2>
              <p className="nk-how-sub">
                Fast, browser-based digital productivity tools with zero software installation.
              </p>
            </div>

            <div className="nk-how-grid">
              <div className="nk-how-card">
                <div className="nk-how-step-num">1</div>
                <h3 className="nk-how-step-title">Pick a tool</h3>
                <p className="nk-how-step-desc">
                  Choose from PDF, image, OCR, sharing, video, design, and developer utilities.
                </p>
              </div>

              <div className="nk-how-card">
                <div className="nk-how-step-num">2</div>
                <h3 className="nk-how-step-title">Add your file</h3>
                <p className="nk-how-step-desc">
                  Drop images, documents, videos, or data files directly inside your browser tab.
                </p>
              </div>

              <div className="nk-how-card">
                <div className="nk-how-step-num">3</div>
                <h3 className="nk-how-step-title">Download your result</h3>
                <p className="nk-how-step-desc">
                  Adjust sizing, quality, or formatting and save your output right away.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="nk-seo-info-section" id="about-neepank" aria-labelledby="about-heading">
          <div className="nk-container">
            <div className="nk-seo-info-card">
              <div className="nk-seo-info-header">
                <span className="nk-section-label">EVERYDAY DIGITAL PRODUCTIVITY</span>
                <h2 id="about-heading" className="nk-section-heading">
                  Practical Online Tools for Students, Professionals, Designers &amp; Developers
                </h2>
                <p className="nk-section-sub">
                  Neepank brings together {TOOLS_REGISTRY.length} focused utilities in one clean workspace so you can handle everyday file tasks directly from desktop or mobile browsers.
                </p>
              </div>

              <div className="nk-seo-info-grid">
                <div className="nk-seo-info-block">
                  <h3>For Students &amp; Job Applicants</h3>
                  <p>
                    Combine scanned notes and forms using{" "}
                    <Link href="/jpg-to-pdf">JPG to PDF</Link> or{" "}
                    <Link href="/png-to-pdf">PNG to PDF</Link>, pull text out of slides with{" "}
                    <Link href="/screenshot-to-text">Screenshot to Text</Link>, and fit strict upload limits with{" "}
                    <Link href="/resize-signature-to-20kb">Resize Signature to 20 KB</Link> and{" "}
                    <Link href="/resize-photo-to-50kb">Resize Photo to 50 KB</Link>.
                  </p>
                </div>

                <div className="nk-seo-info-block">
                  <h3>For Professionals &amp; Businesses</h3>
                  <p>
                    Convert PDF pages using <Link href="/pdf-to-jpg">PDF to JPG</Link> or{" "}
                    <Link href="/pdf-to-png">PDF to PNG</Link>, convert files with{" "}
                    <Link href="/pdf-to-excel">PDF to Excel</Link> and{" "}
                    <Link href="/pdf-to-word">PDF to Word</Link>, extract embedded assets with{" "}
                    <Link href="/extract-images-from-ppt">Extract Images from PPT</Link> or{" "}
                    <Link href="/extract-images-from-word">Extract Images from Word</Link>, convert{" "}
                    <Link href="/heic-to-jpg">HEIC to JPG</Link>, create branded{" "}
                    <Link href="/qr-code-generator">QR codes</Link>, and share via{" "}
                    <Link href="/p2p-file-transfer">P2P File Transfer</Link>.
                  </p>
                </div>

                <div className="nk-seo-info-block">
                  <h3>For Designers &amp; Content Creators</h3>
                  <p>
                    Crop photos cleanly in <Link href="/image-shape-generator">Image Shape Cropper</Link> or{" "}
                    <Link href="/shape-presets">Shape Presets</Link>, turn clips into animations with{" "}
                    <Link href="/video-to-gif">Video to GIF</Link>, recolor PNG icons in{" "}
                    <Link href="/icon-recolor">Icon Recolor</Link>, and sample palettes in{" "}
                    <Link href="/color-palette-generator">Color Palette Generator</Link>.
                  </p>
                </div>

                <div className="nk-seo-info-block">
                  <h3>For Web &amp; Software Developers</h3>
                  <p>
                    Standardize JSON timestamps and export CSV or Excel files with{" "}
                    <Link href="/json-data-converter">JSON Formatter &amp; Converter</Link>, shrink vector graphics via{" "}
                    <Link href="/svg-optimizer">SVG Optimizer</Link>, and trace silhouettes into stylesheets in{" "}
                    <Link href="/image-to-css-converter">Image to CSS</Link>.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 6) SEO-FRIENDLY CONTENT AND FAQS */}
        <section className="nk-faq-section" id="faq" aria-labelledby="faq-heading">
          <div className="nk-container">
            <div className="nk-faq-header-card">
              <div className="nk-faq-header-copy">
                <span className="nk-section-label">HELP CENTER · {HOMEPAGE_FAQS.length} QUESTIONS</span>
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
                  placeholder={`Search all ${HOMEPAGE_FAQS.length} questions…`}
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
                  <span className="nk-faq-topic-count">{HOMEPAGE_FAQS.length}</span>
                </button>
                {HOMEPAGE_FAQ_GROUPS.map((group) => {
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
                                    <Link key={idx} href={seg.href}>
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
                      Show all {HOMEPAGE_FAQS.length} questions
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 9) EXISTING FOOTER */}
      <footer className="nk-footer" role="contentinfo">
        <div className="nk-container">
          <div className="nk-footer-inner">
            <div className="nk-footer-brand">
              <img
                src="/landing/assets/neepank-logo.png"
                alt="Neepank Toolbox"
                className="nk-footer-logo-img"
                width={120}
                height={26}
                style={{
                  height: "26px",
                  maxHeight: "26px",
                  width: "auto",
                  maxWidth: "130px",
                  objectFit: "contain",
                  display: "block",
                }}
              />
            </div>
            <p className="nk-footer-line">
              Built for students, professionals, designers and developers.
            </p>
            <div className="nk-footer-links">
              <Link href="/privacy-policy" className="nk-footer-link">
                Privacy Policy
              </Link>
              <a href="#top" className="nk-back-top" aria-label="Back to top">
                <span>Back to top</span>
                <span aria-hidden="true">↑</span>
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
