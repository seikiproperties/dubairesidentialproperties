import "server-only";
import fs from "fs";
import path from "path";
import { marked } from "marked";

/** One blog post = one file: content/blog/{slug}.json. See docs/HOW-TO-WRITE-A-BLOG-POST.md. */
export interface BlogPost {
  slug: string;
  /** H1 on the page */
  title: string;
  /** <title> tag, max 60 characters */
  metaTitle: string;
  /** meta description, max 155 characters */
  metaDescription: string;
  category: string;
  /** YYYY-MM-DD */
  publishedDate: string;
  /** YYYY-MM-DD, the date the facts were last checked */
  lastReviewed: string;
  /** 3–6 bullets shown in "The short answer" box. Plain text, **bold** allowed. */
  summary: string[];
  /** Markdown body. Start sections with "## ". Tables allowed. Internal links as /projects/slug/ etc. */
  body: string;
  faqs: { q: string; a: string }[];
  sources: { title: string; url: string }[];
  related?: { projects?: string[]; areas?: string[]; posts?: string[] };
}

const DIR = path.join(process.cwd(), "content", "blog");
let _posts: BlogPost[] | null = null;

export function getPosts(): BlogPost[] {
  if (!_posts) {
    _posts = fs.existsSync(DIR)
      ? fs
          .readdirSync(DIR)
          .filter((f) => f.endsWith(".json"))
          .map((f) => JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")) as BlogPost)
          .sort((a, b) => b.publishedDate.localeCompare(a.publishedDate) || a.title.localeCompare(b.title))
      : [];
  }
  return _posts;
}

export const getPost = (slug: string) => getPosts().find((p) => p.slug === slug);

/** Markdown → HTML. Content is our own, checked by scripts/validate-content.mjs. */
export function renderMarkdown(md: string): string {
  return marked.parse(md, { async: false, gfm: true }) as string;
}

/** Inline markdown only (for summary bullets). */
export function renderInline(md: string): string {
  return marked.parseInline(md, { async: false, gfm: true }) as string;
}

export function readingMinutes(p: BlogPost): number {
  const words = [p.body, ...p.summary, ...p.faqs.map((f) => f.q + " " + f.a)].join(" ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

/** "## Heading" lines → table of contents entries with the same ids marked generates. */
export function toc(md: string): { id: string; text: string }[] {
  return md
    .split("\n")
    .filter((l) => /^## /.test(l))
    .map((l) => {
      const text = l.replace(/^## /, "").trim();
      return { id: slugify(text), text };
    });
}

export function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/<[^>]+>/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

/** Adds id="" to every h2 so the contents box can link to it. */
export function withHeadingIds(html: string): string {
  return html.replace(/<h2>(.*?)<\/h2>/g, (_m, inner: string) => `<h2 id="${slugify(inner.replace(/&[a-z#0-9]+;/g, ""))}">${inner}</h2>`);
}
