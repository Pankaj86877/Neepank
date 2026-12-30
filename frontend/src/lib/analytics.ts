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
  | "explore_tools_click"
  | "affiliate_click";

export interface AnalyticsEventParams {
  tool_name?: string;
  tool_category?: string;
  source_section?: string;
  processing_status?: "started" | "success" | "error";
  device_type?: "mobile" | "tablet" | "desktop";
}

export interface AffiliateClickParams {
  product_name: string;
  product_category: string;
  affiliate_url: string;
  page_location?: string;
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

/**
 * Fires a deduplicated GA4/dataLayer affiliate_click event with required product parameters.
 */
export function trackAffiliateClick(params: AffiliateClickParams): void {
  if (typeof window === "undefined") return;

  const pageLocation = params.page_location || window.location.href;
  const dedupeKey = `affiliate_click:${params.product_name}:${params.affiliate_url}`;
  const now = Date.now();
  const prev = lastEventTimestamps.get(dedupeKey) || 0;
  if (now - prev < 1000) return;
  lastEventTimestamps.set(dedupeKey, now);

  const payload = {
    product_name: params.product_name,
    product_category: params.product_category,
    affiliate_url: params.affiliate_url,
    page_location: pageLocation,
  };

  try {
    if (typeof window.gtag === "function") {
      window.gtag("event", "affiliate_click", payload);
    } else if (Array.isArray(window.dataLayer)) {
      window.dataLayer.push({ event: "affiliate_click", ...payload });
    }
  } catch {
    // Ignore analytics errors so navigation remains uninterrupted
  }
}
