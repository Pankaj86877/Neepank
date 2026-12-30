"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { LandingFooter } from "@/components/LandingStaticSections";

interface StaticPageShellProps {
  currentPath: "/about" | "/contact" | "/terms" | "/privacy-policy";
  updatedLabel?: string;
  children: React.ReactNode;
}

export const StaticPageShell: React.FC<StaticPageShellProps> = ({
  currentPath,
  updatedLabel,
  children,
}) => {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [scrolled, setScrolled] = useState<boolean>(false);
  const [mobileNavOpen, setMobileNavOpen] = useState<boolean>(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("neepank-theme");
      if (saved === "dark" || saved === "light") {
        document.documentElement.setAttribute("data-theme", saved);
        queueMicrotask(() => setTheme(saved));
        return;
      }
    } catch {}

    if (
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches
    ) {
      document.documentElement.setAttribute("data-theme", "dark");
      queueMicrotask(() => setTheme("dark"));
    } else {
      document.documentElement.setAttribute("data-theme", "light");
      queueMicrotask(() => setTheme("light"));
    }
  }, []);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 25);
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("neepank-theme", next);
    } catch {}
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
              <Link
                href="/about"
                className="nk-nav-link"
                aria-current={currentPath === "/about" ? "page" : undefined}
              >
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
                aria-controls="nk-static-mobile-drawer"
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
              id="nk-static-mobile-drawer"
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

      <main className="nk-legal-main">
        <div className="nk-container">
          <div className="nk-legal-card">
            <div className="nk-legal-top">
              <Link href="/" className="nk-legal-back">
                ← Back to Home
              </Link>
              {updatedLabel && (
                <span className="nk-legal-updated">{updatedLabel}</span>
              )}
            </div>
            {children}
          </div>
        </div>
      </main>

      <LandingFooter />
    </div>
  );
};
