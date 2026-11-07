import Link from "next/link";
import Image from "next/image";
import type { ProjectSummary } from "@/lib/types";
import { aedRange, sqftRange, unitTypesLabel } from "@/lib/format";
import StatusBadge from "./StatusBadge";
import ShortlistHeart from "./ShortlistHeart";

export default function ProjectCard({ p, layout = "grid", priority = false }: { p: ProjectSummary; layout?: "grid" | "list"; priority?: boolean }) {
  const list = layout === "list";
  return (
    <article className={`card group flex h-full ${list ? "flex-col sm:flex-row" : "flex-col"}`}>
      <div className={`relative ${list ? "sm:w-72 shrink-0 aspect-[16/10] sm:aspect-auto" : "aspect-[16/10]"} bg-navy`}>
        <Image src={p.hero} alt={`${p.name} — exterior`} fill sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 90vw" className="object-cover" priority={priority} loading={priority ? undefined : "lazy"} />
        <div className="absolute left-3 top-3 flex gap-1.5">
          <StatusBadge status={p.status} />
          {p.sample && <span className="rounded-full bg-white/90 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-charcoal">Sample</span>}
        </div>
        <div className="absolute right-3 top-3"><ShortlistHeart slug={p.slug} name={p.name} /></div>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-lg font-bold text-navy leading-snug">
          <Link href={`/projects/${p.slug}/`} className="hover:underline underline-offset-2">{p.name}</Link>
        </h3>
        <p className="mt-0.5 text-sm text-muted">{p.developerName} · {p.areaName}</p>
        <p className="mt-3 text-xl font-extrabold text-charcoal">{aedRange(p.priceRangeAED)}</p>
        <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1.5 text-sm">
          <div><dt className="sr-only">Configuration</dt><dd className="font-semibold">{unitTypesLabel(p.unitTypes)}</dd></div>
          <div><dt className="sr-only">Size</dt><dd className="text-muted">{sqftRange(p.sizeRangeSqft)}</dd></div>
          <div><dt className="inline text-muted">Handover </dt><dd className="inline font-semibold">{p.handover}</dd></div>
          <div><dt className="inline text-muted">Plan </dt><dd className="inline font-semibold">{p.planLabel}</dd></div>
        </dl>
        <div className="mt-auto pt-4">
          <Link href={`/projects/${p.slug}/`} className="btn btn-outline w-full" aria-label={`View project ${p.name}`}>View project</Link>
        </div>
      </div>
    </article>
  );
}
