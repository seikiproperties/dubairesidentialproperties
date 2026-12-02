"use client";
import Image from "next/image";
import LeadForm from "./LeadForm";

export const GUIDE_TITLE = "Dubai Real Estate Kit for Indian Investors";
export const GUIDE_POINTS = [
  "Who can buy, and how to send money from India (LRS and TCS)",
  "Costs, rental yields by area, and the Golden Visa",
  "Buying step by step, legal protections and tax in India",
];

/** Pop-up body for the free investor guide: cover, three points, and the short guide form. */
export default function GuideOffer({ waMessage, onClose }: { waMessage: string; onClose: () => void }) {
  return (
    <>
      <div className="relative flex gap-4 bg-navy p-5 pr-12 text-white">
        <Image src="/images/guide/kit-cover.webp" alt={`${GUIDE_TITLE} cover`} width={96} height={136}
          className="h-[136px] w-24 shrink-0 rounded shadow-lg ring-1 ring-white/10" />
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-gold">Free PDF guide · 20 pages</p>
          <p id="popup-title" className="mt-1 text-xl font-extrabold leading-tight">{GUIDE_TITLE}</p>
          <ul className="mt-2 space-y-1 text-xs text-sand/90">
            {GUIDE_POINTS.map((t) => <li key={t} className="flex gap-1.5"><span aria-hidden className="text-gold">✓</span>{t}</li>)}
          </ul>
        </div>
        <button type="button" onClick={onClose} aria-label="Close"
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-lg font-bold text-navy hover:bg-white">×</button>
      </div>
      <div className="p-5">
        <p className="mb-3 text-sm text-charcoal/85">Enter your name and mobile number and your download link appears straight away.</p>
        <div className="lead-card rounded-xl p-[2px]"><div className="rounded-[10px] bg-white p-3">
          <LeadForm variant="guide" waMessage={waMessage} submitLabel="Get the free guide" />
        </div></div>
        <button type="button" onClick={onClose} className="mt-3 w-full text-center text-sm text-muted underline underline-offset-2">No thanks, keep browsing</button>
      </div>
    </>
  );
}
