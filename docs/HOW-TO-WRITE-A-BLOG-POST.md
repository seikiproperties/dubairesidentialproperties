# How to write a blog post

Blog posts live at `/blog/<slug>/`. Each post is one file: `content/blog/<slug>.json`. The index page, sitemap entry, Article/FAQ/breadcrumb structured data, "On this page" box and related links are all generated from it. No code changes are needed to add a post.

## Quickest way

1. Write a draft as Markdown with a JSON header (format below) anywhere outside the repo.
2. `node scripts/blog-md-to-json.mjs path/to/draft.md` writes `content/blog/<slug>.json`.
3. `npm run validate`, then `npm run build`.

Draft format:

```
<!--post
{
  "slug": "lowercase-with-dashes",
  "title": "H1 shown on the page",
  "metaTitle": "Max 60 characters, includes the main search phrase",
  "metaDescription": "110–155 characters. Says what the reader gets.",
  "category": "Costs & fees | Visas & residency | Tax & compliance | Buying guides | Finance | Areas | Legal | Market",
  "publishedDate": "YYYY-MM-DD",
  "lastReviewed": "YYYY-MM-DD",
  "summary": ["3–6 bullets for 'The short answer'. **bold** allowed."],
  "faqs": [{ "q": "Question people search", "a": "Direct 2–4 sentence answer." }],
  "sources": [{ "title": "Publisher: page title", "url": "https://..." }],
  "related": { "projects": ["project-slug"], "areas": ["area-slug"], "posts": ["post-slug"] }
}
-->
## First section heading

Body in Markdown. Use ## for sections, ### for sub-sections, tables and lists.
Internal links as [text](/projects/slug/), (/areas/slug/), (/developers/slug/), (/budget/slug/), (/blog/slug/).
```

## Rules the validator enforces

- `metaTitle` ≤ 60 characters and unique; `metaDescription` 110–155 characters.
- 3–6 summary bullets, 3–8 FAQs, 3+ sources with https links.
- Body 900–3,500 words, at least 4 `##` sections, no `#` (H1) in the body.
- At least 3 internal links, and every internal link must point to a page that exists.
- Banned words anywhere: "guarantee", "risk-free", "assured return", "Seiki".
- Related project/area/post slugs must exist.

## Writing standard

**Audience:** Indian buyers first (residents and NRIs), UAE residents second. Plain English, short sentences, explain any legal term the first time. No hype, no AI-sounding lines.

**Built to be quoted (by Google and by AI answer engines):**
- Put the direct answer first ("The short answer" box and the first paragraph of each section).
- Use exact numbers with units and dates, and tables for comparisons and worked examples.
- One clear question-shaped heading or FAQ per thing people search.
- Name the official source for every rule or figure, and list it in `sources`.
- Show "Last reviewed" honestly: update `lastReviewed` only after re-checking the facts.

**Accuracy:**
- Every rule, fee, limit and rate must come from an official source (Dubai Land Department, RERA, DEWA, Dubai Municipality, DET, GDRFA/ICP, u.ae, UAE Ministry of Finance, RBI, Income Tax Department / CBDT, India Budget, uaelegislation.gov.ae, dlp.dubai.gov.ae, DIFC Courts, KHDA) or, where none exists, from Gulf News, Khaleej Times, The National, Arabian Business, Zawya or WAM, named in the text.
- Never invent or estimate a number. If it can't be confirmed, leave it out or say it varies.
- Rupee conversions: state the rate and its date, e.g. "at ₹25.85 per dirham (reference rate, 2 November 2026)".
- No promises about returns, rental yields or price growth. No negatives about named developers or competitors. Prices are "starting from, subject to availability".
- Project facts (prices, payment plans, handover) must match `content/projects/*.json`. Do not edit project files.
- Never mention Seiki Properties.
- Every page already shows "General information, not legal, tax or financial advice".

**No duplicates:** one post per topic. Before writing, check `content/blog/` and `docs/BLOG-PLAN.md`. If a topic is already covered, update that post (and its `lastReviewed`) instead of writing a second one.
