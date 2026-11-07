"use client";
import Image from "next/image";
import { useState } from "react";

export default function Gallery({ images, name }: { images: string[]; name: string }) {
  const [i, setI] = useState(0);
  return (
    <div>
      <div className="relative aspect-[16/9] overflow-hidden rounded-xl bg-navy">
        <Image src={images[i]} alt={`${name} — image ${i + 1} of ${images.length}`} fill priority={i === 0} sizes="(min-width:1024px) 66vw, 100vw" className="object-cover" />
      </div>
      {images.length > 1 && (
        <div className="mt-2 flex gap-2 overflow-x-auto">
          {images.map((src, n) => (
            <button key={src} type="button" onClick={() => setI(n)} aria-label={`Show image ${n + 1}`} aria-current={n === i}
              className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 ${n === i ? "border-gold" : "border-transparent"}`}>
              <Image src={src} alt="" fill sizes="96px" className="object-cover" loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
