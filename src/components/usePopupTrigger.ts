"use client";
import { useEffect, useRef } from "react";
import { MIN_WAIT_MS, timing, type PageKind } from "@/lib/popup-policy";

/**
 * Calls `fire(reason)` once, at the right moment: never before the minimum wait, then on time on page,
 * scroll depth or (desktop) the pointer leaving towards the tab bar — whichever comes first.
 * Skipped while the visitor is typing in a form on the page. `fire` returns true if it opened something.
 */
export function usePopupTrigger(kind: PageKind, fire: (reason: string) => boolean, enabled = true) {
  const done = useRef(false);
  useEffect(() => {
    if (!enabled || kind === "none") return;
    done.current = false;
    const start = Date.now();
    const { timeMs, scroll } = timing(kind);
    const tryFire = (reason: string) => {
      if (done.current || Date.now() - start < MIN_WAIT_MS) return;
      const a = document.activeElement;
      if (a && a.closest("form") && (a.tagName === "INPUT" || a.tagName === "SELECT")) return;
      if (fire(reason)) done.current = true;
    };
    const onScroll = () => {
      const h = document.documentElement;
      if ((h.scrollTop + innerHeight) / h.scrollHeight >= scroll) tryFire("scroll");
    };
    const onLeave = (e: MouseEvent) => { if (e.clientY <= 0 && !e.relatedTarget) tryFire("exit"); };
    const t1 = setTimeout(() => tryFire("time"), timeMs);
    const t2 = setTimeout(onScroll, MIN_WAIT_MS + 500); // in case they scrolled early and stopped
    addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("mouseout", onLeave);
    return () => { clearTimeout(t1); clearTimeout(t2); removeEventListener("scroll", onScroll); document.removeEventListener("mouseout", onLeave); };
  }, [kind, fire, enabled]);
}
