import { calcDef, interDef, numField, selField, txtField, chkField, n, s, b, fmtNum, fmtUsd, fmtPct } from "../../global1000/helpers";
import type { CalcToolDef } from "../../../verse-types";
import type { InteractiveToolDef } from "../../../interactive-types";

function schemaTool(slug: string, title: string, typeName: string, defaultInput: string, build: (val: string) => Record<string, unknown>): InteractiveToolDef {
  return interDef({
    slug,
    hub: "seo",
    title,
    description: `Generate valid Schema.org ${typeName} JSON-LD structured data markup ready to paste into <head>.`,
    keywords: [typeName.toLowerCase(), "schema json-ld", "structured data generator", "rich results seo"],
    inputLabel: `${typeName} Title / Name`,
    inputPlaceholder: defaultInput,
    defaultInput,
    process({ input }) {
      const val = s(input, defaultInput).trim() || defaultInput;
      const obj = { "@context": "https://schema.org", "@type": typeName, ...build(val) };
      const json = JSON.stringify(obj, null, 2);
      return {
        outputText: `<script type="application/ld+json">\n${json}\n</script>`,
        downloadFileName: `${slug}.html`,
      };
    },
  });
}

export const calc: CalcToolDef[] = [
  calcDef({
    slug: "seo-serp-title-pixel-width-calc",
    hub: "seo",
    title: "Google SERP Title & Meta Description Pixel Width Calculator",
    description: "Estimate Google desktop SERP title (~580px) and meta description (~920px) truncation risk.",
    keywords: ["serp pixel width calculator", "meta title length", "google title truncation"],
    fields: [
      txtField("title", "Meta Title", "Best Free Online Calculators & Developer Tools | ContentVerse"),
      txtField("desc", "Meta Description", "Use 5,000+ fast, privacy-first online tools for finance, PDFs, coding, SEO, and daily life."),
    ],
    compute(v) {
      const t = s(v.title);
      const d = s(v.desc);
      const titlePx = Math.round(t.length * 8.6);
      const descPx = Math.round(d.length * 6.0);
      return {
        primary: { label: "Estimated Title Width", value: `${titlePx} px (${t.length} chars)` },
        metrics: [
          { label: "Title Status (≤ 580px)", value: titlePx <= 580 ? "Fits cleanly" : "May truncate" },
          { label: "Meta Description Width", value: `${descPx} px (${d.length} chars)` },
          { label: "Description Status (≤ 920px)", value: descPx <= 920 ? "Fits cleanly" : "May truncate" },
        ],
      };
    },
  }),
  calcDef({
    slug: "seo-ab-test-significance-calc",
    hub: "seo",
    title: "SEO / CRO A/B Test Statistical Significance Calculator",
    description: "Compute two-proportion Z-score and statistical significance between Control and Variant CTR/conversion rates.",
    keywords: ["ab test significance calculator", "seo split test", "conversion z test"],
    fields: [
      numField("v1", "Control Sessions", 10000, { min: 1, max: 1e9 }),
      numField("c1", "Control Conversions", 320, { min: 0, max: 1e9 }),
      numField("v2", "Variant Sessions", 10000, { min: 1, max: 1e9 }),
      numField("c2", "Variant Conversions", 385, { min: 0, max: 1e9 }),
    ],
    compute(v) {
      const n1 = Math.max(1, n(v.v1, 10000)), c1 = Math.min(n1, Math.max(0, n(v.c1, 320)));
      const n2 = Math.max(1, n(v.v2, 10000)), c2 = Math.min(n2, Math.max(0, n(v.c2, 385)));
      const p1 = c1 / n1, p2 = c2 / n2, pPool = (c1 + c2) / (n1 + n2);
      const se = Math.sqrt(Math.max(1e-12, pPool * (1 - pPool) * (1 / n1 + 1 / n2)));
      const z = (p2 - p1) / se;
      const lift = p1 > 0 ? ((p2 - p1) / p1) * 100 : 0;
      return {
        primary: { label: "Relative Lift", value: `${lift >= 0 ? "+" : ""}${fmtPct(lift, 2)}` },
        metrics: [
          { label: "Control vs Variant Rate", value: `${fmtPct(p1 * 100, 2)} vs ${fmtPct(p2 * 100, 2)}` },
          { label: "Z-Score", value: fmtNum(z, 3) },
          { label: "95% Confidence (|Z| ≥ 1.96)", value: Math.abs(z) >= 1.96 ? "Statistically Significant" : "Not yet significant" },
        ],
      };
    },
  }),
  calcDef({
    slug: "seo-adsense-rpm-revenue-calc",
    hub: "seo",
    title: "Publisher AdSense / Display Ad RPM Revenue Calculator",
    description: "Estimate daily, monthly, and annual display ad earnings from pageviews, fill rate, and effective RPM.",
    keywords: ["adsense rpm calculator", "publisher ad revenue", "page rpm estimator"],
    fields: [
      numField("monthlyViews", "Monthly Pageviews", 250000, { min: 0, max: 1e10 }),
      numField("rpmUsd", "Page RPM ($)", 4.5, { min: 0, max: 200, step: 0.1 }),
      numField("fillPct", "Ad Viewability / Fill (%)", 85, { min: 1, max: 100 }),
    ],
    compute(v) {
      const views = Math.max(0, n(v.monthlyViews, 250000));
      const rev = (views / 1000) * Math.max(0, n(v.rpmUsd, 4.5)) * (Math.min(100, Math.max(1, n(v.fillPct, 85))) / 100);
      return {
        primary: { label: "Estimated Monthly Revenue", value: fmtUsd(rev, 2) },
        metrics: [
          { label: "Daily Revenue", value: fmtUsd(rev / 30, 2) },
          { label: "Annualized Revenue", value: fmtUsd(rev * 12, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "seo-mer-blended-roas-calc",
    hub: "seo",
    title: "Marketing Efficiency Ratio (MER) & Blended ROAS Calculator",
    description: "Measure total revenue divided by total paid ad spend (MER) and compare against paid-only ROAS.",
    keywords: ["mer calculator", "marketing efficiency ratio", "blended roas"],
    fields: [
      numField("totalRev", "Total Store Revenue ($)", 120000, { min: 0, max: 1e10 }),
      numField("adSpend", "Total Paid Ad Spend ($)", 24000, { min: 1, max: 1e9 }),
      numField("gmPct", "Gross Margin (%)", 62, { min: 1, max: 100 }),
    ],
    compute(v) {
      const rev = Math.max(0, n(v.totalRev, 120000));
      const spend = Math.max(1, n(v.adSpend, 24000));
      const mer = rev / spend;
      const gp = rev * (Math.max(1, n(v.gmPct, 62)) / 100);
      return {
        primary: { label: "Blended MER", value: `${fmtNum(mer, 2)}×` },
        metrics: [
          { label: "Ad Spend % of Revenue", value: fmtPct((spend / Math.max(1, rev)) * 100, 1) },
          { label: "Contribution After Ad Spend", value: fmtUsd(gp - spend, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "seo-crawl-budget-capacity-calc",
    hub: "seo",
    title: "Googlebot Crawl Budget & Indexing Cycle Calculator",
    description: "Estimate how many days search bots take to recrawl your site based on URL count and average crawl rate.",
    keywords: ["crawl budget calculator", "googlebot crawl rate", "technical seo indexing"],
    fields: [
      numField("urls", "Total Indexable URLs", 15000, { min: 1, max: 1e9 }),
      numField("crawlsPerDay", "Avg Bot Crawls / Day", 2500, { min: 1, max: 1e8 }),
    ],
    compute(v) {
      const days = Math.max(1, n(v.urls, 15000)) / Math.max(1, n(v.crawlsPerDay, 2500));
      return {
        primary: { label: "Full Site Recrawl Cycle", value: `${fmtNum(days, 1)} days` },
        metrics: [{ label: "Hourly Crawl Rate", value: `${fmtNum(n(v.crawlsPerDay, 2500) / 24, 1)} URLs/hr` }],
      };
    },
  }),
  calcDef({
    slug: "seo-cwv-threshold-grader",
    hub: "seo",
    title: "Core Web Vitals (LCP, INP, CLS) Threshold Checker",
    description: "Check whether your LCP, INP, and CLS metrics pass Google's official Good, Needs Improvement, or Poor thresholds.",
    keywords: ["core web vitals checker", "lcp inp cls thresholds", "cwv pass fail"],
    fields: [
      numField("lcpSec", "LCP (seconds, Good ≤ 2.5)", 2.1, { min: 0, max: 60, step: 0.1 }),
      numField("inpMs", "INP (ms, Good ≤ 200)", 140, { min: 0, max: 5000 }),
      numField("cls", "CLS (score, Good ≤ 0.1)", 0.05, { min: 0, max: 5, step: 0.01 }),
    ],
    compute(v) {
      const lcp = Math.max(0, n(v.lcpSec, 2.1));
      const inp = Math.max(0, n(v.inpMs, 140));
      const cls = Math.max(0, n(v.cls, 0.05));
      const lcpG = lcp <= 2.5 ? "Good" : lcp <= 4.0 ? "Needs Improvement" : "Poor";
      const inpG = inp <= 200 ? "Good" : inp <= 500 ? "Needs Improvement" : "Poor";
      const clsG = cls <= 0.1 ? "Good" : cls <= 0.25 ? "Needs Improvement" : "Poor";
      const pass = lcpG === "Good" && inpG === "Good" && clsG === "Good";
      return {
        primary: { label: "Overall CWV Assessment", value: pass ? "PASS (All Good)" : "Needs Optimization" },
        metrics: [
          { label: "LCP Status", value: `${lcp}s — ${lcpG}` },
          { label: "INP Status", value: `${inp}ms — ${inpG}` },
          { label: "CLS Status", value: `${cls} — ${clsG}` },
        ],
      };
    },
  }),
  calcDef({
    slug: "seo-email-funnel-ctor-calc",
    hub: "seo",
    title: "Email Marketing Open Rate, CTR & CTOR Calculator",
    description: "Calculate delivery rate, open rate, click-through rate (CTR), and click-to-open rate (CTOR).",
    keywords: ["ctor calculator", "email marketing metrics", "open rate ctr"],
    fields: [
      numField("delivered", "Delivered Emails", 25000, { min: 1, max: 1e9 }),
      numField("opens", "Unique Opens", 7500, { min: 0, max: 1e9 }),
      numField("clicks", "Unique Clicks", 1125, { min: 0, max: 1e9 }),
    ],
    compute(v) {
      const del = Math.max(1, n(v.delivered, 25000));
      const op = Math.max(0, n(v.opens, 7500));
      const cl = Math.max(0, n(v.clicks, 1125));
      return {
        primary: { label: "Click-to-Open Rate (CTOR)", value: fmtPct(op > 0 ? (cl / op) * 100 : 0, 2) },
        metrics: [
          { label: "Open Rate", value: fmtPct((op / del) * 100, 2) },
          { label: "Click-Through Rate (CTR)", value: fmtPct((cl / del) * 100, 2) },
        ],
      };
    },
  }),
];

export const interactive: InteractiveToolDef[] = [
  schemaTool("schema-article-jsonld-generator", "Schema.org Article JSON-LD Generator", "Article", "Complete Guide to SEO", (val) => ({
    headline: val,
    author: { "@type": "Person", name: "Editorial Team" },
    publisher: { "@type": "Organization", name: "ContentVerse" },
    datePublished: "2026-12-26",
  })),
  schemaTool("schema-newsarticle-jsonld-generator", "Schema.org NewsArticle JSON-LD Generator", "NewsArticle", "Breaking Tech Update", (val) => ({
    headline: val,
    datePublished: "2026-12-26T10:00:00+05:30",
    dateModified: "2026-12-26T10:00:00+05:30",
    author: { "@type": "Organization", name: "News Desk" },
  })),
  schemaTool("schema-product-offer-jsonld-generator", "Schema.org Product & Offer JSON-LD Generator", "Product", "Wireless Mechanical Keyboard", (val) => ({
    name: val,
    description: `${val} product specifications and pricing.`,
    offers: { "@type": "Offer", priceCurrency: "USD", price: "79.00", availability: "https://schema.org/InStock" },
  })),
  schemaTool("schema-localbusiness-jsonld-generator", "Schema.org LocalBusiness JSON-LD Generator", "LocalBusiness", "Sunrise Dental Clinic", (val) => ({
    name: val,
    telephone: "+91-9876543210",
    address: { "@type": "PostalAddress", streetAddress: "MG Road", addressLocality: "Bengaluru", addressCountry: "IN" },
  })),
  schemaTool("schema-event-jsonld-generator", "Schema.org Event JSON-LD Generator", "Event", "Global Developer Summit 2027", (val) => ({
    name: val,
    startDate: "2027-03-15T09:00:00+05:30",
    eventAttendanceMode: "https://schema.org/OnlineEventAttendanceMode",
    location: { "@type": "VirtualLocation", url: "https://example.com/summit" },
  })),
  schemaTool("schema-recipe-jsonld-generator", "Schema.org Recipe JSON-LD Generator", "Recipe", "Masala Chai", (val) => ({
    name: val,
    prepTime: "PT5M",
    cookTime: "PT10M",
    recipeYield: "2 servings",
    recipeIngredient: ["2 cups water", "2 tsp tea leaves", "1 cup milk"],
  })),
  schemaTool("schema-course-jsonld-generator", "Schema.org Course JSON-LD Generator", "Course", "Full-Stack TypeScript Bootcamp", (val) => ({
    name: val,
    description: `Learn ${val} with hands-on projects.`,
    provider: { "@type": "Organization", name: "ContentVerse Academy" },
  })),
  schemaTool("schema-softwareapp-jsonld-generator", "Schema.org SoftwareApplication JSON-LD Generator", "SoftwareApplication", "ContentVerse PDF Compressor", (val) => ({
    name: val,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  })),
  schemaTool("schema-videoobject-jsonld-generator", "Schema.org VideoObject JSON-LD Generator", "VideoObject", "How to Compress PDFs in 10 Seconds", (val) => ({
    name: val,
    description: val,
    thumbnailUrl: "https://example.com/thumb.jpg",
    uploadDate: "2026-12-26",
    duration: "PT2M15S",
  })),
  schemaTool("schema-jobposting-jsonld-generator", "Schema.org JobPosting JSON-LD Generator", "JobPosting", "Senior Next.js Engineer", (val) => ({
    title: val,
    datePosted: "2026-12-26",
    employmentType: "FULL_TIME",
    hiringOrganization: { "@type": "Organization", name: "TechCorp" },
    jobLocationType: "TELECOMMUTE",
  })),
  schemaTool("schema-organization-jsonld-generator", "Schema.org Organization JSON-LD Generator", "Organization", "ContentVerse India", (val) => ({
    name: val,
    url: "https://contentverse.co.in",
    logo: "https://contentverse.co.in/logo.png",
  })),
  schemaTool("schema-person-author-jsonld-generator", "Schema.org Person / Author JSON-LD Generator", "Person", "Aarav Sharma", (val) => ({
    name: val,
    jobTitle: "Senior Software Engineer",
    url: "https://example.com/author",
  })),
  schemaTool("schema-book-jsonld-generator", "Schema.org Book JSON-LD Generator", "Book", "Designing Scalable Web Apps", (val) => ({
    name: val,
    author: { "@type": "Person", name: "Author Name" },
    isbn: "978-0-00-000000-0",
  })),
  schemaTool("schema-podcast-episode-jsonld-generator", "Schema.org PodcastEpisode JSON-LD Generator", "PodcastEpisode", "Episode 12: Edge Computing", (val) => ({
    name: val,
    datePublished: "2026-12-26",
    timeRequired: "PT35M",
    associatedMedia: { "@type": "MediaObject", contentUrl: "https://example.com/ep12.mp3" },
  })),
  schemaTool("schema-howto-jsonld-generator", "Schema.org HowTo JSON-LD Generator", "HowTo", "How to Optimize Core Web Vitals", (val) => ({
    name: val,
    step: [
      { "@type": "HowToStep", name: "Measure LCP, INP, and CLS" },
      { "@type": "HowToStep", name: "Optimize critical rendering path and images" },
    ],
  })),
  interDef({
    slug: "nginx-301-redirect-rule-generator",
    hub: "seo",
    title: "Bulk Nginx 301 Redirect Rule Generator",
    description: "Convert old-path → new-path pairs into clean Nginx permanent 301 redirect rules.",
    keywords: ["nginx 301 redirect generator", "bulk redirect rules", "seo migration redirects"],
    inputLabel: "Old Path -> New Path (one per line)",
    inputPlaceholder: "/old-page -> /new-page\n/blog/old-slug -> /blog/new-slug",
    defaultInput: "/old-page -> /new-page\n/blog/old-slug -> /blog/new-slug",
    process({ input }) {
      const rules = s(input)
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean)
        .map((l) => {
          const [from, to] = l.split(/\s*->\s*|\s*,\s*|\s+/);
          if (!from || !to) return "";
          return `location = ${from} { return 301 ${to}; }`;
        })
        .filter(Boolean);
      return { outputText: rules.join("\n") };
    },
  }),
  interDef({
    slug: "security-txt-rfc9116-generator",
    hub: "seo",
    title: "security.txt (RFC 9116) Generator",
    description: "Generate a compliant /.well-known/security.txt file for vulnerability disclosure contacts.",
    keywords: ["security.txt generator", "rfc 9116", "vulnerability disclosure"],
    inputLabel: "Security Contact Email",
    inputPlaceholder: "security@contentverse.co.in",
    defaultInput: "security@contentverse.co.in",
    process({ input }) {
      const email = s(input, "security@example.com").trim() || "security@example.com";
      const expires = new Date(Date.now() + 365 * 86400_000).toISOString();
      return {
        outputText: `Contact: mailto:${email}\nExpires: ${expires}\nPreferred-Languages: en, hi`,
        downloadFileName: "security.txt",
      };
    },
  }),
  interDef({
    slug: "ads-txt-publisher-generator",
    hub: "seo",
    title: "ads.txt Authorized Digital Sellers Generator",
    description: "Generate a clean /ads.txt line for Google AdSense and programmatic ad networks.",
    keywords: ["ads.txt generator", "google adsense ads.txt", "publisher verification"],
    inputLabel: "Google AdSense Publisher ID (pub-xxxxxxxxxxxxxxxx)",
    inputPlaceholder: "pub-1234567890123456",
    defaultInput: "pub-1234567890123456",
    process({ input }) {
      const pub = s(input, "pub-0000000000000000").trim() || "pub-0000000000000000";
      return {
        outputText: `google.com, ${pub}, DIRECT, f08c47fec0942fa0`,
        downloadFileName: "ads.txt",
      };
    },
  }),
  interDef({
    slug: "pwa-manifest-json-generator",
    hub: "seo",
    title: "PWA manifest.webmanifest Generator",
    description: "Generate a Progressive Web App manifest.json with name, short_name, theme_color, and display mode.",
    keywords: ["pwa manifest generator", "manifest.json builder", "web app manifest"],
    inputLabel: "App Name",
    inputPlaceholder: "ContentVerse Tools",
    defaultInput: "ContentVerse Tools",
    options: [
      { id: "theme", label: "Theme Color", type: "text", defaultValue: "#7c3aed" },
      { id: "display", label: "Display Mode", type: "select", defaultValue: "standalone", options: [{ label: "standalone", value: "standalone" }, { label: "minimal-ui", value: "minimal-ui" }, { label: "fullscreen", value: "fullscreen" }] },
    ],
    process({ input, options }) {
      const name = s(input, "My Web App").trim() || "My Web App";
      const obj = {
        name,
        short_name: name.slice(0, 12),
        start_url: "/",
        display: s(options.display, "standalone"),
        background_color: "#ffffff",
        theme_color: s(options.theme, "#7c3aed"),
        icons: [{ src: "/icon-192.png", sizes: "192x192", type: "image/png" }, { src: "/icon-512.png", sizes: "512x512", type: "image/png" }],
      };
      return { outputText: JSON.stringify(obj, null, 2), downloadFileName: "manifest.webmanifest" };
    },
  }),
];
