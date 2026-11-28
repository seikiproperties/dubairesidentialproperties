# Deploy on Vercel — step by step

> **Plan note:** Vercel's Hobby (free) plan is for non-commercial use only. A brokerage lead-generation site is commercial, so Vercel may pause the project. Upgrading the team to **Pro** removes that risk with no code changes. (Free alternative: Cloudflare Pages — see `docs/DEPLOY.md`.)

The same codebase builds for both hosts. On Vercel (`VERCEL=1` is set automatically) it runs as a normal Next.js app: every page is still pre-rendered, and the enquiry form posts to a serverless route at `/api/lead`.

## 0. Before you start
- Put the real details in `content/site.json`: legal entity, ORN, trade licence, office address, WhatsApp number (digits only, e.g. `971501234567`), phone, email, advisors.
- Code must be on GitHub (private repo), e.g. `dubairesidentialproperties`.

## 1. Import the project (new project — do NOT reuse the existing "website" project)
1. vercel.com → team **SeikiProperties** → **Add New… → Project**.
2. **Import Git Repository** → choose `dubairesidentialproperties` (if it's not listed: *Adjust GitHub App Permissions* → give Vercel access to the repo).
3. Project name: `dubairesidentialproperties`. Framework preset: **Next.js** (auto-detected). Root directory: `./`. Leave build/output settings on default.
4. Open **Environment Variables** and add (Production + Preview):

| Name | Value |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | `https://dubairesidentialproperties.com` |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Turnstile site key (step 3) |
| `NEXT_PUBLIC_GA4_ID` | `G-XXXXXXX` |
| `TURNSTILE_SECRET_KEY` | Turnstile secret key |
| `APPS_SCRIPT_URL` | Apps Script web-app URL (step 4) |
| `APPS_SCRIPT_TOKEN` | same value as the Apps Script `SHARED_TOKEN` |
| `ALLOWED_ORIGINS` | `https://dubairesidentialproperties.com,https://www.dubairesidentialproperties.com,https://dubairesidentialproperties.vercel.app` |

   You can add them later (Settings → Environment Variables) — then **redeploy**, because `NEXT_PUBLIC_*` values are baked in at build time.
5. **Deploy**. ~2 minutes. Open the `*.vercel.app` URL and check the site.
6. Settings → **Build and Deployment → Node.js Version**: 22.x (or 20.x).

## 2. Turnstile (spam protection — free, needs a Cloudflare account but not Cloudflare hosting)
dash.cloudflare.com → **Turnstile → Add widget** → hostnames `dubairesidentialproperties.com`, `www.dubairesidentialproperties.com`, `dubairesidentialproperties.vercel.app` → Managed → copy both keys into Vercel.

## 3. Google Sheet + email alerts
Follow the header of `apps-script/Code.gs` (Sheet → Extensions → Apps Script → paste → Script properties `SHARED_TOKEN` + `ALERT_EMAILS` → Deploy as Web app, *Execute as Me*, *Anyone*). Copy the `/exec` URL into `APPS_SCRIPT_URL`.

## 4. Test on the vercel.app URL
- Submit the form on a project page → row in the sheet + alert email; thank-you shows brochure + floor-plan downloads.
- If it fails: Vercel project → **Logs** (filter `/api/lead`).

## 5. Connect the domain (DNS stays at GoDaddy — email is untouched)
1. Vercel project → **Settings → Domains → Add** → `dubairesidentialproperties.com`. Choose "Add www and redirect to the root domain" when asked.
2. Vercel shows the exact records. Typically:
   - `A` record, name `@`, value `76.76.21.21`
   - `CNAME` record, name `www`, value `cname.vercel-dns.com`
   Use whatever values Vercel displays if they differ.
3. GoDaddy → **My Products → domain → DNS → Manage DNS**:
   - Delete any existing `A` record for `@` and `CNAME` for `www` (often GoDaddy "Parked" / forwarding). Turn off domain forwarding if on.
   - Add the two records above. **Do not touch MX / TXT (email) records.**
   - If DNS for this domain is managed in Zapmail instead, add the records there.
4. Back in Vercel, both domains turn green within minutes to a few hours; HTTPS is issued automatically.

## 6. Search Console + Analytics
- search.google.com/search-console → **URL prefix** property `https://dubairesidentialproperties.com/` → verify with the HTML tag or via GA4 → submit `sitemap.xml`.
- GA4 → Admin → Events → mark `form_submit` and `whatsapp_click` as key events.

## 7. Go-live checks
- [ ] Form → Sheet + email on the real domain
- [ ] Footer shows real legal name, ORN, trade licence, address
- [ ] Paste a project link into WhatsApp → preview card shows
- [ ] iPhone + Android check; PageSpeed Insights mobile ≥ 90
- [ ] `docs/PRE-LAUNCH-CHECKLIST.md`

## Updating the site
Commit to `main` on GitHub → Vercel rebuilds and goes live in ~2 minutes. Every other branch/PR gets its own preview URL. A failed build leaves the live version untouched.

## Hobby-plan limits worth knowing
100 GB bandwidth/month. Brochure PDFs count towards it (a 10 MB brochure × 1,000 downloads ≈ 10 GB). If you get close, link brochures to the developer's own PDF URL instead of a file in `private/brochures/`.
