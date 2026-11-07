/**
 * Cloudflare Pages Function: POST /api/lead
 * 1. Validates the payload  2. Verifies Turnstile  3. Forwards to Google Apps Script (Sheet + email alert)
 *
 * Env vars (Cloudflare Pages → Settings → Variables and Secrets):
 *   TURNSTILE_SECRET_KEY   – Turnstile secret (required in production)
 *   APPS_SCRIPT_URL        – Web app URL of the deployed Apps Script
 *   APPS_SCRIPT_TOKEN      – Shared secret, must match SHARED_TOKEN in the Apps Script
 *   ALLOWED_ORIGINS        – Optional, comma-separated (e.g. https://dubairesidentialproperties.com)
 */
interface Env {
  TURNSTILE_SECRET_KEY?: string;
  APPS_SCRIPT_URL?: string;
  APPS_SCRIPT_TOKEN?: string;
  ALLOWED_ORIGINS?: string;
}

type Ctx = { request: Request; env: Env };

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

const str = (v: unknown, max = 300) => (typeof v === "string" ? v.trim().slice(0, max) : "");

const BUDGETS = ["AED 1–2M", "AED 2–5M", "AED 5M+", ""];
const TIMELINES = ["0–3 months", "3–6 months", "6+ months", ""];

export const onRequestPost = async ({ request, env }: Ctx): Promise<Response> => {
  const origin = request.headers.get("origin") ?? "";
  if (env.ALLOWED_ORIGINS) {
    const allowed = env.ALLOWED_ORIGINS.split(",").map((s) => s.trim());
    if (origin && !allowed.includes(origin)) return json({ error: "Origin not allowed." }, 403);
  }

  let body: Record<string, unknown>;
  try { body = await request.json(); } catch { return json({ error: "Invalid request." }, 400); }

  const lead = {
    type: str(body.type, 30) || "enquiry",
    name: str(body.name, 80),
    phone: str(body.phone, 20),
    whatsapp: body.whatsapp === true ? "yes" : "no",
    email: str(body.email, 120),
    budget: str(body.budget, 20),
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
    country: (request as Request & { cf?: { country?: string } }).cf?.country ?? "",
  };

  if (lead.name.length < 2) return json({ error: "Please enter your name." }, 400);
  if (!/^\+[1-9]\d{6,14}$/.test(lead.phone)) return json({ error: "Please enter a valid mobile number." }, 400);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(lead.email)) return json({ error: "Please enter a valid email." }, 400);
  if (!BUDGETS.includes(lead.budget) || !TIMELINES.includes(lead.timeline)) return json({ error: "Please choose a budget and timeline." }, 400);

  // Turnstile
  if (env.TURNSTILE_SECRET_KEY) {
    const form = new FormData();
    form.append("secret", env.TURNSTILE_SECRET_KEY);
    form.append("response", str(body.turnstileToken, 2048));
    const ip = request.headers.get("CF-Connecting-IP");
    if (ip) form.append("remoteip", ip);
    const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: form });
    const v = (await r.json()) as { success: boolean };
    if (!v.success) return json({ error: "Verification failed. Please refresh and try again." }, 400);
  }

  if (!env.APPS_SCRIPT_URL) {
    console.log("APPS_SCRIPT_URL not set — lead not forwarded", lead);
    return json({ ok: true, forwarded: false });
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
  return json({ ok: true });
};

// Any other method
export const onRequest = async () => json({ error: "Method not allowed." }, 405);
