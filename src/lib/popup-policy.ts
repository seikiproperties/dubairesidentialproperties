"use client";
/**
 * Decides which pop-up (if any) a visitor sees: the project price-list form or the free investor guide.
 *
 * Shared limits (both pop-ups count together):
 *  - never in the first 25 seconds on a page (Google's guidance on intrusive pop-ups)
 *  - at most once per page, twice per visit (all tabs; a visit ends after 30 idle minutes), 4 minutes apart
 *  - two closes in a visit snooze all pop-ups for 3 days
 *  - any enquiry or guide request stops them for 30 days
 *
 * Which offer:
 *  - Project page → the project's price list, unless the visitor is still comparing:
 *      · they closed a project pop-up earlier this visit, or
 *      · they have looked at 3+ different projects in the last 7 days without enquiring
 *    → then the guide instead. Coming back to the same project (or opening its floor plans)
 *      always means the project offer.
 *  - Blog, guides, budget, area, developer, listing and home pages → the guide.
 *  - Returning visitors (second visit or later) who haven't enquired → the guide on any non-project page.
 *  - No pop-ups on the guide's own page, contact and legal pages, or once the guide has been sent.
 */

export type Offer = "project" | "guide";
export type PageKind = "project" | "article" | "content" | "none";

const MIN_MS = 25_000;
const GAP_MS = 4 * 60_000;
const MAX_PER_VISIT = 2;
const SNOOZE_MS = 3 * 864e5;
const AFTER_LEAD_MS = 30 * 864e5;
const COMPARE_DAYS = 7;
const COMPARE_COUNT = 3;

const ls = {
  get: (k: string) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k: string, v: string) => { try { localStorage.setItem(k, v); } catch {} },
};
/** "This visit": shared by all tabs, ends after 30 minutes without a page view. */
const VISIT_IDLE_MS = 30 * 60_000;
type Visit = { last: number; count: number; lastShown: number; closed: number; closedProject: number; floorplans: number };
function visit(): Visit {
  const fresh: Visit = { last: 0, count: 0, lastShown: 0, closed: 0, closedProject: 0, floorplans: 0 };
  try {
    const v = JSON.parse(localStorage.getItem("drp_visit") || "null") as Visit | null;
    return v && Date.now() - v.last < VISIT_IDLE_MS ? { ...fresh, ...v } : fresh;
  } catch { return fresh; }
}
function saveVisit(v: Visit) { ls.set("drp_visit", JSON.stringify(v)); }

const num = (v: string | null) => Number(v ?? 0) || 0;

export const MIN_WAIT_MS = MIN_MS;

/** What kind of page this is, from its path. */
export function pageKind(path: string): PageKind {
  const p = path.replace(/\/?$/, "/");
  if (/^\/projects\/[^/]+\/$/.test(p)) return "project";
  if (/^\/(blog|guides)\//.test(p)) return "article";
  if (/^\/(dubai-investor-kit|contact|privacy|terms|disclaimer)\//.test(p)) return "none";
  return "content";
}

/** Call once per page view. Counts visits and project views. */
export function recordPageView(path: string, projectSlug?: string) {
  const v = visit();
  if (!v.last) ls.set("drp_visits", String(num(ls.get("drp_visits")) + 1));
  saveVisit({ ...v, last: Date.now() });
  if (projectSlug) {
    const views = projectViews();
    const v = views[projectSlug] ?? { n: 0, t: 0 };
    views[projectSlug] = { n: v.n + 1, t: Date.now() };
    ls.set("drp_project_views", JSON.stringify(views));
  }
  void path;
}

function projectViews(): Record<string, { n: number; t: number }> {
  try { return JSON.parse(ls.get("drp_project_views") || "{}"); } catch { return {}; }
}

export function guideUnlocked() {
  return num(ls.get("drp_guide_sent")) > 0;
}

/** Shared limits. False means no pop-up of any kind right now. */
function allowed() {
  const now = Date.now();
  if (now - num(ls.get("drp_lead_sent")) < AFTER_LEAD_MS) return false;
  if (now < num(ls.get("drp_popup_snooze"))) return false;
  const v = visit();
  if (v.count >= MAX_PER_VISIT) return false;
  if (now - v.lastShown < GAP_MS) return false;
  return true;
}

/** Which offer to show on this page now, or null for none. */
export function decideOffer(kind: PageKind, projectSlug?: string): Offer | null {
  if (kind === "none" || !allowed()) return null;
  const guideOk = !guideUnlocked();
  if (kind === "project" && projectSlug) {
    const views = projectViews();
    if ((views[projectSlug]?.n ?? 0) >= 2) return "project"; // came back to this one
    const v = visit();
    if (v.floorplans > 0) return "project";
    const comparing =
      v.closedProject > 0 ||
      Object.values(views).filter((v) => Date.now() - v.t < COMPARE_DAYS * 864e5).length >= COMPARE_COUNT;
    return comparing && guideOk ? "guide" : "project";
  }
  return guideOk ? "guide" : null;
}

export function markShown() {
  const v = visit();
  saveVisit({ ...v, last: Date.now(), count: v.count + 1, lastShown: Date.now() });
}

export function markClosed(offer: Offer) {
  const v = visit();
  const closed = v.closed + 1;
  saveVisit({ ...v, last: Date.now(), closed, closedProject: v.closedProject + (offer === "project" ? 1 : 0) });
  if (closed >= 2) ls.set("drp_popup_snooze", String(Date.now() + SNOOZE_MS));
}

/** Opening a project's floor plans is a strong signal: the project offer wins for the rest of the visit. */
export function markFloorPlansInterest() {
  const v = visit();
  saveVisit({ ...v, last: Date.now(), floorplans: v.floorplans + 1 });
}

/** Remember the guide link (valid ~24 hours) so the guide page can offer it again. */
export function saveGuideLink(url: string) {
  ls.set("drp_guide_sent", String(Date.now()));
  ls.set("drp_guide_link", JSON.stringify({ url, exp: Date.now() + 23 * 3600_000 }));
}

export function savedGuideLink(): string | null {
  try {
    const v = JSON.parse(ls.get("drp_guide_link") || "null") as { url: string; exp: number } | null;
    return v && v.exp > Date.now() ? v.url : null;
  } catch { return null; }
}

/** Timing per page kind: [ms on page, scroll share] — whichever comes first, after MIN_MS. */
export function timing(kind: PageKind): { timeMs: number; scroll: number } {
  if (kind === "article") return { timeMs: 40_000, scroll: 0.5 };
  return { timeMs: 45_000, scroll: 0.6 };
}
