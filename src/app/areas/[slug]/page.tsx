import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getArea, getAreas, getProjects, toSummary } from "@/lib/data";
import Breadcrumbs from "@/components/Breadcrumbs";
import ProjectCard from "@/components/ProjectCard";
import MapView from "@/components/MapView";
import WhatsAppButton from "@/components/WhatsAppButton";
import { waAreaMessage } from "@/lib/whatsapp";

export const dynamicParams = false;
export const generateStaticParams = () => getAreas().map((a) => ({ slug: a.slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const a = getArea((await params).slug);
  if (!a) return {};
  return {
    title: { absolute: `Off-Plan Projects in ${a.name}, Dubai — Prices & Payment Plans` },
    description: `New off-plan launches in ${a.name}, Dubai. Starting prices, payment plans, handover dates and area guide.`,
    alternates: { canonical: `/areas/${a.slug}/` },
  };
}

export default async function AreaPage({ params }: { params: Promise<{ slug: string }> }) {
  const a = getArea((await params).slug);
  if (!a) notFound();
  const projects = getProjects().filter((p) => p.area === a.slug)
    .sort((x, y) => Number(x.status === "sold-out") - Number(y.status === "sold-out"));
  return (
    <main className="container-x py-8" data-wa-message={waAreaMessage(a.name)}>
      <Breadcrumbs items={[{ name: "Areas", href: "/areas/" }, { name: a.name, href: `/areas/${a.slug}/` }]} />
      <h1 className="mt-3 text-3xl font-extrabold text-navy">Off-plan projects in {a.name}, Dubai</h1>
      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_340px]">
        <div>
          <p className="text-lg leading-relaxed text-charcoal/90">{a.snapshot}</p>
          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            <div><h2 className="text-lg font-bold text-navy">Who it suits</h2><ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{a.whoItSuits.map((x) => <li key={x}>{x}</li>)}</ul></div>
            <div><h2 className="text-lg font-bold text-navy">Connectivity</h2><ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{a.connectivity.map((x) => <li key={x}>{x}</li>)}</ul></div>
          </div>
          <h2 className="mt-8 text-lg font-bold text-navy">Key landmarks</h2>
          <ul className="mt-2 flex flex-wrap gap-2">{a.landmarks.map((l) => <li key={l} className="rounded-lg bg-sand px-3 py-1.5 text-sm font-semibold">{l}</li>)}</ul>
        </div>
        <aside className="card h-fit p-5">
          <p className="font-bold text-navy">Not sure which {a.name} project fits?</p>
          <p className="mt-1 text-sm text-muted">A licensed advisor can compare current launches, prices and payment plans for your budget.</p>
          <div className="mt-4"><WhatsAppButton message={waAreaMessage(a.name)} label={`Ask about ${a.name}`} className="btn btn-wa w-full" context="area" /></div>
        </aside>
      </div>

      <section className="mt-12" aria-labelledby="map-h">
        <h2 id="map-h" className="mb-4 text-2xl font-bold text-navy">Launches on the map</h2>
        <MapView className="h-96" pins={projects.map((p) => ({ lat: p.location.lat, lng: p.location.lng, label: p.name, href: `/projects/${p.slug}/` }))} />
      </section>

      <section className="mt-12" aria-labelledby="list-h">
        <h2 id="list-h" className="mb-5 text-2xl font-bold text-navy">{projects.length} {projects.length === 1 ? "project" : "projects"} in {a.name}</h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{projects.map((p) => <ProjectCard key={p.slug} p={toSummary(p)} />)}</div>
      </section>
    </main>
  );
}
