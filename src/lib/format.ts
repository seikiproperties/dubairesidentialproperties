import type { PaymentPlan, PendingField, ProjectStatus, UnitType } from "./types";
import site from "../../content/site.json";

export const UNIT_LABEL: Record<UnitType, string> = {
  studio: "Studio", "1br": "1 BR", "2br": "2 BR", "3br": "3 BR", "4br": "4 BR", "5br": "5 BR",
  townhouse: "Townhouse", villa: "Villa",
};

export const STATUS_LABEL: Record<ProjectStatus, string> = {
  "launching-soon": "Launching soon",
  "now-selling": "Now selling",
  "sold-out": "Sold out",
};

export const TAG_LABEL: Record<string, string> = {
  featured: "Featured", new: "New", "fast-moving": "Fast-moving", waterfront: "Waterfront",
  "branded-residence": "Branded residence", "golden-visa-eligible": "Golden Visa eligible",
};

export function aedShort(n: number): string {
  if (n >= 1_000_000) {
    const v = n / 1_000_000;
    return `${v >= 10 ? v.toFixed(1) : v.toFixed(2)}`.replace(/\.?0+$/, "") + "M";
  }
  return `${Math.round(n / 1000)}K`;
}

export const aedRange = (r: [number, number]) =>
  r[0] === r[1] ? `From AED ${aedShort(r[0])}` : `AED ${aedShort(r[0])} – ${aedShort(r[1])}`;

export const aedFull = (n: number) => `AED ${Math.round(n).toLocaleString("en-US")}`;

export function inrCr(aed: number, rate = site.inrPerAed): string {
  const inr = aed * rate;
  if (inr >= 1e7) return `₹${(inr / 1e7).toFixed(2)} Cr`;
  return `₹${(inr / 1e5).toFixed(1)} L`;
}

export function inrFull(aed: number, rate = site.inrPerAed): string {
  return `₹${Math.round(aed * rate).toLocaleString("en-IN")}`;
}

/** "1, 2 & 3 BR" style label. */
export function unitTypesLabel(types: UnitType[]): string {
  const br = types.filter((t) => /br$/.test(t)).map((t) => t.replace("br", ""));
  const other = types.filter((t) => !/br$/.test(t)).map((t) => UNIT_LABEL[t]);
  const parts: string[] = [];
  if (br.length) {
    parts.push(br.length === 1 ? `${br[0]} BR` : `${br.slice(0, -1).join(", ")} & ${br[br.length - 1]} BR`);
  }
  return [...other.filter((o) => o === "Studio"), ...parts, ...other.filter((o) => o !== "Studio")].join(" · ");
}

export const sqftRange = (r: [number, number]) =>
  r[0] === r[1]
    ? `${r[0].toLocaleString("en-US")} sq ft`
    : `${r[0].toLocaleString("en-US")} – ${r[1].toLocaleString("en-US")} sq ft`;

export function planLabel(p: PaymentPlan): string {
  const before = p.downPct + p.constructionPct;
  const after = p.onHandoverPct + p.postHandoverPct;
  return p.postHandoverPct > 0 ? `${before}/${after} · post-handover` : `${before}/${after}`;
}

export const handoverLabel = (c: { quarter: number; year: number }) => `Q${c.quarter} ${c.year}`;

export function formatDate(iso: string): string {
  return new Date(iso + "T00:00:00Z").toLocaleDateString("en-GB", {
    day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
  });
}

export const PRICE_BANDS = [
  { slug: "under-1m", label: "Under AED 1M", min: 0, max: 1_000_000 },
  { slug: "1m-2m", label: "AED 1M – 2M", min: 1_000_000, max: 2_000_000 },
  { slug: "2m-5m", label: "AED 2M – 5M", min: 2_000_000, max: 5_000_000 },
  { slug: "5m-plus", label: "AED 5M+", min: 5_000_000, max: Infinity },
] as const;

export const BEDROOM_OPTIONS: { value: UnitType; label: string }[] = (
  ["studio", "1br", "2br", "3br", "4br", "5br", "townhouse", "villa"] as UnitType[]
).map((value) => ({ value, label: UNIT_LABEL[value] }));

/** Labels that respect "pending" details (developer hasn't published them yet). */
type Pendable = { pending?: PendingField[]; priceRangeAED: [number, number]; sizeRangeSqft: [number, number]; paymentPlan: PaymentPlan; expectedCompletion: { quarter: 1 | 2 | 3 | 4; year: number } };
export const isPending = (p: { pending?: PendingField[] }, f: PendingField) => !!p.pending?.includes(f);
export const priceText = (p: Pendable) => (isPending(p, "price") ? "Price at launch" : aedRange(p.priceRangeAED));
export const sizeText = (p: Pendable) => (isPending(p, "sizes") ? "Sizes at launch" : sqftRange(p.sizeRangeSqft));
export const planText = (p: Pendable) => (isPending(p, "plan") ? "At launch" : planLabel(p.paymentPlan));
export const handoverText = (p: Pendable) => (isPending(p, "handover") ? "TBA" : handoverLabel(p.expectedCompletion));
