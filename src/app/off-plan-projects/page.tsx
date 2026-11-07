import { Suspense } from "react";
import type { Metadata } from "next";
import { getAreas, getDevelopers, summaries } from "@/lib/data";
import ProjectExplorer from "@/components/ProjectExplorer";
import ProjectCard from "@/components/ProjectCard";
import Breadcrumbs from "@/components/Breadcrumbs";

export const metadata: Metadata = {
  title: "All Off-Plan Projects in Dubai — Filter by Price, Area & Handover",
  description: "Browse every off-plan residential launch in Dubai. Filter by area, developer, budget, bedrooms, handover year and post-handover payment plans.",
  alternates: { canonical: "/off-plan-projects/" },
};

export default function Page() {
  const projects = summaries();
  const areas = getAreas().map((a) => ({ slug: a.slug, name: a.name }));
  const developers = getDevelopers().map((d) => ({ slug: d.slug, name: d.name }));
  return (
    <main className="container-x py-8">
      <Breadcrumbs items={[{ name: "Off-plan projects", href: "/off-plan-projects/" }]} />
      <h1 className="mt-3 text-3xl font-extrabold text-navy">Off-plan projects in Dubai</h1>
      <p className="mt-2 max-w-2xl text-muted">Every residential launch we track, with starting prices, payment plans and handover dates. Prices are starting-from and subject to availability.</p>
      <div className="mt-6">
        <Suspense fallback={<div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{projects.map((p) => <ProjectCard key={p.slug} p={p} />)}</div>}>
          <ProjectExplorer projects={projects} areas={areas} developers={developers} />
        </Suspense>
      </div>
    </main>
  );
}
