/**
 * Vercel serverless route: GET /api/file/?f=&e=&s= — sends a brochure or floor-plan PDF from
 * private/brochures, only with a valid signed link from /api/lead. See src/lib/downloads.ts.
 */
import { readFile } from "fs/promises";
import path from "path";
import { downloadSecret, verifyFileLink } from "@/lib/downloads";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const q = new URL(request.url).searchParams;
  const file = q.get("f") || "";
  const ok = await verifyFileLink(file, Number(q.get("e")), q.get("s") || "", downloadSecret({ DOWNLOAD_SECRET: process.env.DOWNLOAD_SECRET, APPS_SCRIPT_TOKEN: process.env.APPS_SCRIPT_TOKEN, TURNSTILE_SECRET_KEY: process.env.TURNSTILE_SECRET_KEY }));
  if (!ok) {
    return new Response("This download link has expired. Fill in the form on the project page again to get a new one.", { status: 403, headers: { "content-type": "text/plain; charset=utf-8" } });
  }
  try {
    const buf = await readFile(path.join(process.cwd(), "private", "brochures", file));
    return new Response(new Uint8Array(buf), {
      headers: {
        "content-type": "application/pdf",
        "content-disposition": `inline; filename="${file}"`,
        "cache-control": "private, no-store",
        "x-robots-tag": "noindex",
      },
    });
  } catch {
    return new Response("File not found.", { status: 404 });
  }
}
