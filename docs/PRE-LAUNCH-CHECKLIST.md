# Pre-launch checklist

## Replace placeholders (`content/site.json`)
- [ ] `legalEntityName`, `orn`, `tradeLicenceNo`, `officeAddress`
- [ ] `whatsappNumber` (digits only, with country code, e.g. `971501234567`), `phone`, `email`
- [ ] `advisors` — real names, roles, languages (named advisors are the trust signal)
- [ ] `inrPerAed` + `inrRateUpdated`
- [ ] `goldenVisaThresholdAED` — verify current rule

## Replace sample data
- [ ] Delete the 15 `"sample": true` projects in `content/projects/` and their images in `public/images/projects/` (keep `floorplan-*.svg` only if still used)
- [ ] Replace the 6 sample developers in `content/developers/` with real, verified profiles (no ratings, no negatives; logos only with permission)
- [ ] Review the 6 area write-ups in `content/areas/` and replace placeholder area images with your own photography / licensed images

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
