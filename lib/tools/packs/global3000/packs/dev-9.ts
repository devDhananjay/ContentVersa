import { interDef, selField, s } from "../../global1000/helpers";
import type { InteractiveToolDef } from "../../../interactive-types";

export const interactive: InteractiveToolDef[] = [
  interDef({
    slug: "base64url-jwt-pkce-codec",
    hub: "developer",
    title: "Base64URL Encoder & Decoder (JWT / PKCE Safe)",
    description: "Encode or decode RFC 4648 URL-safe Base64URL strings (using `-` and `_` without `=` padding).",
    keywords: ["base64url encode decode", "jwt pkce", "url safe base64"],
    inputLabel: "UTF-8 Text or Base64URL String",
    inputPlaceholder: "hello-world?token=123",
    defaultInput: '{"sub":"1234567890","name":"ContentVerse","admin":true}',
    options: [selField("mode", "Action", "encode", [{ label: "Encode to Base64URL", value: "encode" }, { label: "Decode Base64URL", value: "decode" }])],
    process({ input, options }) {
      const t = s(input);
      if (!t.trim()) return { error: "Enter text or Base64URL string." };
      if (s(options.mode, "encode") === "decode") {
        try {
          const b64 = t.trim().replace(/-/g, "+").replace(/_/g, "/");
          return { outputText: Buffer.from(b64, "base64").toString("utf8") };
        } catch {
          return { error: "Invalid Base64URL input." };
        }
      }
      return { outputText: Buffer.from(t, "utf8").toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "") };
    },
  }),
  interDef({
    slug: "binary-8bit-ascii-converter",
    hub: "developer",
    title: "Binary (8-Bit) to Text & Text to Binary Converter",
    description: "Convert ASCII/UTF-8 text into 8-bit binary octets or decode binary bits back to plain text.",
    keywords: ["binary to text", "text to binary", "8 bit binary"],
    inputLabel: "Text or Binary Octets",
    inputPlaceholder: "01001000 01101001",
    defaultInput: "Hello",
    options: [selField("mode", "Direction", "toBin", [{ label: "Text → Binary", value: "toBin" }, { label: "Binary → Text", value: "toText" }])],
    process({ input, options }) {
      const t = s(input);
      if (!t.trim()) return { error: "Enter text or binary bits." };
      if (s(options.mode, "toBin") === "toText") {
        const bits = t.replace(/[^01]/g, "");
        if (!bits || bits.length % 8 !== 0) return { error: "Binary input must be a multiple of 8 bits." };
        const bytes = (bits.match(/.{8}/g) || []).map((b) => parseInt(b, 2));
        return { outputText: Buffer.from(bytes).toString("utf8") };
      }
      const out = [...Buffer.from(t, "utf8")].map((b) => b.toString(2).padStart(8, "0")).join(" ");
      return { outputText: out };
    },
  }),
  interDef({
    slug: "json-minifier-whitespace-stripper",
    hub: "developer",
    title: "JSON Minifier & Pretty-Printer",
    description: "Compact formatted JSON into minimal single-line bytes or pretty-print minified JSON with 2-space indentation.",
    keywords: ["json minifier", "minify json", "compact json"],
    inputLabel: "JSON Payload",
    inputPlaceholder: '{\n  "a": 1,\n  "b": 2\n}',
    defaultInput: '{\n  "service": "ContentVerse",\n  "version": 2,\n  "features": ["fast", "offline"]\n}',
    options: [selField("mode", "Action", "minify", [{ label: "Minify (Single Line)", value: "minify" }, { label: "Pretty Print (2 spaces)", value: "pretty" }])],
    process({ input, options }) {
      let data: unknown;
      try { data = JSON.parse(s(input)); } catch { return { error: "Invalid JSON input." }; }
      const out = s(options.mode, "minify") === "pretty" ? JSON.stringify(data, null, 2) : JSON.stringify(data);
      return { outputText: out, metrics: [{ label: "Output Bytes", value: String(Buffer.byteLength(out, "utf8")) }] };
    },
  }),
  interDef({
    slug: "css-minifier-comment-stripper",
    hub: "developer",
    title: "CSS Minifier & Comment Stripper",
    description: "Strip CSS comments, collapse whitespace, and remove redundant semicolons to shrink stylesheet payloads.",
    keywords: ["css minifier", "minify css", "compress stylesheet"],
    inputLabel: "CSS Stylesheet",
    inputPlaceholder: "body {\n  color: #111;\n  margin: 0;\n}",
    defaultInput: "/* Main Layout */\n.card {\n  padding: 16px;\n  border-radius: 12px;\n  background: #ffffff;\n}",
    process({ input }) {
      const raw = s(input);
      if (!raw.trim()) return { error: "Paste CSS code." };
      const min = raw
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .replace(/\s+/g, " ")
        .replace(/\s*([{}:;,])\s*/g, "$1")
        .replace(/;}/g, "}")
        .trim();
      const saved = raw.length > 0 ? Math.round(((raw.length - min.length) / raw.length) * 100) : 0;
      return { outputText: min, metrics: [{ label: "Size Reduction", value: `${saved}%` }] };
    },
  }),
  interDef({
    slug: "regex-special-char-escaper",
    hub: "developer",
    title: "Regex Special Character Escaper",
    description: "Escape literal strings (`.` `+` `*` `?` `^` `$` `(` `)` `[` `]` `{` `}` `|` `\\`) for safe use inside RegExp.",
    keywords: ["regex escape", "escape regexp string", "javascript regex"],
    inputLabel: "Literal Text to Escape",
    inputPlaceholder: "https://contentverse.co.in/tools?q=c++",
    defaultInput: "https://contentverse.co.in/tools?q=c++&v=(2.0)",
    process({ input }) {
      const raw = s(input);
      if (!raw) return { error: "Enter text to escape." };
      return { outputText: raw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") };
    },
  }),
  interDef({
    slug: "chmod-octal-symbolic-converter",
    hub: "developer",
    title: "Unix chmod Octal (755) to Symbolic (rwxr-xr-x) Converter",
    description: "Convert Unix file permissions between 3-digit octal (`755`, `644`) and symbolic (`rwxr-xr-x`) notation.",
    keywords: ["chmod calculator", "755 to rwxr-xr-x", "linux permissions"],
    inputLabel: "Octal (e.g. 755) or Symbolic (e.g. rwxr-xr-x)",
    inputPlaceholder: "755",
    defaultInput: "755",
    process({ input }) {
      const t = s(input).trim();
      if (/^[0-7]{3}$/.test(t)) {
        const map = ["---", "--x", "-w-", "-wx", "r--", "r-x", "rw-", "rwx"];
        const sym = [...t].map((d) => map[Number(d)]).join("");
        return { outputText: `Symbolic: ${sym}\nCommand:  chmod ${t} <file>`, metrics: [{ label: "Octal", value: t }] };
      }
      if (/^[rwx\-]{9}$/.test(t)) {
        const digit = (tri: string) => (tri[0] === "r" ? 4 : 0) + (tri[1] === "w" ? 2 : 0) + (tri[2] === "x" ? 1 : 0);
        const oct = `${digit(t.slice(0, 3))}${digit(t.slice(3, 6))}${digit(t.slice(6, 9))}`;
        return { outputText: `Octal:   ${oct}\nCommand: chmod ${oct} <file>`, metrics: [{ label: "Octal", value: oct }] };
      }
      return { error: "Enter a 3-digit octal (e.g. 755, 644) or 9-char symbolic string (e.g. rwxr-xr-x)." };
    },
  }),
  interDef({
    slug: "email-address-text-extractor",
    hub: "developer",
    title: "Email Address Extractor & Deduplicator",
    description: "Extract all unique email addresses from pasted logs, CSVs, or messy documents.",
    keywords: ["extract emails from text", "email parser", "deduplicate emails"],
    inputLabel: "Unstructured Text or Logs",
    inputPlaceholder: "Contact alice@example.com or bob.smith@company.co.in for info.",
    defaultInput: "Support: help@contentverse.co.in, Sales: sales@example.com, Duplicate: help@contentverse.co.in",
    process({ input }) {
      const matches = s(input).match(/[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/g) || [];
      const unique = [...new Set(matches.map((m) => m.toLowerCase()))];
      if (!unique.length) return { error: "No email addresses found." };
      return { outputText: unique.join("\n"), metrics: [{ label: "Unique Emails", value: String(unique.length) }] };
    },
  }),
  interDef({
    slug: "url-domain-log-extractor",
    hub: "developer",
    title: "URL & Link Extractor from Text / Logs",
    description: "Extract and deduplicate all `http://` and `https://` URLs from raw HTML, markdown, or server logs.",
    keywords: ["extract urls from text", "link extractor", "log url parser"],
    inputLabel: "Raw Text / Logs / Markup",
    inputPlaceholder: "Visit https://contentverse.co.in/tools and https://github.com",
    defaultInput: "Docs: https://contentverse.co.in/tools\nRepo: https://github.com/vercel/next.js\nRef: https://contentverse.co.in/tools",
    process({ input }) {
      const matches = s(input).match(/https?:\/\/[^\s"'<>)\]]+/g) || [];
      const unique = [...new Set(matches)];
      if (!unique.length) return { error: "No http/https URLs found." };
      return { outputText: unique.join("\n"), metrics: [{ label: "Unique URLs", value: String(unique.length) }] };
    },
  }),
  interDef({
    slug: "ipv4-log-extractor-dedupe",
    hub: "developer",
    title: "IPv4 Address Extractor & Frequency Counter",
    description: "Extract all IPv4 addresses from Nginx/Apache/SSH logs and rank them by occurrence count.",
    keywords: ["extract ip addresses", "nginx log ip counter", "security log parser"],
    inputLabel: "Server Log Snippet",
    inputPlaceholder: "192.168.1.5 GET /index.html\n10.0.0.2 POST /api",
    defaultInput: "192.168.1.10 GET /api\n10.0.0.4 GET /tools\n192.168.1.10 POST /login\n172.16.0.8 GET /",
    process({ input }) {
      const matches = s(input).match(/\b(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\b/g) || [];
      if (!matches.length) return { error: "No valid IPv4 addresses found." };
      const counts = new Map<string, number>();
      for (const ip of matches) counts.set(ip, (counts.get(ip) || 0) + 1);
      const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1]);
      return {
        outputText: sorted.map(([ip, c]) => `${ip.padEnd(16, " ")} (${c} hits)`).join("\n"),
        metrics: [{ label: "Unique IPs", value: String(sorted.length) }],
      };
    },
  }),
  interDef({
    slug: "svg-data-uri-css-encoder",
    hub: "developer",
    title: "SVG to CSS Data URI (`data:image/svg+xml`) Encoder",
    description: "Convert inline SVG markup into a compact, URL-encoded CSS `url(\"data:image/svg+xml,...\")` background string.",
    keywords: ["svg to data uri", "css background svg", "inline svg encoder"],
    inputLabel: "SVG Markup",
    inputPlaceholder: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/></svg>',
    defaultInput: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#6366f1"/></svg>',
    process({ input }) {
      const raw = s(input).trim();
      if (!raw.includes("<svg")) return { error: "Paste valid <svg>...</svg> markup." };
      const compact = raw.replace(/\s+/g, " ").replace(/>\s+</g, "><");
      const encoded = encodeURIComponent(compact).replace(/'/g, "%27").replace(/"/g, "%22");
      return { outputText: `url("data:image/svg+xml,${encoded}")` };
    },
  }),
  interDef({
    slug: "slugify-url-permalink-batch",
    hub: "developer",
    title: "Batch Title to URL Slug Converter (Slugify)",
    description: "Convert article titles or product names (one per line) into clean, lowercase, SEO-friendly URL slugs.",
    keywords: ["slugify generator", "url slug converter", "seo permalink"],
    inputLabel: "Titles or Phrases (one per line)",
    inputPlaceholder: "How to Format JSON in TypeScript!\nBest 10 Calculators (2026)",
    defaultInput: "How to Format JSON in TypeScript!\nTop 10 Finance Calculators (2026)\nContentVerse — Global Tools",
    process({ input }) {
      const lines = s(input).split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      if (!lines.length) return { error: "Enter at least one title." };
      const slugs = lines.map((l) =>
        l.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")
      );
      return { outputText: slugs.join("\n") };
    },
  }),
  interDef({
    slug: "ini-properties-to-json-converter",
    hub: "developer",
    title: ".properties / INI Config to JSON Converter",
    description: "Parse Java `.properties` or `.ini` config files (`[section]` and `key=value`) into structured JSON.",
    keywords: ["ini to json", "properties to json", "config converter"],
    inputLabel: "INI or .properties Config",
    inputPlaceholder: "[server]\nhost=localhost\nport=8080",
    defaultInput: "[app]\nname=ContentVerse\nport=3000\n\n[cache]\nttl=3600",
    process({ input }) {
      const lines = s(input).split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith("#") && !l.startsWith(";"));
      if (!lines.length) return { error: "Paste INI or .properties lines." };
      const root: Record<string, unknown> = {};
      let sec = "";
      for (const l of lines) {
        const m = l.match(/^\[([^\]]+)\]$/);
        if (m) { sec = m[1].trim(); root[sec] = root[sec] || {}; continue; }
        const eq = l.indexOf("=");
        if (eq > 0) {
          const k = l.slice(0, eq).trim(), v = l.slice(eq + 1).trim();
          const parsed = v === "true" ? true : v === "false" ? false : /^-?\d+(\.\d+)?$/.test(v) ? Number(v) : v;
          if (sec) (root[sec] as Record<string, unknown>)[k] = parsed;
          else root[k] = parsed;
        }
      }
      return { outputText: JSON.stringify(root, null, 2) };
    },
  }),
  interDef({
    slug: "password-entropy-crack-bits-calc",
    hub: "developer",
    title: "Password Entropy (Bits) & Character-Pool Analyzer",
    description: "Measure password strength in Shannon/pool entropy bits without transmitting your password anywhere (100% local).",
    keywords: ["password entropy calculator", "password strength bits", "cybersecurity"],
    inputLabel: "Test Password (Evaluated Locally Only)",
    inputPlaceholder: "Tr0ub4dor&3!x9Z",
    defaultInput: "Correct-Horse-Battery-Staple-94!",
    process({ input }) {
      const pw = s(input);
      if (!pw) return { error: "Enter a password to evaluate." };
      let pool = 0;
      if (/[a-z]/.test(pw)) pool += 26;
      if (/[A-Z]/.test(pw)) pool += 26;
      if (/[0-9]/.test(pw)) pool += 10;
      if (/[^a-zA-Z0-9]/.test(pw)) pool += 32;
      const bits = pw.length * Math.log2(Math.max(1, pool));
      const rating = bits >= 80 ? "Very Strong (≥ 80 bits)" : bits >= 60 ? "Strong (60–79 bits)" : bits >= 40 ? "Moderate (40–59 bits)" : "Weak (< 40 bits)";
      return {
        outputText: `Length: ${pw.length} chars\nCharacter Pool: ${pool}\nPool Entropy: ${bits.toFixed(1)} bits\nRating: ${rating}`,
        metrics: [{ label: "Entropy", value: `${bits.toFixed(1)} bits` }],
      };
    },
  }),
];
