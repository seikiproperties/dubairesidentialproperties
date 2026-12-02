"use client";
import { usePathname } from "next/navigation";
import EnquiryCard from "./EnquiryCard";
import LeadForm from "./LeadForm";

/** Enquiry section shown above the footer on every page that doesn't already carry its own form
 *  (homepage, contact and project pages have theirs), so no page is without a way to enquire. */
export default function SiteEnquiry({ waMessage }: { waMessage: string }) {
  const path = (usePathname() || "/").replace(/\/?$/, "/");
  if (path === "/" || path === "/contact/" || path === "/dubai-investor-kit/" || /^\/projects\/[^/]+\/$/.test(path)) return null;
  return (
    <section id="enquire" aria-labelledby="site-enquiry-h" className="scroll-mt-24 bg-sand/60 py-12">
      <div className="container-x grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_420px]">
        <div>
          <h2 id="site-enquiry-h" className="text-3xl font-extrabold leading-tight text-navy">Looking at Dubai launches?</h2>
          <p className="mt-3 max-w-xl text-lg text-charcoal/85">Tell us your budget and timeline. An advisor sends you the latest price lists, floor plans and payment plans for launches that fit.</p>
          <ul className="mt-5 space-y-2 text-charcoal/85">
            {["Prices in rupees, dirhams or dollars", "Help paying from India, step by step", "Launch price lists as soon as they're released"].map((t) => (
              <li key={t} className="flex gap-2"><span aria-hidden className="font-bold text-gold">✓</span>{t}</li>
            ))}
          </ul>
        </div>
        <EnquiryCard eyebrow="Free · no obligation" title="Request price lists" sub="Takes about 20 seconds.">
          <LeadForm compact waMessage={waMessage} submitLabel="Send me price lists" />
        </EnquiryCard>
      </div>
    </section>
  );
}
