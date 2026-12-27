import { calcDef, interDef, numField, selField, txtField, chkField, n, s, b, fmtNum } from "../../global1000/helpers";
import type { CalcToolDef } from "../../../verse-types";
import type { InteractiveToolDef } from "../../../interactive-types";

function parseJsonSafe(raw: string): { ok: true; data: unknown } | { ok: false; error: string } {
  try {
    return { ok: true, data: JSON.parse(raw) };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Invalid JSON" };
  }
}

function tsType(val: unknown): string {
  if (val === null) return "null";
  if (Array.isArray(val)) return val.length ? `${tsType(val[0])}[]` : "unknown[]";
  if (typeof val === "object") return "Record<string, unknown>";
  return typeof val;
}

function pascal(str: string): string {
  return str.replace(/(^|[_-])([a-z])/g, (_, __, c: string) => c.toUpperCase()).replace(/[^a-zA-Z0-9]/g, "") || "Item";
}

function snake(str: string): string {
  return str.replace(/([a-z0-9])([A-Z])/g, "$1_$2").replace(/[^a-zA-Z0-9]+/g, "_").toLowerCase();
}

export const calc: CalcToolDef[] = [
  calcDef({
    slug: "css-fluid-clamp-typography-calc",
    hub: "developer",
    title: "CSS Fluid clamp() Typography Calculator",
    description: "Generate a responsive CSS clamp(min, preferred, max) expression between two viewport widths.",
    keywords: ["css clamp calculator", "fluid typography", "responsive font size"],
    fields: [
      numField("minPx", "Min Font Size (px)", 16, { min: 8, max: 120 }),
      numField("maxPx", "Max Font Size (px)", 36, { min: 8, max: 200 }),
      numField("minVw", "Min Viewport (px)", 360, { min: 200, max: 2000 }),
      numField("maxVw", "Max Viewport (px)", 1280, { min: 320, max: 3840 }),
    ],
    compute(v) {
      const minPx = Math.max(1, n(v.minPx, 16));
      const maxPx = Math.max(minPx, n(v.maxPx, 36));
      const minVw = Math.max(100, n(v.minVw, 360));
      const maxVw = Math.max(minVw + 1, n(v.maxVw, 1280));
      const slope = (maxPx - minPx) / (maxVw - minVw);
      const yAxis = -minVw * slope + minPx;
      const clampExpr = `clamp(${(minPx / 16).toFixed(3)}rem, ${(yAxis / 16).toFixed(3)}rem + ${(slope * 100).toFixed(3)}vw, ${(maxPx / 16).toFixed(3)}rem)`;
      return {
        primary: { label: "CSS clamp() Expression", value: clampExpr },
        metrics: [
          { label: "Slope (vw)", value: `${(slope * 100).toFixed(3)}vw` },
          { label: "Base Intercept", value: `${(yAxis / 16).toFixed(3)}rem` },
        ],
      };
    },
  }),
  calcDef({
    slug: "css-rem-px-em-scale-calc",
    hub: "developer",
    title: "CSS PX ↔ REM ↔ PT Converter",
    description: "Convert pixels to rem, em, and print points based on a configurable root html font-size.",
    keywords: ["px to rem converter", "rem to px", "css font unit converter"],
    fields: [
      numField("px", "Pixel Value (px)", 24, { min: 0, max: 5000 }),
      numField("rootPx", "Root html Font Size (px)", 16, { min: 8, max: 48 }),
    ],
    compute(v) {
      const px = Math.max(0, n(v.px, 24));
      const root = Math.max(1, n(v.rootPx, 16));
      return {
        primary: { label: "REM Value", value: `${fmtNum(px / root, 4)}rem` },
        metrics: [
          { label: "Print Points (pt)", value: `${fmtNum(px * 0.75, 2)}pt` },
          { label: "Root Base", value: `${root}px` },
        ],
      };
    },
  }),
  calcDef({
    slug: "css-aspect-ratio-padding-calc",
    hub: "developer",
    title: "CSS Aspect Ratio & Responsive Box Calculator",
    description: "Compute CSS aspect-ratio, legacy padding-bottom percentage, and exact pixel dimensions.",
    keywords: ["css aspect ratio calculator", "padding-bottom hack", "responsive container"],
    fields: [
      numField("w", "Ratio Width", 16, { min: 1, max: 10000 }),
      numField("h", "Ratio Height", 9, { min: 1, max: 10000 }),
      numField("containerW", "Container Width (px)", 1200, { min: 1, max: 10000 }),
    ],
    compute(v) {
      const w = Math.max(1, n(v.w, 16));
      const h = Math.max(1, n(v.h, 9));
      const cw = Math.max(1, n(v.containerW, 1200));
      return {
        primary: { label: "Legacy padding-bottom", value: `${fmtNum((h / w) * 100, 4)}%` },
        metrics: [
          { label: "CSS Property", value: `aspect-ratio: ${w} / ${h};` },
          { label: "Computed Height", value: `${fmtNum((cw * h) / w, 1)} px` },
        ],
      };
    },
  }),
  calcDef({
    slug: "semver-bump-calculator",
    hub: "developer",
    title: "Semantic Versioning (SemVer) Next Version Calculator",
    description: "Calculate the next major, minor, patch, or prerelease SemVer tag from an existing version.",
    keywords: ["semver calculator", "semantic versioning bump", "next version tag"],
    fields: [
      numField("major", "Current Major", 2, { min: 0, max: 9999 }),
      numField("minor", "Current Minor", 4, { min: 0, max: 9999 }),
      numField("patch", "Current Patch", 11, { min: 0, max: 9999 }),
      selField("bump", "Release Type", "minor", [
        { label: "Patch (bugfix)", value: "patch" },
        { label: "Minor (feature)", value: "minor" },
        { label: "Major (breaking)", value: "major" },
      ]),
    ],
    compute(v) {
      const maj = Math.max(0, Math.floor(n(v.major, 2)));
      const min = Math.max(0, Math.floor(n(v.minor, 4)));
      const pat = Math.max(0, Math.floor(n(v.patch, 11)));
      const bump = s(v.bump, "minor");
      const next =
        bump === "major" ? `${maj + 1}.0.0` : bump === "minor" ? `${maj}.${min + 1}.0` : `${maj}.${min}.${pat + 1}`;
      return {
        primary: { label: "Next SemVer", value: `v${next}` },
        metrics: [
          { label: "Current", value: `v${maj}.${min}.${pat}` },
          { label: "Caret Range", value: `^${next}` },
          { label: "Tilde Range", value: `~${next}` },
        ],
      };
    },
  }),
];

