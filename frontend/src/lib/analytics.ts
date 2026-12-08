"use client";

export type AnalyticsEventName =
  | "tool_open"
  | "tool_start"
  | "tool_complete"
  | "download_complete"
  | "tool_error"
  | "tool_search"
  | "category_select"
  | "popular_tool_click"
  | "related_tool_click"
  | "explore_tools_click";

export interface AnalyticsEventParams {
  tool_name?: string;
  tool_category?: string;
  source_section?: string;
  processing_status?: "started" | "success" | "error";
  device_type?: "mobile" | "tablet" | "desktop";
}

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: Array<Record<string, unknown>>;
  }
}

function getDeviceType(): "mobile" | "tablet" | "desktop" {
  if (typeof window === "undefined") return "desktop";
  const w = window.innerWidth;
  if (w < 640) return "mobile";
  if (w < 1024) return "tablet";
  return "desktop";
}

const lastEventTimestamps = new Map<string, number>();

/**
 * Privacy-conscious GA4/dataLayer event helper.
 * Fires only if gtag or dataLayer is configured in the host environment.
 * Never transmits raw search queries, filenames, or file contents.
 */
export function trackEvent(
  eventName: AnalyticsEventName,
  params: AnalyticsEventParams = {}
): void {
  if (typeof window === "undefined") return;

  const dedupeKey = `${eventName}:${params.tool_name || ""}:${params.tool_category || ""}:${params.source_section || ""}`;
  const now = Date.now();
  const prev = lastEventTimestamps.get(dedupeKey) || 0;
  if (now - prev < 500) return;
  lastEventTimestamps.set(dedupeKey, now);

  const safePayload: Record<string, string> = {
    device_type: params.device_type || getDeviceType(),
  };
  if (params.tool_name) safePayload.tool_name = params.tool_name;
  if (params.tool_category) safePayload.tool_category = params.tool_category;
  if (params.source_section) safePayload.source_section = params.source_section;
  if (params.processing_status) safePayload.processing_status = params.processing_status;

  try {
    if (typeof window.gtag === "function") {
      window.gtag("event", eventName, safePayload);
    } else if (Array.isArray(window.dataLayer)) {
      window.dataLayer.push({ event: eventName, ...safePayload });
    }
  } catch {
    // Ignore analytics errors so tool workflows remain uninterrupted
  }
}
