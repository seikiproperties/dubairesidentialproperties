"use client";
import { Children, useEffect, useState, type ReactNode } from "react";

const STEP_MS = 9000;

/** Rotates 1–4 featured project cards in the hero: cross-fade every 9s, pauses on hover/focus,
 *  name tabs to jump between them. No rotation for reduced-motion users (tabs still work). */
export default function FeaturedCarousel({ names, children }: { names: string[]; children: ReactNode }) {
  const cards = Children.toArray(children);
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [still, setStill] = useState(false);
  useEffect(() => { setStill(window.matchMedia("(prefers-reduced-motion: reduce)").matches); }, []);
  useEffect(() => {
    if (cards.length < 2 || paused || still) return;
    const t = setTimeout(() => setI((n) => (n + 1) % cards.length), STEP_MS);
    return () => clearTimeout(t);
  }, [i, paused, still, cards.length]);

  if (cards.length === 1) return <>{cards[0]}</>;
  return (
    <div className="flex h-full flex-col" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <div role="tablist" aria-label="Featured projects" className="mb-3 flex flex-wrap gap-2">
        {names.map((n, k) => (
          <button key={n} role="tab" aria-selected={k === i} onClick={() => setI(k)}
            className={`relative overflow-hidden rounded-full border px-3 py-1 text-xs font-semibold transition ${k === i ? "border-gold bg-gold text-navy" : "border-white/30 text-white hover:bg-white/10"}`}>
            {n}
            {k === i && !paused && !still && <span key={i} aria-hidden className="featured-progress absolute inset-x-0 bottom-0 h-0.5 bg-navy/50" style={{ animationDuration: `${STEP_MS}ms` }} />}
          </button>
        ))}
      </div>
      <div className="relative min-h-[360px] flex-1 sm:min-h-[440px] lg:min-h-[500px]">
        {cards.map((c, k) => (
          <div key={k} role="tabpanel" aria-hidden={k !== i} inert={k !== i}
            className={`absolute inset-0 transition-opacity duration-700 ${k === i ? "z-[1] opacity-100" : "opacity-0"}`}>
            {c}
          </div>
        ))}
      </div>
    </div>
  );
}
