import type { InteractiveToolDef } from "../../interactive-types";
import { interDef, s } from "./helpers";

function splitWords(str: string): string[] {
  return str
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_\-./]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

const CASE_MODES: Array<{ slug: string; title: string; desc: string; fn: (words: string[]) => string }> = [
  { slug: "convert-to-camel-case-tool", title: "camelCase Variable Name Converter", desc: "Convert text, snake_case, or kebab-case lines into clean camelCase identifiers.", fn: (w) => w.map((x, i) => i === 0 ? x.toLowerCase() : x[0].toUpperCase() + x.slice(1).toLowerCase()).join("") },
  { slug: "convert-to-snake-case-tool", title: "snake_case Identifier Converter", desc: "Convert camelCase, PascalCase, or spaced phrases into lowercase snake_case.", fn: (w) => w.map((x) => x.toLowerCase()).join("_") },
  { slug: "convert-to-kebab-case-tool", title: "kebab-case URL & CSS Class Converter", desc: "Convert identifiers or titles into lowercase hyphenated kebab-case.", fn: (w) => w.map((x) => x.toLowerCase()).join("-") },
  { slug: "convert-to-pascal-case-tool", title: "PascalCase Class & Component Name Converter", desc: "Convert phrases or snake_case into UpperCamelCase / PascalCase.", fn: (w) => w.map((x) => x[0].toUpperCase() + x.slice(1).toLowerCase()).join("") },
  { slug: "convert-to-constant-screaming-case", title: "CONSTANT_CASE Environment Var Converter", desc: "Convert phrases or camelCase into UPPER_SNAKE_CASE constants.", fn: (w) => w.map((x) => x.toUpperCase()).join("_") },
  { slug: "convert-to-dot-notation-case", title: "dot.notation.case Property Converter", desc: "Convert identifiers or headings into dot.separated.lowercase keys.", fn: (w) => w.map((x) => x.toLowerCase()).join(".") },
];

const caseTools: InteractiveToolDef[] = CASE_MODES.map((m) =>
  interDef({
    slug: m.slug,
    hub: "developer",
    title: m.title,
    description: m.desc,
    keywords: [m.slug.replaceAll("-", " "), "case converter", "naming convention"],
    inputLabel: "Identifiers / Lines (one per line)",
    inputPlaceholder: "user_profile_id\nmaxRetryCount",
    defaultInput: "user_profile_id\nmaxRetryCount\nget-http-status",
    process: ({ input }) => {
      const lines = input.split(/\r?\n/);
      const out = lines.map((l) => {
        const w = splitWords(l);
        return w.length ? m.fn(w) : "";
      });
      return { outputText: out.join("\n"), metrics: [{ label: "Lines Converted", value: String(lines.filter((x) => x.trim()).length) }] };
    },
  })
);

