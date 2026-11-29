// Runs before every build. Fails the build with a clear message if a content file is wrong.
import fs from "fs";
import path from "path";
const C = path.join(process.cwd(), "content");
const load = (d) => fs.readdirSync(path.join(C, d)).filter((f) => f.endsWith(".json")).map((f) => {
  try { return { f: `${d}/${f}`, ...JSON.parse(fs.readFileSync(path.join(C, d, f), "utf8")) }; }
  catch (e) { fail(`${d}/${f}: invalid JSON — ${e.message}`); return null; }
}).filter(Boolean);
const errors = [];
function fail(m) { errors.push(m); }

const areas = load("areas"), devs = load("developers"), projects = load("projects");
const areaSlugs = new Set(areas.map((a) => a.slug)), devSlugs = new Set(devs.map((d) => d.slug));
const STATUS = ["launching-soon", "now-selling", "sold-out"];
const UNITS = ["studio", "1br", "2br", "3br", "4br", "5br", "townhouse", "villa"];
const TAGS = ["featured", "new", "fast-moving", "waterfront", "branded-residence", "golden-visa-eligible"];
const slugOk = (s) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(s);

for (const x of [...areas, ...devs, ...projects]) {
  if (!slugOk(x.slug)) fail(`${x.f}: slug "${x.slug}" must be lowercase-with-dashes`);
  if (`${x.slug}.json` !== path.basename(x.f)) fail(`${x.f}: file name must match slug ("${x.slug}.json")`);
}
const seen = new Set();
for (const a of areas) if (a.hero?.startsWith("/") && !fs.existsSync(path.join(process.cwd(), "public", a.hero))) fail(`${a.f}: file not found: public${a.hero}`);
for (const p of projects) {
  const e = (m) => fail(`${p.f}: ${m}`);
  if (seen.has(p.slug)) e("duplicate slug"); seen.add(p.slug);
  for (const k of ["name", "developer", "area", "status", "launchDate", "startingPriceAED", "description", "lastUpdated"]) if (p[k] === undefined || p[k] === "") e(`missing "${k}"`);
  if (!devSlugs.has(p.developer)) e(`developer "${p.developer}" not found in content/developers`);
  if (!areaSlugs.has(p.area)) e(`area "${p.area}" not found in content/areas`);
  if (!STATUS.includes(p.status)) e(`status must be one of ${STATUS.join(", ")}`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(p.launchDate || "")) e("launchDate must be YYYY-MM-DD");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(p.lastUpdated || "")) e("lastUpdated must be YYYY-MM-DD");
  const ec = p.expectedCompletion || {};
  if (![1, 2, 3, 4].includes(ec.quarter) || !(ec.year >= 2024 && ec.year <= 2040)) e("expectedCompletion needs quarter 1–4 and a year");
  if (!Array.isArray(p.priceRangeAED) || p.priceRangeAED.length !== 2 || p.priceRangeAED[0] > p.priceRangeAED[1]) e("priceRangeAED must be [min, max]");
  if (p.startingPriceAED !== p.priceRangeAED?.[0]) e("startingPriceAED should equal priceRangeAED[0]");
  if (!Array.isArray(p.unitTypes) || !p.unitTypes.length || p.unitTypes.some((u) => !UNITS.includes(u))) e(`unitTypes must use ${UNITS.join(", ")}`);
  const pp = p.paymentPlan || {};
  const sum = (pp.downPct || 0) + (pp.constructionPct || 0) + (pp.onHandoverPct || 0) + (pp.postHandoverPct || 0);
  if (sum !== 100) e(`paymentPlan percentages add up to ${sum}, must be 100`);
  const PENDING = ["price", "plan", "handover", "sizes"];
  if ((p.pending || []).some((x) => !PENDING.includes(x))) e(`pending may only list ${PENDING.join(", ")}`);
  if (!(p.pending || []).includes("sizes") && !(p.sizeRangeSqft?.[0] > 0)) e("sizeRangeSqft must be [min, max] (or add \"sizes\" to pending)");
  if (pp.postHandoverPct > 0 && !(pp.postHandoverMonths > 0)) e("postHandoverMonths required when postHandoverPct > 0");
  if ((p.highlights || []).length > 3) e("max 3 highlights");
  if ((p.amenities || []).length > 10) e("max 10 amenities");
  const words = (p.description || "").split(/\s+/).filter(Boolean).length;
  if (words < 100 || words > 350) e(`description is ${words} words (aim for 150–300)`);
  if ((p.tags || []).some((t) => !TAGS.includes(t))) e(`tags must be from ${TAGS.join(", ")}`);
  if (typeof p.marketingAuthorised !== "boolean") e("marketingAuthorised must be true or false");
  if (!p.location || typeof p.location.lat !== "number" || typeof p.location.lng !== "number") e("location needs numeric lat and lng");
  for (const img of [p.media?.hero, ...(p.media?.gallery || []), ...(p.media?.floorPlans || [])].filter(Boolean)) {
    if (img.startsWith("/") && !fs.existsSync(path.join(process.cwd(), "public", img))) e(`file not found: public${img}`);
  }
  // PDFs are private: "/brochures/x.pdf" means private/brochures/x.pdf, released only after the form.
  for (const pdf of [p.media?.brochurePdf, p.media?.floorPlanPdf].filter(Boolean)) {
    if (pdf.startsWith("/") && !/^\/brochures\/[a-z0-9-]+\.pdf$/.test(pdf)) e(`PDF paths must look like /brochures/${p.slug}-brochure.pdf (got ${pdf})`);
    else if (pdf.startsWith("/") && !fs.existsSync(path.join(process.cwd(), "private", pdf))) e(`file not found: private${pdf}`);
  }
}

// Which PDFs the lead form may hand out, per project (read by src/lib/downloads.ts).
const downloads = {};
for (const p of projects) {
  if (!p.marketingAuthorised || p.status === "sold-out") continue;
  const ref = (v) => (!v ? undefined : v.startsWith("/") ? path.basename(v) : v);
  const files = { brochure: ref(p.media?.brochurePdf), floorPlans: ref(p.media?.floorPlanPdf) };
  if (files.brochure || files.floorPlans) downloads[p.slug] = files;
}
const outFile = path.join(process.cwd(), "src", "generated", "downloads.json");
fs.mkdirSync(path.dirname(outFile), { recursive: true });
const next = JSON.stringify(downloads, null, 2) + "\n";
if (!fs.existsSync(outFile) || fs.readFileSync(outFile, "utf8") !== next) fs.writeFileSync(outFile, next);
if (errors.length) {
  console.error(`\n✖ Content check failed (${errors.length}):\n  - ` + errors.join("\n  - ") + "\n");
  process.exit(1);
}
console.log(`✓ Content OK — ${projects.length} projects, ${areas.length} areas, ${devs.length} developers`);
