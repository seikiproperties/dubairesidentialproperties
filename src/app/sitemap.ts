import type { MetadataRoute } from "next";
import { getAreas, getDevelopers, getProjects, site } from "@/lib/data";
import { BUDGETS } from "@/lib/budgets";
import { getPosts } from "@/lib/blog";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const u = (p: string) => `${process.env.NEXT_PUBLIC_SITE_URL || site.siteUrl}${p}`;
  const statics = ["/", "/new-launches/", "/guides/buy-dubai-property-from-india/", "/blog/", "/dubai-investor-kit/", ...BUDGETS.map((b) => `/budget/${b.slug}/`), "/off-plan-projects/", "/areas/", "/developers/", "/about/", "/contact/", "/privacy/", "/terms/", "/disclaimer/"];
  return [
    ...statics.map((p) => ({ url: u(p), changeFrequency: "weekly" as const, priority: p === "/" ? 1 : 0.6 })),
    ...getProjects().map((p) => ({ url: u(`/projects/${p.slug}/`), lastModified: p.lastUpdated, changeFrequency: "weekly" as const, priority: p.status === "sold-out" ? 0.4 : 0.9 })),
    ...getAreas().map((a) => ({ url: u(`/areas/${a.slug}/`), changeFrequency: "weekly" as const, priority: 0.8 })),
    ...getPosts().map((p) => ({ url: u(`/blog/${p.slug}/`), lastModified: p.lastReviewed, changeFrequency: "monthly" as const, priority: 0.7 })),
    ...getDevelopers().map((d) => ({ url: u(`/developers/${d.slug}/`), changeFrequency: "weekly" as const, priority: 0.7 })),
  ];
}
