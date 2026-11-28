import Link from "next/link";
import Image from "next/image";
import type { Project } from "@/lib/types";
import { aedShort, planLabel, STATUS_LABEL } from "@/lib/format";

/** Right half of the homepage hero: one project, picked in content/site.json ("featuredProject").
 *  The render is the main attraction, so the text is kept to one compact strip at the bottom. */
export default function FeaturedHero({ p, developer, area }: { p: Project; developer: string; area: string }) {
  const href = `/projects/${p.slug}/`;
  return (
    <article className="group relative h-full min-h-[340px] overflow-hidden rounded-2xl bg-navy-700 shadow-2xl shadow-black/30 ring-1 ring-white/15 sm:min-h-[420px] lg:min-h-[480px]">
      <Image src={p.media.hero} alt={`${p.name} by ${developer}`} fill priority sizes="(min-width:1024px) 50vw, 100vw" className="object-cover transition duration-700 group-hover:scale-[1.03]" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-navy/90 to-transparent" />
      <div className="absolute left-4 top-4 flex gap-2">
        <span className="rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-navy">Featured</span>
        <span className="rounded-full bg-gold px-2.5 py-1 text-[11px] font-bold text-navy">{STATUS_LABEL[p.status]}</span>
      </div>
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-4 sm:p-5">
        <div className="min-w-0">
          <h2 className="truncate text-2xl font-extrabold leading-tight sm:text-3xl">
            <Link href={href} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">{p.name}</Link>
          </h2>
          <p className="mt-0.5 truncate text-sm text-sand/85">
            <span className="hidden sm:inline">{developer} · {area} · </span>
            <span className="font-bold text-white">From AED {aedShort(p.startingPriceAED)}</span> · {planLabel(p.paymentPlan)}
          </p>
        </div>
        <Link href={`${href}#enquire`} className="btn btn-gold relative z-10 shrink-0 !px-4 !py-2 text-sm">Price list</Link>
      </div>
    </article>
  );
}
