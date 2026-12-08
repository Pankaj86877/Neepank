"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useAppContext } from "@/store/AppContext";
import { toolIcons } from "@/components/icons/toolIcons";
import {
  CATEGORY_FILTERS,
  TOOLS_BY_ID,
  TOOLS_REGISTRY,
  searchTools,
} from "@/lib/toolsRegistry";
import { trackEvent } from "@/lib/analytics";

export const sectionData: Record<
  string,
  { label: string; icon: string; color: string; light?: string; desc: string; category: string }
> = Object.fromEntries(
  TOOLS_REGISTRY.map((t) => [
    t.id,
    {
      label: t.finalName,
      icon: t.icon,
      color: t.color,
      ...(t.light ? { light: t.light } : {}),
      desc: t.shortDesc,
      category: t.category,
    },
  ])
);

const DEFAULT_ORDER = TOOLS_REGISTRY.map((t) => t.id);

export const HomeView = () => {
  const {
    activeSection,
    searchQuery,
    setSearchQuery,
    activeCategory,
    setActiveCategory,
    setActiveSection,
    openTabs,
    setOpenTabs,
  } = useAppContext();

  const [isEditMode, setIsEditMode] = useState(false);
  const [customOrder, setCustomOrder] = useState<string[]>(DEFAULT_ORDER);
  const [draggedToolId, setDraggedToolId] = useState<string | null>(null);
  const [dragOverToolId, setDragOverToolId] = useState<string | null>(null);
  const [activeHandleId, setActiveHandleId] = useState<string | null>(null);
  const [a11yMessage, setA11yMessage] = useState("");

  const canEdit = activeCategory === "All Tools" && !searchQuery;
  const effectiveEditMode = canEdit && isEditMode;

  useEffect(() => {
    try {
      const saved = localStorage.getItem("neepank-tool-order-v3");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const validOrder = parsed.filter((id) => TOOLS_BY_ID[id]);
          const missing = DEFAULT_ORDER.filter((id) => !validOrder.includes(id));
          queueMicrotask(() => setCustomOrder([...validOrder, ...missing]));
        }
      }
    } catch {}
  }, []);

  const saveOrder = (newOrder: string[]) => {
    setCustomOrder(newOrder);
    try {
      localStorage.setItem("neepank-tool-order-v3", JSON.stringify(newOrder));
    } catch (e) {
      console.error("Failed to save tool order", e);
    }
  };

  const handleResetOrder = () => {
    saveOrder(DEFAULT_ORDER);
    setA11yMessage("Tool order reset to priority default.");
  };

  const handleOpenTool = (id: string) => {
    if (!openTabs.includes(id)) {
      setOpenTabs([...openTabs, id]);
    }
    setActiveSection(id);
  };

  const handleDragStart = (e: React.DragEvent, id: string) => {
    setDraggedToolId(id);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", id);
  };

  const handleDragEnter = (e: React.DragEvent, id: string) => {
    e.preventDefault();
    if (draggedToolId && draggedToolId !== id) {
      setDragOverToolId(id);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDragEnd = () => {
    setDraggedToolId(null);
    setDragOverToolId(null);
    setActiveHandleId(null);
  };

  const handleDrop = (e: React.DragEvent, id: string) => {
    e.preventDefault();
    if (draggedToolId && draggedToolId !== id) {
      const newOrder = [...customOrder];
      const draggedIndex = newOrder.indexOf(draggedToolId);
      const targetIndex = newOrder.indexOf(id);

      newOrder.splice(draggedIndex, 1);
      newOrder.splice(targetIndex, 0, draggedToolId);

      saveOrder(newOrder);
      setA11yMessage(`Moved ${TOOLS_BY_ID[draggedToolId].finalName} to position ${targetIndex + 1}.`);
    }
    setDraggedToolId(null);
    setDragOverToolId(null);
    setActiveHandleId(null);
  };

  const moveTool = (id: string, direction: -1 | 1) => {
    const newOrder = [...customOrder];
    const idx = newOrder.indexOf(id);
    if (idx === -1) return;
    const newIdx = idx + direction;
    if (newIdx < 0 || newIdx >= newOrder.length) return;

    newOrder.splice(idx, 1);
    newOrder.splice(newIdx, 0, id);
    saveOrder(newOrder);
    setA11yMessage(`Moved ${TOOLS_BY_ID[id].finalName} to position ${newIdx + 1}.`);
  };

  const filteredTools = useMemo(() => {
    const orderedEntries = customOrder
      .map((id) => TOOLS_BY_ID[id])
      .filter(Boolean);

    const byCategory =
      activeCategory === "All Tools"
        ? orderedEntries
        : orderedEntries.filter((t) => t.category === activeCategory);

    if (!searchQuery.trim()) return byCategory;
    return searchTools(byCategory, searchQuery);
  }, [customOrder, activeCategory, searchQuery]);

  return (
    <div className="home">
      {activeSection === "home" ? (
        <h1>Your tools</h1>
      ) : (
        <h2 className="home-heading-fallback">Your tools</h2>
      )}
      <p className="sub">Welcome to your Neepank Toolbox.</p>

      <div className="tools" style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
        <input
          type="text"
          placeholder="Find the tool you need..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          aria-label="Find the tool you need"
        />
        {canEdit ? (
          <button
            className={`chip ${isEditMode ? "active" : ""}`}
            style={{
              background: isEditMode ? "var(--brand)" : "var(--card)",
              color: isEditMode ? "#fff" : "var(--text)",
              fontWeight: 600,
            }}
            onClick={() => setIsEditMode(!isEditMode)}
          >
            {isEditMode ? "Done" : "Customize"}
          </button>
        ) : (
          isEditMode && <span style={{ fontSize: "12px", color: "var(--muted)" }}>Switch to All Tools to reorder.</span>
        )}

        {CATEGORY_FILTERS.map((cat) => (
          <button
            key={cat}
            className="chip"
            aria-pressed={activeCategory === cat}
            onClick={() => {
              setActiveCategory(cat);
              trackEvent("category_select", {
                tool_category: cat,
                source_section: "workspace_home",
              });
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      {effectiveEditMode && canEdit && (
        <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "16px" }}>
          <button
            className="pb"
            onClick={handleResetOrder}
            style={{
              fontSize: "13px",
              background: "transparent",
              border: "none",
              color: "var(--muted)",
              cursor: "pointer",
            }}
          >
            ⟲ Reset order
          </button>
        </div>
      )}

      <div className="grid">
        {filteredTools.map((data) => {
          const id = data.id;
          const isDragging = draggedToolId === id;
          const isDragOver = dragOverToolId === id;
          const isDraggable = effectiveEditMode && activeHandleId === id;

          return (
            <div
              key={id}
              className={`tile ${effectiveEditMode ? "edit-mode" : ""} ${isDragging ? "dragging" : ""} ${isDragOver ? "drag-over" : ""}`}
              style={{ "--c": data.color } as React.CSSProperties}
              onClick={() => {
                if (!effectiveEditMode) handleOpenTool(id);
              }}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  if (!effectiveEditMode) handleOpenTool(id);
                }
              }}
              draggable={isDraggable}
              onDragStart={(e) => handleDragStart(e, id)}
              onDragEnter={(e) => handleDragEnter(e, id)}
              onDragOver={handleDragOver}
              onDragEnd={handleDragEnd}
              onDrop={(e) => handleDrop(e, id)}
            >
              {effectiveEditMode && (
                <div
                  className="drag-handle"
                  aria-hidden="true"
                  title="Drag to reorder"
                  onPointerDown={() => setActiveHandleId(id)}
                  onPointerUp={() => setActiveHandleId(null)}
                  onPointerCancel={() => setActiveHandleId(null)}
                >
                  <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none">
                    <circle cx="9" cy="5" r="1.5" fill="currentColor" stroke="none" />
                    <circle cx="15" cy="5" r="1.5" fill="currentColor" stroke="none" />
                    <circle cx="9" cy="12" r="1.5" fill="currentColor" stroke="none" />
                    <circle cx="15" cy="12" r="1.5" fill="currentColor" stroke="none" />
                    <circle cx="9" cy="19" r="1.5" fill="currentColor" stroke="none" />
                    <circle cx="15" cy="19" r="1.5" fill="currentColor" stroke="none" />
                  </svg>
                </div>
              )}

              <div
                className="ico"
                style={{ "--c": data.color } as React.CSSProperties}
                dangerouslySetInnerHTML={{ __html: toolIcons[data.icon] || data.icon }}
              />
              <div>
                <h2>{data.finalName}</h2>
                <p>{data.shortDesc}</p>
              </div>

              {effectiveEditMode && (
                <div className="a11y-controls" onClick={(e) => e.stopPropagation()}>
                  <button
                    className="reorder-btn"
                    aria-label={`Move ${data.finalName} earlier`}
                    onClick={() => moveTool(id, -1)}
                    disabled={customOrder.indexOf(id) === 0}
                  >
                    ↑
                  </button>
                  <button
                    className="reorder-btn"
                    aria-label={`Move ${data.finalName} later`}
                    onClick={() => moveTool(id, 1)}
                    disabled={customOrder.indexOf(id) === customOrder.length - 1}
                  >
                    ↓
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {filteredTools.length === 0 && (
        <div
          style={{
            marginTop: "24px",
            padding: "32px",
            borderRadius: "14px",
            border: "1px dashed var(--line)",
            textAlign: "center",
            color: "var(--muted)",
          }}
        >
          <p style={{ margin: "0 0 12px 0" }}>No tools found matching your search or category filter.</p>
          <button
            className="chip"
            onClick={() => {
              setSearchQuery("");
              setActiveCategory("All Tools");
            }}
          >
            Reset Filters
          </button>
        </div>
      )}

      <div
        aria-live="polite"
        className="sr-only"
        style={{
          position: "absolute",
          width: "1px",
          height: "1px",
          padding: 0,
          margin: "-1px",
          overflow: "hidden",
          clip: "rect(0, 0, 0, 0)",
          whiteSpace: "nowrap",
          borderWidth: 0,
        }}
      >
        {a11yMessage}
      </div>
    </div>
  );
};
