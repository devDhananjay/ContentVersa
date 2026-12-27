import { interDef, selField, txtField, s } from "../../global1000/helpers";
import type { InteractiveToolDef } from "../../../interactive-types";

export const interactive: InteractiveToolDef[] = [
  interDef({
    slug: "json-to-java-record-generator",
    hub: "developer",
    title: "JSON to Java 17+ Record Generator",
    description: "Convert a JSON payload into an immutable Java `record` class with inferred types.",
    keywords: ["json to java record", "java pojo generator", "spring boot"],
    inputLabel: "Sample JSON Object",
    inputPlaceholder: '{"id":1,"name":"ContentVerse","active":true}',
    defaultInput: '{\n  "id": 101,\n  "name": "ContentVerse",\n  "score": 9.8,\n  "active": true\n}',
    options: [txtField("name", "Record Name", "Payload", "Payload")],
    process({ input, options }) {
      let data: unknown;
      try { data = JSON.parse(s(input)); } catch { return { error: "Invalid JSON input." }; }
      if (!data || typeof data !== "object" || Array.isArray(data)) return { error: "Top-level JSON must be an object." };
      const jType = (v: unknown): string => {
        if (typeof v === "boolean") return "boolean";
        if (typeof v === "number") return Number.isInteger(v) ? "long" : "double";
        if (Array.isArray(v)) return `List<${v.length ? (typeof v[0] === "number" ? "Double" : "String") : "Object"}>`;
        return "String";
      };
      const cls = s(options.name, "Payload").replace(/[^a-zA-Z0-9_]/g, "") || "Payload";
      const fields = Object.entries(data as Record<string, unknown>).map(([k, v]) => `    ${jType(v)} ${k}`);
      return { outputText: `public record ${cls}(\n${fields.join(",\n")}\n) {}`, downloadFileName: `${cls}.java`, downloadMime: "text/x-java-source" };
    },
  }),
  interDef({
    slug: "json-to-csharp-record-generator",
    hub: "developer",
    title: "JSON to C# .NET Record Generator",
    description: "Generate idiomatic C# `public record` types with PascalCase properties from sample JSON.",
    keywords: ["json to csharp record", "dotnet json class", "c# generator"],
    inputLabel: "Sample JSON Object",
    inputPlaceholder: '{"id":1,"title":"Hello","active":true}',
    defaultInput: '{\n  "user_id": 1,\n  "full_name": "Ada",\n  "is_admin": false\n}',
    options: [txtField("name", "Record Name", "ApiPayload", "ApiPayload")],
    process({ input, options }) {
      let data: unknown;
      try { data = JSON.parse(s(input)); } catch { return { error: "Invalid JSON input." }; }
      if (!data || typeof data !== "object" || Array.isArray(data)) return { error: "Top-level JSON must be an object." };
      const pascal = (k: string) => k.replace(/(^|[_\-\s]+)([a-zA-Z0-9])/g, (_, __, c) => c.toUpperCase());
      const csType = (v: unknown) => (typeof v === "boolean" ? "bool" : typeof v === "number" ? (Number.isInteger(v) ? "long" : "double") : "string");
      const cls = s(options.name, "ApiPayload").replace(/[^a-zA-Z0-9_]/g, "") || "ApiPayload";
      const props = Object.entries(data as Record<string, unknown>).map(([k, v]) => `    [property: JsonPropertyName("${k}")] ${csType(v)} ${pascal(k)}`);
      return { outputText: `using System.Text.Json.Serialization;\n\npublic record ${cls}(\n${props.join(",\n")}\n);`, downloadFileName: `${cls}.cs`, downloadMime: "text/plain" };
    },
  }),
  interDef({
    slug: "css-px-to-rem-batch-converter",
    hub: "developer",
    title: "CSS px to rem Batch Stylesheet Converter",
    description: "Scan any CSS snippet and convert every `px` measurement (e.g. `24px`) into `rem` relative to 16px root.",
    keywords: ["css px to rem", "convert css to rem", "responsive css"],
    inputLabel: "CSS Snippet with px values",
    inputPlaceholder: ".card { padding: 24px; font-size: 18px; border-radius: 12px; }",
    defaultInput: ".card {\n  padding: 24px 16px;\n  font-size: 18px;\n  border-radius: 12px;\n}",
    options: [txtField("base", "Root Font Size (px)", "16", "16")],
    process({ input, options }) {
      const raw = s(input);
      if (!raw.trim()) return { error: "Paste CSS code." };
      const base = Math.max(1, parseFloat(s(options.base, "16")) || 16);
      const out = raw.replace(/(\d+(?:\.\d+)?)px\b/g, (_, num) => {
        const rem = parseFloat(num) / base;
        return `${Number(rem.toFixed(4))}rem`;
      });
      return { outputText: out };
    },
  }),
  interDef({
    slug: "wcag-color-contrast-ratio-checker",
    hub: "developer",
    title: "WCAG 2.2 Color Contrast Ratio Checker (AA / AAA)",
    description: "Check exact WCAG luminance contrast ratio between foreground and background Hex colors.",
    keywords: ["wcag contrast checker", "color accessibility aa aaa", "hex contrast"],
    inputLabel: "Foreground Hex Color (e.g. #18181B)",
    inputPlaceholder: "#18181B",
    defaultInput: "#18181B",
    options: [txtField("bg", "Background Hex Color", "#FAF8F5", "#FAF8F5")],
    process({ input, options }) {
      const parseHex = (h: string) => {
        const clean = h.trim().replace(/^#/, "");
        if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
        return [0, 2, 4].map((i) => parseInt(clean.slice(i, i + 2), 16) / 255);
      };
      const fg = parseHex(s(input, "#18181B"));
      const bg = parseHex(s(options.bg, "#FAF8F5"));
      if (!fg || !bg) return { error: "Enter valid 6-digit hex colors like #18181B and #FAF8F5." };
      const lum = (rgb: number[]) => {
        const [r, g, b] = rgb.map((c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)));
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      const l1 = lum(fg), l2 = lum(bg);
      const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
      return {
        outputText: `Contrast Ratio: ${ratio.toFixed(2)}:1\nWCAG AA Normal Text (≥ 4.5): ${ratio >= 4.5 ? "PASS" : "FAIL"}\nWCAG AA Large Text (≥ 3.0):  ${ratio >= 3.0 ? "PASS" : "FAIL"}\nWCAG AAA Normal (≥ 7.0):      ${ratio >= 7.0 ? "PASS" : "FAIL"}`,
        metrics: [{ label: "Contrast Ratio", value: `${ratio.toFixed(2)}:1` }],
      };
    },
  }),
  interDef({
    slug: "sql-delete-where-in-generator",
    hub: "developer",
    title: "SQL DELETE FROM ... WHERE id IN (...) Generator",
    description: "Convert a list of IDs into a clean batched SQL `DELETE FROM table WHERE id IN (...);` statement.",
    keywords: ["sql delete in generator", "bulk delete sql", "database cleanup"],
    inputLabel: "IDs (one per line)",
    inputPlaceholder: "101\n102\n103",
    defaultInput: "101\n102\n103\n104",
    options: [
      txtField("table", "Table Name", "sessions", "sessions"),
      txtField("col", "ID Column", "id", "id"),
    ],
    process({ input, options }) {
      const items = [...new Set(s(input).split(/[\r\n,]+/).map((x) => x.trim()).filter(Boolean))];
      if (!items.length) return { error: "Provide at least one ID." };
      const tbl = s(options.table, "sessions").replace(/[^a-zA-Z0-9_]/g, "") || "sessions";
      const col = s(options.col, "id").replace(/[^a-zA-Z0-9_]/g, "") || "id";
      const vals = items.map((v) => (/^-?\d+$/.test(v) ? v : `'${v.replace(/'/g, "''")}'`)).join(", ");
      return { outputText: `DELETE FROM ${tbl}\nWHERE ${col} IN (${vals});` };
    },
  }),
  interDef({
    slug: "sequential-id-list-generator",
    hub: "developer",
    title: "Sequential Zero-Padded ID List Generator",
    description: "Generate sequential zero-padded IDs (`INV-0001`..`INV-0050`) for test data, SKUs, and invoices.",
    keywords: ["sequential id generator", "zero padded numbers", "sku generator"],
    inputLabel: "Prefix (e.g. INV- or ORD-)",
    inputPlaceholder: "INV-",
    defaultInput: "INV-",
    options: [
      txtField("count", "Count (1–500)", "20", "20"),
      txtField("pad", "Zero-Pad Digits", "4", "4"),
    ],
    process({ input, options }) {
      const pre = s(input, "INV-");
      const count = Math.min(500, Math.max(1, parseInt(s(options.count, "20"), 10) || 20));
      const pad = Math.min(10, Math.max(1, parseInt(s(options.pad, "4"), 10) || 4));
      const list = Array.from({ length: count }, (_, i) => `${pre}${String(i + 1).padStart(pad, "0")}`);
      return { outputText: list.join("\n"), metrics: [{ label: "Generated", value: String(count) }] };
    },
  }),
  interDef({
    slug: "filter-lines-by-keyword-tool",
    hub: "developer",
    title: "Filter Lines Containing / Excluding Keyword",
    description: "Keep only lines matching a keyword or remove matching lines from large text lists and logs.",
    keywords: ["filter lines keyword", "grep text online", "remove matching lines"],
    inputLabel: "Lines of Text",
    inputPlaceholder: "GET /api/tools 200\nPOST /api/auth 401\nGET /favicon.ico 200",
    defaultInput: "GET /api/tools 200\nPOST /api/auth 401\nGET /tools/json 200\nGET /api/health 500",
    options: [
      txtField("query", "Filter Substring", "200", "200"),
      selField("mode", "Action", "keep", [{ label: "Keep Matching Lines", value: "keep" }, { label: "Remove Matching Lines", value: "remove" }]),
    ],
    process({ input, options }) {
      const lines = s(input).split(/\r?\n/);
      const q = s(options.query).toLowerCase();
      const keep = s(options.mode, "keep") === "keep";
      const out = lines.filter((l) => {
        const has = l.toLowerCase().includes(q);
        return keep ? has : !has;
      });
      return { outputText: out.join("\n"), metrics: [{ label: "Matched Lines", value: String(out.length) }] };
    },
  }),
  interDef({
    slug: "extract-numbers-from-text-tool",
    hub: "developer",
    title: "Extract & Sum All Numbers from Text",
    description: "Extract every integer or decimal number from unstructured text and automatically compute their sum and average.",
    keywords: ["extract numbers from text", "sum numbers in text", "regex number parser"],
    inputLabel: "Text Containing Numbers",
    inputPlaceholder: "Item A: $12.50, Item B: $45.00, Tax: $4.25",
    defaultInput: "January: 1200.50\nFebruary: 1450.00\nMarch: 1890.25",
    process({ input }) {
      const matches = s(input).match(/-?\d+(?:\.\d+)?/g) || [];
      if (!matches.length) return { error: "No numbers found in text." };
      const nums = matches.map(Number);
      const sum = nums.reduce((a, b) => a + b, 0);
      return {
        outputText: matches.join("\n"),
        metrics: [
          { label: "Count", value: String(nums.length) },
          { label: "Sum", value: sum.toFixed(2) },
          { label: "Average", value: (sum / nums.length).toFixed(2) },
        ],
      };
    },
  }),
  interDef({
    slug: "canonical-meta-robots-tag-builder",
    hub: "developer",
    title: "Canonical Link & Meta Robots HTML Tag Builder",
    description: "Generate clean `<link rel=\"canonical\">` and `<meta name=\"robots\">` tags for technical SEO.",
    keywords: ["canonical tag generator", "meta robots builder", "technical seo"],
    inputLabel: "Canonical Page URL",
    inputPlaceholder: "https://contentverse.co.in/tools",
    defaultInput: "https://contentverse.co.in/tools",
    options: [selField("robots", "Robots Directive", "index, follow", [
      { label: "index, follow", value: "index, follow" },
      { label: "noindex, follow", value: "noindex, follow" },
      { label: "noindex, nofollow", value: "noindex, nofollow" },
    ])],
    process({ input, options }) {
      const url = s(input, "https://example.com").trim().replace(/"/g, "&quot;");
      const rob = s(options.robots, "index, follow");
      return { outputText: `<link rel="canonical" href="${url}" />\n<meta name="robots" content="${rob}" />` };
    },
  }),
];
