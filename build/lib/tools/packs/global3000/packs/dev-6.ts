import { interDef, s } from "../../global1000/helpers";
import type { InteractiveToolDef } from "../../../interactive-types";

export const interactive: InteractiveToolDef[] = [
  interDef({
    slug: "sql-alter-table-add-column-builder",
    hub: "developer",
    title: "SQL ALTER TABLE ADD COLUMN Migration Builder",
    description: "Generate safe PostgreSQL/MySQL ALTER TABLE ADD COLUMN migration statements with NOT NULL and DEFAULT.",
    keywords: ["sql alter table generator", "add column migration", "postgres ddl"],
    inputLabel: "table.column:TYPE (e.g. users.phone:TEXT)",
    inputPlaceholder: "users.phone:TEXT",
    defaultInput: "users.phone:TEXT",
    options: [
      { id: "notNull", label: "NOT NULL", type: "checkbox", defaultValue: false },
      { id: "defVal", label: "DEFAULT (optional)", type: "text", defaultValue: "" },
    ],
    process({ input, options }) {
      const m = s(input, "users.phone:TEXT").trim().match(/^([a-zA-Z0-9_]+)\.([a-zA-Z0-9_]+):(.+)$/);
      if (!m) return { error: "Format as table.column:TYPE (e.g. users.phone:TEXT)" };
      const def = s(options.defVal).trim();
      return {
        outputText: `ALTER TABLE ${m[1]} ADD COLUMN ${m[2]} ${m[3].trim()}${options.notNull ? " NOT NULL" : ""}${def ? ` DEFAULT ${def}` : ""};`,
      };
    },
  }),
  interDef({
    slug: "prisma-enum-from-csv-generator",
    hub: "developer",
    title: "Prisma & TypeScript Enum Generator from List",
    description: "Convert a comma- or newline-separated list of values into a Prisma enum and TypeScript union type.",
    keywords: ["prisma enum generator", "typescript union generator", "enum builder"],
    inputLabel: "Enum Values (one per line or comma)",
    inputPlaceholder: "PENDING\nAPPROVED\nREJECTED",
    defaultInput: "PENDING\nAPPROVED\nREJECTED",
    options: [{ id: "name", label: "Enum Name", type: "text", defaultValue: "ReviewStatus" }],
    process({ input, options }) {
      const vals = [...new Set(s(input).split(/[\r\n,]+/).map((x) => x.trim().replace(/[^a-zA-Z0-9_]/g, "_").toUpperCase()).filter(Boolean))];
      const name = s(options.name, "Status").replace(/[^a-zA-Z0-9]/g, "") || "Status";
      const prisma = `enum ${name} {\n${vals.map((v) => `  ${v}`).join("\n")}\n}`;
      const ts = `export type ${name} = ${vals.map((v) => JSON.stringify(v)).join(" | ")};`;
      return { outputText: `${prisma}\n\n${ts}` };
    },
  }),
  interDef({
    slug: "text-word-frequency-histogram",
    hub: "developer",
    title: "Word Frequency Counter & Top Terms Extractor",
    description: "Count exact frequency of every word in pasted text or logs, sorted from most to least frequent.",
    keywords: ["word frequency counter", "top keywords text", "term count"],
    inputLabel: "Paste Text",
    inputPlaceholder: "fast tools build fast workflows and fast results for users",
    defaultInput: "fast tools build fast workflows and fast results for users",
    process({ input }) {
      const words = s(input).toLowerCase().match(/[a-z0-9']+/g) ?? [];
      const counts = new Map<string, number>();
      for (const w of words) counts.set(w, (counts.get(w) ?? 0) + 1);
      const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 50);
      return {
        outputText: sorted.map(([w, c]) => `${c}× ${w}`).join("\n"),
        metrics: [
          { label: "Total Words", value: words.length },
          { label: "Unique Words", value: counts.size, highlight: true },
        ],
      };
    },
  }),
  interDef({
    slug: "text-reverse-lines-words-chars",
    hub: "developer",
    title: "Reverse Lines, Words, or Characters Tool",
    description: "Reverse line order, word order, or character sequence locally in your browser.",
    keywords: ["reverse text", "reverse lines", "reverse string online"],
    inputLabel: "Input Text",
    inputPlaceholder: "Line 1\nLine 2\nLine 3",
    defaultInput: "Line 1\nLine 2\nLine 3",
    options: [
      { id: "mode", label: "Reverse Mode", type: "select", defaultValue: "lines", options: [{ label: "Reverse Line Order", value: "lines" }, { label: "Reverse Words", value: "words" }, { label: "Reverse Characters", value: "chars" }] },
    ],
    process({ input, options }) {
      const raw = s(input);
      const mode = s(options.mode, "lines");
      if (mode === "chars") return { outputText: Array.from(raw).reverse().join("") };
      if (mode === "words") return { outputText: raw.trim().split(/\s+/).reverse().join(" ") };
      return { outputText: raw.split(/\r?\n/).reverse().join("\n") };
    },
  }),
  interDef({
    slug: "html-strip-tags-plain-text",
    hub: "developer",
    title: "HTML Tag Stripper (Extract Clean Plain Text)",
    description: "Strip all HTML tags and decode common entities (&amp;, &lt;, &gt;, &nbsp;) into clean plain text.",
    keywords: ["strip html tags", "html to plain text", "clean html"],
    inputLabel: "Paste HTML",
    inputPlaceholder: "<div class='card'><h1>Hello</h1><p>Welcome to <strong>ContentVerse</strong> &amp; Tools!</p></div>",
    defaultInput: "<div class='card'><h1>Hello</h1><p>Welcome to <strong>ContentVerse</strong> &amp; Tools!</p></div>",
    process({ input }) {
      const out = s(input)
        .replace(/<script[\s\S]*?<\/script>/gi, " ")
        .replace(/<style[\s\S]*?<\/style>/gi, " ")
        .replace(/<[^>]+>/g, " ")
        .replace(/&nbsp;/gi, " ")
        .replace(/&amp;/gi, "&")
        .replace(/&lt;/gi, "<")
        .replace(/&gt;/gi, ">")
        .replace(/\s+/g, " ")
        .trim();
      return { outputText: out };
    },
  }),
  interDef({
    slug: "url-path-segments-extractor",
    hub: "developer",
    title: "URL Parser (Protocol, Host, Pathname, Segments & Query)",
    description: "Break any URL into protocol, hostname, port, pathname, path segments, and hash fragment.",
    keywords: ["url parser", "url segments extractor", "pathname parser"],
    inputLabel: "Paste URL",
    inputPlaceholder: "https://contentverse.co.in/tools/developer/json-tools?tab=format#top",
    defaultInput: "https://contentverse.co.in/tools/developer/json-tools?tab=format#top",
    process({ input }) {
      const raw = s(input).trim();
      if (!raw) return { outputText: "" };
      try {
        const u = new URL(raw);
        const obj = {
          protocol: u.protocol,
          hostname: u.hostname,
          port: u.port || "(default)",
          pathname: u.pathname,
          segments: u.pathname.split("/").filter(Boolean),
          search: u.search || "(none)",
          hash: u.hash || "(none)",
        };
        return { outputText: JSON.stringify(obj, null, 2) };
      } catch {
        return { error: "Enter a valid absolute URL starting with http:// or https://" };
      }
    },
  }),
  interDef({
    slug: "svg-ring-progress-circle-generator",
    hub: "developer",
    title: "SVG Circular Progress Ring Generator",
    description: "Generate a clean SVG circular progress ring with exact stroke-dasharray and stroke-dashoffset math.",
    keywords: ["svg progress ring", "circular timer svg", "stroke dashoffset"],
    inputLabel: "Progress Percentage (0–100)",
    inputPlaceholder: "72",
    defaultInput: "72",
    options: [
      { id: "size", label: "Size (px)", type: "number", defaultValue: 64 },
      { id: "color", label: "Stroke Color", type: "text", defaultValue: "#7c3aed" },
    ],
    process({ input, options }) {
      const pct = Math.min(100, Math.max(0, parseFloat(s(input, "72")) || 0));
      const size = Math.max(24, Math.min(512, parseInt(String(options.size ?? 64), 10) || 64));
      const r = size / 2 - 4;
      const c = 2 * Math.PI * r;
      const offset = c * (1 - pct / 100);
      const svg = `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">\n  <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="#e5e7eb" stroke-width="4" />\n  <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${s(options.color, "#7c3aed")}" stroke-width="4" stroke-linecap="round" stroke-dasharray="${c.toFixed(2)}" stroke-dashoffset="${offset.toFixed(2)}" transform="rotate(-90 ${size / 2} ${size / 2})" />\n</svg>`;
      return { outputText: svg, previewSvg: svg };
    },
  }),
  interDef({
    slug: "package-json-exports-field-generator",
    hub: "developer",
    title: "Node.js package.json ESM/CJS exports Map Generator",
    description: "Generate a dual ESM + CJS + TypeScript types exports block for npm library packages.",
    keywords: ["package.json exports", "esm cjs dual package", "npm library config"],
    inputLabel: "Dist Entry Basename",
    inputPlaceholder: "index",
    defaultInput: "index",
    process({ input }) {
      const base = s(input, "index").trim().replace(/[^a-zA-Z0-9_/-]/g, "") || "index";
      const obj = {
        exports: {
          ".": {
            types: `./dist/${base}.d.ts`,
            import: `./dist/${base}.mjs`,
            require: `./dist/${base}.cjs`,
          },
        },
      };
      return { outputText: JSON.stringify(obj, null, 2) };
    },
  }),
];
