"use client";

type EventName = "form_submit" | "whatsapp_click" | "brochure_download" | "shortlist_add" | "compare_open" | "search";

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
    window.fbq?.("track", "Lead", params);
    window.lintrk?.("track", { conversion_id: process.env.NEXT_PUBLIC_LINKEDIN_CONVERSION_ID });
  }
  if (event === "whatsapp_click") window.fbq?.("track", "Contact", params);
}
