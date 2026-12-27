import type { CalcToolDef } from "../../verse-types";
import type { InteractiveToolDef } from "../../interactive-types";
import { calcDef, clamp, fmtNum, fmtPct, fmtUsd, interDef, n, numField, s, selField } from "./helpers";

export const global1000SeoCalc: CalcToolDef[] = [
  calcDef({
    slug: "seo-keyword-cannibalization-risk-calc",
    hub: "seo",
    title: "SEO Keyword Overlap & Cannibalization Risk Scorer",
    description: "Estimate cannibalization risk when multiple URLs target overlapping head terms and search intent.",
    keywords: ["keyword cannibalization", "seo overlap", "duplicate intent"],
    fields: [
      numField("competingUrls", "URLs Targeting Same Primary Keyword", 3, { min: 1, max: 50, step: 1 }),
      numField("sharedKeywordPct", "Shared Title/H1 Keyword Overlap (%)", 75, { min: 0, max: 100, step: 5 }),
    ],
    compute: (v) => {
      const urls = Math.max(1, n(v.competingUrls, 3));
      const ov = clamp(n(v.sharedKeywordPct, 75), 0, 100);
      const risk = urls === 1 ? 0 : Math.min(100, ov * (1 + Math.log2(urls) * 0.25));
      return {
        primary: { label: "Cannibalization Risk Score", value: `${fmtNum(risk, 0)} / 100`, hint: risk >= 65 ? "High — Consolidate via 301 or canonical" : risk >= 35 ? "Moderate — Differentiate H1 & intent" : "Low" },
      };
    },
  }),
  calcDef({
    slug: "ppc-target-cpa-max-cpc-bid-calc",
    hub: "seo",
    title: "Google Ads Max CPC Bid from Target CPA Calculator",
    description: "Calculate maximum sustainable Cost-per-Click (CPC) bid from Target CPA and landing page conversion rate.",
    keywords: ["max cpc calculator", "target cpa bid", "google ads bid"],
    fields: [
      numField("targetCpa", "Target CPA ($)", 45, { min: 1, step: 5 }),
      numField("convRatePct", "Landing Page Conversion Rate (%)", 3.5, { min: 0.1, max: 50, step: 0.5 }),
    ],
    compute: (v) => {
      const maxCpc = Math.max(1, n(v.targetCpa, 45)) * (clamp(n(v.convRatePct, 3.5), 0.1, 50) / 100);
      return { primary: { label: "Maximum Break-Even CPC", value: fmtUsd(maxCpc, 2), hint: `Clicks per conversion: ~${fmtNum(100 / clamp(n(v.convRatePct, 3.5), 0.1, 50), 1)}` } };
    },
  }),
  calcDef({
    slug: "email-list-decay-churn-projector",
    hub: "seo",
    title: "Email Subscriber List Decay & Net Growth Projector",
    description: "Project 12-month email list size accounting for monthly new signups, unsubscribes, and hard-bounce decay.",
    keywords: ["email list growth", "newsletter churn", "subscriber decay"],
    fields: [
      numField("currentSubs", "Current Subscribers", 10000, { min: 0, step: 500 }),
      numField("monthlyNew", "New Signups / Month", 600, { min: 0, step: 50 }),
      numField("monthlyChurnPct", "Monthly Unsub + Bounce (%)", 2.2, { min: 0, max: 30, step: 0.2 }),
    ],
    compute: (v) => {
      let subs = Math.max(0, n(v.currentSubs, 10000));
      const add = Math.max(0, n(v.monthlyNew, 600));
      const churn = clamp(n(v.monthlyChurnPct, 2.2), 0, 30) / 100;
      for (let m = 0; m < 12; m++) subs = subs * (1 - churn) + add;
      return { primary: { label: "Projected 12-Month List Size", value: fmtNum(subs, 0), hint: `Steady-state ceiling: ${churn > 0 ? fmtNum(add / churn, 0) : "∞"} subs` } };
    },
  }),
  calcDef({
    slug: "seo-sitemap-index-chunk-planner",
    hub: "seo",
    title: "XML Sitemap Index File Count Planner (50K URL Limit)",
    description: "Calculate how many child XML sitemap files are needed for large websites under Google's 50,000 URL / 50MB limit.",
    keywords: ["xml sitemap splitter", "50000 url limit", "sitemap index"],
    fields: [
      numField("totalUrls", "Total Indexable URLs", 185000, { min: 1, step: 5000 }),
      numField("urlsPerFile", "Max URLs per Sitemap File", 40000, { min: 1000, max: 50000, step: 5000 }),
    ],
    compute: (v) => {
      const files = Math.ceil(Math.max(1, n(v.totalUrls, 185000)) / clamp(n(v.urlsPerFile, 40000), 1000, 50000));
      return { primary: { label: "Child Sitemap Files Needed", value: `${files} files`, hint: "Wrap in a single /sitemap-index.xml" } };
    },
  }),
  calcDef({
    slug: "affiliate-epc-earnings-per-click",
    hub: "seo",
    title: "Affiliate Marketing EPC (Earnings Per Click) Calculator",
    description: "Calculate Earnings Per Click (EPC) from outbound affiliate clicks, conversion rate, and average commission.",
    keywords: ["affiliate epc calculator", "earnings per click", "affiliate roi"],
    fields: [
      numField("clicks", "Monthly Affiliate Clicks", 4000, { min: 1, step: 100 }),
      numField("convPct", "Merchant Conversion Rate (%)", 4.0, { min: 0.1, max: 50, step: 0.5 }),
      numField("avgComm", "Avg Commission / Sale ($)", 28, { min: 0.5, step: 2 }),
    ],
    compute: (v) => {
      const clicks = Math.max(1, n(v.clicks, 4000));
      const sales = clicks * (clamp(n(v.convPct, 4), 0.1, 50) / 100);
      const rev = sales * Math.max(0.5, n(v.avgComm, 28));
      return { primary: { label: "Earnings Per Click (EPC)", value: fmtUsd(rev / clicks, 2), hint: `Est. monthly revenue: ${fmtUsd(rev, 0)} (${fmtNum(sales, 0)} sales)` } };
    },
  }),
  calcDef({
    slug: "landing-page-funnel-lift-revenue",
    hub: "seo",
    title: "CRO Conversion Rate Lift Revenue Impact Calculator",
    description: "Estimate incremental monthly and annual revenue from improving landing page conversion rate by +0.5% to +2%.",
    keywords: ["cro lift calculator", "conversion rate revenue", "funnel optimization"],
    fields: [
      numField("monthlyVisitors", "Monthly Visitors", 50000, { min: 100, step: 1000 }),
      numField("curCrPct", "Current Conversion Rate (%)", 2.0, { min: 0.1, max: 50, step: 0.2 }),
      numField("newCrPct", "Target Conversion Rate (%)", 2.8, { min: 0.1, max: 50, step: 0.2 }),
      numField("aov", "Average Order Value ($)", 75, { min: 1, step: 5 }),
    ],
    compute: (v) => {
      const vis = Math.max(100, n(v.monthlyVisitors, 50000));
      const aov = Math.max(1, n(v.aov, 75));
      const curRev = vis * (n(v.curCrPct, 2) / 100) * aov;
      const newRev = vis * (n(v.newCrPct, 2.8) / 100) * aov;
      return { primary: { label: "Additional Monthly Revenue", value: `+${fmtUsd(newRev - curRev, 0)}/mo`, hint: `Annual impact: +${fmtUsd((newRev - curRev) * 12, 0)}` } };
    },
  }),
];

