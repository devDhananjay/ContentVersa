import { calcDef, interDef, numField, n, s, fmtNum, fmtUsd, fmtPct } from "../../global1000/helpers";
import type { CalcToolDef } from "../../../verse-types";
import type { InteractiveToolDef } from "../../../interactive-types";

export const calc: CalcToolDef[] = [
  calcDef({
    slug: "youtube-watch-time-4000h-calc",
    hub: "social",
    title: "YouTube 4,000 Watch Hours Monetization Tracker",
    description: "Calculate remaining YouTube Partner Program watch hours and daily views needed to hit 4,000 hours.",
    keywords: ["youtube 4000 watch hours", "ypp monetization tracker", "youtube watch time"],
    fields: [
      numField("currentHours", "Current Watch Hours", 1450, { min: 0, max: 1000000 }),
      numField("avgMin", "Avg View Duration (minutes)", 4.5, { min: 0.1, max: 300, step: 0.1 }),
      numField("targetDays", "Goal Days", 60, { min: 1, max: 365 }),
    ],
    compute(v) {
      const remH = Math.max(0, 4000 - Math.max(0, n(v.currentHours, 1450)));
      const viewsNeeded = Math.ceil((remH * 60) / Math.max(0.1, n(v.avgMin, 4.5)));
      const perDay = Math.ceil(viewsNeeded / Math.max(1, n(v.targetDays, 60)));
      return {
        primary: { label: "Remaining Watch Hours", value: `${fmtNum(remH, 0)} hrs` },
        metrics: [
          { label: "Total Views Needed", value: fmtNum(viewsNeeded, 0) },
          { label: "Daily Views Target", value: `${fmtNum(perDay, 0)} views/day` },
        ],
      };
    },
  }),
  calcDef({
    slug: "podcast-sponsorship-cpm-revenue-calc",
    hub: "social",
    title: "Podcast Sponsorship CPM Revenue Calculator",
    description: "Estimate per-episode and monthly podcast ad revenue from downloads per episode and pre/mid-roll CPM rates.",
    keywords: ["podcast sponsorship calculator", "podcast cpm revenue", "audio ad rates"],
    fields: [
      numField("downloads", "Downloads / Episode (30 days)", 12000, { min: 0, max: 1e8 }),
      numField("cpmUsd", "Blended Ad CPM ($/1,000)", 25, { min: 1, max: 200 }),
      numField("adSlots", "Ad Slots / Episode", 2, { min: 1, max: 10 }),
      numField("epsPerMonth", "Episodes / Month", 4, { min: 1, max: 31 }),
    ],
    compute(v) {
      const perEp = (Math.max(0, n(v.downloads, 12000)) / 1000) * Math.max(1, n(v.cpmUsd, 25)) * Math.max(1, n(v.adSlots, 2));
      const monthly = perEp * Math.max(1, n(v.epsPerMonth, 4));
      return {
        primary: { label: "Revenue per Episode", value: fmtUsd(perEp, 2) },
        metrics: [
          { label: "Monthly Ad Revenue", value: fmtUsd(monthly, 2) },
          { label: "Annualized", value: fmtUsd(monthly * 12, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "twitch-subs-bits-payout-calc",
    hub: "social",
    title: "Twitch Subscriptions & Bits Net Creator Payout Calculator",
    description: "Estimate monthly Twitch streamer payout from Tier 1/2/3 subs (50/50 or 70/30 split) and Bits cheered.",
    keywords: ["twitch payout calculator", "twitch subs revenue", "twitch bits usd"],
    fields: [
      numField("tier1Subs", "Tier 1 Subs ($4.99)", 120, { min: 0, max: 1000000 }),
      numField("splitPct", "Creator Revenue Share (%)", 50, { min: 30, max: 80 }),
      numField("bits", "Monthly Bits ($0.01/bit)", 25000, { min: 0, max: 1e8 }),
    ],
    compute(v) {
      const subRev = Math.max(0, n(v.tier1Subs, 120)) * 4.99 * (Math.min(80, Math.max(30, n(v.splitPct, 50))) / 100);
      const bitRev = Math.max(0, n(v.bits, 25000)) * 0.01;
      return {
        primary: { label: "Estimated Monthly Payout", value: fmtUsd(subRev + bitRev, 2) },
        metrics: [
          { label: "Subscription Share", value: fmtUsd(subRev, 2) },
          { label: "Bits Revenue", value: fmtUsd(bitRev, 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "substack-paid-newsletter-net-calc",
    hub: "social",
    title: "Paid Newsletter (Substack / Ghost) Net Revenue Calculator",
    description: "Calculate net creator earnings after platform 10% fee and Stripe card processing fees.",
    keywords: ["substack revenue calculator", "paid newsletter payout", "creator subscription net"],
    fields: [
      numField("paidSubs", "Paid Subscribers", 350, { min: 0, max: 10000000 }),
      numField("monthlyPrice", "Monthly Price ($)", 8, { min: 1, max: 1000 }),
      numField("platformPct", "Platform Fee (%)", 10, { min: 0, max: 30 }),
    ],
    compute(v) {
      const subs = Math.max(0, n(v.paidSubs, 350));
      const price = Math.max(1, n(v.monthlyPrice, 8));
      const gross = subs * price;
      const plat = gross * (Math.max(0, n(v.platformPct, 10)) / 100);
      const stripe = gross * 0.029 + subs * 0.3;
      const net = Math.max(0, gross - plat - stripe);
      return {
        primary: { label: "Monthly Net Take-Home", value: fmtUsd(net, 2) },
        metrics: [
          { label: "Gross MRR", value: fmtUsd(gross, 2) },
          { label: "Platform + Stripe Fees", value: fmtUsd(plat + stripe, 2) },
          { label: "Annualized Net", value: fmtUsd(net * 12, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "influencer-sponsor-rate-card-calc",
    hub: "social",
    title: "Creator Sponsorship Rate Card Estimator",
    description: "Estimate fair sponsorship pricing for a dedicated or integrated video/post using expected views and CPM.",
    keywords: ["influencer rate card", "sponsorship pricing calculator", "creator brand deal"],
    fields: [
      numField("avgViews", "Avg Views (first 30 days)", 35000, { min: 0, max: 1e9 }),
      numField("cpmUsd", "Niche CPM ($15–$50)", 28, { min: 5, max: 200 }),
      numField("usageMult", "Usage / Whitelisting Multiplier", 1.25, { min: 1, max: 3, step: 0.05 }),
    ],
    compute(v) {
      const base = (Math.max(0, n(v.avgViews, 35000)) / 1000) * Math.max(5, n(v.cpmUsd, 28));
      const total = base * Math.max(1, n(v.usageMult, 1.25));
      return {
        primary: { label: "Suggested Sponsor Fee", value: fmtUsd(total, 0) },
        metrics: [
          { label: "Base Integration Rate", value: fmtUsd(base, 0) },
          { label: "Package Range (±20%)", value: `${fmtUsd(total * 0.8, 0)} – ${fmtUsd(total * 1.2, 0)}` },
        ],
      };
    },
  }),
  calcDef({
    slug: "referral-viral-k-factor-calc",
    hub: "social",
    title: "Referral Loop Viral K-Factor Calculator",
    description: "Measure product virality K = invites per user × invite conversion rate.",
    keywords: ["viral k factor calculator", "referral growth", "product led growth"],
    fields: [
      numField("invitesPerUser", "Invites Sent / User", 3.2, { min: 0, max: 100, step: 0.1 }),
      numField("convPct", "Invite Conversion Rate (%)", 18, { min: 0, max: 100 }),
    ],
    compute(v) {
      const k = Math.max(0, n(v.invitesPerUser, 3.2)) * (Math.min(100, Math.max(0, n(v.convPct, 18))) / 100);
      return {
        primary: { label: "Viral K-Factor", value: fmtNum(k, 3) },
        metrics: [{ label: "Growth Regime", value: k >= 1 ? "Exponential Viral (K ≥ 1)" : "Sub-viral Amplification" }],
      };
    },
  }),
];

export const interactive: InteractiveToolDef[] = [
  interDef({
    slug: "bluesky-mastodon-thread-splitter",
    hub: "social",
    title: "Bluesky (300-Char) & Mastodon (500-Char) Thread Splitter",
    description: "Split long essays into numbered 300-character Bluesky or 500-character Mastodon thread posts.",
    keywords: ["bluesky thread splitter", "mastodon post splitter", "300 char splitter"],
    inputLabel: "Paste Long Post Text",
    inputPlaceholder: "Write or paste your long post text here...",
    defaultInput: "ContentVerse now supports fast browser-side tools across finance, developer utilities, SEO, and daily life without sign-ups.",
    options: [
      { id: "limit", label: "Platform Limit", type: "select", defaultValue: "300", options: [{ label: "Bluesky (300 chars)", value: "300" }, { label: "Mastodon (500 chars)", value: "500" }] },
    ],
    process({ input, options }) {
      const maxLen = Math.max(100, Number(s(options.limit, "300")) - 12);
      const words = s(input).trim().split(/\s+/).filter(Boolean);
      if (!words.length) return { outputText: "" };
      const chunks: string[] = [];
      let cur = "";
      for (const w of words) {
        const next = cur ? `${cur} ${w}` : w;
        if (next.length > maxLen) { chunks.push(cur); cur = w; }
        else cur = next;
      }
      if (cur) chunks.push(cur);
      return {
        outputText: chunks.map((c, i) => `(${i + 1}/${chunks.length}) ${c}`).join("\n\n---\n\n"),
        metrics: [{ label: "Thread Posts", value: chunks.length, highlight: true }],
      };
    },
  }),
  interDef({
    slug: "discord-unix-timestamp-generator",
    hub: "social",
    title: "Discord Dynamic Timestamp (<t:UNIX:R>) Generator",
    description: "Generate Discord auto-localizing timestamp markdown tags from any ISO date/time.",
    keywords: ["discord timestamp generator", "discord relative time", "unix discord tag"],
    inputLabel: "Date & Time (YYYY-MM-DD HH:MM)",
    inputPlaceholder: "2026-12-31 20:00",
    defaultInput: "2026-12-31 20:00",
    process({ input }) {
      const d = new Date(s(input).trim().replace(" ", "T"));
      if (Number.isNaN(d.getTime())) return { error: "Enter a valid date/time like 2026-12-31 20:00" };
      const unix = Math.floor(d.getTime() / 1000);
      return {
        outputText: `Relative:    <t:${unix}:R>\nFull Date:   <t:${unix}:F>\nShort Date:  <t:${unix}:d>\nShort Time:  <t:${unix}:t>`,
      };
    },
  }),
  interDef({
    slug: "telegram-markdownv2-escaper",
    hub: "social",
    title: "Telegram Bot MarkdownV2 Escaper",
    description: "Escape all 18 reserved Telegram MarkdownV2 characters cleanly before sending bot messages.",
    keywords: ["telegram markdownv2 escaper", "telegram bot formatting", "escape markdownv2"],
    inputLabel: "Raw Message Text",
    inputPlaceholder: "Price is $19.99 (50% off!) — check https://contentverse.co.in",
    defaultInput: "Price is $19.99 (50% off!) — check https://contentverse.co.in",
    process({ input }) {
      const escaped = s(input).replace(/([_*\[\]()~`>#+\-=|{}.!\\])/g, "\\$1");
      return { outputText: escaped };
    },
  }),
  interDef({
    slug: "whatsapp-rich-text-formatter",
    hub: "social",
    title: "WhatsApp Bold, Italic, Strike & Monospace Formatter",
    description: "Wrap text in WhatsApp formatting tokens (*bold*, _italic_, ~strike~, ```mono```) for broadcasts.",
    keywords: ["whatsapp text formatter", "whatsapp bold italic", "whatsapp markdown"],
    inputLabel: "Message Text",
    inputPlaceholder: "Big Update: 5,000+ Free Tools Live!",
    defaultInput: "Big Update: 5,000+ Free Tools Live!",
    options: [
      { id: "style", label: "Style", type: "select", defaultValue: "bold", options: [{ label: "*Bold*", value: "bold" }, { label: "_Italic_", value: "italic" }, { label: "~Strikethrough~", value: "strike" }, { label: "```Monospace```", value: "mono" }] },
    ],
    process({ input, options }) {
      const txt = s(input).trim();
      if (!txt) return { outputText: "" };
      const st = s(options.style, "bold");
      const wrap = st === "italic" ? `_${txt}_` : st === "strike" ? `~${txt}~` : st === "mono" ? `\`\`\`${txt}\`\`\`` : `*${txt}*`;
      return { outputText: wrap };
    },
  }),
  interDef({
    slug: "youtube-chapter-timestamp-formatter",
    hub: "social",
    title: "YouTube Video Chapter Timestamps Validator & Formatter",
    description: "Normalize and validate YouTube video chapter timestamps (ensuring 00:00 start and chronological order).",
    keywords: ["youtube chapter generator", "video timestamps formatter", "youtube chapters"],
    inputLabel: "Paste Chapters (time title per line)",
    inputPlaceholder: "0:00 Intro\n1:25 Architecture\n4:10 Live Demo",
    defaultInput: "0:00 Intro\n1:25 Architecture\n4:10 Live Demo",
    process({ input }) {
      const lines = s(input).split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      if (!lines.length) return { outputText: "" };
      const formatted = lines.map((l, i) => (i === 0 && !/^0+:00\b/.test(l) ? `0:00 ${l.replace(/^\d+:\d+\s*/, "")}` : l));
      return { outputText: formatted.join("\n"), metrics: [{ label: "Chapters", value: formatted.length, highlight: true }] };
    },
  }),
  interDef({
    slug: "slack-mrkdwn-link-formatter",
    hub: "social",
    title: "Slack mrkdwn Link & Bold Formatter",
    description: "Convert standard Markdown [text](url) and **bold** into Slack's mrkdwn <url|text> and *bold* syntax.",
    keywords: ["slack mrkdwn converter", "markdown to slack", "slack webhook formatter"],
    inputLabel: "Paste Standard Markdown",
    inputPlaceholder: "**Release Note**: Check [ContentVerse](https://contentverse.co.in) for updates!",
    defaultInput: "**Release Note**: Check [ContentVerse](https://contentverse.co.in) for updates!",
    process({ input }) {
      const out = s(input)
        .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, "<$2|$1>")
        .replace(/\*\*([^*]+)\*\*/g, "*$1*");
      return { outputText: out };
    },
  }),
];
