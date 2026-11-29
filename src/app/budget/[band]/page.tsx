import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { site, toSummary } from "@/lib/data";
import { BUDGETS, getBudget, projectsInBudget } from "@/lib/budgets";
import { aedShort, formatDate } from "@/lib/format";
import Breadcrumbs from "@/components/Breadcrumbs";
import ProjectCard from "@/components/ProjectCard";
import Faq from "@/components/Faq";
import WhatsAppButton from "@/components/WhatsAppButton";

export const dynamicParams = false;
export const generateStaticParams = () => BUDGETS.map((b) => ({ band: b.slug }));

const year = new Date().getFullYear();

export async function generateMetadata({ params }: { params: Promise<{ band: string }> }): Promise<Metadata> {
  const b = getBudget((await params).band);
  if (!b) return {};
  const n = projectsInBudget(b).length;
  return {
    title: { absolute: `Dubai Property ${b.label} — New Off-Plan Launches ${year}` },
    description: `${n} new off-plan launch${n === 1 ? "" : "es"} in Dubai ${b.label.toLowerCase()}, with prices in rupees and dirhams, payment plans and handover dates. Updated weekly.`,
    alternates: { canonical: `/budget/${b.slug}/` },
  };
}

export default async function BudgetPage({ params }: { params: Promise<{ band: string }> }) {
  const b = getBudget((await params).band);
  if (!b) notFound();
  const projects = projectsInBudget(b);
  const aed = (cr: number) => `AED ${aedShort(Math.round((cr * 1e7) / site.inrPerAed / 1000) * 1000)}`;
  const range = b.maxCr === Infinity ? `above ${aed(b.minCr)}` : b.minCr === 0 ? `below about ${aed(b.maxCr)}` : `about ${aed(b.minCr)} to ${aed(b.maxCr)}`;
  const faqs = [
    {
      q: `How much is ${b.label.replace("Under ", "").replace("Above ", "")} in dirhams?`,
      a: `At ₹${site.inrPerAed} per dirham (rate updated ${formatDate(site.inrRateUpdated)}), this budget is ${range}. Your bank's rate on the day you pay will differ slightly.`,
    },
    {
      q: "Can I buy property in Dubai from India?",
      a: "Yes. Resident Indians can send up to USD 250,000 per person each financial year under the RBI's Liberalised Remittance Scheme to buy property abroad. Tax is collected at source on the amount above ₹10 lakh a year, and you can adjust it against your income tax.",
    },
    {
      q: "Do I have to pay the full price upfront?",
      a: "No. Off-plan homes are usually paid in stages during construction, with the balance at handover. Each project page shows its payment plan.",
    },
  ];
  return (
    <main className="container-x py-8">
      <Breadcrumbs items={[{ name: "Off-plan projects", href: "/off-plan-projects/" }, { name: `Dubai property ${b.label.toLowerCase()}`, href: `/budget/${b.slug}/` }]} />
      <h1 className="mt-3 text-3xl font-extrabold text-navy">Dubai property {b.label.toLowerCase()}</h1>
      <p className="mt-3 max-w-3xl text-lg leading-relaxed text-charcoal/90">{b.intro}</p>
      <p className="mt-2 max-w-3xl text-sm text-muted">
        Prices are starting prices converted at ₹{site.inrPerAed} per dirham ({range}). Rate updated {formatDate(site.inrRateUpdated)}.
      </p>

      <nav aria-label="Other budgets" className="mt-5 flex flex-wrap gap-2">
        {BUDGETS.map((x) => (
          <Link key={x.slug} href={`/budget/${x.slug}/`} aria-current={x.slug === b.slug ? "page" : undefined}
            className={`chip ${x.slug === b.slug ? "!border-navy !bg-navy !text-white" : ""}`}>{x.label}</Link>
        ))}
      </nav>

      <h2 className="mt-8 text-2xl font-bold text-navy">{projects.length} launch{projects.length === 1 ? "" : "es"} {b.label.toLowerCase()}</h2>
      {projects.length ? (
        <div className="mt-4 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {projects.map((p, i) => <ProjectCard key={p.slug} p={toSummary(p)} priority={i < 2} />)}
        </div>
      ) : (
        <div className="mt-4 rounded-xl bg-sand p-6">
          <p className="font-bold text-navy">No live launches in this budget right now.</p>
          <p className="mt-1 text-sm text-muted">New projects are added every week. Tell us your budget on WhatsApp and we&rsquo;ll send matching launches as they open.</p>
          <div className="mt-3"><WhatsAppButton message={`Hi, I'm looking for Dubai property ${b.label.toLowerCase()}.`} label="Send my budget on WhatsApp" className="btn btn-wa" context="budget-empty" /></div>
        </div>
      )}

      <section className="mt-10 rounded-xl border border-sand-200 p-5">
        <h2 className="text-lg font-bold text-navy">Buying from India?</h2>
        <p className="mt-1 text-sm text-charcoal/85">How to send the money, the tax collected at source, and the steps from booking to handover.</p>
        <Link href="/guides/buy-dubai-property-from-india/" className="mt-3 inline-block font-semibold text-navy underline underline-offset-2">Read the guide for Indian buyers</Link>
      </section>

      <div className="mt-10 max-w-3xl"><Faq items={faqs} /></div>
    </main>
  );
}
