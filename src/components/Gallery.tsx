"use client";
import Image from "next/image";
import { useEffect, useState } from "react";

const STEP_MS = 2600;

/** Project gallery. The main view opens as a quick slideshow of every image (cross-fade + slow zoom).
 *  The first thumbnail ("All") is that slideshow; picking another thumbnail stops on that image.
 *  Visitors with reduced-motion settings get a still first image. */
export default function Gallery({ images, name, note }: { images: string[]; name: string; note?: string }) {
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(images.length > 1);
  const [hover, setHover] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setAuto(false);
  }, []);

  useEffect(() => {
    if (!auto || hover || images.length < 2) return;
    const t = setInterval(() => setI((n) => (n + 1) % images.length), STEP_MS);
    return () => clearInterval(t);
  }, [auto, hover, images.length]);

  const pick = (n: number) => { setAuto(false); setI(n); };

  return (
    <div>
      <div className="relative aspect-[16/9] overflow-hidden rounded-xl bg-navy"
        onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
        {images.map((src, n) => (
          <div key={src} aria-hidden={n !== i} className={`absolute inset-0 transition-opacity duration-700 ease-out ${n === i ? "opacity-100" : "opacity-0"}`}>
            <Image src={src} alt={`${name} — image ${n + 1} of ${images.length}`} fill priority={n === 0} loading={n === 0 ? undefined : "eager"}
              sizes="(min-width:1024px) 66vw, 100vw"
              className={`object-cover ${auto && n === i ? "gallery-zoom" : ""}`} />
          </div>
        ))}
        {note && <span className="pointer-events-none absolute left-3 top-3 z-[3] rounded bg-black/45 px-2 py-0.5 text-[11px] text-white/90">{note}</span>}
        {images.length > 1 && (
          <>
            <div className="absolute inset-x-0 bottom-0 flex gap-1.5 p-3" aria-hidden>
              {images.map((_, n) => (
                <span key={n} className="h-1 flex-1 overflow-hidden rounded-full bg-white/35">
                  <span key={`${n}-${i}-${auto}`} className={`block h-full bg-white ${n < i ? "w-full" : n === i ? (auto && !hover ? "gallery-progress" : "w-full") : "w-0"}`}
                    style={{ animationDuration: `${STEP_MS}ms` }} />
                </span>
              ))}
            </div>
            <button type="button" onClick={() => setAuto((a) => !a)}
              className="absolute right-3 top-3 rounded-full bg-navy/70 px-3 py-1 text-xs font-semibold text-white backdrop-blur hover:bg-navy">
              {auto ? "Pause" : "Play all"}
            </button>
          </>
        )}
      </div>
      {images.length > 1 && (
        <div className="mt-2 flex gap-2 overflow-x-auto">
          <button type="button" onClick={() => { setI(0); setAuto(true); }} aria-label="Play all images" aria-pressed={auto}
            className={`relative flex h-16 w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg border-2 bg-navy text-xs font-bold text-white ${auto ? "border-gold" : "border-transparent"}`}>
            <Image src={images[1] ?? images[0]} alt="" fill sizes="96px" className="object-cover opacity-50" loading="lazy" />
            <span className="relative">▶ All {images.length}</span>
          </button>
          {images.map((src, n) => (
            <button key={src} type="button" onClick={() => pick(n)} aria-label={`Show image ${n + 1}`} aria-current={!auto && n === i}
              className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 ${!auto && n === i ? "border-gold" : "border-transparent"}`}>
              <Image src={src} alt="" fill sizes="96px" className="object-cover" loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
