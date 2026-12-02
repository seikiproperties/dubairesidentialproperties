"use client";

type EventName = "form_submit" | "whatsapp_click" | "brochure_download" | "shortlist_add" | "compare_open" | "search" | "popup_view" | "popup_close" | "guide_download";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
    lintrk?: (...args: unknown[]) => void;
  }
}

export function track(event: EventName, params: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  window.gtag?.("event", event, params);
  if (event === "form_submit") {
    // GA4's recommended lead event, so it can be marked as a key event / Ads conversion.
    window.gtag?.("event", "generate_lead", params);
    window.fbq?.("track", "Lead", params);
    window.lintrk?.("track", { conversion_id: process.env.NEXT_PUBLIC_LINKEDIN_CONVERSION_ID });
  }
  if (event === "whatsapp_click") window.fbq?.("track", "Contact", params);
}
