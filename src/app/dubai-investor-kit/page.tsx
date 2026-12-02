import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import EnquiryCard from "@/components/EnquiryCard";
import LeadForm from "@/components/LeadForm";
import GuideAgain from "@/components/GuideAgain";
import { GUIDE_TITLE } from "@/components/GuideOffer";
import { waDefaultMessage } from "@/lib/whatsapp";

const path = "/dubai-investor-kit/";

export const metadata: Metadata = {
  title: { absolute: "Free Dubai Real Estate Kit for Indian Investors (PDF)" },
  description:
    "A free 20-page guide for Indians buying Dubai property: eligibility, LRS and TCS, costs, rental yields by area, the Golden Visa, buying steps, legal protections and tax in India.",
  alternates: { canonical: path },
};

const CHAPTERS = [
  ["01", "Are you eligible?", "Who can buy in Dubai, freehold areas, and how you are allowed to pay from India."],
  ["02", "Why Dubai beats Gurgaon and Mumbai on returns", "Rental yields by area, transaction costs compared, zero tax in the UAE and the Golden Visa."],
  ["03", "Risks and costs you need to plan for", "Off-plan delivery risk, the full cost stack, resale liquidity, currency and managing from India."],
  ["04", "The buying process, step by step", "Ready and off-plan purchases side by side, financing, and buying without travelling."],
  ["05", "Legal protections (RERA/DLD)", "Escrow, developer rules and Oqood registration, in plain language."],
  ["06", "Tax you'll owe in India", "LRS and TCS, capital gains, rental income, the DTAA and Schedule FA."],
  ["07", "Repatriation and exit", "Selling in Dubai and bringing the money back to India."],
];

export default function InvestorKit() {
  return (
    <main className="container-x py-8">
      <Breadcrumbs items={[{ name: "Free investor guide", href: path }]} />
      <div className="mt-4 grid gap-10 lg:grid-cols-[minmax(0,1fr)_420px]">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-gold-600">Free PDF · 20 pages</p>
          <h1 className="mt-1 text-3xl font-extrabold leading-tight text-navy sm:text-4xl">{GUIDE_TITLE}</h1>
          <p className="mt-3 max-w-2xl text-lg leading-relaxed text-charcoal/90">
            Everything an Indian buyer needs before buying property in Dubai, in one guide: whether you can buy, how to send the money from India, what it really costs, where rental yields are strongest, how you are protected, and what you owe in tax back home.
          </p>

          <div className="mt-8 flex gap-4 overflow-x-auto pb-2">
            {[
              ["/images/guide/kit-cover.webp", "Cover"],
              ["/images/guide/kit-contents.webp", "Contents"],
              ["/images/guide/kit-page-eligibility.webp", "Chapter 1: Are you eligible?"],
              ["/images/guide/kit-page-tax.webp", "Chapter 6: Tax you'll owe in India"],
            ].map(([src, alt], i) => (
              <Image key={src} src={src} alt={`${GUIDE_TITLE}: ${alt}`} width={180} height={255} priority={i === 0}
                className="h-[255px] w-[180px] shrink-0 rounded-lg border border-sand-200 shadow-md" />
            ))}
          </div>

          <h2 className="mt-10 text-2xl font-bold text-navy">What&rsquo;s inside</h2>
          <ol className="mt-4 divide-y divide-sand-200 border-y border-sand-200">
            {CHAPTERS.map(([n, t, d]) => (
              <li key={n} className="flex gap-4 py-4">
                <span className="w-8 shrink-0 font-serif text-xl text-gold-600">{n}</span>
                <div><p className="font-semibold text-navy">{t}</p><p className="text-sm text-charcoal/80">{d}</p></div>
              </li>
            ))}
          </ol>

          <h2 className="mt-10 text-2xl font-bold text-navy">Who it&rsquo;s for</h2>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-charcoal/90">
            <li>Indians living in India who want to buy a home or investment in Dubai</li>
            <li>NRIs in the UAE, the Gulf or elsewhere comparing Dubai with property in India</li>
            <li>Families weighing the Golden Visa, rental income or a future move</li>
          </ul>
          <p className="mt-6 text-sm text-muted">
            General information, not legal, tax or financial advice. Prefer to read online first? Start with <Link href="/guides/buy-dubai-property-from-india/" className="underline">how to buy property in Dubai from India</Link> or our <Link href="/blog/" className="underline">guides for Indian buyers</Link>.
          </p>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start" id="get-the-guide">
          <GuideAgain />
          <EnquiryCard eyebrow="Free · instant download" title="Get the guide" sub="Name and mobile number. Your download link appears straight away.">
            <LeadForm variant="guide" waMessage={waDefaultMessage} submitLabel="Get the free guide" />
          </EnquiryCard>
        </aside>
      </div>
    </main>
  );
}
