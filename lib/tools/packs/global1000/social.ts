import type { CalcToolDef } from "../../verse-types";
import type { InteractiveToolDef } from "../../interactive-types";
import { calcDef, clamp, fmtNum, fmtPct, fmtUsd, interDef, n, numField, s } from "./helpers";

export const global1000SocialCalc: CalcToolDef[] = [
  calcDef({
    slug: "youtube-shorts-rpm-revenue-calc",
    hub: "social",
    title: "YouTube Shorts Views & RPM Earnings Estimator",
    description: "Estimate YouTube Shorts creator revenue from monthly views and regional RPM ($0.03–$0.15 per 1K views).",
    keywords: ["youtube shorts rpm", "shorts revenue calculator", "creator monetization"],
    fields: [
      numField("viewsM", "Monthly Shorts Views (Millions)", 5, { min: 0.01, step: 0.5 }),
      numField("rpmUsd", "Estimated RPM ($ per 1K views)", 0.07, { min: 0.01, max: 1, step: 0.01 }),
    ],
    compute: (v) => {
      const views = Math.max(0.01, n(v.viewsM, 5)) * 1_000_000;
      const rev = (views / 1000) * Math.max(0.01, n(v.rpmUsd, 0.07));
      return { primary: { label: "Estimated Monthly Revenue", value: fmtUsd(rev, 2), hint: `Annualized: ${fmtUsd(rev * 12, 0)}` } };
    },
  }),
  calcDef({
    slug: "podcast-sponsorship-cpm-revenue",
    hub: "social",
    title: "Podcast Episode Sponsorship & CPM Revenue Calculator",
    description: "Calculate pre-roll ($18 CPM) and mid-roll ($25 CPM) ad revenue per podcast episode from 30-day downloads.",
    keywords: ["podcast sponsorship cpm", "podcast ad revenue", "creator cpm"],
    fields: [
      numField("downloads", "30-Day Downloads / Episode", 15000, { min: 100, step: 500 }),
      numField("preRollCpm", "Pre-Roll CPM ($)", 18, { min: 1, step: 2 }),
      numField("midRollCpm", "Mid-Roll CPM ($)", 25, { min: 1, step: 2 }),
    ],
    compute: (v) => {
      const k = Math.max(100, n(v.downloads, 15000)) / 1000;
      const rev = k * (Math.max(1, n(v.preRollCpm, 18)) + Math.max(1, n(v.midRollCpm, 25)));
      return { primary: { label: "Total Revenue / Episode", value: fmtUsd(rev, 2), hint: `4 episodes/month: ${fmtUsd(rev * 4, 0)}/mo` } };
    },
  }),
  calcDef({
    slug: "linkedin-engagement-rate-calc",
    hub: "social",
    title: "LinkedIn Post Engagement Rate & Virality Scorer",
    description: "Calculate LinkedIn engagement rate by impressions from reactions, comments, and reposts.",
    keywords: ["linkedin engagement rate", "linkedin post analytics"],
    fields: [
      numField("impressions", "Post Impressions", 25000, { min: 10, step: 500 }),
      numField("reactions", "Reactions / Likes", 320, { min: 0, step: 10 }),
      numField("comments", "Comments", 45, { min: 0, step: 5 }),
      numField("reposts", "Reposts", 18, { min: 0, step: 2 }),
    ],
    compute: (v) => {
      const imp = Math.max(10, n(v.impressions, 25000));
      const weighted = Math.max(0, n(v.reactions, 320)) + Math.max(0, n(v.comments, 45)) + Math.max(0, n(v.reposts, 18));
      const er = (weighted / imp) * 100;
      return { primary: { label: "Impression Engagement Rate", value: fmtPct(er, 2), hint: er >= 3 ? "Strong viral reach (≥3%)" : er >= 1.5 ? "Healthy engagement" : "Below average" } };
    },
  }),
  calcDef({
    slug: "substack-paid-newsletter-mrr-calc",
    hub: "social",
    title: "Paid Newsletter (Substack / Ghost) Net MRR Calculator",
    description: "Calculate net creator MRR after platform 10% fee and Stripe 2.9% + $0.30 processing fees.",
    keywords: ["substack revenue calculator", "paid newsletter mrr", "creator subscription"],
    fields: [
      numField("paidSubs", "Paid Subscribers", 800, { min: 1, step: 50 }),
      numField("monthlyPrice", "Monthly Subscription ($)", 8, { min: 1, step: 1 }),
      numField("platformFeePct", "Platform Fee (Substack=10%, Ghost=0%)", 10, { min: 0, max: 30, step: 1 }),
    ],
    compute: (v) => {
      const subs = Math.max(1, n(v.paidSubs, 800));
      const price = Math.max(1, n(v.monthlyPrice, 8));
      const gross = subs * price;
      const platFee = gross * (clamp(n(v.platformFeePct, 10), 0, 30) / 100);
      const stripeFee = gross * 0.029 + subs * 0.3;
      const net = Math.max(0, gross - platFee - stripeFee);
      return { primary: { label: "Net Monthly Take-Home", value: fmtUsd(net, 0), hint: `Gross: ${fmtUsd(gross, 0)} · Fees: ${fmtUsd(platFee + stripeFee, 0)}` } };
    },
  }),
  calcDef({
    slug: "youtube-watch-hours-monetization-eta",
    hub: "social",
    title: "YouTube 4,000 Watch Hours Monetization ETA Calculator",
    description: "Estimate days/weeks to reach the 4,000 public watch-hour YPP threshold from daily views and average view duration.",
    keywords: ["youtube 4000 watch hours", "ypp monetization eta", "watch time calculator"],
    fields: [
      numField("currentHrs", "Current Watch Hours", 1200, { min: 0, max: 4000, step: 100 }),
      numField("dailyViews", "Average Daily Long-Form Views", 450, { min: 1, step: 50 }),
      numField("avgMinsWatched", "Avg View Duration (mins)", 4.5, { min: 0.2, step: 0.5 }),
    ],
    compute: (v) => {
      const remHrs = Math.max(0, 4000 - n(v.currentHrs, 1200));
      const dailyHrs = (Math.max(1, n(v.dailyViews, 450)) * Math.max(0.2, n(v.avgMinsWatched, 4.5))) / 60;
      const days = Math.ceil(remHrs / Math.max(0.01, dailyHrs));
      return { primary: { label: "Days to 4,000 Watch Hours", value: remHrs === 0 ? "Goal Reached!" : `${days} days`, hint: `Earning ~${fmtNum(dailyHrs, 1)} watch hours/day` } };
    },
  }),
];

