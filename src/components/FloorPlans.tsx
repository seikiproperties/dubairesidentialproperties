"use client";
import { useSyncExternalStore } from "react";
import Image from "next/image";
import { UNLOCK_EVENT, savedFloorPlanUrl, unlockKey } from "./LeadForm";
import { track } from "@/lib/analytics";
import { markFloorPlansInterest } from "@/lib/popup-policy";

interface Props { slug: string; plans: string[]; labels: string[]; authorised: boolean; hasPdf?: boolean; heroForBlur?: string }

export default function FloorPlans({ slug, plans, labels, authorised, hasPdf, heroForBlur }: Props) {
  const unlocked = useSyncExternalStore(
    (cb) => { window.addEventListener(UNLOCK_EVENT, cb); return () => window.removeEventListener(UNLOCK_EVENT, cb); },
    () => { try { return !!localStorage.getItem(unlockKey(slug)); } catch { return false; } },
    () => false
  );
  const show = authorised && unlocked;
  // The PDF link is never in the page; it comes from the lead form and expires after a day.
  const pdfUrl = useSyncExternalStore(
    (cb) => { window.addEventListener(UNLOCK_EVENT, cb); return () => window.removeEventListener(UNLOCK_EVENT, cb); },
    () => savedFloorPlanUrl(slug),
    () => null
  );

  if (!plans.length && hasPdf) {
    return (
      <div className="relative overflow-hidden rounded-xl border border-sand-200 bg-sand">
        {heroForBlur && <Image src={heroForBlur} alt="" fill sizes="100vw" className={`object-cover ${show ? "opacity-20" : "opacity-40 blur-md"}`} />}
        <div className="relative flex flex-col items-center justify-center gap-3 p-8 text-center">
          {show && pdfUrl ? (
            <>
              <p className="font-bold text-navy">Floor plans unlocked</p>
              <a href={pdfUrl} target="_blank" rel="noopener" onClick={() => track("brochure_download", { project: slug, file: "floor-plans" })} className="btn btn-navy">Open floor plans (PDF)</a>
            </>
          ) : show ? (
            <>
              <p className="font-bold text-navy">Your floor plan link has expired</p>
              <p className="max-w-sm text-sm text-charcoal/80">Send the form again for a fresh link, or ask us on WhatsApp.</p>
              <a href="#enquire" onClick={markFloorPlansInterest} className="btn btn-gold">Get a new link</a>
            </>
          ) : (
            <>
              <p className="font-bold text-navy">{authorised ? "Floor plans are sent with the price list" : "Floor plans available on request"}</p>
              <p className="max-w-sm text-sm text-charcoal/80">{authorised ? "Fill in the short form to open every layout here and receive them on WhatsApp." : "Ask an advisor for the latest layouts from the developer."}</p>
              <a href="#enquire" onClick={markFloorPlansInterest} className="btn btn-gold">{authorised ? "Unlock floor plans" : "Ask an advisor"}</a>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="relative">
      <div className={`grid gap-4 sm:grid-cols-2 lg:grid-cols-3 ${show ? "" : "pointer-events-none select-none blur-md"}`} aria-hidden={!show}>
        {plans.map((src, i) => (
          <figure key={src + i} className="overflow-hidden rounded-xl border border-sand-200 bg-white">
            <Image src={src} alt={show ? `Floor plan — ${labels[i]}` : ""} width={1200} height={800} className="h-auto w-full" loading="lazy" />
            <figcaption className="px-3 py-2 text-sm font-semibold">{labels[i]}</figcaption>
          </figure>
        ))}
      </div>
      {!show && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="max-w-sm rounded-xl bg-white/95 p-5 text-center shadow-lg">
            <p className="font-bold text-navy">{authorised ? "Floor plans are sent with the price list" : "Floor plans available on request"}</p>
            <a href="#enquire" onClick={markFloorPlansInterest} className="btn btn-gold mt-3">{authorised ? "Unlock floor plans" : "Ask an advisor"}</a>
          </div>
        </div>
      )}
    </div>
  );
}
