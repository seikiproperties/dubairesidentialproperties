import JsonLd from "./JsonLd";

export default function Faq({ items, title = "Frequently asked questions" }: { items: { q: string; a: string }[]; title?: string }) {
  return (
    <section aria-labelledby="faq-h">
      <h2 id="faq-h" className="text-2xl font-bold text-navy mb-4">{title}</h2>
      <div className="divide-y divide-sand-200 border-y border-sand-200">
        {items.map((f) => (
          <details key={f.q} className="group py-4">
            <summary className="flex items-start justify-between gap-4 font-semibold text-navy">
              <span>{f.q}</span>
              <span className="faq-icon text-gold text-2xl leading-none transition-transform" aria-hidden>+</span>
            </summary>
            <p className="mt-3 text-charcoal/85 leading-relaxed">{f.a}</p>
          </details>
        ))}
      </div>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
        }}
      />
    </section>
  );
}
