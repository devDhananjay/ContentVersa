import type { InteractiveToolDef } from "../../interactive-types";
import { interDef, n, s } from "./helpers";

export const global1000DevCryptoTextPack: InteractiveToolDef[] = [
  interDef({
    slug: "extract-emails-from-text-tool",
    hub: "developer",
    title: "Bulk Email Address Extractor & Deduplicator",
    description: "Extract all valid email addresses from messy logs, HTML, or documents and return a sorted unique list.",
    keywords: ["extract emails", "email scraper text", "dedupe emails"],
    inputLabel: "Source Text",
    inputPlaceholder: "Paste text containing emails...",
    defaultInput: "Reach us at hello@contentverse.co.in, support@example.com or hello@contentverse.co.in.",
    process: ({ input }) => {
      const matches = [...new Set(input.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) ?? [])].sort();
      return { outputText: matches.length ? matches.join("\n") : "No email addresses found.", metrics: [{ label: "Unique Emails", value: String(matches.length) }] };
    },
  }),
  interDef({
    slug: "extract-urls-domains-from-text",
    hub: "developer",
    title: "Bulk URL & Domain Link Extractor",
    description: "Extract all http/https URLs from pasted HTML, Markdown, or logs into a clean deduplicated list.",
    keywords: ["extract urls", "link extractor", "find urls in text"],
    inputLabel: "Source Text or HTML",
    inputPlaceholder: "Paste HTML or text with URLs...",
    defaultInput: 'Check https://contentverse.co.in/tools and <a href="https://contentverse.co.in/ai">AI</a>.',
    process: ({ input }) => {
      const urls = [...new Set(input.match(/https?:\/\/[^\s"'<>()]+/g) ?? [])];
      return { outputText: urls.length ? urls.join("\n") : "No URLs found.", metrics: [{ label: "Unique URLs", value: String(urls.length) }] };
    },
  }),
  interDef({
    slug: "extract-ipv4-addresses-from-logs",
    hub: "developer",
    title: "Log File IPv4 Address Extractor & Counter",
    description: "Extract and deduplicate all IPv4 addresses from Nginx, Apache, or firewall log snippets.",
    keywords: ["extract ip addresses", "log ip parser", "ipv4 extractor"],
    inputLabel: "Server Log Snippet",
    inputPlaceholder: "192.168.1.5 - - GET /index.html\n10.0.0.12 - - POST /api",
    defaultInput: "203.0.113.42 GET /tools 200\n198.51.100.7 POST /api 200\n203.0.113.42 GET /ai 200",
    process: ({ input }) => {
      const ips = [...new Set(input.match(/\b(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\b/g) ?? [])];
      return { outputText: ips.length ? ips.join("\n") : "No IPv4 addresses found.", metrics: [{ label: "Unique IPs", value: String(ips.length) }] };
    },
  }),
  interDef({
    slug: "tabs-spaces-indent-converter",
    hub: "developer",
    title: "Tabs ↔ Spaces Code Indentation Converter",
    description: "Convert leading tabs to 2 or 4 spaces, or convert leading spaces back to tabs cleanly.",
    keywords: ["tabs to spaces", "spaces to tabs", "code indentation"],
    inputLabel: "Code Snippet",
    inputPlaceholder: "\tconst x = 1;",
    defaultInput: "\tfunction hello() {\n\t\treturn 'world';\n\t}",
    options: [
      { id: "mode", label: "Conversion", type: "select", defaultValue: "t2s2", options: [{ label: "Tabs → 2 Spaces", value: "t2s2" }, { label: "Tabs → 4 Spaces", value: "t2s4" }, { label: "2 Spaces → Tabs", value: "s2t2" }, { label: "4 Spaces → Tabs", value: "s2t4" }] },
    ],
    process: ({ input, options }) => {
      const mode = s(options.mode, "t2s2");
      const out = input.split(/\r?\n/).map((line) => {
        if (mode === "t2s2") return line.replace(/^\t+/, (m) => "  ".repeat(m.length));
        if (mode === "t2s4") return line.replace(/^\t+/, (m) => "    ".repeat(m.length));
        if (mode === "s2t2") return line.replace(/^(?:  )+/, (m) => "\t".repeat(m.length / 2));
        return line.replace(/^(?:    )+/, (m) => "\t".repeat(m.length / 4));
      }).join("\n");
      return { outputText: out };
    },
  }),
  interDef({
    slug: "text-to-ascii-decimal-codes",
    hub: "developer",
    title: "Text ↔ ASCII / Unicode Decimal Code Converter",
    description: "Convert characters to space-separated decimal code points (65 66 67) or decode decimal codes back to text.",
    keywords: ["text to ascii codes", "ascii to text", "charcode converter"],
    inputLabel: "Text or Decimal Codes",
    inputPlaceholder: "ContentVerse",
    defaultInput: "ContentVerse",
    options: [{ id: "dir", label: "Direction", type: "select", defaultValue: "enc", options: [{ label: "Text → Decimal Codes", value: "enc" }, { label: "Decimal Codes → Text", value: "dec" }] }],
    process: ({ input, options }) => {
      if (s(options.dir) === "dec") {
        const codes = input.split(/[\s,]+/).map(Number).filter((x) => Number.isInteger(x) && x >= 0 && x <= 0x10ffff);
        return { outputText: codes.map((c) => String.fromCodePoint(c)).join("") };
      }
      return { outputText: Array.from(input, (c) => c.codePointAt(0) ?? 0).join(" ") };
    },
  }),
  interDef({
    slug: "json-string-escape-unescape",
    hub: "developer",
    title: "JSON String Literal Escaper & Unescaper",
    description: "Safely escape multiline text, quotes, and backslashes into a valid JSON string literal or unescape it back.",
    keywords: ["json string escape", "unescape json string", "multiline json"],
    inputLabel: "Raw Text or Escaped JSON String",
    inputPlaceholder: 'Line 1\n"Quoted" text',
    defaultInput: '{\n  "msg": "Hello \\"World\\""\n}',
    options: [{ id: "mode", label: "Mode", type: "select", defaultValue: "esc", options: [{ label: "Escape to JSON String", value: "esc" }, { label: "Unescape JSON String", value: "unesc" }] }],
    process: ({ input, options }) => {
      if (s(options.mode) === "unesc") {
        try {
          const wrapped = input.trim().startsWith('"') ? input.trim() : `"${input.trim()}"`;
          return { outputText: String(JSON.parse(wrapped)) };
        } catch {
          return { error: "Could not unescape JSON string." };
        }
      }
      return { outputText: JSON.stringify(input) };
    },
  }),
  interDef({
    slug: "word-wrap-line-length-formatter",
    hub: "developer",
    title: "Hard Word-Wrap Text at N Characters (80-Col RFC/Commit)",
    description: "Wrap long paragraphs cleanly at 72, 80, or 100 columns for Git commit bodies, RFCs, and plain-text emails.",
    keywords: ["word wrap 80 chars", "wrap text column", "git commit wrap"],
    inputLabel: "Long Paragraph",
    inputPlaceholder: "Paste long text to wrap...",
    defaultInput: "ContentVerse provides over two thousand fast, privacy-first online tools that run directly inside your browser without uploading sensitive files to external servers.",
    options: [{ id: "cols", label: "Max Line Width", type: "number", defaultValue: 72, min: 20, max: 200 }],
    process: ({ input, options }) => {
      const width = Math.max(20, n(options.cols, 72));
      const words = input.trim().split(/\s+/).filter(Boolean);
      const lines: string[] = [];
      let cur = "";
      for (const w of words) {
        if ((cur + " " + w).trim().length > width && cur) { lines.push(cur); cur = w; }
        else cur = cur ? `${cur} ${w}` : w;
      }
      if (cur) lines.push(cur);
      return { outputText: lines.join("\n"), metrics: [{ label: "Lines", value: String(lines.length) }] };
    },
  }),
  interDef({
    slug: "css-text-shadow-glow-generator",
    hub: "developer",
    title: "CSS Text-Shadow & Neon Glow Generator",
    description: "Generate crisp drop shadows or multi-layer neon glow `text-shadow` CSS rules for headings.",
    keywords: ["css text shadow", "neon text css", "heading shadow"],
    inputLabel: "Shadow Color",
    inputPlaceholder: "rgba(99, 102, 241, 0.7)",
    defaultInput: "rgba(99, 102, 241, 0.65)",
    options: [
      { id: "x", label: "Offset X (px)", type: "number", defaultValue: 0, min: -40, max: 40 },
      { id: "y", label: "Offset Y (px)", type: "number", defaultValue: 4, min: -40, max: 40 },
      { id: "blur", label: "Blur (px)", type: "number", defaultValue: 16, min: 0, max: 80 },
    ],
    process: ({ input, options }) => {
      const col = input.trim() || "rgba(0,0,0,0.25)";
      return { outputText: `text-shadow: ${n(options.x, 0)}px ${n(options.y, 4)}px ${Math.max(0, n(options.blur, 16))}px ${col};` };
    },
  }),
  interDef({
    slug: "css-grid-template-areas-builder",
    hub: "developer",
    title: "CSS Grid Template Areas Layout Generator",
    description: "Convert a visual ASCII grid map (`header header / sidebar main / footer footer`) into CSS `grid-template-areas`.",
    keywords: ["css grid template areas", "grid layout generator", "page layout css"],
    inputLabel: "Grid Rows (space-separated area names)",
    inputPlaceholder: "header header\nsidebar main\nfooter footer",
    defaultInput: "header header\nsidebar main\nfooter footer",
    process: ({ input }) => {
      const rows = input.split(/\r?\n/).map((r) => r.trim()).filter(Boolean).map((r) => `    "${r}"`);
      if (!rows.length) return { error: "Enter at least one grid row." };
      const css = `.layout {\n  display: grid;\n  grid-template-areas:\n${rows.join("\n")};\n  gap: 1rem;\n}`;
      return { outputText: css };
    },
  }),
  interDef({
    slug: "svg-circular-progress-ring-gen",
    hub: "developer",
    title: "SVG Circular Progress Ring / Donut Gauge Generator",
    description: "Generate a clean SVG circular progress indicator using `stroke-dasharray` and `stroke-dashoffset` for any %.",
    keywords: ["svg progress ring", "circular gauge svg", "stroke dashoffset"],
    inputLabel: "Completion Percentage (0–100)",
    inputPlaceholder: "75",
    defaultInput: "78",
    options: [
      { id: "color", label: "Stroke Hex Color", type: "text", defaultValue: "#10b981" },
    ],
    process: ({ input, options }) => {
      const pct = Math.min(100, Math.max(0, Number(input.trim()) || 0));
      const r = 42, circ = 2 * Math.PI * r;
      const offset = circ * (1 - pct / 100);
      const col = /^#[0-9a-fA-F]{3,8}$/.test(s(options.color)) ? s(options.color) : "#10b981";
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" class="w-32 h-32 mx-auto"><circle cx="60" cy="60" r="${r}" fill="none" stroke="#e2e8f0" stroke-width="10"/><circle cx="60" cy="60" r="${r}" fill="none" stroke="${col}" stroke-width="10" stroke-linecap="round" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}" transform="rotate(-90 60 60)"/><text x="60" y="65" text-anchor="middle" font-family="system-ui,sans-serif" font-size="20" font-weight="bold" fill="currentColor">${pct}%</text></svg>`;
      return { outputText: svg, previewSvg: svg, downloadFileName: `progress-${pct}.svg`, downloadMime: "image/svg+xml" };
    },
  }),
];
