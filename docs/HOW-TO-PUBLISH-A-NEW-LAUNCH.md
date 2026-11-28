# How to publish a new launch (one page)

**Time:** ~20 minutes per project. **You need:** developer price list, brochure, renders, floor plans, and written permission to market (if any).

## 1. Check permission first
- Do we have the developer's marketing authorisation (and the RERA permit / Trakheesi number for ads)?
  - **Yes** → `"marketingAuthorised": true` — full CTAs, brochure download, floor plans after the form.
  - **No** → `"marketingAuthorised": false` — factual info only; CTA becomes "Ask an advisor about {Area}". **Do not upload renders or brochures without permission.**

## 2. Prepare images
- Hero + gallery: landscape, **1600 px wide, WebP, under 200 KB each**. Use [squoosh.app](https://squoosh.app) (free) → WebP, quality 75.
- Floor plans: WebP, 1200 px wide.
- Name them `{slug}-1.webp` … `{slug}-5.webp` (image 1 is the hero) and put them in `public/images/projects/`.
- Also save a small card version of image 1: 720 px wide, under 70 KB, named `{slug}-card.webp`.
- Brochure PDF → `private/brochures/{slug}-brochure.pdf`, floor plans → `private/brochures/{slug}-floor-plans.pdf`, and in the JSON keep `"brochurePdf": "/brochures/{slug}-brochure.pdf"`. Files in `private/` are **never public**: a visitor only gets a download link after sending the form, and the link stops working after 24 hours. (Or paste the developer's own PDF link into `brochurePdf` / `floorPlanPdf` — that link is still only shown after the form, but anyone who has it can share it.)
- Set `media.credit`, e.g. "Images and brochures © Emaar Properties, used with permission."
- Never use stock "handshake/keys" photos or AI-generated buildings.

## 3. Create the project file
1. Copy `docs/project-template.json` to `content/projects/{slug}.json`.
   - `slug` = lowercase-with-dashes, same as the file name (e.g. `marina-heights-2`).
2. Fill every field. Key rules:
   - `startingPriceAED` = lowest price on the price list; `priceRangeAED` = `[lowest, highest]`.
   - `paymentPlan` percentages **must add up to 100**.
   - `expectedCompletion` = developer's published quarter and year.
   - `highlights` max 3 short, factual bullets. `amenities` max 10.
   - `status`: `launching-soon`, `now-selling` or `sold-out`.
   - `developer` and `area` must match a file in `content/developers/` and `content/areas/` (add one first if it's new).
   - `lastUpdated` = today (YYYY-MM-DD). Update it every time you change prices.
   - `reraProjectNo` and `internalNotes` are never shown on the site.
3. Language: "Starting from, subject to availability". **No** "guaranteed returns", "risk-free", fixed ROI, or negatives about developers.

## 4. Publish
- **On GitHub (no code tools needed):** open the repo → `content/projects` → *Add file → Upload files* (or *Create new file* and paste). Upload images to `public/images/projects`. Commit to `main`.
- Cloudflare Pages rebuilds automatically in ~2 minutes. If the build fails, open the failed deployment log — the content checker tells you exactly which field is wrong.
- (Phase 2: the same is done through the `/admin` form with no GitHub needed.)

## 5. After it's live
- Open the page on your phone. Check price, payment plan, handover, images.
- Paste the URL into WhatsApp to check the preview card.
- Request indexing in Google Search Console (URL Inspection → Request indexing).

## Weekly
- Update prices/status for changed projects (and `lastUpdated`).
- Update `inrPerAed` and `inrRateUpdated` in `content/site.json`.
- **Never delete** a sold-out project — set `"status": "sold-out"`. The page stays live and shows similar launches.
