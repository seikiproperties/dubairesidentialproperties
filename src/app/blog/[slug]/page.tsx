import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getArea, getProject, site } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { BUDGETS } from "@/lib/budgets";
import { getPost, getPosts, readingMinutes, renderInline, renderMarkdown, toc, withHeadingIds } from "@/lib/blog";
import Breadcrumbs from "@/components/Breadcrumbs";
import Faq from "@/components/Faq";
import JsonLd from "@/components/JsonLd";
import WhatsAppButton from "@/components/WhatsAppButton";
import GuideCard from "@/components/GuideCard";

export const dynamicParams = false;
export const generateStaticParams = () => getPosts().map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = getPost((await params).slug);
  if (!p) return {};
  const url = `/blog/${p.slug}/`;
  return {
    title: { absolute: p.metaTitle },
    description: p.metaDescription,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title: p.metaTitle,
      description: p.metaDescription,
      url,
      siteName: site.siteName,
      publishedTime: p.publishedDate,
      modifiedTime: p.lastReviewed,
    },
    twitter: { card: "summary", title: p.metaTitle, description: p.metaDescription },
  };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const p = getPost((await params).slug);
  if (!p) notFound();
  const path = `/blog/${p.slug}/`;
  const html = withHeadingIds(renderMarkdown(p.body));
  const contents = toc(p.body);
  const projects = (p.related?.projects || []).map(getProject).filter((x) => !!x);
  const areas = (p.related?.areas || []).map(getArea).filter((x) => !!x);
  const all = getPosts();
  const relatedPosts = [
    ...(p.related?.posts || []).map((s) => all.find((x) => x.slug === s)).filter((x) => !!x),
    ...all.filter((x) => x.slug !== p.slug && !(p.related?.posts || []).includes(x.slug)),
  ].slice(0, 4);

  return (
    <main className="container-x py-8">
      <Breadcrumbs items={[{ name: "Blog", href: "/blog/" }, { name: p.title, href: path }]} />
      <article className="mt-3 grid gap-10 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-wider text-gold-600">{p.category}</p>
          <h1 className="mt-1 text-3xl font-extrabold leading-tight text-navy sm:text-4xl">{p.title}</h1>
          <p className="mt-2 text-sm text-muted">
            Published {formatDate(p.publishedDate)} · Last reviewed <time dateTime={p.lastReviewed}>{formatDate(p.lastReviewed)}</time> · {readingMinutes(p)} min read
          </p>
          <p className="mt-1 text-sm text-muted">General information, not legal, tax or financial advice.</p>

          <div className="mt-6 rounded-xl bg-sand p-5">
            <h2 className="text-lg font-bold text-navy">The short answer</h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              {p.summary.map((s) => <li key={s} dangerouslySetInnerHTML={{ __html: renderInline(s) }} />)}
            </ul>
          </div>

          {contents.length > 3 && (
            <nav aria-label="On this page" className="mt-6 rounded-xl border border-sand-200 p-5">
              <p className="font-bold text-navy">On this page</p>
              <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm">
                {contents.map((c) => <li key={c.id}><a href={`#${c.id}`} className="text-navy underline underline-offset-2">{c.text}</a></li>)}
              </ol>
            </nav>
          )}

          <div className="prose-plain mt-8 text-charcoal/90" dangerouslySetInnerHTML={{ __html: html }} />

          <div className="mt-10"><Faq items={p.faqs} /></div>

          <section className="mt-10 text-sm text-muted">
            <h2 className="mb-2 text-base font-bold text-navy">Sources</h2>
            <ul className="list-disc space-y-1 pl-5">
              {p.sources.map((s) => <li key={s.url}><a className="underline" href={s.url} rel="noopener" target="_blank">{s.title}</a></li>)}
            </ul>
            <p className="mt-3">Rules change. This article reflects the position on {formatDate(p.lastReviewed)}. Check with a qualified adviser before you act.</p>
          </section>

          {relatedPosts.length > 0 && (
            <section className="mt-10">
              <h2 className="text-xl font-bold text-navy">Keep reading</h2>
              <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                {relatedPosts.map((r) => (
                  <li key={r.slug} className="card p-4">
                    <Link href={`/blog/${r.slug}/`} className="font-semibold text-navy underline-offset-2 hover:underline">{r.title}</Link>
                    <p className="mt-1 text-xs text-muted">{r.category}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <GuideCard from="blog" />
          {projects.length > 0 && (
            <div className="card p-5">
              <p className="font-bold text-navy">Projects mentioned</p>
              <ul className="mt-3 space-y-2">
                {projects.map((x) => <li key={x.slug}><Link href={`/projects/${x.slug}/`} className="font-semibold text-navy underline underline-offset-2">{x.name}</Link></li>)}
              </ul>
            </div>
          )}
          {areas.length > 0 && (
            <div className="card p-5">
              <p className="font-bold text-navy">Areas in this article</p>
              <ul className="mt-3 space-y-2">
                {areas.map((x) => <li key={x.slug}><Link href={`/areas/${x.slug}/`} className="font-semibold text-navy underline underline-offset-2">Off-plan in {x.name}</Link></li>)}
              </ul>
            </div>
          )}
          <div className="card p-5">
            <p className="font-bold text-navy">Browse by budget in rupees</p>
            <ul className="mt-3 space-y-2">
              {BUDGETS.map((b) => (
                <li key={b.slug}><Link href={`/budget/${b.slug}/`} className="font-semibold text-navy underline underline-offset-2">Dubai property {b.label.toLowerCase()}</Link></li>
              ))}
            </ul>
            <p className="mt-4"><Link href="/new-launches/" className="font-semibold text-navy underline underline-offset-2">New launches this month</Link></p>
          </div>
          <div className="card p-5">
            <p className="font-bold text-navy">Questions about buying from India?</p>
            <p className="mt-1 text-sm text-muted">Our advisors work with Indian buyers every week.</p>
            <div className="mt-3"><WhatsAppButton message={`Hi, I read "${p.title}" and have a question.`} label="Ask on WhatsApp" className="btn btn-wa w-full" context="blog" /></div>
          </div>
        </aside>
      </article>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: p.title,
          description: p.metaDescription,
          datePublished: p.publishedDate,
          dateModified: p.lastReviewed,
          articleSection: p.category,
          inLanguage: "en",
          author: { "@type": "Organization", name: site.siteName, url: site.siteUrl },
          publisher: { "@type": "Organization", name: site.siteName, logo: { "@type": "ImageObject", url: `${site.siteUrl}/brand/logo-brown.png` } },
          mainEntityOfPage: `${site.siteUrl}${path}`,
          citation: p.sources.map((s) => s.url),
        }}
      />
    </main>
  );
}
