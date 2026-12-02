import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { getPosts } from "@/lib/blog";
import Breadcrumbs from "@/components/Breadcrumbs";
import JsonLd from "@/components/JsonLd";
import GuideCard from "@/components/GuideCard";

export const metadata: Metadata = {
  title: { absolute: "Dubai Property Blog for Indian Buyers: Guides & Rules" },
  description:
    "Plain-English guides for Indians and NRIs buying property in Dubai: costs, taxes, the Golden Visa, home loans, off-plan safety, areas and more. Checked against official sources.",
  alternates: { canonical: "/blog/" },
};

export default function BlogIndex() {
  const posts = getPosts();
  return (
    <main className="container-x py-8">
      <Breadcrumbs items={[{ name: "Blog", href: "/blog/" }]} />
      <h1 className="mt-3 text-3xl font-extrabold text-navy sm:text-4xl">Dubai property guides for Indian buyers</h1>
      <p className="mt-3 max-w-3xl text-lg leading-relaxed text-charcoal/90">
        Clear answers on buying a home in Dubai from India: what it costs, how to send the money, what you owe in tax, and how to protect yourself. Each article is checked against official sources and dated.
      </p>

      <div className="mt-8 card bg-sand p-5">
        <Link href="/guides/buy-dubai-property-from-india/" className="text-lg font-bold text-navy underline underline-offset-2">Start here: how to buy property in Dubai from India</Link>
        <p className="mt-1 text-sm text-muted">The step-by-step overview: LRS limits, TCS, Dubai fees and handover.</p>
      </div>

      <div className="mt-5 max-w-xl"><GuideCard from="blog-index" /></div>

      <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((p) => (
          <li key={p.slug} className="card flex flex-col p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-gold-600">{p.category}</p>
            <h2 className="mt-1 text-lg font-bold leading-snug text-navy">
              <Link href={`/blog/${p.slug}/`} className="underline-offset-2 hover:underline">{p.title}</Link>
            </h2>
            <p className="mt-2 flex-1 text-sm text-charcoal/85">{p.metaDescription}</p>
            <p className="mt-3 text-xs text-muted">Last reviewed {formatDate(p.lastReviewed)}</p>
          </li>
        ))}
      </ul>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Blog",
          name: `${site.siteName} blog`,
          url: `${site.siteUrl}/blog/`,
          blogPost: posts.map((p) => ({
            "@type": "BlogPosting",
            headline: p.title,
            url: `${site.siteUrl}/blog/${p.slug}/`,
            datePublished: p.publishedDate,
            dateModified: p.lastReviewed,
          })),
        }}
      />
    </main>
  );
}
