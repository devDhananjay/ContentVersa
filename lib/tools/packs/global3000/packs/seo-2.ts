import { calcDef, interDef, numField, n, s, fmtNum, fmtUsd, fmtPct } from "../../global1000/helpers";
import type { CalcToolDef } from "../../../verse-types";
import type { InteractiveToolDef } from "../../../interactive-types";

export const calc: CalcToolDef[] = [
  calcDef({
    slug: "seo-cpm-to-cpc-equivalent-calc",
    hub: "seo",
    title: "Ad CPM ↔ Effective CPC & CTR Converter",
    description: "Convert Cost Per Mille (CPM) and Click-Through Rate (CTR %) into effective Cost Per Click (eCPC).",
    keywords: ["cpm to cpc calculator", "effective cpc", "paid ads math"],
    fields: [
      numField("cpm", "CPM ($ per 1,000 impressions)", 12, { min: 0.01, max: 1000, step: 0.5 }),
      numField("ctrPct", "Click-Through Rate CTR (%)", 1.8, { min: 0.01, max: 100, step: 0.1 }),
    ],
    compute(v) {
      const cpm = Math.max(0.01, n(v.cpm, 12));
      const ctr = Math.max(0.01, n(v.ctrPct, 1.8)) / 100;
      const ecpc = cpm / (1000 * ctr);
      return {
        primary: { label: "Effective Cost Per Click (eCPC)", value: fmtUsd(ecpc, 2) },
        metrics: [{ label: "Clicks per 10,000 Impressions", value: fmtNum(10000 * ctr, 0) }],
      };
    },
  }),
  calcDef({
    slug: "seo-cpc-to-cpa-breakeven-calc",
    hub: "seo",
    title: "Paid Search Max CPC & Target CPA Break-Even Calculator",
    description: "Calculate maximum affordable Cost Per Click (Max CPC) from target CPA and landing page conversion rate.",
    keywords: ["max cpc calculator", "target cpa", "google ads bidding"],
    fields: [
      numField("targetCpa", "Target / Max CPA ($)", 45, { min: 0.5, max: 100000 }),
      numField("convPct", "Landing Page Conversion Rate (%)", 3.5, { min: 0.05, max: 100, step: 0.1 }),
    ],
    compute(v) {
      const maxCpc = Math.max(0.5, n(v.targetCpa, 45)) * (Math.max(0.05, n(v.convPct, 3.5)) / 100);
      return {
        primary: { label: "Max Break-Even CPC", value: fmtUsd(maxCpc, 2) },
        metrics: [{ label: "Clicks Needed per Conversion", value: fmtNum(100 / Math.max(0.05, n(v.convPct, 3.5)), 1) }],
      };
    },
  }),
  calcDef({
    slug: "seo-keyword-density-tf-calc",
    hub: "seo",
    title: "SEO Keyword Density & Exact Match Frequency Checker",
    description: "Check word count and keyword density % for any target phrase without keyword stuffing.",
    keywords: ["keyword density calculator", "seo copy checker", "word frequency"],
    fields: [
      numField("totalWords", "Article Word Count", 1200, { min: 1, max: 100000 }),
      numField("occurrences", "Exact Keyword Occurrences", 14, { min: 0, max: 10000 }),
      numField("phraseWords", "Words in Keyword Phrase", 2, { min: 1, max: 10 }),
    ],
    compute(v) {
      const density = ((Math.max(0, n(v.occurrences, 14)) * Math.max(1, n(v.phraseWords, 2))) / Math.max(1, n(v.totalWords, 1200))) * 100;
      return {
        primary: { label: "Keyword Density", value: fmtPct(density, 2) },
        metrics: [{ label: "Editorial Guidance", value: density <= 2.5 ? "Natural range (≤ 2.5%)" : "High — avoid stuffing" }],
      };
    },
  }),
  calcDef({
    slug: "seo-programmatic-indexation-ratio-calc",
    hub: "seo",
    title: "SEO Indexation Ratio & Crawl Efficiency Calculator",
    description: "Calculate percentage of submitted sitemap URLs indexed by Google Search Console.",
    keywords: ["indexation ratio seo", "sitemap indexed percentage", "search console audit"],
    fields: [
      numField("submitted", "Submitted Sitemap URLs", 2400, { min: 1, max: 1e8 }),
      numField("indexed", "Indexed URLs in GSC", 1980, { min: 0, max: 1e8 }),
    ],
    compute(v) {
      const sub = Math.max(1, n(v.submitted, 2400));
      const idx = Math.min(sub, Math.max(0, n(v.indexed, 1980)));
      return {
        primary: { label: "Indexation Rate", value: fmtPct((idx / sub) * 100, 1) },
        metrics: [{ label: "Unindexed / Excluded Gap", value: fmtNum(sub - idx, 0) }],
      };
    },
  }),
];

