"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { LandingFooter } from "@/components/LandingStaticSections";

export const SocialMediaToolboxShell: React.FC = () => {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [scrolled, setScrolled] = useState<boolean>(false);
  const [mobileNavOpen, setMobileNavOpen] = useState<boolean>(false);
  const [iframeHeight, setIframeHeight] = useState<number>(820);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  const sendThemeToIframe = useCallback((nextTheme: "light" | "dark") => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    try {
      win.postMessage(
        { type: "neepank-theme", theme: nextTheme },
        window.location.origin
      );
    } catch {}
    try {
      const doc = iframeRef.current?.contentDocument;
      if (doc) doc.documentElement.dataset.theme = nextTheme;
    } catch {}
  }, []);

  useEffect(() => {
    let initial: "light" | "dark" = "light";
    try {
      const saved = localStorage.getItem("neepank-theme");
      if (saved === "dark" || saved === "light") {
        initial = saved;
      } else if (
        window.matchMedia &&
        window.matchMedia("(prefers-color-scheme: dark)").matches
      ) {
        initial = "dark";
      }
    } catch {
      if (
        window.matchMedia &&
        window.matchMedia("(prefers-color-scheme: dark)").matches
      ) {
        initial = "dark";
      }
    }
    document.documentElement.setAttribute("data-theme", initial);
    queueMicrotask(() => setTheme(initial));
    sendThemeToIframe(initial);
  }, [sendThemeToIframe]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 25);
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const data = event.data as { type?: string; height?: number } | null;
      if (!data || typeof data !== "object") return;
      if (
        data.type === "neepank-studio-height" &&
        typeof data.height === "number" &&
        Number.isFinite(data.height) &&
        data.height > 200
      ) {
        setIframeHeight(Math.ceil(data.height));
      }
    };
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  const handleIframeLoad = () => {
    sendThemeToIframe(theme);
    try {
      const doc = iframeRef.current?.contentDocument;
      if (!doc) return;
      const bodyHeight = doc.body?.scrollHeight || 0;
      const rootHeight = doc.documentElement?.scrollHeight || 0;
      const measured = Math.max(bodyHeight, rootHeight);
      if (measured > 200) {
        setIframeHeight(Math.ceil(measured));
      }
    } catch {}
  };

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("neepank-theme", next);
    } catch {}
    sendThemeToIframe(next);
  };

  return (
    <div className="nk-landing" data-theme={theme} id="top">
      <header
        className={`nk-header ${scrolled ? "nk-scrolled" : ""}`}
        role="banner"
      >
        <div className="nk-container">
          <div className="nk-nav-inner">
            <Link
              href="/"
              className="nk-brand"
              aria-label="Neepank Toolbox Home"
            >
              <img
                src="/landing/assets/neepank-logo.webp"
                alt="Neepank Toolbox"
                className="nk-brand-logo-img"
                width={143}
                height={32}
                decoding="async"
              />
            </Link>

            <nav className="nk-nav-links" aria-label="Main Navigation">
              <Link href="/#popular-tools" className="nk-nav-link">
                Popular
              </Link>
              <Link href="/#hero" className="nk-nav-link">
                Toolboxes
              </Link>
              <Link href="/about" className="nk-nav-link">
                About
              </Link>
              <Link href="/#how-it-works" className="nk-nav-link">
                How it works
              </Link>
              <Link href="/#faq" className="nk-nav-link">
                FAQ
              </Link>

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
                aria-controls="nk-social-mobile-drawer"
                aria-label={
                  mobileNavOpen
                    ? "Close navigation menu"
                    : "Open navigation menu"
                }
              >
                {mobileNavOpen ? (
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                ) : (
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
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
              id="nk-social-mobile-drawer"
              className="nk-mobile-drawer"
              aria-label="Mobile Navigation"
            >
              <Link
                href="/#popular-tools"
                className="nk-mobile-drawer-link"
                onClick={() => setMobileNavOpen(false)}
              >
                Popular Tools
              </Link>
              <Link
                href="/#hero"
                className="nk-mobile-drawer-link"
                onClick={() => setMobileNavOpen(false)}
              >
                Toolboxes
              </Link>
              <Link
                href="/about"
                className="nk-mobile-drawer-link"
                onClick={() => setMobileNavOpen(false)}
              >
                About
              </Link>
              <Link
                href="/contact"
                className="nk-mobile-drawer-link"
                onClick={() => setMobileNavOpen(false)}
              >
                Contact Us
              </Link>
              <Link
                href="/#faq"
                className="nk-mobile-drawer-link"
                onClick={() => setMobileNavOpen(false)}
              >
                FAQ
              </Link>
              <Link
                href="/neepank-toolbox"
                className="nk-mobile-drawer-cta"
                onClick={() => setMobileNavOpen(false)}
              >
                Open Toolbox Workspace →
              </Link>
            </nav>
          )}
        </div>
      </header>

      <main
        style={{
          paddingTop: "calc(64px + env(safe-area-inset-top, 0px))",
          backgroundColor: theme === "dark" ? "#0a0a0b" : "#f4f6f9",
          minHeight: "calc(100dvh - 160px)",
        }}
      >
        <iframe
          ref={iframeRef}
          title="Neepank Social Studio"
          src="/neepank-studio.html?embedded=1"
          allow="fullscreen; autoplay; microphone"
          onLoad={handleIframeLoad}
          style={{
            display: "block",
            width: "100%",
            height: `${iframeHeight}px`,
            minHeight: "calc(100dvh - 180px)",
            border: 0,
            overflow: "hidden",
          }}
        />
      </main>

      <LandingFooter />
    </div>
  );
};
