/**
 * Cloudflare Pages Function: /api/file (only used when hosting on Cloudflare Pages).
 * Cloudflare can't keep files private inside the site, so upload private/brochures/* to an
 * R2 bucket and bind it to this project as BROCHURES. Without the binding, downloads return 404.
 */
import { downloadSecret, verifyFileLink } from "../../src/lib/downloads";

interface Env { DOWNLOAD_SECRET?: string; APPS_SCRIPT_TOKEN?: string; TURNSTILE_SECRET_KEY?: string; BROCHURES?: { get(key: string): Promise<{ body: ReadableStream } | null> } }

export const onRequest = async ({ request, env }: { request: Request; env: Env }) => {
  const q = new URL(request.url).searchParams;
  const file = q.get("f") || "";
  if (!(await verifyFileLink(file, Number(q.get("e")), q.get("s") || "", downloadSecret(env)))) {
    return new Response("This download link has expired. Fill in the form on dubairesidentialproperties.com again to get a new one.", { status: 403 });
  }
  const obj = env.BROCHURES ? await env.BROCHURES.get(file) : null;
  if (!obj) return new Response("File not found.", { status: 404 });
  return new Response(obj.body, { headers: { "content-type": "application/pdf", "cache-control": "private, no-store", "x-robots-tag": "noindex" } });
};
