"use client";
import { useMemo, useState } from "react";
import { useSearchParams, usePathname } from "next/navigation";
import Fuse from "fuse.js";
import type { ProjectSummary } from "@/lib/types";
import { BEDROOM_OPTIONS, PRICE_BANDS, STATUS_LABEL, TAG_LABEL } from "@/lib/format";
import ProjectCard from "./ProjectCard";
import MapView from "./MapView";
import { useShortlist } from "./shortlist";

type Opt = { slug: string; name: string };
const MULTI = ["area", "developer", "price", "beds", "status", "handover", "tags"] as const;
type Multi = (typeof MULTI)[number];
const SORTS = [
  { v: "newest", l: "Newest" },
  { v: "price-asc", l: "Price: low to high" },
  { v: "price-desc", l: "Price: high to low" },
  { v: "handover", l: "Handover: soonest" },
];

export default function ProjectExplorer({ projects, areas, developers }: { projects: ProjectSummary[]; areas: Opt[]; developers: Opt[] }) {
  const sp = useSearchParams();
  const pathname = usePathname();
  const shortlist = useShortlist();
  const [panel, setPanel] = useState(false);

  const get = (k: Multi) => (sp.get(k) ? sp.get(k)!.split(",").filter(Boolean) : []);
  const sel = Object.fromEntries(MULTI.map((k) => [k, get(k)])) as Record<Multi, string[]>;
  const post = sp.get("post") ?? "";
  const sort = sp.get("sort") ?? "newest";
  const view = sp.get("view") ?? "grid";
  const q = sp.get("q") ?? "";
  const onlyShort = sp.get("shortlist") === "1";

  const update = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    const s = next.toString();
    window.history.replaceState(null, "", s ? `${pathname}?${s}` : pathname);
  };
  const toggle = (k: Multi, v: string) => {
    const cur = sel[k];
    update({ [k]: (cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v]).join(",") || null });
  };

  const years = useMemo(() => [...new Set(projects.map((p) => p.handoverYear))].sort(), [projects]);
  const fuse = useMemo(() => new Fuse(projects, { keys: ["name", "areaName", "developerName"], threshold: 0.35 }), [projects]);

  const results = (() => {
    let r = q ? fuse.search(q).map((x) => x.item) : projects;
    if (onlyShort) r = r.filter((p) => shortlist.list.includes(p.slug));
    r = r.filter((p) =>
      (!sel.area.length || sel.area.includes(p.area)) &&
      (!sel.developer.length || sel.developer.includes(p.developer)) &&
      (!sel.status.length || sel.status.includes(p.status)) &&
      (!sel.handover.length || sel.handover.includes(String(p.handoverYear))) &&
      (!sel.beds.length || p.unitTypes.some((u) => sel.beds.includes(u))) &&
      (!sel.tags.length || sel.tags.every((t) => p.tags.includes(t as never))) &&
      (!sel.price.length || sel.price.some((b) => {
        const band = PRICE_BANDS.find((x) => x.slug === b);
        return band ? p.startingPriceAED >= band.min && p.startingPriceAED < band.max : true;
      })) &&
      (post === "" || (post === "yes" ? p.hasPostHandover : !p.hasPostHandover))
    );
    const sorted = [...r];
    if (sort === "price-asc") sorted.sort((a, b) => a.startingPriceAED - b.startingPriceAED);
    else if (sort === "price-desc") sorted.sort((a, b) => b.startingPriceAED - a.startingPriceAED);
    else if (sort === "handover") sorted.sort((a, b) => a.handoverSort - b.handoverSort);
    else if (!q) sorted.sort((a, b) => b.launchDate.localeCompare(a.launchDate));
    // sold-out always last
    return sorted.sort((a, b) => Number(a.status === "sold-out") - Number(b.status === "sold-out"));
  })();

  const activeCount = MULTI.reduce((n, k) => n + sel[k].length, 0) + (post ? 1 : 0) + (q ? 1 : 0) + (onlyShort ? 1 : 0);
  const clearAll = () => window.history.replaceState(null, "", pathname);

  const filters = (
    <div className="space-y-6">
      <Group title="Search">
        <input type="search" defaultValue={q} placeholder="Project, area or developer" aria-label="Search projects"
          onChange={(e) => update({ q: e.target.value || null })} className="field" />
      </Group>
      <Group title="Area">{areas.map((a) => <Check key={a.slug} on={sel.area.includes(a.slug)} onClick={() => toggle("area", a.slug)} label={a.name} />)}</Group>
      <Group title="Developer">{developers.map((d) => <Check key={d.slug} on={sel.developer.includes(d.slug)} onClick={() => toggle("developer", d.slug)} label={d.name} />)}</Group>
      <Group title="Starting price">{PRICE_BANDS.map((b) => <Check key={b.slug} on={sel.price.includes(b.slug)} onClick={() => toggle("price", b.slug)} label={b.label} />)}</Group>
      <Group title="Bedrooms / type" chips>{BEDROOM_OPTIONS.map((b) => <Pill key={b.value} on={sel.beds.includes(b.value)} onClick={() => toggle("beds", b.value)} label={b.label} />)}</Group>
      <Group title="Status">{Object.entries(STATUS_LABEL).map(([v, l]) => <Check key={v} on={sel.status.includes(v)} onClick={() => toggle("status", v)} label={l} />)}</Group>
      <Group title="Handover year" chips>{years.map((y) => <Pill key={y} on={sel.handover.includes(String(y))} onClick={() => toggle("handover", String(y))} label={String(y)} />)}</Group>
      <Group title="Post-handover payment plan" chips>
        <Pill on={post === "yes"} onClick={() => update({ post: post === "yes" ? null : "yes" })} label="Yes" />
        <Pill on={post === "no"} onClick={() => update({ post: post === "no" ? null : "no" })} label="No" />
      </Group>
      <Group title="Tags">{Object.entries(TAG_LABEL).map(([v, l]) => <Check key={v} on={sel.tags.includes(v)} onClick={() => toggle("tags", v)} label={l} />)}</Group>
    </div>
  );

  return (
    <div className="lg:grid lg:grid-cols-[260px_1fr] lg:gap-8">
      <aside className="hidden lg:block" aria-label="Filters">{filters}</aside>

      <div>
        <div className="sticky top-16 z-20 -mx-4 mb-4 flex flex-wrap items-center gap-2 border-b border-sand-200 bg-white/95 px-4 py-3 backdrop-blur lg:static lg:mx-0 lg:border-0 lg:px-0 lg:py-0">
          <button type="button" onClick={() => setPanel(true)} className="btn btn-outline !py-2 lg:hidden" aria-controls="filters-panel" aria-expanded={panel}>
            Filters{activeCount ? ` (${activeCount})` : ""}
          </button>
          <p className="mr-auto text-sm font-semibold" aria-live="polite">{results.length} {results.length === 1 ? "project" : "projects"}{onlyShort ? " in your shortlist" : ""}</p>
          {activeCount > 0 && <button type="button" onClick={clearAll} className="text-sm font-semibold text-gold-600 underline">Clear all</button>}
          <label className="sr-only" htmlFor="sort">Sort</label>
          <select id="sort" value={sort} onChange={(e) => update({ sort: e.target.value === "newest" ? null : e.target.value })} className="field !w-auto !py-2 text-sm">
            {SORTS.map((s) => <option key={s.v} value={s.v}>{s.l}</option>)}
          </select>
          <div className="flex overflow-hidden rounded-lg border border-sand-200" role="group" aria-label="View">
            {["grid", "list", "map"].map((v) => (
              <button key={v} type="button" aria-pressed={view === v} onClick={() => update({ view: v === "grid" ? null : v })}
                className={`px-3 py-2 text-sm font-semibold capitalize ${view === v ? "bg-navy text-white" : "bg-white text-navy"}`}>{v}</button>
            ))}
          </div>
        </div>

        <h2 className="sr-only">Results</h2>
        {results.length === 0 ? (
          <div className="rounded-xl bg-sand p-8 text-center">
            <p className="font-bold text-navy">{onlyShort ? "Your shortlist is empty." : "No projects match these filters."}</p>
            <p className="mt-1 text-sm text-muted">{onlyShort ? "Tap the heart on any project to save it here." : "Try removing a filter, or ask an advisor — new launches are added weekly."}</p>
            <button type="button" onClick={clearAll} className="btn btn-outline mt-4">Show all projects</button>
          </div>
        ) : view === "map" ? (
          <MapView className="h-[70vh]" pins={results.map((p) => ({ lat: p.location.lat, lng: p.location.lng, label: p.name, sub: `${p.areaName} · from AED ${(p.startingPriceAED / 1e6).toFixed(2)}M`, href: `/projects/${p.slug}/` }))} />
        ) : (
          <div className={view === "list" ? "space-y-4" : "grid gap-5 sm:grid-cols-2 xl:grid-cols-3"}>
            {results.map((p, i) => <ProjectCard key={p.slug} p={p} layout={view === "list" ? "list" : "grid"} priority={i < 2} />)}
          </div>
        )}
      </div>

      {panel && (
        <div id="filters-panel" role="dialog" aria-modal="true" aria-label="Filters" className="fixed inset-0 z-50 flex flex-col bg-white lg:hidden">
          <div className="flex items-center justify-between border-b border-sand-200 px-4 py-3">
            <p className="font-bold text-navy">Filters</p>
            <button type="button" onClick={() => setPanel(false)} className="h-11 px-3 font-semibold" aria-label="Close filters">Close</button>
          </div>
          <div className="flex-1 overflow-y-auto px-4 py-4">{filters}</div>
          <div className="flex gap-2 border-t border-sand-200 p-4">
            <button type="button" onClick={clearAll} className="btn btn-outline flex-1">Clear all</button>
            <button type="button" onClick={() => setPanel(false)} className="btn btn-navy flex-1">Show {results.length} projects</button>
          </div>
        </div>
      )}
    </div>
  );
}

function Group({ title, children, chips }: { title: string; children: React.ReactNode; chips?: boolean }) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-bold uppercase tracking-wide text-navy">{title}</legend>
      <div className={chips ? "flex flex-wrap gap-2" : "space-y-1.5"}>{children}</div>
    </fieldset>
  );
}
function Check({ on, onClick, label }: { on: boolean; onClick: () => void; label: string }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 py-0.5 text-sm">
      <input type="checkbox" checked={on} onChange={onClick} className="h-4 w-4 accent-[#B8935A]" /> {label}
    </label>
  );
}
function Pill({ on, onClick, label }: { on: boolean; onClick: () => void; label: string }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick} className={`chip ${on ? "!bg-navy !text-white !border-navy" : ""}`}>{label}</button>
  );
}
