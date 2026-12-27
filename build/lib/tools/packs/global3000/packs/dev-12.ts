import { interDef, selField, txtField, s } from "../../global1000/helpers";
import type { InteractiveToolDef } from "../../../interactive-types";

export const interactive: InteractiveToolDef[] = [
  interDef({
    slug: "json-array-key-plucker",
    hub: "developer",
    title: "JSON Array Field / Key Plucker",
    description: "Extract a single property value from every object in a JSON array as a clean newline-separated list.",
    keywords: ["pluck json key", "extract field from json array", "json query"],
    inputLabel: "JSON Array of Objects",
    inputPlaceholder: '[{"id":1,"email":"a@b.com"},{"id":2,"email":"c@d.com"}]',
    defaultInput: '[\n  {"id": 1, "name": "Alice", "role": "Admin"},\n  {"id": 2, "name": "Bob", "role": "User"},\n  {"id": 3, "name": "Cara", "role": "Editor"}\n]',
    options: [txtField("key", "Property Key to Extract", "name", "email")],
    process({ input, options }) {
      let data: unknown;
      try { data = JSON.parse(s(input)); } catch { return { error: "Invalid JSON input." }; }
      if (!Array.isArray(data)) return { error: "Input must be a JSON array." };
      const k = s(options.key, "name").trim();
      const vals = data.map((item) => (item && typeof item === "object" ? (item as Record<string, unknown>)[k] : undefined)).filter((v) => v !== undefined);
      if (!vals.length) return { error: `No items contained key "${k}".` };
      return { outputText: vals.map((v) => (typeof v === "object" ? JSON.stringify(v) : String(v))).join("\n"), metrics: [{ label: "Extracted", value: String(vals.length) }] };
    },
  }),
  interDef({
    slug: "html-anchor-href-extractor",
    hub: "developer",
    title: "HTML <a href> Link & Anchor Text Extractor",
    description: "Parse raw HTML markup and list every `<a href=\"...\">` URL alongside its anchor text.",
    keywords: ["extract links from html", "href parser", "seo anchor audit"],
    inputLabel: "HTML Markup",
    inputPlaceholder: '<a href="https://example.com">Example</a>',
    defaultInput: '<nav>\n  <a href="/tools">All Tools</a>\n  <a href="https://contentverse.co.in/news">News</a>\n</nav>',
    process({ input }) {
      const raw = s(input);
      const matches = [...raw.matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)];
      if (!matches.length) return { error: "No <a href=...> links found." };
      const out = matches.map((m) => `${m[1]}  —  "${m[2].replace(/<[^>]+>/g, "").trim()}"`);
      return { outputText: out.join("\n"), metrics: [{ label: "Links Found", value: String(out.length) }] };
    },
  }),
  interDef({
    slug: "html-img-alt-auditor",
    hub: "developer",
    title: "HTML <img> Tag & Missing Alt-Text SEO Auditor",
    description: "Audit HTML snippets for `<img>` tags and flag missing or empty `alt=\"\"` accessibility attributes.",
    keywords: ["img alt checker", "html image audit", "accessibility seo"],
    inputLabel: "HTML Markup",
    inputPlaceholder: '<img src="/hero.png" alt="Hero">',
    defaultInput: '<img src="/logo.png" alt="ContentVerse Logo">\n<img src="/banner.jpg">\n<img src="/icon.svg" alt="">',
    process({ input }) {
      const tags = s(input).match(/<img\b[^>]*>/gi) || [];
      if (!tags.length) return { error: "No <img> tags found." };
      let missing = 0;
      const report = tags.map((tag, i) => {
        const src = tag.match(/src=["']([^"']+)["']/i)?.[1] || "(no src)";
        const altMatch = tag.match(/alt=["']([^"']*)["']/i);
        if (!altMatch || !altMatch[1].trim()) {
          missing++;
          return `#${i + 1} [MISSING ALT] src="${src}"`;
        }
        return `#${i + 1} [OK] src="${src}" alt="${altMatch[1]}"`;
      });
      return { outputText: report.join("\n"), metrics: [{ label: "Missing Alt", value: `${missing} / ${tags.length}` }] };
    },
  }),
  interDef({
    slug: "css-custom-property-var-extractor",
    hub: "developer",
    title: "CSS Custom Properties (`--var`) Extractor",
    description: "Extract all CSS `--variable: value` declarations from a stylesheet into a clean list or JSON map.",
    keywords: ["extract css variables", "css custom properties", "design tokens"],
    inputLabel: "CSS Stylesheet",
    inputPlaceholder: ":root { --bg: #fff; --fg: #111; }",
    defaultInput: ":root {\n  --cv-bg: #faf8f5;\n  --cv-text: #18181b;\n  --cv-accent: #4f46e5;\n}",
    process({ input }) {
      const matches = [...s(input).matchAll(/(--[a-zA-Z0-9_-]+)\s*:\s*([^;}\n]+)/g)];
      if (!matches.length) return { error: "No CSS custom properties (--var) found." };
      const obj: Record<string, string> = {};
      for (const m of matches) obj[m[1]] = m[2].trim();
      return { outputText: JSON.stringify(obj, null, 2), metrics: [{ label: "Variables", value: String(Object.keys(obj).length) }] };
    },
  }),
  interDef({
    slug: "jsonld-faqpage-schema-generator",
    hub: "developer",
    title: "JSON-LD FAQPage Structured Data Generator",
    description: "Convert `Q: ...` / `A: ...` question-and-answer pairs into valid Schema.org `FAQPage` JSON-LD.",
    keywords: ["json ld faq generator", "faqpage schema", "rich snippets seo"],
    inputLabel: "Q&A Pairs (Q: ... on one line, A: ... on next)",
    inputPlaceholder: "Q: Is this free?\nA: Yes, 100% free.",
    defaultInput: "Q: Does ContentVerse store my files?\nA: No, client-side tools process data locally in your browser.\nQ: Do I need an account?\nA: No sign-up is required for utility tools.",
    process({ input }) {
      const lines = s(input).split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      const entities: Array<{ "@type": string; name: string; acceptedAnswer: { "@type": string; text: string } }> = [];
      let curQ = "";
      for (const l of lines) {
        if (/^Q:/i.test(l)) curQ = l.replace(/^Q:\s*/i, "");
        else if (/^A:/i.test(l) && curQ) {
          entities.push({ "@type": "Question", name: curQ, acceptedAnswer: { "@type": "Answer", text: l.replace(/^A:\s*/i, "") } });
          curQ = "";
        }
      }
      if (!entities.length) return { error: "Format pairs as Q: Question followed by A: Answer." };
      const jsonld = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: entities };
      return { outputText: `<script type="application/ld+json">\n${JSON.stringify(jsonld, null, 2)}\n</script>`, metrics: [{ label: "Questions", value: String(entities.length) }] };
    },
  }),
  interDef({
    slug: "jsonld-breadcrumb-schema-generator",
    hub: "developer",
    title: "JSON-LD BreadcrumbList Schema Generator",
    description: "Generate Schema.org `BreadcrumbList` JSON-LD from `Label | URL` lines.",
    keywords: ["json ld breadcrumb", "breadcrumblist schema", "seo breadcrumbs"],
    inputLabel: "Breadcrumb Items (Label | URL, one per line)",
    inputPlaceholder: "Home | https://contentverse.co.in\nTools | https://contentverse.co.in/tools",
    defaultInput: "Home | https://contentverse.co.in\nTools | https://contentverse.co.in/tools\nDeveloper | https://contentverse.co.in/tools/developer",
    process({ input }) {
      const rows = s(input).split(/\r?\n/).map((l) => l.trim()).filter((l) => l.includes("|"));
      if (!rows.length) return { error: "Enter lines formatted as Label | https://..." };
      const list = rows.map((r, i) => {
        const [name, item] = r.split("|").map((x) => x.trim());
        return { "@type": "ListItem", position: i + 1, name, item };
      });
      return { outputText: `<script type="application/ld+json">\n${JSON.stringify({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: list }, null, 2)}\n</script>` };
    },
  }),
  interDef({
    slug: "text-duplicate-adjacent-word-finder",
    hub: "developer",
    title: "Duplicate Adjacent Word Finder (\"the the\")",
    description: "Proofread prose and markdown to catch accidental repeated adjacent words (e.g. `the the`, `is is`).",
    keywords: ["duplicate word finder", "repeated words checker", "proofreading"],
    inputLabel: "Article or Text",
    inputPlaceholder: "Paste text to scan for repeated adjacent words...",
    defaultInput: "This is is a quick proofread check for for accidental repeated words in in your draft.",
    process({ input }) {
      const raw = s(input);
      if (!raw.trim()) return { error: "Paste text to scan." };
      const matches = [...raw.matchAll(/\b([a-zA-Z0-9']+)\s+\1\b/gi)];
      if (!matches.length) return { outputText: "No adjacent duplicate words found.", metrics: [{ label: "Duplicates", value: "0" }] };
      const out = matches.map((m, i) => `${i + 1}. "${m[0]}" (at char ${m.index})`);
      return { outputText: out.join("\n"), metrics: [{ label: "Duplicates Found", value: String(matches.length) }] };
    },
  }),
  interDef({
    slug: "text-wrap-n-columns-formatter",
    hub: "developer",
    title: "Hard Word-Wrap at N Columns (80-Char Formatter)",
    description: "Wrap long paragraphs cleanly on word boundaries at 60, 72, 80, or 100 columns for git commits and emails.",
    keywords: ["wrap text 80 columns", "word wrap formatter", "git commit wrap"],
    inputLabel: "Paragraph Text",
    inputPlaceholder: "Paste long text to wrap...",
    defaultInput: "ContentVerse builds fast, accurate, privacy-first online tools that work reliably across desktop and mobile browsers without requiring sign-ups or bloated downloads.",
    options: [selField("cols", "Max Line Width", "80", [{ label: "60 cols", value: "60" }, { label: "72 cols (Git)", value: "72" }, { label: "80 cols", value: "80" }, { label: "100 cols", value: "100" }])],
    process({ input, options }) {
      const width = parseInt(s(options.cols, "80"), 10) || 80;
      const words = s(input).trim().split(/\s+/).filter(Boolean);
      if (!words.length) return { error: "Enter text to wrap." };
      const lines: string[] = [];
      let cur = "";
      for (const w of words) {
        if ((cur + " " + w).trim().length > width && cur) { lines.push(cur); cur = w; }
        else cur = cur ? `${cur} ${w}` : w;
      }
      if (cur) lines.push(cur);
      return { outputText: lines.join("\n"), metrics: [{ label: "Wrapped Lines", value: String(lines.length) }] };
    },
  }),
  interDef({
    slug: "htaccess-https-www-redirect-gen",
    hub: "developer",
    title: "Apache .htaccess HTTPS & Non-WWW 301 Redirect Generator",
    description: "Generate clean Apache `mod_rewrite` 301 rules to enforce HTTPS and canonical domain.",
    keywords: ["htaccess 301 redirect", "force https htaccess", "apache rewrite"],
    inputLabel: "Canonical Domain (without https://)",
    inputPlaceholder: "contentverse.co.in",
    defaultInput: "contentverse.co.in",
    process({ input }) {
      const dom = s(input, "example.com").trim().replace(/^https?:\/\//i, "").replace(/\/.*$/, "") || "example.com";
      const out = `RewriteEngine On\nRewriteCond %{HTTPS} off [OR]\nRewriteCond %{HTTP_HOST} ^www\\.${dom.replace(/\./g, "\\.")} [NC]\nRewriteRule ^(.*)$ https://${dom}/$1 [L,R=301]`;
      return { outputText: out, downloadFileName: ".htaccess", downloadMime: "text/plain" };
    },
  }),
];
