import type { Metadata } from "next";
import Link from "next/link";
import { getDevelopers, getProjects } from "@/lib/data";
import Breadcrumbs from "@/components/Breadcrumbs";

export const metadata: Metadata = {
  title: "Dubai Property Developers — Current Off-Plan Launches",
  description: "Dubai residential developers with current off-plan launches: factual profiles, delivered projects and new releases.",
  alternates: { canonical: "/developers/" },
};

export default function DevelopersPage() {
  const projects = getProjects();
  return (
    <main className="container-x py-8">
      <Breadcrumbs items={[{ name: "Developers", href: "/developers/" }]} />
      <h1 className="mt-3 text-3xl font-extrabold text-navy">Developers</h1>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {getDevelopers().map((d) => {
          const n = projects.filter((p) => p.developer === d.slug && p.status !== "sold-out").length;
          return (
            <Link key={d.slug} href={`/developers/${d.slug}/`} className="card block p-5 hover:shadow-lg">
              <h2 className="text-lg font-bold text-navy">{d.name}</h2>
              <p className="mt-1 text-sm text-muted">{n} current {n === 1 ? "launch" : "launches"}{d.deliveredProjects !== undefined ? ` · ${d.deliveredProjects} delivered` : ""}</p>
              <p className="mt-3 text-sm">{d.profile}</p>
            </Link>
          );
        })}
      </div>
    </main>
  );
}
