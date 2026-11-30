"use client";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import LeadForm from "./LeadForm";
import { track } from "@/lib/analytics";

/**
 * Timed enquiry pop-up for project pages, with a banner for the project being viewed.
 *
 * Rules (kept deliberately polite):
 * - Never before 25s on the page. Then it opens at 45s on the page, or after 60% scroll, or (desktop)
 *   when the pointer leaves towards the tab bar — whichever comes first.
 * - At most once per page, twice per browsing session, and at least 4 minutes apart.
 * - Closing it twice in a session snoozes it for 3 days. Sending any enquiry stops it for 30 days.
 * - Not shown while the visitor is typing in the page's own form.
 * - Phones get a bottom sheet rather than a full-screen block.
 */
const MIN_MS = 25_000, TIME_MS = 45_000, SCROLL = 0.6, GAP_MS = 4 * 60_000, MAX_SESSION = 2;
const SNOOZE_MS = 3 * 864e5, AFTER_LEAD_MS = 30 * 864e5;

const ls = { get: (k: string) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k: string, v: string) => { try { localStorage.setItem(k, v); } catch {} } };
const ss = { get: (k: string) => { try { return sessionStorage.getItem(k); } catch { return null; } }, set: (k: string, v: string) => { try { sessionStorage.setItem(k, v); } catch {} } };

function allowed() {
  const now = Date.now();
  if (now - Number(ls.get("drp_lead_sent") ?? 0) < AFTER_LEAD_MS) return false;
  if (now < Number(ls.get("drp_popup_snooze") ?? 0)) return false;
  if (Number(ss.get("drp_popup_count") ?? 0) >= MAX_SESSION) return false;
  if (now - Number(ss.get("drp_popup_last") ?? 0) < GAP_MS) return false;
  return true;
}

export default function LeadPopup({ slug, name, developer, area, image, priceLine, waMessage, ctaLabel }: {
  slug: string; name: string; developer: string; area: string; image: string; priceLine: string; waMessage: string; ctaLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const shown = useRef(false);
  const start = useRef(0);
  const dialog = useRef<HTMLDivElement>(null);

  const show = useCallback((reason: string) => {
    if (shown.current || !allowed()) return;
    if (Date.now() - start.current < MIN_MS) return;
    const a = document.activeElement;
    if (a && a.closest("form") && (a.tagName === "INPUT" || a.tagName === "SELECT")) return; // busy with the page form
    shown.current = true;
    ss.set("drp_popup_count", String(Number(ss.get("drp_popup_count") ?? 0) + 1));
    ss.set("drp_popup_last", String(Date.now()));
    setOpen(true);
    track("popup_view", { project: slug, reason });
  }, [slug]);

  useEffect(() => {
    start.current = Date.now();
    const t1 = setTimeout(() => show("time"), TIME_MS);
    const onScroll = () => {
      const h = document.documentElement;
      if ((h.scrollTop + innerHeight) / h.scrollHeight >= SCROLL) show("scroll");
    };
    const onLeave = (e: MouseEvent) => { if (e.clientY <= 0 && !e.relatedTarget) show("exit"); };
    // Re-check scroll after the minimum wait, in case the visitor scrolled early and stopped.
    const t2 = setTimeout(onScroll, MIN_MS + 500);
    addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("mouseout", onLeave);
    return () => { clearTimeout(t1); clearTimeout(t2); removeEventListener("scroll", onScroll); document.removeEventListener("mouseout", onLeave); };
  }, [show]);

  const close = useCallback(() => {
    setOpen(false);
    const n = Number(ss.get("drp_popup_closed") ?? 0) + 1;
    ss.set("drp_popup_closed", String(n));
    if (n >= 2) ls.set("drp_popup_snooze", String(Date.now() + SNOOZE_MS));
    track("popup_close", { project: slug });
  }, [slug]);

  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    dialog.current?.querySelector<HTMLElement>("input,select,button")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "Tab" && dialog.current) { // keep focus inside the dialog
        const els = [...dialog.current.querySelectorAll<HTMLElement>("a[href],button,input,select")].filter((x) => !x.hasAttribute("disabled"));
        const first = els[0], last = els[els.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("keydown", onKey); prev?.focus?.(); };
  }, [open, close]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-4" role="presentation">
      <div className="popup-backdrop absolute inset-0 bg-navy/55 backdrop-blur-[2px]" onClick={close} aria-hidden />
      <div ref={dialog} role="dialog" aria-modal="true" aria-labelledby="popup-title"
        className="popup-panel relative max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-white shadow-2xl sm:max-w-[440px] sm:rounded-2xl">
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
          <p className="mb-3 text-sm text-charcoal/85">Get the price list, floor plans and payment plan for {name} on WhatsApp or email.</p>
          <div className="lead-card rounded-xl p-[2px]"><div className="rounded-[10px] bg-white p-3">
            <LeadForm compact projectSlug={slug} projectName={name} waMessage={waMessage} submitLabel={ctaLabel} />
          </div></div>
          <button type="button" onClick={close} className="mt-3 w-full text-center text-sm text-muted underline underline-offset-2">No thanks, keep browsing</button>
        </div>
      </div>
    </div>
  );
}
