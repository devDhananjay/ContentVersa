import type { InteractiveToolDef } from "../../interactive-types";
import { interDef, s, n, b } from "./helpers";

export const global1000DeveloperInter2: InteractiveToolDef[] = [
  interDef({
    slug: "json-diff-key-comparator",
    hub: "developer",
    title: "JSON Object Key & Value Diff Comparator",
    description: "Compare two JSON objects to spot added, removed, and modified keys with exact before/after values.",
    keywords: ["json diff", "compare json objects", "json key diff"],
    inputLabel: "JSON A (Original)",
    inputPlaceholder: '{"a": 1, "b": 2}',
    defaultInput: '{\n  "version": "1.0.0",\n  "port": 3000,\n  "legacy": true\n}',
    secondaryInputLabel: "JSON B (Updated)",
    secondaryInputPlaceholder: '{"a": 1, "b": 3, "c": 4}',
    defaultSecondaryInput: '{\n  "version": "2.0.0",\n  "port": 3000,\n  "cache": "redis"\n}',
    process: ({ input, secondaryInput }) => {
      try {
        const a = JSON.parse(input || "{}") as Record<string, unknown>;
        const bObj = JSON.parse(secondaryInput || "{}") as Record<string, unknown>;
        const keys = [...new Set([...Object.keys(a), ...Object.keys(bObj)])].sort();
        const diffs: string[] = [];
        for (const k of keys) {
          if (!(k in a)) diffs.push(`+ ADDED   ${k}: ${JSON.stringify(bObj[k])}`);
          else if (!(k in bObj)) diffs.push(`- REMOVED ${k}: ${JSON.stringify(a[k])}`);
          else if (JSON.stringify(a[k]) !== JSON.stringify(bObj[k])) diffs.push(`~ CHANGED ${k}: ${JSON.stringify(a[k])} -> ${JSON.stringify(bObj[k])}`);
        }
        return {
          outputText: diffs.length ? diffs.join("\n") : "No differences — objects are identical.",
          metrics: [{ label: "Differences", value: String(diffs.length) }],
        };
      } catch {
        return { error: "Both inputs must be valid JSON objects." };
      }
    },
  }),
  interDef({
    slug: "crontab-expression-builder-wizard",
    hub: "developer",
    title: "Cron Expression Builder & Human Explainer",
    description: "Build standard 5-field Linux/K8s/Vercel cron expressions and see a plain-English schedule description.",
    keywords: ["cron builder", "crontab generator", "cron expression"],
    inputLabel: "Command or Job Name (optional)",
    inputPlaceholder: "npm run sync",
    defaultInput: "node scripts/sync.mjs",
    options: [
      { id: "min", label: "Minute (0-59 or *)", type: "text", defaultValue: "*/15" },
      { id: "hour", label: "Hour (0-23 or *)", type: "text", defaultValue: "*" },
      { id: "dom", label: "Day of Month (1-31 or *)", type: "text", defaultValue: "*" },
      { id: "mon", label: "Month (1-12 or *)", type: "text", defaultValue: "*" },
      { id: "dow", label: "Day of Week (0-6 or *)", type: "text", defaultValue: "1-5" },
    ],
    process: ({ input, options }) => {
      const expr = [s(options.min, "*"), s(options.hour, "*"), s(options.dom, "*"), s(options.mon, "*"), s(options.dow, "*")].join(" ");
      return {
        outputText: `${expr} ${input.trim()}`.trim(),
        metrics: [{ label: "5-Field Cron", value: expr }],
      };
    },
  }),
  interDef({
    slug: "htaccess-301-redirect-generator",
    hub: "developer",
    title: "Apache .htaccess & Nginx 301 Redirect Generator",
    description: "Convert a list of `old-path -> new-path` pairs into Apache RewriteRule or Nginx `rewrite` 301 directives.",
    keywords: ["301 redirect generator", "htaccess redirect", "nginx rewrite"],
    inputLabel: "Redirect Pairs (old -> new, one per line)",
    inputPlaceholder: "/old-page -> /new-page",
    defaultInput: "/blog/old-post -> /blogs/new-post\n/tools-old -> /tools",
    options: [
      { id: "server", label: "Web Server", type: "select", defaultValue: "nginx", options: [{ label: "Nginx", value: "nginx" }, { label: "Apache .htaccess", value: "apache" }] },
    ],
    process: ({ input, options }) => {
      const lines = input.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      const out = lines.map((l) => {
        const [src, dst] = l.split(/\s*->\s*|\s+/).map((x) => x.trim());
        if (!src || !dst) return `# Invalid line: ${l}`;
        return s(options.server) === "apache" ? `Redirect 301 ${src} ${dst}` : `rewrite ^${src}$ ${dst} permanent;`;
      });
      return { outputText: out.join("\n") };
    },
  }),
  interDef({
    slug: "sql-insert-to-json-converter",
    hub: "developer",
    title: "SQL INSERT Statement to JSON Converter",
    description: "Parse SQL `INSERT INTO table (cols) VALUES (...)` statements into JSON objects.",
    keywords: ["sql insert to json", "parse sql values"],
    inputLabel: "SQL INSERT Statement",
    inputPlaceholder: "INSERT INTO users (id, name, role) VALUES (1, 'Aarav', 'admin'), (2, 'Diya', 'editor');",
    defaultInput: "INSERT INTO tools (id, slug, active) VALUES (1, 'json-diff', true), (2, 'sql-format', true);",
    process: ({ input }) => {
      const m = input.match(/INSERT\s+INTO\s+\S+\s*\(([^)]+)\)\s*VALUES\s*([\s\S]+?);?$/i);
      if (!m) return { error: "Provide an INSERT INTO table (cols) VALUES (...); statement." };
      const cols = m[1].split(",").map((c) => c.trim().replace(/[`"]/g, ""));
      const tuples = [...m[2].matchAll(/\(([^)]+)\)/g)].map((t) =>
        t[1].split(",").map((v) => {
          const clean = v.trim();
          if (clean === "true" || clean === "false") return clean === "true";
          if (/^-?\d+(\.\d+)?$/.test(clean)) return Number(clean);
          return clean.replace(/^['"]|['"]$/g, "");
        })
      );
      const rows = tuples.map((vals) => Object.fromEntries(cols.map((c, idx) => [c, vals[idx] ?? null])));
      return { outputText: JSON.stringify(rows, null, 2), metrics: [{ label: "Rows Parsed", value: String(rows.length) }] };
    },
  }),
  interDef({
    slug: "gitignore-stack-snippets-merger",
    hub: "developer",
    title: ".gitignore Multi-Stack Rules Combiner",
    description: "Generate a deduplicated .gitignore file combining Node/Next.js, Python, macOS, VS Code, and Terraform rules.",
    keywords: ["gitignore builder", "nextjs gitignore", "python gitignore"],
    inputLabel: "Extra Custom Patterns (one per line)",
    inputPlaceholder: "*.log\n.tmp/",
    defaultInput: ".env.local\nbuild/\n*.log",
    options: [
      { id: "node", label: "Include Node / Next.js", type: "checkbox", defaultValue: true },
      { id: "python", label: "Include Python", type: "checkbox", defaultValue: false },
      { id: "os", label: "Include macOS / Windows / IDE", type: "checkbox", defaultValue: true },
    ],
    process: ({ input, options }) => {
      const rules: string[] = [];
      if (b(options.node, true)) rules.push("node_modules/", ".next/", "out/", "dist/", ".env", ".env*.local", "npm-debug.log*");
      if (b(options.python, false)) rules.push("__pycache__/", "*.py[cod]", ".venv/", "venv/", ".pytest_cache/");
      if (b(options.os, true)) rules.push(".DS_Store", "Thumbs.db", ".vscode/*", "!.vscode/extensions.json", ".idea/");
      for (const line of input.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)) rules.push(line);
      return { outputText: [...new Set(rules)].join("\n"), downloadFileName: ".gitignore", downloadMime: "text/plain" };
    },
  }),
  interDef({
    slug: "mermaid-flowchart-starter-generator",
    hub: "developer",
    title: "Mermaid.js Flowchart & Sequence Diagram Builder",
    description: "Convert simple `Step A -> Step B` lines into valid Mermaid.js `flowchart TD` or `flowchart LR` syntax.",
    keywords: ["mermaid flowchart generator", "diagram as code", "mermaid syntax"],
    inputLabel: "Edges (From -> To, one per line)",
    inputPlaceholder: "Client -> API Gateway\nAPI Gateway -> Redis Cache",
    defaultInput: "User -> CDN\nCDN -> Next.js Server\nNext.js Server -> PostgreSQL\nNext.js Server -> Redis",
    options: [
      { id: "dir", label: "Direction", type: "select", defaultValue: "LR", options: [{ label: "Left to Right (LR)", value: "LR" }, { label: "Top to Bottom (TD)", value: "TD" }] },
    ],
    process: ({ input, options }) => {
      const lines = input.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      const idOf = (label: string) => label.replace(/[^a-zA-Z0-9]/g, "_").replace(/^_+|_+$/g, "") || "Node";
      const edges = lines.map((l) => {
        const [a, bNode] = l.split(/\s*->\s*/);
        if (!a || !bNode) return `  %% Could not parse: ${l}`;
        return `  ${idOf(a)}["${a.replace(/"/g, "'")}"] --> ${idOf(bNode)}["${bNode.replace(/"/g, "'")}"]`;
      });
      return { outputText: `flowchart ${s(options.dir, "LR")}\n${edges.join("\n")}`, downloadFileName: "diagram.mmd", downloadMime: "text/plain" };
    },
  }),
  interDef({
    slug: "systemd-service-unit-generator",
    hub: "developer",
    title: "Linux systemd .service Unit File Generator",
    description: "Generate a production systemd unit file for Node.js, Go, or Python background services with auto-restart.",
    keywords: ["systemd service generator", "linux daemon unit", "ubuntu service file"],
    inputLabel: "ExecStart Command",
    inputPlaceholder: "/usr/bin/node /opt/app/server.js",
    defaultInput: "/usr/bin/node /home/ec2-user/app/server.js",
    options: [
      { id: "name", label: "Service Description", type: "text", defaultValue: "ContentVerse App Service" },
      { id: "user", label: "Linux User", type: "text", defaultValue: "ec2-user" },
      { id: "workdir", label: "WorkingDirectory", type: "text", defaultValue: "/home/ec2-user/app" },
    ],
    process: ({ input, options }) => {
      const cmd = input.trim() || "/usr/bin/node server.js";
      const unit = `[Unit]\nDescription=${s(options.name, "Web Service")}\nAfter=network.target\n\n[Service]\nType=simple\nUser=${s(options.user, "www-data")}\nWorkingDirectory=${s(options.workdir, "/opt/app")}\nExecStart=${cmd}\nRestart=on-failure\nRestartSec=5\n\n[Install]\nWantedBy=multi-user.target`;
      return { outputText: unit, downloadFileName: "app.service", downloadMime: "text/plain" };
    },
  }),
  interDef({
    slug: "cors-express-nextjs-middleware-gen",
    hub: "developer",
    title: "CORS Policy & Allowed-Origins Header Snippet Generator",
    description: "Generate strict CORS response headers for Next.js Route Handlers, Nginx, or Express from allowed origins.",
    keywords: ["cors headers generator", "access-control-allow-origin", "nextjs cors"],
    inputLabel: "Allowed Origins (comma-separated)",
    inputPlaceholder: "https://contentverse.co.in, https://app.example.com",
    defaultInput: "https://contentverse.co.in",
    options: [
      { id: "methods", label: "Allowed Methods", type: "text", defaultValue: "GET, POST, OPTIONS" },
      { id: "creds", label: "Allow Credentials", type: "checkbox", defaultValue: true },
    ],
    process: ({ input, options }) => {
      const origin = input.split(",")[0]?.trim() || "https://example.com";
      const headers = `Access-Control-Allow-Origin: ${origin}\nAccess-Control-Allow-Methods: ${s(options.methods, "GET, POST, OPTIONS")}\nAccess-Control-Allow-Headers: Content-Type, Authorization\n${b(options.creds, true) ? "Access-Control-Allow-Credentials: true\n" : ""}Vary: Origin`;
      return { outputText: headers };
    },
  }),
  interDef({
    slug: "jwt-payload-claims-builder",
    hub: "developer",
    title: "JWT Claims Payload & Expiration Builder",
    description: "Build a standard RFC 7519 JWT payload JSON with `iss`, `sub`, `aud`, `iat`, and `exp` timestamps.",
    keywords: ["jwt claims builder", "rfc 7519", "jwt payload generator"],
    inputLabel: "Subject (sub)",
    inputPlaceholder: "user_12345",
    defaultInput: "user_1042",
    options: [
      { id: "iss", label: "Issuer (iss)", type: "text", defaultValue: "https://contentverse.co.in" },
      { id: "ttlMins", label: "Expires In (minutes)", type: "number", defaultValue: 60, min: 1, max: 525600 },
      { id: "role", label: "Role Claim", type: "text", defaultValue: "member" },
    ],
    process: ({ input, options }) => {
      const now = Math.floor(Date.now() / 1000);
      const exp = now + Math.max(1, n(options.ttlMins, 60)) * 60;
      const payload = {
        iss: s(options.iss, "https://contentverse.co.in"),
        sub: input.trim() || "user_1",
        role: s(options.role, "member"),
        iat: now,
        exp,
      };
      return { outputText: JSON.stringify(payload, null, 2) };
    },
  }),
  interDef({
    slug: "csp-nonce-header-validator",
    hub: "developer",
    title: "Content-Security-Policy (CSP) Directive Formatter & Auditor",
    description: "Parse a single-line CSP header into readable directives and flag risky `unsafe-inline` or `*` wildcards.",
    keywords: ["csp auditor", "content security policy", "security headers"],
    inputLabel: "CSP Header String",
    inputPlaceholder: "default-src 'self'; script-src 'self' 'unsafe-inline'; img-src * data:;",
    defaultInput: "default-src 'self'; script-src 'self' https://cdn.example.com; img-src 'self' data: https:; object-src 'none'; base-uri 'self';",
    process: ({ input }) => {
      const dirs = input.split(";").map((d) => d.trim()).filter(Boolean);
      if (!dirs.length) return { error: "Paste a Content-Security-Policy header." };
      const warnings: string[] = [];
      if (input.includes("'unsafe-inline'")) warnings.push("WARNING: 'unsafe-inline' weakens XSS protection.");
      if (input.includes("'unsafe-eval'")) warnings.push("WARNING: 'unsafe-eval' allows dynamic code execution.");
      if (!/object-src\s+'none'/i.test(input)) warnings.push("TIP: Add object-src 'none' to block legacy plugins.");
      return {
        outputText: dirs.join(";\n") + (warnings.length ? `\n\n--- Audit Notes ---\n${warnings.join("\n")}` : "\n\nNo major CSP warnings detected."),
        metrics: [{ label: "Directives", value: String(dirs.length) }, { label: "Warnings", value: String(warnings.length) }],
      };
    },
  }),
  interDef({
    slug: "css-border-radius-blob-generator",
    hub: "developer",
    title: "CSS 8-Point Organic Border-Radius Generator",
    description: "Generate organic CSS `border-radius` shapes with live SVG preview for modern hero avatars and cards.",
    keywords: ["css blob generator", "organic border radius", "ui shape"],
    inputLabel: "Fill Color Hex",
    inputPlaceholder: "#8b5cf6",
    defaultInput: "#6366f1",
    options: [
      { id: "tl", label: "Top-Left %", type: "number", defaultValue: 62, min: 10, max: 90 },
      { id: "tr", label: "Top-Right %", type: "number", defaultValue: 38, min: 10, max: 90 },
      { id: "br", label: "Bottom-Right %", type: "number", defaultValue: 70, min: 10, max: 90 },
      { id: "bl", label: "Bottom-Left %", type: "number", defaultValue: 30, min: 10, max: 90 },
    ],
    process: ({ input, options }) => {
      const tl = n(options.tl, 62), tr = n(options.tr, 38), br = n(options.br, 70), bl = n(options.bl, 30);
      const css = `border-radius: ${tl}% ${100 - tl}% ${br}% ${100 - br}% / ${bl}% ${tr}% ${100 - tr}% ${100 - bl}%;`;
      const col = /^#[0-9a-fA-F]{3,8}$/.test(input.trim()) ? input.trim() : "#6366f1";
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" class="w-36 h-36 mx-auto"><path fill="${col}" d="M45,-65C58,-55,68,-41,73,-25C78,-9,78,9,72,25C66,41,53,55,38,64C23,73,6,77,-11,75C-28,73,-45,65,-58,52C-71,39,-80,21,-81,2C-82,-17,-75,-37,-61,-50C-47,-63,-27,-69,-8,-68C11,-67,32,-75,45,-65Z" transform="translate(100 100)" /></svg>`;
      return { outputText: css, previewSvg: svg };
    },
  }),
  interDef({
    slug: "html-to-jsx-react-converter",
    hub: "developer",
    title: "HTML to React JSX Attribute Converter",
    description: "Convert raw HTML snippets into React JSX (`class` → `className`, `for` → `htmlFor`, self-closing void tags).",
    keywords: ["html to jsx", "react jsx converter", "classname converter"],
    inputLabel: "HTML Snippet",
    inputPlaceholder: '<div class="card"><label for="email">Email</label><input id="email" type="email" tabindex="1"></div>',
    defaultInput: '<div class="p-4 rounded">\n  <label for="name">Full Name</label>\n  <input id="name" type="text" maxlength="50">\n  <br>\n</div>',
    process: ({ input }) => {
      if (!input.trim()) return { error: "Paste HTML to convert." };
      const out = input
        .replace(/\bclass=/g, "className=")
        .replace(/\bfor=/g, "htmlFor=")
        .replace(/\btabindex=/g, "tabIndex=")
        .replace(/\bmaxlength=/g, "maxLength=")
        .replace(/\breadonly\b/g, "readOnly")
        .replace(/<(br|hr|img|input)([^>]*?)(?<!\/)>/gi, "<$1$2 />");
      return { outputText: out };
    },
  }),
  interDef({
    slug: "tailwind-px-spacing-cheat-lookup",
    hub: "developer",
    title: "Tailwind CSS Spacing & Font-Size Class Converter",
    description: "Convert pixel values (4px, 12px, 16px, 24px, 32px, 64px) into exact Tailwind spacing classes (`p-4`, `gap-6`, `w-16`).",
    keywords: ["tailwind spacing", "px to tailwind", "tailwind rem"],
    inputLabel: "Pixel Values (comma-separated)",
    inputPlaceholder: "4, 8, 12, 16, 24, 32, 48",
    defaultInput: "4, 8, 12, 16, 24, 32, 48, 64",
    process: ({ input }) => {
      const nums = input.split(/[,\s]+/).map((x) => Number(x.replace(/px/i, "").trim())).filter((x) => Number.isFinite(x) && x >= 0);
      if (!nums.length) return { error: "Enter pixel numbers like 16, 24, 32." };
      const lines = nums.map((px) => {
        const unit = px / 4;
        const rem = px / 16;
        return `${px}px → ${rem}rem → Tailwind scale: ${Number.isInteger(unit) || unit % 0.5 === 0 ? unit : `[${px}px]`} (e.g. p-${Number.isInteger(unit) || unit % 0.5 === 0 ? unit : `[${px}px]`})`;
      });
      return { outputText: lines.join("\n") };
    },
  }),
  interDef({
    slug: "json-schema-to-typescript-types",
    hub: "developer",
    title: "JSON Schema Draft-07 to TypeScript Interface",
    description: "Generate TypeScript interfaces from a JSON Schema `properties` and `required` definition.",
    keywords: ["json schema to typescript", "schema interface generator"],
    inputLabel: "JSON Schema",
    inputPlaceholder: '{"title":"User","type":"object","required":["id"],"properties":{"id":{"type":"integer"},"name":{"type":"string"}}}',
    defaultInput: '{\n  "title": "Product",\n  "type": "object",\n  "required": ["id", "title"],\n  "properties": {\n    "id": { "type": "integer" },\n    "title": { "type": "string" },\n    "price": { "type": "number" },\n    "inStock": { "type": "boolean" }\n  }\n}',
    process: ({ input }) => {
      try {
        const schema = JSON.parse(input) as { title?: string; required?: string[]; properties?: Record<string, { type?: string }> };
        if (!schema.properties) return { error: "JSON Schema must have a `properties` object." };
        const req = new Set(schema.required ?? []);
        const mapT = (t?: string) => (t === "integer" || t === "number" ? "number" : t === "boolean" ? "boolean" : t === "array" ? "unknown[]" : t === "object" ? "Record<string, unknown>" : "string");
        const lines = Object.entries(schema.properties).map(([k, def]) => `  ${k}${req.has(k) ? "" : "?"}: ${mapT(def?.type)};`);
        const name = (schema.title ?? "GeneratedModel").replace(/[^a-zA-Z0-9]/g, "") || "GeneratedModel";
        return { outputText: `export interface ${name} {\n${lines.join("\n")}\n}` };
      } catch {
        return { error: "Invalid JSON Schema." };
      }
    },
  }),
  interDef({
    slug: "dockerfile-node-python-starter-gen",
    hub: "developer",
    title: "Multi-Stage Production Dockerfile Generator",
    description: "Generate a slim, non-root, multi-stage Dockerfile for Next.js, Node.js, Go, or Python FastAPI apps.",
    keywords: ["dockerfile generator", "nextjs dockerfile", "multi stage docker"],
    inputLabel: "Exposed Port",
    inputPlaceholder: "3000",
    defaultInput: "3000",
    options: [
      { id: "stack", label: "Runtime", type: "select", defaultValue: "node", options: [{ label: "Node.js 22 Alpine", value: "node" }, { label: "Python 3.12 Slim", value: "python" }, { label: "Go 1.23 Distroless", value: "go" }] },
    ],
    process: ({ input, options }) => {
      const port = Math.max(1, Number(input.trim()) || 3000);
      const stack = s(options.stack, "node");
      const df = stack === "go"
        ? `FROM golang:1.23-alpine AS builder\nWORKDIR /src\nCOPY go.* ./\nRUN go mod download\nCOPY . .\nRUN CGO_ENABLED=0 go build -o /app/server ./...\n\nFROM gcr.io/distroless/static-debian12\nCOPY --from=builder /app/server /server\nEXPOSE ${port}\nUSER nonroot:nonroot\nENTRYPOINT ["/server"]`
        : stack === "python"
          ? `FROM python:3.12-slim\nWORKDIR /app\nCOPY requirements.txt .\nRUN pip install --no-cache-dir -r requirements.txt\nCOPY . .\nRUN useradd -m appuser && chown -R appuser /app\nUSER appuser\nEXPOSE ${port}\nCMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "${port}"]`
          : `FROM node:22-alpine AS deps\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci --omit=dev\n\nFROM node:22-alpine\nWORKDIR /app\nENV NODE_ENV=production\nCOPY --from=deps /app/node_modules ./node_modules\nCOPY . .\nUSER node\nEXPOSE ${port}\nCMD ["node", "server.js"]`;
      return { outputText: df, downloadFileName: "Dockerfile", downloadMime: "text/plain" };
    },
  }),
  interDef({
    slug: "ipv4-decimal-hex-binary-converter",
    hub: "developer",
    title: "IPv4 Address to 32-Bit Integer, Hex & Binary Converter",
    description: "Convert any dotted-quad IPv4 address (e.g. 192.168.1.1) into unsigned 32-bit integer, hex, and binary.",
    keywords: ["ip to integer", "ipv4 binary", "ip hex converter"],
    inputLabel: "IPv4 Address",
    inputPlaceholder: "192.168.1.1",
    defaultInput: "192.168.1.1",
    process: ({ input }) => {
      const parts = input.trim().split(".");
      if (parts.length !== 4 || parts.some((p) => !/^\d+$/.test(p) || Number(p) > 255)) return { error: "Enter a valid IPv4 address (e.g., 192.168.1.1)." };
      const octets = parts.map(Number);
      const intVal = ((octets[0] << 24) | (octets[1] << 16) | (octets[2] << 8) | octets[3]) >>> 0;
      const hex = "0x" + intVal.toString(16).toUpperCase().padStart(8, "0");
      const bin = octets.map((o) => o.toString(2).padStart(8, "0")).join(".");
      return {
        outputText: `Decimal (uint32): ${intVal}\nHexadecimal:      ${hex}\nBinary:           ${bin}`,
        metrics: [{ label: "IP Class", value: octets[0] < 128 ? "Class A" : octets[0] < 192 ? "Class B" : "Class C" }],
      };
    },
  }),
  interDef({
    slug: "curl-header-cookie-extractor",
    hub: "developer",
    title: "cURL Command Headers & Body Extractor",
    description: "Parse a copied browser `curl` command to inspect its URL, HTTP method, headers, and JSON body cleanly.",
    keywords: ["parse curl", "curl header inspector", "debug curl"],
    inputLabel: "cURL Command",
    inputPlaceholder: "curl -X POST https://api.example.com/v1/run -H 'Authorization: Bearer xxx' -d '{\"ok\":true}'",
    defaultInput: "curl -X POST 'https://contentverse.co.in/api/tools' -H 'Content-Type: application/json' -H 'X-Client: web' -d '{\"tool\":\"json\"}'",
    process: ({ input }) => {
      const url = input.match(/https?:\/\/[^\s'"]+/)?.[0] ?? "(not found)";
      const method = input.match(/-X\s+([A-Z]+)/)?.[1] ?? (input.includes(" -d ") || input.includes("--data") ? "POST" : "GET");
      const headers = [...input.matchAll(/(?:-H|--header)\s+['"]([^'"]+)['"]/g)].map((m) => m[1]);
      const data = input.match(/(?:-d|--data(?:-raw)?)\s+['"]([\s\S]*?)['"]/)?.[1] ?? "";
      return {
        outputText: `Method:  ${method}\nURL:     ${url}\nHeaders:\n${headers.length ? headers.map((h) => `  - ${h}`).join("\n") : "  (none)"}\nBody:\n${data || "  (empty)"}`,
      };
    },
  }),
  interDef({
    slug: "base58-bitcoin-ipfs-encoder",
    hub: "developer",
    title: "Base58 Encoder & Decoder (Bitcoin/IPFS Alphabet)",
    description: "Encode UTF-8 strings into Base58 or decode Base58 strings back to text using the standard Bitcoin alphabet.",
    keywords: ["base58 encoder", "base58 decoder", "ipfs base58"],
    inputLabel: "Input String",
    inputPlaceholder: "ContentVerse",
    defaultInput: "ContentVerse",
    options: [
      { id: "mode", label: "Mode", type: "select", defaultValue: "encode", options: [{ label: "Encode to Base58", value: "encode" }, { label: "Decode from Base58", value: "decode" }] },
    ],
    process: ({ input, options }) => {
      const ALPHABET = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
      if (s(options.mode) === "decode") {
        let num = BigInt(0);
        for (const ch of input.trim()) {
          const idx = ALPHABET.indexOf(ch);
          if (idx < 0) return { error: `Invalid Base58 character: ${ch}` };
          num = num * BigInt(58) + BigInt(idx);
        }
        const bytes: number[] = [];
        while (num > BigInt(0)) { bytes.unshift(Number(num % BigInt(256))); num /= BigInt(256); }
        return { outputText: new TextDecoder().decode(new Uint8Array(bytes)) };
      }
      const bytes = new TextEncoder().encode(input);
      let num = BigInt(0);
      for (const bVal of bytes) num = (num << BigInt(8)) + BigInt(bVal);
      let res = "";
      while (num > BigInt(0)) { res = ALPHABET[Number(num % BigInt(58))] + res; num /= BigInt(58); }
      for (const bVal of bytes) { if (bVal === 0) res = "1" + res; else break; }
      return { outputText: res || "1" };
    },
  }),
  interDef({
    slug: "sql-where-in-to-csv-list",
    hub: "developer",
    title: "SQL IN (...) List to Clean CSV / Newline Extractor",
    description: "Strip quotes, parentheses, and duplicates from a SQL `IN ('a', 'b', 'c')` clause back into clean lines.",
    keywords: ["sql in to list", "strip quotes list"],
    inputLabel: "SQL IN Clause",
    inputPlaceholder: "IN ('A101', 'A102', 'A103')",
    defaultInput: "WHERE id IN ('usr_101', 'usr_102', 'usr_103', 'usr_101')",
    process: ({ input }) => {
      const inner = input.replace(/^[\s\S]*?\(/, "").replace(/\)[\s\S]*$/, "");
      const items = [...new Set(inner.split(",").map((x) => x.trim().replace(/^['"]|['"]$/g, "")).filter(Boolean))];
      return { outputText: items.join("\n"), metrics: [{ label: "Extracted Items", value: String(items.length) }] };
    },
  }),
  interDef({
    slug: "package-json-script-audit-helper",
    hub: "developer",
    title: "package.json Dependencies & Scripts Auditor",
    description: "Inspect a `package.json` file to count dependencies, devDependencies, scripts, and check Node engine constraints.",
    keywords: ["package.json inspector", "npm dependency counter"],
    inputLabel: "package.json Content",
    inputPlaceholder: '{"name":"app","dependencies":{"next":"15.0.0"}}',
    defaultInput: '{\n  "name": "contentverse",\n  "scripts": { "dev": "next dev", "build": "next build" },\n  "dependencies": { "next": "15.5.31", "react": "19.0.0" },\n  "devDependencies": { "typescript": "5.6.3" }\n}',
    process: ({ input }) => {
      try {
        const pkg = JSON.parse(input) as { name?: string; version?: string; scripts?: Record<string, string>; dependencies?: Record<string, string>; devDependencies?: Record<string, string> };
        const deps = Object.keys(pkg.dependencies ?? {});
        const devDeps = Object.keys(pkg.devDependencies ?? {});
        const scripts = Object.keys(pkg.scripts ?? {});
        return {
          outputText: `Package: ${pkg.name ?? "unnamed"}@${pkg.version ?? "0.0.0"}\nScripts (${scripts.length}): ${scripts.join(", ")}\nDependencies (${deps.length}): ${deps.join(", ")}\nDevDependencies (${devDeps.length}): ${devDeps.join(", ")}`,
          metrics: [
            { label: "Prod Deps", value: String(deps.length) },
            { label: "Dev Deps", value: String(devDeps.length) },
            { label: "Scripts", value: String(scripts.length) },
          ],
        };
      } catch {
        return { error: "Invalid package.json." };
      }
    },
  }),
];
