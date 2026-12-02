import Link from "next/link";
import ShortlistLink from "./ShortlistLink";
import MobileNav from "./MobileNav";

export const NAV = [
  { href: "/new-launches/", label: "New launches" },
  { href: "/off-plan-projects/", label: "All projects" },
  { href: "/areas/", label: "Areas" },
  { href: "/developers/", label: "Developers" },
  { href: "/blog/", label: "Guides" },
  { href: "/about/", label: "About" },
  { href: "/contact/", label: "Contact" },
];

/** Logo: brown version on light backgrounds, white version on dark ones. Source files in public/brand. */
export function Wordmark({ light = false, className = "h-12" }: { light?: boolean; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={light ? "/brand/logo-white.png" : "/brand/logo-brown.png"}
      alt="Dubai Residential"
      width={720}
      height={404}
      className={`${className} w-auto`}
    />
  );
}

export default function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-sand-200 bg-white/95 backdrop-blur">
      <div className="container-x flex h-[76px] items-center justify-between gap-4">
        <Link href="/" aria-label="Dubai Residential home" className="shrink-0"><Wordmark className="h-12 sm:h-14" /></Link>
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
