"use client";

import React, { ReactNode } from "react";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";
import { useAppContext } from "@/store/AppContext";
import { TOOLS_BY_ID } from "@/lib/toolsRegistry";
import { ConversionLandingEntry } from "@/lib/conversionPages";
import { toolIcons } from "@/components/icons/toolIcons";
import { DownloadAdModal, ServiceAdBanner } from "@/components/ads/AdSenseManager";

export const WorkspaceLayout = ({
  children,
  conversionPage,
  onBackToHome,
}: {
  children: ReactNode;
  conversionPage?: ConversionLandingEntry;
  onBackToHome?: () => void;
}) => {
  const { activeSection, serviceSwitchSeq, currentPathSlug } = useAppContext();
  const activeTool = activeSection !== "home" ? TOOLS_BY_ID[activeSection] : undefined;
  const activeConversion =
    conversionPage &&
    activeTool &&
    conversionPage.toolId === activeTool.id &&
    currentPathSlug === conversionPage.slug
      ? conversionPage
      : undefined;

  return (
    <div className="app-shell">
      <Sidebar onBackToHome={onBackToHome} />
      <main>
        <TopBar onBackToHome={onBackToHome} />
        {activeTool && (
          <header className="tool-seo-bar">
            <div className="tool-seo-bar-inner">
              <div
                className="mini"
                style={
                  {
                    "--c": activeTool.color,
                    ...(activeTool.light ? { "--cl": activeTool.light } : {}),
                  } as React.CSSProperties
                }
                dangerouslySetInnerHTML={{
                  __html: toolIcons[activeTool.icon] || "",
                }}
              />
              <h1 className="tool-seo-h1">
                {activeConversion ? activeConversion.h1Title : activeTool.h1Title}
              </h1>
              <span className="tool-seo-sep" aria-hidden="true">
                ·
              </span>
              <p className="tool-seo-desc">
                {activeConversion ? activeConversion.shortDesc : activeTool.shortDesc}
              </p>
            </div>
          </header>
        )}
        <div className="views">{children}</div>
        <ServiceAdBanner activeSection={activeSection} switchSeq={serviceSwitchSeq} />
      </main>
      <DownloadAdModal activeSection={activeSection} />
    </div>
  );
};
