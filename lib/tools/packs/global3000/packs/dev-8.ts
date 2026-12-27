import { interDef, selField, txtField, s } from "../../global1000/helpers";
import type { InteractiveToolDef } from "../../../interactive-types";

export const interactive: InteractiveToolDef[] = [
  interDef({
    slug: "json-alphabetical-key-sorter",
    hub: "developer",
    title: "JSON Alphabetical Key Sorter (Recursive)",
    description: "Recursively sort all object keys alphabetically in a JSON payload for clean git diffs and config comparison.",
    keywords: ["json key sorter", "sort json keys", "json diff"],
    inputLabel: "JSON Input",
    inputPlaceholder: '{"z":1,"a":{"d":4,"b":2}}',
    defaultInput: '{\n  "version": "1.0",\n  "author": "ContentVerse",\n  "config": { "zebra": true, "alpha": 42 }\n}',
    process({ input }) {
      let data: unknown;
      try { data = JSON.parse(s(input)); } catch { return { error: "Invalid JSON input." }; }
      const sortRec = (v: unknown): unknown => {
        if (Array.isArray(v)) return v.map(sortRec);
        if (v && typeof v === "object") {
          return Object.keys(v as Record<string, unknown>).sort().reduce<Record<string, unknown>>((acc, k) => {
            acc[k] = sortRec((v as Record<string, unknown>)[k]);
            return acc;
          }, {});
        }
        return v;
      };
      return { outputText: JSON.stringify(sortRec(data), null, 2), downloadFileName: "sorted.json", downloadMime: "application/json" };
    },
  }),
  interDef({
    slug: "json-dot-notation-flattener",
    hub: "developer",
    title: "JSON Dot-Notation Flattener",
    description: "Flatten deeply nested JSON objects into single-level `a.b.c` dot-notation key-value pairs.",
    keywords: ["flatten json", "dot notation json", "i18n json flatten"],
    inputLabel: "Nested JSON",
    inputPlaceholder: '{"user":{"profile":{"name":"Ada"}}}',
    defaultInput: '{\n  "app": {\n    "name": "ContentVerse",\n    "theme": { "mode": "dark", "accent": "indigo" }\n  }\n}',
    process({ input }) {
      let data: unknown;
      try { data = JSON.parse(s(input)); } catch { return { error: "Invalid JSON input." }; }
      const out: Record<string, unknown> = {};
      const walk = (v: unknown, prefix: string) => {
        if (v && typeof v === "object" && !Array.isArray(v)) {
          const entries = Object.entries(v as Record<string, unknown>);
          if (!entries.length && prefix) out[prefix] = {};
          for (const [k, val] of entries) walk(val, prefix ? `${prefix}.${k}` : k);
        } else {
          out[prefix || "value"] = v;
        }
      };
      walk(data, "");
      return { outputText: JSON.stringify(out, null, 2), metrics: [{ label: "Flat Keys", value: String(Object.keys(out).length) }] };
    },
  }),
  interDef({
    slug: "json-empty-null-stripper",
    hub: "developer",
    title: "JSON Null & Empty Field Stripper",
    description: "Recursively remove `null`, `undefined`, and empty string `\"\"` fields from JSON payloads.",
    keywords: ["remove null json", "clean json payload", "strip empty fields"],
    inputLabel: "JSON Input",
    inputPlaceholder: '{"name":"Ada","bio":null,"alt":""}',
    defaultInput: '{\n  "id": 1,\n  "name": "Ada",\n  "middleName": null,\n  "notes": "",\n  "meta": { "tag": "dev", "empty": null }\n}',
    process({ input }) {
      let data: unknown;
      try { data = JSON.parse(s(input)); } catch { return { error: "Invalid JSON input." }; }
      const clean = (v: unknown): unknown => {
        if (Array.isArray(v)) return v.map(clean).filter((x) => x !== null && x !== "");
        if (v && typeof v === "object") {
          const res: Record<string, unknown> = {};
          for (const [k, val] of Object.entries(v as Record<string, unknown>)) {
            const c = clean(val);
            if (c !== null && c !== "" && c !== undefined) res[k] = c;
          }
          return res;
        }
        return v;
      };
      return { outputText: JSON.stringify(clean(data), null, 2) };
    },
  }),
  interDef({
    slug: "json-to-ndjson-converter",
    hub: "developer",
    title: "JSON Array to NDJSON (JSON Lines) Converter",
    description: "Convert a JSON array of objects into Newline-Delimited JSON (NDJSON / `.jsonl`) for streaming & BigQuery.",
    keywords: ["json to ndjson", "jsonl converter", "bigquery json"],
    inputLabel: "JSON Array",
    inputPlaceholder: '[{"id":1},{"id":2}]',
    defaultInput: '[\n  {"id": 1, "event": "view"},\n  {"id": 2, "event": "click"},\n  {"id": 3, "event": "convert"}\n]',
    process({ input }) {
      let data: unknown;
      try { data = JSON.parse(s(input)); } catch { return { error: "Invalid JSON input." }; }
      if (!Array.isArray(data)) return { error: "Input must be a JSON array." };
      const lines = data.map((item) => JSON.stringify(item));
      return { outputText: lines.join("\n"), metrics: [{ label: "Lines", value: String(lines.length) }], downloadFileName: "data.ndjson", downloadMime: "application/x-ndjson" };
    },
  }),
  interDef({
    slug: "ndjson-to-json-array-converter",
    hub: "developer",
    title: "NDJSON (JSON Lines) to JSON Array Converter",
    description: "Parse Newline-Delimited JSON (`.jsonl` / `.ndjson`) logs into a formatted JSON array.",
    keywords: ["ndjson to json", "jsonl to json array", "log parser"],
    inputLabel: "NDJSON Lines",
    inputPlaceholder: '{"id":1}\n{"id":2}',
    defaultInput: '{"id":1,"status":"ok"}\n{"id":2,"status":"ok"}',
    process({ input }) {
      const lines = s(input).split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      if (!lines.length) return { error: "Paste NDJSON lines." };
      try {
        const arr = lines.map((l) => JSON.parse(l));
        return { outputText: JSON.stringify(arr, null, 2), metrics: [{ label: "Records", value: String(arr.length) }] };
      } catch {
        return { error: "One or more lines are not valid JSON." };
      }
    },
  }),
  interDef({
    slug: "url-query-string-to-json-parser",
    hub: "developer",
    title: "URL Query String to JSON Object Parser",
    description: "Extract and URL-decode query parameters (`?utm_source=...&page=2`) into a clean JSON object.",
    keywords: ["url query to json", "parse url parameters", "querystring decoder"],
    inputLabel: "Full URL or Query String",
    inputPlaceholder: "https://contentverse.co.in/tools?category=dev&q=json+parser",
    defaultInput: "https://contentverse.co.in/tools?utm_source=google&utm_medium=cpc&q=json%20formatter&page=2",
    process({ input }) {
      const raw = s(input).trim();
      if (!raw) return { error: "Paste a URL or query string." };
      const qIdx = raw.indexOf("?");
      const qs = qIdx >= 0 ? raw.slice(qIdx + 1) : raw;
      const params = new URLSearchParams(qs);
      const obj: Record<string, string | string[]> = {};
      for (const [k, v] of params.entries()) {
        if (k in obj) {
          const cur = obj[k];
          obj[k] = Array.isArray(cur) ? [...cur, v] : [cur, v];
        } else obj[k] = v;
      }
      return { outputText: JSON.stringify(obj, null, 2), metrics: [{ label: "Parameters", value: String(Object.keys(obj).length) }] };
    },
  }),
  interDef({
    slug: "ipv4-binary-hex-int-converter",
    hub: "developer",
    title: "IPv4 Address to Binary, Hex & 32-Bit Integer Converter",
    description: "Convert any dotted-decimal IPv4 address into 32-bit binary, hexadecimal, and unsigned integer representation.",
    keywords: ["ipv4 to binary", "ip to integer", "ip hex converter"],
    inputLabel: "IPv4 Address",
    inputPlaceholder: "192.168.1.1",
    defaultInput: "192.168.1.10",
    process({ input }) {
      const parts = s(input).trim().split(".");
      if (parts.length !== 4 || parts.some((p) => !/^\d+$/.test(p) || Number(p) > 255)) {
        return { error: "Enter a valid IPv4 address (e.g. 192.168.1.10)." };
      }
      const nums = parts.map(Number);
      const bin = nums.map((o) => o.toString(2).padStart(8, "0")).join(".");
      const hex = "0x" + nums.map((o) => o.toString(16).padStart(2, "0").toUpperCase()).join("");
      const intVal = ((nums[0] << 24) >>> 0) + (nums[1] << 16) + (nums[2] << 8) + nums[3];
      return {
        outputText: `Binary:  ${bin}\nHex:     ${hex}\nInteger: ${intVal}`,
        metrics: [{ label: "32-bit Integer", value: String(intVal) }],
      };
    },
  }),
  interDef({
    slug: "text-line-dedupe-sort-cleaner",
    hub: "developer",
    title: "Line Deduplicator, Sorter & Empty-Line Stripper",
    description: "Remove duplicate lines, trim whitespace, drop blank lines, and sort alphabetically (A–Z or Z–A).",
    keywords: ["remove duplicate lines", "sort lines", "text dedupe"],
    inputLabel: "Lines of Text",
    inputPlaceholder: "apple\nbanana\napple\ncherry",
    defaultInput: "banana\napple\n\ncherry\napple\ndate",
    options: [selField("sort", "Sort Order", "az", [
      { label: "A → Z", value: "az" },
      { label: "Z → A", value: "za" },
      { label: "Keep Original Order", value: "orig" },
    ])],
    process({ input, options }) {
      const rawLines = s(input).split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      const unique = [...new Set(rawLines)];
      const mode = s(options.sort, "az");
      if (mode === "az") unique.sort((a, b) => a.localeCompare(b));
      else if (mode === "za") unique.sort((a, b) => b.localeCompare(a));
      return {
        outputText: unique.join("\n"),
        metrics: [
          { label: "Input Lines", value: String(rawLines.length) },
          { label: "Unique Lines", value: String(unique.length) },
        ],
      };
    },
  }),
  interDef({
    slug: "code-naming-case-batch-converter",
    hub: "developer",
    title: "Variable Case Batch Converter (camelCase, snake_case, kebab)",
    description: "Convert identifiers across camelCase, PascalCase, snake_case, kebab-case, and CONSTANT_CASE simultaneously.",
    keywords: ["camelCase to snake_case", "kebab case converter", "variable naming"],
    inputLabel: "Identifier or Phrase",
    inputPlaceholder: "user_profile_avatar_url",
    defaultInput: "user_profile_avatar_url",
    process({ input }) {
      const raw = s(input).trim();
      if (!raw) return { error: "Enter an identifier or phrase." };
      const words = raw
        .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
        .replace(/[_\-\s]+/g, " ")
        .trim()
        .toLowerCase()
        .split(" ")
        .filter(Boolean);
      if (!words.length) return { error: "No alphanumeric words found." };
      const cap = (w: string) => w[0].toUpperCase() + w.slice(1);
      const camel = words[0] + words.slice(1).map(cap).join("");
      const pascal = words.map(cap).join("");
      const snake = words.join("_");
      const kebab = words.join("-");
      const constant = words.join("_").toUpperCase();
      return {
        outputText: `camelCase:     ${camel}\nPascalCase:    ${pascal}\nsnake_case:    ${snake}\nkebab-case:    ${kebab}\nCONSTANT_CASE: ${constant}`,
      };
    },
  }),
  interDef({
    slug: "xml-tag-stripper-text-extractor",
    hub: "developer",
    title: "XML / HTML Tag Stripper & Plain Text Extractor",
    description: "Strip all XML or HTML markup tags and collapse extra whitespace into clean plain text.",
    keywords: ["strip html tags", "xml to plain text", "html text extractor"],
    inputLabel: "XML or HTML Markup",
    inputPlaceholder: "<article><h1>Title</h1><p>Hello <b>world</b>.</p></article>",
    defaultInput: "<article>\n  <h1>ContentVerse Guide</h1>\n  <p>Fast <strong>client-side</strong> tools for everyone.</p>\n</article>",
    process({ input }) {
      const txt = s(input).replace(/<[^>]+>/g, " ").replace(/[ \t]+/g, " ").replace(/\n\s*\n+/g, "\n").trim();
      if (!txt) return { error: "No text content remained after stripping tags." };
      return { outputText: txt };
    },
  }),
  interDef({
    slug: "nginx-reverse-proxy-block-gen",
    hub: "developer",
    title: "Nginx Reverse Proxy Server Block Generator",
    description: "Generate a production-ready Nginx `server {}` reverse proxy config with WebSocket upgrade & Gzip headers.",
    keywords: ["nginx reverse proxy generator", "nginx server block", "devops config"],
    inputLabel: "Domain Name",
    inputPlaceholder: "app.example.com",
    defaultInput: "app.example.com",
    options: [txtField("port", "Upstream Local Port", "3000", "3000")],
    process({ input, options }) {
      const dom = s(input, "app.example.com").trim().replace(/[^a-zA-Z0-9.\-]/g, "") || "app.example.com";
      const port = s(options.port, "3000").replace(/\D/g, "") || "3000";
      const conf = `server {\n  listen 80;\n  server_name ${dom};\n\n  location / {\n    proxy_pass http://127.0.0.1:${port};\n    proxy_http_version 1.1;\n    proxy_set_header Upgrade $http_upgrade;\n    proxy_set_header Connection "upgrade";\n    proxy_set_header Host $host;\n    proxy_set_header X-Real-IP $remote_addr;\n    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;\n    proxy_set_header X-Forwarded-Proto $scheme;\n  }\n}`;
      return { outputText: conf, downloadFileName: `${dom}.conf`, downloadMime: "text/plain" };
    },
  }),
  interDef({
    slug: "opengraph-twitter-meta-tags-gen",
    hub: "developer",
    title: "OpenGraph & Twitter Card HTML Meta Tags Generator",
    description: "Generate clean `og:*` and `twitter:*` social sharing `<meta>` tags for any webpage.",
    keywords: ["open graph generator", "twitter card meta tags", "social seo"],
    inputLabel: "Page Title",
    inputPlaceholder: "ContentVerse — 5,000+ Free Online Tools",
    defaultInput: "ContentVerse — 5,000+ Free Online Tools",
    options: [
      txtField("url", "Canonical URL", "https://contentverse.co.in/tools", "https://contentverse.co.in/tools"),
      txtField("desc", "Meta Description", "Fast, free, accurate online calculators and developer utilities.", "Description"),
      txtField("img", "OG Image URL", "https://contentverse.co.in/og-image.png", "https://example.com/og.png"),
    ],
    process({ input, options }) {
      const title = s(input, "Page Title").replace(/"/g, "&quot;");
      const url = s(options.url, "https://example.com").replace(/"/g, "&quot;");
      const desc = s(options.desc, "Description").replace(/"/g, "&quot;");
      const img = s(options.img, "https://example.com/og.png").replace(/"/g, "&quot;");
      const html = `<meta property="og:type" content="website" />\n<meta property="og:title" content="${title}" />\n<meta property="og:description" content="${desc}" />\n<meta property="og:url" content="${url}" />\n<meta property="og:image" content="${img}" />\n<meta name="twitter:card" content="summary_large_image" />\n<meta name="twitter:title" content="${title}" />\n<meta name="twitter:description" content="${desc}" />\n<meta name="twitter:image" content="${img}" />`;
      return { outputText: html, downloadFileName: "og-tags.html", downloadMime: "text/html" };
    },
  }),
  interDef({
    slug: "gitignore-stack-template-generator",
    hub: "developer",
    title: ".gitignore Template Generator (Node, Python, Go, Rust)",
    description: "Generate clean `.gitignore` rules tailored for Node.js/Next.js, Python, Go, or Rust repositories.",
    keywords: ["gitignore generator", "nextjs gitignore", "python gitignore"],
    inputLabel: "Extra Custom Ignore Patterns (one per line)",
    inputPlaceholder: "*.log\n.DS_Store",
    defaultInput: "*.log\n.env.local\n.DS_Store",
    options: [selField("stack", "Primary Stack", "node", [
      { label: "Node.js / Next.js", value: "node" },
      { label: "Python / Poetry / venv", value: "python" },
      { label: "Go (Golang)", value: "go" },
      { label: "Rust (Cargo)", value: "rust" },
    ])],
    process({ input, options }) {
      const templates: Record<string, string[]> = {
        node: ["node_modules/", ".next/", "out/", "build/", "dist/", ".turbo/", "*.tsbuildinfo"],
        python: ["__pycache__/", "*.py[cod]", ".venv/", "venv/", ".pytest_cache/", "dist/", "*.egg-info/"],
        go: ["bin/", "*.exe", "*.test", "*.out", "vendor/"],
        rust: ["target/", "**/*.rs.bk", "Cargo.lock"],
      };
      const stack = s(options.stack, "node");
      const extra = s(input).split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      const merged = [...new Set([...(templates[stack] || templates.node), ...extra])];
      return { outputText: merged.join("\n"), downloadFileName: ".gitignore", downloadMime: "text/plain" };
    },
  }),
];
