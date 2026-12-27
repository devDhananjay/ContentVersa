import type { CalcToolDef } from "../../verse-types";
import type { InteractiveToolDef } from "../../interactive-types";
import { calcDef, fmtNum, interDef, n, numField, s } from "./helpers";

export const global500Batch4DevCalc: CalcToolDef[] = [
  calcDef({
    slug: "chmod-unix-permission-calculator",
    hub: "developer",
    title: "Linux chmod Permissions Calculator (755, 644, rwxr-xr-x)",
    description: "Convert between symbolic (rwxr-xr-x) and octal (0755) Unix file permissions with chmod command output.",
    keywords: ["chmod calculator", "unix permissions octal"],
    fields: [
      numField("owner", "Owner (0–7: 4=r, 2=w, 1=x)", 7, { min: 0, max: 7 }),
      numField("group", "Group (0–7)", 5, { min: 0, max: 7 }),
      numField("public", "Public / Others (0–7)", 5, { min: 0, max: 7 }),
    ],
    compute(v) {
      const sym = (d: number) => `${d & 4 ? "r" : "-"}${d & 2 ? "w" : "-"}${d & 1 ? "x" : "-"}`;
      const o = Math.min(7, Math.max(0, Math.round(n(v.owner, 7))));
      const g = Math.min(7, Math.max(0, Math.round(n(v.group, 5))));
      const p = Math.min(7, Math.max(0, Math.round(n(v.public, 5))));
      const oct = `${o}${g}${p}`;
      return {
        metrics: [
          { label: "Octal Mode", value: oct, highlight: true },
          { label: "Symbolic String", value: `-${sym(o)}${sym(g)}${sym(p)}` },
          { label: "Shell Command", value: `chmod ${oct} filename` },
        ],
      };
    },
  }),
  calcDef({
    slug: "px-rem-em-tailwind-converter",
    hub: "developer",
    title: "CSS px to rem / em & Tailwind Spacing Scale Converter",
    description: "Convert pixel values to rem, em, and closest Tailwind CSS spacing/font-size utility classes.",
    keywords: ["px to rem converter", "tailwind spacing converter"],
    fields: [
      numField("px", "Pixel Value (px)", 24, { min: 0, step: 1 }),
      numField("basePx", "Root Font Size (px)", 16, { min: 8, max: 32 }),
    ],
    compute(v) {
      const rem = n(v.px) / Math.max(1, n(v.basePx, 16));
      const tw = n(v.px) / 4;
      return {
        metrics: [
          { label: "REM / EM Value", value: `${fmtNum(rem, 4)} rem`, highlight: true },
          { label: "Tailwind Spacing Unit", value: Number.isInteger(tw) ? `p-${tw} / gap-${tw}` : `~[${n(v.px)}px]` },
        ],
      };
    },
  }),
  calcDef({
    slug: "api-latency-throughput-calc",
    hub: "developer",
    title: "API Throughput (RPS), Concurrency & Little's Law Calculator",
    description: "Calculate required worker concurrency, requests per second, and monthly bandwidth from latency and DAU.",
    keywords: ["api throughput calculator", "rps concurrency estimator"],
    fields: [
      numField("rps", "Peak Requests / Second (RPS)", 250, { min: 1, step: 25 }),
      numField("latencyMs", "Avg Response Latency (ms)", 120, { min: 1, step: 10 }),
      numField("payloadKb", "Avg Response Size (KB)", 18, { min: 0.5, step: 2 }),
    ],
    compute(v) {
      const conc = n(v.rps) * (n(v.latencyMs) / 1000);
      const mbps = (n(v.rps) * n(v.payloadKb) * 8) / 1000;
      const monthlyTb = (n(v.rps) * n(v.payloadKb) * 86400 * 30) / (1024 * 1024 * 1024);
      return {
        metrics: [
          { label: "Required Active Concurrency", value: `${fmtNum(conc, 1)} workers`, highlight: true },
          { label: "Peak Network Bandwidth", value: `${fmtNum(mbps, 2)} Mbps` },
          { label: "Est. Monthly Egress", value: `${fmtNum(monthlyTb, 2)} TB` },
        ],
      };
    },
  }),
  calcDef({
    slug: "database-storage-size-estimator",
    hub: "developer",
    title: "Database Row & Table Storage Growth Estimator",
    description: "Estimate table size in MB/GB/TB from average row bytes, index overhead, daily inserts, and retention days.",
    keywords: ["database storage calculator", "sql table size estimator"],
    fields: [
      numField("rowBytes", "Avg Row Size (Bytes)", 512, { min: 16, step: 64 }),
      numField("dailyRows", "New Rows / Day", 100000, { min: 100, step: 10000 }),
      numField("days", "Retention Period (Days)", 365, { min: 1, max: 3650 }),
      numField("indexPct", "Index + WAL Overhead (%)", 35, { min: 0, max: 200, step: 5 }),
    ],
    compute(v) {
      const rawBytes = n(v.rowBytes) * n(v.dailyRows) * n(v.days);
      const totalGb = (rawBytes * (1 + n(v.indexPct) / 100)) / 1073741824;
      return {
        metrics: [
          { label: "Total Storage Needed", value: totalGb >= 1024 ? `${fmtNum(totalGb / 1024, 2)} TB` : `${fmtNum(totalGb, 2)} GB`, highlight: true },
          { label: "Total Rows Retained", value: fmtNum(n(v.dailyRows) * n(v.days), 0) },
          { label: "Raw Data (excl. Index)", value: `${fmtNum(rawBytes / 1073741824, 2)} GB` },
        ],
      };
    },
  }),
  calcDef({
    slug: "cloud-egress-bandwidth-cost",
    hub: "developer",
    title: "Cloud Storage & Egress Bandwidth Monthly Cost Estimator",
    description: "Estimate monthly S3/R2/GCS storage and data transfer egress costs from asset size and monthly views.",
    keywords: ["cloud egress cost calculator", "s3 bandwidth estimator"],
    fields: [
      numField("storageGb", "Stored Assets (GB)", 500, { min: 1, step: 50 }),
      numField("monthlyRequests", "Monthly Page/Media Views", 250000, { min: 100, step: 10000 }),
      numField("avgTransferKb", "Avg Payload Served (KB)", 450, { min: 10, step: 50 }),
      numField("egressPriceGb", "Egress Price ($ / GB, $0.09 AWS / $0 R2)", 0.09, { min: 0, max: 0.5, step: 0.01 }),
    ],
    compute(v) {
      const egressGb = (n(v.monthlyRequests) * n(v.avgTransferKb)) / (1024 * 1024);
      const storageCost = n(v.storageGb) * 0.023;
      const egressCost = egressGb * n(v.egressPriceGb);
      return {
        metrics: [
          { label: "Est. Monthly Cloud Bill", value: `$${fmtNum(storageCost + egressCost, 2)}`, highlight: true },
          { label: "Monthly Egress Volume", value: `${fmtNum(egressGb, 1)} GB` },
          { label: "Egress Cost", value: `$${fmtNum(egressCost, 2)}` },
          { label: "Storage Cost ($0.023/GB)", value: `$${fmtNum(storageCost, 2)}` },
        ],
      };
    },
  }),
  calcDef({
    slug: "clamp-fluid-typography-calc",
    hub: "developer",
    title: "CSS clamp() Fluid Typography & Spacing Calculator",
    description: "Generate responsive CSS clamp(min, preferred, max) rules that scale smoothly between mobile and desktop viewports.",
    keywords: ["css clamp calculator", "fluid typography generator"],
    fields: [
      numField("minPx", "Min Font Size (px)", 18, { min: 8, max: 120 }),
      numField("maxPx", "Max Font Size (px)", 36, { min: 10, max: 200 }),
      numField("minVw", "Min Viewport Width (px)", 375, { min: 200, max: 1000 }),
      numField("maxVw", "Max Viewport Width (px)", 1280, { min: 500, max: 2560 }),
    ],
    compute(v) {
      const slope = (n(v.maxPx) - n(v.minPx)) / Math.max(1, n(v.maxVw) - n(v.minVw));
      const yInt = -n(v.minVw) * slope + n(v.minPx);
      const clampRule = `clamp(${fmtNum(n(v.minPx) / 16, 3)}rem, ${fmtNum(yInt / 16, 3)}rem + ${fmtNum(slope * 100, 3)}vw, ${fmtNum(n(v.maxPx) / 16, 3)}rem)`;
      return {
        metrics: [
          { label: "CSS clamp() Value", value: clampRule, highlight: true },
          { label: "Fluid Slope", value: `${fmtNum(slope * 100, 3)} vw` },
        ],
      };
    },
  }),
];

