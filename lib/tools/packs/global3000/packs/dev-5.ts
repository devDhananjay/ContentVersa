import { interDef, n, s } from "../../global1000/helpers";
import type { InteractiveToolDef } from "../../../interactive-types";

export const interactive: InteractiveToolDef[] = [
  interDef({
    slug: "sql-create-index-ddl-generator",
    hub: "developer",
    title: "SQL CREATE INDEX DDL Generator",
    description: "Generate standardized PostgreSQL/MySQL CREATE (UNIQUE) INDEX CONCURRENTLY statements.",
    keywords: ["sql create index generator", "postgres index ddl", "database index naming"],
    inputLabel: "table_name(col1, col2)",
    inputPlaceholder: "orders(user_id, created_at)",
    defaultInput: "orders(user_id, created_at)",
    options: [
      { id: "unique", label: "UNIQUE Index", type: "checkbox", defaultValue: false },
      { id: "concurrent", label: "CONCURRENTLY (Postgres)", type: "checkbox", defaultValue: true },
    ],
    process({ input, options }) {
      const m = s(input, "orders(user_id)").trim().match(/^([a-zA-Z0-9_]+)\s*\(([^)]+)\)$/);
      if (!m) return { error: "Format as table_name(col1, col2)" };
      const tbl = m[1];
      const cols = m[2].split(",").map((c) => c.trim()).filter(Boolean);
      const idxName = `idx_${tbl}_${cols.join("_")}`.slice(0, 60);
      const uniq = options.unique ? "UNIQUE " : "";
      const conc = options.concurrent ? "CONCURRENTLY " : "";
      return { outputText: `CREATE ${uniq}INDEX ${conc}${idxName} ON ${tbl} (${cols.join(", ")});` };
    },
  }),
  interDef({
    slug: "json-array-to-csv-converter",
    hub: "developer",
    title: "JSON Array to CSV Exporter",
    description: "Convert a JSON array of flat objects into RFC 4180 CSV with automatic header extraction.",
    keywords: ["json to csv", "export json as csv", "json array converter"],
    inputLabel: "Paste JSON Array",
    inputPlaceholder: '[{"id":1,"name":"Asha","city":"Delhi"},{"id":2,"name":"Rohan","city":"Pune"}]',
    defaultInput: '[{"id":1,"name":"Asha","city":"Delhi"},{"id":2,"name":"Rohan","city":"Pune"}]',
    process({ input }) {
      let arr: unknown;
      try { arr = JSON.parse(s(input).trim() || "[]"); }
      catch (e) { return { error: e instanceof Error ? e.message : "Invalid JSON" }; }
      if (!Array.isArray(arr) || !arr.length) return { outputText: "" };
      const keys = [...new Set(arr.flatMap((r) => (r && typeof r === "object" ? Object.keys(r as Record<string, unknown>) : [])))];
      const esc = (v: unknown) => {
        const str = v == null ? "" : String(v);
        return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
      };
      const rows = [keys.join(","), ...arr.map((r) => keys.map((k) => esc((r as Record<string, unknown>)[k])).join(","))];
      return { outputText: rows.join("\n"), downloadFileName: "export.csv", downloadMime: "text/csv" };
    },
  }),
  interDef({
    slug: "json-sort-keys-alphabetically",
    hub: "developer",
    title: "JSON Recursive Key Sorter (Deterministic Diff)",
    description: "Sort all object keys alphabetically at every nesting depth for clean Git diffs and canonical hashing.",
    keywords: ["sort json keys", "canonical json formatter", "json diff cleaner"],
    inputLabel: "Paste JSON",
    inputPlaceholder: '{"z":1,"a":{"d":4,"b":2}}',
    defaultInput: '{"z":1,"a":{"d":4,"b":2}}',
    process({ input }) {
      let data: unknown;
      try { data = JSON.parse(s(input).trim() || "{}"); }
      catch (e) { return { error: e instanceof Error ? e.message : "Invalid JSON" }; }
      const sortWalk = (v: unknown): unknown => {
        if (Array.isArray(v)) return v.map(sortWalk);
        if (v && typeof v === "object") {
          return Object.fromEntries(
            Object.entries(v as Record<string, unknown>)
              .sort(([a], [b]) => a.localeCompare(b))
              .map(([k, val]) => [k, sortWalk(val)])
          );
        }
        return v;
      };
      return { outputText: JSON.stringify(sortWalk(data), null, 2) };
    },
  }),
  interDef({
    slug: "text-line-sorter-alpha-numeric",
    hub: "developer",
    title: "Line Sorter (Alphabetical, Reverse, Numeric & By Length)",
    description: "Sort lines of text alphabetically, numerically, by character length, or in reverse order.",
    keywords: ["sort lines online", "alphabetical line sorter", "numeric sort"],
    inputLabel: "Paste Lines",
    inputPlaceholder: "100\n20\n3\n45",
    defaultInput: "100\n20\n3\n45",
    options: [
      { id: "mode", label: "Sort Mode", type: "select", defaultValue: "alpha", options: [{ label: "A → Z", value: "alpha" }, { label: "Z → A", value: "rev" }, { label: "Numeric (1 → 9)", value: "num" }, { label: "Line Length (Short → Long)", value: "len" }] },
    ],
    process({ input, options }) {
      const lines = s(input).split(/\r?\n/).filter((l) => l.length > 0);
      const mode = s(options.mode, "alpha");
      if (mode === "rev") lines.sort((a, b) => b.localeCompare(a));
      else if (mode === "num") lines.sort((a, b) => parseFloat(a) - parseFloat(b));
      else if (mode === "len") lines.sort((a, b) => a.length - b.length);
      else lines.sort((a, b) => a.localeCompare(b));
      return { outputText: lines.join("\n") };
    },
  }),
  interDef({
    slug: "color-rgb-hsl-hex-converter",
    hub: "developer",
    title: "CSS Color HEX ↔ RGB ↔ HSL Converter",
    description: "Convert any 6-digit #RRGGBB hex color into CSS rgb() and hsl() values with luminance.",
    keywords: ["hex to rgb hsl", "css color converter", "hex color tool"],
    inputLabel: "Hex Color (#RRGGBB)",
    inputPlaceholder: "#7C3AED",
    defaultInput: "#7C3AED",
    process({ input }) {
      const hex = s(input, "#7C3AED").trim().replace(/^#/, "");
      if (!/^[0-9a-fA-F]{6}$/.test(hex)) return { error: "Enter a 6-digit hex color like #7C3AED" };
      const r = parseInt(hex.slice(0, 2), 16), g = parseInt(hex.slice(2, 4), 16), b = parseInt(hex.slice(4, 6), 16);
      const rn = r / 255, gn = g / 255, bn = b / 255;
      const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
      const l = (max + min) / 2;
      let h = 0, sat = 0;
      if (max !== min) {
        const d = max - min;
        sat = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        h = max === rn ? (gn - bn) / d + (gn < bn ? 6 : 0) : max === gn ? (bn - rn) / d + 2 : (rn - gn) / d + 4;
        h /= 6;
      }
      return {
        outputText: `HEX: #${hex.toUpperCase()}\nRGB: rgb(${r}, ${g}, ${b})\nHSL: hsl(${Math.round(h * 360)}, ${Math.round(sat * 100)}%, ${Math.round(l * 100)}%)`,
      };
    },
  }),
  interDef({
    slug: "wcag-color-contrast-checker",
    hub: "developer",
    title: "WCAG 2.2 Color Contrast Ratio (AA / AAA) Checker",
    description: "Calculate exact WCAG relative luminance contrast ratio between foreground and background hex colors.",
    keywords: ["wcag contrast checker", "accessibility color contrast", "aa aaa contrast"],
    inputLabel: "Foreground Hex (#RRGGBB)",
    inputPlaceholder: "#1E293B",
    defaultInput: "#1E293B",
    secondaryInputLabel: "Background Hex (#RRGGBB)",
    secondaryInputPlaceholder: "#FFFFFF",
    defaultSecondaryInput: "#FFFFFF",
    process({ input, secondaryInput }) {
      const parseHex = (h: string) => {
        const clean = h.trim().replace(/^#/, "");
        if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
        return [parseInt(clean.slice(0, 2), 16), parseInt(clean.slice(2, 4), 16), parseInt(clean.slice(4, 6), 16)];
      };
      const fg = parseHex(s(input, "#1E293B")), bg = parseHex(s(secondaryInput, "#FFFFFF"));
      if (!fg || !bg) return { error: "Provide valid 6-digit hex colors." };
      const lum = ([r, g, b]: number[]) => {
        const f = (c: number) => {
          const x = c / 255;
          return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
        };
        return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
      };
      const l1 = lum(fg), l2 = lum(bg);
      const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
      return {
        outputText: `Contrast Ratio: ${ratio.toFixed(2)} : 1\nNormal Text AA (≥4.5): ${ratio >= 4.5 ? "PASS" : "FAIL"}\nNormal Text AAA (≥7.0): ${ratio >= 7.0 ? "PASS" : "FAIL"}\nLarge Text AA (≥3.0): ${ratio >= 3.0 ? "PASS" : "FAIL"}`,
        metrics: [{ label: "Contrast Ratio", value: `${ratio.toFixed(2)} : 1`, highlight: true }],
      };
    },
  }),
  interDef({
    slug: "dockerignore-template-generator",
    hub: "developer",
    title: ".dockerignore Clean Build Context Generator",
    description: "Generate a .dockerignore file to exclude node_modules, .git, build artifacts, and .env secrets.",
    keywords: ["dockerignore generator", "docker build context", "exclude node_modules"],
    inputLabel: "Extra Paths to Ignore (one per line)",
    inputPlaceholder: "docs/\ncoverage/",
    defaultInput: "docs/\ncoverage/",
    process({ input }) {
      const extra = s(input).trim();
      return {
        outputText: `.git\n.gitignore\nnode_modules\n.next\nbuild\ndist\n.env\n.env.*\n*.log\n.DS_Store${extra ? `\n${extra}` : ""}`,
        downloadFileName: ".dockerignore",
      };
    },
  }),
  interDef({
    slug: "k8s-configmap-from-env-generator",
    hub: "developer",
    title: "Kubernetes ConfigMap YAML Generator from .env",
    description: "Convert .env key=value lines into a valid Kubernetes v1 ConfigMap YAML manifest.",
    keywords: ["k8s configmap generator", "env to configmap", "kubernetes yaml"],
    inputLabel: "Paste .env Key=Value Lines",
    inputPlaceholder: "LOG_LEVEL=info\nAPP_ENV=production",
    defaultInput: "LOG_LEVEL=info\nAPP_ENV=production",
    options: [{ id: "name", label: "ConfigMap Name", type: "text", defaultValue: "app-config" }],
    process({ input, options }) {
      const pairs = s(input).split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith("#") && l.includes("="));
      const dataLines = pairs.map((l) => {
        const eq = l.indexOf("=");
        return `  ${l.slice(0, eq).trim()}: ${JSON.stringify(l.slice(eq + 1).trim())}`;
      });
      return {
        outputText: `apiVersion: v1\nkind: ConfigMap\nmetadata:\n  name: ${s(options.name, "app-config")}\ndata:\n${dataLines.join("\n")}`,
        downloadFileName: "configmap.yaml",
        downloadMime: "text/yaml",
      };
    },
  }),
  interDef({
    slug: "prettier-rc-config-generator",
    hub: "developer",
    title: "Prettier (.prettierrc) Config Generator",
    description: "Generate a clean .prettierrc JSON file with printWidth, tabWidth, singleQuote, and trailingComma.",
    keywords: ["prettierrc generator", "prettier config", "code formatter json"],
    inputLabel: "printWidth (chars)",
    inputPlaceholder: "100",
    defaultInput: "100",
    options: [
      { id: "semi", label: "Semicolons", type: "checkbox", defaultValue: true },
      { id: "singleQuote", label: "Single Quotes", type: "checkbox", defaultValue: false },
    ],
    process({ input, options }) {
      const obj = {
        semi: Boolean(options.semi),
        singleQuote: Boolean(options.singleQuote),
        tabWidth: 2,
        trailingComma: "all",
        printWidth: Math.max(60, Math.min(160, parseInt(s(input, "100"), 10) || 100)),
      };
      return { outputText: JSON.stringify(obj, null, 2), downloadFileName: ".prettierrc" };
    },
  }),
  interDef({
    slug: "robots-llms-txt-ai-discovery-generator",
    hub: "developer",
    title: "llms.txt AI Crawler Discovery File Generator",
    description: "Generate an /llms.txt Markdown index file so AI assistants and LLMs can discover your docs cleanly.",
    keywords: ["llms.txt generator", "ai crawler manifest", "llm discovery"],
    inputLabel: "Site Name & Summary",
    inputPlaceholder: "ContentVerse — Free global daily-use tools for finance, PDFs, coding, and SEO.",
    defaultInput: "ContentVerse — Free global daily-use tools for finance, PDFs, coding, and SEO.",
    process({ input }) {
      const desc = s(input, "My Site").trim();
      return {
        outputText: `# ${desc.split("—")[0].trim()}\n\n> ${desc}\n\n## Core Sections\n- [All Tools](/tools): Browse all interactive tools\n- [Guides](/guides): Practical how-to guides\n- [Sitemap](/sitemap.xml): XML sitemap index`,
        downloadFileName: "llms.txt",
      };
    },
  }),
];
