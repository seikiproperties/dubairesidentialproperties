"use client";
import { useEffect, useRef } from "react";

declare global {
  interface Window {
    turnstile?: {
      render: (el: HTMLElement, opts: Record<string, unknown>) => string;
      reset: (id?: string) => void;
      remove: (id: string) => void;
    };
    __tsLoading?: Promise<void>;
  }
}

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

function load(): Promise<void> {
  if (window.turnstile) return Promise.resolve();
  if (!window.__tsLoading) {
    window.__tsLoading = new Promise((res, rej) => {
      const s = document.createElement("script");
      s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      s.async = true;
      s.onload = () => res();
      s.onerror = () => rej(new Error("Turnstile failed to load"));
      document.head.appendChild(s);
    });
  }
  return window.__tsLoading;
}

/** Renders Cloudflare Turnstile once the form is first focused (keeps it off the critical path). */
export default function Turnstile({ active, onToken }: { active: boolean; onToken: (t: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const id = useRef<string | null>(null);
  useEffect(() => {
    if (!active || !SITE_KEY || id.current || !ref.current) return;
    let cancelled = false;
    load().then(() => {
      if (cancelled || !ref.current || !window.turnstile) return;
      id.current = window.turnstile.render(ref.current, {
        sitekey: SITE_KEY,
        size: "flexible",
        callback: onToken,
        "expired-callback": () => onToken(""),
      });
    }).catch(() => {});
    return () => { cancelled = true; };
  }, [active, onToken]);
  if (!SITE_KEY) return null;
  return <div ref={ref} className="min-h-[65px]" />;
}

export const turnstileEnabled = !!SITE_KEY;