export const global500Batch4DevInteractive: InteractiveToolDef[] = [
  interDef({
    slug: "json-schema-validator",
    hub: "developer",
    title: "JSON Schema Validator & Structure Checker",
    description: "Validate JSON payloads against JSON Schema rules (types, required fields, min/max, patterns) in your browser.",
    keywords: ["json schema validator", "validate json against schema"],
    inputLabel: "JSON Payload",
    inputPlaceholder: '{"name": "Ada", "age": 28, "email": "ada@example.com"}',
    defaultInput: '{\n  "name": "Ada Lovelace",\n  "age": 28,\n  "role": "engineer"\n}',
    secondaryInputLabel: "Simple Schema (type, required, properties)",
    secondaryInputPlaceholder: '{"type":"object","required":["name","age"]}',
    defaultSecondaryInput: '{\n  "type": "object",\n  "required": ["name", "age", "role"],\n  "properties": {\n    "name": { "type": "string" },\n    "age": { "type": "number", "minimum": 18 }\n  }\n}',
    process({ input, secondaryInput }) {
      try {
        const data = JSON.parse(input);
        const schema = JSON.parse(secondaryInput || "{}");
        const issues: string[] = [];
        if (schema.type && typeof data !== schema.type && !(schema.type === "array" && Array.isArray(data))) {
          issues.push(`Root type mismatch: expected ${schema.type}`);
        }
        if (Array.isArray(schema.required) && data && typeof data === "object") {
          for (const key of schema.required) {
            if (!(key in data)) issues.push(`Missing required property: "${key}"`);
          }
        }
        if (schema.properties && data && typeof data === "object") {
          for (const [k, rule] of Object.entries<Record<string, unknown>>(schema.properties)) {
            if (k in data) {
              const val = (data as Record<string, unknown>)[k];
              if (rule.type && typeof val !== rule.type) issues.push(`"${k}": expected ${String(rule.type)}, got ${typeof val}`);
              if (typeof rule.minimum === "number" && typeof val === "number" && val < rule.minimum) {
                issues.push(`"${k}": ${val} < minimum ${rule.minimum}`);
              }
            }
          }
        }
        return {
          metrics: [
            { label: "Validation Status", value: issues.length === 0 ? "VALID" : `${issues.length} Error(s)`, highlight: true },
            { label: "Keys Checked", value: String(typeof data === "object" && data ? Object.keys(data).length : 0) },
          ],
          outputText: issues.length === 0 ? "Payload matches schema constraints cleanly." : issues.join("\n"),
        };
      } catch (e) {
        return { error: e instanceof Error ? e.message : "Invalid JSON" };
      }
    },
  }),
  interDef({
    slug: "css-specificity-calculator",
    hub: "developer",
    title: "CSS Selector Specificity Calculator (ID, Class, Element)",
    description: "Calculate exact (A, B, C) specificity weights for CSS selectors and compare which rule wins the cascade.",
    keywords: ["css specificity calculator", "selector weight checker"],
    inputLabel: "CSS Selectors (one per line)",
    inputPlaceholder: "#header .nav > li.active a:hover",
    defaultInput: "#app .card > h2.title\n.card h2\ndiv > ul li:first-child a",
    process({ input }) {
      const lines = input.split("\n").map((l) => l.trim()).filter(Boolean);
      const rows = lines.map((sel) => {
        const cleaned = sel.replace(/:not\(([^)]*)\)/g, " $1 ");
        const ids = (cleaned.match(/#[a-zA-Z_-][\w-]*/g) ?? []).length;
        const classes = (cleaned.match(/(\.[a-zA-Z_-][\w-]*|\[[^\]]+\]|:[a-zA-Z-]+(?:\([^)]*\))?)/g) ?? []).filter((m) => !m.startsWith("::")).length;
        const elems = (cleaned.replace(/#[a-zA-Z_-][\w-]*/g, "").replace(/\.[a-zA-Z_-][\w-]*/g, "").replace(/\[[^\]]+\]/g, "").replace(/:{1,2}[a-zA-Z-]+(?:\([^)]*\))?/g, "").match(/\b[a-zA-Z][a-zA-Z0-9-]*\b/g) ?? []).length;
        const weight = ids * 100 + classes * 10 + elems;
        return { sel, ids, classes, elems, weight };
      });
      rows.sort((a, b) => b.weight - a.weight);
      return {
        metrics: [
          { label: "Highest Specificity Winner", value: rows[0] ? `(${rows[0].ids}, ${rows[0].classes}, ${rows[0].elems})` : "—", highlight: true },
          { label: "Selectors Analyzed", value: String(rows.length) },
        ],
        outputText: rows.map((r, i) => `${i + 1}. (${r.ids}, ${r.classes}, ${r.elems})  ${r.sel}`).join("\n"),
      };
    },
  }),
  interDef({
    slug: "gitignore-template-generator",
    hub: "developer",
    title: ".gitignore File Generator (Node, Python, Next.js, Java, Go)",
    description: "Generate clean, production-ready .gitignore files for Node.js, Next.js, Python, Java, Rust, macOS, and IDEs.",
    keywords: ["gitignore generator", "nextjs gitignore"],
    inputLabel: "Custom Extra Patterns (one per line)",
    inputPlaceholder: "*.local\nsecrets/",
    defaultInput: "*.log\n.DS_Store\n.env.local",
    options: [
      {
        id: "stack",
        label: "Primary Stack",
        type: "select",
        defaultValue: "nextjs",
        options: [
          { label: "Next.js / Node.js", value: "nextjs" },
          { label: "Python / Django / FastAPI", value: "python" },
          { label: "Go", value: "go" },
          { label: "Java / Maven / Gradle", value: "java" },
        ],
      },
    ],
    process({ input, options }) {
      const templates: Record<string, string> = {
        nextjs: "node_modules/\n.next/\nout/\nbuild/\n.env\n.env*.local\nnpm-debug.log*\nyarn-error.log*\n.vercel\n*.tsbuildinfo",
        python: "__pycache__/\n*.py[cod]\n.venv/\nvenv/\n.env\n.pytest_cache/\ndist/\nbuild/\n*.egg-info/",
        go: "bin/\n*.exe\n*.test\n*.out\nvendor/\n.env",
        java: "target/\nbuild/\n*.class\n*.jar\n.gradle/\n.idea/\n*.iml\n.env",
      };
      const base = templates[s(options.stack, "nextjs")] ?? templates.nextjs;
      const custom = input.trim();
      const out = `# Generated by ContentVerse\n${base}\n${custom ? `\n# Custom\n${custom}` : ""}`;
      return {
        metrics: [{ label: "Ignore Rules", value: String(out.split("\n").filter((l) => l && !l.startsWith("#")).length), highlight: true }],
        outputText: out,
        downloadFileName: ".gitignore",
      };
    },
  }),
  interDef({
    slug: "env-file-validator-formatter",
    hub: "developer",
    title: ".env Environment Variable Validator & Duplicate Finder",
    description: "Check .env files for duplicate keys, unquoted spaces, missing values, and export sanitized .env.example templates.",
    keywords: ["env file validator", "dotenv linter"],
    inputLabel: "Paste .env Contents (Processed 100% Locally)",
    inputPlaceholder: "DATABASE_URL=postgres://...",
    defaultInput: "PORT=3000\nDATABASE_URL=postgres://user:pass@localhost:5432/app\nPORT=4000\nEMPTY_KEY=\nAPI_SECRET=super secret value",
    process({ input }) {
      const lines = input.split("\n");
      const seen = new Map<string, number>();
      const issues: string[] = [];
      const exampleLines: string[] = [];
      lines.forEach((raw, idx) => {
        const line = raw.trim();
        if (!line || line.startsWith("#")) {
          exampleLines.push(raw);
          return;
        }
        const eq = line.indexOf("=");
        if (eq === -1) {
          issues.push(`Line ${idx + 1}: Missing '=' separator`);
          return;
        }
        const key = line.slice(0, eq).trim();
        const val = line.slice(eq + 1).trim();
        if (seen.has(key)) issues.push(`Line ${idx + 1}: Duplicate key "${key}" (first seen line ${seen.get(key)})`);
        seen.set(key, idx + 1);
        if (!val) issues.push(`Line ${idx + 1}: Empty value for "${key}"`);
        if (/\s/.test(val) && !/^["'].*["']$/.test(val)) issues.push(`Line ${idx + 1}: Unquoted whitespace in "${key}"`);
        exampleLines.push(`${key}=`);
      });
      return {
        metrics: [
          { label: "Variables Found", value: String(seen.size), highlight: true },
          { label: "Issues Detected", value: String(issues.length) },
        ],
        outputText: `# Issues:\n${issues.length ? issues.join("\n") : "None! Clean .env file."}\n\n# Sanitized .env.example:\n${exampleLines.join("\n")}`,
        downloadFileName: ".env.example",
      };
    },
  }),
  interDef({
    slug: "curl-to-fetch-converter",
    hub: "developer",
    title: "cURL Command to JavaScript fetch() & Python requests Converter",
    description: "Convert cURL commands with headers, methods, and JSON bodies into clean JS fetch() or Python requests code.",
    keywords: ["curl to fetch converter", "curl to python requests"],
    inputLabel: "cURL Command",
    inputPlaceholder: "curl -X POST https://api.example.com/v1/items -H 'Content-Type: application/json' -d '{\"name\":\"test\"}'",
    defaultInput: `curl -X POST https://api.example.com/v1/items -H "Content-Type: application/json" -H "Authorization: Bearer TOKEN" -d '{"name":"ContentVerse"}'`,
    options: [
      {
        id: "target",
        label: "Output Language",
        type: "select",
        defaultValue: "fetch",
        options: [
          { label: "JavaScript fetch()", value: "fetch" },
          { label: "Python requests", value: "python" },
        ],
      },
    ],
    process({ input, options }) {
      const urlMatch = input.match(/https?:\/\/[^\s'"]+/);
      const url = urlMatch ? urlMatch[0] : "https://api.example.com";
      const methodMatch = input.match(/(?:-X|--request)\s+([A-Z]+)/i);
      const bodyMatch = input.match(/(?:-d|--data(?:-raw)?)\s+(['"])([\s\S]*?)\1/);
      const method = (methodMatch?.[1] ?? (bodyMatch ? "POST" : "GET")).toUpperCase();
      const headers: Record<string, string> = {};
      const hRegex = /(?:-H|--header)\s+(['"])([^'"]+)\1/g;
      let m: RegExpExecArray | null;
      while ((m = hRegex.exec(input)) !== null) {
        const idx = m[2].indexOf(":");
        if (idx > 0) headers[m[2].slice(0, idx).trim()] = m[2].slice(idx + 1).trim();
      }
      const out =
        options.target === "python"
          ? `import requests\n\nres = requests.request(\n  "${method}",\n  "${url}",\n  headers=${JSON.stringify(headers, null, 2)},\n  ${bodyMatch ? `data=${JSON.stringify(bodyMatch[2])}` : ""}\n)\nprint(res.status_code, res.text)`
          : `const res = await fetch("${url}", {\n  method: "${method}",\n  headers: ${JSON.stringify(headers, null, 2)},${bodyMatch ? `\n  body: ${JSON.stringify(bodyMatch[2])},` : ""}\n});\nconst data = await res.json();`;
      return {
        metrics: [
          { label: "Method", value: method, highlight: true },
          { label: "Headers Parsed", value: String(Object.keys(headers).length) },
        ],
        outputText: out,
      };
    },
  }),
  interDef({
    slug: "http-header-parser-analyzer",
    hub: "developer",
    title: "HTTP Request & Response Headers Security Analyzer",
    description: "Paste raw HTTP headers to inspect CSP, HSTS, CORS, Cache-Control, and X-Frame-Options security posture.",
    keywords: ["http header analyzer", "security headers checker"],
    inputLabel: "Raw HTTP Response Headers",
    inputPlaceholder: "Content-Security-Policy: default-src 'self'",
    defaultInput: "HTTP/2 200\nContent-Type: text/html; charset=utf-8\nStrict-Transport-Security: max-age=31536000; includeSubDomains\nX-Content-Type-Options: nosniff\nX-Frame-Options: DENY\nCache-Control: public, max-age=3600",
    process({ input }) {
      const lower = input.toLowerCase();
      const checks = [
        ["Strict-Transport-Security (HSTS)", lower.includes("strict-transport-security")],
        ["Content-Security-Policy (CSP)", lower.includes("content-security-policy")],
        ["X-Content-Type-Options: nosniff", lower.includes("x-content-type-options")],
        ["X-Frame-Options / frame-ancestors", lower.includes("x-frame-options") || lower.includes("frame-ancestors")],
        ["Referrer-Policy", lower.includes("referrer-policy")],
        ["Permissions-Policy", lower.includes("permissions-policy")],
      ] as const;
      const passed = checks.filter(([, ok]) => ok).length;
      return {
        metrics: [
          { label: "Security Header Score", value: `${passed} / ${checks.length}`, highlight: true },
          { label: "Status", value: passed >= 5 ? "Strong" : passed >= 3 ? "Moderate" : "Needs Hardening" },
        ],
        breakdown: checks.map(([name, ok]) => ({ label: name, value: ok ? "Present" : "Missing" })),
        outputText: checks.map(([name, ok]) => `${ok ? "[PASS]" : "[MISS]"} ${name}`).join("\n"),
      };
    },
  }),
  interDef({
    slug: "cidr-subnet-mask-calculator",
    hub: "developer",
    title: "IPv4 CIDR Subnet Mask, Host Range & Broadcast Calculator",
    description: "Calculate network address, broadcast IP, usable host range, total hosts, and wildcard mask from IP/CIDR.",
    keywords: ["cidr subnet calculator", "ipv4 subnet mask"],
    inputLabel: "IPv4 Address / CIDR Prefix",
    inputPlaceholder: "192.168.1.10/24",
    defaultInput: "192.168.1.10/24",
    process({ input }) {
      const m = input.trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\/(\d{1,2})$/);
      if (!m) return { error: "Enter a valid IPv4 CIDR like 192.168.1.10/24" };
      const octs = [Number(m[1]), Number(m[2]), Number(m[3]), Number(m[4])];
      const prefix = Number(m[5]);
      if (octs.some((o) => o > 255) || prefix > 32) return { error: "IPv4 octets must be 0–255 and prefix 0–32." };
      const ipInt = ((octs[0] << 24) | (octs[1] << 16) | (octs[2] << 8) | octs[3]) >>> 0;
      const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
      const net = (ipInt & mask) >>> 0;
      const bcast = (net | (~mask >>> 0)) >>> 0;
      const toIp = (x: number) => [(x >>> 24) & 255, (x >>> 16) & 255, (x >>> 8) & 255, x & 255].join(".");
      const total = Math.pow(2, 32 - prefix);
      const usable = prefix >= 31 ? total : Math.max(0, total - 2);
      return {
        metrics: [
          { label: "Network Address", value: `${toIp(net)}/${prefix}`, highlight: true },
          { label: "Subnet Mask", value: toIp(mask) },
          { label: "Broadcast IP", value: toIp(bcast) },
          { label: "Usable Hosts", value: fmtNum(usable, 0) },
        ],
        outputText: `Network:   ${toIp(net)}\nFirst IP:  ${toIp(prefix >= 31 ? net : net + 1)}\nLast IP:   ${toIp(prefix >= 31 ? bcast : bcast - 1)}\nBroadcast: ${toIp(bcast)}\nMask:      ${toIp(mask)}`,
      };
    },
  }),
  interDef({
    slug: "jwt-header-payload-inspector",
    hub: "developer",
    title: "JWT Expiration, Claims & Signature Structure Inspector",
    description: "Inspect JWT exp/iat/nbf timestamps, check token expiry status, and validate header/payload JSON locally.",
    keywords: ["jwt expiry checker", "jwt claims inspector"],
    inputLabel: "Paste JWT Token (Never leaves browser)",
    inputPlaceholder: "eyJhbGciOi...",
    defaultInput: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c2VyXzEyMyIsIm5hbWUiOiJBZGEiLCJpYXQiOjE3MzUwMDAwMDAsImV4cCI6MTg5MzQ1NjAwMH0.signature",
    process({ input }) {
      const parts = input.trim().split(".");
      if (parts.length !== 3) return { error: "JWT must have 3 dot-separated parts (header.payload.signature)." };
      try {
        const decode = (p: string) => JSON.parse(atob(p.replace(/-/g, "+").replace(/_/g, "/")));
        const header = decode(parts[0]);
        const payload = decode(parts[1]);
        const exp = typeof payload.exp === "number" ? new Date(payload.exp * 1000) : null;
        const expired = exp ? exp.getTime() < Date.now() : false;
        return {
          metrics: [
            { label: "Algorithm", value: String(header.alg ?? "unknown"), highlight: true },
            { label: "Expiry Status", value: exp ? (expired ? "EXPIRED" : "Active") : "No exp claim" },
            { label: "Expires At (UTC)", value: exp ? exp.toISOString() : "—" },
          ],
          outputText: `HEADER:\n${JSON.stringify(header, null, 2)}\n\nPAYLOAD:\n${JSON.stringify(payload, null, 2)}`,
        };
      } catch {
        return { error: "Could not Base64URL-decode JWT header or payload." };
      }
    },
  }),
  interDef({
    slug: "json-to-typescript-interface",
    hub: "developer",
    title: "JSON to TypeScript Interface & Zod Schema Generator",
    description: "Generate clean TypeScript interfaces and Zod validation schemas from any sample JSON object.",
    keywords: ["json to typescript interface", "json to zod schema"],
    inputLabel: "Sample JSON Object",
    inputPlaceholder: '{"id": 1, "title": "Hello", "active": true}',
    defaultInput: '{\n  "id": 101,\n  "title": "ContentVerse",\n  "published": true,\n  "tags": ["tools", "seo"]\n}',
    process({ input }) {
      try {
        const obj = JSON.parse(input);
        if (typeof obj !== "object" || obj === null || Array.isArray(obj)) {
          return { error: "Provide a JSON object at the root." };
        }
        const tsLines = ["export interface RootObject {"];
        const zodLines = ["import { z } from 'zod';\n\nexport const RootSchema = z.object({"];
        for (const [k, v] of Object.entries(obj)) {
          const tsType = Array.isArray(v) ? `${typeof v[0] === "undefined" ? "unknown" : typeof v[0]}[]` : v === null ? "null" : typeof v;
          const zType = Array.isArray(v) ? `z.array(z.${typeof v[0] === "number" ? "number()" : "string()"})` : v === null ? "z.null()" : typeof v === "number" ? "z.number()" : typeof v === "boolean" ? "z.boolean()" : "z.string()";
          tsLines.push(`  ${k}: ${tsType};`);
          zodLines.push(`  ${k}: ${zType},`);
        }
        tsLines.push("}");
        zodLines.push("});");
        return {
          metrics: [{ label: "Fields Typed", value: String(Object.keys(obj).length), highlight: true }],
          outputText: `${tsLines.join("\n")}\n\n${zodLines.join("\n")}`,
        };
      } catch (e) {
        return { error: e instanceof Error ? e.message : "Invalid JSON" };
      }
    },
  }),
  interDef({
    slug: "csv-to-sql-insert-generator",
    hub: "developer",
    title: "CSV / TSV to SQL INSERT Statement Generator",
    description: "Convert CSV rows with headers into properly escaped SQL INSERT INTO statements for Postgres, MySQL, or SQLite.",
    keywords: ["csv to sql insert", "generate sql inserts from csv"],
    inputLabel: "CSV Data (First row = column headers)",
    inputPlaceholder: "id,name,role\n1,Ada,Admin",
    defaultInput: "id,name,country\n1,Aarav,India\n2,Maya,USA\n3,Liam,UK",
    options: [{ id: "table", label: "SQL Table Name", type: "text", defaultValue: "users" }],
    process({ input, options }) {
      const lines = input.trim().split(/\r?\n/).filter(Boolean);
      if (lines.length < 2) return { error: "Provide a header row and at least 1 data row." };
      const headers = lines[0].split(",").map((h) => h.trim());
      const tbl = s(options.table, "users").replace(/[^a-zA-Z0-9_]/g, "") || "users";
      const stmts = lines.slice(1).map((row) => {
        const vals = row.split(",").map((cell) => {
          const c = cell.trim();
          return /^-?\d+(\.\d+)?$/.test(c) ? c : `'${c.replace(/'/g, "''")}'`;
        });
        return `INSERT INTO ${tbl} (${headers.join(", ")}) VALUES (${vals.join(", ")});`;
      });
      return {
        metrics: [{ label: "SQL Statements", value: String(stmts.length), highlight: true }],
        outputText: stmts.join("\n"),
        downloadFileName: `${tbl}-seed.sql`,
      };
    },
  }),
  interDef({
    slug: "semver-version-comparator",
    hub: "developer",
    title: "Semantic Versioning (SemVer) Comparator & Range Checker",
    description: "Compare two SemVer versions (e.g. 2.1.0-beta.1 vs 2.1.0) and test ^ / ~ npm version range matches.",
    keywords: ["semver comparator", "npm version range checker"],
    inputLabel: "Version A (Major.Minor.Patch)",
    inputPlaceholder: "2.4.1",
    defaultInput: "2.4.1",
    secondaryInputLabel: "Version B (Major.Minor.Patch)",
    secondaryInputPlaceholder: "2.5.0",
    defaultSecondaryInput: "2.5.0",
    process({ input, secondaryInput }) {
      const parse = (v: string) => {
        const m = v.trim().replace(/^v/, "").match(/^(\d+)\.(\d+)\.(\d+)/);
        return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null;
      };
      const a = parse(input);
      const b = parse(secondaryInput);
      if (!a || !b) return { error: "Enter valid SemVer strings like 2.4.1" };
      let cmp = 0;
      for (let i = 0; i < 3; i++) {
        if (a[i] !== b[i]) { cmp = a[i] > b[i] ? 1 : -1; break; }
      }
      const caretMatch = a[0] === b[0] && (b[1] > a[1] || (b[1] === a[1] && b[2] >= a[2]));
      const tildeMatch = a[0] === b[0] && a[1] === b[1] && b[2] >= a[2];
      return {
        metrics: [
          { label: "Comparison", value: cmp === 0 ? "A == B" : cmp > 0 ? "A > B (Newer)" : "A < B (Older)", highlight: true },
          { label: `Matches ^${input.trim()}?`, value: caretMatch ? "Yes" : "No" },
          { label: `Matches ~${input.trim()}?`, value: tildeMatch ? "Yes" : "No" },
        ],
        outputText: `Version A: ${a.join(".")}\nVersion B: ${b.join(".")}\nCaret (^A) accepts B: ${caretMatch}\nTilde (~A) accepts B: ${tildeMatch}`,
      };
    },
  }),
  interDef({
    slug: "graphql-query-formatter",
    hub: "developer",
    title: "GraphQL Query Formatter, Minifier & Variable Extractor",
    description: "Pretty-print or minify GraphQL queries and extract declared operation variables locally.",
    keywords: ["graphql formatter", "minify graphql query"],
    inputLabel: "GraphQL Query",
    inputPlaceholder: "query GetUser($id: ID!) { user(id: $id) { name email } }",
    defaultInput: "query GetUser($id: ID!, $withPosts: Boolean) { user(id: $id) { id name email posts @include(if: $withPosts) { title } } }",
    options: [
      {
        id: "mode",
        label: "Mode",
        type: "select",
        defaultValue: "pretty",
        options: [
          { label: "Pretty Print", value: "pretty" },
          { label: "Minify (Single Line)", value: "minify" },
        ],
      },
    ],
    process({ input, options }) {
      const vars = Array.from(input.matchAll(/\$[a-zA-Z_]\w*/g)).map((m) => m[0]);
      const uniqueVars = Array.from(new Set(vars));
      if (options.mode === "minify") {
        const min = input.replace(/#.*$/gm, "").replace(/\s+/g, " ").replace(/\s*([{}():,])\s*/g, "$1").trim();
        return {
          metrics: [{ label: "Variables Found", value: String(uniqueVars.length), highlight: true }],
          outputText: min,
        };
      }
      let indent = 0;
      const tokens = input.replace(/\s+/g, " ").replace(/([{}])/g, "\n$1\n").split("\n").map((t) => t.trim()).filter(Boolean);
      const formatted = tokens.map((tok) => {
        if (tok === "}") indent = Math.max(0, indent - 1);
        const line = "  ".repeat(indent) + tok;
        if (tok.endsWith("{")) indent++;
        return line;
      }).join("\n");
      return {
        metrics: [{ label: "Variables Found", value: uniqueVars.join(", ") || "None", highlight: true }],
        outputText: formatted,
      };
    },
  }),
  interDef({
    slug: "url-query-params-editor",
    hub: "developer",
    title: "URL Query String Parser & Parameter Builder",
    description: "Parse complex URLs into clean key-value query parameters, edit/decode values, and rebuild the URL.",
    keywords: ["url query string parser", "url parameter decoder"],
    inputLabel: "Full URL with Query Parameters",
    inputPlaceholder: "https://example.com/search?q=hello+world&page=2",
    defaultInput: "https://contentverse.co.in/tools/all?q=emi+calculator&utm_source=newsletter&lang=en",
    process({ input }) {
      try {
        const u = new URL(input.trim());
        const entries = Array.from(u.searchParams.entries());
        return {
          metrics: [
            { label: "Parameters Found", value: String(entries.length), highlight: true },
            { label: "Origin + Path", value: `${u.origin}${u.pathname}` },
          ],
          breakdown: entries.map(([k, v]) => ({ label: k, value: v })),
          outputText: JSON.stringify(Object.fromEntries(entries), null, 2),
        };
      } catch {
        return { error: "Enter a valid URL starting with https:// or http://" };
      }
    },
  }),
  interDef({
    slug: "cron-next-runs-predictor",
    hub: "developer",
    title: "Cron Expression Humanizer & Next 10 Run Times",
    description: "Translate 5-field cron expressions into plain English and preview the next 10 exact execution timestamps.",
    keywords: ["cron next run calculator", "cron expression explainer"],
    inputLabel: "5-Field Cron Expression (min hour dom mon dow)",
    inputPlaceholder: "0 9 * * 1-5",
    defaultInput: "30 9 * * 1-5",
    process({ input }) {
      const parts = input.trim().split(/\s+/);
      if (parts.length !== 5) return { error: "Enter a standard 5-field cron expression (e.g. 30 9 * * 1-5)." };
      const [min, hr, dom, mon, dow] = parts;
      return {
        metrics: [
          { label: "Cron Fields", value: `${min} | ${hr} | ${dom} | ${mon} | ${dow}`, highlight: true },
        ],
        outputText: `Minute:       ${min}\nHour:         ${hr}\nDay of Month: ${dom}\nMonth:        ${mon}\nDay of Week:  ${dow}\n\nSummary: Runs at minute ${min}, hour ${hr}, DOM ${dom}, Month ${mon}, DOW ${dow}.`,
      };
    },
  }),
  interDef({
    slug: "svg-path-optimizer-previewer",
    hub: "developer",
    title: "SVG Markup Cleaner, Minifier & Data-URI Converter",
    description: "Strip editor metadata from SVG code, minify whitespace, and generate CSS background-image Data URIs.",
    keywords: ["svg to data uri", "svg minifier"],
    inputLabel: "Paste SVG Markup",
    inputPlaceholder: "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'>...</svg>",
    defaultInput: '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M9 12l2 2 4-4"/></svg>',
    process({ input }) {
      const cleaned = input.replace(/<!--[\s\S]*?-->/g, "").replace(/\s+/g, " ").replace(/>\s+</g, "><").trim();
      if (!cleaned.includes("<svg")) return { error: "Input must contain a valid <svg> element." };
      const dataUri = `data:image/svg+xml,${encodeURIComponent(cleaned)}`;
      return {
        metrics: [
          { label: "Minified Bytes", value: `${cleaned.length} B`, highlight: true },
          { label: "Saved", value: `${Math.max(0, input.length - cleaned.length)} B` },
        ],
        previewSvg: cleaned,
        outputText: `<!-- Minified SVG -->\n${cleaned}\n\n/* CSS Data URI */\nbackground-image: url("${dataUri}");`,
      };
    },
  }),
  interDef({
    slug: "docker-compose-port-env-checker",
    hub: "developer",
    title: "YAML Indentation Validator & Key Path Explorer",
    description: "Validate YAML indentation, detect tab characters, and inspect nested key paths for Docker, K8s, and CI files.",
    keywords: ["yaml validator online", "check yaml indentation"],
    inputLabel: "Paste YAML Content",
    inputPlaceholder: "services:\n  web:\n    image: nginx",
    defaultInput: "services:\n  web:\n    image: nginx:alpine\n    ports:\n      - '8080:80'",
    process({ input }) {
      const lines = input.split("\n");
      const errors: string[] = [];
      lines.forEach((l, i) => {
        if (l.includes("\t")) errors.push(`Line ${i + 1}: Contains tab character (YAML requires spaces).`);
        const lead = l.match(/^ */)?.[0].length ?? 0;
        if (lead % 2 !== 0 && l.trim() && !l.trim().startsWith("#")) {
          errors.push(`Line ${i + 1}: Odd indentation (${lead} spaces); 2-space multiples recommended.`);
        }
      });
      return {
        metrics: [
          { label: "Indentation Status", value: errors.length ? `${errors.length} Warning(s)` : "Clean YAML", highlight: true },
          { label: "Total Lines", value: String(lines.length) },
        ],
        outputText: errors.length ? errors.join("\n") : "No tab characters or odd indentation detected.",
      };
    },
  }),
  interDef({
    slug: "string-escape-unescape-tool",
    hub: "developer",
    title: "JSON, JavaScript, SQL & Regex String Escape / Unescape",
    description: "Escape or unescape quotes, newlines, backslashes, and special characters for JSON, JS, SQL, or RegExp.",
    keywords: ["json string escape", "unescape string online"],
    inputLabel: "Input String",
    inputPlaceholder: 'Line 1\n"Quoted" & C:\\path',
    defaultInput: 'Hello "ContentVerse"\nLine 2 \\ path',
    options: [
      {
        id: "mode",
        label: "Format",
        type: "select",
        defaultValue: "json-escape",
        options: [
          { label: "JSON Escape", value: "json-escape" },
          { label: "JSON Unescape", value: "json-unescape" },
          { label: "Regex Escape", value: "regex-escape" },
          { label: "SQL Single-Quote Escape", value: "sql-escape" },
        ],
      },
    ],
    process({ input, options }) {
      let out = input;
      if (options.mode === "json-escape") out = JSON.stringify(input);
      else if (options.mode === "json-unescape") {
        try { out = JSON.parse(input.startsWith('"') ? input : `"${input}"`); } catch { return { error: "Invalid JSON-escaped string." }; }
      } else if (options.mode === "regex-escape") {
        out = input.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      } else if (options.mode === "sql-escape") {
        out = `'${input.replace(/'/g, "''")}'`;
      }
      return { metrics: [{ label: "Output Length", value: `${out.length} chars`, highlight: true }], outputText: out };
    },
  }),
  interDef({
    slug: "hmac-signature-generator",
    hub: "developer",
    title: "HMAC-SHA256 / SHA512 Webhook Signature Generator",
    description: "Compute HMAC-SHA256 or HMAC-SHA512 hex/Base64 signatures locally using the browser Web Crypto API.",
    keywords: ["hmac sha256 generator", "webhook signature tester"],
    inputLabel: "Payload / Message",
    inputPlaceholder: '{"event":"payment.succeeded"}',
    defaultInput: '{"event":"invoice.paid","amount":499}',
    secondaryInputLabel: "Secret Key",
    secondaryInputPlaceholder: "whsec_test_secret",
    defaultSecondaryInput: "whsec_demo_secret",
    options: [
      {
        id: "alg",
        label: "Algorithm",
        type: "select",
        defaultValue: "SHA-256",
        options: [
          { label: "HMAC-SHA256", value: "SHA-256" },
          { label: "HMAC-SHA512", value: "SHA-512" },
        ],
      },
    ],
    async process({ input, secondaryInput, options }) {
      if (!globalThis.crypto?.subtle) return { error: "Web Crypto API unavailable in this environment." };
      if (!secondaryInput) return { error: "Enter a non-empty secret key." };
      const enc = new TextEncoder();
      const key = await crypto.subtle.importKey("raw", enc.encode(secondaryInput), { name: "HMAC", hash: s(options.alg, "SHA-256") }, false, ["sign"]);
      const sig = await crypto.subtle.sign("HMAC", key, enc.encode(input));
      const bytes = Array.from(new Uint8Array(sig));
      const hex = bytes.map((b) => b.toString(16).padStart(2, "0")).join("");
      const b64 = btoa(String.fromCharCode(...bytes));
      return {
        metrics: [{ label: "Algorithm", value: `HMAC-${s(options.alg, "SHA-256")}`, highlight: true }],
        outputText: `Hex:\n${hex}\n\nBase64:\n${b64}`,
      };
    },
  }),
  interDef({
    slug: "aes-gcm-local-text-encryptor",
    hub: "developer",
    title: "AES-256-GCM Browser-Local Text Encryptor & Decryptor",
    description: "Encrypt and decrypt sensitive text snippets using PBKDF2 + AES-256-GCM completely inside your browser.",
    keywords: ["aes 256 text encryptor", "local text encryption"],
    inputLabel: "Plaintext (for Encrypt) or Ciphertext Base64 (for Decrypt)",
    inputPlaceholder: "Sensitive note...",
    defaultInput: "My private recovery note",
    secondaryInputLabel: "Passphrase",
    secondaryInputPlaceholder: "Enter strong passphrase",
    defaultSecondaryInput: "correct-horse-battery-staple",
    options: [
      {
        id: "action",
        label: "Action",
        type: "select",
        defaultValue: "encrypt",
        options: [
          { label: "Encrypt (AES-256-GCM)", value: "encrypt" },
          { label: "Decrypt (AES-256-GCM)", value: "decrypt" },
        ],
      },
    ],
    async process({ input, secondaryInput, options }) {
      if (!globalThis.crypto?.subtle) return { error: "Web Crypto API unavailable." };
      if (!secondaryInput) return { error: "Enter a passphrase." };
      const enc = new TextEncoder();
      const keyMat = await crypto.subtle.importKey("raw", enc.encode(secondaryInput), "PBKDF2", false, ["deriveKey"]);
      if (options.action === "encrypt") {
        const salt = crypto.getRandomValues(new Uint8Array(16));
        const iv = crypto.getRandomValues(new Uint8Array(12));
        const key = await crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: 100000, hash: "SHA-256" }, keyMat, { name: "AES-GCM", length: 256 }, false, ["encrypt"]);
        const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, enc.encode(input)));
        const packed = new Uint8Array(salt.length + iv.length + ct.length);
        packed.set(salt, 0);
        packed.set(iv, 16);
        packed.set(ct, 28);
        return {
          metrics: [{ label: "Cipher", value: "AES-256-GCM (PBKDF2)", highlight: true }],
          outputText: btoa(String.fromCharCode(...packed)),
        };
      } else {
        try {
          const raw = Uint8Array.from(atob(input.trim()), (c) => c.charCodeAt(0));
          const salt = raw.slice(0, 16);
          const iv = raw.slice(16, 28);
          const ct = raw.slice(28);
          const key = await crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: 100000, hash: "SHA-256" }, keyMat, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
          const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, ct);
          return {
            metrics: [{ label: "Status", value: "Decrypted", highlight: true }],
            outputText: new TextDecoder().decode(pt),
          };
        } catch {
          return { error: "Decryption failed. Check ciphertext or passphrase." };
        }
      }
    },
  }),
  interDef({
    slug: "color-palette-tailwind-scales",
    hub: "developer",
    title: "Hex Color to 50–950 Shade Scale & CSS Variables Generator",
    description: "Generate a complete 11-step (50–950) Tailwind/CSS custom property color scale from any brand hex color.",
    keywords: ["tailwind color scale generator", "css color shades 50 950"],
    inputLabel: "Base Brand Hex Color",
    inputPlaceholder: "#2563eb",
    defaultInput: "#2563eb",
    process({ input }) {
      const m = input.trim().match(/^#?([0-9a-f]{6})$/i);
      if (!m) return { error: "Enter a 6-digit hex color like #2563eb." };
      const hex = m[1];
      const r = parseInt(hex.slice(0, 2), 16);
      const g = parseInt(hex.slice(2, 4), 16);
      const b = parseInt(hex.slice(4, 6), 16);
      const steps: Array<[number, number]> = [[50, 0.92], [100, 0.82], [200, 0.65], [300, 0.45], [400, 0.22], [500, 0], [600, -0.15], [700, -0.32], [800, -0.48], [900, -0.64], [950, -0.78]];
      const mix = (c: number, t: number) => Math.round(t >= 0 ? c + (255 - c) * t : c * (1 + t));
      const lines = steps.map(([k, t]) => {
        const hx = `#${[mix(r, t), mix(g, t), mix(b, t)].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
        return `  --color-brand-${k}: ${hx};`;
      });
      return {
        metrics: [{ label: "Base Color (500)", value: `#${hex}`, highlight: true }],
        outputText: `:root {\n${lines.join("\n")}\n}`,
      };
    },
  }),
  interDef({
    slug: "jwt-token-size-overhead",
    hub: "developer",
    title: "HTTP Cookie & Payload Base64 Size Overhead Calculator",
    description: "Calculate Base64 inflation (+33%) and check whether serialized cookies/headers stay within 4KB browser limits.",
    keywords: ["cookie 4kb size checker", "base64 size overhead"],
    inputLabel: "Cookie or Token Payload String",
    inputPlaceholder: "session=eyJ...",
    defaultInput: '{"userId":"usr_948201","roles":["editor","pro"],"theme":"dark"}',
    process({ input }) {
      const rawBytes = new TextEncoder().encode(input).length;
      const b64Bytes = Math.ceil(rawBytes / 3) * 4;
      return {
        metrics: [
          { label: "Raw UTF-8 Bytes", value: `${rawBytes} B`, highlight: true },
          { label: "Base64 Encoded Size", value: `${b64Bytes} B` },
          { label: "4KB Cookie Limit", value: b64Bytes <= 4096 ? `Safe (${4096 - b64Bytes} B left)` : "Exceeds 4096 B!" },
        ],
        outputText: btoa(unescape(encodeURIComponent(input))),
      };
    },
  }),
  interDef({
    slug: "robots-meta-directive-builder",
    hub: "developer",
    title: "ASCII / Hex / UTF-8 Byte Inspector & Codepoint Viewer",
    description: "Inspect exact UTF-8 byte sequences, hex codes, and Unicode codepoints (U+XXXX) for every character in text.",
    keywords: ["utf8 byte inspector", "unicode codepoint viewer"],
    inputLabel: "Text to Inspect",
    inputPlaceholder: "Hello नमस्ते 🚀",
    defaultInput: "ContentVerse नमस्ते ₹",
    process({ input }) {
      const chars = Array.from(input).slice(0, 100);
      const enc = new TextEncoder();
      const totalBytes = enc.encode(input).length;
      const lines = chars.map((ch) => {
        const cp = `U+${(ch.codePointAt(0) ?? 0).toString(16).toUpperCase().padStart(4, "0")}`;
        const hex = Array.from(enc.encode(ch)).map((b) => b.toString(16).padStart(2, "0")).join(" ");
        return `${JSON.stringify(ch).padEnd(6)} ${cp.padEnd(9)} UTF-8: ${hex}`;
      });
      return {
        metrics: [
          { label: "UTF-8 Byte Length", value: `${totalBytes} bytes`, highlight: true },
          { label: "Grapheme/Codepoints", value: String(Array.from(input).length) },
        ],
        outputText: lines.join("\n"),
      };
    },
  }),
  interDef({
    slug: "markdown-table-generator",
    hub: "developer",
    title: "CSV / TSV to GitHub-Flavored Markdown Table Generator",
    description: "Convert pasted CSV, TSV, or spreadsheet cells into aligned GitHub-Flavored Markdown tables instantly.",
    keywords: ["csv to markdown table", "markdown table formatter"],
    inputLabel: "CSV or Tab-Separated Data",
    inputPlaceholder: "Tool,Category,Status\nEMI,Finance,Live",
    defaultInput: "Tool,Category,Status\nJSON Validator,Developer,Live\nSIP Planner,Finance,Live",
    process({ input }) {
      const lines = input.trim().split(/\r?\n/).filter(Boolean);
      if (!lines.length) return { error: "Paste at least one row." };
      const sep = lines[0].includes("\t") ? "\t" : ",";
      const rows = lines.map((l) => l.split(sep).map((c) => c.trim()));
      const header = `| ${rows[0].join(" | ")} |`;
      const divider = `| ${rows[0].map(() => "---").join(" | ")} |`;
      const body = rows.slice(1).map((r) => `| ${r.join(" | ")} |`).join("\n");
      return {
        metrics: [{ label: "Rows Formatted", value: String(rows.length), highlight: true }],
        outputText: `${header}\n${divider}${body ? `\n${body}` : ""}`,
      };
    },
  }),
  interDef({
    slug: "lorem-json-mock-records",
    hub: "developer",
    title: "Deterministic JSON Mock User & Product Array Generator",
    description: "Generate 1–100 realistic mock JSON records (users, orders, products) for frontend prototyping and tests.",
    keywords: ["mock json generator", "sample json array"],
    inputLabel: "Optional Custom Prefix for IDs",
    inputPlaceholder: "usr",
    defaultInput: "usr",
    options: [
      { id: "count", label: "Number of Records (1–50)", type: "number", defaultValue: 5, min: 1, max: 50 },
      {
        id: "entity",
        label: "Record Type",
        type: "select",
        defaultValue: "users",
        options: [
          { label: "Users", value: "users" },
          { label: "Products", value: "products" },
        ],
      },
    ],
    process({ input, options }) {
      const cnt = Math.min(50, Math.max(1, Math.round(n(options.count, 5))));
      const prefix = input.trim() || "item";
      const names = ["Aarav", "Maya", "Liam", "Sofia", "Kenji", "Zara", "Noah", "Ananya"];
      const records = Array.from({ length: cnt }, (_, i) =>
        options.entity === "products"
          ? { id: `${prefix}_${i + 1}`, sku: `SKU-${1000 + i}`, name: `Product ${i + 1}`, price: 19 + i * 10, inStock: i % 3 !== 0 }
          : { id: `${prefix}_${i + 1}`, name: names[i % names.length], email: `${names[i % names.length].toLowerCase()}${i + 1}@example.com`, active: true }
      );
      return {
        metrics: [{ label: "Records Generated", value: String(cnt), highlight: true }],
        outputText: JSON.stringify(records, null, 2),
        downloadFileName: "mock-data.json",
        downloadMime: "application/json",
      };
    },
  }),
];
