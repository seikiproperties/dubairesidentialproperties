import { ImageResponse } from "next/og";
import { readFileSync } from "fs";
import path from "path";
import { getArea, getDeveloper, getProject, getProjects } from "@/lib/data";
import { aedShort, handoverText, isPending, planText, STATUS_LABEL, unitTypesLabel } from "@/lib/format";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Project summary";
export const dynamicParams = false;

export function generateStaticParams() {
  return getProjects().map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProject(slug)!;
  const dev = getDeveloper(p.developer)?.name ?? "";
  const area = getArea(p.area)?.name ?? "";
  const logo = `data:image/png;base64,${readFileSync(path.join(process.cwd(), "public/brand/logo-white.png")).toString("base64")}`;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "linear-gradient(135deg,#0F1E33 0%,#1B2C45 70%,#3a3a3a 100%)", color: "white", padding: 64, fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logo} width={160} height={90} alt="" />
          <div style={{ display: "flex", background: "#B8935A", borderRadius: 999, padding: "8px 20px", fontSize: 24, fontWeight: 700 }}>{STATUS_LABEL[p.status]}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 72, fontWeight: 800, lineHeight: 1.05 }}>{p.name}</div>
          <div style={{ display: "flex", fontSize: 32, marginTop: 12, color: "#F4EFE6" }}>{`${dev} · ${area}`}</div>
        </div>
        <div style={{ display: "flex", gap: 48, fontSize: 30 }}>
          <div style={{ display: "flex", flexDirection: "column" }}><span style={{ color: "#B8935A", fontSize: 22 }}>{isPending(p, "price") ? "PRICE" : "FROM"}</span><span style={{ fontWeight: 800 }}>{isPending(p, "price") ? "At launch" : `AED ${aedShort(p.startingPriceAED)}`}</span></div>
          <div style={{ display: "flex", flexDirection: "column" }}><span style={{ color: "#B8935A", fontSize: 22 }}>UNITS</span><span>{unitTypesLabel(p.unitTypes)}</span></div>
          <div style={{ display: "flex", flexDirection: "column" }}><span style={{ color: "#B8935A", fontSize: 22 }}>PLAN</span><span>{planText(p).replace(" · post-handover", " PHPP")}</span></div>
          <div style={{ display: "flex", flexDirection: "column" }}><span style={{ color: "#B8935A", fontSize: 22 }}>HANDOVER</span><span>{handoverText(p)}</span></div>
        </div>
      </div>
    ),
    size
  );
}
