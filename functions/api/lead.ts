/**
 * Cloudflare Pages Function: /api/lead (used when hosting on Cloudflare Pages).
 * Logic lives in src/lib/lead-handler.ts. Env vars: see .env.example.
 */
import { handleLead, type LeadEnv } from "../../src/lib/lead-handler";

export const onRequest = ({ request, env }: { request: Request; env: LeadEnv }) => handleLead(request, env);