export const global1000SeoInteractive: InteractiveToolDef[] = [
  interDef({
    slug: "open-graph-twitter-card-meta-gen",
    hub: "seo",
    title: "Open Graph (og:) & Twitter Card Meta Tag Generator",
    description: "Generate complete Open Graph and Twitter Summary Large Image HTML `<meta>` tags for social link previews.",
    keywords: ["open graph generator", "twitter card meta", "og tags"],
    inputLabel: "Page Title",
    inputPlaceholder: "ContentVerse — 2,000+ Free Online Tools",
    defaultInput: "ContentVerse — Global Online Tools Platform",
    secondaryInputLabel: "Meta Description",
    secondaryInputPlaceholder: "Fast, privacy-first calculators, developer, PDF, image, and India utilities.",
    defaultSecondaryInput: "Fast, privacy-first calculators, developer, PDF, image, and India utilities.",
    options: [
      { id: "url", label: "Canonical URL", type: "text", defaultValue: "https://contentverse.co.in/tools" },
      { id: "img", label: "OG Image URL", type: "text", defaultValue: "https://contentverse.co.in/og-image.png" },
    ],
    process: ({ input, secondaryInput, options }) => {
      const esc = (x: string) => x.replace(/"/g, "&quot;");
      const title = esc(input.trim() || "Page Title");
      const desc = esc(secondaryInput.trim() || "Page description.");
      const url = esc(s(options.url, "https://example.com"));
      const img = esc(s(options.img, "https://example.com/og.png"));
      const tags = `<meta property="og:type" content="website" />\n<meta property="og:title" content="${title}" />\n<meta property="og:description" content="${desc}" />\n<meta property="og:url" content="${url}" />\n<meta property="og:image" content="${img}" />\n<meta name="twitter:card" content="summary_large_image" />\n<meta name="twitter:title" content="${title}" />\n<meta name="twitter:description" content="${desc}" />\n<meta name="twitter:image" content="${img}" />`;
      return { outputText: tags };
    },
  }),
  interDef({
    slug: "breadcrumb-jsonld-schema-generator",
    hub: "seo",
    title: "BreadcrumbList JSON-LD Structured Data Generator",
    description: "Generate valid Google-compliant Schema.org BreadcrumbList JSON-LD from `Label | URL` lines.",
    keywords: ["breadcrumb schema", "json-ld breadcrumb", "structured data"],
    inputLabel: "Breadcrumb Steps (Label | URL, one per line)",
    inputPlaceholder: "Home | https://contentverse.co.in\nTools | https://contentverse.co.in/tools",
    defaultInput: "Home | https://contentverse.co.in\nTools | https://contentverse.co.in/tools\nDeveloper | https://contentverse.co.in/tools/developer",
    process: ({ input }) => {
      const items = input.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((l, idx) => {
        const [name, item] = l.split("|").map((x) => x.trim());
        return { "@type": "ListItem", position: idx + 1, name: name || `Step ${idx + 1}`, item: item || "https://contentverse.co.in" };
      });
      if (!items.length) return { error: "Add at least one breadcrumb line." };
      const jsonld = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: items };
      return { outputText: `<script type="application/ld+json">\n${JSON.stringify(jsonld, null, 2)}\n</script>` };
    },
  }),
  interDef({
    slug: "web-application-schema-jsonld-gen",
    hub: "seo",
    title: "WebApplication / SoftwareApplication JSON-LD Generator",
    description: "Generate accurate Schema.org WebApplication JSON-LD markup for online tool pages without fake ratings.",
    keywords: ["webapplication schema", "softwareapplication jsonld", "tool seo schema"],
    inputLabel: "Application / Tool Name",
    inputPlaceholder: "SQL Query Formatter",
    defaultInput: "SQL Query Formatter & Minifier",
    secondaryInputLabel: "Description",
    secondaryInputPlaceholder: "Format and minify SQL queries locally in your browser.",
    defaultSecondaryInput: "Format and minify SQL queries locally in your browser.",
    options: [
      { id: "url", label: "Tool URL", type: "text", defaultValue: "https://contentverse.co.in/tools/developer/sql-formatter-beautifier-minifier" },
      { id: "cat", label: "Application Category", type: "text", defaultValue: "DeveloperApplication" },
    ],
    process: ({ input, secondaryInput, options }) => {
      const schema = {
        "@context": "https://schema.org",
        "@type": "WebApplication",
        name: input.trim() || "Online Tool",
        description: secondaryInput.trim() || "Browser-based utility tool.",
        url: s(options.url, "https://contentverse.co.in/tools"),
        applicationCategory: s(options.cat, "UtilitiesApplication"),
        operatingSystem: "Any",
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      };
      return { outputText: `<script type="application/ld+json">\n${JSON.stringify(schema, null, 2)}\n</script>` };
    },
  }),
  interDef({
    slug: "hreflang-xml-html-tag-generator",
    hub: "seo",
    title: "International SEO hreflang Tag & XML Generator",
    description: "Generate bidirectional HTML `<link rel=\"alternate\" hreflang=\"...\">` tags for English, Hindi, Spanish, French, and x-default.",
    keywords: ["hreflang generator", "international seo", "multilingual canonical"],
    inputLabel: "Locale | URL Pairs (one per line)",
    inputPlaceholder: "en | https://contentverse.co.in/tools\nhi | https://contentverse.co.in/hi/tools",
    defaultInput: "en-IN | https://contentverse.co.in/tools\nhi-IN | https://contentverse.co.in/hi/tools\nx-default | https://contentverse.co.in/tools",
    process: ({ input }) => {
      const lines = input.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      if (!lines.length) return { error: "Enter locale | URL lines." };
      const tags = lines.map((l) => {
        const [lang, url] = l.split("|").map((x) => x.trim());
        return `<link rel="alternate" hreflang="${lang || "en"}" href="${url || "https://contentverse.co.in"}" />`;
      });
      return { outputText: tags.join("\n") };
    },
  }),
  interDef({
    slug: "url-slug-seo-clean-optimizer",
    hub: "seo",
    title: "SEO Clean URL Slug & Stop-Word Optimizer",
    description: "Convert article headlines into short, hyphenated, lowercase SEO slugs with optional stop-word removal.",
    keywords: ["seo url slug", "clean slug generator", "permalink optimizer"],
    inputLabel: "Article or Page Title",
    inputPlaceholder: "How to Calculate Income Tax in India for FY 2026-27",
    defaultInput: "How to Calculate the Best EMI for a Home Loan in India 2026",
    options: [
      { id: "stripStop", label: "Remove Stop Words (the, a, for, of, in)", type: "checkbox", defaultValue: true },
    ],
    process: ({ input, options }) => {
      const stop = new Set(["a", "an", "the", "for", "of", "in", "on", "to", "and", "or", "is", "are", "how", "with"]);
      const words = input.toLowerCase().replace(/[^a-z0-9\s-]/g, " ").split(/\s+/).filter(Boolean);
      const filtered = options.stripStop ? words.filter((w) => !stop.has(w)) : words;
      const slug = (filtered.length ? filtered : words).join("-");
      return { outputText: slug, metrics: [{ label: "Slug Length", value: `${slug.length} chars` }] };
    },
  }),
  interDef({
    slug: "serp-title-description-length-audit",
    hub: "seo",
    title: "Bulk Page Title & Meta Description Length Auditor",
    description: "Audit multiple `Title | Description` lines at once for Google SERP truncation limits (≤60 title chars, ≤155 desc chars).",
    keywords: ["bulk meta audit", "title tag length", "meta description checker"],
    inputLabel: "Pages (Title | Meta Description, one per line)",
    inputPlaceholder: "EMI Calculator | Calculate monthly loan EMI and interest.",
    defaultInput: "EMI Calculator India | Calculate home, car, and personal loan EMI instantly.\nSQL Formatter | Format and minify SQL queries locally in your browser with zero uploads.",
    process: ({ input }) => {
      const lines = input.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      const report = lines.map((l, idx) => {
        const [t = "", d = ""] = l.split("|").map((x) => x.trim());
        const tOk = t.length >= 25 && t.length <= 60;
        const dOk = d.length >= 70 && d.length <= 160;
        return `#${idx + 1} Title (${t.length}c ${tOk ? "OK" : "CHECK"}) | Desc (${d.length}c ${dOk ? "OK" : "CHECK"})`;
      });
      return { outputText: report.join("\n") };
    },
  }),
  interDef({
    slug: "utm-campaign-url-batch-builder",
    hub: "seo",
    title: "Campaign UTM Link Batch Builder",
    description: "Generate tagged UTM tracking URLs across multiple channels (newsletter, linkedin, youtube, whatsapp) from one base URL.",
    keywords: ["batch utm builder", "campaign tracking url", "utm_source"],
    inputLabel: "Destination URL",
    inputPlaceholder: "https://contentverse.co.in/tools",
    defaultInput: "https://contentverse.co.in/tools",
    options: [
      { id: "campaign", label: "utm_campaign", type: "text", defaultValue: "launch_2026" },
      { id: "medium", label: "utm_medium", type: "text", defaultValue: "social" },
    ],
    process: ({ input, options }) => {
      const base = input.trim() || "https://contentverse.co.in";
      const sources = ["newsletter", "linkedin", "youtube", "whatsapp", "twitter"];
      try {
        const urls = sources.map((src) => {
          const u = new URL(base);
          u.searchParams.set("utm_source", src);
          u.searchParams.set("utm_medium", s(options.medium, "social"));
          u.searchParams.set("utm_campaign", s(options.campaign, "launch_2026"));
          return `${src}: ${u.toString()}`;
        });
        return { outputText: urls.join("\n") };
      } catch {
        return { error: "Enter a valid https:// destination URL." };
      }
    },
  }),
];
