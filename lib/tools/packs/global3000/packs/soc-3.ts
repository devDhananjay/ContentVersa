import { calcDef, interDef, numField, txtField, n, s, fmtNum, fmtPct, fmtUsd } from "../../global1000/helpers";
import type { CalcToolDef } from "../../../verse-types";
import type { InteractiveToolDef } from "../../../interactive-types";

export const calc: CalcToolDef[] = [
  calcDef({
    slug: "youtube-4000-watch-hours-planner-calc",
    hub: "social",
    title: "YouTube 4,000 Watch Hours Monetization Planner",
    description: "Calculate how many videos or daily views you need to reach YouTube Partner Program's 4,000-hour threshold.",
    keywords: ["youtube 4000 watch hours", "monetization calculator", "ypp tracker"],
    fields: [
      numField("currentHrs", "Current Watch Hours (Last 12 mo)", 1200, { min: 0, max: 1e7 }),
      numField("avgWatchMin", "Avg Watch Duration per View (min)", 4.5, { min: 0.2, max: 180, step: 0.5 }),
      numField("dailyViews", "Current Daily Views", 350, { min: 1, max: 1e8 }),
    ],
    compute(v) {
      const remHrs = Math.max(0, 4000 - Math.max(0, n(v.currentHrs, 1200)));
      const hrsPerDay = (Math.max(1, n(v.dailyViews, 350)) * Math.max(0.2, n(v.avgWatchMin, 4.5))) / 60;
      const daysNeeded = remHrs / Math.max(0.01, hrsPerDay);
      return {
        primary: { label: "Estimated Days to 4,000h", value: `${Math.ceil(daysNeeded)} days` },
        metrics: [
          { label: "Remaining Watch Hours", value: `${fmtNum(remHrs, 0)} hrs` },
          { label: "Current Daily Watch Hours", value: `${fmtNum(hrsPerDay, 1)} hrs/day` },
        ],
      };
    },
  }),
  calcDef({
    slug: "uncompressed-wav-audio-size-calc",
    hub: "social",
    title: "Uncompressed WAV / PCM Audio File Size Calculator",
    description: "Calculate exact studio WAV audio size from sample rate (44.1/48/96 kHz), bit depth (16/24-bit), channels, and duration.",
    keywords: ["wav file size calculator", "audio sample rate bitrate", "podcast storage"],
    fields: [
      numField("sampleKhz", "Sample Rate (kHz, e.g. 48)", 48, { min: 8, max: 384 }),
      numField("bitDepth", "Bit Depth (16, 24, or 32)", 24, { min: 8, max: 32 }),
      numField("channels", "Channels (1=Mono, 2=Stereo)", 2, { min: 1, max: 16 }),
      numField("minutes", "Duration (minutes)", 60, { min: 0.1, max: 10000 }),
    ],
    compute(v) {
      const bps = Math.max(8, n(v.sampleKhz, 48)) * 1000 * Math.max(8, n(v.bitDepth, 24)) * Math.max(1, n(v.channels, 2));
      const mb = (bps * Math.max(0.1, n(v.minutes, 60)) * 60) / 8 / (1024 * 1024);
      return {
        primary: { label: "WAV File Size", value: mb >= 1024 ? `${fmtNum(mb / 1024, 2)} GB` : `${fmtNum(mb, 1)} MB` },
        metrics: [{ label: "Bitrate", value: `${fmtNum(bps / 1000, 0)} kbps` }],
      };
    },
  }),
  calcDef({
    slug: "creator-sponsorship-rate-card-calc",
    hub: "social",
    title: "Creator / Influencer Sponsorship Rate Card Calculator",
    description: "Estimate fair sponsored integration pricing from average views, niche CPM, and engagement multiplier.",
    keywords: ["influencer rate card calculator", "youtube sponsorship price", "creator cpm"],
    fields: [
      numField("avgViews", "Average Views per Video / Reel", 30000, { min: 500, max: 1e8 }),
      numField("nicheCpm", "Niche Sponsorship CPM ($20–$60)", 30, { min: 5, max: 150 }),
      numField("mult", "Exclusivity / Usage Multiplier (1.0–2.0)", 1.25, { min: 1, max: 3, step: 0.05 }),
    ],
    compute(v) {
      const base = (Math.max(500, n(v.avgViews, 30000)) / 1000) * Math.max(5, n(v.nicheCpm, 30));
      const rec = base * Math.max(1, n(v.mult, 1.25));
      return {
        primary: { label: "Recommended Sponsor Fee", value: fmtUsd(rec, 0) },
        metrics: [{ label: "Base Integration Rate", value: fmtUsd(base, 0) }],
      };
    },
  }),
  calcDef({
    slug: "reading-speaking-time-wpm-calc",
    hub: "social",
    title: "Article Reading Time & Speech Duration Estimator",
    description: "Convert total word count into silent reading time (238 WPM) and presentation speaking time (130 WPM).",
    keywords: ["reading time calculator", "speech duration word count", "wpm script"],
    fields: [numField("words", "Total Word Count", 1500, { min: 10, max: 1e7 })],
    compute(v) {
      const w = Math.max(10, n(v.words, 1500));
      return {
        primary: { label: "Silent Reading Time (238 WPM)", value: `${fmtNum(w / 238, 1)} min` },
        metrics: [
          { label: "Presentation / Voiceover (130 WPM)", value: `${fmtNum(w / 130, 1)} min` },
          { label: "Fast Podcast Pace (160 WPM)", value: `${fmtNum(w / 160, 1)} min` },
        ],
      };
    },
  }),
];

