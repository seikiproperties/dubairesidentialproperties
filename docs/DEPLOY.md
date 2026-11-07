# Deploy guide — step by step (all free tiers)

Total time: ~60–90 min of clicking, plus up to 24 h waiting for the domain to switch.

## 0. Before you start
- Fill in the real details in `content/site.json`: legal entity, ORN, trade licence, office address, WhatsApp number (digits only, e.g. `971501234567`), phone, email, advisor names.
- Accounts you need: GitHub, Cloudflare (free), Google (for Sheet + Analytics), GoDaddy login.

## 1. Put the code on GitHub
1. github.com → **New repository** → name `dubairesidentialproperties` → **Private** → do **not** add a README → Create.
2. Push this project to it (or ask Claude Code to push).

## 2. Create the Cloudflare Pages project
1. dash.cloudflare.com → sign up / log in.
2. **Workers & Pages → Create → Pages** tab → **Connect to Git**. (If you only see Workers, use the "Looking to deploy Pages? Get started" link.)
3. Authorise GitHub → choose the repo → **Begin setup**.
4. Build settings:
   - Framework preset: **None**
   - Build command: `npm run build`
   - Build output directory: `out`
   - Environment variable: `NODE_VERSION` = `22`
5. **Save and Deploy**. Wait ~2–3 min. You get a URL like `dubairesidentialproperties.pages.dev` — open it and check the site.

## 3. Turnstile (spam protection)
1. Cloudflare dashboard → **Turnstile → Add widget**.
2. Name: `DRP forms`. Hostnames: `dubairesidentialproperties.com`, `www.dubairesidentialproperties.com`, `<your-project>.pages.dev`.
3. Mode: **Managed** → Create. Copy the **Site key** and **Secret key**.

## 4. Google Sheet + email alerts
1. Google Sheets → new sheet named `DRP Leads`.
2. **Extensions → Apps Script** → delete the sample code → paste all of `apps-script/Code.gs` → Save.
3. **Project Settings (gear) → Script properties → Add**:
   - `SHARED_TOKEN` = a long random string (40+ characters; use a password generator). Keep it — you'll reuse it.
   - `ALERT_EMAILS` = team emails, comma-separated.
4. **Deploy → New deployment** → type **Web app** → Execute as **Me** → Who has access **Anyone** → Deploy → authorise with your Google account.
5. Copy the **Web app URL** (ends in `/exec`).

## 5. Google Analytics 4
1. analytics.google.com → Admin → **Create property** → Web → enter the domain.
2. Copy the Measurement ID (`G-XXXXXXX`).

## 6. Add the keys to Cloudflare
Pages project → **Settings → Variables and Secrets** → add to **Production** (and **Preview**):

| Name | Type | Value |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Text | `https://dubairesidentialproperties.com` |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Text | Turnstile site key |
| `NEXT_PUBLIC_GA4_ID` | Text | `G-XXXXXXX` |
| `TURNSTILE_SECRET_KEY` | Secret | Turnstile secret key |
| `APPS_SCRIPT_URL` | Secret | Apps Script web app URL |
| `APPS_SCRIPT_TOKEN` | Secret | same value as `SHARED_TOKEN` |
| `ALLOWED_ORIGINS` | Text | `https://dubairesidentialproperties.com,https://www.dubairesidentialproperties.com,https://<your-project>.pages.dev` |

Optional: `NEXT_PUBLIC_META_PIXEL_ID`, `NEXT_PUBLIC_LINKEDIN_PARTNER_ID`, `NEXT_PUBLIC_LINKEDIN_CONVERSION_ID`.

Then **Deployments → latest → Retry deployment** (the `NEXT_PUBLIC_*` values are baked in at build time).

## 7. Test on the pages.dev URL
- Submit the form on a project page → a row appears in the sheet and an alert email arrives.
- Tap the WhatsApp button → opens your number with the pre-filled message.
- If the form fails: Pages project → Deployments → **Functions** logs.

## 8. Connect the domain (GoDaddy → Cloudflare)
1. Cloudflare → **Add a domain** → `dubairesidentialproperties.com` → **Free** plan.
2. Review the imported DNS records. **Make sure every email record is there** (MX, SPF `TXT`, DKIM, DMARC — e.g. from Zapmail/Google). Add any that are missing before continuing.
3. Cloudflare shows two nameservers — copy them.
4. GoDaddy → **My Products → domain → DNS → Nameservers → Change nameservers → I'll use my own nameservers** → paste both → Save.
5. Wait for Cloudflare's "domain is active" email (minutes to 24 h).

## 9. Attach the domain to the site
1. Pages project → **Custom domains → Set up a custom domain** → `dubairesidentialproperties.com` → Activate.
2. Repeat for `www.dubairesidentialproperties.com`.
3. SSL is issued automatically (a few minutes).
4. Redirect www to the main domain: domain → **Rules → Redirect Rules → Create rule → template "Redirect from WWW to Root"** → Deploy.

## 10. Google Search Console
1. search.google.com/search-console → **Add property → Domain** → `dubairesidentialproperties.com` → verify (Cloudflare can add the TXT record for you).
2. **Sitemaps** → submit `sitemap.xml`.
3. GA4 → Admin → Events → mark `form_submit` and `whatsapp_click` as **key events**.

## 11. Go-live checks
- [ ] Form → Sheet + email works on the real domain
- [ ] Footer shows real legal name, ORN, trade licence, address
- [ ] Paste a project link into WhatsApp → preview card shows
- [ ] Test on an iPhone and an Android phone
- [ ] PageSpeed Insights (pagespeed.web.dev), mobile ≥ 90
- [ ] Items in `docs/PRE-LAUNCH-CHECKLIST.md`

## Updating the site later
Edit or add files on GitHub (see `docs/HOW-TO-PUBLISH-A-NEW-LAUNCH.md`) → commit to `main` → Cloudflare rebuilds automatically in ~2 minutes. A failed build leaves the previous version live.
