"use client";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import PopupDialog from "./PopupDialog";
import GuideOffer from "./GuideOffer";
import { usePopupTrigger } from "./usePopupTrigger";
import { track } from "@/lib/analytics";
import { decideOffer, markClosed, markShown, pageKind, recordPageView } from "@/lib/popup-policy";

/** Site-wide guide pop-up. On project pages it stays out of the way when the page has its own pop-up
 *  (LeadPopup); sold-out or unlisted projects fall back to the guide. */
export default function SitePopup({ waMessage }: { waMessage: string }) {
  const path = usePathname() || "/";
  const kind = pageKind(path);
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === path;

  useEffect(() => { if (kind !== "project") recordPageView(path); }, [path, kind]);

  const fire = useCallback((reason: string) => {
    if (kind === "project" && document.querySelector("[data-project-popup]")) return false;
    if (decideOffer(kind === "project" ? "content" : kind) !== "guide") return false;
    markShown();
    setOpenOn(path);
    track("popup_view", { page: path, reason, offer: "guide" });
    return true;
  }, [kind, path]);
  usePopupTrigger(kind, fire);

  const close = useCallback(() => {
    markClosed("guide");
    track("popup_close", { page: path, offer: "guide" });
    setOpenOn(null);
  }, [path]);

  if (!open) return null;
  return <PopupDialog labelledBy="popup-title" onClose={close}><GuideOffer waMessage={waMessage} onClose={close} /></PopupDialog>;
}
