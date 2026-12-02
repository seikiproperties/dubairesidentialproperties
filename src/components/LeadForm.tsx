"use client";
import { useCallback, useId, useState } from "react";
import { getCountryCallingCode, parsePhoneNumberFromString, type CountryCode } from "libphonenumber-js/min";
import Turnstile, { turnstileEnabled } from "./Turnstile";
import WhatsAppButton from "./WhatsAppButton";
import { BUDGET_OPTIONS, CURRENCIES, type Currency } from "@/lib/budget-options";
import { getAttribution } from "./utm";
import { track } from "@/lib/analytics";
import { saveGuideLink } from "@/lib/popup-policy";

const COUNTRIES: [CountryCode, string][] = [
  ["IN", "India"], ["AE", "UAE"], ["GB", "UK"], ["US", "USA"], ["SG", "Singapore"], ["SA", "Saudi Arabia"],
  ["QA", "Qatar"], ["KW", "Kuwait"], ["OM", "Oman"], ["BH", "Bahrain"], ["CA", "Canada"], ["AU", "Australia"],
  ["HK", "Hong Kong"], ["DE", "Germany"], ["NG", "Nigeria"], ["KE", "Kenya"], ["PK", "Pakistan"], ["RU", "Russia"], ["CN", "China"],
];

export const UNLOCK_EVENT = "drp:unlocked";
export function unlockKey(slug: string) { return `drp_unlocked_${slug}`; }
/** Signed floor-plan link from the last form on this project (valid ~24 hours). */
export function floorPlanKey(slug: string) { return `drp_fp_${slug}`; }
export function savedFloorPlanUrl(slug: string): string | null {
  try {
    const v = JSON.parse(localStorage.getItem(floorPlanKey(slug)) || "null") as { url: string; exp: number } | null;
    return v && v.exp > Date.now() ? v.url : null;
  } catch { return null; }
}

interface Props {
  projectSlug?: string;
  projectName?: string;
  areaName?: string;
  waMessage: string;
  submitLabel?: string;
  heading?: string;
  compact?: boolean;
  /** "guide": name + mobile (email optional) for the free investor guide. */
  variant?: "project" | "guide";
}

