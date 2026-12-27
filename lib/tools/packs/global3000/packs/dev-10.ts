import { interDef, selField, txtField, s } from "../../global1000/helpers";
import type { InteractiveToolDef } from "../../../interactive-types";

export const interactive: InteractiveToolDef[] = [
  interDef({
    slug: "csv-to-sql-create-table-ddl",
    hub: "developer",
    title: "CSV to SQL CREATE TABLE DDL Generator",
    description: "Infer PostgreSQL/MySQL `CREATE TABLE` column types (`INT`, `NUMERIC`, `BOOLEAN`, `TEXT`) from a CSV header + sample row.",
    keywords: ["csv to sql create table", "sql ddl generator", "schema inference"],
    inputLabel: "CSV (Header + Sample Row)",
    inputPlaceholder: "id,email,balance,active\n1,ada@example.com,99.5,true",
    defaultInput: "id,email,balance,active\n1,ada@example.com,99.50,true",
    options: [txtField("table", "Table Name", "accounts", "accounts")],
    process({ input, options }) {
      const lines = s(input).trim().split(/\r?\n/).filter(Boolean);
      if (lines.length < 2) return { error: "Provide a header row and at least one sample row." };
      const tbl = s(options.table, "accounts").replace(/[^a-zA-Z0-9_]/g, "") || "accounts";
      const cols = lines[0].split(",").map((c) => c.trim().replace(/[^a-zA-Z0-9_]/g, "") || "col");
      const sample = lines[1].split(",").map((v) => v.trim());
      const inferType = (val: string) => {
        if (/^(true|false)$/i.test(val)) return "BOOLEAN";
        if (/^-?\d+$/.test(val)) return "INTEGER";
        if (/^-?\d+\.\d+$/.test(val)) return "NUMERIC(12, 2)";
        return "TEXT";
      };
      const defs = cols.map((c, i) => `  ${c} ${inferType(sample[i] || "")}${i === 0 ? " PRIMARY KEY" : ""}`);
      return { outputText: `CREATE TABLE ${tbl} (\n${defs.join(",\n")}\n);`, downloadFileName: `${tbl}.sql`, downloadMime: "text/sql" };
    },
  }),
  interDef({
    slug: "markdown-to-plain-text-stripper",
    hub: "developer",
    title: "Markdown to Clean Plain Text Stripper",
    description: "Strip Markdown headers, bold/italic markers, code ticks, and links while keeping readable text.",
    keywords: ["markdown to plain text", "strip markdown", "clean text"],
    inputLabel: "Markdown Input",
    inputPlaceholder: "# Heading\nRead [this guide](https://example.com) with **bold** text.",
    defaultInput: "# ContentVerse Guide\n\nUse **fast** `client-side` tools on [ContentVerse](https://contentverse.co.in).\n\n- Zero sign-up\n- Instant output",
    process({ input }) {
      const raw = s(input);
      if (!raw.trim()) return { error: "Paste Markdown text." };
      const plain = raw
        .replace(/```[\s\S]*?```/g, "")
        .replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1")
        .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
        .replace(/^#{1,6}\s+/gm, "")
        .replace(/[*_~`>]+/g, "")
        .replace(/^\s*[-*+]\s+/gm, "• ")
        .trim();
      return { outputText: plain };
    },
  }),
  interDef({
    slug: "csv-to-html-table-generator",
    hub: "developer",
    title: "CSV / TSV to Clean HTML <table> Generator",
    description: "Convert CSV or spreadsheet TSV rows into an accessible HTML `<table>` with `<thead>` and `<tbody>`.",
    keywords: ["csv to html table", "html table generator", "spreadsheet to html"],
    inputLabel: "CSV or TSV Data",
    inputPlaceholder: "Name,Role,City\nAda,Engineer,London",
    defaultInput: "Tool,Category,Speed\nJSON Formatter,Developer,Instant\nEMI Calculator,Finance,Instant",
    process({ input }) {
      const lines = s(input).trim().split(/\r?\n/).filter(Boolean);
      if (!lines.length) return { error: "Paste CSV or TSV rows." };
      const sep = lines[0].includes("\t") ? "\t" : ",";
      const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
      const rows = lines.map((l) => l.split(sep).map((c) => esc(c.trim())));
      const head = `  <thead>\n    <tr>${rows[0].map((c) => `<th>${c}</th>`).join("")}</tr>\n  </thead>`;
      const body = `  <tbody>\n${rows.slice(1).map((r) => `    <tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("\n")}\n  </tbody>`;
      return { outputText: `<table>\n${head}\n${body}\n</table>`, downloadFileName: "table.html", downloadMime: "text/html" };
    },
  }),
  interDef({
    slug: "sql-where-in-list-formatter",
    hub: "developer",
    title: "Newline List to SQL WHERE IN (...) Clause Formatter",
    description: "Convert a pasted column of IDs or emails into a ready-to-paste SQL `IN ('a', 'b', ...)` or `IN (1, 2, ...)` list.",
    keywords: ["sql in clause generator", "list to sql in", "excel to sql"],
    inputLabel: "Values (one per line)",
    inputPlaceholder: "1001\n1002\n1003",
    defaultInput: "ORD-101\nORD-102\nORD-103\nORD-104",
    options: [selField("quote", "Value Type", "auto", [{ label: "Auto (Quote non-numbers)", value: "auto" }, { label: "Always Quote Strings", value: "str" }, { label: "Numeric (No Quotes)", value: "num" }])],
    process({ input, options }) {
      const items = [...new Set(s(input).split(/[\r\n,]+/).map((x) => x.trim()).filter(Boolean))];
      if (!items.length) return { error: "Paste at least one value." };
      const mode = s(options.quote, "auto");
      const formatted = items.map((v) => {
        const isNum = /^-?\d+(\.\d+)?$/.test(v);
        if (mode === "num" || (mode === "auto" && isNum)) return v;
        return `'${v.replace(/'/g, "''")}'`;
      });
      return { outputText: `IN (${formatted.join(", ")})`, metrics: [{ label: "Unique Items", value: String(items.length) }] };
    },
  }),
  interDef({
    slug: "newline-to-js-python-array-formatter",
    hub: "developer",
    title: "Newline List to JSON / JS / Python Array Converter",
    description: "Convert pasted lines into a formatted JSON, JavaScript, or Python array/list literal.",
    keywords: ["list to json array", "lines to python list", "array formatter"],
    inputLabel: "Items (one per line)",
    inputPlaceholder: "alpha\nbeta\ngamma",
    defaultInput: "alpha\nbeta\ngamma\ndelta",
    process({ input }) {
      const items = s(input).split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      if (!items.length) return { error: "Paste at least one line." };
      return { outputText: JSON.stringify(items, null, 2), metrics: [{ label: "Array Length", value: String(items.length) }] };
    },
  }),
  interDef({
    slug: "log-level-error-warn-filter",
    hub: "developer",
    title: "Server Log Level Filter (ERROR / WARN / INFO)",
    description: "Filter noisy server logs to isolate only ERROR, WARN, or custom keyword lines.",
    keywords: ["log filter", "extract error logs", "debug log parser"],
    inputLabel: "Raw Server Logs",
    inputPlaceholder: "[INFO] Started\n[ERROR] DB timeout\n[WARN] High latency",
    defaultInput: "2026-12-26 [INFO] Server listening on 3000\n2026-12-26 [ERROR] Connection refused to redis\n2026-12-26 [WARN] Cache miss rate 45%\n2026-12-26 [ERROR] Timeout on /api/search",
    options: [selField("level", "Filter Level", "ERROR", [{ label: "ERROR only", value: "ERROR" }, { label: "WARN + ERROR", value: "WARN_ERR" }, { label: "INFO only", value: "INFO" }])],
    process({ input, options }) {
      const lines = s(input).split(/\r?\n/).filter(Boolean);
      const lvl = s(options.level, "ERROR");
      const re = lvl === "WARN_ERR" ? /\b(ERROR|ERR|FATAL|WARN|WARNING)\b/i : lvl === "INFO" ? /\bINFO\b/i : /\b(ERROR|ERR|FATAL)\b/i;
      const matched = lines.filter((l) => re.test(l));
      return {
        outputText: matched.length ? matched.join("\n") : "(No matching log lines)",
        metrics: [{ label: "Matched Lines", value: `${matched.length} / ${lines.length}` }],
      };
    },
  }),
  interDef({
    slug: "pii-email-phone-redactor",
    hub: "developer",
    title: "PII Log Redactor (Mask Emails, IPv4 & Phone Numbers)",
    description: "Scrub sensitive emails, IPv4 addresses, and phone numbers from logs or support tickets before sharing.",
    keywords: ["pii redactor", "mask emails in logs", "data anonymizer"],
    inputLabel: "Text or Log Snippet",
    inputPlaceholder: "User alice@example.com logged in from 192.168.1.55 (tel +1-555-234-5678)",
    defaultInput: "User alice@example.com logged in from 192.168.1.55, contact +1-555-234-5678.",
    process({ input }) {
      const raw = s(input);
      if (!raw.trim()) return { error: "Paste text to redact." };
      const out = raw
        .replace(/[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/g, "[EMAIL_REDACTED]")
        .replace(/\b(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\b/g, "[IP_REDACTED]")
        .replace(/(?:\+?\d[\d\-\s().]{7,}\d)/g, "[PHONE_REDACTED]");
      return { outputText: out };
    },
  }),
  interDef({
    slug: "github-actions-node-ci-yaml-gen",
    hub: "developer",
    title: "GitHub Actions Node.js / Next.js CI Workflow Generator",
    description: "Generate a clean `.github/workflows/ci.yml` pipeline with checkout, Node setup, npm ci, typecheck, and build.",
    keywords: ["github actions generator", "nodejs ci yaml", "devops workflow"],
    inputLabel: "Main Branch Name",
    inputPlaceholder: "main",
    defaultInput: "main",
    options: [txtField("nodeVer", "Node.js Version", "20", "20")],
    process({ input, options }) {
      const branch = s(input, "main").trim().replace(/[^a-zA-Z0-9_\-/]/g, "") || "main";
      const node = s(options.nodeVer, "20").replace(/[^0-9.]/g, "") || "20";
      const yml = `name: CI\n\non:\n  push:\n    branches: [${branch}]\n  pull_request:\n    branches: [${branch}]\n\njobs:\n  build-and-test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - uses: actions/setup-node@v4\n        with:\n          node-version: '${node}'\n          cache: 'npm'\n      - run: npm ci\n      - run: npx tsc --noEmit\n      - run: npm run build`;
      return { outputText: yml, downloadFileName: "ci.yml", downloadMime: "text/yaml" };
    },
  }),
];
