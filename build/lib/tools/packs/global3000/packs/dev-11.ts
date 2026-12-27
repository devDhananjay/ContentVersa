import { interDef, selField, txtField, s } from "../../global1000/helpers";
import type { InteractiveToolDef } from "../../../interactive-types";

export const interactive: InteractiveToolDef[] = [
  interDef({
    slug: "reverse-words-and-lines-tool",
    hub: "developer",
    title: "Reverse Text, Words, or Line Order Utility",
    description: "Reverse characters, word order per line, or line order in any multi-line text block.",
    keywords: ["reverse text", "reverse lines", "flip word order"],
    inputLabel: "Input Text",
    inputPlaceholder: "First line\nSecond line",
    defaultInput: "ContentVerse makes tools fast\nSecond line here",
    options: [selField("mode", "Reverse Mode", "lines", [
      { label: "Reverse Line Order", value: "lines" },
      { label: "Reverse Words per Line", value: "words" },
      { label: "Reverse All Characters", value: "chars" },
    ])],
    process({ input, options }) {
      const raw = s(input);
      if (!raw) return { error: "Enter some text." };
      const m = s(options.mode, "lines");
      if (m === "chars") return { outputText: [...raw].reverse().join("") };
      if (m === "words") return { outputText: raw.split(/\r?\n/).map((l) => l.trim().split(/\s+/).reverse().join(" ")).join("\n") };
      return { outputText: raw.split(/\r?\n/).reverse().join("\n") };
    },
  }),
  interDef({
    slug: "strip-diacritics-accents-tool",
    hub: "developer",
    title: "Remove Accents & Diacritics (Unicode NFKD Normalizer)",
    description: "Convert accented Latin characters (`café`, `naïve`, `São Paulo`, `über`) into plain ASCII letters.",
    keywords: ["remove accents", "strip diacritics", "unicode normalize"],
    inputLabel: "Accented Text",
    inputPlaceholder: "Café Crème — São Paulo, Zürich",
    defaultInput: "Café Crème, naïve résumé, São Paulo, Zürich, Łódź",
    process({ input }) {
      const raw = s(input);
      if (!raw.trim()) return { error: "Enter text to normalize." };
      return { outputText: raw.normalize("NFKD").replace(/[\u0300-\u036f]/g, "") };
    },
  }),
  interDef({
    slug: "zero-width-invisible-char-stripper",
    hub: "developer",
    title: "Zero-Width & Invisible Unicode Character Stripper",
    description: "Detect and strip hidden zero-width spaces (`U+200B`, `U+FEFF`, `U+200D`) from copied code or AI text.",
    keywords: ["remove zero width space", "invisible characters", "clean unicode"],
    inputLabel: "Text to Inspect & Clean",
    inputPlaceholder: "Paste text suspected of containing hidden zero-width characters...",
    defaultInput: "const\u200B api\u200CKey = 'clean';\uFEFF",
    process({ input }) {
      const raw = s(input);
      if (!raw) return { error: "Enter text to inspect." };
      const re = /[\u200B-\u200D\uFEFF\u00AD]/g;
      const found = (raw.match(re) || []).length;
      return {
        outputText: raw.replace(re, ""),
        metrics: [{ label: "Invisible Chars Removed", value: String(found) }],
      };
    },
  }),
  interDef({
    slug: "line-prefix-suffix-numberer",
    hub: "developer",
    title: "Batch Line Prefix, Suffix & Line Numberer",
    description: "Add a custom prefix, suffix, or sequential line numbers (`1. `) to every line in a text list.",
    keywords: ["add prefix to lines", "number lines", "bulk text wrapper"],
    inputLabel: "Lines",
    inputPlaceholder: "alpha\nbeta\ngamma",
    defaultInput: "alpha\nbeta\ngamma",
    options: [
      txtField("prefix", "Prefix", "- ", "- "),
      txtField("suffix", "Suffix", "", ";"),
      selField("num", "Prepend Line Numbers?", "no", [{ label: "No", value: "no" }, { label: "Yes (1. )", value: "yes" }]),
    ],
    process({ input, options }) {
      const lines = s(input).split(/\r?\n/);
      const pre = s(options.prefix, "");
      const suf = s(options.suffix, "");
      const num = s(options.num, "no") === "yes";
      const out = lines.map((l, i) => `${num ? `${i + 1}. ` : ""}${pre}${l}${suf}`);
      return { outputText: out.join("\n") };
    },
  }),
  interDef({
    slug: "sql-update-set-builder",
    hub: "developer",
    title: "SQL UPDATE ... SET Statement Generator",
    description: "Generate safe parameterized or literal SQL `UPDATE table SET ... WHERE id = ...;` statements from `col=val` pairs.",
    keywords: ["sql update generator", "update set builder", "postgres sql"],
    inputLabel: "Column=Value Pairs (one per line)",
    inputPlaceholder: "status=active\nplan=pro\nseats=10",
    defaultInput: "status=active\nplan=pro\nseats=10",
    options: [
      txtField("table", "Table Name", "subscriptions", "subscriptions"),
      txtField("where", "WHERE Clause", "id = 42", "id = 42"),
    ],
    process({ input, options }) {
      const pairs = s(input).split(/\r?\n/).map((l) => l.trim()).filter((l) => l.includes("="));
      if (!pairs.length) return { error: "Enter col=val pairs." };
      const tbl = s(options.table, "table_name").replace(/[^a-zA-Z0-9_]/g, "") || "table_name";
      const wh = s(options.where, "id = 1").trim() || "id = 1";
      const sets = pairs.map((p) => {
        const idx = p.indexOf("=");
        const k = p.slice(0, idx).trim().replace(/[^a-zA-Z0-9_]/g, "");
        const v = p.slice(idx + 1).trim();
        const lit = /^-?\d+(\.\d+)?$/.test(v) || v === "true" || v === "false" ? v : `'${v.replace(/'/g, "''")}'`;
        return `${k} = ${lit}`;
      });
      return { outputText: `UPDATE ${tbl}\nSET ${sets.join(",\n    ")}\nWHERE ${wh};` };
    },
  }),
  interDef({
    slug: "http-cache-control-header-builder",
    hub: "developer",
    title: "HTTP Cache-Control Header Builder (CDN / Browser)",
    description: "Build optimal `Cache-Control` HTTP headers for static assets, ISR pages, or private no-store endpoints.",
    keywords: ["cache control header generator", "cdn max age", "stale while revalidate"],
    inputLabel: "max-age (seconds, e.g. 3600 or 31536000)",
    inputPlaceholder: "86400",
    defaultInput: "86400",
    options: [selField("preset", "Visibility Preset", "public_swr", [
      { label: "Public + stale-while-revalidate", value: "public_swr" },
      { label: "Public Immutable (hashed assets)", value: "immutable" },
      { label: "Private No-Store (auth/sensitive)", value: "nostore" },
    ])],
    process({ input, options }) {
      const preset = s(options.preset, "public_swr");
      if (preset === "nostore") return { outputText: "Cache-Control: private, no-store, no-cache, must-revalidate" };
      const sec = Math.max(0, parseInt(s(input, "86400"), 10) || 86400);
      if (preset === "immutable") return { outputText: `Cache-Control: public, max-age=${sec}, immutable` };
      return { outputText: `Cache-Control: public, max-age=${sec}, stale-while-revalidate=${Math.round(sec / 2)}` };
    },
  }),
  interDef({
    slug: "jsonld-organization-schema-gen",
    hub: "developer",
    title: "JSON-LD Organization Structured Data Generator",
    description: "Generate valid Schema.org `Organization` JSON-LD `<script>` markup for Google Search rich identity.",
    keywords: ["json ld organization", "schema.org generator", "structured data seo"],
    inputLabel: "Organization Name",
    inputPlaceholder: "ContentVerse",
    defaultInput: "ContentVerse",
    options: [
      txtField("url", "Website URL", "https://contentverse.co.in", "https://example.com"),
      txtField("logo", "Logo Image URL", "https://contentverse.co.in/logo.png", "https://example.com/logo.png"),
    ],
    process({ input, options }) {
      const obj = {
        "@context": "https://schema.org",
        "@type": "Organization",
        name: s(input, "ContentVerse").trim(),
        url: s(options.url, "https://contentverse.co.in").trim(),
        logo: s(options.logo, "https://contentverse.co.in/logo.png").trim(),
      };
      return {
        outputText: `<script type="application/ld+json">\n${JSON.stringify(obj, null, 2)}\n</script>`,
        downloadFileName: "organization.jsonld.html",
        downloadMime: "text/html",
      };
    },
  }),
  interDef({
    slug: "rot47-ascii-cipher-tool",
    hub: "developer",
    title: "ROT47 ASCII Cipher Encoder & Decoder",
    description: "Encode or decode printable ASCII characters (`!` through `~`) using symmetric ROT47 rotation.",
    keywords: ["rot47 encoder decoder", "ascii cipher", "text obfuscator"],
    inputLabel: "Text to Rotate",
    inputPlaceholder: "Hello, World! 123",
    defaultInput: "ContentVerse 2026!",
    process({ input }) {
      const raw = s(input);
      if (!raw) return { error: "Enter text." };
      const out = [...raw].map((ch) => {
        const c = ch.charCodeAt(0);
        return c >= 33 && c <= 126 ? String.fromCharCode(33 + ((c - 33 + 47) % 94)) : ch;
      }).join("");
      return { outputText: out };
    },
  }),
];
