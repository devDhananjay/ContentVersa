import { interDef, selField, txtField, s } from "../../global1000/helpers";
import type { InteractiveToolDef } from "../../../interactive-types";

export const interactive: InteractiveToolDef[] = [
  interDef({
    slug: "json-to-swift-codable-struct-gen",
    hub: "developer",
    title: "JSON to Swift Codable Struct Generator",
    description: "Convert JSON objects into Swift `struct : Codable` models for iOS/macOS apps.",
    keywords: ["json to swift codable", "ios model generator", "swift struct"],
    inputLabel: "Sample JSON Object",
    inputPlaceholder: '{"id":1,"title":"App","rating":4.9,"active":true}',
    defaultInput: '{\n  "id": 1,\n  "title": "ContentVerse",\n  "rating": 4.9,\n  "active": true\n}',
    options: [txtField("name", "Struct Name", "Payload", "Payload")],
    process({ input, options }) {
      let data: unknown;
      try { data = JSON.parse(s(input)); } catch { return { error: "Invalid JSON input." }; }
      if (!data || typeof data !== "object" || Array.isArray(data)) return { error: "Top-level JSON must be an object." };
      const swType = (v: unknown) => (typeof v === "boolean" ? "Bool" : typeof v === "number" ? (Number.isInteger(v) ? "Int" : "Double") : "String");
      const name = s(options.name, "Payload").replace(/[^a-zA-Z0-9_]/g, "") || "Payload";
      const props = Object.entries(data as Record<string, unknown>).map(([k, v]) => `    let ${k}: ${swType(v)}`);
      return { outputText: `struct ${name}: Codable {\n${props.join("\n")}\n}`, downloadFileName: `${name}.swift`, downloadMime: "text/plain" };
    },
  }),
  interDef({
    slug: "json-to-php-array-converter",
    hub: "developer",
    title: "JSON to PHP Associative Array Converter",
    description: "Convert JSON payloads into clean PHP `['key' => 'value']` short-syntax arrays.",
    keywords: ["json to php array", "php associative array", "laravel config"],
    inputLabel: "JSON Input",
    inputPlaceholder: '{"name":"ContentVerse","active":true,"port":3000}',
    defaultInput: '{\n  "app": "ContentVerse",\n  "debug": false,\n  "ports": [80, 443]\n}',
    process({ input }) {
      let data: unknown;
      try { data = JSON.parse(s(input)); } catch { return { error: "Invalid JSON input." }; }
      const toPhp = (v: unknown, ind = "  "): string => {
        if (v === null) return "null";
        if (typeof v === "boolean" || typeof v === "number") return String(v);
        if (typeof v === "string") return `'${v.replace(/\\/g, "\\\\").replace(/'/g, "\\'")}'`;
        if (Array.isArray(v)) return `[${v.map((x) => toPhp(x, ind)).join(", ")}]`;
        const entries = Object.entries(v as Record<string, unknown>);
        return `[\n${entries.map(([k, val]) => `${ind}'${k}' => ${toPhp(val, ind + "  ")}`).join(",\n")}\n${ind.slice(2)}]`;
      };
      return { outputText: `<?php\n\nreturn ${toPhp(data)};`, downloadFileName: "config.php", downloadMime: "text/x-php" };
    },
  }),
  interDef({
    slug: "csv-column-extractor-tool",
    hub: "developer",
    title: "CSV Column Extractor (Select Column by Index)",
    description: "Extract a single column (0-indexed) from comma-separated CSV rows as a clean list.",
    keywords: ["extract csv column", "csv parser", "column splitter"],
    inputLabel: "CSV Data",
    inputPlaceholder: "id,email,plan\n1,a@b.com,pro\n2,c@d.com,free",
    defaultInput: "id,email,plan\n1,alice@example.com,pro\n2,bob@example.com,free\n3,cara@example.com,pro",
    options: [txtField("colIdx", "Column Index (0 = First)", "1", "1")],
    process({ input, options }) {
      const lines = s(input).trim().split(/\r?\n/).filter(Boolean);
      if (!lines.length) return { error: "Paste CSV rows." };
      const idx = Math.max(0, parseInt(s(options.colIdx, "1"), 10) || 0);
      const out = lines.map((l) => (l.split(",")[idx] ?? "").trim());
      return { outputText: out.join("\n"), metrics: [{ label: "Rows Extracted", value: String(out.length) }] };
    },
  }),
  interDef({
    slug: "svg-comment-metadata-optimizer",
    hub: "developer",
    title: "SVG Markup Optimizer (Strip Metadata & Comments)",
    description: "Shrink `<svg>` icon markup by removing XML declarations, comments, `<metadata>`, and redundant whitespace.",
    keywords: ["svg optimizer", "minify svg", "clean svg icon"],
    inputLabel: "SVG Markup",
    inputPlaceholder: '<!-- Generator: Illustrator -->\n<svg xmlns="http://www.w3.org/2000/svg">...</svg>',
    defaultInput: '<?xml version="1.0"?>\n<!-- Exported Icon -->\n<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">\n  <metadata>Author</metadata>\n  <circle cx="12" cy="12" r="10" />\n</svg>',
    process({ input }) {
      const raw = s(input);
      if (!raw.includes("<svg")) return { error: "Paste valid <svg> markup." };
      const opt = raw
        .replace(/<\?xml[\s\S]*?\?>/gi, "")
        .replace(/<!--[\s\S]*?-->/g, "")
        .replace(/<metadata[\s\S]*?<\/metadata>/gi, "")
        .replace(/>\s+</g, "><")
        .replace(/\s{2,}/g, " ")
        .trim();
      const pct = raw.length > 0 ? Math.round(((raw.length - opt.length) / raw.length) * 100) : 0;
      return { outputText: opt, metrics: [{ label: "Size Saved", value: `${pct}%` }], downloadFileName: "optimized.svg", downloadMime: "image/svg+xml" };
    },
  }),
  interDef({
    slug: "html-comment-stripper-tool",
    hub: "developer",
    title: "HTML Comment (`<!-- ... -->`) Stripper",
    description: "Remove all HTML/XML comments from templates and clean up blank lines.",
    keywords: ["remove html comments", "strip html comments", "clean template"],
    inputLabel: "HTML / XML Input",
    inputPlaceholder: "<!-- header -->\n<header>Hi</header>",
    defaultInput: "<!-- Top Nav -->\n<nav>Home</nav>\n<!-- TODO: remove -->\n<main>Content</main>",
    process({ input }) {
      const raw = s(input);
      if (!raw.trim()) return { error: "Paste HTML markup." };
      return { outputText: raw.replace(/<!--[\s\S]*?-->/g, "").replace(/\n\s*\n+/g, "\n").trim() };
    },
  }),
  interDef({
    slug: "ipv4-cidr-usable-host-range-calc",
    hub: "developer",
    title: "IPv4 CIDR Subnet Mask, Broadcast & Usable Host Range",
    description: "Calculate network address, broadcast address, subnet mask, and usable host count from CIDR (e.g. `192.168.1.0/24`).",
    keywords: ["cidr calculator", "ipv4 subnet mask", "usable hosts range"],
    inputLabel: "IPv4 CIDR (e.g. 192.168.1.0/24)",
    inputPlaceholder: "192.168.1.0/24",
    defaultInput: "192.168.10.0/24",
    process({ input }) {
      const m = s(input).trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\/(\d{1,2})$/);
      if (!m) return { error: "Enter CIDR like 192.168.10.0/24." };
      const oct = [Number(m[1]), Number(m[2]), Number(m[3]), Number(m[4])];
      const prefix = Number(m[5]);
      if (oct.some((o) => o > 255) || prefix < 0 || prefix > 32) return { error: "Invalid IPv4 octet or prefix (0–32)." };
      const ipInt = ((oct[0] << 24) >>> 0) + (oct[1] << 16) + (oct[2] << 8) + oct[3];
      const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
      const net = (ipInt & mask) >>> 0;
      const bcast = (net | (~mask >>> 0)) >>> 0;
      const fmtIp = (x: number) => `${(x >>> 24) & 255}.${(x >>> 16) & 255}.${(x >>> 8) & 255}.${x & 255}`;
      const usable = prefix >= 31 ? (prefix === 32 ? 1 : 2) : Math.pow(2, 32 - prefix) - 2;
      return {
        outputText: `Network:   ${fmtIp(net)}\nBroadcast: ${fmtIp(bcast)}\nNetmask:   ${fmtIp(mask)}\nFirst IP:  ${fmtIp(prefix >= 31 ? net : net + 1)}\nLast IP:   ${fmtIp(prefix >= 31 ? bcast : bcast - 1)}`,
        metrics: [{ label: "Usable Hosts", value: String(usable) }],
      };
    },
  }),
  interDef({
    slug: "dockerignore-stack-generator",
    hub: "developer",
    title: ".dockerignore Template Generator (Node, Python, Go)",
    description: "Generate a lean `.dockerignore` file to prevent `node_modules`, `.git`, and `.env` from bloating Docker images.",
    keywords: ["dockerignore generator", "docker build optimization", "devops"],
    inputLabel: "Extra Ignore Patterns (one per line)",
    inputPlaceholder: "coverage/\n*.log",
    defaultInput: "coverage/\n*.log\nREADME.md",
    options: [selField("stack", "Project Stack", "node", [{ label: "Node.js / Next.js", value: "node" }, { label: "Python", value: "python" }, { label: "Go", value: "go" }])],
    process({ input, options }) {
      const base = [".git", ".gitignore", ".env", ".env.*", "Dockerfile", "docker-compose*.yml"];
      const st = s(options.stack, "node");
      const extraStack = st === "python" ? [".venv", "__pycache__", "*.pyc"] : st === "go" ? ["bin/", "tmp/"] : ["node_modules", ".next", "dist"];
      const user = s(input).split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      return { outputText: [...new Set([...base, ...extraStack, ...user])].join("\n"), downloadFileName: ".dockerignore", downloadMime: "text/plain" };
    },
  }),
  interDef({
    slug: "jsonld-article-schema-generator",
    hub: "developer",
    title: "JSON-LD Article / BlogPosting Schema Generator",
    description: "Generate Google-compliant Schema.org `Article` JSON-LD structured data for blog posts and news articles.",
    keywords: ["json ld article", "blogposting schema", "news seo"],
    inputLabel: "Article Headline",
    inputPlaceholder: "How to Optimize Core Web Vitals in Next.js",
    defaultInput: "How to Optimize Core Web Vitals in Next.js",
    options: [
      txtField("author", "Author Name", "ContentVerse Editorial", "Author Name"),
      txtField("url", "Article URL", "https://contentverse.co.in/articles/cwv", "https://example.com/post"),
    ],
    process({ input, options }) {
      const obj = {
        "@context": "https://schema.org",
        "@type": "Article",
        headline: s(input, "Article Title").trim(),
        author: { "@type": "Person", name: s(options.author, "Author").trim() },
        datePublished: new Date().toISOString().slice(0, 10),
        mainEntityOfPage: s(options.url, "https://example.com").trim(),
      };
      return { outputText: `<script type="application/ld+json">\n${JSON.stringify(obj, null, 2)}\n</script>` };
    },
  }),
  interDef({
    slug: "camelcase-snake-to-title-humanizer",
    hub: "developer",
    title: "camelCase & snake_case to Human Title Case Converter",
    description: "Convert programming identifiers (`userAccountBalance`, `max_retry_count`) into readable Title Case labels.",
    keywords: ["camelCase to title case", "snake case humanize", "ui label formatter"],
    inputLabel: "Code Identifiers (one per line)",
    inputPlaceholder: "userProfileUrl\nmax_retry_attempts",
    defaultInput: "userProfileUrl\nmax_retry_attempts\nisEmailVerified",
    process({ input }) {
      const lines = s(input).split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      if (!lines.length) return { error: "Enter at least one identifier." };
      const out = lines.map((l) =>
        l
          .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
          .replace(/[_\-]+/g, " ")
          .trim()
          .replace(/\b\w/g, (c) => c.toUpperCase())
      );
      return { outputText: out.join("\n") };
    },
  }),
  interDef({
    slug: "crc32-adler32-checksum-tool",
    hub: "developer",
    title: "CRC32 & Adler-32 Checksum Calculator",
    description: "Compute standard IEEE 802.3 CRC32 and Adler-32 hex checksums for any pasted text or payload.",
    keywords: ["crc32 calculator", "adler32 checksum", "data integrity"],
    inputLabel: "Text Payload",
    inputPlaceholder: "ContentVerse",
    defaultInput: "ContentVerse",
    process({ input }) {
      const buf = Buffer.from(s(input), "utf8");
      let crc = 0xffffffff;
      for (const byte of buf) {
        crc ^= byte;
        for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
      }
      crc = (crc ^ 0xffffffff) >>> 0;
      let a = 1, b = 0;
      for (const byte of buf) {
        a = (a + byte) % 65521;
        b = (b + a) % 65521;
      }
      const adler = ((b << 16) | a) >>> 0;
      return {
        outputText: `CRC32:    0x${crc.toString(16).padStart(8, "0").toUpperCase()}\nAdler-32: 0x${adler.toString(16).padStart(8, "0").toUpperCase()}`,
        metrics: [{ label: "Bytes", value: String(buf.length) }],
      };
    },
  }),
];