export default function LeadForm({ projectSlug, projectName, waMessage, submitLabel = "Get price list & floor plans", heading, compact, variant = "project" }: Props) {
  const guide = variant === "guide";
  const uid = useId();
  const [country, setCountry] = useState<CountryCode>("IN");
  const [currency, setCurrency] = useState<Currency>("INR");
  const [budget, setBudget] = useState("");
  const [touched, setTouched] = useState(false);
  const [token, setToken] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState("");
  // Brochure / floor-plan links come back from /api/lead only after a valid submission.
  const [links, setLinks] = useState<{ brochureUrl?: string; floorPlanUrl?: string; guideUrl?: string }>({});
  const onToken = useCallback((t: string) => setToken(t), []);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const fd = new FormData(e.currentTarget);
    if (fd.get("company")) return; // honeypot
    const phone = parsePhoneNumberFromString(String(fd.get("phone") || ""), country);
    if (!phone || !phone.isValid()) { setError("Please enter a valid mobile number for the selected country."); return; }
    if (turnstileEnabled && !token) { setError("Please complete the verification check."); return; }
    const a = getAttribution();
    const payload = {
      type: guide ? "guide" : "enquiry",
      name: String(fd.get("name") || "").trim(),
      phone: phone.number,
      whatsapp: fd.get("whatsapp") === "on",
      email: String(fd.get("email") || "").trim(),
      budget: String(fd.get("budget") || ""),
      timeline: String(fd.get("timeline") || ""),
      projectSlug: guide ? "" : projectSlug ?? "",
      projectName: guide ? "Investor Kit (guide download)" : projectName ?? "",
      pageUrl: location.href,
      ...a,
      timestamp: new Date().toISOString(),
      turnstileToken: token,
    };
    setState("sending");
    try {
      const res = await fetch("/api/lead/", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Something went wrong.");
      setLinks({ brochureUrl: data.brochureUrl, floorPlanUrl: data.floorPlanUrl, guideUrl: data.guideUrl });
      if (data.guideUrl) saveGuideLink(data.guideUrl);
      if (projectSlug && data.floorPlanUrl) {
        try { localStorage.setItem(floorPlanKey(projectSlug), JSON.stringify({ url: data.floorPlanUrl, exp: Date.now() + 23 * 3600_000 })); } catch {}
      }
      setState("done");
      try { localStorage.setItem("drp_lead_sent", String(Date.now())); } catch {}
      track("form_submit", { project: guide ? "investor-kit" : projectSlug ?? "", form: variant, budget: payload.budget, timeline: payload.timeline });
      if (projectSlug && !guide) {
        try { localStorage.setItem(unlockKey(projectSlug), "1"); } catch {}
        window.dispatchEvent(new CustomEvent(UNLOCK_EVENT, { detail: projectSlug }));
      }
    } catch (err) {
      setState("error");
      setError(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  if (state === "done" && guide) {
    return (
      <div role="status" className="space-y-3">
        <p className="text-lg font-bold text-navy">Your guide is ready.</p>
        <p className="text-sm text-charcoal/80">Download it now. The link works for 24 hours. An advisor may also message you on WhatsApp with launches that fit.</p>
        {links.guideUrl ? (
          <a href={links.guideUrl} target="_blank" rel="noopener" className="btn btn-gold w-full" onClick={() => track("guide_download", { from: "guide-form" })}>Download the guide (PDF)</a>
        ) : (
          <p className="text-sm font-semibold text-red-700">The download link couldn&rsquo;t be created. Message us on WhatsApp and we&rsquo;ll send the guide.</p>
        )}
        <a href="/new-launches/" className="btn btn-outline w-full">See this month&rsquo;s new launches</a>
        <WhatsAppButton message={waMessage} label="Ask an advisor on WhatsApp" className="btn btn-wa w-full" context="thank-you-guide" />
      </div>
    );
  }

  if (state === "done") {
    return (
      <div role="status" className="space-y-3">
        <p className="text-lg font-bold text-navy">Thank you — we&rsquo;ve received your request.</p>
        <p className="text-sm text-charcoal/80">An advisor will send the price list and floor plans shortly. For a faster reply, message us on WhatsApp.</p>
        {links.brochureUrl && (
          <a href={links.brochureUrl} target="_blank" rel="noopener" className="btn btn-navy w-full" onClick={() => track("brochure_download", { project: projectSlug, file: "brochure" })}>Download brochure (PDF)</a>
        )}
        {links.floorPlanUrl && (
          <a href={links.floorPlanUrl} target="_blank" rel="noopener" className="btn btn-outline w-full" onClick={() => track("brochure_download", { project: projectSlug, file: "floor-plans" })}>Download floor plans (PDF)</a>
        )}
        {links.guideUrl && (
          <a href={links.guideUrl} target="_blank" rel="noopener" className="btn btn-outline w-full" onClick={() => track("guide_download", { from: "project-thank-you", project: projectSlug })}>Free: Dubai Real Estate Kit for Indian Investors (PDF)</a>
        )}
        <WhatsAppButton message={waMessage} label="Continue on WhatsApp" className="btn btn-wa w-full" context="thank-you" />
      </div>
    );
  }

  const f = (n: string) => `${uid}-${n}`;
  return (
    <form onSubmit={submit} onFocus={() => setTouched(true)} noValidate={false} className="space-y-3">
      {heading && <p className="text-lg font-bold text-navy">{heading}</p>}
      <div>
        <label htmlFor={f("name")} className="mb-1 block text-sm font-semibold">Name</label>
        <input id={f("name")} name="name" required autoComplete="name" className="field" maxLength={80} />
      </div>
      <div>
        <label htmlFor={f("phone")} className="mb-1 block text-sm font-semibold">Mobile</label>
        <div className="flex gap-2">
          <select aria-label="Country code" value={country} onChange={(e) => setCountry(e.target.value as CountryCode)} className="field !w-28 shrink-0">
            {COUNTRIES.map(([c, n]) => <option key={c} value={c}>{`+${getCountryCallingCode(c)} ${n}`}</option>)}
          </select>
          <input id={f("phone")} name="phone" type="tel" required autoComplete="tel-national" inputMode="tel" className="field" placeholder="Mobile number" />
        </div>
        <label className="mt-2 flex items-center gap-2 text-sm">
          <input type="checkbox" name="whatsapp" defaultChecked className="h-4 w-4 accent-[#B8935A]" /> This number is on WhatsApp
        </label>
      </div>
      <div>
        <label htmlFor={f("email")} className="mb-1 block text-sm font-semibold">Email{guide && <span className="font-normal text-muted"> (optional)</span>}</label>
        <input id={f("email")} name="email" type="email" required={!guide} autoComplete="email" className="field" />
      </div>
      {!guide && <div className="grid gap-3">
        <div>
          <label htmlFor={f("budget")} className="mb-1 block text-sm font-semibold">Budget</label>
          <div className="flex gap-2">
            <select aria-label="Currency" value={currency} onChange={(e) => { setCurrency(e.target.value as Currency); setBudget(""); }} className="field !w-[5.5rem] shrink-0">
              {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
            </select>
            <select id={f("budget")} name="budget" required className="field min-w-0" value={budget} onChange={(e) => setBudget(e.target.value)}>
              <option value="" disabled>Select</option>
              {BUDGET_OPTIONS[currency].map((o) => <option key={o}>{o}</option>)}
            </select>
          </div>
        </div>
        <div>
          <label htmlFor={f("timeline")} className="mb-1 block text-sm font-semibold">Timeline</label>
          <select id={f("timeline")} name="timeline" required className="field" defaultValue="">
            <option value="" disabled>Select</option>
            <option>0–3 months</option><option>3–6 months</option><option>6+ months</option>
          </select>
        </div>
      </div>}
      <div className="hidden" aria-hidden><label>Company<input name="company" tabIndex={-1} autoComplete="off" /></label></div>
      <Turnstile active={touched} onToken={onToken} />
      {error && <p role="alert" className="text-sm font-semibold text-red-700">{error}</p>}
      {state === "error" && <WhatsAppButton message={waMessage} label="Message us on WhatsApp" className="btn btn-wa w-full" context="form-error" />}
      <button type="submit" disabled={state === "sending"} className="btn btn-gold w-full disabled:opacity-60">
        {state === "sending" ? "Sending…" : submitLabel}
      </button>
      <p className="text-xs text-muted">By submitting you agree to be contacted by Dubai Residential {guide ? "about Dubai property" : "about this enquiry"}. See our <a href="/privacy/" className="underline">privacy policy</a>.</p>
    </form>
  );
}
