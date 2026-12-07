"use client";

import React, { useEffect, useState } from "react";
import { useAppContext } from "@/store/AppContext";
import { toolIcons } from "@/components/icons/toolIcons";
import { TOOLS_BY_ID } from "@/lib/toolsRegistry";

export const TopBar = ({ onBackToHome }: { onBackToHome?: () => void }) => {
  const { activeSection, setActiveSection, openTabs, setOpenTabs, theme, setTheme } = useAppContext();
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    setIsOnline(navigator.onLine);
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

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
    <div
      className="bar"
      style={{
        overflowX: "hidden",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-end",
        paddingRight: "16px",
      }}
    >
      <div
        style={{
          display: "flex",
          flex: 1,
          overflowX: "auto",
          alignItems: "flex-end",
          gap: "4px",
          paddingBottom: "0",
        }}
      >
        <button
          className="tab"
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
              {data.finalName}
              <span className="x" onClick={(e) => closeTab(e, tabId)}>
                ×
              </span>
            </button>
          );
        })}
      </div>

      <div className="sp" style={{ flexShrink: 0, marginLeft: "16px", paddingBottom: "8px" }}>
        <div
          className="pill"
          style={!isOnline ? { background: "#2a1515", borderColor: "#7f1d1d", color: "#f87171" } : {}}
        >
          <i style={!isOnline ? { background: "#f87171" } : {}}></i> {isOnline ? "Online" : "Offline"}
        </div>
        <button className="chip" onClick={toggleTheme} title="Toggle Theme" style={{ padding: "4px 10px" }}>
          {theme === "dark" ? "◐" : "◑"}
        </button>
      </div>
    </div>
  );
};
