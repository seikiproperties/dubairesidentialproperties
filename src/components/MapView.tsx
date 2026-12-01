"use client";
import { useState } from "react";

export interface Pin { lat: number; lng: number; label: string; href?: string; sub?: string }

/** Google Maps embed (English labels, no API key). Multiple pins → switcher chips. */
export default function MapView({ pins, zoom = 13, className = "h-80" }: { pins: Pin[]; zoom?: number; className?: string }) {
  const [i, setI] = useState(0);
  if (!pins.length) return null;
  const p = pins[Math.min(i, pins.length - 1)];
  const z = pins.length > 1 ? Math.min(zoom, 14) : zoom;
  const src = `https://www.google.com/maps?q=${p.lat},${p.lng}&z=${z}&hl=en&output=embed`;
  const open = `https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lng}`;

  return (
    <div className="w-full">
      <div className={`relative w-full overflow-hidden rounded-xl bg-sand ${className}`}>
        <iframe
          key={src}
          src={src}
          title={`Map: ${p.label}`}
          className="absolute inset-0 h-full w-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
        {pins.length > 1 &&
          pins.map((q, n) => (
            <button
              key={q.label + n}
              type="button"
              onClick={() => setI(n)}
              aria-pressed={n === i}
              className={`chip ${n === i ? "!border-navy !bg-navy !text-white" : ""}`}
            >
              {q.label}
            </button>
          ))}
        {p.href && pins.length > 1 && (
          <a href={p.href} className="ml-auto font-medium underline underline-offset-4">View {p.label}</a>
        )}
        <a href={open} target="_blank" rel="noopener" className={`${p.href && pins.length > 1 ? "" : "ml-auto"} text-navy underline underline-offset-4`}>
          Open in Google Maps
        </a>
      </div>
    </div>
  );
}
