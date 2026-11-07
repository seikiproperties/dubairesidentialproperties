"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Fuse from "fuse.js";
import { track } from "@/lib/analytics";

export interface SearchItem { type: "Project" | "Area" | "Developer"; name: string; sub: string; href: string }

export default function HeroSearch({ items }: { items: SearchItem[] }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const fuse = useMemo(() => new Fuse(items, { keys: ["name", "sub"], threshold: 0.35 }), [items]);
  const results = q.trim() ? fuse.search(q).slice(0, 7).map((r) => r.item) : [];

  useEffect(() => {
    const close = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);

  const go = (href: string) => { track("search", { query: q }); router.push(href); };
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (results[active]) go(results[active].href);
    else go(`/off-plan-projects/?q=${encodeURIComponent(q)}`);
  };

  return (
    <div ref={box} className="relative w-full">
      <form role="search" onSubmit={submit} className="flex rounded-xl bg-white p-1.5 shadow-lg">
        <label htmlFor="hero-q" className="sr-only">Search by project, area or developer</label>
        <input
          id="hero-q" type="search" value={q} autoComplete="off" placeholder="Search project, area or developer"
          role="combobox" aria-expanded={open && results.length > 0} aria-controls="hero-results" aria-autocomplete="list"
          onChange={(e) => { setQ(e.target.value); setOpen(true); setActive(0); }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)); }
            if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
            if (e.key === "Escape") setOpen(false);
          }}
          className="min-w-0 flex-1 rounded-lg px-3 py-3 text-charcoal outline-none"
        />
        <button type="submit" className="btn btn-gold">Search</button>
      </form>
      {open && results.length > 0 && (
        <ul id="hero-results" role="listbox" className="absolute inset-x-0 top-full z-20 mt-2 overflow-hidden rounded-xl bg-white text-left shadow-xl">
          {results.map((r, i) => (
            <li key={r.href} role="option" aria-selected={i === active}>
              <button type="button" onMouseEnter={() => setActive(i)} onClick={() => go(r.href)}
                className={`flex w-full items-center justify-between gap-3 px-4 py-3 text-left ${i === active ? "bg-sand" : ""}`}>
                <span>
                  <span className="block font-semibold text-navy">{r.name}</span>
                  <span className="block text-xs text-muted">{r.sub}</span>
                </span>
                <span className="text-xs font-bold uppercase text-gold-600">{r.type}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
