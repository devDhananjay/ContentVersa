import type { VerseToolMeta } from "./verse-types";
import { global500DeveloperCalc, global500DeveloperInteractive } from "./packs/global500";
import { global1000DeveloperAll } from "./packs/global1000/developer";
import { global3000MetaForHub } from "./packs/global3000/hub-meta";

export const DEV_TOOLS_PATH = "/tools/developer";
const UPDATED = "2026-12-10";

export interface DevToolDef extends VerseToolMeta {
  kind: "json-data" | "encoding-hash" | "programming" | "design-css" | "security-diff-sandbox" | "global500" | "global1000" | "global3000";
}

export const developerTools: DevToolDef[] = [
  {
    slug: "json-tools",
    hub: "developer",
    kind: "json-data",
    title: "JSON, CSV, XML & YAML Formatter and Converter",
    description: "Format, validate and minify JSON or XML, convert JSON ↔ CSV, JSON ↔ XML and JSON ↔ YAML locally in your browser.",
    keywords: ["JSON formatter", "JSON validator", "JSON to CSV", "CSV to JSON", "YAML to JSON", "XML formatter"],
    lastUpdated: UPDATED,
  },
  {
    slug: "encoding-hash-tools",
    hub: "developer",
    kind: "encoding-hash",
    title: "Base64, URL, HTML Entities, Unicode, Number Base, Timestamp & Hash",
    description: "Encode/decode Base64, URL, HTML entities, Unicode, Binary/Decimal/Hex, Unix timestamps and generate SHA-256/SHA-512 hashes.",
    keywords: ["Base64 encoder", "URL decoder", "Unix timestamp converter", "SHA-256 hash generator", "binary converter"],
    lastUpdated: UPDATED,
  },
  {
    slug: "programming-tools",
    hub: "developer",
    kind: "programming",
    title: "Regex Tester, JWT Decoder, Cron Builder, Minifiers & HTTP Reference",
    description: "Test regex patterns, decode JWT payloads locally, format/minify SQL/HTML/CSS/JS, preview Markdown, build cron expressions and inspect HTTP codes & User-Agents.",
    keywords: ["regex tester", "JWT decoder", "cron generator", "SQL formatter", "HTML CSS JS minifier", "HTTP status codes"],
    lastUpdated: UPDATED,
    disclaimer: "Tokens and source snippets are processed exclusively inside your browser and are never transmitted to any server.",
  },
  {
    slug: "design-css-tools",
    hub: "developer",
    kind: "design-css",
    title: "Color Contrast, Gradient, Box-Shadow, Flexbox/Grid, SVG & Favicon Tools",
    description: "Convert HEX/RGB/HSL, check WCAG contrast, build color palettes, CSS gradients, box-shadows, border-radius, Flexbox/Grid layouts, SVG preview and favicons.",
    keywords: ["HEX to RGB", "WCAG contrast checker", "CSS gradient generator", "box shadow generator", "favicon generator"],
    lastUpdated: UPDATED,
  },
  {
    slug: "security-diff-sandbox",
    hub: "developer",
    kind: "security-diff-sandbox",
    title: "File Checksum (SHA-256/512), JSON Diff, Sandboxed HTML & MIME Reference",
    description: "Compute local file SHA-256/SHA-512 checksums, run structural JSON diffs, test HTML/JS in a sandboxed iframe and look up MIME types.",
    keywords: ["file checksum sha256", "json diff checker", "html playground sandbox", "mime type reference"],
    lastUpdated: UPDATED,
  },
  ...[...global500DeveloperCalc, ...global500DeveloperInteractive].map((t): DevToolDef => ({
    ...t,
    kind: "global500",
  })),
  ...global1000DeveloperAll.map((t): DevToolDef => ({
    ...t,
    kind: "global1000",
  })),
  ...global3000MetaForHub("developer").map((t): DevToolDef => ({
    ...t,
    kind: "global3000",
  })),
];

export const devToolsMap = new Map(developerTools.map((t) => [t.slug, t]));

export const existingDevLinks = [
  { title: "UUID Generator", path: "/tools/uuid-generator", description: "Generate v4 UUIDs in bulk" },
  { title: "Text Diff Comparison", path: "/tools/text/text-compare", description: "Compare two code or text drafts line-by-line" },
  { title: "Image ↔ Base64", path: "/tools/docverse/image-base64", description: "Encode or decode image bytes as Base64" },
];
