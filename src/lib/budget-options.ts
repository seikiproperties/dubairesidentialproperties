/** Budget choices in the lead form, per currency. Shared by the form and the server-side check. */
export const BUDGET_OPTIONS = {
  INR: ["Under ₹2 Cr", "₹2–5 Cr", "₹5–10 Cr", "₹10 Cr+"],
  AED: ["Under AED 1M", "AED 1–2M", "AED 2–5M", "AED 5M+"],
  USD: ["Under $300K", "$300K–$550K", "$550K–$1.4M", "$1.4M+"],
} as const;
export type Currency = keyof typeof BUDGET_OPTIONS;
export const CURRENCIES = Object.keys(BUDGET_OPTIONS) as Currency[];
export const ALL_BUDGETS: string[] = Object.values(BUDGET_OPTIONS).flat();
