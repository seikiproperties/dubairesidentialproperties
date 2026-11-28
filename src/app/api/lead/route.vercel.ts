/**
 * Vercel serverless route: POST /api/lead (only compiled when building on Vercel —
 * see pageExtensions in next.config.ts). Logic lives in src/lib/lead-handler.ts.
 */
import { handleLead } from "@/lib/lead-handler";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  return handleLead(request, {
    DOWNLOAD_SECRET: process.env.DOWNLOAD_SECRET,
    TURNSTILE_SECRET_KEY: process.env.TURNSTILE_SECRET_KEY,
    APPS_SCRIPT_URL: process.env.APPS_SCRIPT_URL,
    APPS_SCRIPT_TOKEN: process.env.APPS_SCRIPT_TOKEN,
    ALLOWED_ORIGINS: process.env.ALLOWED_ORIGINS,
  });
}
