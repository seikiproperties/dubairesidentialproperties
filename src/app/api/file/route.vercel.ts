/**
 * Vercel serverless route: GET /api/file/?f=&e=&s= — sends a brochure or floor-plan PDF from
 * private/brochures, only with a valid signed link from /api/lead. See src/lib/downloads.ts.
 * The file is streamed: Vercel caps non-streamed function responses at 4.5 MB.
 */
import { createReadStream } from "fs";
import { stat } from "fs/promises";
import path from "path";
import { Readable } from "stream";
import { DOWNLOAD_NAMES, downloadSecret, verifyFileLink } from "@/lib/downloads";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const q = new URL(request.url).searchParams;
  const file = q.get("f") || "";
  const ok = await verifyFileLink(file, Number(q.get("e")), q.get("s") || "", downloadSecret({ DOWNLOAD_SECRET: process.env.DOWNLOAD_SECRET, APPS_SCRIPT_TOKEN: process.env.APPS_SCRIPT_TOKEN, TURNSTILE_SECRET_KEY: process.env.TURNSTILE_SECRET_KEY }));
  if (!ok) {
    return new Response("This download link has expired. Fill in the form on dubairesidentialproperties.com again to get a new one.", { status: 403, headers: { "content-type": "text/plain; charset=utf-8" } });
  }
  try {
    const full = path.join(process.cwd(), "private", "brochures", file);
    const { size } = await stat(full);
    const body = Readable.toWeb(createReadStream(full)) as unknown as ReadableStream;
    return new Response(body, {
      headers: {
        "content-type": "application/pdf",
        "content-length": String(size),
        "content-disposition": `inline; filename="${DOWNLOAD_NAMES[file] ?? file}"`,
        "cache-control": "private, no-store",
        "x-robots-tag": "noindex",
      },
    });
  } catch {
    return new Response("File not found.", { status: 404 });
  }
}
