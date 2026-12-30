"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useAppContext } from "@/store/AppContext";
import { toolIcons } from "@/components/icons/toolIcons";
import { CATEGORY_FILTERS, POPULAR_TOOL_IDS, TOOLS_BY_ID, TOOLS_REGISTRY } from "@/lib/toolsRegistry";

const SIDEBAR_GROUPS = [
  {
    title: "Popular Tools",
    ids: [...POPULAR_TOOL_IDS],
  },
  ...CATEGORY_FILTERS.filter((c) => c !== "All Tools").map((category) => ({
    title: category,
    ids: TOOLS_REGISTRY.filter((t) => t.category === category).map((t) => t.id),
  })),
];

export const Sidebar = ({ onBackToHome }: { onBackToHome?: () => void }) => {
  const {
    activeSection,
    setActiveSection,
    openTabs,
    setOpenTabs,
    isSidebarCollapsed,
    setSidebarCollapsed,
    isMobileMenuOpen,
    setMobileMenuOpen,
    theme,
    myTools,
    setMyTools,
  } = useAppContext();

  const [isAddingTool, setIsAddingTool] = useState(false);
  const [draggedItem, setDraggedItem] = useState<string | null>(null);
  const [collapsedCategories, setCollapsedCategories] = useState<Record<string, boolean>>({});

  useEffect(() => {
    try {
      const saved = localStorage.getItem("neepank-sidebar-collapsed");
      if (saved) {
        const parsed = JSON.parse(saved);
        queueMicrotask(() => setCollapsedCategories(parsed));
      }
    } catch {}
  }, []);

  const toggleCategory = (cat: string) => {
    setCollapsedCategories((prev) => {
      const next = { ...prev, [cat]: !prev[cat] };
      localStorage.setItem("neepank-sidebar-collapsed", JSON.stringify(next));
      return next;
    });
  };

  useEffect(() => {
    if (isSidebarCollapsed) {
      document.body.classList.add("col");
    } else {
      document.body.classList.remove("col");
    }
  }, [isSidebarCollapsed]);

  const handleNavClick = (id: string) => {
    setActiveSection(id);
    if (id !== "home" && !openTabs.includes(id)) {
      setOpenTabs([...openTabs, id]);
    }
    setMobileMenuOpen(false);
  };

  const renderCustomGroup = (title: string, toolIds: string[], isMyTools = false) => {
    if (toolIds.length === 0 && !isMyTools) return null;
    return (
      <div key={title} className="nav-group" style={{ marginBottom: "16px" }}>
        <div
          className="sl mono"
          style={{ marginTop: "0", display: isSidebarCollapsed ? "none" : "block" }}
        >
          {title.toUpperCase()}
        </div>
        <nav>
          {toolIds.map((id, index) => {
            const item = TOOLS_BY_ID[id];
            if (!item) return null;
            return (
              <button
                key={item.id}
                aria-current={activeSection === item.id}
                onClick={() => handleNavClick(item.id)}
                title={item.finalName}
                draggable={isMyTools}
                onDragStart={() => {
                  if (isMyTools) {
                    setDraggedItem(item.id);
                  }
                }}
                onDragOver={(e) => {
                  if (isMyTools) e.preventDefault();
                }}
                onDrop={(e) => {
                  if (isMyTools && draggedItem) {
                    e.preventDefault();
                    if (draggedItem === item.id) return;
                    const newMyTools = [...myTools];
                    const draggedIdx = newMyTools.indexOf(draggedItem);
                    const targetIdx = index;
                    newMyTools.splice(draggedIdx, 1);
                    newMyTools.splice(targetIdx, 0, draggedItem);
                    setMyTools(newMyTools);
                    setDraggedItem(null);
                  }
                }}
                className={isMyTools ? "dnd-item" : ""}
                style={{ position: "relative" }}
              >
                <div
                  className="mini"
                  style={
                    {
                      "--c": item.color,
                      ...(item.light ? { "--cl": item.light } : {}),
                    } as React.CSSProperties
                  }
                  dangerouslySetInnerHTML={{ __html: toolIcons[item.icon] || item.icon }}
                />
                <span>{item.finalName}</span>
                {isMyTools && (
                  <div
                    className="remove-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      setMyTools(myTools.filter((t) => t !== item.id));
                    }}
                    style={{ marginLeft: "auto", opacity: 0.5, fontSize: "12px" }}
                  >
                    ✕
                  </div>
                )}
              </button>
            );
          })}
          {isMyTools && (
            <div style={{ marginTop: "4px" }}>
              {!isAddingTool ? (
                <button
                  onClick={() => setIsAddingTool(true)}
                  style={{ color: "var(--brand)", opacity: 0.8 }}
                >
                  <div
                    className="mini"
                    style={
                      {
                        "--c": "transparent",
                        border: "1px dashed var(--brand)",
                        color: "var(--brand)",
                      } as React.CSSProperties
                    }
                  >
                    +
                  </div>
                  <span>Add Tool</span>
                </button>
              ) : (
                <div style={{ padding: "0 8px", marginTop: "4px" }}>
                  <select
                    style={{
                      width: "100%",
                      background: "var(--card)",
                      color: "var(--text)",
                      border: "1px solid var(--line)",
                      borderRadius: "6px",
                      padding: "6px",
                      fontSize: "12px",
                    }}
                    onChange={(e) => {
                      if (e.target.value) {
                        setMyTools([...myTools, e.target.value]);
                        setIsAddingTool(false);
                      }
                    }}
                    onBlur={() => setIsAddingTool(false)}
                    autoFocus
                  >
                    <option value="">Select a tool...</option>
                    {TOOLS_REGISTRY.filter((i) => !myTools.includes(i.id)).map((i) => (
                      <option key={i.id} value={i.id}>
                        {i.finalName}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          )}
        </nav>
      </div>
    );
  };

  const renderGroup = (title: string, ids: string[]) => {
    const items = ids.map((id) => TOOLS_BY_ID[id]).filter(Boolean);
    if (items.length === 0) return null;

    const isCollapsed = collapsedCategories[title] || false;
    const hasActiveChild = items.some((i) => i.id === activeSection);
    const visuallyCollapsed = isSidebarCollapsed ? false : isCollapsed;

    return (
      <div key={title} className="nav-group" style={{ marginBottom: "16px" }}>
        <button
          className="sl mono"
          onClick={() => toggleCategory(title)}
          aria-expanded={!isCollapsed}
          aria-controls={`group-${title.replace(/[^a-z0-9]/gi, "")}`}
          style={{
            marginTop: "0",
            display: isSidebarCollapsed ? "none" : "flex",
            justifyContent: "space-between",
            alignItems: "center",
            width: "100%",
            background: "none",
            border: "none",
            textAlign: "left",
            paddingRight: "12px",
            cursor: "pointer",
            color: hasActiveChild && isCollapsed ? "var(--text)" : "var(--muted)",
            fontWeight: hasActiveChild && isCollapsed ? "900" : "700",
          }}
        >
          <span>{title.toUpperCase()}</span>
          <span
            style={{
              transition: "transform 0.2s",
              transform: isCollapsed ? "rotate(-90deg)" : "rotate(0deg)",
              fontSize: "10px",
            }}
          >
            ▼
          </span>
        </button>

        <div
          id={`group-${title.replace(/[^a-z0-9]/gi, "")}`}
          style={{
            display: "grid",
            gridTemplateRows: visuallyCollapsed ? "0fr" : "1fr",
            transition: "grid-template-rows 0.25s ease-in-out",
          }}
        >
          <div style={{ overflow: "hidden" }}>
            <nav style={{ overflowY: "visible", overflowX: "hidden" }}>
              {items.map((item) => (
                <Link
                  key={item.id}
                  href={`/${item.slug}`}
                  aria-current={activeSection === item.id ? "page" : undefined}
                  onClick={(e) => {
                    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                      e.preventDefault();
                      handleNavClick(item.id);
                    }
                  }}
                  title={item.finalName}
                >
                  <div
                    className="mini"
                    style={
                      {
                        "--c": item.color,
                        ...(item.light ? { "--cl": item.light } : {}),
                      } as React.CSSProperties
                    }
                    dangerouslySetInnerHTML={{ __html: toolIcons[item.icon] || item.icon }}
                  />
                  <span>{item.finalName}</span>
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </div>
    );
  };

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isMobileMenuOpen, setMobileMenuOpen]);

  return (
    <>
      {isMobileMenuOpen && (
        <div
          className="mobile-drawer-backdrop"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}
      <aside
        id="toolbox-sidebar-drawer"
        className={isMobileMenuOpen ? "mobile-open" : ""}
        aria-label="Toolbox Sidebar Navigation"
      >
        <div className="aside-brand-row">
          <Link
            href="/"
            className="brand"
            onClick={(e) => {
              setMobileMenuOpen(false);
              if (onBackToHome) {
                e.preventDefault();
                onBackToHome();
              }
            }}
            title="Return to Neepank Home Page"
            style={{
              cursor: "pointer",
              padding: "14px 18px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "4px",
              textDecoration: "none",
              flex: 1,
            }}
          >
            <img
              src={
                isSidebarCollapsed
                  ? "/neepank-mark.webp"
                  : theme === "dark"
                  ? "/neepank-toolbox-dark.png"
                  : "/neepank-toolbox-logo.png"
              }
              alt="Neepank Toolbox"
              width={isSidebarCollapsed ? 28 : 135}
              height={isSidebarCollapsed ? 22 : 45}
              style={{
                width: isSidebarCollapsed ? "28px" : "135px",
                height: "auto",
                transition: "width 0.2s",
                objectFit: "contain",
              }}
            />
            {!isSidebarCollapsed && (
              <span style={{ fontSize: "11px", color: "var(--brand)", opacity: 0.9 }}>
                ← Home Page
              </span>
            )}
          </Link>
          <button
            type="button"
            className="mobile-drawer-close"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close toolbox navigation drawer"
          >
            ✕
          </button>
        </div>

        <div className="nav-scroll" style={{ flex: 1, overflowY: "auto" }}>
          <nav style={{ padding: "8px 12px 6px", display: "flex", flexDirection: "column" }}>
            <Link
              href="/neepank-toolbox"
              aria-current={activeSection === "home" ? "page" : undefined}
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                  e.preventDefault();
                  handleNavClick("home");
                }
              }}
              title="Home Workspace — Browse and select all tools"
              style={{
                fontWeight: activeSection === "home" ? 700 : 500,
                color: activeSection === "home" ? "var(--text)" : "var(--muted)",
                background: activeSection === "home" ? "var(--c2)" : "none",
              }}
            >
              <div
                className="mini"
                style={
                  {
                    "--c": "#e8682f",
                    "--tone": "#e8682f",
                    borderColor: "#e8682f",
                    color: "#e8682f",
                    background: activeSection === "home" ? "rgba(232, 104, 47, 0.15)" : undefined,
                  } as React.CSSProperties
                }
                dangerouslySetInnerHTML={{ __html: toolIcons["home"] || "⌂" }}
              />
              <span>Home Workspace</span>
            </Link>
          </nav>
          {renderCustomGroup("My Tools", myTools, true)}
          {SIDEBAR_GROUPS.map((group) => renderGroup(group.title, group.ids))}
        </div>

        <div id="col" style={{ display: "flex", alignItems: "center" }}>
          <span>Collapse panel</span>
          <button
            className="mini"
            style={{ "--c": "#6b7280", marginLeft: "auto", width: "22px", height: "22px" } as React.CSSProperties}
            onClick={() => setSidebarCollapsed(!isSidebarCollapsed)}
          >
            {isSidebarCollapsed ? "→" : "←"}
          </button>
        </div>
      </aside>
    </>
  );
};