export const interactive: InteractiveToolDef[] = [
  interDef({
    slug: "utm-campaign-url-builder",
    hub: "social",
    title: "UTM Campaign Tracking Link Builder",
    description: "Build clean, error-free Google Analytics UTM tracking URLs with `utm_source`, `utm_medium`, and `utm_campaign`.",
    keywords: ["utm builder", "campaign url builder", "ga4 tracking link"],
    inputLabel: "Destination Landing Page URL",
    inputPlaceholder: "https://contentverse.co.in/tools",
    defaultInput: "https://contentverse.co.in/tools",
    options: [
      txtField("source", "utm_source", "instagram", "google / newsletter"),
      txtField("medium", "utm_medium", "social", "cpc / email / social"),
      txtField("campaign", "utm_campaign", "spring_launch", "campaign_name"),
    ],
    process({ input, options }) {
      const base = s(input).trim();
      if (!/^https?:\/\//i.test(base)) return { error: "Enter a valid http:// or https:// destination URL." };
      try {
        const u = new URL(base);
        const src = s(options.source, "instagram").trim();
        const med = s(options.medium, "social").trim();
        const cmp = s(options.campaign, "launch").trim();
        if (src) u.searchParams.set("utm_source", src);
        if (med) u.searchParams.set("utm_medium", med);
        if (cmp) u.searchParams.set("utm_campaign", cmp);
        return { outputText: u.toString() };
      } catch {
        return { error: "Malformed destination URL." };
      }
    },
  }),
  interDef({
    slug: "x-linkedin-thread-chunker",
    hub: "social",
    title: "X (Twitter) & Threads Auto-Thread Splitter",
    description: "Split long-form articles or essays into numbered, 270-character-safe social thread posts on word boundaries.",
    keywords: ["twitter thread splitter", "x thread maker", "post chunker"],
    inputLabel: "Long-Form Post or Article Text",
    inputPlaceholder: "Paste a long paragraph to split into a numbered thread...",
    defaultInput: "Building daily-use utilities requires focusing on speed, accuracy, and privacy. Instead of forcing users through sign-up walls or heavy ad-filled pages, clean client-side tools solve problems in seconds. Bookmark your favorite converters, test edge cases carefully, and keep every workflow fast on mobile.",
    process({ input }) {
      const words = s(input).trim().split(/\s+/).filter(Boolean);
      if (!words.length) return { error: "Paste some text to split." };
      const chunks: string[] = [];
      let cur = "";
      for (const w of words) {
        if ((cur + " " + w).trim().length > 260) {
          chunks.push(cur.trim());
          cur = w;
        } else {
          cur = (cur + " " + w).trim();
        }
      }
      if (cur.trim()) chunks.push(cur.trim());
      const numbered = chunks.map((c, i) => `[${i + 1}/${chunks.length}]\n${c}`);
      return { outputText: numbered.join("\n\n---\n\n"), metrics: [{ label: "Total Posts", value: String(chunks.length) }] };
    },
  }),
  interDef({
    slug: "hashtag-dedupe-counter-tool",
    hub: "social",
    title: "Hashtag Deduplicator, Formatter & Counter",
    description: "Clean, lowercase, prefix `#`, and deduplicate messy hashtag lists for Instagram, TikTok, and YouTube.",
    keywords: ["hashtag cleaner", "hashtag counter", "instagram tags"],
    inputLabel: "Keywords or Hashtags (space or comma separated)",
    inputPlaceholder: "#tools, Productivity, #TOOLS, #ai",
    defaultInput: "#ContentVerse, productivity, #Tools, #ai, productivity, #developer",
    process({ input }) {
      const tokens = s(input).split(/[\s,]+/).map((t) => t.trim().replace(/^#+/, "").toLowerCase().replace(/[^a-z0-9_]/g, "")).filter(Boolean);
      if (!tokens.length) return { error: "Enter keywords or hashtags." };
      const uniq = [...new Set(tokens)].map((t) => `#${t}`);
      return {
        outputText: uniq.join(" "),
        metrics: [{ label: "Unique Hashtags", value: String(uniq.length) }],
      };
    },
  }),
];
