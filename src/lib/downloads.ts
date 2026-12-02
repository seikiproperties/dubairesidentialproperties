/**
 * Brochure and floor-plan PDFs are not public files. They live in private/brochures and are
 * only handed out after the lead form: /api/lead replies with a signed link that works for
 * 24 hours, and /api/file checks the signature before sending the file.
 * Uses Web Crypto only, so it runs on Vercel and Cloudflare alike.
 */
import downloads from "../generated/downloads.json";

export const LINK_HOURS = 24;

type Files = { brochure?: string; floorPlans?: string };
const map = downloads as Record<string, Files>;

export function downloadSecret(env: { DOWNLOAD_SECRET?: string; APPS_SCRIPT_TOKEN?: string; TURNSTILE_SECRET_KEY?: string }) {
  return env.DOWNLOAD_SECRET || env.APPS_SCRIPT_TOKEN || env.TURNSTILE_SECRET_KEY || "";
}

async function hmac(secret: string, data: string) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(data));
  return Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 40);
}

async function link(file: string | undefined, secret: string) {
  if (!file) return undefined;
  if (/^https?:\/\//.test(file)) return file; // the developer's own public link
  if (!secret) return undefined;
  const exp = Math.floor(Date.now() / 1000) + LINK_HOURS * 3600;
  return `/api/file/?f=${encodeURIComponent(file)}&e=${exp}&s=${await hmac(secret, `${file}|${exp}`)}`;
}

/** The free investor guide (private/brochures/GUIDE_FILE), handed out after any valid lead. */
export const GUIDE_FILE = "dubai-real-estate-kit-for-indian-investors.pdf";
export const guideLink = (secret: string) => link(GUIDE_FILE, secret);

/** Friendly download names for files that have one. */
export const DOWNLOAD_NAMES: Record<string, string> = {
  [GUIDE_FILE]: "Dubai_Real_Estate_Kit_for_Indian_Investors_Dubai_Residential_Properties.pdf",
};

/** Links for one project, or nothing if the project has no files or isn't authorised. */
export async function downloadLinks(slug: string, secret: string) {
  const files = map[slug];
  if (!files) return {};
  return { brochureUrl: await link(files.brochure, secret), floorPlanUrl: await link(files.floorPlans, secret) };
}

export async function verifyFileLink(file: string, exp: number, sig: string, secret: string) {
  if (!secret || !file || !/^[a-z0-9-]+\.pdf$/.test(file) || !(exp > Date.now() / 1000)) return false;
  const expected = await hmac(secret, `${file}|${exp}`);
  if (expected.length !== sig.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ sig.charCodeAt(i);
  return diff === 0;
}
