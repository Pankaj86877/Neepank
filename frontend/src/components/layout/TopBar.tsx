"use client";

import React, { useEffect, useState } from "react";
import { useAppContext } from "@/store/AppContext";
import { toolIcons } from "@/components/icons/toolIcons";
import { TOOLS_BY_ID } from "@/lib/toolsRegistry";

export const TopBar = ({ onBackToHome }: { onBackToHome?: () => void }) => {
  const {
    activeSection,
    setActiveSection,
    openTabs,
    setOpenTabs,
    theme,
    setTheme,
    isMobileMenuOpen,
    setMobileMenuOpen,
  } = useAppContext();
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    queueMicrotask(() => setIsOnline(navigator.onLine));

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const closeTab = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const newTabs = openTabs.filter((t) => t !== id);
    setOpenTabs(newTabs);
    if (activeSection === id) {
      setActiveSection("home");
    }
  };

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  void onBackToHome;

  return (
    <div className="bar">
      <button
        type="button"
        className="mobile-menu-toggle"
        onClick={() => setMobileMenuOpen(!isMobileMenuOpen)}
        aria-expanded={isMobileMenuOpen}
        aria-controls="toolbox-sidebar-drawer"
        aria-label={isMobileMenuOpen ? "Close toolbox menu" : "Open toolbox menu"}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
          <line x1="3" y1="6" x2="21" y2="6" />
          <line x1="3" y1="12" x2="21" y2="12" />
          <line x1="3" y1="18" x2="21" y2="18" />
        </svg>
      </button>

      <div className="bar-tabs" role="tablist" aria-label="Workspace Tabs">
        <button
          className="tab"
          role="tab"
          aria-selected={activeSection === "home"}
          onClick={() => setActiveSection("home")}
          title="Home Workspace — Browse and select all tools"
          style={
            {
              flexShrink: 0,
              cursor: "pointer",
              fontWeight: activeSection === "home" ? 700 : 500,
              "--tone": "#e8682f",
              ...(activeSection === "home" ? { color: "var(--text)" } : {}),
            } as React.CSSProperties
          }
        >
          <div
            className="mini"
            style={
              {
                "--c": "#e8682f",
                "--tone": "#e8682f",
                background: activeSection === "home" ? "rgba(232, 104, 47, 0.15)" : undefined,
                borderColor: "#e8682f",
                color: "#e8682f",
              } as React.CSSProperties
            }
            dangerouslySetInnerHTML={{ __html: toolIcons["home"] || "⌂" }}
          />
          <span>Home Workspace</span>
        </button>

        {openTabs.map((tabId) => {
          const data = TOOLS_BY_ID[tabId];
          if (!data) return null;
          return (
            <button
              key={tabId}
              className="tab"
              role="tab"
              aria-selected={activeSection === tabId}
              onClick={() => setActiveSection(tabId)}
              style={{ flexShrink: 0, "--tone": data.color } as React.CSSProperties}
            >
              <div
                className="mini"
                style={
                  {
                    "--c": data.color,
                    ...(data.light ? { "--cl": data.light } : {}),
                  } as React.CSSProperties
                }
                dangerouslySetInnerHTML={{ __html: toolIcons[data.icon] || data.icon }}
              />
              <span>{data.finalName}</span>
              <span
                className="x"
                role="button"
                tabIndex={0}
                aria-label={`Close ${data.finalName} tab`}
                onClick={(e) => closeTab(e, tabId)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    closeTab(e as unknown as React.MouseEvent, tabId);
                  }
                }}
              >
                ×
              </span>
            </button>
          );
        })}
      </div>

      <div className="sp">
        <div
          className="pill"
          title={isOnline ? "Online" : "Offline"}
          style={!isOnline ? { background: "#2a1515", borderColor: "#7f1d1d", color: "#f87171" } : {}}
        >
          <i style={!isOnline ? { background: "#f87171" } : {}}></i>
          <span className="pill-label">{isOnline ? "Online" : "Offline"}</span>
        </div>
        <button
          className="chip topbar-theme-btn"
          onClick={toggleTheme}
          title="Toggle Theme"
          aria-label="Toggle color theme"
        >
          {theme === "dark" ? "◐" : "◑"}
        </button>
      </div>
    </div>
  );
};
