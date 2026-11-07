"use client";
import { useEffect, useRef, useState } from "react";

export interface Pin { lat: number; lng: number; label: string; href?: string; sub?: string }

/** Leaflet + OpenStreetMap. Loaded only when scrolled into view. */
export default function MapView({ pins, zoom = 13, className = "h-80" }: { pins: Pin[]; zoom?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVisible(true); io.disconnect(); } }, { rootMargin: "200px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || !ref.current || !pins.length) return;
    let map: import("leaflet").Map | undefined;
    let cancelled = false;
    (async () => {
      const L = (await import("leaflet")).default;
      await import("leaflet/dist/leaflet.css");
      if (cancelled || !ref.current) return;
      map = L.map(ref.current, { scrollWheelZoom: false, attributionControl: true });
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(map);
      const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
      const markers = pins.map((p) =>
        L.circleMarker([p.lat, p.lng], { radius: 9, color: "#fff", weight: 2, fillColor: "#B8935A", fillOpacity: 1 })
          .bindPopup(p.href ? `<a href="${p.href}"><strong>${esc(p.label)}</strong></a>${p.sub ? `<br>${esc(p.sub)}` : ""}` : `<strong>${esc(p.label)}</strong>`)
          .addTo(map!)
      );
      if (pins.length === 1) map.setView([pins[0].lat, pins[0].lng], zoom);
      else map.fitBounds(L.featureGroup(markers).getBounds().pad(0.2));
    })();
    return () => { cancelled = true; map?.remove(); };
  }, [visible, pins, zoom]);

  return <div ref={ref} className={`w-full overflow-hidden rounded-xl bg-sand ${className}`} role="region" aria-label="Map" />;
}
