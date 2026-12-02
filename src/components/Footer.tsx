import Link from "next/link";
import { getAreas, getDevelopers, licenceDetails, site } from "@/lib/data";
import { Wordmark } from "./Header";
import { BUDGETS } from "@/lib/budgets";

export default function Footer() {
  const areas = getAreas();
  const devs = getDevelopers();
  return (
    <footer className="mt-16 bg-navy text-sand/85">
      <div className="container-x grid gap-10 py-12 md:grid-cols-4">
        <div>
          <Wordmark light className="h-16" />
          <p className="mt-4 text-sm leading-relaxed">Every new Dubai launch, in one place. Prices, payment plans and handover dates — updated every week.</p>
        </div>
        <FooterCol title="Projects by area" links={areas.map((a) => ({ href: `/areas/${a.slug}/`, label: `Off-plan in ${a.name}` }))} />
        <FooterCol title="Projects by developer" links={devs.map((d) => ({ href: `/developers/${d.slug}/`, label: d.name }))} />
        <FooterCol
          title="Company"
          links={[
            { href: "/new-launches/", label: "New launches" },
            { href: "/off-plan-projects/", label: "All projects" },
            ...BUDGETS.map((b) => ({ href: `/budget/${b.slug}/`, label: `Dubai property ${b.label.toLowerCase()}` })),
            { href: "/guides/buy-dubai-property-from-india/", label: "Buying from India: guide" },
            { href: "/blog/", label: "Blog: guides for Indian buyers" },
            { href: "/dubai-investor-kit/", label: "Free investor guide (PDF)" },
            { href: "/about/", label: "About" },
            { href: "/contact/", label: "Contact" },
            { href: "/privacy/", label: "Privacy policy" },
            { href: "/terms/", label: "Terms of use" },
            { href: "/disclaimer/", label: "Disclaimer" },
          ]}
        />
      </div>
      <div className="border-t border-white/10">
        <div className="container-x py-6 text-xs leading-relaxed text-sand/70 space-y-2">
          {licenceDetails() && <p>{licenceDetails()}</p>}
          <p>
            Information on this site is provided for general guidance. Prices are &ldquo;starting from&rdquo; and subject to availability; payment plans and handover dates are set by developers and may change. Nothing on this site is financial, legal or tax advice or a guarantee of returns. See the <Link href="/disclaimer/" className="underline">disclaimer</Link>.
          </p>
          <p>© {new Date().getFullYear()} {site.operator}. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <div>
      <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-white">{title}</h2>
      <ul className="space-y-2 text-sm">
        {links.map((l) => (
          <li key={l.href}><Link href={l.href} className="hover:text-white hover:underline">{l.label}</Link></li>
        ))}
      </ul>
    </div>
  );
}
