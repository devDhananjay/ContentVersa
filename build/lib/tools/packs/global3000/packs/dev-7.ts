import { interDef, selField, txtField, s } from "../../global1000/helpers";
import type { InteractiveToolDef } from "../../../interactive-types";

export const interactive: InteractiveToolDef[] = [
  interDef({
    slug: "json-to-typescript-interface-gen",
    hub: "developer",
    title: "JSON to TypeScript Interface Generator",
    description: "Infer strongly typed TypeScript interfaces from any sample JSON object or array.",
    keywords: ["json to typescript", "ts interface generator", "json types"],
    inputLabel: "Sample JSON",
    inputPlaceholder: '{"id":1,"name":"ContentVerse"}',
    defaultInput: '{\n  "id": 101,\n  "name": "ContentVerse",\n  "active": true,\n  "tags": ["seo", "tools"],\n  "meta": { "version": 2, "region": "global" }\n}',
    options: [txtField("rootName", "Root Interface Name", "RootObject", "RootObject")],
    process({ input, options }) {
      const raw = s(input);
      if (!raw.trim()) return { error: "Paste valid JSON." };
      let data: unknown;
      try { data = JSON.parse(raw); } catch { return { error: "Invalid JSON input." }; }
      const name = s(options.rootName, "RootObject").replace(/[^a-zA-Z0-9_]/g, "") || "RootObject";
      const infer = (val: unknown, indent = "  "): string => {
        if (val === null) return "null";
        if (Array.isArray(val)) return val.length ? `${infer(val[0], indent)}[]` : "unknown[]";
        if (typeof val === "object") {
          const entries = Object.entries(val as Record<string, unknown>);
          if (!entries.length) return "Record<string, unknown>";
          return `{\n${entries.map(([k, v]) => `${indent}${/^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(k) ? k : `"${k}"`}: ${infer(v, indent + "  ")};`).join("\n")}\n${indent.slice(2)}}`;
        }
        return typeof val;
      };
      const out = Array.isArray(data)
        ? `export type ${name} = ${infer(data)};`
        : `export interface ${name} ${infer(data)}`;
      return { outputText: out, downloadFileName: `${name}.ts`, downloadMime: "text/typescript" };
    },
  }),
  interDef({
    slug: "json-to-python-pydantic-generator",
    hub: "developer",
    title: "JSON to Python Pydantic Model Generator",
    description: "Convert JSON objects into typed Python Pydantic `BaseModel` classes.",
    keywords: ["json to pydantic", "python dataclass", "fastapi model"],
    inputLabel: "Sample JSON Object",
    inputPlaceholder: '{"id":1,"title":"Post"}',
    defaultInput: '{\n  "id": 1,\n  "title": "Hello World",\n  "views": 1200,\n  "published": true\n}',
    process({ input }) {
      const raw = s(input);
      if (!raw.trim()) return { error: "Paste a JSON object." };
      let data: unknown;
      try { data = JSON.parse(raw); } catch { return { error: "Invalid JSON input." }; }
      if (!data || typeof data !== "object" || Array.isArray(data)) return { error: "Top-level JSON must be an object." };
      const pyType = (v: unknown): string => {
        if (typeof v === "boolean") return "bool";
        if (typeof v === "number") return Number.isInteger(v) ? "int" : "float";
        if (Array.isArray(v)) return `list[${v.length ? pyType(v[0]) : "Any"}]`;
        if (v && typeof v === "object") return "dict[str, Any]";
        return "str";
      };
      const lines = Object.entries(data as Record<string, unknown>).map(([k, v]) => `    ${k}: ${pyType(v)}`);
      return { outputText: `from pydantic import BaseModel\nfrom typing import Any\n\nclass Payload(BaseModel):\n${lines.join("\n")}`, downloadFileName: "model.py", downloadMime: "text/x-python" };
    },
  }),
  interDef({
    slug: "curl-to-js-fetch-converter",
    hub: "developer",
    title: "cURL Command to JavaScript fetch() Converter",
    description: "Convert simple cURL HTTP requests (method, headers, `-d` body) into async JavaScript `fetch()` code.",
    keywords: ["curl to fetch", "curl converter", "javascript http"],
    inputLabel: "cURL Command",
    inputPlaceholder: "curl -X POST https://api.example.com/v1/items -H 'Content-Type: application/json' -d '{\"name\":\"test\"}'",
    defaultInput: "curl -X POST https://api.example.com/v1/items -H 'Content-Type: application/json' -H 'Accept: application/json' -d '{\"name\":\"ContentVerse\"}'",
    process({ input }) {
      const text = s(input).trim();
      if (!text) return { error: "Paste a cURL command." };
      const urlMatch = text.match(/https?:\/\/[^\s'"]+/);
      if (!urlMatch) return { error: "Could not find an http/https URL in the cURL command." };
      const methodMatch = text.match(/-X\s+([A-Z]+)/i);
      const headers = [...text.matchAll(/-H\s+['"]([^'"]+)['"]/g)].map((m) => m[1]);
      const bodyMatch = text.match(/(?:-d|--data(?:-raw)?)\s+(['"])([\s\S]*?)\1/);
      const method = (methodMatch?.[1] || (bodyMatch ? "POST" : "GET")).toUpperCase();
      const hdrObj = headers.map((h) => {
        const idx = h.indexOf(":");
        return idx > 0 ? `    "${h.slice(0, idx).trim()}": "${h.slice(idx + 1).trim()}"` : "";
      }).filter(Boolean);
      const code = [
        `const response = await fetch("${urlMatch[0]}", {`,
        `  method: "${method}",`,
        hdrObj.length ? `  headers: {\n${hdrObj.join(",\n")}\n  },` : "",
        bodyMatch ? `  body: ${JSON.stringify(bodyMatch[2])},` : "",
        `});`,
        `const data = await response.json();`,
      ].filter(Boolean).join("\n");
      return { outputText: code, downloadFileName: "request.js", downloadMime: "application/javascript" };
    },
  }),
  interDef({
    slug: "env-to-docker-compose-converter",
    hub: "developer",
    title: ".env to Docker Compose YAML Environment Converter",
    description: "Convert `.env` KEY=VALUE lines into properly indented `docker-compose.yml` `environment:` YAML.",
    keywords: ["env to docker compose", "yaml environment", "devops"],
    inputLabel: ".env File Contents",
    inputPlaceholder: "NODE_ENV=production\nPORT=3000",
    defaultInput: "NODE_ENV=production\nPORT=3000\nLOG_LEVEL=info\nREDIS_HOST=redis",
    process({ input }) {
      const lines = s(input).split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith("#") && l.includes("="));
      if (!lines.length) return { error: "No KEY=VALUE entries found." };
      const yaml = ["environment:", ...lines.map((l) => {
        const idx = l.indexOf("=");
        return `  ${l.slice(0, idx).trim()}: "${l.slice(idx + 1).trim().replace(/^["']|["']$/g, "")}"`;
      })].join("\n");
      return { outputText: yaml, metrics: [{ label: "Variables", value: String(lines.length) }], downloadFileName: "environment.yml", downloadMime: "text/yaml" };
    },
  }),
  interDef({
    slug: "robots-txt-rule-builder",
    hub: "developer",
    title: "robots.txt Directive & Sitemap Generator",
    description: "Generate a clean `robots.txt` file for Search Engines with Allow/Disallow paths and XML sitemap URL.",
    keywords: ["robots.txt generator", "crawler rules", "technical seo"],
    inputLabel: "Disallowed Paths (one per line)",
    inputPlaceholder: "/admin/\n/api/private/",
    defaultInput: "/admin/\n/api/internal/\n/tmp/",
    options: [
      txtField("agent", "User-Agent", "*", "*"),
      txtField("sitemap", "Sitemap URL", "https://example.com/sitemap.xml", "https://example.com/sitemap.xml"),
    ],
    process({ input, options }) {
      const paths = s(input).split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      const ua = s(options.agent, "*").trim() || "*";
      const sm = s(options.sitemap).trim();
      const lines = [`User-agent: ${ua}`, "Allow: /", ...paths.map((p) => `Disallow: ${p.startsWith("/") ? p : "/" + p}`)];
      if (sm) lines.push("", `Sitemap: ${sm}`);
      return { outputText: lines.join("\n"), downloadFileName: "robots.txt", downloadMime: "text/plain" };
    },
  }),
  interDef({
    slug: "sitemap-xml-snippet-builder",
    hub: "developer",
    title: "XML Sitemap <urlset> Generator",
    description: "Convert a list of webpage URLs into a valid `sitemap.xml` `<urlset>` document.",
    keywords: ["sitemap xml generator", "urlset builder", "seo sitemap"],
    inputLabel: "URLs (one per line)",
    inputPlaceholder: "https://example.com/\nhttps://example.com/tools",
    defaultInput: "https://example.com/\nhttps://example.com/tools\nhttps://example.com/about",
    options: [selField("freq", "Changefreq", "weekly", [{ label: "daily", value: "daily" }, { label: "weekly", value: "weekly" }, { label: "monthly", value: "monthly" }])],
    process({ input, options }) {
      const urls = s(input).split(/\r?\n/).map((u) => u.trim()).filter((u) => /^https?:\/\//i.test(u));
      if (!urls.length) return { error: "Provide at least one http/https URL." };
      const today = new Date().toISOString().slice(0, 10);
      const freq = s(options.freq, "weekly");
      const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
      const items = urls.map((u) => `  <url>\n    <loc>${esc(u)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${freq}</changefreq>\n  </url>`).join("\n");
      return {
        outputText: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items}\n</urlset>`,
        metrics: [{ label: "URLs Included", value: String(urls.length) }],
        downloadFileName: "sitemap.xml",
        downloadMime: "application/xml",
      };
    },
  }),
  interDef({
    slug: "csv-to-markdown-table-formatter",
    hub: "developer",
    title: "CSV / TSV to GitHub Markdown Table Formatter",
    description: "Convert CSV or tab-separated spreadsheet rows into an aligned GitHub Flavored Markdown table.",
    keywords: ["csv to markdown table", "github markdown table", "readme formatter"],
    inputLabel: "CSV or TSV Rows",
    inputPlaceholder: "Tool,Category,Status\nJSON Formatter,Dev,Live",
    defaultInput: "Tool,Category,License\nNext.js,Framework,MIT\nTypeScript,Language,Apache-2.0\nPlaywright,Testing,Apache-2.0",
    process({ input }) {
      const lines = s(input).trim().split(/\r?\n/).filter(Boolean);
      if (!lines.length) return { error: "Paste CSV or TSV rows." };
      const sep = lines[0].includes("\t") ? "\t" : ",";
      const rows = lines.map((l) => l.split(sep).map((c) => c.trim()));
      const cols = Math.max(...rows.map((r) => r.length));
      const norm = rows.map((r) => Array.from({ length: cols }, (_, i) => r[i] ?? ""));
      const md = [
        `| ${norm[0].join(" | ")} |`,
        `| ${norm[0].map(() => "---").join(" | ")} |`,
        ...norm.slice(1).map((r) => `| ${r.join(" | ")} |`),
      ].join("\n");
      return { outputText: md, downloadFileName: "table.md", downloadMime: "text/markdown" };
    },
  }),
  interDef({
    slug: "csp-header-policy-builder",
    hub: "developer",
    title: "Content-Security-Policy (CSP) HTTP Header Builder",
    description: "Assemble a clean `Content-Security-Policy` header string from directive rules.",
    keywords: ["csp header generator", "content security policy", "web security"],
    inputLabel: "Extra Allowed Script/Connect Domains (one per line)",
    inputPlaceholder: "https://cdn.jsdelivr.net\nhttps://api.example.com",
    defaultInput: "https://cdn.jsdelivr.net",
    options: [
      selField("frame", "frame-ancestors", "'none'", [{ label: "'none' (Block framing)", value: "'none'" }, { label: "'self' (Same origin)", value: "'self'" }]),
      selField("upgrade", "Upgrade Insecure Requests", "yes", [{ label: "Yes", value: "yes" }, { label: "No", value: "no" }]),
    ],
    process({ input, options }) {
      const hosts = s(input).split(/\r?\n/).map((t) => t.trim()).filter(Boolean).join(" ");
      const parts = [
        "default-src 'self'",
        `script-src 'self'${hosts ? " " + hosts : ""}`,
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data: https:",
        `frame-ancestors ${s(options.frame, "'none'")}`,
      ];
      if (s(options.upgrade, "yes") === "yes") parts.push("upgrade-insecure-requests");
      return { outputText: `Content-Security-Policy: ${parts.join("; ")};` };
    },
  }),
  interDef({
    slug: "ascii-box-table-generator",
    hub: "developer",
    title: "ASCII Box-Drawing Table Generator",
    description: "Format CSV rows into an aligned monospace ASCII `+---+---+` table for terminal logs and code comments.",
    keywords: ["ascii table generator", "monospace table", "cli formatting"],
    inputLabel: "CSV Rows",
    inputPlaceholder: "Service,Port,Status\nNginx,443,UP",
    defaultInput: "Service,Port,Status\nNginx,443,UP\nNextJS,3000,UP\nPostgres,5432,UP",
    process({ input }) {
      const rows = s(input).trim().split(/\r?\n/).filter(Boolean).map((l) => l.split(",").map((c) => c.trim()));
      if (!rows.length) return { error: "Provide CSV rows." };
      const cols = Math.max(...rows.map((r) => r.length));
      const widths = Array.from({ length: cols }, (_, c) => Math.max(...rows.map((r) => (r[c] || "").length), 3));
      const sep = `+${widths.map((w) => "-".repeat(w + 2)).join("+")}+`;
      const fmtRow = (r: string[]) => `| ${widths.map((w, i) => (r[i] || "").padEnd(w, " ")).join(" | ")} |`;
      return { outputText: [sep, fmtRow(rows[0]), sep, ...rows.slice(1).map(fmtRow), sep].join("\n") };
    },
  }),
];