export const interactive: InteractiveToolDef[] = [
  interDef({
    slug: "opengraph-twitter-card-meta-generator",
    hub: "seo",
    title: "Open Graph (og:*) & Twitter/X Card Meta Tag Generator",
    description: "Generate complete Open Graph and Twitter Summary Large Image HTML meta tags for social link previews.",
    keywords: ["open graph generator", "twitter card meta tags", "og meta builder"],
    inputLabel: "Page Title",
    inputPlaceholder: "ContentVerse — 5,000+ Free Online Tools",
    defaultInput: "ContentVerse — 5,000+ Free Online Tools",
    secondaryInputLabel: "Page Description",
    secondaryInputPlaceholder: "Fast, privacy-first calculators, PDF, image, and developer tools.",
    defaultSecondaryInput: "Fast, privacy-first calculators, PDF, image, and developer tools.",
    options: [
      { id: "url", label: "Canonical URL", type: "text", defaultValue: "https://contentverse.co.in/tools" },
      { id: "image", label: "OG Image URL", type: "text", defaultValue: "https://contentverse.co.in/og-tools.png" },
    ],
    process({ input, secondaryInput, options }) {
      const t = s(input, "Page Title").trim();
      const d = s(secondaryInput, "Page Description").trim();
      const u = s(options.url, "https://contentverse.co.in").trim();
      const img = s(options.image, "https://contentverse.co.in/og.png").trim();
      return {
        outputText: `<meta property="og:type" content="website" />\n<meta property="og:title" content="${t}" />\n<meta property="og:description" content="${d}" />\n<meta property="og:url" content="${u}" />\n<meta property="og:image" content="${img}" />\n<meta name="twitter:card" content="summary_large_image" />\n<meta name="twitter:title" content="${t}" />\n<meta name="twitter:description" content="${d}" />\n<meta name="twitter:image" content="${img}" />`,
      };
    },
  }),
  interDef({
    slug: "hreflang-multilingual-tags-generator",
    hub: "seo",
    title: "International SEO Hreflang Link Tag Generator",
    description: "Generate <link rel=\"alternate\" hreflang=\"...\" /> tags plus x-default from locale=url lines.",
    keywords: ["hreflang generator", "international seo tags", "x-default hreflang"],
    inputLabel: "Locale=URL (one per line)",
    inputPlaceholder: "en=https://contentverse.co.in/tools\nhi=https://contentverse.co.in/hi/tools\nx-default=https://contentverse.co.in/tools",
    defaultInput: "en=https://contentverse.co.in/tools\nhi=https://contentverse.co.in/hi/tools\nx-default=https://contentverse.co.in/tools",
    process({ input }) {
      const lines = s(input).split(/\r?\n/).map((l) => l.trim()).filter((l) => l.includes("="));
      const tags = lines.map((l) => {
        const eq = l.indexOf("=");
        return `<link rel="alternate" hreflang="${l.slice(0, eq).trim()}" href="${l.slice(eq + 1).trim()}" />`;
      });
      return { outputText: tags.join("\n") };
    },
  }),
  interDef({
    slug: "cloudflare-pages-redirects-generator",
    hub: "seo",
    title: "Cloudflare Pages / Netlify _redirects Generator",
    description: "Convert old-path → new-path pairs into _redirects 301 rules for Cloudflare Pages and Netlify.",
    keywords: ["cloudflare redirects generator", "netlify _redirects", "301 redirect rules"],
    inputLabel: "Old Path -> New Path (one per line)",
    inputPlaceholder: "/old-guide -> /guides/new-guide\n/legacy/* -> /tools/:splat",
    defaultInput: "/old-guide -> /guides/new-guide\n/legacy/* -> /tools/:splat",
    process({ input }) {
      const rules = s(input)
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean)
        .map((l) => {
          const [from, to] = l.split(/\s*->\s*|\s+/);
          return from && to ? `${from} ${to} 301` : "";
        })
        .filter(Boolean);
      return { outputText: rules.join("\n"), downloadFileName: "_redirects" };
    },
  }),
  interDef({
    slug: "xml-sitemap-url-block-builder",
    hub: "seo",
    title: "XML Sitemap <urlset> Generator from URL List",
    description: "Convert a list of clean HTTPS URLs into a valid UTF-8 XML sitemap ready for Search Console.",
    keywords: ["xml sitemap generator", "url list to sitemap", "sitemap.xml builder"],
    inputLabel: "Paste URLs (one per line)",
    inputPlaceholder: "https://contentverse.co.in/\nhttps://contentverse.co.in/tools",
    defaultInput: "https://contentverse.co.in/\nhttps://contentverse.co.in/tools",
    process({ input }) {
      const urls = [...new Set(s(input).split(/\r?\n/).map((u) => u.trim()).filter((u) => /^https?:\/\//i.test(u)))];
      const today = new Date().toISOString().slice(0, 10);
      const body = urls.map((u) => `  <url>\n    <loc>${u.replace(/&/g, "&amp;")}</loc>\n    <lastmod>${today}</lastmod>\n  </url>`).join("\n");
      return {
        outputText: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>`,
        downloadFileName: "sitemap.xml",
        downloadMime: "application/xml",
      };
    },
  }),
];
