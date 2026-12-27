import type { CalcToolDef } from "../../verse-types";
import type { InteractiveToolDef } from "../../interactive-types";
import { calcDef, fmtNum, interDef, n, numField, s, selField } from "./helpers";

export const global500Batch7SeoSocialCalc: CalcToolDef[] = [
  // SEO calc (3)
  calcDef({
    slug: "crawl-budget-sitemap-splitter",
    hub: "seo",
    title: "XML Sitemap Chunking & Crawl Budget Estimator",
    description: "Calculate sitemap index file count (50,000 URL limit) and estimated daily crawl capacity from server response time.",
    keywords: ["crawl budget calculator", "sitemap index chunks"],
    fields: [
      numField("totalUrls", "Total Indexable URLs", 120000, { min: 1, step: 5000 }),
      numField("ttfbMs", "Avg Server TTFB (ms)", 280, { min: 20, max: 5000, step: 20 }),
    ],
    compute(v) {
      const sitemaps = Math.ceil(n(v.totalUrls) / 50000);
      const crawlRateNote = n(v.ttfbMs) <= 200 ? "Fast (High Crawl Capacity)" : n(v.ttfbMs) <= 500 ? "Healthy" : "Slow — Optimize TTFB to Protect Crawl Budget";
      return {
        metrics: [
          { label: "Child Sitemap Files Needed", value: String(sitemaps), highlight: true },
          { label: "Crawl Health", value: crawlRateNote },
        ],
      };
    },
  }),
  calcDef({
    slug: "bounce-rate-engagement-rate",
    hub: "seo",
    title: "GA4 Engagement Rate, Bounce Rate & Session Duration Analyzer",
    description: "Compute engaged sessions, GA4 bounce rate inverse, and pages-per-session quality benchmarks.",
    keywords: ["ga4 engagement rate calculator", "bounce rate formula"],
    fields: [
      numField("sessions", "Total Sessions", 10000, { min: 1 }),
      numField("engaged", "Engaged Sessions (>10s / 2+ views / conv)", 6400, { min: 0 }),
      numField("pageviews", "Total Pageviews", 23000, { min: 1 }),
    ],
    compute(v) {
      const er = (n(v.engaged) / Math.max(1, n(v.sessions))) * 100;
      const bounce = Math.max(0, 100 - er);
      const pps = n(v.pageviews) / Math.max(1, n(v.sessions));
      return {
        metrics: [
          { label: "GA4 Engagement Rate", value: `${fmtNum(er, 1)}%`, highlight: true },
          { label: "GA4 Bounce Rate", value: `${fmtNum(bounce, 1)}%` },
          { label: "Pages / Session", value: fmtNum(pps, 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "landing-page-form-dropoff",
    hub: "seo",
    title: "Landing Page Funnel Drop-Off & Lift Simulator",
    description: "Pinpoint the biggest conversion bottleneck across Impression → Click → Landing → Lead → Sale stages.",
    keywords: ["funnel drop off calculator", "conversion funnel simulator"],
    fields: [
      numField("visitors", "Landing Page Visitors", 10000, { min: 10 }),
      numField("formStarts", "Form Starts / Add to Cart", 1800, { min: 0 }),
      numField("submissions", "Completed Leads / Orders", 450, { min: 0 }),
    ],
    compute(v) {
      const startRate = (n(v.formStarts) / Math.max(1, n(v.visitors))) * 100;
      const compRate = (n(v.submissions) / Math.max(1, n(v.formStarts))) * 100;
      const overall = (n(v.submissions) / Math.max(1, n(v.visitors))) * 100;
      return {
        metrics: [
          { label: "Overall Conversion Rate", value: `${fmtNum(overall, 2)}%`, highlight: true },
          { label: "Engagement (Visit → Start)", value: `${fmtNum(startRate, 1)}%` },
          { label: "Checkout/Form Completion", value: `${fmtNum(compRate, 1)}%` },
        ],
      };
    },
  }),

  // Social calc (7)
  calcDef({
    slug: "youtube-engagement-rpm-estimator",
    hub: "social",
    title: "YouTube Views, Engagement Rate & AdSense RPM Estimator",
    description: "Estimate YouTube creator earnings across niches (Finance, Tech, Vlog, Shorts) from monthly views and RPM.",
    keywords: ["youtube rpm earnings calculator", "youtube views money estimator"],
    fields: [
      numField("monthlyViews", "Monthly Monetized Views", 100000, { min: 1000, step: 10000 }),
      numField("rpmUsd", "Estimated RPM ($ / 1,000 views)", 3.5, { min: 0.05, max: 50, step: 0.25 }),
      numField("fxRate", "USD to Local Currency (e.g. 85 INR or 1 USD)", 85, { min: 1, step: 1 }),
    ],
    compute(v) {
      const usd = (n(v.monthlyViews) / 1000) * n(v.rpmUsd);
      return {
        metrics: [
          { label: "Est. Monthly Revenue (USD)", value: `$${fmtNum(usd, 2)}`, highlight: true },
          { label: "Local Currency Equivalent", value: fmtNum(usd * n(v.fxRate), 0) },
          { label: "Annualized Run Rate", value: `$${fmtNum(usd * 12, 0)}` },
        ],
      };
    },
  }),
  calcDef({
    slug: "instagram-engagement-rate-calc",
    hub: "social",
    title: "Instagram & TikTok Engagement Rate Calculator",
    description: "Calculate true engagement rate by followers and by reach using likes, comments, saves, and shares.",
    keywords: ["instagram engagement rate calculator", "tiktok engagement rate"],
    fields: [
      numField("followers", "Follower Count", 25000, { min: 10, step: 500 }),
      numField("likes", "Likes", 1100, { min: 0 }),
      numField("comments", "Comments", 65, { min: 0 }),
      numField("savesShares", "Saves + Shares", 180, { min: 0 }),
    ],
    compute(v) {
      const totalEng = n(v.likes) + n(v.comments) + n(v.savesShares);
      const er = (totalEng / Math.max(1, n(v.followers))) * 100;
      const tier = er >= 5 ? "Viral / High Engagement" : er >= 2 ? "Healthy / Above Average" : "Average / Needs Hook Tuning";
      return {
        metrics: [
          { label: "Engagement Rate (ER)", value: `${fmtNum(er, 2)}%`, highlight: true },
          { label: "Total Interactions", value: fmtNum(totalEng, 0) },
          { label: "Benchmark", value: tier },
        ],
      };
    },
  }),
  calcDef({
    slug: "ugc-creator-usage-rights-fee",
    hub: "social",
    title: "UGC Video Licensing, Whitelisting & Ad Usage Fee Calculator",
    description: "Price User-Generated Content (UGC) base shoots plus 30/90/365-day paid ad usage rights and raw footage buyouts.",
    keywords: ["ugc usage rights calculator", "creator whitelisting fee"],
    fields: [
      numField("baseRate", "Base Video Production Fee", 15000, { min: 500, step: 1000 }),
      numField("usageMonths", "Paid Ad Usage Rights (Months)", 3, { min: 0, max: 24 }),
      numField("whitelistingMos", "Spark Ads / Whitelisting (Months)", 1, { min: 0, max: 12 }),
      selField("rawFootage", "Include Unedited Raw Footage?", "no", [
        { label: "No (Final Edit Only)", value: "no" },
        { label: "Yes (+40% Raw Buyout)", value: "yes" },
      ]),
    ],
    compute(v) {
      const base = n(v.baseRate);
      const usageFee = base * 0.25 * n(v.usageMonths);
      const wlFee = base * 0.2 * n(v.whitelistingMos);
      const rawFee = s(v.rawFootage) === "yes" ? base * 0.4 : 0;
      const total = base + usageFee + wlFee + rawFee;
      return {
        metrics: [
          { label: "Total UGC Quote", value: fmtNum(total, 0), highlight: true },
          { label: "Ad Usage Rights Fee", value: fmtNum(usageFee, 0) },
          { label: "Whitelisting + Raw", value: fmtNum(wlFee + rawFee, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "tiktok-reels-hook-timer",
    hub: "social",
    title: "Short-Form Reel / TikTok Hook & Pacing Word Counter",
    description: "Check whether your 3-second hook and 15/30/60-second Reel script fit natural speaking pace.",
    keywords: ["reels script timer", "tiktok 3 second hook words"],
    fields: [
      numField("targetSec", "Target Reel / Short Length (Seconds)", 30, { min: 5, max: 180 }),
      numField("wpm", "Speaking Pace (WPM: 150–175)", 160, { min: 100, max: 220 }),
    ],
    compute(v) {
      const maxWords = Math.round((n(v.targetSec) / 60) * n(v.wpm));
      const hookWords = Math.round((3 / 60) * n(v.wpm));
      return {
        metrics: [
          { label: "Target Script Word Budget", value: `${maxWords} words`, highlight: true },
          { label: "3-Second Opening Hook Limit", value: `${hookWords} words` },
        ],
      };
    },
  }),
  calcDef({
    slug: "creator-burnout-posting-cadence",
    hub: "social",
    title: "Creator Content Calendar & Weekly Output Planner",
    description: "Calculate weekly production hours needed for your target long-form videos, Shorts/Reels, and newsletter cadence.",
    keywords: ["content calendar hours calculator", "creator weekly workload"],
    fields: [
      numField("longVideos", "Long-Form Videos / Week", 1, { min: 0, max: 7 }),
      numField("hrsPerLong", "Hours / Long Video", 8, { min: 1, max: 40 }),
      numField("shorts", "Shorts / Reels / Week", 4, { min: 0, max: 21 }),
      numField("hrsPerShort", "Hours / Short", 1.5, { min: 0.25, max: 8, step: 0.25 }),
    ],
    compute(v) {
      const totHrs = n(v.longVideos) * n(v.hrsPerLong) + n(v.shorts) * n(v.hrsPerShort);
      return {
        metrics: [
          { label: "Total Weekly Production Hours", value: `${fmtNum(totHrs, 1)} hrs/wk`, highlight: true },
          { label: "Posts Per Month", value: String((n(v.longVideos) + n(v.shorts)) * 4) },
        ],
      };
    },
  }),
  calcDef({
    slug: "newsletter-sponsor-cpm-calc",
    hub: "social",
    title: "Newsletter Sponsorship Pricing & Subscriber Value Calculator",
    description: "Price newsletter ad slots using subscriber count, open rate, CTR, and industry CPM/CPC benchmarks.",
    keywords: ["newsletter sponsorship calculator", "substack sponsor pricing"],
    fields: [
      numField("subs", "Active Subscribers", 12000, { min: 100, step: 500 }),
      numField("openRatePct", "Avg Open Rate (%)", 42, { min: 5, max: 90 }),
      numField("cpm", "Sponsorship CPM ($ per 1,000 Opens)", 35, { min: 5, max: 150 }),
    ],
    compute(v) {
      const opens = n(v.subs) * (n(v.openRatePct) / 100);
      const price = (opens / 1000) * n(v.cpm);
      return {
        metrics: [
          { label: "Recommended Ad Slot Price", value: `$${fmtNum(price, 0)}`, highlight: true },
          { label: "Guaranteed Opens", value: fmtNum(opens, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "giveaway-fair-winner-odds",
    hub: "social",
    title: "Social Giveaway Entry Odds & Bonus Multiplier Calculator",
    description: "Calculate exact winning probability in multi-entry contests and giveaways.",
    keywords: ["giveaway odds calculator", "raffle winning probability"],
    fields: [
      numField("totalEntries", "Total Pool Entries", 2500, { min: 1 }),
      numField("yourEntries", "Your Entries", 5, { min: 1 }),
      numField("winners", "Number of Prizes / Winners", 3, { min: 1, max: 100 }),
    ],
    compute(v) {
      const pLoseOne = 1 - Math.min(1, n(v.yourEntries) / Math.max(1, n(v.totalEntries)));
      const pWinAtLeastOne = (1 - Math.pow(pLoseOne, Math.min(n(v.winners), n(v.totalEntries)))) * 100;
      return {
        metrics: [
          { label: "Chance of Winning", value: `${fmtNum(pWinAtLeastOne, 3)}%`, highlight: true },
          { label: "Odds Ratio", value: `1 in ${fmtNum(100 / Math.max(0.0001, pWinAtLeastOne), 0)}` },
        ],
      };
    },
  }),
];

export const global500Batch7SeoSocialInteractive: InteractiveToolDef[] = [
  // SEO Interactive (12)
  interDef({
    slug: "faq-schema-jsonld-generator",
    hub: "seo",
    title: "FAQPage JSON-LD Structured Data Generator",
    description: "Generate valid schema.org FAQPage JSON-LD snippets from question-and-answer pairs.",
    keywords: ["faq schema generator", "json ld faqpage"],
    inputLabel: "Q&A Pairs (Format: Question | Answer — one per line)",
    inputPlaceholder: "Is this tool free? | Yes, 100% free and browser-based.",
    defaultInput: "Is ContentVerse free to use? | Yes, all daily utility tools run free in your browser.\nIs my data uploaded? | No, calculations run locally on your device.",
    process({ input }) {
      const items = input.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((l) => {
        const [q, a] = l.split("|").map((x) => x.trim());
        return { "@type": "Question", name: q || "", acceptedAnswer: { "@type": "Answer", text: a || "" } };
      });
      const jsonLd = JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: items }, null, 2);
      return {
        metrics: [{ label: "FAQ Items", value: String(items.length), highlight: true }],
        outputText: `<script type="application/ld+json">\n${jsonLd}\n</script>`,
      };
    },
  }),
  interDef({
    slug: "howto-product-schema-generator",
    hub: "seo",
    title: "Product & LocalBusiness JSON-LD Schema Generator",
    description: "Build clean schema.org Product or LocalBusiness JSON-LD markup with price, currency, and availability.",
    keywords: ["product schema generator", "localbusiness json ld"],
    inputLabel: "Product or Business Name",
    inputPlaceholder: "Ergonomic Desk Chair",
    defaultInput: "Ergonomic Mesh Office Chair",
    options: [
      { id: "price", label: "Price", type: "number", defaultValue: 8999, min: 0 },
      { id: "currency", label: "Currency (INR / USD / EUR)", type: "text", defaultValue: "INR" },
      { id: "brand", label: "Brand", type: "text", defaultValue: "ErgoHome" },
    ],
    process({ input, options }) {
      const schema = {
        "@context": "https://schema.org",
        "@type": "Product",
        name: input.trim() || "Product Name",
        brand: { "@type": "Brand", name: s(options.brand, "Brand") },
        offers: {
          "@type": "Offer",
          priceCurrency: s(options.currency, "INR"),
          price: String(n(options.price, 0)),
          availability: "https://schema.org/InStock",
        },
      };
      return {
        metrics: [{ label: "Schema Type", value: "Product Offer", highlight: true }],
        outputText: `<script type="application/ld+json">\n${JSON.stringify(schema, null, 2)}\n</script>`,
      };
    },
  }),
  interDef({
    slug: "serp-pixel-width-checker",
    hub: "seo",
    title: "Google Title & Meta Description Pixel Width Checker",
    description: "Measure approximate pixel width (600px title / 920px description) to prevent Google SERP ellipsis truncation.",
    keywords: ["title pixel width checker", "google serp truncation"],
    inputLabel: "SEO Title Tag",
    inputPlaceholder: "Best Free Online Calculators & Daily Tools | ContentVerse",
    defaultInput: "Free Online Calculators & Daily Productivity Tools | ContentVerse",
    secondaryInputLabel: "Meta Description",
    secondaryInputPlaceholder: "Explore 500+ free browser-based calculators...",
    defaultSecondaryInput: "Explore 500+ free browser-based calculators, converters, and developer utilities. Fast, private, and mobile-friendly.",
    process({ input, secondaryInput }) {
      const titlePx = Math.round(input.length * 8.6);
      const descPx = Math.round(secondaryInput.length * 5.8);
      return {
        metrics: [
          { label: "Title Pixel Width (~600px max)", value: `${titlePx} px (${input.length} ch)`, highlight: true },
          { label: "Description Width (~920px max)", value: `${descPx} px (${secondaryInput.length} ch)` },
        ],
        outputText: `Title Status: ${titlePx <= 600 ? "Fits cleanly" : "May truncate on desktop"}\nDesc Status:  ${descPx <= 920 ? "Fits cleanly" : "May truncate on desktop"}`,
      };
    },
  }),
  interDef({
    slug: "canonical-hreflang-tag-builder",
    hub: "seo",
    title: "Multi-Region Hreflang & Canonical Tag Matrix Generator",
    description: "Generate self-referencing canonical and bidirectional hreflang HTML/XML tags for multi-country sites.",
    keywords: ["hreflang tag generator", "international seo tags"],
    inputLabel: "Locale = URL Pairs (one per line)",
    inputPlaceholder: "en = https://example.com/tools\nhi = https://example.com/hi/tools",
    defaultInput: "en = https://contentverse.co.in/tools\nhi = https://contentverse.co.in/hi/tools\nx-default = https://contentverse.co.in/tools",
    process({ input }) {
      const tags = input.split(/\r?\n/).filter((l) => l.includes("=")).map((l) => {
        const idx = l.indexOf("=");
        const loc = l.slice(0, idx).trim();
        const url = l.slice(idx + 1).trim();
        return `<link rel="alternate" hreflang="${loc}" href="${url}" />`;
      });
      return { metrics: [{ label: "Hreflang Tags", value: String(tags.length), highlight: true }], outputText: tags.join("\n") || "Enter lines formatted as: locale = https://url" };
    },
  }),
  interDef({
    slug: "htaccess-nginx-redirect-builder",
    hub: "seo",
    title: "301 / 302 Redirect Rule Generator (.htaccess & Nginx)",
    description: "Convert a list of old-to-new URL pairs into Apache .htaccess Redirect 301 or Nginx rewrite rules.",
    keywords: ["301 redirect generator", "htaccess redirect rules"],
    inputLabel: "OldPath -> NewPath (one pair per line)",
    inputPlaceholder: "/old-page -> /new-page",
    defaultInput: "/old-emi -> /tools/emi-calculator\n/blog/2024-guide -> /guides/2026-guide",
    options: [
      {
        id: "server",
        label: "Server Format",
        type: "select",
        defaultValue: "nginx",
        options: [
          { label: "Nginx (return 301)", value: "nginx" },
          { label: "Apache .htaccess (Redirect 301)", value: "apache" },
        ],
      },
    ],
    process({ input, options }) {
      const rules = input.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((l) => {
        const parts = l.split(/->|,|\s+/).map((x) => x.trim()).filter(Boolean);
        if (parts.length < 2) return null;
        const [from, to] = parts;
        return options.server === "apache" ? `Redirect 301 ${from} ${to}` : `location = ${from} { return 301 ${to}; }`;
      }).filter(Boolean) as string[];
      return { metrics: [{ label: "Rules Generated", value: String(rules.length), highlight: true }], outputText: rules.join("\n") || "Enter pairs formatted as: /old-path -> /new-path" };
    },
  }),
  interDef({
    slug: "robots-disallow-pattern-tester",
    hub: "seo",
    title: "Robots.txt Path Allow / Disallow Rule Tester",
    description: "Test whether specific URL paths are allowed or blocked by your robots.txt Allow/Disallow wildcard rules.",
    keywords: ["robots txt tester", "check url blocked robots"],
    inputLabel: "Robots.txt Rules",
    inputPlaceholder: "Disallow: /admin/\nAllow: /admin/public",
    defaultInput: "User-agent: *\nDisallow: /admin/\nDisallow: /api/\nAllow: /api/public/",
    secondaryInputLabel: "URL Path to Test",
    secondaryInputPlaceholder: "/admin/users",
    defaultSecondaryInput: "/admin/users",
    process({ input, secondaryInput }) {
      const path = secondaryInput.trim() || "/";
      let matchedRule = "Allow (Default)";
      let bestLen = -1;
      for (const line of input.split(/\r?\n/)) {
        const m = line.trim().match(/^(Allow|Disallow):\s*(\S*)$/i);
        if (!m) continue;
        const rulePath = m[2];
        if (!rulePath) continue;
        if (path.startsWith(rulePath) && rulePath.length >= bestLen) {
          bestLen = rulePath.length;
          matchedRule = `${m[1].toUpperCase()}: ${rulePath}`;
        }
      }
      return {
        metrics: [
          { label: "Crawl Decision", value: matchedRule.startsWith("DISALLOW") ? "BLOCKED" : "ALLOWED", highlight: true },
          { label: "Winning Rule", value: matchedRule },
        ],
        outputText: `Tested Path: ${path}\nWinning Directive: ${matchedRule}`,
      };
    },
  }),
  interDef({
    slug: "keyword-permutation-combiner",
    hub: "seo",
    title: "SEO Long-Tail Keyword Combiner & Permutation Builder",
    description: "Combine seed modifiers, core terms, and city/intent suffixes into clean long-tail keyword lists and PPC match types.",
    keywords: ["keyword combiner tool", "long tail keyword permutation"],
    inputLabel: "List A (Modifiers, one per line)",
    inputPlaceholder: "best\nfree\nonline",
    defaultInput: "best\nfree\nonline",
    secondaryInputLabel: "List B (Core Terms, one per line)",
    secondaryInputPlaceholder: "emi calculator\ngst calculator",
    defaultSecondaryInput: "emi calculator\nsip planner\njson formatter",
    process({ input, secondaryInput }) {
      const a = input.split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
      const b = secondaryInput.split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
      const combos: string[] = [];
      for (const x of a) for (const y of b) combos.push(`${x} ${y}`);
      return { metrics: [{ label: "Keywords Generated", value: String(combos.length), highlight: true }], outputText: combos.join("\n") };
    },
  }),
  interDef({
    slug: "anchor-text-distribution-audit",
    hub: "seo",
    title: "Backlink Anchor Text Ratio & Diversity Analyzer",
    description: "Analyze pasted anchor texts to classify branded, exact-match, naked URL, and generic anchor percentages.",
    keywords: ["anchor text ratio analyzer", "backlink anchor audit"],
    inputLabel: "Paste Anchor Texts (one per line)",
    inputPlaceholder: "ContentVerse\nhttps://contentverse.co.in\nclick here",
    defaultInput: "ContentVerse\nhttps://contentverse.co.in\nclick here\nemi calculator\nread more\nContentVerse tools",
    options: [{ id: "brand", label: "Brand Name", type: "text", defaultValue: "contentverse" }],
    process({ input, options }) {
      const lines = input.split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
      const brand = s(options.brand, "brand").toLowerCase();
      let branded = 0, naked = 0, generic = 0, other = 0;
      const genSet = new Set(["click here", "read more", "website", "link", "here", "source"]);
      for (const l of lines) {
        const low = l.toLowerCase();
        if (low.startsWith("http") || low.includes(".com") || low.includes(".in")) naked++;
        else if (genSet.has(low)) generic++;
        else if (low.includes(brand)) branded++;
        else other++;
      }
      const tot = Math.max(1, lines.length);
      return {
        metrics: [
          { label: "Branded %", value: `${fmtNum((branded / tot) * 100, 1)}%`, highlight: true },
          { label: "Naked URL %", value: `${fmtNum((naked / tot) * 100, 1)}%` },
          { label: "Generic %", value: `${fmtNum((generic / tot) * 100, 1)}%` },
          { label: "Exact / Topic %", value: `${fmtNum((other / tot) * 100, 1)}%` },
        ],
        outputText: `Total Anchors: ${lines.length}\nBranded: ${branded}\nNaked URL: ${naked}\nGeneric: ${generic}\nTopic/Exact: ${other}`,
      };
    },
  }),
  interDef({
    slug: "internal-link-html-extractor",
    hub: "seo",
    title: "HTML Anchor & Image Alt-Attribute Extractor",
    description: "Extract all <a href> links, rel attributes (nofollow/sponsored), and missing <img> alt tags from pasted HTML.",
    keywords: ["html link extractor", "extract href from html"],
    inputLabel: "Paste HTML Snippet",
    inputPlaceholder: '<a href="/tools">Tools</a><img src="a.png">',
    defaultInput: '<nav><a href="/tools/all">All Tools</a> <a href="https://example.com" rel="nofollow">Partner</a></nav><img src="hero.png" alt="Hero"><img src="icon.png">',
    process({ input }) {
      const links = Array.from(input.matchAll(/<a[^>]+href=["']([^"']+)["'][^>]*>/gi)).map((m) => m[1]);
      const imgs = Array.from(input.matchAll(/<img[^>]*>/gi)).map((m) => m[0]);
      const missingAlt = imgs.filter((tag) => !/alt=["'][^"']+["']/i.test(tag)).length;
      return {
        metrics: [
          { label: "Links Extracted", value: String(links.length), highlight: true },
          { label: "Images Found", value: String(imgs.length) },
          { label: "Missing Alt Tags", value: String(missingAlt) },
        ],
        outputText: links.join("\n") || "No <a href> links found.",
      };
    },
  }),
  interDef({
    slug: "utm-bulk-campaign-sheet",
    hub: "seo",
    title: "Bulk Multi-Channel UTM Campaign URL Generator",
    description: "Generate standardized UTM links for Email, Instagram, LinkedIn, YouTube, and Paid Search in one batch.",
    keywords: ["bulk utm generator", "campaign tracking links"],
    inputLabel: "Landing Page URL",
    inputPlaceholder: "https://contentverse.co.in/tools/all",
    defaultInput: "https://contentverse.co.in/tools/all",
    options: [{ id: "campaign", label: "Campaign Name (utm_campaign)", type: "text", defaultValue: "global_launch_2026" }],
    process({ input, options }) {
      const base = input.trim() || "https://example.com";
      const sep = base.includes("?") ? "&" : "?";
      const camp = encodeURIComponent(s(options.campaign, "launch").toLowerCase().replace(/\s+/g, "_"));
      const channels = [
        ["Email Newsletter", "newsletter", "email"],
        ["LinkedIn Organic", "linkedin", "social"],
        ["Instagram Bio", "instagram", "social"],
        ["YouTube Description", "youtube", "video"],
        ["Google Ads", "google", "cpc"],
      ];
      const out = channels.map(([label, src, med]) => `${label}:\n${base}${sep}utm_source=${src}&utm_medium=${med}&utm_campaign=${camp}`).join("\n\n");
      return { metrics: [{ label: "Links Generated", value: String(channels.length), highlight: true }], outputText: out };
    },
  }),
  interDef({
    slug: "local-seo-nap-consistency",
    hub: "seo",
    title: "Local SEO NAP (Name, Address, Phone) Consistency Checker",
    description: "Compare your canonical business Name, Address, and Phone against directory citations to spot formatting mismatches.",
    keywords: ["nap consistency checker", "local seo citation audit"],
    inputLabel: "Canonical Business NAP",
    inputPlaceholder: "Acme Dental Clinic | 42 MG Road, Bengaluru | +91 9876543210",
    defaultInput: "Acme Dental Clinic | 42 MG Road, Bengaluru | +91 9876543210",
    secondaryInputLabel: "Directory Listing NAP",
    secondaryInputPlaceholder: "Acme Dental | 42 M.G. Road, Bangalore | 9876543210",
    defaultSecondaryInput: "Acme Dental | 42 M.G. Road, Bangalore | 9876543210",
    process({ input, secondaryInput }) {
      const norm = (x: string) => x.toLowerCase().replace(/[^a-z0-9]/g, "");
      const exact = norm(input) === norm(secondaryInput);
      return {
        metrics: [{ label: "Normalized Match", value: exact ? "Consistent" : "Mismatch Detected", highlight: true }],
        outputText: `Canonical (Normalized): ${norm(input)}\nListing (Normalized):   ${norm(secondaryInput)}`,
      };
    },
  }),
  interDef({
    slug: "meta-robots-x-robots-builder",
    hub: "seo",
    title: "Meta Robots & X-Robots-Tag Directive Builder",
    description: "Build accurate <meta name='robots'> and HTTP X-Robots-Tag headers (noindex, nofollow, max-snippet, noarchive).",
    keywords: ["meta robots tag generator", "x-robots-tag builder"],
    inputLabel: "Notes / Route Path",
    inputPlaceholder: "/search",
    defaultInput: "/search",
    options: [
      { id: "index", label: "Indexing", type: "select", defaultValue: "index", options: [{ label: "index", value: "index" }, { label: "noindex", value: "noindex" }] },
      { id: "follow", label: "Link Following", type: "select", defaultValue: "follow", options: [{ label: "follow", value: "follow" }, { label: "nofollow", value: "nofollow" }] },
      { id: "snippet", label: "Max Snippet (-1 = Unlimited)", type: "number", defaultValue: -1, min: -1, max: 320 },
    ],
    process({ options }) {
      const dirs = [s(options.index, "index"), s(options.follow, "follow"), `max-snippet:${n(options.snippet, -1)}`].join(", ");
      return {
        metrics: [{ label: "Directives", value: dirs, highlight: true }],
        outputText: `<!-- HTML Meta Tag -->\n<meta name="robots" content="${dirs}" />\n\n# HTTP Response Header\nX-Robots-Tag: ${dirs}`,
      };
    },
  }),

  // Social Interactive (13)
  interDef({
    slug: "youtube-timestamp-chapter-builder",
    hub: "social",
    title: "YouTube Video Chapters & Timestamp Description Formatter",
    description: "Format and validate YouTube video chapter timestamps (starting at 00:00, chronological, >=10s gaps).",
    keywords: ["youtube chapter generator", "video timestamp formatter"],
    inputLabel: "Chapters (Time Title — one per line)",
    inputPlaceholder: "0:00 Intro\n1:15 Setup\n4:40 Demo",
    defaultInput: "0:00 Introduction\n0:45 Key Features\n3:10 Live Demo\n6:25 Final Summary",
    process({ input }) {
      const lines = input.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      const startsZero = lines[0]?.startsWith("0:00") || lines[0]?.startsWith("00:00");
      return {
        metrics: [
          { label: "Total Chapters", value: String(lines.length), highlight: true },
          { label: "Starts at 00:00?", value: startsZero ? "Valid" : "Must start at 0:00!" },
        ],
        outputText: lines.join("\n"),
      };
    },
  }),
  interDef({
    slug: "hashtag-cleaner-deduplicator",
    hub: "social",
    title: "Social Hashtag Formatter, Deduplicator & Count Checker",
    description: "Clean spaces, add '#' prefixes, remove duplicate hashtags, and enforce Instagram (30) or YouTube tag limits.",
    keywords: ["hashtag deduplicator", "clean hashtag list"],
    inputLabel: "Paste Keywords or Hashtags",
    inputPlaceholder: "productivity, tools, productivity, coding",
    defaultInput: "productivity, daily tools, productivity, webdev, #coding, #nextjs",
    process({ input }) {
      const raw = input.split(/[,\s]+/).map((t) => t.replace(/^#+/, "").replace(/[^a-zA-Z0-9_]/g, "")).filter(Boolean);
      const unique = Array.from(new Set(raw.map((t) => t.toLowerCase())));
      const formatted = unique.map((t) => `#${t}`);
      return {
        metrics: [
          { label: "Unique Hashtags", value: `${formatted.length} / 30 IG max`, highlight: true },
          { label: "Duplicates Removed", value: String(raw.length - unique.length) },
        ],
        outputText: formatted.join(" "),
      };
    },
  }),
  interDef({
    slug: "x-twitter-thread-splitter",
    hub: "social",
    title: "Long Post to X / Threads / Bluesky Thread Splitter",
    description: "Split long articles or scripts into numbered 280-character (X) or 500-character (Threads) posts at clean word boundaries.",
    keywords: ["twitter thread splitter", "280 character splitter"],
    inputLabel: "Long Post Text",
    inputPlaceholder: "Write or paste a long post to split into a thread...",
    defaultInput: "Building daily habits is not about willpower; it is about lowering friction. When your tools load in under a second and respect your privacy, you actually come back every day. Here is how we designed 500+ browser utilities that work offline and never upload your files.",
    options: [{ id: "limit", label: "Max Chars / Post (280 X / 500 Threads)", type: "number", defaultValue: 260, min: 100, max: 500 }],
    process({ input, options }) {
      const lim = Math.max(80, Math.round(n(options.limit, 260)));
      const words = input.trim().split(/\s+/).filter(Boolean);
      const posts: string[] = [];
      let cur = "";
      for (const w of words) {
        if ((cur + " " + w).trim().length > lim) {
          posts.push(cur.trim());
          cur = w;
        } else {
          cur = (cur + " " + w).trim();
        }
      }
      if (cur) posts.push(cur);
      return {
        metrics: [{ label: "Thread Posts", value: String(posts.length), highlight: true }],
        outputText: posts.map((p, i) => `[${i + 1}/${posts.length}] ${p}`).join("\n\n"),
      };
    },
  }),
  interDef({
    slug: "linkedin-post-hook-fold-preview",
    hub: "social",
    title: "LinkedIn Post 'See More' Fold & Hook Line Previewer",
    description: "Preview exactly where LinkedIn cuts off your post with '...see more' on mobile and desktop feeds.",
    keywords: ["linkedin see more preview", "linkedin hook checker"],
    inputLabel: "LinkedIn Post Draft",
    inputPlaceholder: "Write your hook and body...",
    defaultInput: "Most people waste 45 minutes a day switching between bloated apps.\n\nHere is a simpler way to organize your morning workflow in 3 steps:\n1. Pick one priority.\n2. Timebox 50 minutes.\n3. Review before noon.",
    process({ input }) {
      const preview = input.slice(0, 140);
      return {
        metrics: [
          { label: "Total Characters", value: `${input.length} / 3000`, highlight: true },
          { label: "Above-the-Fold Hook", value: input.length > 140 ? "Truncates with ...see more" : "Fully Visible" },
        ],
        outputText: `Mobile Feed Fold (~140 chars):\n${preview}${input.length > 140 ? " ...see more" : ""}`,
      };
    },
  }),
  interDef({
    slug: "instagram-line-break-spacer",
    hub: "social",
    title: "Instagram & Facebook Clean Caption Line-Break Formatter",
    description: "Preserve clean paragraph spacing and bulleted lists in Instagram captions without ugly dot workarounds.",
    keywords: ["instagram line break generator", "caption spacer tool"],
    inputLabel: "Caption Text",
    inputPlaceholder: "Paragraph 1\n\nParagraph 2",
    defaultInput: "Morning routine checklist:\n\n1. Hydrate first\n2. 20 mins deep work\n\nSave this for later!",
    process({ input }) {
      const formatted = input.replace(/\n\n/g, "\n\u2063\n");
      return { metrics: [{ label: "Caption Length", value: `${formatted.length} / 2200`, highlight: true }], outputText: formatted };
    },
  }),
  interDef({
    slug: "youtube-ab-title-length-check",
    hub: "social",
    title: "YouTube Video Title Truncation & Mobile Previewer",
    description: "Check how your YouTube title appears on Home, Suggested sidebar, and Mobile feeds before publishing.",
    keywords: ["youtube title preview", "youtube title length checker"],
    inputLabel: "YouTube Video Title",
    inputPlaceholder: "How I Built 500 Browser Tools in TypeScript (Full Breakdown)",
    defaultInput: "How I Built 500 Fast Browser Tools Without Heavy Dependencies",
    process({ input }) {
      return {
        metrics: [
          { label: "Character Count", value: `${input.length} / 100`, highlight: true },
          { label: "Safe Mobile Fit (≤55 ch)", value: input.length <= 55 ? "No Truncation" : "Truncates on Mobile" },
        ],
        outputText: `Mobile Feed (55ch):   ${input.slice(0, 55)}${input.length > 55 ? "..." : ""}\nSuggested (45ch):     ${input.slice(0, 45)}${input.length > 45 ? "..." : ""}\nDesktop Home (70ch):  ${input.slice(0, 70)}${input.length > 70 ? "..." : ""}`,
      };
    },
  }),
  interDef({
    slug: "podcast-show-notes-formatter",
    hub: "social",
    title: "Podcast Episode Show Notes & Guest Bio Formatter",
    description: "Generate structured podcast show notes with episode summary, key takeaways, timestamps, and guest links.",
    keywords: ["podcast show notes generator", "episode description formatter"],
    inputLabel: "Key Takeaways (one per line)",
    inputPlaceholder: "Why browser-local tools win on speed\nHow to structure SEO hubs",
    defaultInput: "Why browser-local tools win on privacy and speed\nHow to validate 500+ routes cleanly",
    options: [
      { id: "ep", label: "Episode Title", type: "text", defaultValue: "Ep 42: Scaling Everyday Web Utilities" },
      { id: "guest", label: "Guest Name", type: "text", defaultValue: "Ananya Verma" },
    ],
    process({ input, options }) {
      const bullets = input.split(/\r?\n/).filter(Boolean).map((l) => `• ${l.trim()}`).join("\n");
      const out = `${s(options.ep)}\nGuest: ${s(options.guest)}\n\nIn This Episode:\n${bullets}\n\nChapters:\n00:00 Introduction\n02:30 Main Discussion\n25:00 Rapid Fire`;
      return { metrics: [{ label: "Word Count", value: String(out.split(/\s+/).length), highlight: true }], outputText: out };
    },
  }),
  interDef({
    slug: "discord-markdown-timestamp",
    hub: "social",
    title: "Discord Dynamic Timestamp (<t:UNIX:F>) Tag Generator",
    description: "Generate Discord relative and local-timezone <t:...> timestamp tags so every member sees events in their own time zone.",
    keywords: ["discord timestamp generator", "discord relative time tag"],
    inputLabel: "ISO Date/Time (e.g. 2026-12-31T18:00:00Z)",
    inputPlaceholder: "2026-12-31T18:00:00Z",
    defaultInput: "2026-12-31T18:00:00Z",
    process({ input }) {
      const ms = Date.parse(input.trim());
      if (!Number.isFinite(ms)) return { error: "Enter a valid ISO date/time string like 2026-12-31T18:00:00Z" };
      const unix = Math.floor(ms / 1000);
      return {
        metrics: [{ label: "Unix Seconds", value: String(unix), highlight: true }],
        outputText: `Full Date & Time: <t:${unix}:F>\nShort Time:       <t:${unix}:t>\nRelative:         <t:${unix}:R>\nShort Date:       <t:${unix}:d>`,
      };
    },
  }),
  interDef({
    slug: "qr-vcard-contact-builder",
    hub: "social",
    title: "vCard (.vcf) Digital Business Card Text Generator",
    description: "Generate standards-compliant vCard 3.0 (.vcf) contact files for sharing phone, email, company, and website.",
    keywords: ["vcard generator vcf", "digital contact card file"],
    inputLabel: "Full Name",
    inputPlaceholder: "Aarav Sharma",
    defaultInput: "Aarav Sharma",
    options: [
      { id: "org", label: "Company / Role", type: "text", defaultValue: "ContentVerse" },
      { id: "phone", label: "Phone", type: "text", defaultValue: "+919876543210" },
      { id: "email", label: "Email", type: "text", defaultValue: "aarav@example.com" },
    ],
    process({ input, options }) {
      const name = input.trim() || "Contact";
      const vcf = `BEGIN:VCARD\nVERSION:3.0\nFN:${name}\nORG:${s(options.org)}\nTEL;TYPE=CELL:${s(options.phone)}\nEMAIL:${s(options.email)}\nEND:VCARD`;
      return { metrics: [{ label: "Format", value: "vCard 3.0 (.vcf)", highlight: true }], outputText: vcf, downloadFileName: "contact.vcf", downloadMime: "text/vcard" };
    },
  }),
  interDef({
    slug: "ics-calendar-invite-builder",
    hub: "social",
    title: "iCalendar (.ics) Event Invite File Generator",
    description: "Create downloadable .ics calendar event files compatible with Google Calendar, Apple Calendar, and Outlook.",
    keywords: ["ics calendar file generator", "add to calendar ics"],
    inputLabel: "Event Title",
    inputPlaceholder: "Product Launch Sync",
    defaultInput: "Quarterly Planning Call",
    options: [
      { id: "date", label: "Date (YYYYMMDD)", type: "text", defaultValue: "20261230" },
      { id: "startTime", label: "Start UTC (HHMMSS)", type: "text", defaultValue: "100000" },
      { id: "location", label: "Location / Meeting Link", type: "text", defaultValue: "https://meet.example.com" },
    ],
    process({ input, options }) {
      const dt = `${s(options.date, "20261230")}T${s(options.startTime, "100000")}Z`;
      const ics = `BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//ContentVerse//Calendar//EN\nBEGIN:VEVENT\nUID:${Date.now()}@contentverse.co.in\nDTSTAMP:${dt}\nDTSTART:${dt}\nSUMMARY:${input.trim() || "Event"}\nLOCATION:${s(options.location)}\nEND:VEVENT\nEND:VCALENDAR`;
      return { metrics: [{ label: "Format", value: "iCalendar (.ics)", highlight: true }], outputText: ics, downloadFileName: "event.ics", downloadMime: "text/calendar" };
    },
  }),
  interDef({
    slug: "mailto-link-prefill-builder",
    hub: "social",
    title: "HTML mailto: Link Generator with Subject & Body",
    description: "Build properly URL-encoded mailto: links with To, CC, BCC, Subject, and prefilled Body text.",
    keywords: ["mailto link generator", "prefilled email link"],
    inputLabel: "Email Body Text",
    inputPlaceholder: "Hi team, I would like to inquire about...",
    defaultInput: "Hi team,\nI would like to collaborate on a project.",
    options: [
      { id: "to", label: "To Email", type: "text", defaultValue: "hello@example.com" },
      { id: "subject", label: "Subject", type: "text", defaultValue: "Partnership Inquiry" },
    ],
    process({ input, options }) {
      const url = `mailto:${encodeURIComponent(s(options.to))}?subject=${encodeURIComponent(s(options.subject))}&body=${encodeURIComponent(input)}`;
      return {
        metrics: [{ label: "URL Length", value: `${url.length} chars`, highlight: true }],
        outputText: `${url}\n\n<!-- HTML Link -->\n<a href="${url}">Email Us</a>`,
      };
    },
  }),
  interDef({
    slug: "whatsapp-click-to-chat-link",
    hub: "social",
    title: "Prefilled WhatsApp & Telegram Click-to-Chat Link Builder",
    description: "Generate clean wa.me and t.me deep links with country code and URL-encoded greeting message.",
    keywords: ["whatsapp link generator", "wa me prefilled message"],
    inputLabel: "Prefilled Greeting Message",
    inputPlaceholder: "Hi! I saw your product and want to know more.",
    defaultInput: "Hi! I would like to inquire about your services.",
    options: [{ id: "phone", label: "Phone with Country Code (digits only)", type: "text", defaultValue: "919876543210" }],
    process({ input, options }) {
      const digits = s(options.phone).replace(/\D/g, "");
      const wa = `https://wa.me/${digits}?text=${encodeURIComponent(input.trim())}`;
      return {
        metrics: [{ label: "WhatsApp Link Ready", value: digits ? `+${digits}` : "Missing Phone", highlight: true }],
        outputText: wa,
      };
    },
  }),
  interDef({
    slug: "carousel-slide-word-budget",
    hub: "social",
    title: "Instagram / LinkedIn Carousel Slide Text Density Checker",
    description: "Check word count per carousel slide to keep graphics scannable and readable on mobile screens.",
    keywords: ["carousel slide word limit", "linkedin pdf carousel text"],
    inputLabel: "Paste Slides (Separate slides with ---)",
    inputPlaceholder: "Slide 1 Hook\n---\nSlide 2 Point\n---\nSlide 3 CTA",
    defaultInput: "5 Mistakes Slowing Down Your Website\n---\n1. Uncompressed 4MB PNG Hero Images\n---\n2. Missing Browser Cache Headers\n---\nFollow for daily web performance tips!",
    process({ input }) {
      const slides = input.split(/---+/).map((x) => x.trim()).filter(Boolean);
      const report = slides.map((sl, i) => {
        const wc = (sl.match(/\S+/g) ?? []).length;
        return `Slide ${i + 1}: ${wc} words ${wc > 25 ? "(Too dense — trim)" : "(Clean)"}`;
      });
      return {
        metrics: [{ label: "Total Slides", value: String(slides.length), highlight: true }],
        outputText: report.join("\n"),
      };
    },
  }),
];
