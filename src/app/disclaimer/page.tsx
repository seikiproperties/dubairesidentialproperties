import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";
import { site } from "@/lib/data";

export const metadata: Metadata = { title: "Disclaimer", alternates: { canonical: "/disclaimer/" } };

export default function Disclaimer() {
  return (
    <LegalPage title="Disclaimer" href="/disclaimer/" updated="7 November 2026">
      <ul>
        <li><strong>Prices</strong> are &ldquo;starting from&rdquo;, subject to availability, and based on the developer&rsquo;s latest price list available to us on the last-updated date shown on each project.</li>
        <li><strong>Payment plans and handover dates</strong> are as published by the developer and may change. Check the sale and purchase agreement.</li>
        <li><strong>INR amounts</strong> are approximate, converted at ₹{site.inrPerAed} per AED (updated {site.inrRateUpdated}). Your bank&rsquo;s rate will differ.</li>
        <li><strong>No guaranteed returns.</strong> Property values and rents can go down as well as up. Nothing here is a projection or promise of yield or appreciation.</li>
        <li><strong>Golden Visa</strong> eligibility depends on rules set by UAE authorities, which change. The threshold shown (AED {site.goldenVisaThresholdAED.toLocaleString("en-US")}) is for guidance; we confirm eligibility per purchase.</li>
        <li><strong>Projects marked &ldquo;Sample&rdquo;</strong> are fictional and shown for demonstration only.</li>
        <li><strong>Not advice.</strong> Indian residents should take advice from a chartered accountant on LRS, TCS and Indian tax treatment before remitting funds.</li>
        <li>Some projects listed are shown for information only; for these, we can advise on the area but may not be authorised to market the specific project.</li>
      </ul>
      <p>Operated by {site.operator} — {site.legalEntityName}, RERA ORN {site.orn}, trade licence {site.tradeLicenceNo}, {site.officeAddress}.</p>
    </LegalPage>
  );
}
