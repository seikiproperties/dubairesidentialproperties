# Pre-launch checklist

## Replace placeholders (`content/site.json`)
- [ ] `legalEntityName`, `orn`, `tradeLicenceNo`, `officeAddress`
- [ ] `whatsappNumber` (digits only, with country code, e.g. `971501234567`), `phone`, `email`
- [ ] `advisors` — real names, roles, languages (named advisors are the trust signal)
- [ ] `inrPerAed` + `inrRateUpdated`
- [ ] `goldenVisaThresholdAED` — verify current rule

## Verify the researched project data (13 real projects, 9 communities, 4 developers — researched 7 Nov 2026)
- [ ] Check each project against the developer's current price list / sales team. Sources are in each file's `internalNotes` (never shown on the site)
- [ ] Fields marked "approximate" in `internalNotes` (some launch dates, map pins at community level) — correct where you have better data
- [ ] Set `"marketingAuthorised": true` only for projects where Seiki holds developer authorisation (all are `false` now → "Ask an advisor" CTA)
- [ ] Replace placeholder images with developer-approved renders, floor plans and brochures
- [ ] Review developer profiles (no ratings, no negatives; logos only with permission)

## Compliance (confirm with your RERA / legal contact)
- [ ] `marketingAuthorised` split (full CTA vs. "Ask an advisor") is acceptable
- [ ] RERA advertising permit (Trakheesi) requirements for project pages and ads
- [ ] Privacy policy (UAE PDPL + India DPDP), Terms, Disclaimer — remove the "Draft" banner in `src/components/LegalPage.tsx` once approved
- [ ] Home FAQ facts (LRS limit, Golden Visa, fees) — `src/lib/home-faq.ts`

## Tech
- [ ] All env vars set in Cloudflare (see `.env.example`), redeployed
- [ ] Test form end-to-end on the live domain (row in Sheet + email)
- [ ] Test WhatsApp links open the right number with pre-filled text
- [ ] Paste a project URL into WhatsApp — preview image shows
- [ ] Lighthouse mobile on live URL ≥ 90 (Performance, SEO, Accessibility)
- [ ] Test on a real iPhone and Android phone
- [ ] Search Console: sitemap submitted
