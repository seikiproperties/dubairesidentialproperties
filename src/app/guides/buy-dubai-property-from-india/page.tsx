import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/lib/data";
import { formatDate, inrCr } from "@/lib/format";
import { BUDGETS } from "@/lib/budgets";
import Breadcrumbs from "@/components/Breadcrumbs";
import Faq from "@/components/Faq";
import JsonLd from "@/components/JsonLd";
import WhatsAppButton from "@/components/WhatsAppButton";
import GuideCard from "@/components/GuideCard";

const UPDATED = "2026-11-30";
const path = "/guides/buy-dubai-property-from-india/";

export const metadata: Metadata = {
  title: { absolute: "How to Buy Property in Dubai from India (2026): LRS, TCS & Steps" },
  description:
    "A plain-English guide for Indians buying Dubai property: how to send money under LRS, the 20% TCS above ₹10 lakh, Dubai fees, tax filing in India, the Golden Visa and the steps from booking to handover.",
  alternates: { canonical: path },
};

const faqs = [
  {
    q: "Can an Indian resident buy property in Dubai?",
    a: "Yes. The RBI allows resident individuals to send money under the Liberalised Remittance Scheme (LRS) to buy property outside India. Dubai allows foreigners, including Indians, to buy freehold property in designated areas.",
  },
  {
    q: "How much money can I send from India to buy Dubai property?",
    a: "Up to USD 250,000 per person in each financial year (April to March) under LRS. Family members who are co-owners of the property can each send money under their own limit.",
  },
  {
    q: "How much TCS will I pay when sending money for Dubai property?",
    a: "Your bank collects tax at source (TCS) of 20% on the amount above ₹10 lakh in a financial year. The ₹10 lakh threshold is shared across all your LRS remittances that year. TCS is not an extra cost: you can adjust it against your income tax or claim it back when you file your return.",
  },
  {
    q: "Do I need to declare Dubai property in my income tax return?",
    a: "Yes, if you are tax-resident in India. Foreign assets, including property, must be reported in Schedule FA of your return every year, even if the property earns no income. Rent from the property is also taxable in India. Ask your chartered accountant how this applies to you.",
  },
  {
    q: "Does buying Dubai property get me a Golden Visa?",
    a: `Property worth AED 2 million or more (about ${inrCr(2_000_000)}) can qualify you for a long-term UAE residence visa. Rules for off-plan and mortgaged homes have changed over time, so confirm with the Dubai Land Department before you rely on it.`,
  },
];

