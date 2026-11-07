import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import WhatsAppButton from "@/components/WhatsAppButton";
import { site } from "@/lib/data";
import { waDefaultMessage } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "About Us",
  description: "Dubai Residential Properties is operated by Seiki Properties, a RERA-licensed Dubai brokerage specialising in off-plan residential launches.",
  alternates: { canonical: "/about/" },
};

export default function About() {
  return (
    <main className="container-x max-w-3xl py-8">
      <Breadcrumbs items={[{ name: "About", href: "/about/" }]} />
      <h1 className="mt-3 text-3xl font-extrabold text-navy">About Dubai Residential Properties</h1>
      <div className="prose-plain mt-6 text-charcoal/90">
        <p>Dubai Residential Properties tracks off-plan residential launches across Dubai and presents them the same way: starting price, payment plan, handover date, unit sizes and location. The aim is simple — let you shortlist in minutes, then get the full price list on WhatsApp.</p>
        <p>The site is operated by <strong>{site.operator}</strong>, a brokerage licensed by the Dubai Land Department and RERA. Purchases are completed with the developer through {site.operator}; we handle reservation, KYC, the sale and purchase agreement and Oqood registration.</p>
        <h2>How we work</h2>
        <ul>
          <li>Data is updated weekly from developer price lists and launch announcements. Every project shows its last-updated date.</li>
          <li>We do not publish guaranteed returns or rate developers. We give you the facts and the documents, and you decide.</li>
          <li>Most of our clients are investors from India and the Indian diaspora in the Gulf, UK, US and Singapore. Our advisors speak English and Hindi.</li>
        </ul>
        <h2>Your advisors</h2>
        <ul>{site.advisors.map((a, i) => <li key={i}><strong>{a.name}</strong> — {a.role} ({a.languages.join(", ")})</li>)}</ul>
        <h2>Licence details</h2>
        <ul>
          <li>Legal entity: {site.legalEntityName}</li>
          <li>RERA ORN: {site.orn}</li>
          <li>Trade licence: {site.tradeLicenceNo}</li>
          <li>Office: {site.officeAddress}</li>
        </ul>
      </div>
      <div className="mt-6"><WhatsAppButton message={waDefaultMessage} label="Talk to an advisor" context="about" /></div>
    </main>
  );
}
