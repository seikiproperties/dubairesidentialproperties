# Deploy & connect services (all free tiers)

## 1. GitHub
Push this repo to a private GitHub repository.

## 2. Cloudflare Pages
1. Cloudflare dashboard → **Workers & Pages → Create → Pages → Connect to Git** → pick the repo.
2. Build settings: Framework preset **None** · Build command `npm run build` · Output directory `out` · Environment variable `NODE_VERSION = 22`.
3. **Settings → Variables and Secrets** (Production *and* Preview): add every variable in `.env.example`.
   - `NEXT_PUBLIC_*` are plain variables (they're baked into the build — redeploy after changing).
   - `TURNSTILE_SECRET_KEY`, `APPS_SCRIPT_URL`, `APPS_SCRIPT_TOKEN` as **Secrets**.
4. The `functions/` folder is picked up automatically → `/api/lead`.

## 3. Domain (GoDaddy)
Recommended: move nameservers to Cloudflare (free, faster, needed for apex domain + `www`).
1. Cloudflare → **Add a site** → `dubairesidentialproperties.com` → Free plan. Cloudflare copies existing DNS records — **check MX/TXT records for email (Zapmail/Google) are carried over.**
2. GoDaddy → Domain → **Nameservers → Change → I'll use my own** → paste the two Cloudflare nameservers.
3. Pages project → **Custom domains** → add `dubairesidentialproperties.com` and `www.dubairesidentialproperties.com`.
4. Add a Redirect Rule `www.*` → apex (Rules → Redirect Rules → "Redirect from WWW to root" template).

Alternative (keep DNS at GoDaddy/Zapmail): add `CNAME www → <project>.pages.dev` there, and use GoDaddy forwarding for the apex to `https://www...`. Nameserver move is cleaner.

## 4. Turnstile
Cloudflare → **Turnstile → Add widget** → domain `dubairesidentialproperties.com` (add `<project>.pages.dev` for previews) → Managed. Copy site key → `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, secret → `TURNSTILE_SECRET_KEY`.

## 5. Google Sheet + email alerts
Follow the header of `apps-script/Code.gs`. Generate a token with `openssl rand -hex 24` and put the same value in the Apps Script property `SHARED_TOKEN` and Cloudflare secret `APPS_SCRIPT_TOKEN`.

Test: submit the form on the live site → row appears in the "Leads" tab and an alert email arrives.

## 6. Analytics
- GA4: create property → Web stream → copy `G-…` into `NEXT_PUBLIC_GA4_ID`. Mark `form_submit` and `whatsapp_click` as **key events** (Admin → Events).
- Search Console: add domain property (DNS TXT via Cloudflare, one click) → submit `https://dubairesidentialproperties.com/sitemap.xml`.
- Meta Pixel / LinkedIn Insight: only set the env vars if you run ads there.