export const global1000DevTextInter: InteractiveToolDef[] = [
  ...caseTools,
  interDef({
    slug: "levenshtein-edit-distance-calc",
    hub: "developer",
    title: "Levenshtein Edit Distance & String Similarity Checker",
    description: "Calculate exact Levenshtein edit distance and normalized % similarity between two strings.",
    keywords: ["levenshtein distance", "edit distance", "fuzzy string match"],
    inputLabel: "String A",
    inputPlaceholder: "contentverse",
    defaultInput: "contentverse",
    secondaryInputLabel: "String B",
    secondaryInputPlaceholder: "content-versa",
    defaultSecondaryInput: "content-versa",
    process: ({ input, secondaryInput }) => {
      const a = input, b = secondaryInput;
      const dp = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
      for (let i = 1; i <= a.length; i++) {
        for (let j = 1; j <= b.length; j++) {
          dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
        }
      }
      const dist = dp[a.length][b.length];
      const maxLen = Math.max(1, a.length, b.length);
      const sim = ((1 - dist / maxLen) * 100).toFixed(1);
      return { outputText: `Edit Distance: ${dist}\nSimilarity: ${sim}%`, metrics: [{ label: "Distance", value: String(dist) }, { label: "Similarity", value: `${sim}%` }] };
    },
  }),
  interDef({
    slug: "mac-address-format-normalizer",
    hub: "developer",
    title: "MAC Address Format Converter (Colon, Hyphen, Cisco Dot)",
    description: "Normalize and convert 48-bit MAC addresses across Colon (`aa:bb:cc`), Hyphen (`AA-BB-CC`), Cisco (`aabb.ccdd`), and bare hex.",
    keywords: ["mac address converter", "cisco mac format", "network mac"],
    inputLabel: "MAC Addresses (one per line)",
    inputPlaceholder: "00:1A:2B:3C:4D:5E",
    defaultInput: "00:1a:2b:3c:4d:5e\nAA-BB-CC-DD-EE-FF",
    process: ({ input }) => {
      const lines = input.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      const out = lines.map((l) => {
        const hex = l.replace(/[^0-9a-fA-F]/g, "").toUpperCase();
        if (hex.length !== 12) return `${l} -> Invalid (need 12 hex digits)`;
        const pairs = hex.match(/.{2}/g) ?? [];
        const quads = hex.match(/.{4}/g) ?? [];
        return `Colon:  ${pairs.join(":")}\nHyphen: ${pairs.join("-")}\nCisco:  ${quads.join(".").toLowerCase()}\nBare:   ${hex}`;
      });
      return { outputText: out.join("\n\n") };
    },
  }),
  interDef({
    slug: "query-string-to-json-converter",
    hub: "developer",
    title: "URL Query String ↔ JSON Object Converter",
    description: "Parse URL query parameters (`?a=1&b=hello`) into formatted JSON or serialize JSON back into a URL query string.",
    keywords: ["query string to json", "url params parser", "json to querystring"],
    inputLabel: "Query String or JSON",
    inputPlaceholder: "?page=2&sort=desc&tag=dev",
    defaultInput: "?hub=developer&category=tools&limit=50&verified=true",
    options: [
      { id: "dir", label: "Mode", type: "select", defaultValue: "qs2json", options: [{ label: "Query String → JSON", value: "qs2json" }, { label: "JSON → Query String", value: "json2qs" }] },
    ],
    process: ({ input, options }) => {
      if (s(options.dir) === "json2qs") {
        try {
          const obj = JSON.parse(input) as Record<string, unknown>;
          const p = new URLSearchParams();
          for (const [k, v] of Object.entries(obj)) p.set(k, String(v));
          return { outputText: `?${p.toString()}` };
        } catch {
          return { error: "Invalid JSON." };
        }
      }
      const raw = input.trim().replace(/^[^?]*\?/, "");
      const p = new URLSearchParams(raw);
      return { outputText: JSON.stringify(Object.fromEntries(p.entries()), null, 2) };
    },
  }),
  interDef({
    slug: "ipv4-private-public-classifier",
    hub: "developer",
    title: "IPv4 Address Scope Classifier (RFC 1918 / CGNAT / Loopback)",
    description: "Check whether an IPv4 address is Public, RFC 1918 Private, CGNAT (100.64/10), Loopback, Link-Local, or Multicast.",
    keywords: ["ipv4 rfc1918 check", "private vs public ip", "cgnat ip"],
    inputLabel: "IPv4 Addresses (one per line)",
    inputPlaceholder: "10.0.1.5\n100.64.0.1\n8.8.8.8",
    defaultInput: "192.168.1.10\n10.24.0.5\n100.64.12.1\n127.0.0.1\n8.8.8.8",
    process: ({ input }) => {
      const lines = input.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      const classify = (ip: string) => {
        const m = ip.match(/^(\d+)\.(\d+)\.(\d+)\.(\d+)$/);
        if (!m) return "Invalid IPv4";
        const [a, b, c, d] = [Number(m[1]), Number(m[2]), Number(m[3]), Number(m[4])];
        if ([a, b, c, d].some((x) => x > 255)) return "Invalid IPv4";
        if (a === 10) return "Private (RFC 1918 10.0.0.0/8)";
        if (a === 172 && b >= 16 && b <= 31) return "Private (RFC 1918 172.16.0.0/12)";
        if (a === 192 && b === 168) return "Private (RFC 1918 192.168.0.0/16)";
        if (a === 100 && b >= 64 && b <= 127) return "CGNAT (RFC 6598 100.64.0.0/10)";
        if (a === 127) return "Loopback (127.0.0.0/8)";
        if (a === 169 && b === 254) return "Link-Local (APIPA)";
        if (a >= 224 && a <= 239) return "Multicast";
        return "Public Routable IPv4";
      };
      return { outputText: lines.map((ip) => `${ip.padEnd(16)} → ${classify(ip)}`).join("\n") };
    },
  }),
  interDef({
    slug: "tcp-udp-port-service-lookup",
    hub: "developer",
    title: "Common TCP / UDP Port Number & Service Lookup",
    description: "Look up standard IANA port numbers (22, 53, 80, 443, 3306, 5432, 6379, 27017, etc.) for firewall rules.",
    keywords: ["port number lookup", "tcp udp ports", "firewall ports"],
    inputLabel: "Port Number(s)",
    inputPlaceholder: "22, 443, 5432, 6379",
    defaultInput: "22, 80, 443, 3000, 3306, 5432, 6379, 27017",
    process: ({ input }) => {
      const db: Record<number, string> = {
        21: "FTP", 22: "SSH / SFTP", 25: "SMTP", 53: "DNS", 80: "HTTP", 110: "POP3", 143: "IMAP", 443: "HTTPS / TLS",
        465: "SMTPS", 587: "SMTP Submission", 993: "IMAPS", 1433: "MS SQL Server", 3000: "Node/Next.js Dev", 3306: "MySQL / MariaDB",
        5432: "PostgreSQL", 6379: "Redis", 8080: "HTTP Alt / Proxy", 8443: "HTTPS Alt", 9090: "Prometheus", 9200: "Elasticsearch", 27017: "MongoDB",
      };
      const ports = input.split(/[\s,]+/).map(Number).filter((x) => Number.isInteger(x) && x > 0 && x <= 65535);
      if (!ports.length) return { error: "Enter valid port numbers (1–65535)." };
      return { outputText: ports.map((p) => `${String(p).padEnd(6)} → ${db[p] ?? (p < 1024 ? "Well-Known System Port" : "Registered / Ephemeral Port")}`).join("\n") };
    },
  }),
  interDef({
    slug: "strip-html-tags-plain-text",
    hub: "developer",
    title: "HTML Tag Stripper & Plain Text Extractor",
    description: "Strip all HTML tags, scripts, and styles from markup to extract clean, readable plain text.",
    keywords: ["strip html tags", "html to plain text", "clean html"],
    inputLabel: "HTML Markup",
    inputPlaceholder: "<h1>Title</h1><p>Hello <strong>world</strong>!</p>",
    defaultInput: "<article>\n  <h1>ContentVerse Guide</h1>\n  <p>Run <strong>2,000+ tools</strong> locally in your browser.</p>\n</article>",
    process: ({ input }) => {
      const clean = input
        .replace(/<script[\s\S]*?<\/script>/gi, "")
        .replace(/<style[\s\S]*?<\/style>/gi, "")
        .replace(/<\/(p|div|h[1-6]|li|tr|br)>/gi, "\n")
        .replace(/<[^>]+>/g, "")
        .replace(/\n{3,}/g, "\n\n")
        .trim();
      return { outputText: clean, metrics: [{ label: "Plain Words", value: String(clean.split(/\s+/).filter(Boolean).length) }] };
    },
  }),
  interDef({
    slug: "soundex-phonetic-code-generator",
    hub: "developer",
    title: "American Soundex Phonetic Code Generator",
    description: "Compute 4-character Soundex phonetic codes for names and words to match similar-sounding records.",
    keywords: ["soundex generator", "phonetic matching", "fuzzy name match"],
    inputLabel: "Words / Names (one per line)",
    inputPlaceholder: "Robert\nRupert\nSmith\nSmythe",
    defaultInput: "Robert\nRupert\nSmith\nSmythe\nContentVerse",
    process: ({ input }) => {
      const soundex = (word: string) => {
        const w = word.toUpperCase().replace(/[^A-Z]/g, "");
        if (!w) return "";
        const map: Record<string, string> = { B: "1", F: "1", P: "1", V: "1", C: "2", G: "2", J: "2", K: "2", Q: "2", S: "2", X: "2", Z: "2", D: "3", T: "3", L: "4", M: "5", N: "5", R: "6" };
        let res = w[0];
        let prev = map[w[0]] ?? "";
        for (let i = 1; i < w.length && res.length < 4; i++) {
          const code = map[w[i]] ?? "";
          if (code && code !== prev) res += code;
          prev = code;
        }
        return res.padEnd(4, "0");
      };
      const lines = input.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      return { outputText: lines.map((l) => `${l.padEnd(16)} → ${soundex(l)}`).join("\n") };
    },
  }),
  interDef({
    slug: "atbash-rot47-ascii-cipher",
    hub: "developer",
    title: "ROT47 & Atbash Mirror Cipher Encoder / Decoder",
    description: "Apply symmetric ROT47 (all printable ASCII 33–126) or Atbash (A↔Z) substitution cipher.",
    keywords: ["rot47 cipher", "atbash cipher", "ascii substitution"],
    inputLabel: "Input Text",
    inputPlaceholder: "Hello World 2026!",
    defaultInput: "ContentVerse-2026!",
    options: [
      { id: "alg", label: "Cipher", type: "select", defaultValue: "rot47", options: [{ label: "ROT47 (ASCII 33-126)", value: "rot47" }, { label: "Atbash (A↔Z)", value: "atbash" }] },
    ],
    process: ({ input, options }) => {
      if (s(options.alg) === "atbash") {
        const out = input.replace(/[a-zA-Z]/g, (c) => {
          const base = c <= "Z" ? 65 : 97;
          return String.fromCharCode(base + (25 - (c.charCodeAt(0) - base)));
        });
        return { outputText: out };
      }
      const out = input.replace(/[!-~]/g, (c) => String.fromCharCode(33 + ((c.charCodeAt(0) - 33 + 47) % 94)));
      return { outputText: out };
    },
  }),
  interDef({
    slug: "line-numberer-sorter-text-tool",
    hub: "developer",
    title: "Text Line Sorter, Deduplicator & Line Numberer",
    description: "Sort lines alphabetically (A–Z / Z–A) or by length, remove duplicates/blanks, and prepend line numbers.",
    keywords: ["sort lines", "line numberer", "dedupe text lines"],
    inputLabel: "Lines",
    inputPlaceholder: "zebra\napple\nmango\napple",
    defaultInput: "zebra\napple\nmango\napple\nbanana",
    options: [
      { id: "sort", label: "Sort Order", type: "select", defaultValue: "az", options: [{ label: "A → Z", value: "az" }, { label: "Z → A", value: "za" }, { label: "Shortest → Longest", value: "len" }] },
      { id: "num", label: "Add Line Numbers", type: "checkbox", defaultValue: false },
    ],
    process: ({ input, options }) => {
      let lines = [...new Set(input.split(/\r?\n/).map((l) => l.trim()).filter(Boolean))];
      if (s(options.sort) === "za") lines.sort((a, b) => b.localeCompare(a));
      else if (s(options.sort) === "len") lines.sort((a, b) => a.length - b.length);
      else lines.sort((a, b) => a.localeCompare(b));
      if (options.num) lines = lines.map((l, i) => `${i + 1}. ${l}`);
      return { outputText: lines.join("\n"), metrics: [{ label: "Unique Lines", value: String(lines.length) }] };
    },
  }),
  interDef({
    slug: "markdown-callout-github-alert-gen",
    hub: "developer",
    title: "GitHub Flavored Markdown Alert / Callout Generator",
    description: "Generate `[!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]`, and `[!CAUTION]` GFM alert blocks for READMEs.",
    keywords: ["github markdown alert", "gfm callout", "readme note block"],
    inputLabel: "Alert Message",
    inputPlaceholder: "Always run npm run build:server before deploying.",
    defaultInput: "Keep production .env permissions set to 600.",
    options: [
      { id: "kind", label: "Alert Type", type: "select", defaultValue: "IMPORTANT", options: [{ label: "NOTE", value: "NOTE" }, { label: "TIP", value: "TIP" }, { label: "IMPORTANT", value: "IMPORTANT" }, { label: "WARNING", value: "WARNING" }, { label: "CAUTION", value: "CAUTION" }] },
    ],
    process: ({ input, options }) => {
      const lines = input.split(/\r?\n/).map((l) => `> ${l}`);
      return { outputText: `> [!${s(options.kind, "IMPORTANT")}]\n${lines.join("\n")}` };
    },
  }),
];
