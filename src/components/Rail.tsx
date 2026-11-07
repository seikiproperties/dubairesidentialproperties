import Link from "next/link";
import type { ProjectSummary } from "@/lib/types";
import ProjectCard from "./ProjectCard";

export default function Rail({ title, sub, items, seeAll, eager = false }: { title: string; sub?: string; items: ProjectSummary[]; seeAll?: string; eager?: boolean }) {
  if (!items.length) return null;
  return (
    <section className="container-x py-10" aria-label={title}>
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-navy">{title}</h2>
          {sub && <p className="mt-1 text-muted">{sub}</p>}
        </div>
        {seeAll && <Link href={seeAll} className="shrink-0 text-sm font-bold text-gold-600 hover:underline">See all →</Link>}
      </div>
      <div className="rail">
        {items.map((p, i) => <ProjectCard key={p.slug} p={p} priority={eager && i < 2} />)}
      </div>
    </section>
  );
}
