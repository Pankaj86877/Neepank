"use client";

import React, { createContext, useContext, useState, ReactNode, useEffect } from "react";
import { resolveToolByIdOrSlug, TOOLS_BY_ID } from "@/lib/toolsRegistry";
import { CONVERSION_PAGES_BY_SLUG } from "@/lib/conversionPages";
import { trackEvent } from "@/lib/analytics";

type AppState = {
  activeSection: string;
  setActiveSection: (section: string) => void;
  serviceSwitchSeq: number;
  currentPathSlug: string | null;
  openTabs: string[];
  setOpenTabs: (tabs: string[]) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  activeCategory: string;
  setActiveCategory: (category: string) => void;
  theme: string;
  setTheme: (theme: string) => void;
  isSidebarCollapsed: boolean;
  setSidebarCollapsed: (collapsed: boolean) => void;
  isMobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;
  recentTools: string[];
  setRecentTools: (tools: string[]) => void;
  myTools: string[];
  setMyTools: (tools: string[]) => void;
};

const AppContext = createContext<AppState | undefined>(undefined);

export const AppProvider = ({
  children,
  initialToolId = "home",
  initialConversionSlug = null,
}: {
  children: ReactNode;
  initialToolId?: string;
  initialConversionSlug?: string | null;
}) => {
  const validInitial =
    initialToolId && initialToolId !== "home" && TOOLS_BY_ID[initialToolId]
      ? initialToolId
      : "home";

  const [activeSection, setActiveSection] = useState(validInitial);
  const [serviceSwitchSeq, setServiceSwitchSeq] = useState(validInitial !== "home" ? 1 : 0);
  const [currentPathSlug, setCurrentPathSlug] = useState<string | null>(
    initialConversionSlug || (validInitial !== "home" ? TOOLS_BY_ID[validInitial]?.slug ?? null : null)
  );
  const [openTabs, setOpenTabs] = useState<string[]>(
    validInitial !== "home" ? [validInitial] : []
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All Tools");
  const [theme, setTheme] = useState("dark");
  const [isSidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [recentTools, setRecentTools] = useState<string[]>([]);
  const [myTools, setMyTools] = useState<string[]>([]);

  useEffect(() => {
    const savedRecent = localStorage.getItem("neepank_recent_tools");
    if (savedRecent) {
      try {
        const parsedRecent = JSON.parse(savedRecent);
        queueMicrotask(() => setRecentTools(parsedRecent));
      } catch {}
    }
    const savedMyTools = localStorage.getItem("neepank_my_tools");
    if (savedMyTools) {
      try {
        const parsedMy = JSON.parse(savedMyTools);
        queueMicrotask(() => setMyTools(parsedMy));
      } catch {}
    }

    if (validInitial !== "home" && TOOLS_BY_ID[validInitial]) {
      trackEvent("tool_open", {
        tool_name: TOOLS_BY_ID[validInitial].finalName,
        tool_category: TOOLS_BY_ID[validInitial].category,
        source_section: initialConversionSlug ? "conversion_landing" : "direct_route",
      });
    }

    // Legacy deep linking: check ?tool=... or #...
    try {
      const params = new URLSearchParams(window.location.search);
      const rawParam = params.get("tool") || window.location.hash.replace("#", "");
      if (rawParam) {
        const resolved = resolveToolByIdOrSlug(rawParam);
        if (resolved) {
          queueMicrotask(() => {
            setActiveSection(resolved.id);
            setCurrentPathSlug(resolved.slug);
            setOpenTabs((prev) =>
              prev.includes(resolved.id) ? prev : [...prev, resolved.id]
            );
          });
          window.history.replaceState({}, "", `/${resolved.slug}`);
          document.title = resolved.metaTitle;
        }
      }
    } catch {}

    // Handle popstate for browser back/forward
    const handlePopState = () => {
      try {
        const pathname = window.location.pathname.replace(/^\/+|\/+$/g, "");
        const conv = pathname ? CONVERSION_PAGES_BY_SLUG[pathname] : undefined;
        if (conv && TOOLS_BY_ID[conv.toolId]) {
          setActiveSection(conv.toolId);
          setCurrentPathSlug(conv.slug);
          setOpenTabs((prev) =>
            prev.includes(conv.toolId) ? prev : [...prev, conv.toolId]
          );
          document.title = conv.metaTitle;
          return;
        }

        const resolved = pathname ? resolveToolByIdOrSlug(pathname) : undefined;
        if (resolved) {
          setActiveSection(resolved.id);
          setCurrentPathSlug(resolved.slug);
          setOpenTabs((prev) =>
            prev.includes(resolved.id) ? prev : [...prev, resolved.id]
          );
          document.title = resolved.metaTitle;
          return;
        }

        const params = new URLSearchParams(window.location.search);
        const toolParam = params.get("tool");
        if (toolParam) {
          const fromParam = resolveToolByIdOrSlug(toolParam);
          if (fromParam) {
            setActiveSection(fromParam.id);
            setCurrentPathSlug(fromParam.slug);
            setOpenTabs((prev) =>
              prev.includes(fromParam.id) ? prev : [...prev, fromParam.id]
            );
            document.title = fromParam.metaTitle;
            return;
          }
        }

        if (pathname.toLowerCase().includes("toolbox") || params.get("view") === "toolbox") {
          setActiveSection("home");
          setCurrentPathSlug(null);
          document.title = "Neepank Toolbox — Your Digital Toolbox";
        }
      } catch {}
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [initialConversionSlug, validInitial]);

  useEffect(() => {
    localStorage.setItem("neepank_recent_tools", JSON.stringify(recentTools));
  }, [recentTools]);

  useEffect(() => {
    localStorage.setItem("neepank_my_tools", JSON.stringify(myTools));
  }, [myTools]);

  const handleSetActiveSection = (section: string) => {
    setActiveSection(section);
    if (section !== "home" && section !== "settings") {
      setServiceSwitchSeq((prev) => prev + 1);
      setRecentTools((prev) => {
        const filtered = prev.filter((t) => t !== section);
        return [section, ...filtered].slice(0, 6);
      });
      const tool = TOOLS_BY_ID[section];
      if (tool && typeof window !== "undefined") {
        setCurrentPathSlug(tool.slug);
        window.history.pushState({}, "", `/${tool.slug}`);
        document.title = tool.metaTitle;
        trackEvent("tool_open", {
          tool_name: tool.finalName,
          tool_category: tool.category,
          source_section: "workspace_tab",
        });
      }
    } else if (section === "home") {
      setCurrentPathSlug(null);
      if (typeof window !== "undefined") {
        window.history.pushState({}, "", "/Neepank-toolbox");
        document.title = "Neepank Toolbox — Your Digital Toolbox";
      }
    }
  };

  useEffect(() => {
    const isLight =
      window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches;
    if (isLight) {
      queueMicrotask(() => setTheme("light"));
    }
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  return (
    <AppContext.Provider
      value={{
        activeSection,
        setActiveSection: handleSetActiveSection,
        serviceSwitchSeq,
        currentPathSlug,
        openTabs,
        setOpenTabs,
        searchQuery,
        setSearchQuery,
        activeCategory,
        setActiveCategory,
        theme,
        setTheme,
        isSidebarCollapsed,
        setSidebarCollapsed,
        isMobileMenuOpen,
        setMobileMenuOpen,
        recentTools,
        setRecentTools,
        myTools,
        setMyTools,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useAppContext must be used within an AppProvider");
  }
  return context;
};
