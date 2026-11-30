import type { ReactNode } from "react";

/** Framed enquiry card: navy header (title, optional price, reassurance), white body with the form.
 *  A soft gold sheen travels round the border every few seconds to draw the eye without getting in the way. */
export default function EnquiryCard({ eyebrow, title, sub, children, className = "" }: {
  eyebrow?: string; title: ReactNode; sub?: ReactNode; children: ReactNode; className?: string;
}) {
  return (
    <div className={`lead-card rounded-2xl p-[2px] shadow-xl shadow-navy/10 ${className}`}>
      <div className="overflow-hidden rounded-[14px] bg-white">
        <div className="relative bg-navy px-5 pb-4 pt-5 text-white">
          {eyebrow && <p className="text-xs font-semibold text-gold">{eyebrow}</p>}
          <div className="mt-0.5 text-2xl font-extrabold leading-tight">{title}</div>
          {sub && <div className="mt-1 text-sm text-sand/80">{sub}</div>}
          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-sand/90">
            {["Reply within minutes", "RERA-licensed advisors", "No spam"].map((t) => (
              <li key={t} className="flex items-center gap-1.5"><span aria-hidden className="text-gold">✓</span>{t}</li>
            ))}
          </ul>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}
