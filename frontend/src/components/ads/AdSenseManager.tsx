"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { TOOLS_BY_ID } from "@/lib/toolsRegistry";
import { trackEvent } from "@/lib/analytics";

export function notifyFileDownload(fileName?: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent("neepank:file-download", {
      detail: { fileName: fileName || "file" },
    })
  );
}

interface DownloadModalState {
  fileName: string;
  toolName: string;
  seq: number;
}

export const DownloadAdModal = ({ activeSection }: { activeSection: string }) => {
  const [modalState, setModalState] = useState<DownloadModalState | null>(null);
  const lastTriggerRef = useRef<{ name: string; ts: number }>({ name: "", ts: 0 });
  const seqRef = useRef(0);

  const openForDownload = useCallback(
    (rawName?: string) => {
      const cleanName = (rawName || "downloaded-file").trim() || "downloaded-file";
      const now = Date.now();
      // Deduplicate rapid multi-handler fires (e.g. a.click() + custom event)
      if (
        lastTriggerRef.current.name === cleanName &&
        now - lastTriggerRef.current.ts < 600
      ) {
        return;
      }
      lastTriggerRef.current = { name: cleanName, ts: now };
      seqRef.current += 1;
      const toolMeta = TOOLS_BY_ID[activeSection];
      setModalState({
        fileName: cleanName,
        toolName: toolMeta ? toolMeta.finalName : "Neepank Toolbox",
        seq: seqRef.current,
      });
      trackEvent("download_complete", {
        tool_name: toolMeta ? toolMeta.finalName : "Neepank Toolbox",
        tool_category: toolMeta?.category,
        source_section: "download_modal",
        processing_status: "success",
      });
    },
    [activeSection]
  );

  useEffect(() => {
    // 1. Intercept programmatic anchor.click() calls (works even on unattached <a> nodes)
    const origClick = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function (this: HTMLAnchorElement) {
      try {
        if (this.hasAttribute("download") || Boolean(this.download)) {
          const fileName = this.getAttribute("download") || this.download || "file";
          openForDownload(fileName);
        }
      } catch {}
      return origClick.apply(this);
    };

    // 2. Intercept direct user clicks on DOM <a download> links
    const handleDocClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest("a[download]") as HTMLAnchorElement | null;
      if (anchor) {
        const fileName = anchor.getAttribute("download") || anchor.download || "file";
        openForDownload(fileName);
      }
    };

    // 3. Intercept explicit library download events (e.g. jsPDF pdf.save)
    const handleCustomDownload = (e: Event) => {
      const detail = (e as CustomEvent<{ fileName?: string }>).detail;
      openForDownload(detail?.fileName);
    };

    document.addEventListener("click", handleDocClick, true);
    window.addEventListener("neepank:file-download", handleCustomDownload);

    return () => {
      HTMLAnchorElement.prototype.click = origClick;
      document.removeEventListener("click", handleDocClick, true);
      window.removeEventListener("neepank:file-download", handleCustomDownload);
    };
  }, [openForDownload]);

  useEffect(() => {
    if (!modalState) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setModalState(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [modalState]);

  if (!modalState) {
    return null;
  }

  return (
    <div
      className="dl-ad-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dl-ad-title"
      onClick={() => setModalState(null)}
    >
      <div className="dl-ad-card" onClick={(e) => e.stopPropagation()}>
        <div className="dl-ad-header">
          <div className="dl-ad-status">
            <span className="dl-ad-check" aria-hidden="true">
              ✓
            </span>
            <div>
              <h2 id="dl-ad-title" className="dl-ad-title">
                Download Started
              </h2>
              <p className="dl-ad-sub">
                {modalState.toolName} · <span className="mono">{modalState.fileName}</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            className="dl-ad-close"
            onClick={() => setModalState(null)}
            aria-label="Close download modal"
          >
            ×
          </button>
        </div>

        <div className="dl-ad-note-box">
          <p className="dl-ad-auto-note">
            Your file has been saved locally in your browser without cloud uploads.
          </p>
        </div>

        <div className="dl-ad-footer">
          <button
            type="button"
            className="dl-ad-done-btn"
            onClick={() => setModalState(null)}
          >
            Continue Working
          </button>
        </div>
      </div>
    </div>
  );
};
