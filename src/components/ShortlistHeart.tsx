"use client";
import { useShortlist } from "./shortlist";
import { track } from "@/lib/analytics";

export default function ShortlistHeart({ slug, name }: { slug: string; name: string }) {
  const { has, toggle } = useShortlist();
  const on = has(slug);
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        if (toggle(slug)) track("shortlist_add", { project: slug });
      }}
      aria-pressed={on}
      aria-label={on ? `Remove ${name} from shortlist` : `Add ${name} to shortlist`}
      className="flex h-10 w-10 items-center justify-center rounded-full bg-white/95 shadow hover:scale-105 transition"
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill={on ? "#B8935A" : "none"} stroke={on ? "#B8935A" : "#0F1E33"} strokeWidth="2" aria-hidden>
        <path d="M12 21s-7-4.5-9.5-9A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.5 6c-2.5 4.5-9.5 9-9.5 9z" />
      </svg>
    </button>
  );
}
