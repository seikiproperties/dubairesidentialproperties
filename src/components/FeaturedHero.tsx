import Link from "next/link";
import Image from "next/image";
import type { Project } from "@/lib/types";
import { aedShort, handoverText, isPending, planText, STATUS_LABEL, UNIT_LABEL } from "@/lib/format";

/** Right half of the homepage hero: one project, picked in content/site.json ("featuredProject").
 *  Slow cross-fading renders (Ken Burns), the whole card links to the project, and a ticker
 *  runs the key facts along the bottom. All motion stops for visitors who ask for reduced motion. */
export default function FeaturedHero({ p, developer, area }: { p: Project; developer: string; area: string }) {
  const href = `/projects/${p.slug}/`;
  const imgs = [p.media.hero, ...p.media.gallery.filter((g) => g !== p.media.hero)].slice(0, 4);
  // The crossfade keyframes are built for 4 slides; repeat images if there are fewer.
  const slides = imgs.length > 1 ? Array.from({ length: 4 }, (_, i) => imgs[i % imgs.length]) : imgs;

  const facts = [
    `${developer} · ${area}`,
    ...(isPending(p, "price")
      ? ["Price list at launch"]
      : p.units?.length
        ? p.units!.map((u) => `${UNIT_LABEL[u.type]} from AED ${aedShort(u.startingPriceAED)}`)
        : [`From AED ${aedShort(p.startingPriceAED)}`]),
    ...(isPending(p, "plan") ? [] : [`${planText(p)} payment plan`]),
    ...(isPending(p, "handover") ? [] : [`Handover ${handoverText(p)}`]),
    ...p.highlights,
  ];

  return (
    <article className="group relative h-full min-h-[360px] overflow-hidden rounded-2xl bg-navy-700 shadow-2xl shadow-black/30 ring-1 ring-white/15 sm:min-h-[440px] lg:min-h-[500px]">
      {slides.map((src, i) => (
        <div key={i} className={`absolute inset-0 ${slides.length > 1 ? "hero-slide" : ""}`} style={{ animationDelay: `${i * 6}s` }}>
          <Image src={src} alt={i === 0 ? `${p.name} by ${developer}` : ""} fill priority={i === 0} sizes="(min-width:1024px) 50vw, 100vw"
            className="hero-kenburns object-cover" style={{ animationDelay: `${i * 6}s` }} />
        </div>
      ))}
      {/* Whole-card link: a click anywhere on the card opens the project. */}
      <Link href={href} aria-label={`View ${p.name} by ${developer}`} className="absolute inset-0 z-[1] rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-navy via-navy/60 to-transparent" />

      {p.media.imageNote && <span className="pointer-events-none absolute right-4 top-4 z-[2] rounded bg-black/45 px-2 py-0.5 text-[11px] text-white/90">{p.media.imageNote}</span>}
      <div className="pointer-events-none absolute left-4 top-4 flex gap-2">
        <span className="rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-navy">Featured</span>
        <span className="hero-pulse rounded-full bg-gold px-2.5 py-1 text-[11px] font-bold text-navy">{STATUS_LABEL[p.status]}</span>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0">
        <div className="flex items-end justify-between gap-4 px-4 pb-3 sm:px-5">
          <div className="min-w-0">
            <h2 className="truncate text-2xl font-extrabold leading-tight sm:text-3xl">
              {p.name}
            </h2>
            <p className="mt-0.5 truncate text-sm text-sand/85">
              {isPending(p, "price") ? <span className="font-bold text-white">Price list at launch · {area}</span> : <><span className="font-bold text-white">From AED {aedShort(p.startingPriceAED)}</span> · {planText(p)}</>}
            </p>
          </div>
          <Link href={`${href}#enquire`} className="pointer-events-auto btn btn-gold relative z-[2] shrink-0 !px-4 !py-2 text-sm">Price list</Link>
        </div>

        {/* News-ticker strip: the list is rendered twice so the loop is seamless. */}
        <div className="relative overflow-hidden border-t border-white/15 bg-navy/85 py-2 text-[13px] text-sand/90" aria-label={`${p.name} key facts`}>
          <div className="hero-ticker flex w-max gap-8 whitespace-nowrap pl-4">
            {[0, 1].map((copy) => (
              <ul key={copy} className="flex gap-8" aria-hidden={copy === 1 || undefined}>
                {facts.map((f, i) => (
                  <li key={i} className="flex items-center gap-8"><span>{f}</span><span aria-hidden className="text-gold">◆</span></li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}
