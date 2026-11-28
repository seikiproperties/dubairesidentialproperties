import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";
import { known, site } from "@/lib/data";

export const metadata: Metadata = { title: "Privacy Policy", alternates: { canonical: "/privacy/" } };

export default function Privacy() {
  return (
    <LegalPage title="Privacy policy" href="/privacy/" updated="7 November 2026">
      <p>This policy explains how Dubai Residential (&ldquo;we&rdquo;) collects and uses personal data through dubairesidentialproperties.com. It is written to meet the UAE Federal Decree-Law No. 45 of 2021 on the Protection of Personal Data (PDPL) and, for users in India, the Digital Personal Data Protection Act, 2023 (DPDP Act).</p>
      <h2>Data we collect</h2>
      <ul>
        <li>Details you submit: name, mobile number, whether it is on WhatsApp, email, budget, purchase timeline, preferred areas.</li>
        <li>Context of your enquiry: the project and page you enquired from, campaign (UTM) parameters, referring website and time of submission.</li>
        <li>Usage data through Google Analytics and, where enabled, the Meta Pixel and LinkedIn Insight Tag: pages viewed, device and approximate location.</li>
        <li>Shortlisted projects are stored only in your browser (local storage) and are not sent to us.</li>
      </ul>
      <h2>Why we use it (purpose and legal basis)</h2>
      <ul>
        <li>To respond to your enquiry and send price lists, floor plans and brochures you request — based on your request and consent.</li>
        <li>To send launch alerts, only if you opt in. You can withdraw consent at any time.</li>
        <li>To understand how the site is used and measure advertising — based on our legitimate interest or your consent where required.</li>
        <li>To meet our legal obligations as a licensed broker, including anti-money-laundering (KYC) checks when you proceed with a purchase.</li>
      </ul>
      <h2>Who we share it with</h2>
      <ul>
        <li>The developer of a project you choose to reserve, to process your booking.</li>
        <li>Service providers who process data for us: Cloudflare (hosting and spam protection), Google (Sheets, email, analytics), Meta and LinkedIn (advertising measurement, if enabled).</li>
        <li>Authorities, where required by law.</li>
      </ul>
      <p>We do not sell your personal data. Some providers store data outside the UAE and India; we rely on their contractual safeguards for these transfers.</p>
      <h2>How long we keep it</h2>
      <p>Enquiry data is kept for up to 24 months after your last contact, unless you become a client, in which case transaction records are kept as required by UAE law.</p>
      <h2>Your rights</h2>
      <p>You can ask to access, correct, or delete your data, withdraw consent, or object to processing. Under the DPDP Act you may also nominate another person to exercise your rights and raise a grievance with us. Contact our grievance/data protection contact at <a href={`mailto:${site.email}`}>{site.email}</a>. We respond within 30 days.</p>
      <h2>Cookies</h2>
      <p>We use analytics and advertising cookies only from the providers listed above. You can block them in your browser settings.</p>
      <h2>Contact</h2>
      <p>Dubai Residential{known(site.officeAddress) ? `, ${site.officeAddress}` : ""}. Email: {site.email}. WhatsApp: {site.phone}.</p>
    </LegalPage>
  );
}
