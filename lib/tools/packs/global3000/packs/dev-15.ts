import { interDef, selField, txtField, s } from "../../global1000/helpers";
import type { InteractiveToolDef } from "../../../interactive-types";

export const interactive: InteractiveToolDef[] = [
  interDef({
    slug: "json-to-python-dict-converter",
    hub: "developer",
    title: "JSON to Python Dictionary Literal Converter",
    description: "Convert JSON payloads (`true`/`false`/`null`) into valid Python `dict` literals (`True`/`False`/`None`).",
    keywords: ["json to python dict", "python literal", "true false none"],
    inputLabel: "JSON Input",
    inputPlaceholder: '{"active":true,"deleted":null,"count":5}',
    defaultInput: '{\n  "name": "ContentVerse",\n  "active": true,\n  "error": null,\n  "count": 42\n}',
    process({ input }) {
      let data: unknown;
      try { data = JSON.parse(s(input)); } catch { return { error: "Invalid JSON input." }; }
      const toPy = (v: unknown, ind = "  "): string => {
        if (v === null) return "None";
        if (v === true) return "True";
        if (v === false) return "False";
        if (typeof v === "number") return String(v);
        if (typeof v === "string") return JSON.stringify(v);
        if (Array.isArray(v)) return `[${v.map((x) => toPy(x, ind)).join(", ")}]`;
        const entries = Object.entries(v as Record<string, unknown>);
        return `{\n${entries.map(([k, val]) => `${ind}${JSON.stringify(k)}: ${toPy(val, ind + "  ")}`).join(",\n")}\n${ind.slice(2)}}`;
      };
      return { outputText: `payload = ${toPy(data)}`, downloadFileName: "payload.py", downloadMime: "text/x-python" };
    },
  }),
  interDef({
    slug: "ascii-hex-dump-viewer",
    hub: "developer",
    title: "UTF-8 String to Classic Hex Dump Viewer",
    description: "Inspect any text or payload as an offset + 16-byte hexadecimal + ASCII sidebar dump.",
    keywords: ["hex dump online", "xxd viewer", "byte inspector"],
    inputLabel: "Text Input",
    inputPlaceholder: "Hello, ContentVerse!",
    defaultInput: "Hello, ContentVerse! 2026",
    process({ input }) {
      const buf = Buffer.from(s(input), "utf8");
      if (!buf.length) return { error: "Enter text to inspect." };
      const lines: string[] = [];
      for (let i = 0; i < buf.length; i += 16) {
        const slice = buf.subarray(i, i + 16);
        const hex = [...slice].map((b) => b.toString(16).padStart(2, "0")).join(" ").padEnd(47, " ");
        const ascii = [...slice].map((b) => (b >= 32 && b <= 126 ? String.fromCharCode(b) : ".")).join("");
        lines.push(`${i.toString(16).padStart(4, "0")}: ${hex}  |${ascii}|`);
      }
      return { outputText: lines.join("\n"), metrics: [{ label: "Total Bytes", value: String(buf.length) }] };
    },
  }),
  interDef({
    slug: "jsonld-product-schema-generator",
    hub: "developer",
    title: "JSON-LD Product & Offer Structured Data Generator",
    description: "Generate Schema.org `Product` JSON-LD markup with price, currency, and availability for e-commerce SEO.",
    keywords: ["json ld product schema", "ecommerce rich snippet", "schema.org"],
    inputLabel: "Product Name",
    inputPlaceholder: "Pro Mechanical Keyboard",
    defaultInput: "Pro Mechanical Keyboard",
    options: [
      txtField("price", "Price", "129.00", "129.00"),
      txtField("currency", "Currency (USD / INR / EUR)", "USD", "USD"),
    ],
    process({ input, options }) {
      const obj = {
        "@context": "https://schema.org",
        "@type": "Product",
        name: s(input, "Product").trim(),
        offers: {
          "@type": "Offer",
          price: s(options.price, "99.00").trim(),
          priceCurrency: s(options.currency, "USD").trim().toUpperCase(),
          availability: "https://schema.org/InStock",
        },
      };
      return { outputText: `<script type="application/ld+json">\n${JSON.stringify(obj, null, 2)}\n</script>` };
    },
  }),
  interDef({
    slug: "text-sentence-splitter-analyzer",
    hub: "developer",
    title: "Sentence Splitter & Paragraph Word Statistics Analyzer",
    description: "Split prose into one sentence per line and inspect sentence count, word count, and average words per sentence.",
    keywords: ["sentence splitter", "average sentence length", "writing analyzer"],
    inputLabel: "Paragraph or Article Text",
    inputPlaceholder: "First sentence. Second sentence! Third sentence?",
    defaultInput: "ContentVerse builds fast tools. Every calculator runs locally in your browser. Zero sign-ups are required!",
    process({ input }) {
      const raw = s(input).trim();
      if (!raw) return { error: "Paste text to analyze." };
      const sentences = raw.split(/(?<=[.!?])\s+/).map((x) => x.trim()).filter(Boolean);
      const words = raw.split(/\s+/).filter(Boolean).length;
      return {
        outputText: sentences.map((x, i) => `${i + 1}. ${x}`).join("\n"),
        metrics: [
          { label: "Sentences", value: String(sentences.length) },
          { label: "Words", value: String(words) },
          { label: "Avg Words / Sentence", value: (words / Math.max(1, sentences.length)).toFixed(1) },
        ],
      };
    },
  }),
  interDef({
    slug: "nginx-gzip-security-headers-gen",
    hub: "developer",
    title: "Nginx Gzip & Security Headers Config Generator",
    description: "Generate clean Nginx `gzip on` + `X-Content-Type-Options` + `Referrer-Policy` server directives.",
    keywords: ["nginx gzip config", "nginx security headers", "devops"],
    inputLabel: "Minimum Gzip Size (bytes)",
    inputPlaceholder: "1024",
    defaultInput: "1024",
    process({ input }) {
      const minLen = Math.max(64, parseInt(s(input, "1024"), 10) || 1024);
      const conf = [
        "gzip on;",
        `gzip_min_length ${minLen};`,
        "gzip_types text/plain text/css application/json application/javascript text/xml application/xml;",
        'add_header X-Content-Type-Options "nosniff" always;',
        'add_header Referrer-Policy "strict-origin-when-cross-origin" always;',
        'add_header X-Frame-Options "SAMEORIGIN" always;',
      ].join("\n");
      return { outputText: conf, downloadFileName: "security-gzip.conf", downloadMime: "text/plain" };
    },
  }),
  interDef({
    slug: "html-plain-text-paragraph-wrapper",
    hub: "developer",
    title: "Plain Text to Clean HTML <p> Paragraph Wrapper",
    description: "Convert plain text blocks separated by blank lines into valid HTML `<p>...</p>` paragraphs with XSS escaping.",
    keywords: ["text to html paragraphs", "p tag wrapper", "blog html"],
    inputLabel: "Plain Text Paragraphs",
    inputPlaceholder: "First paragraph.\n\nSecond paragraph.",
    defaultInput: "Welcome to ContentVerse.\n\nEvery tool runs cleanly and respects your privacy.",
    process({ input }) {
      const raw = s(input).trim();
      if (!raw) return { error: "Enter plain text." };
      const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
      const paras = raw.split(/\r?\n\s*\r?\n/).map((p) => `<p>${esc(p.trim()).replace(/\r?\n/g, "<br />")}</p>`);
      return { outputText: paras.join("\n\n") };
    },
  }),
  interDef({
    slug: "markdown-code-block-extractor",
    hub: "developer",
    title: "Markdown Code Fence Block Extractor",
    description: "Extract all fenced code blocks (`` ```lang ... ``` ``) from Markdown documentation or AI transcripts.",
    keywords: ["extract code from markdown", "markdown code blocks", "code parser"],
    inputLabel: "Markdown Document",
    inputPlaceholder: "```ts\nconst x = 1;\n```",
    defaultInput: "# Example\n```ts\nexport const sum = (a: number, b: number) => a + b;\n```\nSome prose.\n```bash\nnpm run build\n```",
    process({ input }) {
      const blocks = [...s(input).matchAll(/```[^\n]*\n([\s\S]*?)```/g)].map((m) => m[1].trim());
      if (!blocks.length) return { error: "No fenced ``` code blocks found." };
      return { outputText: blocks.join("\n\n---\n\n"), metrics: [{ label: "Blocks Extracted", value: String(blocks.length) }] };
    },
  }),
];
