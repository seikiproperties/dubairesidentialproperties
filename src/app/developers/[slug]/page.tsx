import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDeveloper, getDevelopers, getProjects, toSummary } from "@/lib/data";
import Breadcrumbs from "@/components/Breadcrumbs";
import ProjectCard from "@/components/ProjectCard";

export const dynamicParams = false;
export const generateStaticParams = () => getDevelopers().map((d) => ({ slug: d.slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const d = getDeveloper((await params).slug);
  if (!d) return {};
  return {
    title: { absolute: `${d.name} Off-Plan Projects in Dubai — New Launches & Prices` },
    description: `Current off-plan launches by ${d.name} in Dubai, with starting prices, payment plans and handover dates.`,
    alternates: { canonical: `/developers/${d.slug}/` },
  };
}

export default async function DeveloperPage({ params }: { params: Promise<{ slug: string }> }) {
  const d = getDeveloper((await params).slug);
  if (!d) notFound();
  const projects = getProjects().filter((p) => p.developer === d.slug)
    .sort((x, y) => Number(x.status === "sold-out") - Number(y.status === "sold-out"));
  return (
    <main className="container-x py-8">
      <Breadcrumbs items={[{ name: "Developers", href: "/developers/" }, { name: d.name, href: `/developers/${d.slug}/` }]} />
      <h1 className="mt-3 text-3xl font-extrabold text-navy">{d.name} — off-plan projects in Dubai</h1>
      <div className="mt-4 max-w-3xl">
        <p className="text-lg text-charcoal/90">{d.profile}</p>
        <dl className="mt-4 flex flex-wrap gap-8 text-sm">
          {d.founded && <div><dt className="text-muted">Founded</dt><dd className="text-lg font-bold">{d.founded}</dd></div>}
          {d.deliveredProjects !== undefined && <div><dt className="text-muted">Delivered projects</dt><dd className="text-lg font-bold">{d.deliveredProjects}</dd></div>}
          <div><dt className="text-muted">Listed on this site</dt><dd className="text-lg font-bold">{projects.length}</dd></div>
          {d.website && <div><dt className="text-muted">Website</dt><dd><a href={d.website} rel="noopener nofollow" target="_blank" className="font-bold underline">{new URL(d.website).hostname}</a></dd></div>}
        </dl>
      </div>
      <section className="mt-10">
        <h2 className="mb-5 text-2xl font-bold text-navy">Launches by {d.name}</h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{projects.map((p) => <ProjectCard key={p.slug} p={toSummary(p)} />)}</div>
      </section>
    </main>
  );
}
