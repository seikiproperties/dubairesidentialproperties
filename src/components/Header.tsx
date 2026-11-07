import Link from "next/link";
import ShortlistLink from "./ShortlistLink";
import MobileNav from "./MobileNav";

export const NAV = [
  { href: "/off-plan-projects/", label: "All launches" },
  { href: "/areas/", label: "Areas" },
  { href: "/developers/", label: "Developers" },
  { href: "/about/", label: "About" },
  { href: "/contact/", label: "Contact" },
];

export function Wordmark({ light = false }: { light?: boolean }) {
  return (
    <span className="flex flex-col leading-none">
      <span className={`text-[0.95rem] sm:text-lg font-extrabold tracking-tight ${light ? "text-white" : "text-navy"}`}>
        Dubai Residential Properties
      </span>
      <span className={`mt-1 text-[11px] font-semibold uppercase tracking-[0.14em] ${light ? "text-sand/70" : "text-gold-600"}`}>
        by Seiki Properties
      </span>
    </span>
  );
}

export default function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-sand-200 bg-white/95 backdrop-blur">
      <div className="container-x flex h-16 items-center justify-between gap-4">
        <Link href="/"><Wordmark /></Link>
        <nav aria-label="Main" className="hidden items-center gap-6 lg:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="text-sm font-semibold text-navy hover:text-gold-600">{n.label}</Link>
          ))}
        </nav>
        <div className="flex shrink-0 items-center gap-1">
          <ShortlistLink />
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
