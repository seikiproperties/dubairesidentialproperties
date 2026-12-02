import Image from "next/image";
import Link from "next/link";
import { GUIDE_TITLE } from "./GuideOffer";

/** Sidebar card that leads to the free investor guide page. */
export default function GuideCard({ from }: { from: string }) {
  return (
    <Link href={`/dubai-investor-kit/?from=${from}`} className="card group flex gap-4 bg-navy p-4 text-white transition hover:shadow-lg">
      <Image src="/images/guide/kit-cover.webp" alt="" width={72} height={102} className="h-[102px] w-[72px] shrink-0 rounded shadow" />
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-gold">Free PDF guide</p>
        <p className="mt-1 font-bold leading-snug">{GUIDE_TITLE}</p>
        <p className="mt-1 text-sm text-gold underline-offset-2 group-hover:underline">Download free →</p>
      </div>
    </Link>
  );
}
