import { calcDef, interDef, numField, n, s, fmtNum, fmtUsd, fmtPct } from "../../global1000/helpers";
import type { CalcToolDef } from "../../../verse-types";
import type { InteractiveToolDef } from "../../../interactive-types";

export const calc: CalcToolDef[] = [
  calcDef({
    slug: "youtube-superchat-membership-net-calc",
    hub: "social",
    title: "YouTube Super Chat & Channel Membership Net Payout Calculator",
    description: "Calculate creator take-home after YouTube's 30% cut (plus optional Apple iOS 30% in-app fee).",
    keywords: ["youtube superchat calculator", "youtube membership payout", "creator 70 30 split"],
    fields: [
      numField("grossUsd", "Gross Super Chats / Memberships ($)", 500, { min: 0, max: 1e7 }),
      numField("iosSharePct", "Share Purchased via iOS App (%)", 25, { min: 0, max: 100 }),
    ],
    compute(v) {
      const g = Math.max(0, n(v.grossUsd, 500));
      const ios = Math.min(100, Math.max(0, n(v.iosSharePct, 25))) / 100;
      const webNet = g * (1 - ios) * 0.7;
      const iosNet = g * ios * 0.7 * 0.7; // Apple takes 30%, YT takes 30% of remainder
      return {
        primary: { label: "Estimated Creator Net", value: fmtUsd(webNet + iosNet, 2) },
        metrics: [
          { label: "Web / Android Payout", value: fmtUsd(webNet, 2) },
          { label: "iOS In-App Payout", value: fmtUsd(iosNet, 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "gumroad-lemonsqueezy-payout-calc",
    hub: "social",
    title: "Gumroad (10%) vs Lemon Squeezy (5%+$0.50) Creator Fee Calculator",
    description: "Compare net creator payout for digital products on Gumroad vs Lemon Squeezy.",
    keywords: ["gumroad fee calculator", "lemonsqueezy fees", "digital product payout"],
    fields: [
      numField("price", "Product Price ($)", 29, { min: 1, max: 100000 }),
      numField("sales", "Monthly Sales Count", 50, { min: 0, max: 1000000 }),
    ],
    compute(v) {
      const p = Math.max(1, n(v.price, 29));
      const cnt = Math.max(0, n(v.sales, 50));
      const gross = p * cnt;
      const gumNet = Math.max(0, gross - (gross * 0.1 + gross * 0.029 + cnt * 0.3));
      const lsNet = Math.max(0, gross - (gross * 0.05 + cnt * 0.5));
      return {
        primary: { label: "Lemon Squeezy Net Payout", value: fmtUsd(lsNet, 2) },
        metrics: [
          { label: "Gumroad Net Payout", value: fmtUsd(gumNet, 2) },
          { label: "Gross Revenue", value: fmtUsd(gross, 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "voiceover-script-speaking-duration-calc",
    hub: "social",
    title: "Reels / Shorts / Voiceover Script Duration Calculator",
    description: "Calculate exact spoken video duration in seconds from script word count and speaking pace (130–170 WPM).",
    keywords: ["voiceover duration calculator", "reels script timer", "words to seconds"],
    fields: [
      numField("words", "Script Word Count", 145, { min: 1, max: 100000 }),
      numField("wpm", "Speaking Speed (WPM, Natural=150)", 150, { min: 60, max: 300 }),
    ],
    compute(v) {
      const sec = (Math.max(1, n(v.words, 145)) / Math.max(60, n(v.wpm, 150))) * 60;
      return {
        primary: { label: "Estimated Audio Duration", value: `${fmtNum(sec, 1)} sec` },
        metrics: [{ label: "60s Short/Reel Fit", value: sec <= 60 ? "Fits inside 60s Short/Reel" : `${fmtNum(sec - 60, 1)}s over 60s` }],
      };
    },
  }),
  calcDef({
    slug: "audiobook-acx-narration-hours-calc",
    hub: "social",
    title: "Audiobook Narration Finished Hours & Studio Time Calculator",
    description: "Estimate finished audiobook runtime (9,300 words/hr ACX standard) and total recording/editing hours.",
    keywords: ["audiobook length calculator", "acx 9300 words per hour", "narration time"],
    fields: [numField("words", "Manuscript Word Count", 65000, { min: 100, max: 2000000 })],
    compute(v) {
      const hrs = Math.max(100, n(v.words, 65000)) / 9300;
      return {
        primary: { label: "Finished Audiobook Length", value: `${fmtNum(hrs, 2)} hrs` },
        metrics: [{ label: "Est. Production Hours (3× ratio)", value: `${fmtNum(hrs * 3, 1)} hrs` }],
      };
    },
  }),
];

export const interactive: InteractiveToolDef[] = [
  interDef({
    slug: "discord-embed-webhook-json-builder",
    hub: "social",
    title: "Discord Webhook Embed JSON Generator",
    description: "Generate a valid Discord Webhook JSON payload with rich embed title, description, and accent color.",
    keywords: ["discord embed generator", "discord webhook json", "bot embed builder"],
    inputLabel: "Embed Title",
    inputPlaceholder: "New Article Published!",
    defaultInput: "New Article Published!",
    secondaryInputLabel: "Embed Description",
    secondaryInputPlaceholder: "Check out the latest guide on ContentVerse India.",
    defaultSecondaryInput: "Check out the latest guide on ContentVerse India.",
    options: [{ id: "colorHex", label: "Accent Hex (#RRGGBB)", type: "text", defaultValue: "#7C3AED" }],
    process({ input, secondaryInput, options }) {
      const hex = s(options.colorHex, "#7C3AED").replace(/^#/, "");
      const colorInt = /^[0-9a-fA-F]{6}$/.test(hex) ? parseInt(hex, 16) : 8141549;
      const payload = {
        embeds: [{ title: s(input, "Announcement"), description: s(secondaryInput, ""), color: colorInt }],
      };
      return { outputText: JSON.stringify(payload, null, 2) };
    },
  }),
  interDef({
    slug: "linkedin-post-see-more-hook-preview",
    hub: "social",
    title: "LinkedIn Post 'See More' Hook Truncation Checker",
    description: "Preview the first ~210 characters / 3 lines of your LinkedIn post before the '...see more' fold.",
    keywords: ["linkedin hook checker", "see more truncation", "linkedin post formatter"],
    inputLabel: "Draft LinkedIn Post",
    inputPlaceholder: "Most developers waste 40% of build time on unsplit bundles.\n\nHere is how we fixed it in 10 minutes:",
    defaultInput: "Most developers waste 40% of build time on unsplit bundles.\n\nHere is how we fixed it in 10 minutes:\n1. Split metadata from runtime packs\n2. Lazy-load on demand",
    process({ input }) {
      const raw = s(input);
      const preview = raw.slice(0, 210);
      return {
        outputText: `VISIBLE ABOVE "...see more" FOLD:\n${preview}${raw.length > 210 ? " ...see more" : ""}`,
        metrics: [
          { label: "Total Characters (3000 max)", value: raw.length, highlight: true },
          { label: "Hook Fits Before Fold", value: raw.length <= 210 ? "Yes" : "Truncated at 210 chars" },
        ],
      };
    },
  }),
];
