import type { Metadata } from "next";
import Link from "next/link";
import { buildDate, getProjects, toSummary } from "@/lib/data";
import { formatDate, priceText, STATUS_LABEL } from "@/lib/format";
import type { Project } from "@/lib/types";
import Breadcrumbs from "@/components/Breadcrumbs";
import ProjectCard from "@/components/ProjectCard";
import Faq from "@/components/Faq";

// One evergreen URL that is re-titled each month, so links and ranking build up on a single page.
const currentMonth = () => buildDate().toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "Asia/Dubai" });
const RECENT_DAYS = 90;
// Re-render daily on Vercel so the month in the title rolls over without a redeploy.
export const revalidate = 86400;

export function generateMetadata(): Metadata {
  const month = currentMonth();
  return {
    title: { absolute: `New Launches in Dubai — ${month} | Off-Plan Prices & Payment Plans` },
    description: `Every new off-plan launch in Dubai for ${month}: projects opening for EOI and recent launches from Emaar, Sobha, Aldar, Binghatti, DAMAC and more, with prices, payment plans and handover dates.`,
    alternates: { canonical: "/new-launches/" },
  };
}

const byNewest = (a: Project, b: Project) => b.launchDate.localeCompare(a.launchDate);

export default function NewLaunchesPage() {
  const month = currentMonth();
  const now = buildDate();
  const all = getProjects();
  const soon = all.filter((p) => p.status === "launching-soon").sort(byNewest);
  const cutoff = now.getTime() - RECENT_DAYS * 864e5;
  const recent = all.filter((p) => p.status === "now-selling" && new Date(p.launchDate).getTime() >= cutoff).sort(byNewest);
  const listed = [...soon, ...recent];
  const names = listed.map((p) => p.name);
  const faqs = [
    {
      q: `What are the new launches in Dubai in ${month}?`,
      a: names.length
        ? `The latest launches we are tracking are ${names.slice(0, -1).join(", ")}${names.length > 1 ? " and " : ""}${names[names.length - 1]}. Each project page has the starting price, payment plan and handover date.`
        : "New launches are added every week. Check back soon or ask an advisor on WhatsApp.",
    },
    {
      q: "What does EOI mean for a new launch?",
      a: "EOI (expression of interest) is a refundable deposit some developers take before sales open. It gives you priority when units are allocated. Ask for the exact refund terms before you pay.",
    },
    {
      q: "Is it better to buy at launch?",
      a: "Launch buyers usually get the widest choice of units and the developer's first price, which often rises in later phases. The trade-off is that you commit before construction starts, so check the developer's delivery record and the payment plan.",
    },
  ];
  return (
    <main className="container-x py-8">
      <Breadcrumbs items={[{ name: "New launches", href: "/new-launches/" }]} />
      <h1 className="mt-3 text-3xl font-extrabold text-navy">New launches in Dubai — {month}</h1>
      <p className="mt-3 max-w-3xl text-lg leading-relaxed text-charcoal/90">
        Off-plan projects opening for expressions of interest, and launches from the last three months that are still selling. Prices, payment plans and handover dates are updated every week.
      </p>

      {listed.length > 0 && (
        <div className="mt-6 overflow-x-auto rounded-xl border border-sand-200">
          <table className="w-full min-w-[640px] text-left text-sm">
            <caption className="sr-only">New launches in Dubai, {month}</caption>
            <thead className="bg-sand text-navy">
              <tr><th scope="col" className="p-3">Project</th><th scope="col" className="p-3">Developer</th><th scope="col" className="p-3">Status</th><th scope="col" className="p-3">Price</th><th scope="col" className="p-3">Added</th></tr>
            </thead>
            <tbody>
              {listed.map((p) => {
                const s = toSummary(p);
                return (
                  <tr key={p.slug} className="border-t border-sand-200">
                    <th scope="row" className="p-3 font-semibold"><Link href={`/projects/${p.slug}/`} className="text-navy underline underline-offset-2">{p.name}</Link><span className="block text-xs font-normal text-muted">{s.areaName}</span></th>
                    <td className="p-3">{s.developerName}</td>
                    <td className="p-3">{STATUS_LABEL[p.status]}</td>
                    <td className="p-3 font-semibold">{priceText(p)}</td>
                    <td className="p-3 text-muted">{formatDate(p.launchDate)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {soon.length > 0 && (
        <section className="mt-10" aria-labelledby="soon-h">
          <h2 id="soon-h" className="text-2xl font-bold text-navy">Launching soon</h2>
          <p className="mt-1 text-sm text-muted">Register now to get the price list and floor plans as soon as the developer releases them.</p>
          <div className="mt-4 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{soon.map((p, i) => <ProjectCard key={p.slug} p={toSummary(p)} priority={i < 2} />)}</div>
        </section>
      )}

      {recent.length > 0 && (
        <section className="mt-10" aria-labelledby="recent-h">
          <h2 id="recent-h" className="text-2xl font-bold text-navy">Launched in the last three months</h2>
          <div className="mt-4 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{recent.map((p) => <ProjectCard key={p.slug} p={toSummary(p)} />)}</div>
        </section>
      )}

      <p className="mt-8"><Link href="/off-plan-projects/" className="btn btn-outline">See all off-plan projects</Link></p>

      <div className="mt-10 max-w-3xl"><Faq items={faqs} /></div>
    </main>
  );
}
