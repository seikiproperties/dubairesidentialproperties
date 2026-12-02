"use client";
import { useEffect, useRef, type ReactNode } from "react";

/** Modal shell shared by the project and guide pop-ups: backdrop, Esc to close, focus kept inside.
 *  Phones get a bottom sheet rather than a full-screen block. */
export default function PopupDialog({ labelledBy, onClose, children }: { labelledBy: string; onClose: () => void; children: ReactNode }) {
  const dialog = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    dialog.current?.querySelector<HTMLElement>("input,select,button")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && dialog.current) {
        const els = [...dialog.current.querySelectorAll<HTMLElement>("a[href],button,input,select")].filter((x) => !x.hasAttribute("disabled"));
        const first = els[0], last = els[els.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("keydown", onKey); prev?.focus?.(); };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-4" role="presentation">
      <div className="popup-backdrop absolute inset-0 bg-navy/55 backdrop-blur-[2px]" onClick={onClose} aria-hidden />
      <div ref={dialog} role="dialog" aria-modal="true" aria-labelledby={labelledBy}
        className="popup-panel relative max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-white shadow-2xl sm:max-w-[440px] sm:rounded-2xl">
        {children}
      </div>
    </div>
  );
}
