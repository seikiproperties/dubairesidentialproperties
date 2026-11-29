import "server-only";
import type { Project } from "./types";
import { getProjects, site } from "./data";

/** Rupee budget pages (/budget/<slug>/). Bands are by starting price in crore, converted at site.inrPerAed. */
export interface Budget {
  slug: string;
  /** "Under ₹2 Crore" */
  label: string;
  minCr: number;
  maxCr: number;
  intro: string;
}

export const BUDGETS: Budget[] = [
  {
    slug: "under-2-crore",
    label: "Under ₹2 Crore",
    minCr: 0,
    maxCr: 2,
    intro:
      "Under ₹2 crore in Dubai usually means a studio or one-bedroom apartment in a newer area away from the centre. Off-plan payment plans let you spread the cost over the construction period, often with small monthly instalments.",
  },
  {
    slug: "under-5-crore",
    label: "Under ₹5 Crore",
    minCr: 0,
    maxCr: 5,
    intro:
      "Up to ₹5 crore buys a one to three-bedroom apartment in an established Dubai community, or an entry-level townhouse in a newer one. Many of these launches come with payment plans spread over three to four years.",
  },
  {
    slug: "5-to-10-crore",
    label: "₹5 – 10 Crore",
    minCr: 5,
    maxCr: 10,
    intro:
      "Between ₹5 and 10 crore you are into townhouses, villas and larger apartments from Dubai's biggest developers. Most homes in this range are priced above AED 2 million, the usual threshold for a UAE Golden Visa through property.",
  },
  {
    slug: "above-10-crore",
    label: "Above ₹10 Crore",
    minCr: 10,
    maxCr: Infinity,
    intro:
      "Above ₹10 crore covers Dubai's luxury launches: large villas, waterfront homes and branded residences in prime communities.",
  },
];

export const getBudget = (slug: string) => BUDGETS.find((b) => b.slug === slug);

/** Starting price in crore at the site's AED→INR rate. */
export const startingCr = (p: Project) => (p.startingPriceAED * site.inrPerAed) / 1e7;

/** Live projects with a published price inside the band, cheapest first. */
export function projectsInBudget(b: Budget): Project[] {
  return getProjects()
    .filter((p) => p.status !== "sold-out" && !p.pending?.includes("price"))
    .filter((p) => startingCr(p) >= b.minCr && startingCr(p) < b.maxCr)
    .sort((x, y) => x.startingPriceAED - y.startingPriceAED);
}
