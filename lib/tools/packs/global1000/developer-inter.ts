import type { InteractiveToolDef } from "../../interactive-types";
import { interDef, s, b, n } from "./helpers";

export const global1000DeveloperInter1: InteractiveToolDef[] = [
  interDef({
    slug: "sql-formatter-beautifier-minifier",
    hub: "developer",
    title: "SQL Query Formatter & Minifier",
    description: "Format messy SQL queries with uppercase keywords and clean indentation, or minify to a single line.",
    keywords: ["sql formatter", "sql beautifier", "sql minifier"],
    inputLabel: "SQL Query",
    inputPlaceholder: "select id, name, email from users where active = 1 order by created_at desc;",
    defaultInput: "select u.id, u.name, count(o.id) as orders from users u left join orders o on o.user_id = u.id where u.active = 1 group by u.id, u.name order by orders desc limit 20;",
    options: [
      { id: "mode", label: "Mode", type: "select", defaultValue: "pretty", options: [{ label: "Beautify", value: "pretty" }, { label: "Minify", value: "minify" }] },
    ],
    process: ({ input, options }) => {
      const raw = input.trim();
      if (!raw) return { error: "Enter a SQL query to format." };
      if (s(options.mode) === "minify") {
        const min = raw.replace(/\s+/g, " ").trim();
        return { outputText: min, metrics: [{ label: "Characters", value: String(min.length) }], downloadFileName: "query.sql", downloadMime: "text/plain" };
      }
      const keywords = ["SELECT", "FROM", "WHERE", "LEFT JOIN", "RIGHT JOIN", "INNER JOIN", "JOIN", "ON", "GROUP BY", "ORDER BY", "HAVING", "LIMIT", "OFFSET", "INSERT INTO", "VALUES", "UPDATE", "SET", "DELETE FROM", "AND", "OR"];
      let formatted = raw.replace(/\s+/g, " ");
      for (const kw of keywords) {
        const re = new RegExp(`\\b${kw.replace(/ /g, "\\s+")}\\b`, "gi");
        formatted = formatted.replace(re, `\n${kw}`);
      }
      formatted = formatted.replace(/^\n+/, "").replace(/,\s*/g, ",\n  ");
      return { outputText: formatted, metrics: [{ label: "Lines", value: String(formatted.split("\n").length) }], downloadFileName: "query.sql", downloadMime: "text/plain" };
    },
  }),
  interDef({
    slug: "json-to-zod-schema-generator",
    hub: "developer",
    title: "JSON to Zod Validation Schema Generator",
    description: "Generate TypeScript Zod validation schemas directly from any sample JSON object or array.",
    keywords: ["json to zod", "zod schema generator", "typescript validation"],
    inputLabel: "Sample JSON",
    inputPlaceholder: '{"id": 1, "email": "dev@example.com", "active": true}',
    defaultInput: '{\n  "id": 101,\n  "name": "ContentVerse",\n  "isPublic": true,\n  "tags": ["tools", "seo"]\n}',
    options: [
      { id: "schemaName", label: "Schema Name", type: "text", defaultValue: "ItemSchema" },
    ],
    process: ({ input, options }) => {
      if (!input.trim()) return { error: "Paste valid JSON." };
      try {
        const data = JSON.parse(input);
        const infer = (val: unknown, depth = 0): string => {
          if (val === null) return "z.null()";
          if (typeof val === "string") return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val) ? "z.string().email()" : /^https?:\/\//.test(val) ? "z.string().url()" : "z.string()";
          if (typeof val === "number") return Number.isInteger(val) ? "z.number().int()" : "z.number()";
          if (typeof val === "boolean") return "z.boolean()";
          if (Array.isArray(val)) return `z.array(${val.length ? infer(val[0], depth + 1) : "z.unknown()"})`;
          if (typeof val === "object") {
            const pad = "  ".repeat(depth + 1);
            const close = "  ".repeat(depth);
            const entries = Object.entries(val as Record<string, unknown>).map(([k, v]) => `${pad}${/^[a-zA-Z_$][\w$]*$/.test(k) ? k : JSON.stringify(k)}: ${infer(v, depth + 1)},`);
            return `z.object({\n${entries.join("\n")}\n${close}})`;
          }
          return "z.unknown()";
        };
        const name = s(options.schemaName, "ItemSchema").replace(/[^a-zA-Z0-9_$]/g, "") || "ItemSchema";
        const out = `import { z } from "zod";\n\nexport const ${name} = ${infer(data)};\n\nexport type ${name.replace(/Schema$/, "") || "Item"} = z.infer<typeof ${name}>;`;
        return { outputText: out, downloadFileName: `${name}.ts`, downloadMime: "text/typescript" };
      } catch (e) {
        return { error: `Invalid JSON: ${e instanceof Error ? e.message : "Parse error"}` };
      }
    },
  }),
  interDef({
    slug: "json-to-sql-create-table-ddl",
    hub: "developer",
    title: "JSON to SQL CREATE TABLE DDL Generator",
    description: "Infer PostgreSQL, MySQL, or SQLite CREATE TABLE schemas from sample JSON records.",
    keywords: ["json to sql table", "create table generator", "ddl generator"],
    inputLabel: "Sample JSON Object",
    inputPlaceholder: '{"id": 1, "title": "Hello", "views": 120, "published": true}',
    defaultInput: '{\n  "id": 1,\n  "title": "ContentVerse Tools",\n  "views": 1500,\n  "rating": 4.9,\n  "published": true\n}',
    options: [
      { id: "tableName", label: "Table Name", type: "text", defaultValue: "items" },
      { id: "dialect", label: "SQL Dialect", type: "select", defaultValue: "postgres", options: [{ label: "PostgreSQL", value: "postgres" }, { label: "MySQL", value: "mysql" }, { label: "SQLite", value: "sqlite" }] },
    ],
    process: ({ input, options }) => {
      if (!input.trim()) return { error: "Provide a JSON object." };
      try {
        const parsed = JSON.parse(input);
        const obj = Array.isArray(parsed) ? parsed[0] : parsed;
        if (!obj || typeof obj !== "object") return { error: "Root must be a JSON object or array of objects." };
        const dialect = s(options.dialect, "postgres");
        const tbl = s(options.tableName, "items").replace(/[^a-zA-Z0-9_]/g, "") || "items";
        const cols = Object.entries(obj as Record<string, unknown>).map(([k, v]) => {
          let t = "TEXT";
          if (typeof v === "number") t = Number.isInteger(v) ? (dialect === "sqlite" ? "INTEGER" : "BIGINT") : "DOUBLE PRECISION";
          else if (typeof v === "boolean") t = dialect === "mysql" ? "TINYINT(1)" : dialect === "sqlite" ? "INTEGER" : "BOOLEAN";
          else if (v && typeof v === "object") t = dialect === "postgres" ? "JSONB" : "JSON";
          return `  ${k.replace(/[^a-zA-Z0-9_]/g, "_")} ${t}${k === "id" ? " PRIMARY KEY" : ""}`;
        });
        const ddl = `CREATE TABLE ${tbl} (\n${cols.join(",\n")}\n);`;
        return { outputText: ddl, downloadFileName: `${tbl}.sql`, downloadMime: "text/plain" };
      } catch {
        return { error: "Invalid JSON input." };
      }
    },
  }),
  interDef({
    slug: "json-to-go-struct-converter",
    hub: "developer",
    title: "JSON to Go Struct Converter",
    description: "Convert JSON payloads into idiomatic Go structs with json tags.",
    keywords: ["json to go struct", "golang struct generator"],
    inputLabel: "JSON Input",
    inputPlaceholder: '{"user_id": 1, "username": "dev"}',
    defaultInput: '{\n  "user_id": 42,\n  "username": "meondev",\n  "is_admin": false,\n  "roles": ["editor", "owner"]\n}',
    options: [{ id: "name", label: "Struct Name", type: "text", defaultValue: "Payload" }],
    process: ({ input, options }) => {
      if (!input.trim()) return { error: "Enter JSON." };
      try {
        const obj = JSON.parse(input);
        const target = Array.isArray(obj) ? obj[0] : obj;
        if (!target || typeof target !== "object") return { error: "Provide a JSON object." };
        const toPascal = (k: string) => k.replace(/(^|[_\-])([a-zA-Z0-9])/g, (_, __, c: string) => c.toUpperCase());
        const goType = (v: unknown): string => {
          if (typeof v === "string") return "string";
          if (typeof v === "number") return Number.isInteger(v) ? "int64" : "float64";
          if (typeof v === "boolean") return "bool";
          if (Array.isArray(v)) return `[]${v.length ? goType(v[0]) : "interface{}"}`;
          if (v && typeof v === "object") return "map[string]interface{}";
          return "interface{}";
        };
        const fields = Object.entries(target as Record<string, unknown>).map(([k, v]) => `\t${toPascal(k)} ${goType(v)} \`json:"${k}"\``);
        const name = s(options.name, "Payload").replace(/[^a-zA-Z0-9]/g, "") || "Payload";
        return { outputText: `type ${name} struct {\n${fields.join("\n")}\n}`, downloadFileName: `${name.toLowerCase()}.go`, downloadMime: "text/plain" };
      } catch {
        return { error: "Invalid JSON." };
      }
    },
  }),
  interDef({
    slug: "json-to-rust-serde-struct",
    hub: "developer",
    title: "JSON to Rust Serde Struct Generator",
    description: "Generate Rust structs with #[derive(Serialize, Deserialize)] and serde rename attributes from JSON.",
    keywords: ["json to rust", "serde struct generator"],
    inputLabel: "JSON Input",
    inputPlaceholder: '{"id": 1, "first_name": "Ada"}',
    defaultInput: '{\n  "id": 1,\n  "first_name": "Ada",\n  "score": 98.5,\n  "active": true\n}',
    options: [{ id: "name", label: "Struct Name", type: "text", defaultValue: "Record" }],
    process: ({ input, options }) => {
      if (!input.trim()) return { error: "Enter JSON." };
      try {
        const obj = JSON.parse(input);
        const target = Array.isArray(obj) ? obj[0] : obj;
        if (!target || typeof target !== "object") return { error: "Provide a JSON object." };
        const rustType = (v: unknown): string => {
          if (typeof v === "string") return "String";
          if (typeof v === "number") return Number.isInteger(v) ? "i64" : "f64";
          if (typeof v === "boolean") return "bool";
          if (Array.isArray(v)) return `Vec<${v.length ? rustType(v[0]) : "serde_json::Value"}>`;
          return "serde_json::Value";
        };
        const fields = Object.entries(target as Record<string, unknown>).map(([k, v]) => `    pub ${k.replace(/[^a-zA-Z0-9_]/g, "_")}: ${rustType(v)},`);
        const name = s(options.name, "Record").replace(/[^a-zA-Z0-9]/g, "") || "Record";
        return { outputText: `use serde::{Deserialize, Serialize};\n\n#[derive(Debug, Serialize, Deserialize)]\npub struct ${name} {\n${fields.join("\n")}\n}`, downloadFileName: `${name.toLowerCase()}.rs`, downloadMime: "text/plain" };
      } catch {
        return { error: "Invalid JSON." };
      }
    },
  }),
  interDef({
    slug: "json-to-python-pydantic-dataclass",
    hub: "developer",
    title: "JSON to Python Pydantic / Dataclass Generator",
    description: "Convert JSON objects into typed Python Pydantic BaseModel or @dataclass definitions.",
    keywords: ["json to pydantic", "python dataclass generator"],
    inputLabel: "JSON Input",
    inputPlaceholder: '{"id": 1, "name": "Test"}',
    defaultInput: '{\n  "id": 1,\n  "title": "Report",\n  "tags": ["finance", "tax"],\n  "verified": true\n}',
    options: [
      { id: "style", label: "Style", type: "select", defaultValue: "pydantic", options: [{ label: "Pydantic BaseModel", value: "pydantic" }, { label: "Python @dataclass", value: "dataclass" }] },
    ],
    process: ({ input, options }) => {
      if (!input.trim()) return { error: "Enter JSON." };
      try {
        const obj = JSON.parse(input);
        const target = Array.isArray(obj) ? obj[0] : obj;
        if (!target || typeof target !== "object") return { error: "Provide a JSON object." };
        const pyType = (v: unknown): string => {
          if (typeof v === "string") return "str";
          if (typeof v === "number") return Number.isInteger(v) ? "int" : "float";
          if (typeof v === "boolean") return "bool";
          if (Array.isArray(v)) return `list[${v.length ? pyType(v[0]) : "Any"}]`;
          if (v && typeof v === "object") return "dict[str, Any]";
          return "Any";
        };
        const fields = Object.entries(target as Record<string, unknown>).map(([k, v]) => `    ${k.replace(/[^a-zA-Z0-9_]/g, "_")}: ${pyType(v)}`);
        const out = s(options.style) === "dataclass"
          ? `from dataclasses import dataclass\nfrom typing import Any\n\n@dataclass\nclass Payload:\n${fields.join("\n")}`
          : `from pydantic import BaseModel\nfrom typing import Any\n\nclass Payload(BaseModel):\n${fields.join("\n")}`;
        return { outputText: out, downloadFileName: "model.py", downloadMime: "text/x-python" };
      } catch {
        return { error: "Invalid JSON." };
      }
    },
  }),
  interDef({
    slug: "yaml-to-json-converter",
    hub: "developer",
    title: "YAML to JSON & JSON to YAML Converter",
    description: "Convert flat or nested YAML key-value configs to JSON or serialize JSON into clean YAML.",
    keywords: ["yaml to json", "json to yaml", "config converter"],
    inputLabel: "YAML or JSON Input",
    inputPlaceholder: "name: contentverse\nport: 3000\nfeatures:\n  - tools\n  - seo",
    defaultInput: "service: contentverse\nport: 3000\nssl: true\nregions:\n  - ap-south-1\n  - us-east-1",
    options: [
      { id: "direction", label: "Conversion", type: "select", defaultValue: "yaml2json", options: [{ label: "YAML → JSON", value: "yaml2json" }, { label: "JSON → YAML", value: "json2yaml" }] },
    ],
    process: ({ input, options }) => {
      const raw = input.trim();
      if (!raw) return { error: "Provide YAML or JSON." };
      if (s(options.direction) === "json2yaml") {
        try {
          const obj = JSON.parse(raw);
          const toYaml = (val: unknown, indent = 0): string => {
            const pad = "  ".repeat(indent);
            if (Array.isArray(val)) return val.map((item) => typeof item === "object" && item !== null ? `${pad}-\n${toYaml(item, indent + 1)}` : `${pad}- ${item}`).join("\n");
            if (val && typeof val === "object") {
              return Object.entries(val as Record<string, unknown>).map(([k, v]) => typeof v === "object" && v !== null ? `${pad}${k}:\n${toYaml(v, indent + 1)}` : `${pad}${k}: ${v}`).join("\n");
            }
            return `${pad}${val}`;
          };
          return { outputText: toYaml(obj), downloadFileName: "config.yaml", downloadMime: "text/yaml" };
        } catch {
          return { error: "Invalid JSON input." };
        }
      }
      // Simple indentation-aware YAML parser for common configs
      const lines = raw.split(/\r?\n/).filter((l) => l.trim() && !l.trim().startsWith("#"));
      const root: Record<string, unknown> = {};
      let currentKey = "";
      for (const line of lines) {
        const listMatch = line.match(/^\s*-\s+(.*)$/);
        if (listMatch && currentKey) {
          if (!Array.isArray(root[currentKey])) root[currentKey] = [];
          (root[currentKey] as unknown[]).push(listMatch[1].trim());
          continue;
        }
        const kv = line.match(/^([a-zA-Z0-9_.-]+):\s*(.*)$/);
        if (kv) {
          const [, k, v] = kv;
          currentKey = k;
          if (v === "") root[k] = [];
          else if (v === "true" || v === "false") root[k] = v === "true";
          else if (/^-?\d+(\.\d+)?$/.test(v)) root[k] = Number(v);
          else root[k] = v.replace(/^["']|["']$/g, "");
        }
      }
      return { outputText: JSON.stringify(root, null, 2), downloadFileName: "config.json", downloadMime: "application/json" };
    },
  }),
  interDef({
    slug: "json-key-sorter-flatten-unflatten",
    hub: "developer",
    title: "JSON Key Sorter & Dot-Notation Flattener",
    description: "Alphabetically sort all nested JSON keys or flatten nested JSON objects into dot-notation paths.",
    keywords: ["sort json keys", "flatten json", "json dot notation"],
    inputLabel: "JSON Input",
    inputPlaceholder: '{"z": 1, "a": {"d": 2, "b": 3}}',
    defaultInput: '{\n  "z": 1,\n  "user": { "role": "admin", "email": "hi@example.com" },\n  "app": "ContentVerse"\n}',
    options: [
      { id: "mode", label: "Operation", type: "select", defaultValue: "sort", options: [{ label: "Sort Keys Recursively", value: "sort" }, { label: "Flatten to Dot-Notation", value: "flatten" }] },
    ],
    process: ({ input, options }) => {
      if (!input.trim()) return { error: "Enter JSON." };
      try {
        const parsed = JSON.parse(input);
        if (s(options.mode) === "flatten") {
          const flat: Record<string, unknown> = {};
          const walk = (cur: unknown, prefix = "") => {
            if (cur && typeof cur === "object" && !Array.isArray(cur)) {
              for (const [k, v] of Object.entries(cur as Record<string, unknown>)) {
                walk(v, prefix ? `${prefix}.${k}` : k);
              }
            } else {
              flat[prefix || "value"] = cur;
            }
          };
          walk(parsed);
          return { outputText: JSON.stringify(flat, null, 2), metrics: [{ label: "Flattened Keys", value: String(Object.keys(flat).length) }] };
        }
        const sortRec = (val: unknown): unknown => {
          if (Array.isArray(val)) return val.map(sortRec);
          if (val && typeof val === "object") {
            return Object.keys(val as Record<string, unknown>).sort().reduce<Record<string, unknown>>((acc, k) => {
              acc[k] = sortRec((val as Record<string, unknown>)[k]);
              return acc;
            }, {});
          }
          return val;
        };
        return { outputText: JSON.stringify(sortRec(parsed), null, 2), downloadFileName: "sorted.json", downloadMime: "application/json" };
      } catch {
        return { error: "Invalid JSON." };
      }
    },
  }),
  interDef({
    slug: "docker-run-to-compose-converter",
    hub: "developer",
    title: "Docker Run Command to docker-compose.yml Converter",
    description: "Convert a `docker run` CLI command with -p, -e, -v, --name, and --restart flags into a clean docker-compose.yml.",
    keywords: ["docker run to compose", "docker-compose generator", "container yaml"],
    inputLabel: "docker run Command",
    inputPlaceholder: "docker run -d --name web -p 8080:80 -e NODE_ENV=production nginx:alpine",
    defaultInput: "docker run -d --name redis-cache -p 6379:6379 -e ALLOW_EMPTY_PASSWORD=yes -v redis_data:/data --restart unless-stopped redis:7-alpine",
    process: ({ input }) => {
      const raw = input.trim();
      if (!raw) return { error: "Paste a docker run command." };
      const tokens = raw.match(/(?:[^\s"']+|"[^"]*"|'[^']*')+/g) ?? [];
      let name = "app";
      let restart = "";
      const ports: string[] = [];
      const envs: string[] = [];
      const vols: string[] = [];
      let image = "nginx:latest";
      for (let i = 0; i < tokens.length; i++) {
        const t = tokens[i].replace(/^["']|["']$/g, "");
        if (t === "--name" && tokens[i + 1]) name = tokens[++i].replace(/^["']|["']$/g, "");
        else if (t === "--restart" && tokens[i + 1]) restart = tokens[++i].replace(/^["']|["']$/g, "");
        else if ((t === "-p" || t === "--publish") && tokens[i + 1]) ports.push(tokens[++i].replace(/^["']|["']$/g, ""));
        else if ((t === "-e" || t === "--env") && tokens[i + 1]) envs.push(tokens[++i].replace(/^["']|["']$/g, ""));
        else if ((t === "-v" || t === "--volume") && tokens[i + 1]) vols.push(tokens[++i].replace(/^["']|["']$/g, ""));
        else if (!t.startsWith("-") && t !== "docker" && t !== "run") image = t;
      }
      const lines = ["services:", `  ${name}:`, `    image: ${image}`, `    container_name: ${name}`];
      if (restart) lines.push(`    restart: ${restart}`);
      if (ports.length) { lines.push("    ports:"); ports.forEach((p) => lines.push(`      - "${p}"`)); }
      if (envs.length) { lines.push("    environment:"); envs.forEach((e) => lines.push(`      - ${e}`)); }
      if (vols.length) { lines.push("    volumes:"); vols.forEach((v) => lines.push(`      - ${v}`)); }
      return { outputText: lines.join("\n"), downloadFileName: "docker-compose.yml", downloadMime: "text/yaml" };
    },
  }),
  interDef({
    slug: "kubernetes-deployment-service-yaml",
    hub: "developer",
    title: "Kubernetes Deployment & Service YAML Generator",
    description: "Generate production-ready Kubernetes Deployment and ClusterIP/LoadBalancer Service manifests with resource limits.",
    keywords: ["kubernetes yaml generator", "k8s deployment", "k8s service manifest"],
    inputLabel: "App Name",
    inputPlaceholder: "api-gateway",
    defaultInput: "contentverse-api",
    options: [
      { id: "image", label: "Container Image", type: "text", defaultValue: "ghcr.io/org/app:1.0.0" },
      { id: "port", label: "Container Port", type: "number", defaultValue: 3000, min: 1, max: 65535 },
      { id: "replicas", label: "Replicas", type: "number", defaultValue: 3, min: 1, max: 100 },
    ],
    process: ({ input, options }) => {
      const app = (input.trim() || "my-app").toLowerCase().replace(/[^a-z0-9-]/g, "-");
      const image = s(options.image, "nginx:alpine");
      const port = Math.max(1, n(options.port, 3000));
      const rep = Math.max(1, n(options.replicas, 3));
      const yaml = `apiVersion: apps/v1
kind: Deployment
metadata:
  name: ${app}
  labels:
    app: ${app}
spec:
  replicas: ${rep}
  selector:
    matchLabels:
      app: ${app}
  template:
    metadata:
      labels:
        app: ${app}
    spec:
      containers:
        - name: ${app}
          image: ${image}
          ports:
            - containerPort: ${port}
          resources:
            requests:
              cpu: "100m"
              memory: "128Mi"
            limits:
              cpu: "500m"
              memory: "512Mi"
---
apiVersion: v1
kind: Service
metadata:
  name: ${app}-svc
spec:
  type: ClusterIP
  selector:
    app: ${app}
  ports:
    - port: 80
      targetPort: ${port}`;
      return { outputText: yaml, downloadFileName: `${app}-k8s.yaml`, downloadMime: "text/yaml" };
    },
  }),
  interDef({
    slug: "nginx-reverse-proxy-config-gen",
    hub: "developer",
    title: "Nginx Reverse Proxy & SSL Server Block Generator",
    description: "Generate a clean Nginx reverse-proxy server block with WebSocket upgrade headers, gzip, and security headers.",
    keywords: ["nginx config generator", "reverse proxy nginx", "websocket nginx"],
    inputLabel: "Domain Name",
    inputPlaceholder: "api.example.com",
    defaultInput: "app.example.com",
    options: [
      { id: "upstreamPort", label: "Upstream Local Port", type: "number", defaultValue: 3000, min: 1, max: 65535 },
      { id: "ws", label: "Include WebSocket Headers", type: "checkbox", defaultValue: true },
    ],
    process: ({ input, options }) => {
      const domain = (input.trim() || "example.com").replace(/[^a-zA-Z0-9.-]/g, "");
      const port = Math.max(1, n(options.upstreamPort, 3000));
      const ws = b(options.ws, true);
      const conf = `server {
    listen 80;
    server_name ${domain};

    location / {
        proxy_pass http://127.0.0.1:${port};
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;${ws ? `\n        proxy_set_header Upgrade $http_upgrade;\n        proxy_set_header Connection "upgrade";` : ""}
    }
}`;
      return { outputText: conf, downloadFileName: `${domain}.conf`, downloadMime: "text/plain" };
    },
  }),
  interDef({
    slug: "github-actions-node-ci-generator",
    hub: "developer",
    title: "GitHub Actions CI/CD Workflow YAML Generator",
    description: "Generate a Node.js / Next.js / Python GitHub Actions CI workflow with caching, lint, typecheck, and test steps.",
    keywords: ["github actions generator", "ci yaml", "nextjs github workflow"],
    inputLabel: "Branch Name",
    inputPlaceholder: "main",
    defaultInput: "main",
    options: [
      { id: "stack", label: "Stack", type: "select", defaultValue: "node", options: [{ label: "Node.js / Next.js", value: "node" }, { label: "Python (pytest)", value: "python" }] },
      { id: "nodeVer", label: "Runtime Version", type: "text", defaultValue: "22" },
    ],
    process: ({ input, options }) => {
      const branch = input.trim() || "main";
      const ver = s(options.nodeVer, "22");
      const yaml = s(options.stack) === "python"
        ? `name: CI\non:\n  push:\n    branches: [${branch}]\n  pull_request:\n    branches: [${branch}]\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - uses: actions/setup-python@v5\n        with:\n          python-version: "3.12"\n          cache: pip\n      - run: pip install -r requirements.txt\n      - run: pytest`
        : `name: CI\non:\n  push:\n    branches: [${branch}]\n  pull_request:\n    branches: [${branch}]\njobs:\n  build-and-test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - uses: actions/setup-node@v4\n        with:\n          node-version: "${ver}"\n          cache: npm\n      - run: npm ci\n      - run: npm run lint\n      - run: npm test`;
      return { outputText: yaml, downloadFileName: "ci.yml", downloadMime: "text/yaml" };
    },
  }),
  interDef({
    slug: "regex-live-match-tester-highlighter",
    hub: "developer",
    title: "Regex Pattern Match Tester & Group Extractor",
    description: "Test regular expressions against sample text with flags (g, i, m) and inspect all matches and capture groups.",
    keywords: ["regex tester", "regular expression", "capture groups"],
    inputLabel: "Regex Pattern (without slashes)",
    inputPlaceholder: "([a-z0-9._%+-]+)@([a-z0-9.-]+\\.[a-z]{2,})",
    defaultInput: "([a-zA-Z0-9._%+-]+)@([a-zA-Z0-9.-]+\\.[a-zA-Z]{2,})",
    secondaryInputLabel: "Test String",
    secondaryInputPlaceholder: "Contact support@contentverse.co.in or hello@example.com",
    defaultSecondaryInput: "Contact support@contentverse.co.in or admin@example.org for API access.",
    options: [
      { id: "flags", label: "Flags", type: "text", defaultValue: "gi" },
    ],
    process: ({ input, secondaryInput, options }) => {
      if (!input) return { error: "Enter a regex pattern." };
      try {
        const flags = s(options.flags, "gi").replace(/[^gimsuy]/g, "");
        const re = new RegExp(input, flags.includes("g") ? flags : `${flags}g`);
        const matches = [...secondaryInput.matchAll(re)];
        if (!matches.length) return { outputText: "No matches found.", metrics: [{ label: "Matches", value: "0" }] };
        const lines = matches.map((m, idx) => `#${idx + 1} [idx ${m.index}]: "${m[0]}"${m.length > 1 ? ` | Groups: ${m.slice(1).map((g, gi) => `$${gi + 1}=${g}`).join(", ")}` : ""}`);
        return { outputText: lines.join("\n"), metrics: [{ label: "Matches Found", value: String(matches.length) }] };
      } catch (e) {
        return { error: `Invalid Regex: ${e instanceof Error ? e.message : "Syntax error"}` };
      }
    },
  }),
  interDef({
    slug: "base32-base58-hex-multi-encoder",
    hub: "developer",
    title: "Hex, Binary, Base32 & URL-Safe Base64 Multi-Encoder",
    description: "Encode any UTF-8 text into Hex, Binary, Base32 (RFC 4648), and Base64URL simultaneously.",
    keywords: ["base32 encoder", "base64url", "hex binary converter"],
    inputLabel: "Plain Text",
    inputPlaceholder: "ContentVerse 2026",
    defaultInput: "ContentVerse",
    process: ({ input }) => {
      const bytes = new TextEncoder().encode(input);
      const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join(" ");
      const bin = Array.from(bytes, (b) => b.toString(2).padStart(8, "0")).join(" ");
      const b64url = btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
      const alpha = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
      let bits = 0, val = 0, b32 = "";
      for (const byte of bytes) {
        val = (val << 8) | byte;
        bits += 8;
        while (bits >= 5) {
          b32 += alpha[(val >>> (bits - 5)) & 31];
          bits -= 5;
        }
      }
      if (bits > 0) b32 += alpha[(val << (5 - bits)) & 31];
      return {
        outputText: `Base64URL: ${b64url}\nBase32:    ${b32}\nHex:       ${hex}\nBinary:    ${bin}`,
        metrics: [{ label: "UTF-8 Bytes", value: String(bytes.length) }],
      };
    },
  }),
  interDef({
    slug: "rot13-caesar-cipher-decoder",
    hub: "developer",
    title: "ROT13 & Caesar Shift Cipher Encoder / Decoder",
    description: "Apply ROT13 or any custom Caesar shift (-25 to +25) to ASCII letters for quick obfuscation or puzzles.",
    keywords: ["rot13", "caesar cipher", "shift cipher"],
    inputLabel: "Input Text",
    inputPlaceholder: "Hello World",
    defaultInput: "ContentVerse Secret Message",
    options: [{ id: "shift", label: "Shift (13 = ROT13)", type: "number", defaultValue: 13, min: -25, max: 25 }],
    process: ({ input, options }) => {
      const shift = ((Math.round(n(options.shift, 13)) % 26) + 26) % 26;
      const out = input.replace(/[a-zA-Z]/g, (ch) => {
        const base = ch <= "Z" ? 65 : 97;
        return String.fromCharCode(((ch.charCodeAt(0) - base + shift) % 26) + base);
      });
      return { outputText: out, metrics: [{ label: "Shift Applied", value: String(shift) }] };
    },
  }),
  interDef({
    slug: "html-entity-unicode-escape-tool",
    hub: "developer",
    title: "HTML Entities & JS \\uXXXX Unicode Escaper",
    description: "Convert special characters to HTML named/numeric entities or JavaScript \\uXXXX / \\u{XXXXX} escape sequences.",
    keywords: ["html entities", "unicode escape", "xss safe encode"],
    inputLabel: "Text or HTML",
    inputPlaceholder: '<script>alert("नमस्ते")</script>',
    defaultInput: '<a href="https://contentverse.co.in">Tools & Guides © 2026</a>',
    options: [
      { id: "mode", label: "Format", type: "select", defaultValue: "html", options: [{ label: "HTML Entities", value: "html" }, { label: "JS \\uXXXX Escape", value: "unicode" }] },
    ],
    process: ({ input, options }) => {
      if (s(options.mode) === "unicode") {
        const out = Array.from(input).map((c) => {
          const cp = c.codePointAt(0) ?? 0;
          return cp > 127 ? (cp > 0xffff ? `\\u{${cp.toString(16)}}` : `\\u${cp.toString(16).padStart(4, "0")}`) : c;
        }).join("");
        return { outputText: out };
      }
      const out = input.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] ?? c));
      return { outputText: out };
    },
  }),
  interDef({
    slug: "css-box-shadow-layered-generator",
    hub: "developer",
    title: "CSS Layered Box-Shadow & Elevation Generator",
    description: "Create smooth multi-layer CSS box-shadow tokens for cards, modals, and floating UI surfaces.",
    keywords: ["css box shadow", "elevation shadow", "ui shadow generator"],
    inputLabel: "Shadow Color (RGBA)",
    inputPlaceholder: "rgba(15, 23, 42, 0.14)",
    defaultInput: "rgba(15, 23, 42, 0.16)",
    options: [
      { id: "x", label: "Offset X (px)", type: "number", defaultValue: 0, min: -60, max: 60 },
      { id: "y", label: "Offset Y (px)", type: "number", defaultValue: 12, min: -60, max: 60 },
      { id: "blur", label: "Blur Radius (px)", type: "number", defaultValue: 32, min: 0, max: 120 },
      { id: "spread", label: "Spread (px)", type: "number", defaultValue: -6, min: -40, max: 40 },
    ],
    process: ({ input, options }) => {
      const col = input.trim() || "rgba(15, 23, 42, 0.16)";
      const x = n(options.x, 0), y = n(options.y, 12), blur = Math.max(0, n(options.blur, 32)), spread = n(options.spread, -6);
      const css = `box-shadow: ${x}px ${y}px ${blur}px ${spread}px ${col}, 0px ${Math.round(y / 3)}px ${Math.round(blur / 3)}px 0px rgba(0, 0, 0, 0.06);`;
      return { outputText: css, downloadFileName: "shadow.css", downloadMime: "text/css" };
    },
  }),
  interDef({
    slug: "css-glassmorphism-backdrop-generator",
    hub: "developer",
    title: "CSS Glassmorphism Card Generator",
    description: "Generate frosted-glass CSS with backdrop-filter blur, translucent background, and crisp 1px border.",
    keywords: ["glassmorphism css", "backdrop filter generator", "frosted glass ui"],
    inputLabel: "Base RGB (e.g. 255, 255, 255)",
    inputPlaceholder: "255, 255, 255",
    defaultInput: "255, 255, 255",
    options: [
      { id: "blur", label: "Blur (px)", type: "number", defaultValue: 16, min: 0, max: 40 },
      { id: "alpha", label: "Opacity (0–1)", type: "number", defaultValue: 0.18, min: 0.05, max: 0.95, step: 0.05 },
    ],
    process: ({ input, options }) => {
      const rgb = input.trim() || "255, 255, 255";
      const blur = Math.max(0, n(options.blur, 16));
      const alpha = Math.min(0.95, Math.max(0.05, n(options.alpha, 0.18)));
      const css = `.glass-card {\n  background: rgba(${rgb}, ${alpha});\n  backdrop-filter: blur(${blur}px);\n  -webkit-backdrop-filter: blur(${blur}px);\n  border: 1px solid rgba(${rgb}, 0.28);\n  border-radius: 16px;\n}`;
      return { outputText: css, downloadFileName: "glass.css", downloadMime: "text/css" };
    },
  }),
  interDef({
    slug: "css-linear-radial-gradient-builder",
    hub: "developer",
    title: "CSS Linear & Radial Gradient Code Generator",
    description: "Build linear or radial CSS gradients with custom angle and multi-stop hex colors.",
    keywords: ["css gradient generator", "linear gradient", "radial gradient"],
    inputLabel: "Color Stops (comma-separated Hex)",
    inputPlaceholder: "#6366f1, #ec4899, #f59e0b",
    defaultInput: "#4f46e5, #06b6d4",
    options: [
      { id: "type", label: "Type", type: "select", defaultValue: "linear", options: [{ label: "Linear Gradient", value: "linear" }, { label: "Radial Gradient", value: "radial" }] },
      { id: "angle", label: "Angle (deg)", type: "number", defaultValue: 135, min: 0, max: 360 },
    ],
    process: ({ input, options }) => {
      const stops = input.split(",").map((c) => c.trim()).filter(Boolean);
      if (stops.length < 2) return { error: "Provide at least 2 comma-separated colors." };
      const grad = s(options.type) === "radial"
        ? `radial-gradient(circle at center, ${stops.join(", ")})`
        : `linear-gradient(${n(options.angle, 135)}deg, ${stops.join(", ")})`;
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 120" class="w-full rounded-lg"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">${stops.map((c, i) => `<stop offset="${Math.round((i / (stops.length - 1)) * 100)}%" stop-color="${c.replace(/[^#a-zA-Z0-9(),.% ]/g, "")}" />`).join("")}</linearGradient></defs><rect width="400" height="120" rx="12" fill="url(#g)" /></svg>`;
      return { outputText: `background: ${grad};`, previewSvg: svg };
    },
  }),
  interDef({
    slug: "svg-wave-divider-generator",
    hub: "developer",
    title: "SVG Section Wave Divider Generator",
    description: "Generate responsive SVG wave dividers for landing pages with live preview and copyable SVG markup.",
    keywords: ["svg wave generator", "section divider svg", "hero wave"],
    inputLabel: "Fill Hex Color",
    inputPlaceholder: "#6366f1",
    defaultInput: "#6366f1",
    options: [
      { id: "amp", label: "Wave Amplitude", type: "number", defaultValue: 40, min: 10, max: 90 },
      { id: "flip", label: "Flip Vertically", type: "checkbox", defaultValue: false },
    ],
    process: ({ input, options }) => {
      const color = /^#[0-9a-fA-F]{3,8}$/.test(input.trim()) ? input.trim() : "#6366f1";
      const amp = Math.min(90, Math.max(10, n(options.amp, 40)));
      const y1 = 120 - amp;
      const y2 = 120 + amp;
      const path = `M0,120 C360,${y1} 720,${y2} 1440,80 L1440,200 L0,200 Z`;
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 200"${b(options.flip) ? ' transform="scale(1,-1)"' : ""}><path fill="${color}" d="${path}" /></svg>`;
      return { outputText: svg, previewSvg: svg, downloadFileName: "wave.svg", downloadMime: "image/svg+xml" };
    },
  }),
  interDef({
    slug: "git-interactive-command-builder",
    hub: "developer",
    title: "Git Common Workflow & Undo Command Builder",
    description: "Generate exact Git commands for undoing commits, squashing, cherry-picking, worktrees, and branch cleanup.",
    keywords: ["git undo commit", "git command builder", "git squash"],
    inputLabel: "Branch / Commit / Count",
    inputPlaceholder: "main",
    defaultInput: "feature/tools-v2",
    options: [
      { id: "action", label: "Workflow", type: "select", defaultValue: "undo-soft", options: [
        { label: "Undo last commit (keep staged)", value: "undo-soft" },
        { label: "Squash last 3 commits", value: "squash-3" },
        { label: "Create isolated worktree", value: "worktree" },
        { label: "Delete local & remote branch", value: "delete-branch" },
        { label: "Rebase onto main", value: "rebase" },
      ] },
    ],
    process: ({ input, options }) => {
      const target = input.trim() || "main";
      const map: Record<string, string> = {
        "undo-soft": "git reset --soft HEAD~1",
        "squash-3": "git reset --soft HEAD~3 && git commit -m \"chore: squashed commits\"",
        "worktree": `git worktree add ../wt-${target.replace(/\//g, "-")} -b ${target}`,
        "delete-branch": `git branch -d ${target} && git push origin --delete ${target}`,
        "rebase": `git fetch origin && git rebase origin/main`,
      };
      return { outputText: map[s(options.action, "undo-soft")] ?? map["undo-soft"] };
    },
  }),
  interDef({
    slug: "env-to-docker-args-converter",
    hub: "developer",
    title: ".env to Docker --build-arg / Fly / Vercel CLI Converter",
    description: "Transform .env key-value pairs into Docker CLI `-e` flags, `--build-arg` flags, or JSON environment maps.",
    keywords: ["env to docker", "env to json", "build-arg generator"],
    inputLabel: ".env Content",
    inputPlaceholder: "NODE_ENV=production\nPORT=3000",
    defaultInput: "NODE_ENV=production\nPORT=3000\nNEXT_PUBLIC_SITE_URL=https://contentverse.co.in",
    options: [
      { id: "fmt", label: "Output Format", type: "select", defaultValue: "docker-e", options: [
        { label: "Docker -e flags", value: "docker-e" },
        { label: "Docker --build-arg flags", value: "build-arg" },
        { label: "JSON Object", value: "json" },
      ] },
    ],
    process: ({ input, options }) => {
      const pairs = input.split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith("#") && l.includes("="));
      if (!pairs.length) return { error: "No KEY=VALUE lines found." };
      if (s(options.fmt) === "json") {
        const obj: Record<string, string> = {};
        for (const p of pairs) {
          const idx = p.indexOf("=");
          obj[p.slice(0, idx).trim()] = p.slice(idx + 1).trim().replace(/^["']|["']$/g, "");
        }
        return { outputText: JSON.stringify(obj, null, 2) };
      }
      const flag = s(options.fmt) === "build-arg" ? "--build-arg" : "-e";
      return { outputText: pairs.map((p) => `${flag} ${p}`).join(" \\\n  ") };
    },
  }),
  interDef({
    slug: "ini-toml-to-json-converter",
    hub: "developer",
    title: "INI / TOML Config to JSON Converter",
    description: "Parse .ini, .cfg, or basic .toml configuration sections into structured JSON.",
    keywords: ["ini to json", "toml to json", "config parser"],
    inputLabel: "INI / TOML Config",
    inputPlaceholder: "[server]\nhost = 127.0.0.1\nport = 8080",
    defaultInput: "[server]\nhost = \"0.0.0.0\"\nport = 8080\n\n[database]\npool = 20\nssl = true",
    process: ({ input }) => {
      const lines = input.split(/\r?\n/);
      const out: Record<string, Record<string, unknown>> = {};
      let sec = "default";
      for (const raw of lines) {
        const line = raw.trim();
        if (!line || line.startsWith("#") || line.startsWith(";")) continue;
        const secMatch = line.match(/^\[([^\]]+)\]$/);
        if (secMatch) { sec = secMatch[1].trim(); out[sec] = out[sec] ?? {}; continue; }
        const eq = line.indexOf("=");
        if (eq > 0) {
          out[sec] = out[sec] ?? {};
          const k = line.slice(0, eq).trim();
          const v = line.slice(eq + 1).trim();
          out[sec][k] = v === "true" ? true : v === "false" ? false : /^-?\d+(\.\d+)?$/.test(v) ? Number(v) : v.replace(/^["']|["']$/g, "");
        }
      }
      return { outputText: JSON.stringify(out, null, 2), downloadFileName: "config.json", downloadMime: "application/json" };
    },
  }),
  interDef({
    slug: "openapi-swagger-endpoint-stub-gen",
    hub: "developer",
    title: "OpenAPI 3.1 Endpoint YAML Stub Generator",
    description: "Generate valid OpenAPI 3.1 path & response YAML snippets for REST API documentation.",
    keywords: ["openapi generator", "swagger yaml", "rest api spec"],
    inputLabel: "Endpoint Path",
    inputPlaceholder: "/api/v1/tools",
    defaultInput: "/api/v1/tools",
    options: [
      { id: "method", label: "HTTP Method", type: "select", defaultValue: "get", options: [{ label: "GET", value: "get" }, { label: "POST", value: "post" }, { label: "PUT", value: "put" }, { label: "DELETE", value: "delete" }] },
      { id: "summary", label: "Summary", type: "text", defaultValue: "List available tools" },
    ],
    process: ({ input, options }) => {
      const path = (input.trim() || "/api/v1/items").startsWith("/") ? input.trim() : `/${input.trim()}`;
      const method = s(options.method, "get");
      const summary = s(options.summary, "API endpoint");
      const yaml = `openapi: 3.1.0
info:
  title: Service API
  version: 1.0.0
paths:
  ${path}:
    ${method}:
      summary: ${summary}
      responses:
        "200":
          description: Successful response
          content:
            application/json:
              schema:
                type: object`;
      return { outputText: yaml, downloadFileName: "openapi.yaml", downloadMime: "text/yaml" };
    },
  }),
  interDef({
    slug: "typescript-enum-to-union-converter",
    hub: "developer",
    title: "TypeScript Enum to Const Union Type Converter",
    description: "Convert TypeScript `enum` blocks into tree-shakeable `as const` objects and union types.",
    keywords: ["typescript enum to union", "ts const assertion", "refactor enum"],
    inputLabel: "TypeScript Enum",
    inputPlaceholder: 'enum Status { Active = "active", Draft = "draft" }',
    defaultInput: 'export enum ToolMode {\n  Client = "client",\n  Server = "server",\n  Hybrid = "hybrid"\n}',
    process: ({ input }) => {
      const match = input.match(/enum\s+([A-Za-z0-9_]+)\s*\{([\s\S]*?)\}/);
      if (!match) return { error: "Could not parse TypeScript enum block." };
      const [, name, body] = match;
      const entries = body.split(",").map((l) => l.trim()).filter(Boolean).map((l) => {
        const [k, v] = l.split("=").map((x) => x.trim());
        return { k, v: v ?? `"${k}"` };
      });
      const out = `export const ${name} = {\n${entries.map((e) => `  ${e.k}: ${e.v},`).join("\n")}\n} as const;\n\nexport type ${name} = (typeof ${name})[keyof typeof ${name}];`;
      return { outputText: out };
    },
  }),
  interDef({
    slug: "graphql-sdl-to-typescript-types",
    hub: "developer",
    title: "GraphQL SDL Type to TypeScript Interface Converter",
    description: "Convert GraphQL `type` definitions into TypeScript interfaces with nullable vs non-null mapping.",
    keywords: ["graphql to typescript", "gql sdl converter"],
    inputLabel: "GraphQL Type SDL",
    inputPlaceholder: "type User {\n  id: ID!\n  name: String!\n  age: Int\n}",
    defaultInput: "type Tool {\n  id: ID!\n  slug: String!\n  views: Int!\n  rating: Float\n  active: Boolean!\n}",
    process: ({ input }) => {
      const m = input.match(/type\s+([A-Za-z0-9_]+)\s*\{([\s\S]*?)\}/);
      if (!m) return { error: "Paste a GraphQL `type Name { ... }` block." };
      const [, name, body] = m;
      const mapType = (gql: string): string => {
        const base = gql.replace(/[!\[\]]/g, "");
        const ts = base === "Int" || base === "Float" ? "number" : base === "Boolean" ? "boolean" : base === "String" || base === "ID" ? "string" : base;
        return gql.includes("[") ? `${ts}[]` : ts;
      };
      const fields = body.split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith("#")).map((l) => {
        const [k, rawT] = l.split(":").map((x) => x.trim());
        const req = rawT?.endsWith("!");
        return `  ${k}${req ? "" : "?"}: ${mapType(rawT ?? "String")};`;
      });
      return { outputText: `export interface ${name} {\n${fields.join("\n")}\n}` };
    },
  }),
  interDef({
    slug: "sql-in-clause-list-formatter",
    hub: "developer",
    title: "Line List to SQL IN (...) Clause Generator",
    description: "Convert newline or comma-separated IDs/emails into a deduplicated, quoted SQL `IN (...)` clause.",
    keywords: ["sql in clause", "list to sql", "id list formatter"],
    inputLabel: "Values (one per line or comma-separated)",
    inputPlaceholder: "101\n102\n103",
    defaultInput: "user_101\nuser_102\nuser_103\nuser_102",
    options: [
      { id: "quote", label: "Quote Values", type: "checkbox", defaultValue: true },
      { id: "dedupe", label: "Deduplicate", type: "checkbox", defaultValue: true },
    ],
    process: ({ input, options }) => {
      let items = input.split(/[\r\n,]+/).map((x) => x.trim()).filter(Boolean);
      if (!items.length) return { error: "Enter at least one value." };
      if (b(options.dedupe, true)) items = [...new Set(items)];
      const formatted = items.map((x) => b(options.quote, true) ? `'${x.replace(/'/g, "''")}'` : x);
      return { outputText: `IN (${formatted.join(", ")})`, metrics: [{ label: "Unique Items", value: String(items.length) }] };
    },
  }),
  interDef({
    slug: "makefile-python-node-starter-gen",
    hub: "developer",
    title: "Makefile Automation Starter Generator",
    description: "Generate a clean Makefile with `.PHONY` targets for build, test, lint, format, and clean workflows.",
    keywords: ["makefile generator", "phony targets", "task runner"],
    inputLabel: "Project Name",
    inputPlaceholder: "my-service",
    defaultInput: "contentverse-worker",
    options: [
      { id: "lang", label: "Project Stack", type: "select", defaultValue: "node", options: [{ label: "Node.js", value: "node" }, { label: "Go", value: "go" }, { label: "Python", value: "python" }] },
    ],
    process: ({ input, options }) => {
      const name = input.trim() || "app";
      const lang = s(options.lang, "node");
      const out = lang === "go"
        ? `.PHONY: build test lint clean\n\nbuild:\n\tgo build -o bin/${name} ./...\n\ntest:\n\tgo test -v ./...\n\nlint:\n\tgo vet ./...\n\nclean:\n\trm -rf bin/`
        : lang === "python"
          ? `.PHONY: install test lint clean\n\ninstall:\n\tpip install -r requirements.txt\n\ntest:\n\tpytest -q\n\nlint:\n\truff check .\n\nclean:\n\tfind . -name "__pycache__" -delete`
          : `.PHONY: install dev build test lint\n\ninstall:\n\tnpm ci\n\ndev:\n\tnpm run dev\n\nbuild:\n\tnpm run build\n\ntest:\n\tnpm test\n\nlint:\n\tnpm run lint`;
      return { outputText: out, downloadFileName: "Makefile", downloadMime: "text/plain" };
    },
  }),
  interDef({
    slug: "ascii-hex-dump-inspector",
    hub: "developer",
    title: "Hex Dump & ASCII Byte Inspector",
    description: "Inspect any text string as a classic 16-byte-per-row hexadecimal + printable ASCII dump.",
    keywords: ["hex dump", "byte inspector", "ascii hex"],
    inputLabel: "Input Text",
    inputPlaceholder: "Hello ContentVerse!",
    defaultInput: "ContentVerse 2026 — Global Tools Platform",
    process: ({ input }) => {
      const bytes = new TextEncoder().encode(input);
      const rows: string[] = [];
      for (let i = 0; i < bytes.length; i += 16) {
        const chunk = bytes.slice(i, i + 16);
        const offset = i.toString(16).padStart(8, "0");
        const hex = Array.from(chunk, (b) => b.toString(16).padStart(2, "0")).join(" ").padEnd(47, " ");
        const ascii = Array.from(chunk, (b) => (b >= 32 && b <= 126 ? String.fromCharCode(b) : ".")).join("");
        rows.push(`${offset}  ${hex}  |${ascii}|`);
      }
      return { outputText: rows.join("\n"), metrics: [{ label: "Total Bytes", value: String(bytes.length) }] };
    },
  }),
  interDef({
    slug: "json-ndjson-jsonl-converter",
    hub: "developer",
    title: "JSON Array ↔ NDJSON (JSON Lines) Converter",
    description: "Convert between standard JSON arrays and newline-delimited NDJSON / JSONL streaming format.",
    keywords: ["json to ndjson", "jsonl converter", "json lines"],
    inputLabel: "JSON Array or NDJSON",
    inputPlaceholder: '[{"id":1},{"id":2}]',
    defaultInput: '[\n  {"id": 1, "event": "open"},\n  {"id": 2, "event": "run"}\n]',
    options: [
      { id: "dir", label: "Direction", type: "select", defaultValue: "to-ndjson", options: [{ label: "JSON Array → NDJSON", value: "to-ndjson" }, { label: "NDJSON → JSON Array", value: "to-json" }] },
    ],
    process: ({ input, options }) => {
      if (!input.trim()) return { error: "Provide JSON array or NDJSON lines." };
      try {
        if (s(options.dir) === "to-json") {
          const arr = input.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((l) => JSON.parse(l));
          return { outputText: JSON.stringify(arr, null, 2), metrics: [{ label: "Records", value: String(arr.length) }] };
        }
        const arr = JSON.parse(input);
        if (!Array.isArray(arr)) return { error: "Input must be a JSON array." };
        return { outputText: arr.map((x) => JSON.stringify(x)).join("\n"), downloadFileName: "data.jsonl", downloadMime: "application/x-ndjson" };
      } catch {
        return { error: "Invalid JSON / NDJSON input." };
      }
    },
  }),
  interDef({
    slug: "html-table-to-markdown-converter",
    hub: "developer",
    title: "HTML Table to Markdown Table Converter",
    description: "Extract `<tr>`, `<th>`, and `<td>` cells from an HTML table and convert them into a clean Markdown table.",
    keywords: ["html table to markdown", "markdown table converter"],
    inputLabel: "HTML Table Markup",
    inputPlaceholder: "<table><tr><th>Tool</th><th>Status</th></tr><tr><td>JSON</td><td>Active</td></tr></table>",
    defaultInput: "<table>\n  <tr><th>Metric</th><th>Target</th></tr>\n  <tr><td>LCP</td><td>&le; 2.5s</td></tr>\n  <tr><td>CLS</td><td>&le; 0.1</td></tr>\n</table>",
    process: ({ input }) => {
      const rows = [...input.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)].map((r) =>
        [...r[1].matchAll(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/gi)].map((c) => c[1].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim())
      ).filter((r) => r.length > 0);
      if (!rows.length) return { error: "No <tr> / <td> cells found." };
      const cols = Math.max(...rows.map((r) => r.length));
      const pad = (r: string[]) => Array.from({ length: cols }, (_, i) => r[i] ?? "");
      const header = `| ${pad(rows[0]).join(" | ")} |`;
      const sep = `| ${Array.from({ length: cols }, () => "---").join(" | ")} |`;
      const body = rows.slice(1).map((r) => `| ${pad(r).join(" | ")} |`);
      return { outputText: [header, sep, ...body].join("\n"), downloadFileName: "table.md", downloadMime: "text/markdown" };
    },
  }),
  interDef({
    slug: "csv-to-markdown-table-converter",
    hub: "developer",
    title: "CSV / TSV to Markdown Table Converter",
    description: "Convert comma-separated or tab-separated spreadsheet data into a formatted GitHub-Flavored Markdown table.",
    keywords: ["csv to markdown", "tsv to markdown table"],
    inputLabel: "CSV or TSV Data",
    inputPlaceholder: "Name,Role,City\nAarav,Engineer,Bengaluru",
    defaultInput: "Tool,Category,Mode\nSQL Formatter,Developer,Client\nGST Calc,India,Client",
    process: ({ input }) => {
      const lines = input.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      if (!lines.length) return { error: "Paste CSV or TSV rows." };
      const delim = lines[0].includes("\t") ? "\t" : ",";
      const rows = lines.map((l) => l.split(delim).map((c) => c.trim()));
      const cols = Math.max(...rows.map((r) => r.length));
      const pad = (r: string[]) => Array.from({ length: cols }, (_, i) => r[i] ?? "");
      return {
        outputText: [`| ${pad(rows[0]).join(" | ")} |`, `| ${Array.from({ length: cols }, () => "---").join(" | ")} |`, ...rows.slice(1).map((r) => `| ${pad(r).join(" | ")} |`)].join("\n"),
      };
    },
  }),
  interDef({
    slug: "conventional-commit-message-builder",
    hub: "developer",
    title: "Conventional Commits Message Builder",
    description: "Craft standardized Conventional Commits (`feat`, `fix`, `chore`, `perf`, `docs`) with scope and breaking-change footers.",
    keywords: ["conventional commits", "git commit message", "semantic release"],
    inputLabel: "Short Commit Description",
    inputPlaceholder: "add lazy-loaded per-hub tool renderer",
    defaultInput: "add per-hub lazy loading for tool packs",
    options: [
      { id: "type", label: "Commit Type", type: "select", defaultValue: "feat", options: [{ label: "feat", value: "feat" }, { label: "fix", value: "fix" }, { label: "perf", value: "perf" }, { label: "refactor", value: "refactor" }, { label: "docs", value: "docs" }, { label: "test", value: "test" }, { label: "chore", value: "chore" }] },
      { id: "scope", label: "Scope (optional)", type: "text", defaultValue: "tools" },
      { id: "breaking", label: "Breaking Change (!)", type: "checkbox", defaultValue: false },
    ],
    process: ({ input, options }) => {
      const desc = input.trim() || "update module";
      const scope = s(options.scope).trim();
      const bang = b(options.breaking) ? "!" : "";
      const header = `${s(options.type, "feat")}${scope ? `(${scope})` : ""}${bang}: ${desc}`;
      return { outputText: `git commit -m "${header.replace(/"/g, '\\"')}"` };
    },
  }),
  interDef({
    slug: "semver-bump-calculator-tool",
    hub: "developer",
    title: "Semantic Version (SemVer) Next-Release Bumper",
    description: "Compute next major, minor, patch, or prerelease version from any SemVer string.",
    keywords: ["semver bump", "next version", "semantic versioning"],
    inputLabel: "Current SemVer",
    inputPlaceholder: "2.4.1",
    defaultInput: "1.14.3",
    options: [
      { id: "bump", label: "Release Type", type: "select", defaultValue: "minor", options: [{ label: "Patch (+0.0.1)", value: "patch" }, { label: "Minor (+0.1.0)", value: "minor" }, { label: "Major (+1.0.0)", value: "major" }, { label: "Prerelease (-rc.1)", value: "rc" }] },
    ],
    process: ({ input, options }) => {
      const m = input.trim().replace(/^v/, "").match(/^(\d+)\.(\d+)\.(\d+)/);
      if (!m) return { error: "Enter a valid SemVer like 1.14.3" };
      const [maj, min, pat] = [Number(m[1]), Number(m[2]), Number(m[3])];
      const next = s(options.bump) === "major" ? `${maj + 1}.0.0` : s(options.bump) === "minor" ? `${maj}.${min + 1}.0` : s(options.bump) === "rc" ? `${maj}.${min}.${pat + 1}-rc.1` : `${maj}.${min}.${pat + 1}`;
      return { outputText: `v${next}`, metrics: [{ label: "Tag Command", value: `git tag -a v${next} -m "Release v${next}"` }] };
    },
  }),
  interDef({
    slug: "http-status-code-reference-lookup",
    hub: "developer",
    title: "HTTP Status Code Meaning & Retryability Inspector",
    description: "Look up any HTTP status code (1xx–5xx) for RFC meaning, cacheability, and client retry guidance.",
    keywords: ["http status codes", "429 502 503 504", "rest status lookup"],
    inputLabel: "HTTP Status Code",
    inputPlaceholder: "429",
    defaultInput: "429",
    process: ({ input }) => {
      const code = Number(input.trim());
      const db: Record<number, [string, string]> = {
        200: ["OK", "Request succeeded. Safe to cache if headers allow."],
        201: ["Created", "Resource created (typically POST/PUT). Include Location header."],
        204: ["No Content", "Succeeded with empty response body (DELETE/PUT)."],
        301: ["Moved Permanently", "Permanent redirect; search engines transfer link equity."],
        302: ["Found", "Temporary redirect; keep original URL indexed."],
        304: ["Not Modified", "Client cache is still valid (ETag / If-Modified-Since)."],
        400: ["Bad Request", "Malformed syntax or validation failure; do not retry unchanged."],
        401: ["Unauthorized", "Missing or invalid authentication credentials."],
        403: ["Forbidden", "Authenticated, but lacks permission for this resource."],
        404: ["Not Found", "Resource does not exist at this URI."],
        409: ["Conflict", "State conflict (e.g., duplicate key or optimistic lock mismatch)."],
        422: ["Unprocessable Content", "Valid JSON/syntax, but semantic validation failed."],
        429: ["Too Many Requests", "Rate limit exceeded. Retry with exponential backoff + Retry-After."],
        500: ["Internal Server Error", "Unhandled server exception. Safe to retry idempotent requests."],
        502: ["Bad Gateway", "Upstream server returned invalid response to proxy/LB."],
        503: ["Service Unavailable", "Server overloaded or in maintenance. Retry with backoff."],
        504: ["Gateway Timeout", "Upstream did not respond before proxy timeout."],
      };
      const hit = db[code];
      if (!hit) return { outputText: Number.isFinite(code) && code >= 100 && code <= 599 ? `HTTP ${code} (${Math.floor(code / 100)}xx class)` : "Enter a valid 3-digit HTTP status code (e.g., 200, 301, 404, 429, 503)." };
      return { outputText: `HTTP ${code} — ${hit[0]}\n${hit[1]}`, metrics: [{ label: "Retryable?", value: [429, 500, 502, 503, 504].includes(code) ? "Yes (with backoff)" : "No" }] };
    },
  }),
  interDef({
    slug: "ai-system-prompt-structurer",
    hub: "developer",
    title: "AI System Prompt & Few-Shot Template Builder",
    description: "Structure clean, deterministic LLM system prompts with role, constraints, output schema, and edge-case rules.",
    keywords: ["system prompt builder", "prompt engineering", "llm template"],
    inputLabel: "Task / Assistant Goal",
    inputPlaceholder: "Extract invoice line items into strict JSON",
    defaultInput: "Extract invoice vendor, date, GSTIN, and total amount into strict JSON.",
    options: [
      { id: "role", label: "Persona / Role", type: "text", defaultValue: "Senior Financial Data Extractor" },
      { id: "format", label: "Output Format", type: "select", defaultValue: "json", options: [{ label: "Strict JSON", value: "json" }, { label: "Markdown Table", value: "markdown" }, { label: "Concise Bullets", value: "bullets" }] },
    ],
    process: ({ input, options }) => {
      const goal = input.trim() || "Solve the user request accurately.";
      const role = s(options.role, "Helpful Domain Expert");
      const fmt = s(options.format, "json");
      const prompt = `<role>\nYou are a ${role}.\n</role>\n\n<objective>\n${goal}\n</objective>\n\n<constraints>\n- Never fabricate missing values; return null or "unknown" if absent.\n- Output format: ${fmt}.\n- Do not include markdown fences unless requested.\n</constraints>`;
      return { outputText: prompt, metrics: [{ label: "Est. Tokens", value: String(Math.ceil(prompt.length / 4)) }] };
    },
  }),
  interDef({
    slug: "unix-timestamp-epoch-batch-converter",
    hub: "developer",
    title: "Unix Epoch Timestamp & ISO-8601 Batch Converter",
    description: "Convert Unix timestamps (seconds or milliseconds) to UTC/IST ISO-8601 dates, or convert ISO dates to Unix epochs.",
    keywords: ["unix timestamp converter", "epoch to iso", "millisecond timestamp"],
    inputLabel: "Timestamps or ISO Dates (one per line)",
    inputPlaceholder: "1735200000\n2026-12-26T12:00:00Z",
    defaultInput: "1798286400\n1798286400000\n2026-12-26T12:30:00Z",
    process: ({ input }) => {
      const lines = input.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      if (!lines.length) return { error: "Enter at least one timestamp or ISO date." };
      const out = lines.map((line) => {
        if (/^\d{10,13}$/.test(line)) {
          const ms = line.length === 13 ? Number(line) : Number(line) * 1000;
          const d = new Date(ms);
          return `${line} → ${d.toISOString()} (IST: ${d.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })})`;
        }
        const d = new Date(line);
        if (Number.isNaN(d.getTime())) return `${line} → Invalid date/timestamp`;
        return `${line} → ${Math.floor(d.getTime() / 1000)} sec (${d.getTime()} ms)`;
      });
      return { outputText: out.join("\n") };
    },
  }),
  interDef({
    slug: "css-flexbox-layout-code-generator",
    hub: "developer",
    title: "CSS Flexbox Container & Alignment Code Generator",
    description: "Generate Flexbox CSS rules for direction, justify-content, align-items, wrap, and gap.",
    keywords: ["css flexbox generator", "flex alignment", "justify align"],
    inputLabel: "Gap (e.g. 16px or 1rem)",
    inputPlaceholder: "16px",
    defaultInput: "16px",
    options: [
      { id: "dir", label: "Direction", type: "select", defaultValue: "row", options: [{ label: "row", value: "row" }, { label: "column", value: "column" }] },
      { id: "justify", label: "Justify Content", type: "select", defaultValue: "space-between", options: [{ label: "flex-start", value: "flex-start" }, { label: "center", value: "center" }, { label: "space-between", value: "space-between" }, { label: "space-evenly", value: "space-evenly" }] },
      { id: "align", label: "Align Items", type: "select", defaultValue: "center", options: [{ label: "stretch", value: "stretch" }, { label: "center", value: "center" }, { label: "flex-start", value: "flex-start" }] },
    ],
    process: ({ input, options }) => {
      const gap = input.trim() || "16px";
      const css = `.flex-container {\n  display: flex;\n  flex-direction: ${s(options.dir, "row")};\n  justify-content: ${s(options.justify, "space-between")};\n  align-items: ${s(options.align, "center")};\n  flex-wrap: wrap;\n  gap: ${gap};\n}`;
      return { outputText: css, downloadFileName: "flex.css", downloadMime: "text/css" };
    },
  }),
  interDef({
    slug: "robots-txt-disallow-rule-tester",
    hub: "developer",
    title: "robots.txt Path Allow / Disallow Rule Tester",
    description: "Test whether a given URL path is allowed or blocked by a set of robots.txt Disallow/Allow rules.",
    keywords: ["robots.txt tester", "crawl disallow checker", "seo crawler rules"],
    inputLabel: "robots.txt Rules",
    inputPlaceholder: "User-agent: *\nDisallow: /admin/\nAllow: /admin/public",
    defaultInput: "User-agent: *\nDisallow: /admin/\nDisallow: /api/private/\nAllow: /api/public/",
    secondaryInputLabel: "URL Path to Test",
    secondaryInputPlaceholder: "/admin/users",
    defaultSecondaryInput: "/admin/users",
    process: ({ input, secondaryInput }) => {
      const path = secondaryInput.trim() || "/";
      const rules = input.split(/\r?\n/).map((l) => l.trim()).filter((l) => /^(Allow|Disallow):/i.test(l));
      let bestLen = -1;
      let allowed = true;
      for (const r of rules) {
        const isAllow = /^Allow:/i.test(r);
        const pat = r.replace(/^(Allow|Disallow):\s*/i, "").trim();
        if (pat && path.startsWith(pat.replace(/\*.*$/, "")) && pat.length > bestLen) {
          bestLen = pat.length;
          allowed = isAllow;
        }
      }
      return { outputText: `Path "${path}" is ${allowed ? "ALLOWED" : "DISALLOWED"} (matched rule length: ${Math.max(0, bestLen)})`, metrics: [{ label: "Crawl Status", value: allowed ? "Allowed" : "Blocked" }] };
    },
  }),
  interDef({
    slug: "json-path-value-extractor",
    hub: "developer",
    title: "JSON Path Query & Field Extractor",
    description: "Extract nested fields or array items from JSON using simple dot/bracket paths (e.g. `data.items[0].title`).",
    keywords: ["json path extractor", "query json", "nested json"],
    inputLabel: "JSON Document",
    inputPlaceholder: '{"user":{"name":"Aarav","roles":["admin","dev"]}}',
    defaultInput: '{\n  "site": "ContentVerse",\n  "metrics": { "tools": 2030, "hubs": ["dev", "finance", "india"] }\n}',
    secondaryInputLabel: "Dot Path",
    secondaryInputPlaceholder: "metrics.hubs.0",
    defaultSecondaryInput: "metrics.tools",
    process: ({ input, secondaryInput }) => {
      if (!input.trim()) return { error: "Provide JSON." };
      try {
        let cur: unknown = JSON.parse(input);
        const parts = secondaryInput.trim().replace(/\[(\d+)\]/g, ".$1").split(".").filter(Boolean);
        for (const p of parts) {
          if (cur == null || typeof cur !== "object") { cur = undefined; break; }
          cur = (cur as Record<string, unknown>)[p];
        }
        return { outputText: cur === undefined ? "undefined (path not found)" : JSON.stringify(cur, null, 2) };
      } catch {
        return { error: "Invalid JSON." };
      }
    },
  }),
  interDef({
    slug: "css-clamp-fluid-snippet-generator",
    hub: "developer",
    title: "CSS Fluid clamp() Font & Spacing Generator",
    description: "Generate exact `clamp(min, preferred, max)` CSS values for fluid responsive typography between two viewport widths.",
    keywords: ["css clamp generator", "fluid typography", "responsive font size"],
    inputLabel: "CSS Property Name",
    inputPlaceholder: "font-size",
    defaultInput: "font-size",
    options: [
      { id: "minPx", label: "Min Size (px)", type: "number", defaultValue: 18, min: 4, max: 200 },
      { id: "maxPx", label: "Max Size (px)", type: "number", defaultValue: 36, min: 4, max: 300 },
      { id: "minVw", label: "Min Viewport (px)", type: "number", defaultValue: 375, min: 200, max: 2000 },
      { id: "maxVw", label: "Max Viewport (px)", type: "number", defaultValue: 1280, min: 300, max: 3000 },
    ],
    process: ({ input, options }) => {
      const minPx = n(options.minPx, 18), maxPx = n(options.maxPx, 36);
      const minVw = n(options.minVw, 375), maxVw = Math.max(minVw + 1, n(options.maxVw, 1280));
      const slope = (maxPx - minPx) / (maxVw - minVw);
      const interceptRem = (minPx - slope * minVw) / 16;
      const vw = slope * 100;
      const prop = input.trim() || "font-size";
      return { outputText: `${prop}: clamp(${(minPx / 16).toFixed(3)}rem, ${interceptRem.toFixed(3)}rem + ${vw.toFixed(3)}vw, ${(maxPx / 16).toFixed(3)}rem);` };
    },
  }),
  interDef({
    slug: "sql-where-clause-sanitized-preview",
    hub: "developer",
    title: "SQL Parameterized Query ($1 / ?) Interpolator",
    description: "Safely preview a parameterized PostgreSQL ($1, $2) or MySQL (?) query with bound parameter values for debugging.",
    keywords: ["sql parameter bind", "postgres $1 debug", "prepared statement preview"],
    inputLabel: "Parameterized SQL",
    inputPlaceholder: "SELECT * FROM users WHERE id = $1 AND role = $2;",
    defaultInput: "SELECT id, email FROM users WHERE org_id = $1 AND status = $2 LIMIT $3;",
    secondaryInputLabel: "JSON Array of Parameters",
    secondaryInputPlaceholder: '[42, "active", 25]',
    defaultSecondaryInput: '[42, "active", 25]',
    process: ({ input, secondaryInput }) => {
      try {
        const params = JSON.parse(secondaryInput || "[]");
        if (!Array.isArray(params)) return { error: "Parameters must be a JSON array." };
        const esc = (v: unknown) => typeof v === "number" || typeof v === "boolean" ? String(v) : v === null ? "NULL" : `'${String(v).replace(/'/g, "''")}'`;
        let i = 0;
        let out = input.replace(/\$(\d+)/g, (_, idx: string) => esc(params[Number(idx) - 1] ?? null));
        out = out.replace(/\?/g, () => esc(params[i++] ?? null));
        return { outputText: out };
      } catch {
        return { error: "Parameters must be a valid JSON array." };
      }
    },
  }),
  interDef({
    slug: "svg-badge-shields-generator",
    hub: "developer",
    title: "README SVG Status Badge Generator",
    description: "Create crisp, self-hosted SVG status badges (e.g. build | passing, tools | 2000+) for GitHub READMEs and docs.",
    keywords: ["svg badge generator", "readme shield", "status badge"],
    inputLabel: "Left Label",
    inputPlaceholder: "tools",
    defaultInput: "ContentVerse",
    secondaryInputLabel: "Right Value",
    secondaryInputPlaceholder: "2000+ tools",
    defaultSecondaryInput: "2000+ tools",
    options: [
      { id: "color", label: "Right Color Hex", type: "text", defaultValue: "#10b981" },
    ],
    process: ({ input, secondaryInput, options }) => {
      const l = (input.trim() || "status").replace(/[<>&"]/g, "");
      const r = (secondaryInput.trim() || "passing").replace(/[<>&"]/g, "");
      const col = /^#[0-9a-fA-F]{3,8}$/.test(s(options.color)) ? s(options.color) : "#10b981";
      const lw = Math.max(48, l.length * 7.5 + 16);
      const rw = Math.max(48, r.length * 7.5 + 16);
      const w = Math.round(lw + rw);
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="22" role="img"><rect width="${lw}" height="22" rx="4" fill="#334155"/><rect x="${lw}" width="${rw}" height="22" rx="4" fill="${col}"/><rect x="${lw}" width="4" height="22" fill="${col}"/><text x="${lw / 2}" y="15" fill="#fff" font-family="Verdana,sans-serif" font-size="11" text-anchor="middle">${l}</text><text x="${lw + rw / 2}" y="15" fill="#fff" font-family="Verdana,sans-serif" font-size="11" font-weight="bold" text-anchor="middle">${r}</text></svg>`;
      return { outputText: svg, previewSvg: svg, downloadFileName: "badge.svg", downloadMime: "image/svg+xml" };
    },
  }),
];
