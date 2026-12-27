import { interDef, selField, txtField, s } from "../../global1000/helpers";
import type { InteractiveToolDef } from "../../../interactive-types";

export const interactive: InteractiveToolDef[] = [
  interDef({
    slug: "json-array-deduplicator-tool",
    hub: "developer",
    title: "JSON Array Deduplicator (Unique Primitives & Objects)",
    description: "Remove duplicate items from a JSON array while preserving first-seen order.",
    keywords: ["dedupe json array", "unique json items", "json cleaner"],
    inputLabel: "JSON Array",
    inputPlaceholder: '["apple","banana","apple","cherry"]',
    defaultInput: '["apple", "banana", "apple", "cherry", "banana", "date"]',
    process({ input }) {
      let data: unknown;
      try { data = JSON.parse(s(input)); } catch { return { error: "Invalid JSON input." }; }
      if (!Array.isArray(data)) return { error: "Input must be a JSON array." };
      const seen = new Set<string>();
      const uniq = data.filter((item) => {
        const key = JSON.stringify(item);
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
      return {
        outputText: JSON.stringify(uniq, null, 2),
        metrics: [{ label: "Unique Items", value: `${uniq.length} / ${data.length}` }],
      };
    },
  }),
  interDef({
    slug: "cidr-to-netmask-wildcard-converter",
    hub: "developer",
    title: "CIDR Prefix (/24) to Subnet Mask & Wildcard Mask",
    description: "Convert an IPv4 CIDR prefix length (`/0` to `/32`) into dotted Subnet Mask and Cisco ACL Wildcard Mask.",
    keywords: ["cidr to netmask", "wildcard mask cisco", "subnet prefix"],
    inputLabel: "CIDR Prefix Length (0–32, e.g. 24 or /22)",
    inputPlaceholder: "24",
    defaultInput: "22",
    process({ input }) {
      const p = parseInt(s(input, "24").replace(/\D/g, ""), 10);
      if (Number.isNaN(p) || p < 0 || p > 32) return { error: "Enter a prefix length between 0 and 32." };
      const mask = p === 0 ? 0 : (0xffffffff << (32 - p)) >>> 0;
      const wild = (~mask) >>> 0;
      const fmt = (x: number) => `${(x >>> 24) & 255}.${(x >>> 16) & 255}.${(x >>> 8) & 255}.${x & 255}`;
      return {
        outputText: `CIDR:          /${p}\nSubnet Mask:   ${fmt(mask)}\nWildcard Mask: ${fmt(wild)}\nTotal IPs:     ${Math.pow(2, 32 - p).toLocaleString()}`,
      };
    },
  }),
  interDef({
    slug: "cron-5field-human-explainer",
    hub: "developer",
    title: "5-Field Cron Expression Field Breakdown & Explainer",
    description: "Parse standard 5-field Unix/Linux cron schedules (`*/15 9-17 * * 1-5`) into clear field-by-field explanations.",
    keywords: ["cron expression explainer", "crontab parser", "devops schedule"],
    inputLabel: "5-Field Cron Expression",
    inputPlaceholder: "*/15 9-17 * * 1-5",
    defaultInput: "*/15 9-17 * * 1-5",
    process({ input }) {
      const parts = s(input).trim().split(/\s+/);
      if (parts.length !== 5) return { error: "Provide a standard 5-field cron expression (min hour dom month dow)." };
      const [min, hr, dom, mon, dow] = parts;
      const explain = (val: string, unit: string) =>
        val === "*" ? `Every ${unit}` : val.startsWith("*/") ? `Every ${val.slice(2)} ${unit}(s)` : `At ${unit}: ${val}`;
      return {
        outputText: `Minute:       ${explain(min, "minute")}\nHour:         ${explain(hr, "hour")}\nDay of Month: ${explain(dom, "day of month")}\nMonth:        ${explain(mon, "month")}\nDay of Week:  ${explain(dow, "weekday (0=Sun)")}`,
      };
    },
  }),
  interDef({
    slug: "csv-row-filter-keyword-tool",
    hub: "developer",
    title: "CSV Row Filter (Keep Header + Matching Rows)",
    description: "Filter CSV rows by substring while automatically preserving the CSV header row.",
    keywords: ["filter csv rows", "csv grep", "data cleaning"],
    inputLabel: "CSV Data",
    inputPlaceholder: "id,city,status\n1,Delhi,active\n2,London,paused",
    defaultInput: "id,city,status\n1,Mumbai,active\n2,London,paused\n3,Bengaluru,active",
    options: [txtField("match", "Row Contains", "active", "active")],
    process({ input, options }) {
      const lines = s(input).trim().split(/\r?\n/).filter(Boolean);
      if (lines.length < 2) return { error: "Provide a header row and data rows." };
      const q = s(options.match).toLowerCase();
      const matched = lines.slice(1).filter((l) => l.toLowerCase().includes(q));
      return {
        outputText: [lines[0], ...matched].join("\n"),
        metrics: [{ label: "Matching Data Rows", value: String(matched.length) }],
      };
    },
  }),
  interDef({
    slug: "extract-hashtags-mentions-tool",
    hub: "developer",
    title: "Extract #Hashtags & @Mentions from Text",
    description: "Extract and deduplicate all `#hashtags` or `@mentions` from social posts, transcripts, or comments.",
    keywords: ["extract hashtags mentions", "social text parser", "regex extractor"],
    inputLabel: "Post or Transcript Text",
    inputPlaceholder: "Shoutout to @alice and @bob for #NextJS #TypeScript!",
    defaultInput: "Shoutout to @alice and @bob for launching #ContentVerse #NextJS #TypeScript #NextJS!",
    options: [selField("kind", "Extract Type", "both", [
      { label: "Both #hashtags & @mentions", value: "both" },
      { label: "#hashtags only", value: "hash" },
      { label: "@mentions only", value: "at" },
    ])],
    process({ input, options }) {
      const raw = s(input);
      const k = s(options.kind, "both");
      const re = k === "hash" ? /#[a-zA-Z0-9_]+/g : k === "at" ? /@[a-zA-Z0-9_.]+/g : /[#@][a-zA-Z0-9_.]+/g;
      const found = [...new Set(raw.match(re) || [])];
      if (!found.length) return { error: "No matching tags or mentions found." };
      return { outputText: found.join("\n"), metrics: [{ label: "Unique Found", value: String(found.length) }] };
    },
  }),
  interDef({
    slug: "substring-pattern-occurrence-counter",
    hub: "developer",
    title: "Exact Substring / Pattern Occurrence Counter",
    description: "Count how many times a word, error code, or substring appears in logs or documents.",
    keywords: ["count word occurrences", "pattern counter", "log search"],
    inputLabel: "Text or Log Input",
    inputPlaceholder: "Paste text or logs...",
    defaultInput: "ERROR 502 bad gateway\nINFO ok\nERROR 502 upstream timeout\nERROR 404 not found",
    options: [
      txtField("needle", "Search Substring", "ERROR", "ERROR"),
      selField("ci", "Case Sensitive?", "no", [{ label: "No (Case-Insensitive)", value: "no" }, { label: "Yes (Exact Case)", value: "yes" }]),
    ],
    process({ input, options }) {
      const hay = s(input);
      const needle = s(options.needle);
      if (!needle) return { error: "Enter a search substring." };
      const esc = needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const flags = s(options.ci, "no") === "yes" ? "g" : "gi";
      const count = (hay.match(new RegExp(esc, flags)) || []).length;
      return { outputText: `Occurrences of "${needle}": ${count}`, metrics: [{ label: "Matches", value: String(count) }] };
    },
  }),
  interDef({
    slug: "sort-lines-by-length-tool",
    hub: "developer",
    title: "Sort Lines by Character Length (Shortest / Longest)",
    description: "Sort lines of text, keywords, or domain names from shortest to longest or longest to shortest.",
    keywords: ["sort lines by length", "keyword length sorter", "text utility"],
    inputLabel: "Lines of Text",
    inputPlaceholder: "elephant\ncat\nhippopotamus\ndog",
    defaultInput: "elephant\ncat\nhippopotamus\ndog\nfox",
    options: [selField("dir", "Sort Order", "asc", [{ label: "Shortest → Longest", value: "asc" }, { label: "Longest → Shortest", value: "desc" }])],
    process({ input, options }) {
      const lines = s(input).split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      if (!lines.length) return { error: "Enter at least one line." };
      const asc = s(options.dir, "asc") === "asc";
      const sorted = [...lines].sort((a, b) => (asc ? a.length - b.length : b.length - a.length));
      return { outputText: sorted.join("\n") };
    },
  }),
];
