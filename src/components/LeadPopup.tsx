"use client";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import LeadForm from "./LeadForm";
import PopupDialog from "./PopupDialog";
import GuideOffer from "./GuideOffer";
import { usePopupTrigger } from "./usePopupTrigger";
import { track } from "@/lib/analytics";
import { decideOffer, markClosed, markShown, recordPageView, type Offer } from "@/lib/popup-policy";

/**
 * Pop-up for project pages. Usually the project's price list; the free investor guide instead when the
 * visitor is still comparing (see src/lib/popup-policy.ts for the rules and the shared limits).
 */
export default function LeadPopup({ slug, name, developer, area, image, priceLine, waMessage, ctaLabel }: {
  slug: string; name: string; developer: string; area: string; image: string; priceLine: string; waMessage: string; ctaLabel: string;
}) {
  const [offer, setOffer] = useState<Offer | null>(null);

  useEffect(() => { recordPageView(location.pathname, slug); }, [slug]);

  const fire = useCallback((reason: string) => {
    const o = decideOffer("project", slug);
    if (!o) return false;
    markShown();
    setOffer(o);
    track("popup_view", { project: slug, reason, offer: o });
    return true;
  }, [slug]);
  usePopupTrigger("project", fire);

  const close = useCallback(() => {
    if (offer) markClosed(offer);
    track("popup_close", { project: slug, offer });
    setOffer(null);
  }, [slug, offer]);

  if (!offer) return <span data-project-popup hidden />;
  if (offer === "guide") return <PopupDialog labelledBy="popup-title" onClose={close}><GuideOffer waMessage={waMessage} onClose={close} /></PopupDialog>;
  return (
    <PopupDialog labelledBy="popup-title" onClose={close}>
      <div className="relative h-36 overflow-hidden sm:h-40">
        <Image src={image} alt="" fill sizes="440px" className="object-cover" />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-navy via-navy/40 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-4 text-white">
          <p className="text-xs font-semibold text-gold">{developer} · {area}</p>
          <p id="popup-title" className="text-2xl font-extrabold leading-tight">{name}</p>
          <p className="text-sm text-sand/90">{priceLine}</p>
        </div>
        <button type="button" onClick={close} aria-label="Close"
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-lg font-bold text-navy hover:bg-white">×</button>
      </div>
      <div className="p-5">
        <p className="mb-3 text-sm text-charcoal/85">Get the price list, floor plans and payment plan for {name} on WhatsApp or email. You&rsquo;ll also get our free guide for Indian investors.</p>
        <div className="lead-card rounded-xl p-[2px]"><div className="rounded-[10px] bg-white p-3">
          <LeadForm compact projectSlug={slug} projectName={name} waMessage={waMessage} submitLabel={ctaLabel} />
        </div></div>
        <button type="button" onClick={close} className="mt-3 w-full text-center text-sm text-muted underline underline-offset-2">No thanks, keep browsing</button>
      </div>
    </PopupDialog>
  );
}
