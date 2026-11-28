import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";
import { licenceDetails } from "@/lib/data";

export const metadata: Metadata = { title: "Terms of Use", alternates: { canonical: "/terms/" } };

export default function Terms() {
  return (
    <LegalPage title="Terms of use" href="/terms/" updated="7 November 2026">
      <p>These terms govern your use of dubairesidentialproperties.com (&ldquo;Dubai Residential&rdquo;, &ldquo;we&rdquo;){licenceDetails() ? ` — ${licenceDetails()}` : ""}.</p>
      <h2>Information only</h2>
      <p>Content on this site is general information about off-plan residential projects. It is not an offer, a contract, or financial, legal or tax advice. Prices, availability, payment plans, specifications and handover dates are set by developers and can change without notice. The sale and purchase agreement issued by the developer is the only binding document.</p>
      <h2>Our role</h2>
      <p>We act as a licensed real estate broker. We are not the developer and do not guarantee construction, completion dates, rental income or capital growth.</p>
      <h2>Images and materials</h2>
      <p>Renders, floor plans and brochures belong to their respective developers and are shown with permission. Images may be artist&rsquo;s impressions. You may not copy or republish them.</p>
      <h2>Acceptable use</h2>
      <p>Do not submit false information, attempt to disrupt the site, or scrape content in bulk.</p>
      <h2>Liability</h2>
      <p>To the extent permitted by law, we are not liable for decisions made on the basis of information on this site without verifying it against the developer&rsquo;s official documents.</p>
      <h2>Governing law</h2>
      <p>These terms are governed by the laws of the Emirate of Dubai and the federal laws of the UAE. The courts of Dubai have jurisdiction.</p>
    </LegalPage>
  );
}
