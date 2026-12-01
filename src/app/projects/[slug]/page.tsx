import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getArea, getDeveloper, getProject, getProjects, site, similarProjects, toSummary } from "@/lib/data";
import { aedFull, aedRange, aedShort, formatDate, handoverText, inrCr, isPending, planText, sizeText, sqftRange, UNIT_LABEL, unitTypesLabel, TAG_LABEL } from "@/lib/format";
import { waAreaMessage, waProjectMessage } from "@/lib/whatsapp";
import Breadcrumbs from "@/components/Breadcrumbs";
import StatusBadge from "@/components/StatusBadge";
import Gallery from "@/components/Gallery";
import EnquiryCard from "@/components/EnquiryCard";
import LeadPopup from "@/components/LeadPopup";
import LeadForm from "@/components/LeadForm";
import WhatsAppButton from "@/components/WhatsAppButton";
import FloorPlans from "@/components/FloorPlans";
import MapView from "@/components/MapView";
import ProjectCard from "@/components/ProjectCard";
import ShortlistHeart from "@/components/ShortlistHeart";
import Faq from "@/components/Faq";
import JsonLd from "@/components/JsonLd";

export const dynamicParams = false;
export function generateStaticParams() {
  return getProjects().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) return {};
  const dev = getDeveloper(p.developer)?.name ?? "";
  const area = getArea(p.area)?.name ?? "";
  return {
    title: { absolute: `${p.name} by ${dev} — Price, Payment Plan & Floor Plans` },
    description: isPending(p, "price")
      ? `${p.name} in ${area}, Dubai by ${dev}. ${unitTypesLabel(p.unitTypes)}. Launching soon: register for the official price list, payment plan and floor plans.`
      : `${p.name} in ${area}, Dubai by ${dev}. ${unitTypesLabel(p.unitTypes)} from AED ${aedShort(p.startingPriceAED)}. ${planText(p)} payment plan, handover ${handoverText(p)}.`,
    alternates: { canonical: `/projects/${p.slug}/` },
    openGraph: { type: "website", title: isPending(p, "price") ? `${p.name} by ${dev} — launching soon` : `${p.name} — from AED ${aedShort(p.startingPriceAED)}`, url: `/projects/${p.slug}/` },
  };
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) notFound();
  const dev = getDeveloper(p.developer)!;
  const area = getArea(p.area)!;
  const pp = p.paymentPlan;
  const soldOut = p.status === "sold-out";
  const auth = p.marketingAuthorised && !soldOut;
  const waMsg = auth ? waProjectMessage(p.name) : waAreaMessage(area.name);
  const devOthers = getProjects().filter((x) => x.developer === p.developer && x.slug !== p.slug && x.status !== "sold-out");
  const similar = similarProjects(p);
  const handover = handoverText(p);
  const pricePending = isPending(p, "price");
  const planPending = isPending(p, "plan");
  const ctaLabel = auth ? "Get price list & floor plans" : `Ask an advisor about ${area.name}`;

  const facts = [
    { l: "Starting price", v: pricePending
      ? <><span className="font-extrabold">Price at launch</span>{p.priceNote && <span className="block text-xs text-muted">{p.priceNote}</span>}</>
      : <><span className="font-extrabold">{aedFull(p.startingPriceAED)}</span><span className="block text-xs text-muted">≈ {inrCr(p.startingPriceAED)}</span></> },
    { l: "Unit types", v: unitTypesLabel(p.unitTypes) },
    { l: "Sizes", v: sizeText(p) },
    { l: "Handover", v: handover },
    { l: "Payment plan", v: planText(p) },
  ];

  const segments = [
    { k: "Down payment", v: pp.downPct, c: "bg-navy" },
    { k: "During construction", v: pp.constructionPct, c: "bg-navy-700/70" },
    { k: "On handover", v: pp.onHandoverPct, c: "bg-gold !text-navy" },
    { k: `Post-handover (${pp.postHandoverMonths} months)`, v: pp.postHandoverPct, c: "bg-sand-200 !text-navy" },
  ].filter((s) => s.v > 0);

  const faqs = [
    ...(p.faqs ?? []),
    { q: `Who is the developer of ${p.name}?`, a: `${p.name} is developed by ${dev.name}.${dev.deliveredProjects ? ` ${dev.name} has delivered ${dev.deliveredProjects} projects to date.` : ""}` },
  ];

  return (
    <main data-wa-message={waMsg} className="pb-24 lg:pb-0">
      {p.sample && (
        <div className="bg-gold/15 py-2 text-center text-sm font-semibold text-charcoal">Sample listing — fictional data used to demonstrate the layout.</div>
      )}
      <div className="container-x py-6">
        <Breadcrumbs items={[{ name: "Off-plan projects", href: "/off-plan-projects/" }, { name: area.name, href: `/areas/${area.slug}/` }, { name: p.name, href: `/projects/${p.slug}/` }]} />

        {/* 1. Header + gallery */}
        <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={p.status} />
              {p.tags.filter((t) => t !== "featured").map((t) => <span key={t} className="rounded-full bg-sand px-2.5 py-1 text-xs font-semibold text-navy">{TAG_LABEL[t]}</span>)}
            </div>
            <h1 className="mt-2 text-3xl font-extrabold text-navy sm:text-4xl">{p.name}</h1>
            <p className="mt-1 text-muted">
              by <Link href={`/developers/${dev.slug}/`} className="font-semibold text-navy hover:underline">{dev.name}</Link> · <Link href={`/areas/${area.slug}/`} className="font-semibold text-navy hover:underline">{area.name}</Link>{p.subCommunity ? `, ${p.subCommunity}` : ""}
            </p>
          </div>
          <ShortlistHeart slug={p.slug} name={p.name} />
        </div>

        <div className="mt-5 lg:grid lg:grid-cols-[1fr_360px] lg:gap-8">
          <div className="min-w-0 space-y-10">
            <div>
              <Gallery images={p.media.gallery.length ? p.media.gallery : [p.media.hero]} name={p.name} note={p.media.imageNote} />
              {p.media.credit && <p className="mt-1 text-xs text-muted">{p.media.credit} Images are artist&rsquo;s impressions.</p>}
            </div>

            {/* 2. Key facts */}
            <dl className="grid grid-cols-2 gap-4 rounded-xl border border-sand-200 p-4 sm:grid-cols-5">
              {facts.map((f) => (
                <div key={f.l}><dt className="text-xs font-semibold uppercase tracking-wide text-muted">{f.l}</dt><dd className="mt-1 text-sm font-semibold text-charcoal">{f.v}</dd></div>
              ))}
            </dl>
            <p className="-mt-7 text-xs text-muted">Starting from, subject to availability. Last updated {formatDate(p.lastUpdated)}. INR at ₹{site.inrPerAed}/AED (updated {formatDate(site.inrRateUpdated)}).</p>

            {soldOut && (
              <div className="rounded-xl bg-sand p-5">
                <p className="font-bold text-navy">This project is sold out with the developer.</p>
                <p className="mt-1 text-sm">Resale units may come up occasionally. See <a href="#similar" className="font-semibold underline">similar launches in {area.name}</a> or ask an advisor.</p>
              </div>
            )}

            {/* 4. Highlights + description */}
            <section aria-labelledby="ov-h">
              <h2 id="ov-h" className="text-2xl font-bold text-navy">Overview</h2>
              <ul className="mt-4 space-y-2">
                {p.highlights.slice(0, 3).map((h) => (
                  <li key={h} className="flex gap-3"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" aria-hidden /> <span className="font-semibold">{h}</span></li>
                ))}
              </ul>
              <div className="prose-plain mt-5 text-charcoal/90">{p.description.split(/\n\n+/).map((para, i) => <p key={i}>{para}</p>)}</div>
            </section>

            {/* 5. Payment plan */}
            <section aria-labelledby="pp-h">
              <h2 id="pp-h" className="text-2xl font-bold text-navy">Payment plan</h2>
              {planPending ? (
                <p className="mt-3 text-charcoal/90">{dev.name} will publish the payment plan at launch. Send the form and we&rsquo;ll share it with you as soon as it&rsquo;s released. The DLD fee (4%) is payable separately, usually at booking.</p>
              ) : (<>
              <div className="mt-4 flex h-10 overflow-hidden rounded-lg" role="img" aria-label={segments.map((s) => `${s.v}% ${s.k}`).join(", ")}>
                {segments.map((s) => (
                  <div key={s.k} className={`${s.c} flex items-center justify-center text-sm font-bold text-white`} style={{ width: `${s.v}%` }}>{s.v}%</div>
                ))}
              </div>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {segments.map((s) => (
                  <li key={s.k} className="flex items-center gap-2 text-sm"><span className={`h-3 w-3 rounded-sm ${s.c}`} aria-hidden />{s.v}% {s.k} <span className="ml-auto font-semibold">{aedFull((p.startingPriceAED * s.v) / 100)}</span></li>
                ))}
              </ul>
              <p className="mt-2 text-xs text-muted">Amounts based on the starting price. {pp.notes} DLD fee (4%) is payable separately, usually at booking.</p>
              </>)}
            </section>

            {/* 6. Unit types */}
            {p.units && p.units.length > 0 && (
              <section aria-labelledby="units-h">
                <h2 id="units-h" className="text-2xl font-bold text-navy">Unit types &amp; prices</h2>
                <div className="mt-4 overflow-x-auto rounded-xl border border-sand-200">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-sand text-navy"><tr><th scope="col" className="p-3">Type</th><th scope="col" className="p-3">Size</th><th scope="col" className="p-3">Starting from</th></tr></thead>
                    <tbody>
                      {p.units.map((u) => (
                        <tr key={u.type} className="border-t border-sand-200">
                          <th scope="row" className="p-3 font-semibold">{UNIT_LABEL[u.type]}</th>
                          <td className="p-3">{sqftRange(u.sizeSqft)}</td>
                          <td className="p-3"><span className="font-bold">{aedFull(u.startingPriceAED)}</span> <span className="text-xs text-muted">≈ {inrCr(u.startingPriceAED)}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {/* 7. Floor plans */}
            {(p.media.floorPlans.length > 0 || p.media.floorPlanPdf) && (
              <section aria-labelledby="fp-h">
                <h2 id="fp-h" className="mb-4 text-2xl font-bold text-navy">Floor plans</h2>
                <FloorPlans slug={p.slug} plans={p.media.floorPlans} labels={p.unitTypes.map((t) => UNIT_LABEL[t])} authorised={auth} hasPdf={!!p.media.floorPlanPdf} heroForBlur={p.media.gallery[2] ?? p.media.hero} />
              </section>
            )}

            {/* 8. Amenities */}
            {p.amenities.length > 0 && (
              <section aria-labelledby="am-h">
                <h2 id="am-h" className="text-2xl font-bold text-navy">Amenities</h2>
                <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {p.amenities.slice(0, 10).map((a) => <li key={a} className="rounded-lg bg-sand px-3 py-2 text-sm font-semibold">{a}</li>)}
                </ul>
              </section>
            )}

            {/* 9. Location */}
            <section aria-labelledby="loc-h">
              <h2 id="loc-h" className="text-2xl font-bold text-navy">Location</h2>
              <div className="mt-4 grid gap-4 md:grid-cols-[1fr_240px]">
                <MapView pins={[{ lat: p.location.lat, lng: p.location.lng, label: p.name }]} zoom={14} />
                <ul className="space-y-2">
                  {p.nearby.map((n) => (
                    <li key={n.place} className="flex justify-between gap-3 border-b border-sand-200 pb-2 text-sm"><span>{n.place}</span><span className="font-semibold">{n.driveMins} min</span></li>
                  ))}
                  <li className="text-xs text-muted">Approximate drive times, off-peak.</li>
                </ul>
              </div>
            </section>

            {/* 10. Video / tour */}
            {(p.media.videoUrl || p.media.virtualTourUrl) && (
              <section aria-labelledby="vid-h">
                <h2 id="vid-h" className="text-2xl font-bold text-navy">Video &amp; virtual tour</h2>
                <div className="mt-4 flex flex-wrap gap-3">
                  {p.media.videoUrl && <a href={p.media.videoUrl} target="_blank" rel="noopener" className="btn btn-outline">Watch video</a>}
                  {p.media.virtualTourUrl && <a href={p.media.virtualTourUrl} target="_blank" rel="noopener" className="btn btn-outline">Open virtual tour</a>}
                </div>
              </section>
            )}

            {/* 11. Developer */}
            <section aria-labelledby="dev-h" className="rounded-xl bg-sand p-6">
              <h2 id="dev-h" className="text-2xl font-bold text-navy">About {dev.name}</h2>
              <p className="mt-2 text-charcoal/85">{dev.profile}</p>
              <dl className="mt-3 flex flex-wrap gap-6 text-sm">
                {dev.founded && <div><dt className="text-muted">Founded</dt><dd className="font-bold">{dev.founded}</dd></div>}
                {dev.deliveredProjects !== undefined && <div><dt className="text-muted">Delivered projects</dt><dd className="font-bold">{dev.deliveredProjects}</dd></div>}
              </dl>
              {devOthers.length > 0 && (
                <div className="mt-4">
                  <p className="text-sm font-bold text-navy">Other launches by {dev.name}</p>
                  <ul className="mt-2 flex flex-wrap gap-2">{devOthers.map((d) => <li key={d.slug}><Link href={`/projects/${d.slug}/`} className="chip">{d.name}</Link></li>)}</ul>
                </div>
              )}
            </section>
          </div>

          {/* 3. Sticky enquiry card (desktop) */}
          <aside className="hidden lg:block" aria-label="Enquire">
            <div id="enquire" className="sticky top-24 scroll-mt-24">
              <EnquiryCard
                eyebrow={pricePending ? "Launching soon" : "Starting from"}
                title={pricePending ? "Price at launch" : aedFull(p.startingPriceAED)}
                sub={pricePending ? (p.priceNote ?? "Register to get the official price list first.") : <>≈ {inrCr(p.startingPriceAED)} · {aedRange(p.priceRangeAED)}</>}
              >
                <LeadForm compact projectSlug={p.slug} projectName={p.name} waMessage={waMsg} submitLabel={ctaLabel} />
                <div className="mt-3"><WhatsAppButton message={waMsg} label="Ask on WhatsApp" className="btn btn-wa w-full" context="enquiry-card" /></div>
              </EnquiryCard>
            </div>
          </aside>
        </div>

        {auth && p.status !== "sold-out" && (
          <LeadPopup slug={p.slug} name={p.name} developer={dev.name} area={area.name} image={p.media.hero}
            priceLine={pricePending ? "Price list at launch" : `From ${aedFull(p.startingPriceAED)} · ≈ ${inrCr(p.startingPriceAED)}`}
            waMessage={waMsg} ctaLabel={ctaLabel} />
        )}

        {/* Mobile form */}
        <section id="enquire-m" className="mt-10 lg:hidden" aria-label="Enquire">
          <EnquiryCard eyebrow={p.name} title={ctaLabel} sub={pricePending ? "Be first to get the official price list." : <>From {aedFull(p.startingPriceAED)} · ≈ {inrCr(p.startingPriceAED)}</>}>
            <LeadForm projectSlug={p.slug} projectName={p.name} waMessage={waMsg} submitLabel={ctaLabel} />
          </EnquiryCard>
        </section>

        {/* 12. Similar */}
        {similar.length > 0 && (
          <section id="similar" className="mt-14" aria-labelledby="sim-h">
            <h2 id="sim-h" className="mb-5 text-2xl font-bold text-navy">Similar launches</h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{similar.map((s) => <ProjectCard key={s.slug} p={toSummary(s)} />)}</div>
          </section>
        )}

        {/* 13. FAQ + disclaimer */}
        <section className="mt-14 max-w-3xl"><Faq items={faqs} title={`${p.name} — FAQ`} /></section>
        <p className="mt-6 max-w-3xl text-xs leading-relaxed text-muted">
          Last updated {formatDate(p.lastUpdated)}. Prices are starting-from and subject to availability. Payment plans, specifications and handover dates are set by the developer and may change.
          Images may be artist&rsquo;s impressions. This page is for information only and is not an offer, financial advice or a guarantee of returns. See our <Link href="/disclaimer/" className="underline">disclaimer</Link>.
        </p>
      </div>

      {/* Mobile sticky bottom bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex gap-2 border-t border-sand-200 bg-white p-3 shadow-[0_-4px_16px_rgba(15,30,51,0.08)] lg:hidden">
        <a href="#enquire-m" className="btn btn-gold flex-1 !px-2 text-sm">{auth ? "Get price list" : "Ask an advisor"}</a>
        <WhatsAppButton message={waMsg} label="WhatsApp" className="btn btn-wa flex-1 !px-2 text-sm" context="mobile-bar" />
      </div>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: p.name,
          description: p.description.replace(/^SAMPLE LISTING[^.]*\.\s*/, "").slice(0, 300),
          image: site.siteUrl + p.media.hero,
          brand: { "@type": "Brand", name: dev.name },
          category: "Residential off-plan property",
          ...(pricePending ? {} : { offers: {
            "@type": "AggregateOffer",
            priceCurrency: "AED",
            lowPrice: p.priceRangeAED[0],
            highPrice: p.priceRangeAED[1],
            availability: soldOut ? "https://schema.org/SoldOut" : p.status === "launching-soon" ? "https://schema.org/PreOrder" : "https://schema.org/InStock",
            seller: { "@type": "RealEstateAgent", name: site.operator },
          } }),
        }}
      />
    </main>
  );
}
