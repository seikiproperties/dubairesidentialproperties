import Link from "next/link";
import news from "../../content/news.json";

type Item = { date: string; headline: string; source: string; url: string };

/** "Latest" news strip under the hero. Content lives in content/news.json and is refreshed daily.
 *  Items older than 45 days drop off automatically; the strip scrolls like a ticker and pauses on hover. */
export default function NewsTicker() {
  const cutoff = Date.now() - 45 * 864e5;
  const items = (news.items as Item[])
    .filter((n) => new Date(n.date).getTime() >= cutoff)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 14);
  if (!items.length) return null;
  const day = (d: string) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  const row = (copy: number) => (
    <ul className="flex shrink-0 gap-10 pr-10" aria-hidden={copy === 1 || undefined}>
      {items.map((n, i) => {
        const internal = n.url.startsWith("/");
        const body = (
          <>
            <span className="font-semibold text-gold">{day(n.date)}</span>
            <span className="text-white group-hover/item:underline">{n.headline}</span>
            <span className="text-sand/60">— {n.source}</span>
          </>
        );
        return (
          <li key={i} className="flex items-center">
            {internal ? (
              <Link href={n.url} tabIndex={copy === 1 ? -1 : undefined} className="group/item flex items-center gap-2">{body}</Link>
            ) : (
              <a href={n.url} target="_blank" rel="noopener nofollow" tabIndex={copy === 1 ? -1 : undefined} className="group/item flex items-center gap-2">{body}</a>
            )}
          </li>
        );
      })}
    </ul>
  );
  return (
    <section aria-label="Breaking Dubai launch news" className="news-strip relative flex items-stretch overflow-hidden border-y border-white/10 bg-navy-700 text-base sm:text-[17px]">
      <h2 className="relative z-10 flex shrink-0 items-center gap-2 bg-red-600 px-5 py-3 font-bold uppercase tracking-wide text-white">
        <span aria-hidden className="news-dot h-2 w-2 rounded-full bg-white" /> Breaking News
      </h2>
      <div className="relative min-w-0 flex-1 overflow-hidden py-3">
        <div className="news-track flex w-max">{row(0)}{row(1)}</div>
        <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-navy-700 to-transparent" />
        <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-navy-700 to-transparent" />
      </div>
    </section>
  );
}
