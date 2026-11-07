"use client";
import { useSyncExternalStore } from "react";
import Image from "next/image";
import { UNLOCK_EVENT, unlockKey } from "./LeadForm";

export default function FloorPlans({ slug, plans, labels, authorised }: { slug: string; plans: string[]; labels: string[]; authorised: boolean }) {
  const unlocked = useSyncExternalStore(
    (cb) => { window.addEventListener(UNLOCK_EVENT, cb); return () => window.removeEventListener(UNLOCK_EVENT, cb); },
    () => { try { return !!localStorage.getItem(unlockKey(slug)); } catch { return false; } },
    () => false
  );

  const show = authorised && unlocked;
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
          <div className="rounded-xl bg-white/95 p-5 text-center shadow-lg max-w-sm">
            <p className="font-bold text-navy">{authorised ? "Floor plans are sent with the price list" : "Floor plans available on request"}</p>
            <p className="mt-1 text-sm text-muted">{authorised ? "Fill in the short form to view them here and receive them on WhatsApp." : "Ask an advisor for the latest layouts from the developer."}</p>
            <a href="#enquire" className="btn btn-gold mt-3">{authorised ? "Unlock floor plans" : "Ask an advisor"}</a>
          </div>
        </div>
      )}
    </div>
  );
}
