import Link from "next/link";
import Image from "next/image";
import { getArea, getAreas, getDeveloper, getProject, getDevelopers, getProjects, launchesThisMonth, newThisWeek, site, summaries, toSummary } from "@/lib/data";
import { BEDROOM_OPTIONS, PRICE_BANDS } from "@/lib/format";
import Rail from "@/components/Rail";
import HeroSearch, { type SearchItem } from "@/components/HeroSearch";
import FeaturedHero from "@/components/FeaturedHero";
import Faq from "@/components/Faq";
import WhatsAppButton from "@/components/WhatsAppButton";
import { HOME_FAQ } from "@/lib/home-faq";
import { waDefaultMessage } from "@/lib/whatsapp";

export default function Home() {
  const projects = getProjects();
  const areas = getAreas();
  const devs = getDevelopers();
  const all = summaries();
  const live = projects.filter((p) => p.status !== "sold-out");
  const featured =
    (site.featuredProject && getProject(site.featuredProject)) ||
    live.find((p) => p.tags.includes("featured")) ||
    live[0];
  // Six area buttons under the search: the list in site.json, else the areas with the most live projects.
  const heroAreas = (
    site.heroAreas?.length
      ? site.heroAreas.map((s) => areas.find((a) => a.slug === s)).filter((a) => a !== undefined)
      : [...areas].sort((a, b) => live.filter((p) => p.area === b.slug).length - live.filter((p) => p.area === a.slug).length)
  ).slice(0, 6);
  const years = [...new Set(live.map((p) => p.expectedCompletion.year))].sort();

  const searchItems: SearchItem[] = [
    ...all.map((p) => ({ type: "Project" as const, name: p.name, sub: `${p.developerName} · ${p.areaName}`, href: `/projects/${p.slug}/` })),
    ...areas.map((a) => ({ type: "Area" as const, name: a.name, sub: "Area", href: `/areas/${a.slug}/` })),
    ...devs.map((d) => ({ type: "Developer" as const, name: d.name, sub: "Developer", href: `/developers/${d.slug}/` })),
  ];

  const stats = [
    { n: projects.length, l: "projects tracked" },
    { n: devs.length, l: "developers" },
    { n: areas.length, l: "areas" },
    { n: launchesThisMonth(), l: "launches this month" },
  ];

  return (
    <main>
      {/* 1. Hero */}
      <section className="relative overflow-hidden bg-navy text-white">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(184,147,90,0.35),transparent_55%),linear-gradient(180deg,#0F1E33,#1B2C45)]" />
        <div className="container-x relative grid gap-10 py-12 sm:py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-stretch lg:gap-12 lg:py-20">
          <div className="flex min-w-0 flex-col justify-center">
            <h1 className="text-4xl font-extrabold leading-tight sm:text-5xl">Every new Dubai launch, in one place.</h1>
            <p className="mt-4 text-lg text-sand/85">Prices, payment plans and handover dates — updated every week.</p>
            {/* Search and area chips share one column, so the chips never run wider than the search bar. */}
            <div className="mt-8 w-full max-w-xl">
              <HeroSearch items={searchItems} />
              <div className="mt-5 flex flex-wrap gap-2" aria-label="Popular areas">
                {heroAreas.map((a) => (
                  <Link key={a.slug} href={`/areas/${a.slug}/`} className="chip !min-h-0 !px-3 !py-1.5 !text-[13px] !border-white/25 !bg-white/10 !text-white hover:!bg-white/20">{a.name}</Link>
                ))}
              </div>
            </div>
          </div>
          {featured && (
            <FeaturedHero p={featured} developer={getDeveloper(featured.developer)?.name ?? ""} area={getArea(featured.area)?.name ?? ""} />
          )}
        </div>
      </section>

      {/* 2. Stats strip */}
      <section aria-label="Coverage" className="border-b border-sand-200 bg-sand">
        <dl className="container-x grid grid-cols-2 gap-4 py-6 sm:grid-cols-4">
          {stats.map((s) => (
            <div key={s.l} className="text-center">
              <dt className="sr-only">{s.l}</dt>
              <dd><span className="block text-3xl font-extrabold text-navy">{s.n}</span><span className="text-sm text-muted">{s.l}</span></dd>
            </div>
          ))}
        </dl>
      </section>

      {/* 3–5. Collections */}
      <Rail title="Latest launches" sub="The newest releases on the hub." items={newThisWeek().map(toSummary)} seeAll="/off-plan-projects/?status=now-selling" eager />
      <Rail title="Launching soon" sub="Register interest before prices are released." items={all.filter((p) => p.status === "launching-soon")} seeAll="/off-plan-projects/?status=launching-soon" />
      <Rail title="Post-handover payment plans" sub="Keep paying after you get the keys." items={all.filter((p) => p.hasPostHandover && p.status !== "sold-out")} seeAll="/off-plan-projects/?post=yes" />

      {/* 6. Areas */}
      <section className="container-x py-10" aria-labelledby="areas-h">
        <div className="mb-5 flex items-end justify-between">
          <h2 id="areas-h" className="text-2xl font-bold text-navy">Browse by area</h2>
          <Link href="/areas/" className="text-sm font-bold text-gold-600 hover:underline">All areas →</Link>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          {areas.map((a) => {
            const n = live.filter((p) => p.area === a.slug).length;
            return (
              <Link key={a.slug} href={`/areas/${a.slug}/`} className="group relative aspect-[4/3] overflow-hidden rounded-xl bg-navy sm:aspect-[16/9]">
                <Image src={a.hero} alt="" fill sizes="(min-width:768px) 33vw, 50vw" className="object-cover opacity-70 transition group-hover:scale-105" loading="lazy" />
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy/90 to-transparent p-3 text-white">
                  <span className="block font-bold">{a.name}</span>
                  <span className="text-xs text-sand/80">{n} {n === 1 ? "launch" : "launches"}</span>
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 7. Developers */}
      <section className="container-x py-10" aria-labelledby="devs-h">
        <h2 id="devs-h" className="mb-5 text-2xl font-bold text-navy">Browse by developer</h2>
        <div className="flex flex-wrap gap-3">
          {devs.map((d) => (
            <Link key={d.slug} href={`/developers/${d.slug}/`} className="rounded-xl border border-sand-200 bg-white px-5 py-4 font-bold text-navy hover:border-gold">{d.name}</Link>
          ))}
        </div>
      </section>

      {/* 8. Chip rows */}
      <section className="container-x space-y-6 py-10" aria-label="Quick filters">
        <ChipRow title="By budget" items={PRICE_BANDS.map((b) => ({ href: `/off-plan-projects/?price=${b.slug}`, label: b.label }))} />
        <ChipRow title="By bedrooms" items={BEDROOM_OPTIONS.map((b) => ({ href: `/off-plan-projects/?beds=${b.value}`, label: b.label }))} />
        <ChipRow title="By handover year" items={years.map((y) => ({ href: `/off-plan-projects/?handover=${y}`, label: `Handover ${y}` }))} />
      </section>

      {/* 9. How it works */}
      <section className="bg-sand py-14" aria-labelledby="how-h">
        <div className="container-x">
          <h2 id="how-h" className="text-2xl font-bold text-navy">How it works</h2>
          <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["Shortlist", "2 min", "Filter by budget, area and handover. Save the projects that fit."],
              ["Get the price list on WhatsApp", "Instant", "Current availability, floor plans and the full payment schedule."],
              ["15-minute call with an advisor", "15 min", "Compare options, costs and timelines with a licensed advisor."],
              ["Reserve with the developer", "We handle paperwork", "Booking, KYC, SPA and Oqood registration — handled for you."],
            ].map(([t, time, d], i) => (
              <li key={t} className="card p-5">
                <span className="text-sm font-bold text-gold-600">Step {i + 1} · {time}</span>
                <h3 className="mt-2 text-lg font-bold text-navy">{t}</h3>
                <p className="mt-1 text-sm text-charcoal/80">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 10. Why off-plan */}
      <section className="container-x py-14" aria-labelledby="why-h">
        <h2 id="why-h" className="text-2xl font-bold text-navy">Why off-plan in Dubai</h2>
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Staged payment plans", "Pay in instalments during construction — often 10–20% at booking — instead of the full price upfront."],
            ["Escrow protection", "Buyer payments go into a RERA-regulated escrow account and are released against construction progress."],
            ["No annual property tax", "Dubai levies no annual property tax and no capital gains tax on property. Service charges apply."],
            ["Golden Visa route", `Property of AED ${(site.goldenVisaThresholdAED / 1e6).toFixed(0)}M or more can qualify for a 10-year UAE residence visa, subject to conditions.`],
          ].map(([t, d]) => (
            <div key={t} className="border-l-2 border-gold pl-4">
              <h3 className="font-bold text-navy">{t}</h3>
              <p className="mt-1 text-sm text-charcoal/80">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 12. FAQ */}
      <section className="container-x max-w-3xl py-10"><Faq items={HOME_FAQ} /></section>

      {/* 13. Alerts band (WhatsApp until Launch Alerts ships in Phase 2) */}
      <section className="container-x py-10">
        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl bg-navy p-8 text-white sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl font-bold">Hear about new launches first</h2>
            <p className="mt-1 text-sand/80">Tell us your budget and preferred areas. We&rsquo;ll message you when a matching project releases prices.</p>
          </div>
          <WhatsAppButton message={`${waDefaultMessage} Please add me to new-launch alerts.`} label="Get alerts on WhatsApp" context="alerts-band" />
        </div>
      </section>
    </main>
  );
}

function ChipRow({ title, items }: { title: string; items: { href: string; label: string }[] }) {
  return (
    <div>
      <h2 className="mb-2 text-sm font-bold uppercase tracking-wide text-navy">{title}</h2>
      <div className="flex gap-2 overflow-x-auto pb-1">{items.map((i) => <Link key={i.href} href={i.href} className="chip">{i.label}</Link>)}</div>
    </div>
  );
}
