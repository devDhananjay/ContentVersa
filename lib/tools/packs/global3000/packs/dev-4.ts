import { interDef, n, s, b } from "../../global1000/helpers";
import type { InteractiveToolDef } from "../../../interactive-types";

export const interactive: InteractiveToolDef[] = [
  interDef({
    slug: "json-key-case-converter",
    hub: "developer",
    title: "JSON Key Case Converter (snake_case ↔ camelCase)",
    description: "Recursively convert all JSON object keys between snake_case and camelCase locally in your browser.",
    keywords: ["json snake case to camel case", "json key converter", "camelCase snake_case"],
    inputLabel: "Paste JSON",
    inputPlaceholder: '{"user_id": 1, "first_name": "Riya", "profile_meta": {"is_active": true}}',
    defaultInput: '{"user_id": 1, "first_name": "Riya", "profile_meta": {"is_active": true}}',
    options: [
      { id: "mode", label: "Target Case", type: "select", defaultValue: "camel", options: [{ label: "→ camelCase", value: "camel" }, { label: "→ snake_case", value: "snake" }] },
    ],
    process({ input, options }) {
      let data: unknown;
      try { data = JSON.parse(s(input).trim() || "{}"); }
      catch (e) { return { error: e instanceof Error ? e.message : "Invalid JSON" }; }
      const toCamel = (k: string) => k.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase());
      const toSnake = (k: string) => k.replace(/([a-z0-9])([A-Z])/g, "$1_$2").toLowerCase();
      const fn = s(options.mode, "camel") === "camel" ? toCamel : toSnake;
      const walk = (v: unknown): unknown => {
        if (Array.isArray(v)) return v.map(walk);
        if (v && typeof v === "object") {
          return Object.fromEntries(Object.entries(v as Record<string, unknown>).map(([k, val]) => [fn(k), walk(val)]));
        }
        return v;
      };
      return { outputText: JSON.stringify(walk(data), null, 2) };
    },
  }),
  interDef({
    slug: "json-flatten-dot-notation-tool",
    hub: "developer",
    title: "JSON Flattener to Dot-Notation (a.b.c)",
    description: "Flatten nested JSON objects into single-level dot-notation key-value pairs for i18n or config inspection.",
    keywords: ["flatten json", "json dot notation", "nested json flattener"],
    inputLabel: "Paste Nested JSON",
    inputPlaceholder: '{"app": {"name": "ContentVerse", "theme": {"dark": true}}}',
    defaultInput: '{"app": {"name": "ContentVerse", "theme": {"dark": true}}}',
    process({ input }) {
      let data: unknown;
      try { data = JSON.parse(s(input).trim() || "{}"); }
      catch (e) { return { error: e instanceof Error ? e.message : "Invalid JSON" }; }
      const out: Record<string, unknown> = {};
      const walk = (v: unknown, prefix: string) => {
        if (v && typeof v === "object" && !Array.isArray(v)) {
          for (const [k, val] of Object.entries(v as Record<string, unknown>)) {
            walk(val, prefix ? `${prefix}.${k}` : k);
          }
        } else {
          out[prefix || "value"] = v;
        }
      };
      walk(data, "");
      return { outputText: JSON.stringify(out, null, 2) };
    },
  }),
  interDef({
    slug: "json-strip-null-empty-keys",
    hub: "developer",
    title: "JSON Null, Undefined & Empty String Stripper",
    description: "Recursively remove null and empty-string fields from JSON API payloads.",
    keywords: ["strip null json", "clean empty json keys", "json sanitizer"],
    inputLabel: "Paste JSON",
    inputPlaceholder: '{"id": 1, "name": "Asha", "bio": "", "avatar": null}',
    defaultInput: '{"id": 1, "name": "Asha", "bio": "", "avatar": null}',
    process({ input }) {
      let data: unknown;
      try { data = JSON.parse(s(input).trim() || "{}"); }
      catch (e) { return { error: e instanceof Error ? e.message : "Invalid JSON" }; }
      const clean = (v: unknown): unknown => {
        if (Array.isArray(v)) return v.map(clean).filter((x) => x !== null && x !== "");
        if (v && typeof v === "object") {
          return Object.fromEntries(
            Object.entries(v as Record<string, unknown>)
              .map(([k, val]) => [k, clean(val)] as const)
              .filter(([, val]) => val !== null && val !== "")
          );
        }
        return v;
      };
      return { outputText: JSON.stringify(clean(data), null, 2) };
    },
  }),
  interDef({
    slug: "markdown-toc-generator",
    hub: "developer",
    title: "Markdown Table of Contents (TOC) Generator",
    description: "Extract # headings from Markdown documents and generate nested GitHub anchor links.",
    keywords: ["markdown toc generator", "table of contents markdown", "github anchor links"],
    inputLabel: "Paste Markdown Document",
    inputPlaceholder: "# Guide\n## Getting Started\n### Install\n## Configuration",
    defaultInput: "# Guide\n## Getting Started\n### Install\n## Configuration",
    process({ input }) {
      const toc = s(input)
        .split(/\r?\n/)
        .map((l) => l.match(/^(#{1,6})\s+(.+)$/))
        .filter((m): m is RegExpMatchArray => Boolean(m))
        .map((m) => {
          const level = m[1].length;
          const text = m[2].trim();
          const anchor = text.toLowerCase().replace(/[^\w\s-]/g, "").replace(/\s+/g, "-");
          return `${"  ".repeat(Math.max(0, level - 1))}- [${text}](#${anchor})`;
        });
      return { outputText: toc.join("\n"), metrics: [{ label: "Headings", value: toc.length, highlight: true }] };
    },
  }),
  interDef({
    slug: "markdown-link-extractor",
    hub: "developer",
    title: "Markdown & HTML Link Extractor",
    description: "Extract all [label](url) and href=\"...\" URLs from Markdown or HTML text.",
    keywords: ["extract links from markdown", "url extractor", "href extractor"],
    inputLabel: "Paste Markdown or HTML",
    inputPlaceholder: "Check [Home](https://contentverse.co.in) and [Tools](https://contentverse.co.in/tools)",
    defaultInput: "Check [Home](https://contentverse.co.in) and [Tools](https://contentverse.co.in/tools)",
    process({ input }) {
      const urls = new Set<string>();
      for (const m of s(input).matchAll(/\[[^\]]+\]\((https?:\/\/[^\s)]+)\)/g)) urls.add(m[1]);
      for (const m of s(input).matchAll(/href=["'](https?:\/\/[^"']+)["']/gi)) urls.add(m[1]);
      return { outputText: [...urls].join("\n"), metrics: [{ label: "Unique Links", value: urls.size, highlight: true }] };
    },
  }),
  interDef({
    slug: "glob-to-regex-converter",
    hub: "developer",
    title: "Glob Pattern (*, **, ?) to RegExp Converter",
    description: "Convert file path glob patterns like src/**/*.ts into equivalent JavaScript regular expressions.",
    keywords: ["glob to regex", "wildcard to regexp", "file pattern regex"],
    inputLabel: "Glob Pattern",
    inputPlaceholder: "src/**/*.ts",
    defaultInput: "src/**/*.ts",
    process({ input }) {
      const g = s(input).trim();
      if (!g) return { outputText: "" };
      const re = g
        .replace(/[.+^${}()|[\]\\]/g, "\\$&")
        .replace(/\*\*/g, "___GLOBSTAR___")
        .replace(/\*/g, "[^/]*")
        .replace(/___GLOBSTAR___/g, ".*")
        .replace(/\?/g, "[^/]");
      return { outputText: `^${re}$` };
    },
  }),
  interDef({
    slug: "css-linear-gradient-generator",
    hub: "developer",
    title: "CSS Linear Gradient Generator",
    description: "Generate smooth CSS linear-gradient(...) backgrounds with custom angle and two or three color stops.",
    keywords: ["css gradient generator", "linear gradient css", "background gradient"],
    inputLabel: "Comma-Separated Colors",
    inputPlaceholder: "#6366f1, #ec4899",
    defaultInput: "#6366f1, #ec4899",
    options: [{ id: "angle", label: "Angle (deg)", type: "number", defaultValue: 135 }],
    process({ input, options }) {
      const colors = s(input, "#6366f1, #ec4899").split(",").map((c) => c.trim()).filter(Boolean);
      const list = colors.length >= 2 ? colors.join(", ") : "#6366f1, #ec4899";
      const deg = Math.round(n(options.angle, 135));
      return { outputText: `background: linear-gradient(${deg}deg, ${list});` };
    },
  }),
  interDef({
    slug: "css-flexbox-container-generator",
    hub: "developer",
    title: "CSS Flexbox Alignment & Gap Generator",
    description: "Generate CSS display: flex container rules for justify-content, align-items, flex-wrap, and gap.",
    keywords: ["css flexbox generator", "justify-content align-items", "flex layout"],
    inputLabel: "Gap (px)",
    inputPlaceholder: "12",
    defaultInput: "12",
    options: [
      { id: "dir", label: "flex-direction", type: "select", defaultValue: "row", options: [{ label: "row", value: "row" }, { label: "column", value: "column" }] },
      { id: "justify", label: "justify-content", type: "select", defaultValue: "space-between", options: [{ label: "flex-start", value: "flex-start" }, { label: "center", value: "center" }, { label: "space-between", value: "space-between" }] },
      { id: "align", label: "align-items", type: "select", defaultValue: "center", options: [{ label: "stretch", value: "stretch" }, { label: "center", value: "center" }, { label: "flex-start", value: "flex-start" }] },
      { id: "wrap", label: "flex-wrap: wrap", type: "checkbox", defaultValue: true },
    ],
    process({ input, options }) {
      const gap = Math.max(0, parseInt(s(input, "12"), 10) || 12);
      return {
        outputText: `.flex-box {\n  display: flex;\n  flex-direction: ${s(options.dir, "row")};\n  justify-content: ${s(options.justify, "space-between")};\n  align-items: ${s(options.align, "center")};\n  flex-wrap: ${b(options.wrap, true) ? "wrap" : "nowrap"};\n  gap: ${gap}px;\n}`,
      };
    },
  }),
  interDef({
    slug: "duplicate-line-counter-remover",
    hub: "developer",
    title: "Duplicate Line Remover & Frequency Counter",
    description: "Deduplicate text lines, preserve order, or count exact occurrence frequencies.",
    keywords: ["remove duplicate lines", "line frequency counter", "dedupe text"],
    inputLabel: "Paste Lines",
    inputPlaceholder: "apple\nbanana\napple\norange\nbanana",
    defaultInput: "apple\nbanana\napple\norange\nbanana",
    options: [{ id: "counts", label: "Show Occurrence Counts", type: "checkbox", defaultValue: false }],
    process({ input, options }) {
      const lines = s(input).split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      const map = new Map<string, number>();
      for (const l of lines) map.set(l, (map.get(l) ?? 0) + 1);
      const out = b(options.counts, false)
        ? [...map.entries()].map(([k, v]) => `${v}× ${k}`)
        : [...map.keys()];
      return {
        outputText: out.join("\n"),
        metrics: [
          { label: "Total Input Lines", value: lines.length },
          { label: "Unique Lines", value: map.size, highlight: true },
        ],
      };
    },
  }),
  interDef({
    slug: "json-array-dedupe-by-key",
    hub: "developer",
    title: "JSON Array Object Deduplicator by Field Key",
    description: "Remove duplicate objects from a JSON array based on a chosen property key (e.g., id or email).",
    keywords: ["dedupe json array", "unique json objects by key", "json array filter"],
    inputLabel: "Paste JSON Array",
    inputPlaceholder: '[{"id":1,"name":"A"},{"id":2,"name":"B"},{"id":1,"name":"A-dup"}]',
    defaultInput: '[{"id":1,"name":"A"},{"id":2,"name":"B"},{"id":1,"name":"A-dup"}]',
    options: [{ id: "key", label: "Unique Key Field", type: "text", defaultValue: "id" }],
    process({ input, options }) {
      let arr: unknown;
      try { arr = JSON.parse(s(input).trim() || "[]"); }
      catch (e) { return { error: e instanceof Error ? e.message : "Invalid JSON" }; }
      if (!Array.isArray(arr)) return { error: "Input must be a JSON array." };
      const key = s(options.key, "id").trim() || "id";
      const seen = new Set<string>();
      const unique = arr.filter((item) => {
        if (!item || typeof item !== "object") return true;
        const val = JSON.stringify((item as Record<string, unknown>)[key]);
        if (seen.has(val)) return false;
        seen.add(val);
        return true;
      });
      return { outputText: JSON.stringify(unique, null, 2), metrics: [{ label: "Unique Items", value: unique.length, highlight: true }] };
    },
  }),
  interDef({
    slug: "base64url-standard-converter",
    hub: "developer",
    title: "Base64URL ↔ Standard Base64 Converter",
    description: "Convert URL-safe Base64URL (- and _) strings to standard Base64 (+, /, =) and back.",
    keywords: ["base64url to base64", "jwt base64 converter", "rfc 4648"],
    inputLabel: "Base64 or Base64URL String",
    inputPlaceholder: "eyJzdWIiOiIxMjM0NTY3ODkwIn0",
    defaultInput: "eyJzdWIiOiIxMjM0NTY3ODkwIn0",
    options: [{ id: "mode", label: "Target Format", type: "select", defaultValue: "toStd", options: [{ label: "Base64URL → Standard Base64", value: "toStd" }, { label: "Standard Base64 → Base64URL", value: "toUrl" }] }],
    process({ input, options }) {
      const raw = s(input).trim();
      if (!raw) return { outputText: "" };
      if (s(options.mode) === "toUrl") {
        return { outputText: raw.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "") };
      }
      const norm = raw.replace(/-/g, "+").replace(/_/g, "/");
      return { outputText: norm.padEnd(Math.ceil(norm.length / 4) * 4, "=") };
    },
  }),
  interDef({
    slug: "ipv4-private-rfc1918-classifier",
    hub: "developer",
    title: "IPv4 Private (RFC 1918 / Loopback / CGNAT) Classifier",
    description: "Classify any IPv4 address as Public, RFC 1918 Private, CGNAT (100.64/10), Loopback, or Link-Local.",
    keywords: ["rfc 1918 ip checker", "private vs public ip", "cgnat range"],
    inputLabel: "IPv4 Address",
    inputPlaceholder: "100.64.12.5",
    defaultInput: "100.64.12.5",
    process({ input }) {
      const m = s(input).trim().match(/^(\d+)\.(\d+)\.(\d+)\.(\d+)$/);
      if (!m || m.slice(1).some((x) => Number(x) > 255)) return { error: "Enter a valid IPv4 address." };
      const [a, b] = [Number(m[1]), Number(m[2])];
      let cls = "Public Routable IPv4";
      if (a === 10) cls = "Private RFC 1918 (10.0.0.0/8)";
      else if (a === 172 && b >= 16 && b <= 31) cls = "Private RFC 1918 (172.16.0.0/12)";
      else if (a === 192 && b === 168) cls = "Private RFC 1918 (192.168.0.0/16)";
      else if (a === 127) cls = "Loopback (127.0.0.0/8)";
      else if (a === 169 && b === 254) cls = "Link-Local APIPA (169.254.0.0/16)";
      else if (a === 100 && b >= 64 && b <= 127) cls = "Carrier-Grade NAT RFC 6598 (100.64.0.0/10)";
      return { outputText: cls, metrics: [{ label: "Classification", value: cls, highlight: true }] };
    },
  }),
];
