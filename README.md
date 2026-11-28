# dubairesidentialproperties.com

Off-plan launch hub for Dubai, operated by Seiki Properties. Next.js (static export) + Tailwind, hosted free on Cloudflare Pages. No database, no paid services: content lives in JSON files in this repo.

## Quick start
```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # validates content, then builds static site to ./out
npm run preview      # serves ./out with the /api/lead function (Cloudflare wrangler) on :8788
```
Copy `.env.example` → `.env.local` for local keys (all optional locally; without `APPS_SCRIPT_URL` the form succeeds but leads are only logged).

## Add a project
Full team guide: **[docs/HOW-TO-PUBLISH-A-NEW-LAUNCH.md](docs/HOW-TO-PUBLISH-A-NEW-LAUNCH.md)**. Short version:
1. Copy `docs/project-template.json` → `content/projects/{slug}.json` and fill it in.
2. Put images in `public/images/projects/` (WebP, < 200 KB) and the brochure in `private/brochures/` (served only after the lead form, via a 24-hour signed link).
3. `npm run validate` (or just push — the build runs the same check and fails with a readable message).
4. Commit to `main` → Cloudflare rebuilds in ~2 min.

Areas: `content/areas/{slug}.json` · Developers: `content/developers/{slug}.json` · Site settings (WhatsApp number, licence details, INR rate, Golden Visa threshold): `content/site.json`.

## Structure
```
content/            projects, areas, developers (JSON) + site.json
src/app/            routes (home, /off-plan-projects, /projects/[slug], /areas, /developers, legal, sitemap, robots, OG images)
src/components/     UI (ProjectCard, ProjectExplorer filters, LeadForm, MapView, …)
src/lib/            data loading, formatting, analytics, WhatsApp helpers
functions/api/lead  Cloudflare Pages Function (wraps src/lib/lead-handler.ts)
src/app/api/lead    Vercel serverless route (route.vercel.ts, wraps the same handler)
apps-script/Code.gs Google Apps Script: append to Sheet + email alert
scripts/            content validator, placeholder image generator
docs/               deploy guide, publishing guide, pre-launch checklist
public/_headers     Cloudflare headers (OG image content-type, caching, security)
```

## Lead flow
Form (5 fields + hidden project/page/UTM/referrer/timestamp) → Turnstile → `POST /api/lead` (Pages Function) → Apps Script → row in Google Sheet + instant email → thank-you state with brochure + WhatsApp. Floor plans unblur after submit (authorised projects only).

GA4 events: `form_submit`, `whatsapp_click`, `brochure_download`, `shortlist_add` (+ `search`). `compare_open` is wired in `src/lib/analytics.ts` for Phase 2.

## Compliance rules built in
- `marketingAuthorised: false` → no brochure, floor plans stay locked, CTA "Ask an advisor about {Area}".
- Operator disclosure (entity, ORN, trade licence, address) in every footer — from `content/site.json`.
- "Starting from, subject to availability" + last-updated date on every project.
- Sold-out projects stay live with similar launches.
- `reraProjectNo` / `internalNotes` are never rendered.

## Deploy
- **Vercel:** [docs/DEPLOY-VERCEL.md](docs/DEPLOY-VERCEL.md) — normal Next.js build; form handled by `src/app/api/lead/route.vercel.ts`.
- **Cloudflare Pages:** [docs/DEPLOY.md](docs/DEPLOY.md) — static export to `out/`; form handled by `functions/api/lead.ts`.
- Both use the same logic in `src/lib/lead-handler.ts`. `next.config.ts` switches mode on the `VERCEL` env var (or `DEPLOY_TARGET=vercel` locally).
- Then work through [docs/PRE-LAUNCH-CHECKLIST.md](docs/PRE-LAUNCH-CHECKLIST.md).

## Phase 2 (not built yet)
Decap CMS at `/admin`, compare page, payment-plan & cost calculators, curated collection + bedroom/handover/budget landing pages, insights hub, Launch Alerts form (the Pages Function and Apps Script already accept `type: "alert"`, `preferredAreas`, `consent`).
