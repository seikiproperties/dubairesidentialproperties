import Breadcrumbs from "./Breadcrumbs";

export default function LegalPage({ title, href, updated, children }: { title: string; href: string; updated: string; children: React.ReactNode }) {
  return (
    <main className="container-x max-w-3xl py-8">
      <Breadcrumbs items={[{ name: title, href }]} />
      <h1 className="mt-3 text-3xl font-extrabold text-navy">{title}</h1>
      <p className="mt-1 text-sm text-muted">Last updated {updated}</p>
      <p className="mt-4 rounded-lg bg-gold/15 p-3 text-sm font-semibold">Draft — to be reviewed by Seiki Properties&rsquo; legal/compliance adviser before launch.</p>
      <div className="prose-plain mt-6">{children}</div>
    </main>
  );
}
