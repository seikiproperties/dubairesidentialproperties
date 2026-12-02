// Turns a blog draft written in Markdown into content/blog/{slug}.json.
// Usage: node scripts/blog-md-to-json.mjs path/to/draft.md [more.md ...]
//
// Draft format: a JSON header inside an HTML comment, then the Markdown body.
//   <!--post
//   { "slug": "...", "title": "...", "metaTitle": "...", "metaDescription": "...",
//     "category": "...", "publishedDate": "YYYY-MM-DD", "lastReviewed": "YYYY-MM-DD",
//     "summary": [...], "faqs": [{ "q": "...", "a": "..." }], "sources": [{ "title": "...", "url": "https://..." }],
//     "related": { "projects": [], "areas": [], "posts": [] } }
//   -->
//   ## First section
//   ...
// Then run `npm run validate`.
import fs from "fs";
import path from "path";

const files = process.argv.slice(2);
if (!files.length) {
  console.error("Usage: node scripts/blog-md-to-json.mjs draft.md [...]");
  process.exit(1);
}
const outDir = path.join(process.cwd(), "content", "blog");
fs.mkdirSync(outDir, { recursive: true });
for (const f of files) {
  const raw = fs.readFileSync(f, "utf8");
  const m = raw.match(/^\s*<!--post\s*([\s\S]*?)-->\s*([\s\S]*)$/);
  if (!m) {
    console.error(`${f}: missing <!--post {json} --> header`);
    process.exit(1);
  }
  const meta = JSON.parse(m[1]);
  const post = {
    slug: meta.slug,
    title: meta.title,
    metaTitle: meta.metaTitle,
    metaDescription: meta.metaDescription,
    category: meta.category,
    publishedDate: meta.publishedDate,
    lastReviewed: meta.lastReviewed,
    summary: meta.summary,
    body: m[2].trim() + "\n",
    faqs: meta.faqs,
    sources: meta.sources,
    related: meta.related || {},
  };
  const out = path.join(outDir, `${post.slug}.json`);
  fs.writeFileSync(out, JSON.stringify(post, null, 2) + "\n");
  console.log(`wrote ${path.relative(process.cwd(), out)}`);
}
