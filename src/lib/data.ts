import "server-only";
import fs from "fs";
import path from "path";
import type { Area, Developer, Project, ProjectSummary, SiteConfig } from "./types";
import { handoverText, isPending, planText, priceText, sizeText } from "./format";
import siteJson from "../../content/site.json";

const CONTENT = path.join(process.cwd(), "content");

function readDir<T>(dir: string): T[] {
  const full = path.join(CONTENT, dir);
  return fs
    .readdirSync(full)
    .filter((f) => f.endsWith(".json"))
    .map((f) => JSON.parse(fs.readFileSync(path.join(full, f), "utf8")) as T);
}

let _projects: Project[] | null = null;
let _areas: Area[] | null = null;
let _devs: Developer[] | null = null;

export const site = siteJson as SiteConfig;

/** True when a site.json value is filled in (not empty and not a PLACEHOLDER). Unfilled values are never shown. */
export const known = (v?: string) => !!v && !/placeholder/i.test(v);

/** "RERA ORN … · Trade licence … · office", using only the details that are filled in. */
export function licenceDetails(): string {
  return [
    known(site.legalEntityName) && site.legalEntityName,
    known(site.orn) && `RERA ORN ${site.orn}`,
    known(site.tradeLicenceNo) && `Trade licence ${site.tradeLicenceNo}`,
    known(site.officeAddress) && site.officeAddress,
  ].filter(Boolean).join(" · ");
}

export function getProjects(): Project[] {
  if (!_projects) {
    _projects = readDir<Project>("projects").sort((a, b) => b.launchDate.localeCompare(a.launchDate));
  }
  return _projects;
}
export function getAreas(): Area[] {
  if (!_areas) _areas = readDir<Area>("areas").sort((a, b) => a.name.localeCompare(b.name));
  return _areas;
}
export function getDevelopers(): Developer[] {
  if (!_devs) _devs = readDir<Developer>("developers").sort((a, b) => a.name.localeCompare(b.name));
  return _devs;
}

export const getProject = (slug: string) => getProjects().find((p) => p.slug === slug);
export const getArea = (slug: string) => getAreas().find((a) => a.slug === slug);
export const getDeveloper = (slug: string) => getDevelopers().find((d) => d.slug === slug);

export const areaName = (slug: string) => getArea(slug)?.name ?? slug;
export const developerName = (slug: string) => getDeveloper(slug)?.name ?? slug;

/** Cards use a small 720px variant ({name}-card.webp) when one exists. */
function cardImage(hero: string): string {
  const card = hero.replace(/-1\.webp$/, "-card.webp");
  return card !== hero && fs.existsSync(path.join(process.cwd(), "public", card)) ? card : hero;
}

export function toSummary(p: Project): ProjectSummary {
  return {
    name: p.name,
    slug: p.slug,
    developer: p.developer,
    developerName: developerName(p.developer),
    area: p.area,
    areaName: areaName(p.area),
    status: p.status,
    launchDate: p.launchDate,
    handover: handoverText(p),
    handoverYear: isPending(p, "handover") ? 0 : p.expectedCompletion.year,
    handoverSort: isPending(p, "handover") ? 99999 : p.expectedCompletion.year * 10 + p.expectedCompletion.quarter,
    startingPriceAED: p.startingPriceAED,
    priceRangeAED: p.priceRangeAED,
    priceLabel: priceText(p),
    sizeLabel: sizeText(p),
    unitTypes: p.unitTypes,
    sizeRangeSqft: p.sizeRangeSqft,
    planLabel: planText(p),
    hasPostHandover: p.paymentPlan.postHandoverPct > 0,
    tags: p.tags,
    hero: cardImage(p.media.hero),
    imageNote: p.media.imageNote,
    location: p.location,
    sample: p.sample,
  };
}

export const summaries = () => getProjects().map(toSummary);

/** Build-time "today" — the site is rebuilt on each content change. */
export const buildDate = () => new Date();

export function launchesThisMonth(): number {
  const now = buildDate();
  const key = now.toISOString().slice(0, 7);
  return getProjects().filter((p) => p.launchDate.slice(0, 7) === key).length;
}

export function newThisWeek(): Project[] {
  const cutoff = buildDate().getTime() - 14 * 864e5; // 14-day window so the rail is never empty between weekly updates
  const recent = getProjects().filter(
    (p) => p.status === "now-selling" && new Date(p.launchDate).getTime() >= cutoff
  );
  return recent.length >= 3 ? recent : getProjects().filter((p) => p.status === "now-selling").slice(0, 8);
}

export function similarProjects(p: Project, n = 3): Project[] {
  const others = getProjects().filter((x) => x.slug !== p.slug && x.status !== "sold-out");
  const sameArea = others.filter((x) => x.area === p.area);
  const near = others
    .filter((x) => x.area !== p.area)
    .sort((a, b) => Math.abs(a.startingPriceAED - p.startingPriceAED) - Math.abs(b.startingPriceAED - p.startingPriceAED));
  return [...sameArea, ...near].slice(0, n);
}
