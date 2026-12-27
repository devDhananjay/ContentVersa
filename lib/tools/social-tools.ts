import type { VerseToolMeta } from "./verse-types";
import { global500SocialCalc, global500SocialInteractive } from "./packs/global500";
import { global1000SocialCalc, global1000SocialInteractive } from "./packs/global1000/social";
import { global3000MetaForHub } from "./packs/global3000/hub-meta";

export const SOCIAL_TOOLS_PATH = "/tools/social";
const UPDATED = "2026-12-11";

export interface SocialToolDef extends VerseToolMeta {
  kind: "whatsapp" | "creator" | "shortener-qr" | "global500" | "global1000" | "global3000";
}

export const socialTools: SocialToolDef[] = [
  {
    slug: "whatsapp-tools",
    hub: "social",
    kind: "whatsapp",
    title: "WhatsApp Direct Chat, Link Generator, QR & Text Formatter",
    description: "Start a WhatsApp chat without saving a phone number, build Click-to-Chat wa.me links with QR codes, format bold/italic text and use business templates.",
    keywords: ["whatsapp direct chat", "wa.me link generator", "whatsapp qr code", "whatsapp text formatter", "whatsapp business template"],
    lastUpdated: UPDATED,
    disclaimer: "Uses official wa.me links only. ContentVerse never accesses your WhatsApp account or sends automated/bulk messages.",
  },
  {
    slug: "creator-tools",
    hub: "social",
    kind: "creator",
    title: "Instagram Bio/Caption, YouTube Title/Tags, Fancy Fonts & Emoji Studio",
    description: "Generate structured Instagram bios, captions, hashtags, YouTube descriptions/tags, fancy Unicode text styles, emoji snippets and social image presets.",
    keywords: ["instagram bio generator", "youtube title generator", "youtube tag generator", "fancy font generator", "emoji picker"],
    lastUpdated: UPDATED,
  },
  {
    slug: "url-shortener-qr",
    hub: "social",
    kind: "shortener-qr",
    title: "Safe URL Shortener, QR Scanner & Link-in-Bio Builder",
    description: "Create phishing-checked short links on ContentVerse, scan QR codes from images or camera, and export a clean Link-in-Bio page.",
    keywords: ["url shortener", "qr code scanner", "link in bio builder", "short link generator"],
    processing: "server",
    lastUpdated: UPDATED,
    disclaimer: "Shortened URLs undergo scheme and hostname safety checks and may be disabled if reported for phishing or abuse.",
  },
  ...[...global500SocialCalc, ...global500SocialInteractive].map((t): SocialToolDef => ({
    ...t,
    kind: "global500",
  })),
  ...[...global1000SocialCalc, ...global1000SocialInteractive].map((t): SocialToolDef => ({
    ...t,
    kind: "global1000",
  })),
  ...global3000MetaForHub("social").map((t): SocialToolDef => ({
    ...t,
    kind: "global3000",
  })),
];

export const socialToolsMap = new Map(socialTools.map((t) => [t.slug, t]));
