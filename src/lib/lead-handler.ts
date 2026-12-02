import { ALL_BUDGETS } from "./budget-options";
/**
 * Lead webhook logic shared by both hosts:
 *  - Vercel:      src/app/api/lead/route.vercel.ts
 *  - Cloudflare:  functions/api/lead.ts
 * Validates the payload → verifies Turnstile → forwards to Google Apps Script (Sheet + email alert).
 * Uses only Web APIs (Request/Response/fetch/FormData) so it runs on both runtimes.
 */
import { parsePhoneNumberFromString } from "libphonenumber-js/max";
import { downloadLinks, downloadSecret, guideLink } from "./downloads";

export interface LeadEnv {
  DOWNLOAD_SECRET?: string;
  TURNSTILE_SECRET_KEY?: string;
  APPS_SCRIPT_URL?: string;
  APPS_SCRIPT_TOKEN?: string;
  ALLOWED_ORIGINS?: string;
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

const str = (v: unknown, max = 300) => (typeof v === "string" ? v.trim().slice(0, max) : "");

const BUDGETS = [...ALL_BUDGETS, ""];
const TIMELINES = ["0–3 months", "3–6 months", "6+ months", ""];

/** A real number for its country, and one that can be a mobile (full metadata, server only). */
function isMobile(e164: string) {
  const p = parsePhoneNumberFromString(e164);
  if (!p || !p.isValid()) return false;
  const t = p.getType();
  return !t || t === "MOBILE" || t === "FIXED_LINE_OR_MOBILE";
}

export async function handleLead(request: Request, env: LeadEnv): Promise<Response> {
  if (request.method !== "POST") return json({ error: "Method not allowed." }, 405);

  const origin = request.headers.get("origin") ?? "";
  if (env.ALLOWED_ORIGINS) {
    const allowed = env.ALLOWED_ORIGINS.split(",").map((s) => s.trim());
    if (origin && !allowed.includes(origin)) return json({ error: "Origin not allowed." }, 403);
  }

  let body: Record<string, unknown>;
  try { body = await request.json(); } catch { return json({ error: "Invalid request." }, 400); }

  const h = request.headers;
  const lead = {
    type: str(body.type, 30) || "enquiry",
    name: str(body.name, 80),
    phone: str(body.phone, 20),
    whatsapp: body.whatsapp === true ? "yes" : "no",
    email: str(body.email, 120),
    budget: str(body.budget, 24),
    timeline: str(body.timeline, 20),
    preferredAreas: str(body.preferredAreas, 300),
    consent: str(body.consent, 40),
    projectSlug: str(body.projectSlug, 120),
    projectName: str(body.projectName, 120),
    pageUrl: str(body.pageUrl, 500),
    utm_source: str(body.utm_source, 100),
    utm_medium: str(body.utm_medium, 100),
    utm_campaign: str(body.utm_campaign, 100),
    referrer: str(body.referrer, 500),
    landing: str(body.landing, 500),
    timestamp: str(body.timestamp, 40) || new Date().toISOString(),
    receivedAt: new Date().toISOString(),
    country: h.get("x-vercel-ip-country") ?? h.get("cf-ipcountry") ?? "",
  };

  if (lead.name.length < 2) return json({ error: "Please enter your name." }, 400);
  if (!/^\+[1-9]\d{6,14}$/.test(lead.phone) || !isMobile(lead.phone)) return json({ error: "Please enter a valid mobile number." }, 400);
  // The guide form asks for name and mobile only; email is optional there.
  const emailOptional = lead.type === "guide";
  if (!(emailOptional && !lead.email) && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(lead.email)) return json({ error: "Please enter a valid email." }, 400);
  if (lead.type === "guide" && !lead.projectName) lead.projectName = "Investor Kit (guide download)";
  if (!BUDGETS.includes(lead.budget) || !TIMELINES.includes(lead.timeline)) return json({ error: "Please choose a budget and timeline." }, 400);

  if (env.TURNSTILE_SECRET_KEY) {
    const form = new FormData();
    form.append("secret", env.TURNSTILE_SECRET_KEY);
    form.append("response", str(body.turnstileToken, 2048));
    const ip = h.get("cf-connecting-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim();
    if (ip) form.append("remoteip", ip);
    const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: form });
    const v = (await r.json()) as { success: boolean };
    if (!v.success) return json({ error: "Verification failed. Please refresh and try again." }, 400);
  }

  // Brochure / floor-plan links are only created here, after a valid lead.
  const secret = downloadSecret(env);
  const links = lead.projectSlug ? await downloadLinks(lead.projectSlug, secret) : {};
  // Every valid lead also gets the investor guide.
  const guideUrl = await guideLink(secret);

  // Never show "thank you" for a lead that goes nowhere: without the Sheet/email webhook,
  // tell the visitor to use WhatsApp instead.
  if (!env.APPS_SCRIPT_URL) {
    console.error("APPS_SCRIPT_URL not set — lead NOT saved", JSON.stringify(lead));
    return json({ error: "We couldn't send your request just now. Please message us on WhatsApp and we'll reply right away." }, 503);
  }

  const res = await fetch(env.APPS_SCRIPT_URL, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ token: env.APPS_SCRIPT_TOKEN ?? "", lead }),
    redirect: "follow",
  });
  const text = await res.text();
  if (!res.ok || !text.includes('"ok":true')) {
    console.error("Apps Script error", res.status, text.slice(0, 300));
    return json({ error: "We couldn't save your request. Please message us on WhatsApp." }, 502);
  }
  return json({ ok: true, ...links, guideUrl });
}
