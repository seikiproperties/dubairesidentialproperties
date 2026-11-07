import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { getAreas, getProjects } from "@/lib/data";
import Breadcrumbs from "@/components/Breadcrumbs";

export const metadata: Metadata = {
  title: "Dubai Areas for Off-Plan Investment",
  description: "Compare Dubai communities for off-plan property: who each area suits, connectivity, and current launches.",
  alternates: { canonical: "/areas/" },
};

export default function AreasPage() {
  const live = getProjects().filter((p) => p.status !== "sold-out");
  return (
    <main className="container-x py-8">
      <Breadcrumbs items={[{ name: "Areas", href: "/areas/" }]} />
      <h1 className="mt-3 text-3xl font-extrabold text-navy">Areas</h1>
      <p className="mt-2 max-w-2xl text-muted">Where the launches are, who each community suits, and how it connects to the rest of Dubai.</p>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {getAreas().map((a) => {
          const n = live.filter((p) => p.area === a.slug).length;
          return (
            <Link key={a.slug} href={`/areas/${a.slug}/`} className="card block hover:shadow-lg">
              <div className="relative aspect-[16/9] bg-navy"><Image src={a.hero} alt="" fill sizes="(min-width:1024px) 33vw, 50vw" className="object-cover" loading="lazy" /></div>
              <div className="p-4">
                <h2 className="text-lg font-bold text-navy">{a.name}</h2>
                <p className="text-sm text-muted">{n} current {n === 1 ? "launch" : "launches"}</p>
                <p className="mt-2 line-clamp-3 text-sm">{a.snapshot}</p>
              </div>
            </Link>
          );
        })}
      </div>
    </main>
  );
}
