"use client";
import { useSyncExternalStore } from "react";

const KEY = "drp_shortlist";
const listeners = new Set<() => void>();
let cache: string[] | null = null;

function read(): string[] {
  if (cache) return cache;
  try { cache = JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { cache = []; }
  return cache!;
}
function write(v: string[]) {
  cache = v;
  try { localStorage.setItem(KEY, JSON.stringify(v)); } catch {}
  listeners.forEach((l) => l());
}
const EMPTY: string[] = [];
export function useShortlist() {
  const list = useSyncExternalStore(
    (cb) => { listeners.add(cb); return () => listeners.delete(cb); },
    read,
    () => EMPTY
  );
  return {
    list,
    has: (s: string) => list.includes(s),
    toggle: (s: string) => {
      const added = !list.includes(s);
      write(added ? [...list, s] : list.filter((x) => x !== s));
      return added;
    },
  };
}
