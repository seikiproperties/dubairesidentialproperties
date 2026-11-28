import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import LeadForm from "@/components/LeadForm";
import WhatsAppButton from "@/components/WhatsAppButton";
import { site, known, licenceDetails } from "@/lib/data";
import { waDefaultMessage } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Speak to a licensed Dubai off-plan advisor at Dubai Residential. WhatsApp, phone, email or the enquiry form.",
  alternates: { canonical: "/contact/" },
};

export default function Contact() {
  return (
    <main className="container-x py-8">
      <Breadcrumbs items={[{ name: "Contact", href: "/contact/" }]} />
      <h1 className="mt-3 text-3xl font-extrabold text-navy">Contact</h1>
      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        <div className="space-y-4">
          <p className="text-lg">The fastest way to reach us is WhatsApp. We reply during office hours, usually within the hour.</p>
          <WhatsAppButton message={waDefaultMessage} label="Message us on WhatsApp" context="contact" />
          <dl className="mt-6 space-y-3 text-sm">
            <div><dt className="font-bold text-navy">Phone</dt><dd><a href={`tel:${site.phone.replace(/\s/g, "")}`} className="underline">{site.phone}</a> (UAE, also WhatsApp)</dd>
              {site.phoneIndia && <dd><a href={`tel:${site.phoneIndia.replace(/\s/g, "")}`} className="underline">{site.phoneIndia}</a> (India, also WhatsApp)</dd>}</div>
            <div><dt className="font-bold text-navy">Email</dt><dd><a href={`mailto:${site.email}`} className="underline">{site.email}</a></dd></div>
            {known(site.officeAddress) && <div><dt className="font-bold text-navy">Office</dt><dd>{site.officeAddress}</dd></div>}
            <div><dt className="font-bold text-navy">Hours</dt><dd>{site.officeHours}</dd></div>
            {licenceDetails() && <div><dt className="font-bold text-navy">Licence</dt><dd>{licenceDetails()}</dd></div>}
          </dl>
        </div>
        <div className="card p-6">
          <LeadForm heading="Send an enquiry" waMessage={waDefaultMessage} submitLabel="Send enquiry" />
        </div>
      </div>
    </main>
  );
}
