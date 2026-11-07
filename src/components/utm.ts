"use client";
const KEY = "drp_attrib";
export interface Attribution { utm_source: string; utm_medium: string; utm_campaign: string; referrer: string; landing: string }

/** First-touch attribution, kept for the browser session. */
export function getAttribution(): Attribution {
  try {
    const saved = sessionStorage.getItem(KEY);
    if (saved) return JSON.parse(saved);
  } catch {}
  const q = new URLSearchParams(location.search);
  const a: Attribution = {
    utm_source: q.get("utm_source") ?? "",
    utm_medium: q.get("utm_medium") ?? "",
    utm_campaign: q.get("utm_campaign") ?? "",
    referrer: document.referrer,
    landing: location.href,
  };
  try { sessionStorage.setItem(KEY, JSON.stringify(a)); } catch {}
  return a;
}
