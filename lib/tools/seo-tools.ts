import type { VerseToolMeta } from "./verse-types";

export const SEO_TOOLS_PATH = "/tools/seo";
const UPDATED = "2026-12-10";

export interface SeoToolDef extends VerseToolMeta {
  kind: "meta-serp" | "utm-builder" | "robots-sitemap" | "schema-builder" | "content-audit";
}

export const seoTools: SeoToolDef[] = [
  {
    slug: "meta-serp-preview",
    hub: "seo",
    kind: "meta-serp",
    title: "Meta Title, Google SERP, Open Graph, Canonical & Hreflang Builder",
    description: "Preview how titles and descriptions appear on Google Search and social cards, and generate canonical and hreflang HTML tags.",
    keywords: ["meta title generator", "Google SERP preview", "Open Graph preview", "canonical tag", "hreflang generator"],
    lastUpdated: UPDATED,
  },
  {
    slug: "utm-builder",
    hub: "seo",
    kind: "utm-builder",
    title: "UTM Campaign Link Builder & URL Slug Generator",
    description: "Create clean lowercase GA4 UTM tracking URLs and SEO-friendly URL slugs in your browser.",
    keywords: ["UTM link builder", "URL slug generator", "GA4 campaign URL"],
    lastUpdated: UPDATED,
  },
  {
    slug: "robots-sitemap-generator",
    hub: "seo",
    kind: "robots-sitemap",
    title: "Robots.txt & XML Sitemap Generator",
    description: "Generate standard robots.txt directives and valid XML sitemaps from your list of canonical URLs.",
    keywords: ["robots.txt generator", "XML sitemap generator"],
    lastUpdated: UPDATED,
  },
  {
    slug: "schema-markup-generator",
    hub: "seo",
    kind: "schema-builder",
    title: "JSON-LD Schema Markup Generator (Article, Organization, Breadcrumb)",
    description: "Build valid JSON-LD structured data snippets for Article, Organization, and BreadcrumbList pages.",
    keywords: ["schema markup generator", "Article schema", "Organization schema", "Breadcrumb schema"],
    lastUpdated: UPDATED,
    disclaimer: "Add structured data only when the visible page content genuinely qualifies under Google Search Essentials.",
  },
  {
    slug: "content-seo-analyzer",
    hub: "seo",
    kind: "content-audit",
    title: "Heading Structure, Keyword Density, Readability & Alt-Text Checker",
    description: "Inspect H1–H6 hierarchy, word frequency / keyword density, readability level, link counts and missing image alt attributes in pasted HTML or text.",
    keywords: ["keyword density calculator", "heading structure checker", "readability checker", "image alt text audit"],
    lastUpdated: UPDATED,
    disclaimer: "Measures exact text/HTML metrics of your pasted content only; does not fabricate search volume or rankings.",
  },
];

export const seoToolsMap = new Map(seoTools.map((t) => [t.slug, t]));

export const existingSeoLinks = [
  { title: "Social & SEO Character Limits", path: "/tools/text/character-limits", description: "YouTube title & meta length counter" },
  { title: "Word & Reading Time Counter", path: "/tools/docverse/word-counter", description: "Count words, sentences & speaking time" },
];