export default function Guide() {
  return (
    <main className="container-x py-8">
      <Breadcrumbs items={[{ name: "Buying Dubai property from India", href: path }]} />
      <article className="mt-3 grid gap-10 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="max-w-3xl">
          <h1 className="text-3xl font-extrabold leading-tight text-navy sm:text-4xl">How to buy property in Dubai from India</h1>
          <p className="mt-2 text-sm text-muted">Updated {formatDate(UPDATED)}. General information, not tax or legal advice.</p>

          <div className="mt-6 rounded-xl bg-sand p-5">
            <h2 className="text-lg font-bold text-navy">The short answer</h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              <li>You can send up to <strong>USD 250,000 per person each year</strong> from India to buy property abroad, under the RBI&rsquo;s Liberalised Remittance Scheme (LRS).</li>
              <li>Your bank collects <strong>20% tax (TCS)</strong> on whatever you send above <strong>₹10 lakh</strong> in a year. You get it back as a credit against your income tax.</li>
              <li>In Dubai you pay the <strong>4% Dubai Land Department fee</strong> on top of the price, usually at booking.</li>
              <li>Off-plan homes are paid in stages, which makes them easier to fit inside the yearly limit.</li>
              <li>Back in India, you must <strong>declare the property in your income tax return</strong> every year.</li>
            </ul>
          </div>

          <div className="prose-plain mt-8 text-charcoal/90">
            <h2>1. Sending the money: the LRS route</h2>
            <p>
              The RBI lets every resident individual, including minors, send up to USD 250,000 each financial year (April to March) under the Liberalised Remittance Scheme, and buying property outside India is one of the allowed uses.
            </p>
            <ul>
              <li><strong>One bank branch.</strong> You pick one branch of an authorised bank and send all your LRS payments through it.</li>
              <li><strong>PAN and Form A2.</strong> Your PAN is mandatory, and the bank will ask you to fill in Form A2 for each transfer.</li>
              <li><strong>Account age.</strong> For investments such as property, banks expect you to have held the account with them for at least a year.</li>
              <li><strong>Family co-owners.</strong> If your spouse or other relatives are co-owners of the property, each of them can send money under their own USD 250,000 limit.</li>
            </ul>
            <p>Pay only into the bank account named in your sale agreement. For off-plan homes in Dubai this is the project&rsquo;s escrow account, which the developer cannot use freely.</p>

            <h2>2. TCS: the 20% your bank collects</h2>
            <p>
              Tax collected at source (TCS) applies once your LRS transfers in a financial year cross ₹10 lakh. For property, the rate is 20% on the amount above ₹10 lakh. The ₹10 lakh is counted across all your LRS transfers that year, including travel and gifts.
            </p>
            <p>
              <strong>Example:</strong> you pay ₹60 lakh towards a Dubai home in one financial year. TCS is 20% of ₹50 lakh, which is ₹10 lakh, collected by your bank on top of the transfer.
            </p>
            <p>
              TCS is not a final tax. It shows up in your Form 26AS, and you can set it against your income tax for the year or claim a refund when you file your return. It does tie up cash until then, so plan for it.
            </p>

            <h2>3. Why off-plan works well for Indian buyers</h2>
            <p>
              Off-plan homes are paid in instalments over the construction period, usually three to five years, with a balance at handover. That spreads your payments across several financial years, which helps you stay within the USD 250,000 yearly limit and reduces how much TCS is locked up at any one time. Each project page on this site shows its payment plan.
            </p>

            <h2>4. Costs in Dubai</h2>
            <ul>
              <li><strong>Dubai Land Department fee:</strong> 4% of the price, plus a small admin fee. For off-plan homes it is usually paid at booking, when the sale is registered (this registration is called Oqood).</li>
              <li><strong>Service charges:</strong> a yearly fee for maintaining the building or community, set per square foot.</li>
              <li><strong>No personal income tax</strong> in the UAE on rent earned by individuals.</li>
            </ul>

            <h2>5. Tax back in India</h2>
            <ul>
              <li><strong>Declare it every year.</strong> If you are tax-resident in India, foreign property must be reported in Schedule FA of your income tax return, even when it earns nothing. Missing it can attract a penalty of ₹10 lakh under the Black Money Act.</li>
              <li><strong>Rent is taxable in India</strong> for residents, even though the UAE does not tax it.</li>
              <li><strong>Selling later</strong> can create capital gains tax in India. Keep every payment receipt and bank advice.</li>
            </ul>
            <p>Resident Indians usually pay from their own funds. If you are thinking of a UAE mortgage, check the foreign exchange rules with your bank or a FEMA adviser first.</p>

            <h2>6. The Golden Visa</h2>
            <p>
              The UAE offers long-term residence to property investors whose property is worth AED 2 million or more, about {inrCr(2_000_000)} at today&rsquo;s rate. It lets you live in the UAE without an employer sponsor and sponsor your family. Whether an off-plan home counts, and at what stage of payment, has changed over time, so confirm with the Dubai Land Department before you buy for this reason.
            </p>

            <h2>7. Step by step, from shortlist to keys</h2>
            <ol className="mb-4 list-decimal space-y-2 pl-5">
              <li><strong>Shortlist</strong> projects by budget, area and payment plan.</li>
              <li><strong>Reserve</strong> your unit with a booking deposit, or an EOI (expression of interest) before a launch.</li>
              <li><strong>Sign the sale and purchase agreement (SPA)</strong> with the developer. Read the payment schedule and handover date carefully.</li>
              <li><strong>Register the purchase</strong> with the Dubai Land Department (Oqood) and pay the 4% fee.</li>
              <li><strong>Pay the instalments</strong> from your designated Indian bank under LRS, into the project escrow account.</li>
              <li><strong>Handover:</strong> pay the balance, inspect the home, and receive your title deed.</li>
            </ol>
          </div>

          <div className="mt-10"><Faq items={faqs} /></div>

          <section className="mt-10 text-sm text-muted">
            <h2 className="mb-2 text-base font-bold text-navy">Sources</h2>
            <ul className="list-disc space-y-1 pl-5">
              <li><a className="underline" href="https://www.rbi.org.in/commonman/english/scripts/FAQs.aspx?Id=1834" rel="noopener" target="_blank">RBI: Liberalised Remittance Scheme FAQs</a></li>
              <li><a className="underline" href="https://www.rbi.org.in/Scripts/BS_ViewMasDirections.aspx?id=10192" rel="noopener" target="_blank">RBI Master Direction: Liberalised Remittance Scheme</a></li>
              <li><a className="underline" href="https://www.rbi.org.in/commonman/english/scripts/FAQs.aspx?Id=1855" rel="noopener" target="_blank">RBI: Purchase of immovable property outside India</a></li>
              <li><a className="underline" href="https://www.indiabudget.gov.in/" rel="noopener" target="_blank">Union Budget 2026-27 (TCS changes)</a></li>
              <li><a className="underline" href="https://u.ae/en/information-and-services/visa-and-emirates-id/residence-visas/golden-visa" rel="noopener" target="_blank">UAE Government: Golden visa</a></li>
            </ul>
            <p className="mt-3">Rules change. This guide reflects the position on {formatDate(UPDATED)}. Speak to your chartered accountant before you remit.</p>
          </section>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <GuideCard from="india-guide" />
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
            <p className="font-bold text-navy">Questions about paying from India?</p>
            <p className="mt-1 text-sm text-muted">Our advisors work with Indian buyers every week.</p>
            <div className="mt-3"><WhatsAppButton message="Hi, I'd like help buying Dubai property from India." label="Ask on WhatsApp" className="btn btn-wa w-full" context="guide-india" /></div>
          </div>
        </aside>
      </article>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: "How to buy property in Dubai from India",
          dateModified: UPDATED,
          datePublished: UPDATED,
          author: { "@type": "Organization", name: site.siteName },
          publisher: { "@type": "Organization", name: site.siteName, logo: { "@type": "ImageObject", url: `${site.siteUrl}/brand/logo-brown.png` } },
          mainEntityOfPage: `${site.siteUrl}${path}`,
        }}
      />
    </main>
  );
}
