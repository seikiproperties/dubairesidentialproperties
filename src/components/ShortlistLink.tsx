"use client";
import Link from "next/link";
import { useShortlist } from "./shortlist";

export default function ShortlistLink() {
  const { list } = useShortlist();
  return (
    <Link
      href="/off-plan-projects/?shortlist=1"
      className="flex h-11 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-navy hover:bg-sand"
      aria-label={`Shortlist, ${list.length} saved`}
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill={list.length ? "#B8935A" : "none"} stroke={list.length ? "#B8935A" : "currentColor"} strokeWidth="2" aria-hidden>
        <path d="M12 21s-7-4.5-9.5-9A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.5 6c-2.5 4.5-9.5 9-9.5 9z" />
      </svg>
      <span className="hidden sm:inline">Shortlist</span>
      {list.length > 0 && <span className="rounded-full bg-navy px-1.5 text-xs text-white">{list.length}</span>}
    </Link>
  );
}
