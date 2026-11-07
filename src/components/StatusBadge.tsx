import { STATUS_LABEL } from "@/lib/format";
import type { ProjectStatus } from "@/lib/types";

const STYLE: Record<ProjectStatus, string> = {
  "launching-soon": "bg-gold text-navy",
  "now-selling": "bg-navy text-white",
  "sold-out": "bg-white text-charcoal border border-charcoal/20",
};

export default function StatusBadge({ status }: { status: ProjectStatus }) {
  return <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-bold ${STYLE[status]}`}>{STATUS_LABEL[status]}</span>;
}
