"use client";
import { useSyncExternalStore } from "react";
import { savedGuideLink } from "@/lib/popup-policy";
import { track } from "@/lib/analytics";

/** If this visitor already requested the guide in the last day, offer the download again. */
export default function GuideAgain() {
  const url = useSyncExternalStore(() => () => {}, savedGuideLink, () => null);
  if (!url) return null;
  return (
    <div className="mb-4 rounded-xl bg-sand p-4 text-sm">
      <p className="font-semibold text-navy">You&rsquo;ve already requested the guide.</p>
      <a href={url} target="_blank" rel="noopener" className="btn btn-gold mt-2 w-full" onClick={() => track("guide_download", { from: "guide-page-again" })}>Download it again (PDF)</a>
    </div>
  );
}