export const global1000SocialInteractive: InteractiveToolDef[] = [
  interDef({
    slug: "youtube-description-chapter-formatter",
    hub: "social",
    title: "YouTube Video Description & CTA Template Formatter",
    description: "Format a clean YouTube description with hook, timestamps, links, and hashtags ready to paste.",
    keywords: ["youtube description template", "video description formatter"],
    inputLabel: "Video Summary & Key Takeaways",
    inputPlaceholder: "In this video we cover the top 10 productivity tools...",
    defaultInput: "Learn how to use free browser tools for PDFs, finance, and coding.",
    secondaryInputLabel: "Timestamps (00:00 Intro)",
    secondaryInputPlaceholder: "00:00 Intro\n01:20 Step 1\n04:00 Summary",
    defaultSecondaryInput: "00:00 Intro\n01:15 Quick Demo\n03:45 Key Takeaways",
    process: ({ input, secondaryInput }) => {
      const out = `${input.trim()}\n\n⏱️ CHAPTERS\n${secondaryInput.trim()}\n\n🔗 Try free tools: https://contentverse.co.in/tools\n\n#ContentVerse #Productivity #Tools`;
      return { outputText: out, metrics: [{ label: "Characters", value: `${out.length} / 5000` }] };
    },
  }),
  interDef({
    slug: "instagram-bio-line-counter-formatter",
    hub: "social",
    title: "Instagram & TikTok Bio 150-Character Formatter",
    description: "Draft and check Instagram (150-char) or TikTok (80-char) bios with clean line breaks and emoji spacing.",
    keywords: ["instagram bio counter", "150 char bio", "tiktok bio formatter"],
    inputLabel: "Bio Draft",
    inputPlaceholder: "Creator | Tech & Finance\nFree tools at contentverse.co.in",
    defaultInput: "🚀 Building 2,000+ free tools\n💡 Finance · Dev · Study · India\n👇 Try ContentVerse free",
    process: ({ input }) => {
      const len = [...input].length;
      return {
        outputText: input,
        metrics: [
          { label: "Instagram (150 max)", value: `${len} / 150 ${len <= 150 ? "OK" : "OVER"}` },
          { label: "TikTok (80 max)", value: `${len} / 80 ${len <= 80 ? "OK" : "OVER"}` },
        ],
      };
    },
  }),
  interDef({
    slug: "x-twitter-post-character-checker",
    hub: "social",
    title: "X (Twitter) 280-Character & URL Weight Counter",
    description: "Check exact X/Twitter post character count where any http/https URL counts as 23 characters.",
    keywords: ["twitter character counter", "x 280 limit", "tweet length"],
    inputLabel: "Post Text",
    inputPlaceholder: "Check out https://contentverse.co.in/tools for 2,000+ free browser utilities!",
    defaultInput: "Just launched 2,000+ free privacy-first tools on https://contentverse.co.in/tools — zero sign-up required!",
    process: ({ input }) => {
      const urls = input.match(/https?:\/\/\S+/g) ?? [];
      let weighted = input;
      for (const u of urls) weighted = weighted.replace(u, "x".repeat(23));
      const len = [...weighted].length;
      return {
        outputText: input,
        metrics: [
          { label: "Weighted Chars (280 max)", value: `${len} / 280` },
          { label: "Remaining", value: String(280 - len) },
        ],
      };
    },
  }),
  interDef({
    slug: "utm-social-bio-link-cleaner",
    hub: "social",
    title: "Social Media Tracking Parameter Cleaner",
    description: "Strip igshid, fbclid, si=, ref=, and utm_* tracking parameters from social media URLs before sharing.",
    keywords: ["strip fbclid igshid", "clean social url", "remove tracking params"],
    inputLabel: "Dirty Social URL",
    inputPlaceholder: "https://example.com/post?fbclid=IwAR123&utm_source=ig",
    defaultInput: "https://contentverse.co.in/tools?utm_source=instagram&fbclid=IwAR0xyz&si=abc123",
    process: ({ input }) => {
      try {
        const u = new URL(input.trim());
        const drop = ["fbclid", "gclid", "igshid", "si", "mc_cid", "mc_eid"];
        for (const k of [...u.searchParams.keys()]) {
          if (k.startsWith("utm_") || drop.includes(k)) u.searchParams.delete(k);
        }
        return { outputText: u.toString() };
      } catch {
        return { error: "Enter a valid URL starting with https:// or http://" };
      }
    },
  }),
  interDef({
    slug: "hashtag-group-randomizer-picker",
    hub: "social",
    title: "Social Hashtag Pool Deduplicator & 5-Tag Selector",
    description: "Clean, normalize, and pick a focused set of hashtags from a master list for Instagram, YouTube, or LinkedIn.",
    keywords: ["hashtag cleaner", "hashtag picker", "social media tags"],
    inputLabel: "Hashtag Pool",
    inputPlaceholder: "#seo #tools #productivity #seo #coding",
    defaultInput: "#devtools #webdev #nextjs #typescript #coding #productivity #devtools #free",
    options: [{ id: "limit", label: "Max Tags", type: "number", defaultValue: 5, min: 1, max: 30 }],
    process: ({ input, options }) => {
      const tags = [...new Set(input.split(/[\s,]+/).map((t) => t.trim()).filter(Boolean).map((t) => (t.startsWith("#") ? t : `#${t}`)))];
      const max = Math.max(1, n(options.limit, 5));
      return { outputText: tags.slice(0, max).join(" "), metrics: [{ label: "Unique Pool", value: String(tags.length) }] };
    },
  }),
  interDef({
    slug: "discord-slack-blockquote-formatter",
    hub: "social",
    title: "Discord & Slack Announcement Formatter",
    description: "Format release announcements with Discord/Slack bold headers, bulleted changelogs, and code blocks.",
    keywords: ["discord announcement formatter", "slack changelog", "markdown social"],
    inputLabel: "Announcement Title",
    inputPlaceholder: "v2.0 Release Live!",
    defaultInput: "ContentVerse v2.0 Platform Expansion",
    secondaryInputLabel: "Bullet Points (one per line)",
    secondaryInputPlaceholder: "Added 1,000+ new tools\nImproved mobile speed",
    defaultSecondaryInput: "Added 1,000+ new tools across 9 hubs\nZero-upload browser privacy\nImproved Versie AI tool discovery",
    process: ({ input, secondaryInput }) => {
      const bullets = secondaryInput.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((l) => `• ${l}`);
      return { outputText: `**${input.trim() || "Announcement"}**\n\n${bullets.join("\n")}\n\n> Explore now: https://contentverse.co.in/tools` };
    },
  }),
];
