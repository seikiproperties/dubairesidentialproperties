import Link from "next/link";
import Image from "next/image";
import type { Project } from "@/lib/types";
import { aedShort, handoverLabel, planLabel, STATUS_LABEL, unitTypesLabel } from "@/lib/format";

/** Right half of the homepage hero: one project, picked in content/site.json ("featuredProject"). */
export default function FeaturedHero({ p, developer, area }: { p: Project; developer: string; area: string }) {
  const href = `/projects/${p.slug}/`;
  const facts = [
    { l: "From", v: `AED ${aedShort(p.startingPriceAED)}` },
    { l: "Homes", v: unitTypesLabel(p.unitTypes) },
    { l: "Payment plan", v: planLabel(p.paymentPlan) },
    { l: "Handover", v: handoverLabel(p.expectedCompletion) },
  ];
  return (
    <article className="group relative flex min-h-[460px] h-full flex-col justify-end overflow-hidden rounded-2xl bg-navy-700 ring-1 ring-white/15 shadow-2xl shadow-black/30">
      <Image src={p.media.hero} alt={`${p.name} by ${developer}`} fill priority sizes="(min-width:1024px) 50vw, 100vw" className="object-cover transition duration-700 group-hover:scale-[1.03]" />
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-navy from-15% via-navy/55 via-55% to-navy/0" />
      <div className="absolute left-5 top-5 flex flex-wrap gap-2">
        <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-navy">Featured project</span>
        <span className="rounded-full bg-gold px-3 py-1 text-xs font-bold text-navy">{STATUS_LABEL[p.status]}</span>
      </div>
      <div className="relative p-5 sm:p-7">
        <p className="text-sm font-semibold text-sand/80">{developer} · {area}</p>
        <h2 className="mt-1 text-3xl font-extrabold leading-tight sm:text-4xl">
          <Link href={href} className="after:absolute after:inset-0 focus-visible:outline-none">{p.name}</Link>
        </h2>
        {p.highlights[0] && <p className="mt-2 max-w-md text-sand/90">{p.highlights[0]}</p>}
        <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-white/15 pt-4 sm:grid-cols-4">
          {facts.map((f) => (
            <div key={f.l}>
              <dt className="text-xs text-sand/65">{f.l}</dt>
              <dd className="font-bold">{f.v}</dd>
            </div>
          ))}
        </dl>
        <div className="relative z-10 mt-5 flex flex-wrap gap-3">
          <Link href={`${href}#enquire`} className="btn btn-gold">Get price list</Link>
          <Link href={href} className="btn border border-white/40 text-white hover:bg-white/10">View project</Link>
        </div>
      </div>
    </article>
  );
}