export const interactive: InteractiveToolDef[] = [
  interDef({
    slug: "json-to-kotlin-data-class",
    hub: "developer",
    title: "JSON to Kotlin Data Class Generator",
    description: "Generate Kotlin @Serializable data classes from any JSON object locally in your browser.",
    keywords: ["json to kotlin", "kotlin data class generator", "kotlinx serialization"],
    inputLabel: "Paste JSON Object",
    inputPlaceholder: '{"id": 1, "name": "ContentVerse", "active": true}',
    defaultInput: '{"id": 1, "name": "ContentVerse", "active": true}',
    options: [{ id: "root", label: "Class Name", type: "text", defaultValue: "Payload" }],
    process({ input, options }) {
      const parsed = parseJsonSafe(s(input).trim() || "{}");
      if (!parsed.ok) return { error: parsed.error };
      const obj = (Array.isArray(parsed.data) ? parsed.data[0] : parsed.data) as Record<string, unknown>;
      if (!obj || typeof obj !== "object") return { error: "Provide a JSON object." };
      const ktType = (v: unknown): string => {
        if (Array.isArray(v)) return `List<${v.length ? ktType(v[0]) : "Any"}>`;
        if (typeof v === "number") return Number.isInteger(v) ? "Long" : "Double";
        if (typeof v === "boolean") return "Boolean";
        if (typeof v === "string") return "String";
        return "Map<String, Any>";
      };
      const name = pascal(s(options.root, "Payload"));
      const fields = Object.entries(obj).map(([k, v]) => `    val ${k}: ${ktType(v)},`).join("\n");
      return { outputText: `import kotlinx.serialization.Serializable\n\n@Serializable\ndata class ${name}(\n${fields}\n)`, downloadFileName: `${name}.kt` };
    },
  }),
  interDef({
    slug: "json-to-zod-schema",
    hub: "developer",
    title: "JSON to Zod Schema Generator",
    description: "Convert a sample JSON payload into a Zod validation schema with inferred TypeScript type.",
    keywords: ["json to zod", "zod schema generator", "runtime validation typescript"],
    inputLabel: "Paste JSON Object",
    inputPlaceholder: '{"email": "user@example.com", "age": 28, "verified": true}',
    defaultInput: '{"email": "user@example.com", "age": 28, "verified": true}',
    process({ input }) {
      const parsed = parseJsonSafe(s(input).trim() || "{}");
      if (!parsed.ok) return { error: parsed.error };
      const obj = (Array.isArray(parsed.data) ? parsed.data[0] : parsed.data) as Record<string, unknown>;
      if (!obj || typeof obj !== "object") return { error: "Provide a JSON object." };
      const zMap = (v: unknown): string => {
        if (v === null) return "z.null()";
        if (Array.isArray(v)) return `z.array(${v.length ? zMap(v[0]) : "z.unknown()"})`;
        if (typeof v === "number") return "z.number()";
        if (typeof v === "boolean") return "z.boolean()";
        if (typeof v === "string") return "z.string()";
        return "z.record(z.unknown())";
      };
      const lines = Object.entries(obj).map(([k, v]) => `  ${k}: ${zMap(v)},`).join("\n");
      return { outputText: `import { z } from "zod";\n\nexport const PayloadSchema = z.object({\n${lines}\n});\nexport type Payload = z.infer<typeof PayloadSchema>;` };
    },
  }),
  interDef({
    slug: "json-to-go-struct",
    hub: "developer",
    title: "JSON to Go Struct Generator",
    description: "Convert JSON objects into idiomatic Go structs with json:\"...\" tags.",
    keywords: ["json to go struct", "golang json struct", "go struct generator"],
    inputLabel: "Paste JSON Object",
    inputPlaceholder: '{"user_id": 42, "full_name": "Aarav", "is_active": true}',
    defaultInput: '{"user_id": 42, "full_name": "Aarav", "is_active": true}',
    process({ input }) {
      const parsed = parseJsonSafe(s(input).trim() || "{}");
      if (!parsed.ok) return { error: parsed.error };
      const obj = (Array.isArray(parsed.data) ? parsed.data[0] : parsed.data) as Record<string, unknown>;
      if (!obj || typeof obj !== "object") return { error: "Provide a JSON object." };
      const goType = (v: unknown): string => {
        if (Array.isArray(v)) return v.length ? `[]${goType(v[0])}` : "[]any";
        if (typeof v === "number") return Number.isInteger(v) ? "int64" : "float64";
        if (typeof v === "boolean") return "bool";
        if (typeof v === "string") return "string";
        return "map[string]any";
      };
      const fields = Object.entries(obj)
        .map(([k, v]) => `\t${pascal(k)} ${goType(v)} \`json:"${k}"\``)
        .join("\n");
      return { outputText: `type Payload struct {\n${fields}\n}`, downloadFileName: "payload.go" };
    },
  }),
  interDef({
    slug: "json-to-csharp-record",
    hub: "developer",
    title: "JSON to C# Record & System.Text.Json Generator",
    description: "Convert a JSON object into a C# record with [JsonPropertyName] attributes.",
    keywords: ["json to csharp", "csharp record generator", "system text json"],
    inputLabel: "Paste JSON Object",
    inputPlaceholder: '{"id": 1, "title": "CSharp", "score": 9.5}',
    defaultInput: '{"id": 1, "title": "CSharp", "score": 9.5}',
    process({ input }) {
      const parsed = parseJsonSafe(s(input).trim() || "{}");
      if (!parsed.ok) return { error: parsed.error };
      const obj = (Array.isArray(parsed.data) ? parsed.data[0] : parsed.data) as Record<string, unknown>;
      if (!obj || typeof obj !== "object") return { error: "Provide a JSON object." };
      const csType = (v: unknown): string => {
        if (Array.isArray(v)) return `List<${v.length ? csType(v[0]) : "object"}>`;
        if (typeof v === "number") return Number.isInteger(v) ? "long" : "double";
        if (typeof v === "boolean") return "bool";
        if (typeof v === "string") return "string";
        return "object";
      };
      const fields = Object.entries(obj)
        .map(([k, v]) => `    [property: JsonPropertyName("${k}")] ${csType(v)} ${pascal(k)}`)
        .join(",\n");
      return { outputText: `using System.Text.Json.Serialization;\n\npublic record Payload(\n${fields}\n);` };
    },
  }),
  interDef({
    slug: "json-to-python-dataclass",
    hub: "developer",
    title: "JSON to Python Dataclass Generator",
    description: "Convert a JSON sample into a typed Python @dataclass definition.",
    keywords: ["json to python dataclass", "python typing generator", "dataclass"],
    inputLabel: "Paste JSON Object",
    inputPlaceholder: '{"id": 10, "name": "Demo", "tags": ["a"]}',
    defaultInput: '{"id": 10, "name": "Demo", "tags": ["a"]}',
    process({ input }) {
      const parsed = parseJsonSafe(s(input).trim() || "{}");
      if (!parsed.ok) return { error: parsed.error };
      const obj = (Array.isArray(parsed.data) ? parsed.data[0] : parsed.data) as Record<string, unknown>;
      if (!obj || typeof obj !== "object") return { error: "Provide a JSON object." };
      const pyType = (v: unknown): string => {
        if (Array.isArray(v)) return v.length ? `list[${pyType(v[0])}]` : "list[Any]";
        if (typeof v === "number") return Number.isInteger(v) ? "int" : "float";
        if (typeof v === "boolean") return "bool";
        if (typeof v === "string") return "str";
        return "dict[str, Any]";
      };
      const fields = Object.entries(obj).map(([k, v]) => `    ${snake(k)}: ${pyType(v)}`).join("\n");
      return { outputText: `from dataclasses import dataclass\nfrom typing import Any\n\n@dataclass\nclass Payload:\n${fields}` };
    },
  }),
  interDef({
    slug: "json-to-sql-create-table",
    hub: "developer",
    title: "JSON to SQL CREATE TABLE Generator",
    description: "Infer PostgreSQL / MySQL CREATE TABLE DDL statements from a JSON object.",
    keywords: ["json to sql table", "create table generator", "sql ddl from json"],
    inputLabel: "Paste JSON Object",
    inputPlaceholder: '{"id": 1, "email": "a@b.com", "balance": 120.5, "active": true}',
    defaultInput: '{"id": 1, "email": "a@b.com", "balance": 120.5, "active": true}',
    options: [{ id: "table", label: "Table Name", type: "text", defaultValue: "records" }],
    process({ input, options }) {
      const parsed = parseJsonSafe(s(input).trim() || "{}");
      if (!parsed.ok) return { error: parsed.error };
      const obj = (Array.isArray(parsed.data) ? parsed.data[0] : parsed.data) as Record<string, unknown>;
      if (!obj || typeof obj !== "object") return { error: "Provide a JSON object." };
      const sqlType = (v: unknown) => {
        if (typeof v === "number") return Number.isInteger(v) ? "BIGINT" : "DOUBLE PRECISION";
        if (typeof v === "boolean") return "BOOLEAN";
        if (typeof v === "object" && v !== null) return "JSONB";
        return "TEXT";
      };
      const cols = Object.entries(obj).map(([k, v]) => `  ${snake(k)} ${sqlType(v)}`).join(",\n");
      const tbl = snake(s(options.table, "records"));
      return { outputText: `CREATE TABLE ${tbl} (\n${cols}\n);`, downloadFileName: `${tbl}.sql` };
    },
  }),
  interDef({
    slug: "json-to-graphql-type",
    hub: "developer",
    title: "JSON to GraphQL Type Schema Generator",
    description: "Generate GraphQL SDL type definitions from a sample JSON object.",
    keywords: ["json to graphql", "graphql sdl generator", "graphql schema"],
    inputLabel: "Paste JSON Object",
    inputPlaceholder: '{"id": "1", "title": "Post", "views": 120, "published": true}',
    defaultInput: '{"id": "1", "title": "Post", "views": 120, "published": true}',
    process({ input }) {
      const parsed = parseJsonSafe(s(input).trim() || "{}");
      if (!parsed.ok) return { error: parsed.error };
      const obj = (Array.isArray(parsed.data) ? parsed.data[0] : parsed.data) as Record<string, unknown>;
      if (!obj || typeof obj !== "object") return { error: "Provide a JSON object." };
      const gType = (v: unknown): string => {
        if (Array.isArray(v)) return `[${v.length ? gType(v[0]) : "String"}]`;
        if (typeof v === "number") return Number.isInteger(v) ? "Int" : "Float";
        if (typeof v === "boolean") return "Boolean";
        return "String";
      };
      const fields = Object.entries(obj).map(([k, v]) => `  ${k}: ${gType(v)}`).join("\n");
      return { outputText: `type Item {\n${fields}\n}` };
    },
  }),
  interDef({
    slug: "json-to-prisma-model",
    hub: "developer",
    title: "JSON to Prisma Schema Model Generator",
    description: "Convert a JSON object into a Prisma ORM schema.prisma model block.",
    keywords: ["json to prisma", "prisma model generator", "schema.prisma"],
    inputLabel: "Paste JSON Object",
    inputPlaceholder: '{"id": 1, "slug": "demo", "active": true, "score": 9.2}',
    defaultInput: '{"id": 1, "slug": "demo", "active": true, "score": 9.2}',
    process({ input }) {
      const parsed = parseJsonSafe(s(input).trim() || "{}");
      if (!parsed.ok) return { error: parsed.error };
      const obj = (Array.isArray(parsed.data) ? parsed.data[0] : parsed.data) as Record<string, unknown>;
      if (!obj || typeof obj !== "object") return { error: "Provide a JSON object." };
      const pType = (v: unknown) => {
        if (typeof v === "number") return Number.isInteger(v) ? "Int" : "Float";
        if (typeof v === "boolean") return "Boolean";
        if (typeof v === "object" && v !== null) return "Json";
        return "String";
      };
      const fields = Object.entries(obj)
        .map(([k, v], i) => `  ${k} ${pType(v)}${i === 0 && k === "id" ? " @id @default(autoincrement())" : ""}`)
        .join("\n");
      return { outputText: `model Item {\n${fields}\n}` };
    },
  }),
  interDef({
    slug: "json-to-mongoose-schema",
    hub: "developer",
    title: "JSON to Mongoose Schema Generator",
    description: "Convert a JSON document into a MongoDB Mongoose Schema definition.",
    keywords: ["json to mongoose", "mongodb schema generator", "mongoose"],
    inputLabel: "Paste JSON Object",
    inputPlaceholder: '{"name": "Asha", "age": 29, "tags": ["dev"]}',
    defaultInput: '{"name": "Asha", "age": 29, "tags": ["dev"]}',
    process({ input }) {
      const parsed = parseJsonSafe(s(input).trim() || "{}");
      if (!parsed.ok) return { error: parsed.error };
      const obj = (Array.isArray(parsed.data) ? parsed.data[0] : parsed.data) as Record<string, unknown>;
      if (!obj || typeof obj !== "object") return { error: "Provide a JSON object." };
      const mType = (v: unknown): string => {
        if (Array.isArray(v)) return `[${v.length ? mType(v[0]) : "Schema.Types.Mixed"}]`;
        if (typeof v === "number") return "Number";
        if (typeof v === "boolean") return "Boolean";
        if (typeof v === "string") return "String";
        return "Schema.Types.Mixed";
      };
      const fields = Object.entries(obj).map(([k, v]) => `  ${k}: { type: ${mType(v)} },`).join("\n");
      return { outputText: `import { Schema, model } from "mongoose";\n\nconst itemSchema = new Schema({\n${fields}\n}, { timestamps: true });\n\nexport const ItemModel = model("Item", itemSchema);` };
    },
  }),
  interDef({
    slug: "sql-in-clause-builder",
    hub: "developer",
    title: "SQL IN (...) Clause Builder from Lines",
    description: "Convert a newline- or comma-separated list of IDs or strings into a clean SQL IN (...) clause.",
    keywords: ["sql in clause generator", "list to sql in", "sql query helper"],
    inputLabel: "Paste IDs or Strings (one per line)",
    inputPlaceholder: "usr_101\nusr_102\nusr_103",
    defaultInput: "usr_101\nusr_102\nusr_103",
    options: [
      { id: "quote", label: "Quote Values as Strings", type: "checkbox", defaultValue: true },
      { id: "dedupe", label: "Remove Duplicates", type: "checkbox", defaultValue: true },
    ],
    process({ input, options }) {
      const items = s(input).split(/[\r\n,]+/).map((x) => x.trim()).filter(Boolean);
      const list = b(options.dedupe, true) ? [...new Set(items)] : items;
      const formatted = b(options.quote, true)
        ? list.map((x) => `'${x.replace(/'/g, "''")}'`)
        : list;
      return {
        outputText: `IN (${formatted.join(", ")})`,
        metrics: [{ label: "Items Count", value: list.length, highlight: true }],
      };
    },
  }),
  interDef({
    slug: "csv-to-yaml-list-converter",
    hub: "developer",
    title: "CSV to YAML Array Converter",
    description: "Convert CSV rows with headers into a clean YAML list of key-value mappings.",
    keywords: ["csv to yaml", "yaml list generator", "csv yaml converter"],
    inputLabel: "Paste CSV",
    inputPlaceholder: "id,name,role\n1,Alice,Admin\n2,Bob,Editor",
    defaultInput: "id,name,role\n1,Alice,Admin\n2,Bob,Editor",
    process({ input }) {
      const lines = s(input).trim().split(/\r?\n/).filter(Boolean);
      if (lines.length < 2) return { outputText: "" };
      const cols = lines[0].split(",").map((c) => c.trim());
      const yaml = lines.slice(1).map((line) => {
        const vals = line.split(",").map((v) => v.trim());
        return cols.map((c, idx) => `${idx === 0 ? "- " : "  "}${c}: ${JSON.stringify(vals[idx] ?? "")}`).join("\n");
      }).join("\n");
      return { outputText: yaml, downloadFileName: "data.yaml", downloadMime: "text/yaml" };
    },
  }),
  interDef({
    slug: "tsv-to-json-converter",
    hub: "developer",
    title: "TSV (Tab-Separated) to JSON Converter",
    description: "Convert tab-separated spreadsheet/database exports into clean JSON arrays.",
    keywords: ["tsv to json", "tab separated to json", "excel paste to json"],
    inputLabel: "Paste TSV Data",
    inputPlaceholder: "id\tname\tcity\n1\tRiya\tDelhi\n2\tKabir\tMumbai",
    defaultInput: "id\tname\tcity\n1\tRiya\tDelhi\n2\tKabir\tMumbai",
    process({ input }) {
      const lines = s(input).trim().split(/\r?\n/).filter(Boolean);
      if (lines.length < 2) return { outputText: "[]" };
      const headers = lines[0].split("\t").map((h) => h.trim());
      const rows = lines.slice(1).map((line) => {
        const vals = line.split("\t");
        const obj: Record<string, string> = {};
        headers.forEach((h, i) => { obj[h] = (vals[i] ?? "").trim(); });
        return obj;
      });
      return { outputText: JSON.stringify(rows, null, 2), downloadFileName: "data.json", downloadMime: "application/json" };
    },
  }),
  interDef({
    slug: "jsonl-ndjson-validator-formatter",
    hub: "developer",
    title: "JSONL / NDJSON Validator & Array Converter",
    description: "Validate newline-delimited JSON (NDJSON/JSONL) lines and convert between JSONL and a JSON array.",
    keywords: ["jsonl validator", "ndjson to json", "newline delimited json"],
    inputLabel: "Paste JSONL Lines",
    inputPlaceholder: '{"id":1,"event":"click"}\n{"id":2,"event":"purchase"}',
    defaultInput: '{"id":1,"event":"click"}\n{"id":2,"event":"purchase"}',
    process({ input }) {
      const lines = s(input).split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      const parsed: unknown[] = [];
      for (let i = 0; i < lines.length; i++) {
        try { parsed.push(JSON.parse(lines[i])); }
        catch { return { error: `Invalid JSON on line ${i + 1}` }; }
      }
      return { outputText: JSON.stringify(parsed, null, 2), metrics: [{ label: "Valid JSONL Records", value: parsed.length, highlight: true }] };
    },
  }),
  interDef({
    slug: "csv-to-markdown-table",
    hub: "developer",
    title: "CSV to Markdown Table Generator",
    description: "Convert CSV rows into a GitHub-Flavored Markdown table with alignment.",
    keywords: ["csv to markdown table", "markdown table generator", "gfm table"],
    inputLabel: "Paste CSV",
    inputPlaceholder: "Tool,Category,Status\nJSON,Developer,Active\nEMI,Finance,Active",
    defaultInput: "Tool,Category,Status\nJSON,Developer,Active\nEMI,Finance,Active",
    process({ input }) {
      const lines = s(input).trim().split(/\r?\n/).filter(Boolean);
      if (!lines.length) return { outputText: "" };
      const rows = lines.map((l) => l.split(",").map((c) => c.trim()));
      const header = `| ${rows[0].join(" | ")} |`;
      const sep = `| ${rows[0].map(() => "---").join(" | ")} |`;
      const body = rows.slice(1).map((r) => `| ${r.join(" | ")} |`);
      return { outputText: [header, sep, ...body].join("\n"), downloadFileName: "table.md" };
    },
  }),
  interDef({
    slug: "ini-to-json-converter",
    hub: "developer",
    title: "INI Config File to JSON Converter",
    description: "Parse Windows/Linux .ini configuration files with [sections] into structured JSON.",
    keywords: ["ini to json", "config parser", "ini file converter"],
    inputLabel: "Paste INI Config",
    inputPlaceholder: "[server]\nhost=0.0.0.0\nport=8080",
    defaultInput: "[server]\nhost=0.0.0.0\nport=8080",
    process({ input }) {
      const out: Record<string, Record<string, string>> = {};
      let section = "default";
      for (const raw of s(input).split(/\r?\n/)) {
        const line = raw.trim();
        if (!line || line.startsWith(";") || line.startsWith("#")) continue;
        if (line.startsWith("[") && line.endsWith("]")) {
          section = line.slice(1, -1).trim() || "default";
          out[section] = out[section] ?? {};
        } else {
          const eq = line.indexOf("=");
          if (eq > 0) {
            out[section] = out[section] ?? {};
            out[section][line.slice(0, eq).trim()] = line.slice(eq + 1).trim();
          }
        }
      }
      return { outputText: JSON.stringify(out, null, 2), downloadFileName: "config.json" };
    },
  }),
  interDef({
    slug: "query-string-to-json-tool",
    hub: "developer",
    title: "URL Query String ↔ JSON Converter",
    description: "Parse URL query parameters into a JSON object or serialize JSON back to a query string.",
    keywords: ["query string to json", "url params parser", "urlsearchparams converter"],
    inputLabel: "URL or Query String",
    inputPlaceholder: "?utm_source=google&utm_medium=cpc&page=2",
    defaultInput: "?utm_source=google&utm_medium=cpc&page=2",
    process({ input }) {
      const raw = s(input).trim();
      if (!raw) return { outputText: "{}" };
      const qs = raw.includes("?") ? raw.slice(raw.indexOf("?") + 1) : raw;
      const params = new URLSearchParams(qs);
      const obj: Record<string, string> = {};
      params.forEach((v, k) => { obj[k] = v; });
      return { outputText: JSON.stringify(obj, null, 2), metrics: [{ label: "Parameters", value: Object.keys(obj).length, highlight: true }] };
    },
  }),
  interDef({
    slug: "package-json-dependency-sorter",
    hub: "developer",
    title: "package.json Dependency Alphabetical Sorter",
    description: "Sort dependencies and devDependencies keys alphabetically inside package.json.",
    keywords: ["sort package.json", "dependency sorter", "npm package.json cleaner"],
    inputLabel: "Paste package.json",
    inputPlaceholder: '{"dependencies":{"zod":"^3.23.0","axios":"^1.7.0"}}',
    defaultInput: '{"dependencies":{"zod":"^3.23.0","axios":"^1.7.0"}}',
    process({ input }) {
      const parsed = parseJsonSafe(s(input).trim() || "{}");
      if (!parsed.ok) return { error: parsed.error };
      const pkg = parsed.data as Record<string, unknown>;
      const sortObj = (o: Record<string, unknown>) =>
        Object.fromEntries(Object.entries(o).sort(([a], [b]) => a.localeCompare(b)));
      for (const key of ["dependencies", "devDependencies", "peerDependencies", "scripts"]) {
        if (pkg[key] && typeof pkg[key] === "object" && !Array.isArray(pkg[key])) {
          pkg[key] = sortObj(pkg[key] as Record<string, unknown>);
        }
      }
      return { outputText: JSON.stringify(pkg, null, 2), downloadFileName: "package.json" };
    },
  }),
  interDef({
    slug: "svg-to-data-uri-encoder",
    hub: "developer",
    title: "SVG to CSS Data URI & Mini-Optimizer",
    description: "Minify inline SVG whitespace and encode it as a ready-to-use CSS background-image url(...) Data URI.",
    keywords: ["svg to data uri", "svg css url", "svg minifier"],
    inputLabel: "Paste SVG Markup",
    inputPlaceholder: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#6366f1"/></svg>',
    defaultInput: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#6366f1"/></svg>',
    process({ input }) {
      const clean = s(input).trim().replace(/\s+/g, " ").replace(/>\s+</g, "><");
      if (!clean) return { outputText: "" };
      const encoded = encodeURIComponent(clean).replace(/'/g, "%27").replace(/"/g, "%22");
      return { outputText: `background-image: url("data:image/svg+xml,${encoded}");` };
    },
  }),
  interDef({
    slug: "css-grid-layout-generator",
    hub: "developer",
    title: "CSS Grid Template Generator",
    description: "Generate responsive CSS Grid container rules with repeat(), minmax(), and gap properties.",
    keywords: ["css grid generator", "grid-template-columns", "responsive css grid"],
    inputLabel: "Columns Count",
    inputPlaceholder: "3",
    defaultInput: "3",
    options: [
      { id: "gap", label: "Gap (px)", type: "number", defaultValue: 16 },
      { id: "minW", label: "Min Card Width (px, 0=fixed)", type: "number", defaultValue: 260 },
    ],
    process({ input, options }) {
      const cols = Math.max(1, Math.min(24, parseInt(s(input, "3"), 10) || 3));
      const gap = Math.max(0, n(options.gap, 16));
      const minW = Math.max(0, n(options.minW, 260));
      const tpl = minW > 0 ? `repeat(auto-fit, minmax(${minW}px, 1fr))` : `repeat(${cols}, minmax(0, 1fr))`;
      return { outputText: `.grid-container {\n  display: grid;\n  grid-template-columns: ${tpl};\n  gap: ${gap}px;\n}` };
    },
  }),
  interDef({
    slug: "css-box-shadow-generator",
    hub: "developer",
    title: "CSS Box Shadow Generator",
    description: "Build smooth multi-layer or single-layer CSS box-shadow rules with offset, blur, spread, and opacity.",
    keywords: ["css box shadow generator", "drop shadow css", "ui shadow"],
    inputLabel: "Shadow Color (R, G, B)",
    inputPlaceholder: "15, 23, 42",
    defaultInput: "15, 23, 42",
    options: [
      { id: "x", label: "X Offset (px)", type: "number", defaultValue: 0 },
      { id: "y", label: "Y Offset (px)", type: "number", defaultValue: 12 },
      { id: "blur", label: "Blur (px)", type: "number", defaultValue: 28 },
      { id: "spread", label: "Spread (px)", type: "number", defaultValue: -6 },
      { id: "alpha", label: "Opacity (0-1)", type: "number", defaultValue: 0.18 },
    ],
    process({ input, options }) {
      const rgb = s(input, "15, 23, 42").trim() || "15, 23, 42";
      const val = `${n(options.x, 0)}px ${n(options.y, 12)}px ${Math.max(0, n(options.blur, 28))}px ${n(options.spread, -6)}px rgba(${rgb}, ${Math.min(1, Math.max(0, n(options.alpha, 0.18)))})`;
      return { outputText: `box-shadow: ${val};` };
    },
  }),
  interDef({
    slug: "base32-encoder-decoder",
    hub: "developer",
    title: "Base32 Encoder & Decoder (RFC 4648)",
    description: "Encode text to RFC 4648 Base32 or decode Base32 strings (useful for TOTP/2FA secrets).",
    keywords: ["base32 encoder", "base32 decoder", "rfc 4648 base32"],
    inputLabel: "Input Text or Base32",
    inputPlaceholder: "ContentVerse",
    defaultInput: "ContentVerse",
    options: [{ id: "mode", label: "Mode", type: "select", defaultValue: "encode", options: [{ label: "Encode → Base32", value: "encode" }, { label: "Decode → Text", value: "decode" }] }],
    process({ input, options }) {
      const alpha = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
      const raw = s(input);
      if (!raw) return { outputText: "" };
      if (s(options.mode) === "decode") {
        const clean = raw.toUpperCase().replace(/=+$/, "").replace(/\s+/g, "");
        let bits = "", out = "";
        for (const ch of clean) {
          const idx = alpha.indexOf(ch);
          if (idx === -1) return { error: `Invalid Base32 char: ${ch}` };
          bits += idx.toString(2).padStart(5, "0");
        }
        for (let i = 0; i + 8 <= bits.length; i += 8) out += String.fromCharCode(parseInt(bits.slice(i, i + 8), 2));
        return { outputText: out };
      }
      let bits = "", res = "";
      for (let i = 0; i < raw.length; i++) bits += raw.charCodeAt(i).toString(2).padStart(8, "0");
      while (bits.length % 5 !== 0) bits += "0";
      for (let i = 0; i < bits.length; i += 5) res += alpha[parseInt(bits.slice(i, i + 5), 2)];
      while (res.length % 8 !== 0) res += "=";
      return { outputText: res };
    },
  }),
  interDef({
    slug: "hex-utf8-text-converter",
    hub: "developer",
    title: "Hexadecimal ↔ UTF-8 Text Converter",
    description: "Convert UTF-8 strings to space-separated hexadecimal bytes or decode hex back to readable text.",
    keywords: ["hex to text", "text to hex", "utf8 hex converter"],
    inputLabel: "Text or Hex Bytes",
    inputPlaceholder: "Hello World",
    defaultInput: "Hello World",
    options: [{ id: "mode", label: "Mode", type: "select", defaultValue: "toHex", options: [{ label: "Text → Hex", value: "toHex" }, { label: "Hex → Text", value: "toText" }] }],
    process({ input, options }) {
      const raw = s(input);
      if (!raw) return { outputText: "" };
      if (s(options.mode) === "toText") {
        const bytes = raw.trim().replace(/^0x/i, "").replace(/[^0-9a-fA-F]/g, "");
        if (bytes.length % 2 !== 0) return { error: "Hex string must have an even number of digits." };
        const arr = new Uint8Array(bytes.length / 2);
        for (let i = 0; i < arr.length; i++) arr[i] = parseInt(bytes.slice(i * 2, i * 2 + 2), 16);
        return { outputText: new TextDecoder().decode(arr) };
      }
      const bytes = new TextEncoder().encode(raw);
      return { outputText: Array.from(bytes).map((b) => b.toString(16).padStart(2, "0")).join(" ") };
    },
  }),
  interDef({
    slug: "binary-ascii-text-converter",
    hub: "developer",
    title: "Binary (8-bit) ↔ Text Converter",
    description: "Convert ASCII/UTF-8 text to 8-bit binary bytes or decode binary strings back to text.",
    keywords: ["binary to text", "text to binary", "8 bit binary converter"],
    inputLabel: "Text or Binary",
    inputPlaceholder: "Hi!",
    defaultInput: "Hi!",
    options: [{ id: "mode", label: "Mode", type: "select", defaultValue: "toBin", options: [{ label: "Text → Binary", value: "toBin" }, { label: "Binary → Text", value: "toText" }] }],
    process({ input, options }) {
      const raw = s(input);
      if (!raw) return { outputText: "" };
      if (s(options.mode) === "toText") {
        const chunks = raw.trim().split(/\s+/);
        if (chunks.some((c) => !/^[01]{1,8}$/.test(c))) return { error: "Provide space-separated 8-bit binary groups." };
        return { outputText: chunks.map((c) => String.fromCharCode(parseInt(c, 2))).join("") };
      }
      return { outputText: Array.from(raw).map((c) => c.charCodeAt(0).toString(2).padStart(8, "0")).join(" ") };
    },
  }),
  interDef({
    slug: "morse-code-translator-tool",
    hub: "developer",
    title: "Morse Code ↔ Text Translator",
    description: "Encode English text and digits into International Morse Code or decode dots and dashes back to text.",
    keywords: ["morse code translator", "text to morse", "morse decoder"],
    inputLabel: "Text or Morse (space-separated letters, / for words)",
    inputPlaceholder: "SOS HELP",
    defaultInput: "SOS HELP",
    options: [{ id: "mode", label: "Mode", type: "select", defaultValue: "encode", options: [{ label: "Text → Morse", value: "encode" }, { label: "Morse → Text", value: "decode" }] }],
    process({ input, options }) {
      const map: Record<string, string> = {
        A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.", G: "--.", H: "....", I: "..", J: ".---",
        K: "-.-", L: ".-..", M: "--", N: "-.", O: "---", P: ".--.", Q: "--.-", R: ".-.", S: "...", T: "-",
        U: "..-", V: "...-", W: ".--", X: "-..-", Y: "-.--", Z: "--..",
        "0": "-----", "1": ".----", "2": "..---", "3": "...--", "4": "....-", "5": ".....", "6": "-....", "7": "--...", "8": "---..", "9": "----.",
      };
      const rev = Object.fromEntries(Object.entries(map).map(([k, v]) => [v, k]));
      const raw = s(input).trim();
      if (!raw) return { outputText: "" };
      if (s(options.mode) === "decode") {
        return { outputText: raw.split("/").map((w) => w.trim().split(/\s+/).map((c) => rev[c] ?? "?").join("")).join(" ") };
      }
      return { outputText: raw.toUpperCase().split(/\s+/).map((w) => Array.from(w).map((c) => map[c] ?? "").filter(Boolean).join(" ")).join(" / ") };
    },
  }),
  interDef({
    slug: "caesar-rot13-cipher-tool",
    hub: "developer",
    title: "ROT13 & Caesar Cipher Encoder/Decoder",
    description: "Shift alphabetic characters by ROT13 or any custom Caesar shift (1–25) locally.",
    keywords: ["rot13 decoder", "caesar cipher tool", "shift cipher"],
    inputLabel: "Text",
    inputPlaceholder: "Hello ContentVerse",
    defaultInput: "Hello ContentVerse",
    options: [{ id: "shift", label: "Shift (13 = ROT13)", type: "number", defaultValue: 13 }],
    process({ input, options }) {
      const k = ((Math.round(n(options.shift, 13)) % 26) + 26) % 26;
      const out = s(input).replace(/[a-zA-Z]/g, (c) => {
        const base = c <= "Z" ? 65 : 97;
        return String.fromCharCode(((c.charCodeAt(0) - base + k) % 26) + base);
      });
      return { outputText: out };
    },
  }),
  interDef({
    slug: "unicode-escape-unescape-tool",
    hub: "developer",
    title: "Unicode \\uXXXX Escape & Unescape Tool",
    description: "Convert non-ASCII characters (Hindi, Emoji, Symbols) to \\uXXXX JavaScript/JSON escape sequences or unescape them.",
    keywords: ["unicode escape", "js unicode unescape", "utf16 escape"],
    inputLabel: "Input Text",
    inputPlaceholder: "नमस्ते 🚀",
    defaultInput: "नमस्ते 🚀",
    options: [{ id: "mode", label: "Mode", type: "select", defaultValue: "escape", options: [{ label: "Escape → \\uXXXX", value: "escape" }, { label: "Unescape → Text", value: "unescape" }] }],
    process({ input, options }) {
      const raw = s(input);
      if (!raw) return { outputText: "" };
      if (s(options.mode) === "unescape") {
        return {
          outputText: raw.replace(/\\u\{([0-9a-fA-F]+)\}|\\u([0-9a-fA-F]{4})/g, (_, brace, four) =>
            String.fromCodePoint(parseInt(brace || four, 16))
          ),
        };
      }
      return {
        outputText: Array.from(raw)
          .map((ch) => {
            const cp = ch.codePointAt(0) ?? 0;
            if (cp < 128) return ch;
            return cp > 0xffff ? `\\u{${cp.toString(16)}}` : `\\u${cp.toString(16).padStart(4, "0")}`;
          })
          .join(""),
      };
    },
  }),
  interDef({
    slug: "regex-entity-extractor-tool",
    hub: "developer",
    title: "Bulk Email, URL, IPv4 & UUID Extractor",
    description: "Extract all unique emails, URLs, IPv4 addresses, or UUIDs from logs and raw text in one click.",
    keywords: ["extract emails from text", "extract urls", "log ip extractor"],
    inputLabel: "Paste Raw Text / Logs",
    inputPlaceholder: "Contact admin@example.com or visit https://contentverse.co.in from 192.168.1.1",
    defaultInput: "Contact admin@example.com or visit https://contentverse.co.in from 192.168.1.1",
    options: [
      {
        id: "kind",
        label: "Extract Type",
        type: "select",
        defaultValue: "email",
        options: [
          { label: "Emails", value: "email" },
          { label: "URLs", value: "url" },
          { label: "IPv4 Addresses", value: "ip" },
          { label: "UUIDs", value: "uuid" },
        ],
      },
    ],
    process({ input, options }) {
      const patterns: Record<string, RegExp> = {
        email: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,
        url: /https?:\/\/[^\s"'<>]+/g,
        ip: /\b(?:25[0-5]|2[0-4]\d|1?\d?\d)(?:\.(?:25[0-5]|2[0-4]\d|1?\d?\d)){3}\b/g,
        uuid: /\b[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\b/gi,
      };
      const matches = [...new Set(s(input).match(patterns[s(options.kind, "email")] ?? patterns.email) ?? [])];
      return { outputText: matches.join("\n"), metrics: [{ label: "Unique Matches", value: matches.length, highlight: true }] };
    },
  }),
  interDef({
    slug: "ulid-sortable-id-generator",
    hub: "developer",
    title: "Time-Sortable ULID-Style ID Generator",
    description: "Generate Crockford Base32 time-sortable 26-character ULID identifiers in bulk.",
    keywords: ["ulid generator", "sortable unique id", "database primary key generator"],
    inputLabel: "Number of IDs to Generate (1-100)",
    inputPlaceholder: "10",
    defaultInput: "10",
    process({ input }) {
      const count = Math.min(100, Math.max(1, parseInt(s(input, "10"), 10) || 10));
      const enc = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
      const ids: string[] = [];
      let now = Date.now();
      for (let i = 0; i < count; i++) {
        let t = now + i;
        let timePart = "";
        for (let j = 0; j < 10; j++) {
          timePart = enc[t % 32] + timePart;
          t = Math.floor(t / 32);
        }
        let randPart = "";
        for (let j = 0; j < 16; j++) randPart += enc[Math.floor(Math.random() * 32)];
        ids.push(timePart + randPart);
      }
      return { outputText: ids.join("\n"), metrics: [{ label: "Generated IDs", value: ids.length, highlight: true }] };
    },
  }),
  interDef({
    slug: "markdown-table-to-csv-converter",
    hub: "developer",
    title: "Markdown Pipe Table to CSV Converter",
    description: "Extract data from a GitHub-Flavored Markdown table and export it as clean CSV.",
    keywords: ["markdown table to csv", "md table extractor", "gfm to csv"],
    inputLabel: "Paste Markdown Table",
    inputPlaceholder: "| Name | Score |\n| --- | --- |\n| Asha | 95 |",
    defaultInput: "| Name | Score |\n| --- | --- |\n| Asha | 95 |",
    process({ input }) {
      const lines = s(input).split(/\r?\n/).map((l) => l.trim()).filter((l) => l.includes("|"));
      const csvRows = lines
        .filter((l) => !/^\|?[\s:-]+\|[\s|:-]*$/.test(l))
        .map((l) =>
          l.replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => {
            const t = c.trim();
            return t.includes(",") ? `"${t.replace(/"/g, '""')}"` : t;
          }).join(",")
        );
      return { outputText: csvRows.join("\n"), downloadFileName: "table.csv", downloadMime: "text/csv" };
    },
  }),
  interDef({
    slug: "ascii-code-table-inspector",
    hub: "developer",
    title: "String Character Code & ASCII/UTF-16 Inspector",
    description: "Inspect decimal, hexadecimal, and binary character codes for every character in a string.",
    keywords: ["ascii code inspector", "charcodeat tool", "string byte inspector"],
    inputLabel: "Input String",
    inputPlaceholder: "ABC 123",
    defaultInput: "ABC 123",
    process({ input }) {
      const chars = Array.from(s(input)).slice(0, 128);
      const lines = chars.map((c, idx) => {
        const cp = c.codePointAt(0) ?? 0;
        return `[${idx}] ${JSON.stringify(c)}  dec=${cp}  hex=0x${cp.toString(16).toUpperCase()}  bin=${cp.toString(2).padStart(8, "0")}`;
      });
      return { outputText: lines.join("\n"), metrics: [{ label: "Characters", value: chars.length, highlight: true }] };
    },
  }),
];
