import type { InteractiveToolDef } from "../../interactive-types";
import { b, fmtNum, interDef, n, s } from "./helpers";

export const global500Batch4Text: InteractiveToolDef[] = [
  interDef({
    slug: "duplicate-line-remover-sorter",
    hub: "developer",
    title: "Remove Duplicate Lines, Sort & Trim Text Tool",
    description: "Deduplicate lines, sort A–Z / Z–A / by length, strip empty lines, and trim whitespace in one click.",
    keywords: ["remove duplicate lines", "sort text lines"],
    inputLabel: "Paste Lines to Clean & Deduplicate",
    inputPlaceholder: "apple\nbanana\napple\ncherry",
    defaultInput: "banana\napple\napple\n  cherry  \n\ndate\nbanana",
    options: [
      {
        id: "sort",
        label: "Sort Order",
        type: "select",
        defaultValue: "asc",
        options: [
          { label: "Keep Original Order", value: "none" },
          { label: "Sort A → Z", value: "asc" },
          { label: "Sort Z → A", value: "desc" },
          { label: "Sort by Length", value: "len" },
        ],
      },
      { id: "ignoreCase", label: "Case-Insensitive Dedupe", type: "checkbox", defaultValue: false },
    ],
    process({ input, options }) {
      const raw = input.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      const seen = new Set<string>();
      const unique: string[] = [];
      for (const line of raw) {
        const key = b(options.ignoreCase) ? line.toLowerCase() : line;
        if (!seen.has(key)) {
          seen.add(key);
          unique.push(line);
        }
      }
      if (options.sort === "asc") unique.sort((a, z) => a.localeCompare(z));
      else if (options.sort === "desc") unique.sort((a, z) => z.localeCompare(a));
      else if (options.sort === "len") unique.sort((a, z) => a.length - z.length);
      return {
        metrics: [
          { label: "Unique Lines", value: String(unique.length), highlight: true },
          { label: "Duplicates Removed", value: String(raw.length - unique.length) },
        ],
        outputText: unique.join("\n"),
      };
    },
  }),
  interDef({
    slug: "slugify-url-filename-cleaner",
    hub: "developer",
    title: "Bulk Title-to-URL Slug & Clean Filename Converter",
    description: "Convert article titles or messy filenames into clean lowercase hyphenated SEO slugs in bulk.",
    keywords: ["bulk slug generator", "title to url slug"],
    inputLabel: "Titles or Filenames (one per line)",
    inputPlaceholder: "How to Build a Fast Next.js App in 2026!",
    defaultInput: "How to Build a Fast Next.js App in 2026!\n10 Best Daily Productivity Tips & Tricks\nInvoice #402 (Final Copy).pdf",
    process({ input }) {
      const lines = input.split(/\r?\n/).filter((l) => l.trim());
      const slugs = lines.map((l) =>
        l.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")
      );
      return {
        metrics: [{ label: "Slugs Generated", value: String(slugs.length), highlight: true }],
        outputText: slugs.join("\n"),
      };
    },
  }),
  interDef({
    slug: "word-frequency-ngram-analyzer",
    hub: "developer",
    title: "Word Frequency & Top Phrase (1-gram / 2-gram) Counter",
    description: "Count most repeated words and two-word phrases in essays, transcripts, or articles excluding stop words.",
    keywords: ["word frequency counter", "repeated words finder"],
    inputLabel: "Paste Article or Essay Text",
    inputPlaceholder: "Paste text to analyze word frequency...",
    defaultInput: "Daily productivity tools help students and developers save time. Save time every day with clean browser tools and fast calculators.",
    process({ input }) {
      const stop = new Set(["the", "a", "an", "and", "or", "in", "on", "to", "of", "for", "with", "is", "are", "was", "were"]);
      const words = (input.toLowerCase().match(/[a-z0-9]+/g) ?? []).filter((w) => !stop.has(w) && w.length > 1);
      const freq = new Map<string, number>();
      for (const w of words) freq.set(w, (freq.get(w) ?? 0) + 1);
      const top = Array.from(freq.entries()).sort((a, b) => b[1] - a[1]).slice(0, 15);
      return {
        metrics: [
          { label: "Total Content Words", value: String(words.length), highlight: true },
          { label: "Unique Words", value: String(freq.size) },
        ],
        outputText: top.map(([w, c], i) => `${i + 1}. ${w} (${c}×)`).join("\n"),
      };
    },
  }),
  interDef({
    slug: "email-phone-url-extractor",
    hub: "developer",
    title: "Extract Emails, URLs & Phone Numbers from Raw Text",
    description: "Extract and deduplicate email addresses, web URLs, or phone numbers from unstructured notes or logs.",
    keywords: ["extract emails from text", "url extractor"],
    inputLabel: "Unstructured Text",
    inputPlaceholder: "Contact us at support@example.com or https://example.com...",
    defaultInput: "Reach Ada at ada@example.com or sales@contentverse.co.in. Docs: https://contentverse.co.in/tools/all and +91-9876543210.",
    options: [
      {
        id: "kind",
        label: "Extract Type",
        type: "select",
        defaultValue: "emails",
        options: [
          { label: "Email Addresses", value: "emails" },
          { label: "Web URLs (http/https)", value: "urls" },
          { label: "Phone Numbers", value: "phones" },
        ],
      },
    ],
    process({ input, options }) {
      const rx =
        options.kind === "urls"
          ? /https?:\/\/[^\s<>"')]+/gi
          : options.kind === "phones"
            ? /(?:\+?\d[\d\s-]{7,15}\d)/g
            : /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
      const matches = Array.from(new Set(input.match(rx) ?? []));
      return {
        metrics: [{ label: "Unique Matches Found", value: String(matches.length), highlight: true }],
        outputText: matches.join("\n") || "No matches found.",
      };
    },
  }),
  interDef({
    slug: "find-replace-regex-bulk",
    hub: "developer",
    title: "Bulk Find & Replace (Plain Text & Regex) Editor",
    description: "Run multi-line find and replace with case-sensitivity, whole-word, or regular expression support.",
    keywords: ["find and replace text online", "regex replace tool"],
    inputLabel: "Source Text",
    inputPlaceholder: "Paste text...",
    defaultInput: "Order #101: Pending\nOrder #102: Pending\nOrder #103: Shipped",
    options: [
      { id: "find", label: "Find Pattern", type: "text", defaultValue: "Pending" },
      { id: "replace", label: "Replace With", type: "text", defaultValue: "Completed" },
      { id: "useRegex", label: "Use Regular Expression", type: "checkbox", defaultValue: false },
    ],
    process({ input, options }) {
      const find = s(options.find);
      const rep = s(options.replace);
      if (!find) return { outputText: input, metrics: [{ label: "Replacements", value: "0", highlight: true }] };
      try {
        const rx = b(options.useRegex) ? new RegExp(find, "g") : new RegExp(find.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g");
        const count = (input.match(rx) ?? []).length;
        return {
          metrics: [{ label: "Matches Replaced", value: String(count), highlight: true }],
          outputText: input.replace(rx, rep),
        };
      } catch (e) {
        return { error: e instanceof Error ? e.message : "Invalid Regex" };
      }
    },
  }),
  interDef({
    slug: "line-prefix-suffix-wrapper",
    hub: "developer",
    title: "Add Prefix, Suffix, Line Numbers or Quotes to Lines",
    description: "Prepend bullets, line numbers, SQL quotes, or HTML list tags to every line of a list instantly.",
    keywords: ["add prefix suffix to lines", "number text lines"],
    inputLabel: "Input Lines",
    inputPlaceholder: "Item 1\nItem 2\nItem 3",
    defaultInput: "Mumbai\nDelhi\nBengaluru\nHyderabad",
    options: [
      { id: "prefix", label: "Prefix", type: "text", defaultValue: "• " },
      { id: "suffix", label: "Suffix", type: "text", defaultValue: "" },
      { id: "numbered", label: "Add Line Numbers", type: "checkbox", defaultValue: false },
    ],
    process({ input, options }) {
      const lines = input.split(/\r?\n/);
      const out = lines.map((l, i) => `${b(options.numbered) ? `${i + 1}. ` : ""}${s(options.prefix)}${l}${s(options.suffix)}`);
      return {
        metrics: [{ label: "Lines Transformed", value: String(lines.length), highlight: true }],
        outputText: out.join("\n"),
      };
    },
  }),
  interDef({
    slug: "reading-speaking-time-estimator",
    hub: "lifestyle",
    title: "Speech, Presentation & Reading Time Estimator",
    description: "Calculate exact reading time and speaking duration (slow, average, fast WPM) for speeches, videos, and blogs.",
    keywords: ["speech time calculator", "words to minutes speaking"],
    inputLabel: "Paste Speech, Script or Article",
    inputPlaceholder: "Paste your script here...",
    defaultInput: "Welcome everyone to our quarterly product review. Today we will cover three key milestones we achieved over the last ninety days and share our roadmap for the upcoming quarter.",
    process({ input }) {
      const words = (input.trim().match(/\S+/g) ?? []).length;
      const fmtSec = (wpm: number) => {
        const secs = Math.round((words / wpm) * 60);
        return `${Math.floor(secs / 60)}m ${secs % 60}s`;
      };
      return {
        metrics: [
          { label: "Total Words", value: String(words), highlight: true },
          { label: "Speaking (130 WPM)", value: fmtSec(130) },
          { label: "Fast Speech (160 WPM)", value: fmtSec(160) },
          { label: "Silent Reading (220 WPM)", value: fmtSec(220) },
        ],
        outputText: `Words: ${words}\nSlow Presentation (110 WPM): ${fmtSec(110)}\nAverage Speech (130 WPM): ${fmtSec(130)}\nYouTube / Video (155 WPM): ${fmtSec(155)}\nSilent Reading (220 WPM): ${fmtSec(220)}`,
      };
    },
  }),
  interDef({
    slug: "readability-flesch-kincaid-scorer",
    hub: "seo",
    title: "Flesch-Kincaid Readability & Grade Level Checker",
    description: "Score any English passage for Flesch Reading Ease, grade level, average sentence length, and syllable complexity.",
    keywords: ["flesch kincaid readability calculator", "grade level checker"],
    inputLabel: "English Text Passage",
    inputPlaceholder: "Paste a paragraph or article...",
    defaultInput: "Clear writing helps busy readers understand complex ideas quickly. Short sentences and everyday words make instructions easy to follow for everyone.",
    process({ input }) {
      const words = input.trim().match(/[a-zA-Z]+/g) ?? [];
      const sentences = Math.max(1, (input.match(/[.!?]+/g) ?? []).length);
      const syllables = words.reduce((acc, w) => {
        const m = w.toLowerCase().replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "").match(/[aeiouy]{1,2}/g);
        return acc + Math.max(1, m ? m.length : 1);
      }, 0);
      const wc = Math.max(1, words.length);
      const ease = 206.835 - 1.015 * (wc / sentences) - 84.6 * (syllables / wc);
      const grade = 0.39 * (wc / sentences) + 11.8 * (syllables / wc) - 15.59;
      return {
        metrics: [
          { label: "Flesch Reading Ease", value: fmtNum(Math.max(0, Math.min(100, ease)), 1), highlight: true },
          { label: "FK Grade Level", value: fmtNum(Math.max(1, grade), 1) },
          { label: "Words / Sentence", value: fmtNum(wc / sentences, 1) },
        ],
        outputText: `Words: ${wc}\nSentences: ${sentences}\nSyllables: ${syllables}\nReading Ease: ${fmtNum(ease, 1)} (60–70 is ideal plain English)\nGrade Level: ${fmtNum(Math.max(1, grade), 1)}`,
      };
    },
  }),
  interDef({
    slug: "smart-quotes-typography-fixer",
    hub: "developer",
    title: "Smart Quotes, Em-Dash & Whitespace Typography Fixer",
    description: "Convert between curly smart quotes and straight ASCII quotes, normalize dashes, and fix double spaces.",
    keywords: ["smart quotes converter", "straighten curly quotes"],
    inputLabel: "Text with Curly Quotes or Messy Spacing",
    inputPlaceholder: "“Hello,” she said—‘wait’...",
    defaultInput: "“ContentVerse” — ‘fast’   browser   tools.",
    process({ input }) {
      const cleaned = input
        .replace(/[\u201C\u201D]/g, '"')
        .replace(/[\u2018\u2019]/g, "'")
        .replace(/[\u2013\u2014]/g, "-")
        .replace(/ {2,}/g, " ");
      return {
        metrics: [{ label: "Characters", value: String(cleaned.length), highlight: true }],
        outputText: cleaned,
      };
    },
  }),
  interDef({
    slug: "title-case-ap-chicago-formatter",
    hub: "seo",
    title: "AP & Chicago Style Title Case Headline Formatter",
    description: "Capitalize blog titles, book chapters, and email subjects following AP/Chicago minor-word rules.",
    keywords: ["ap title case converter", "headline capitalization tool"],
    inputLabel: "Headlines (one per line)",
    inputPlaceholder: "how to save money on groceries in india",
    defaultInput: "how to build a daily habit that lasts for years\na complete guide to remote work and productivity",
    process({ input }) {
      const minor = new Set(["a", "an", "and", "as", "at", "but", "by", "for", "if", "in", "nor", "of", "on", "or", "per", "so", "the", "to", "up", "via", "yet"]);
      const out = input.split(/\r?\n/).map((line) => {
        const words = line.trim().split(/\s+/);
        return words.map((w, i) => {
          const low = w.toLowerCase();
          if (i !== 0 && i !== words.length - 1 && minor.has(low)) return low;
          return low.charAt(0).toUpperCase() + low.slice(1);
        }).join(" ");
      });
      return { metrics: [{ label: "Headlines Formatted", value: String(out.length), highlight: true }], outputText: out.join("\n") };
    },
  }),
  interDef({
    slug: "invisible-unicode-whitespace-detector",
    hub: "developer",
    title: "Zero-Width & Hidden Unicode Character Detector/Cleaner",
    description: "Detect and strip invisible zero-width spaces, non-breaking spaces, and BOM characters from copied text.",
    keywords: ["remove invisible characters", "zero width space detector"],
    inputLabel: "Paste Suspicious Text",
    inputPlaceholder: "Text copied from AI, PDFs, or web...",
    defaultInput: "Hello\u200BWorld\u00A0Test\uFEFF",
    process({ input }) {
      const hidden = input.match(/[\u200B-\u200D\uFEFF\u00A0\u2060]/g) ?? [];
      const cleaned = input.replace(/[\u200B-\u200D\uFEFF\u2060]/g, "").replace(/\u00A0/g, " ");
      return {
        metrics: [
          { label: "Hidden Chars Found", value: String(hidden.length), highlight: true },
          { label: "Clean Length", value: `${cleaned.length} chars` },
        ],
        outputText: cleaned,
      };
    },
  }),
  interDef({
    slug: "csv-column-extractor-joiner",
    hub: "developer",
    title: "CSV Column Extractor & Delimiter Switcher (CSV ↔ TSV ↔ Pipe)",
    description: "Extract specific columns from CSV data or switch delimiters between comma, tab, semicolon, and pipe.",
    keywords: ["csv column extractor", "csv to tsv converter"],
    inputLabel: "CSV Input",
    inputPlaceholder: "name,email,city\nAda,ada@x.com,London",
    defaultInput: "name,email,city\nAda,ada@example.com,London\nAarav,aarav@example.com,Pune",
    options: [
      { id: "colIndex", label: "Column # to Extract (0 = All Columns)", type: "number", defaultValue: 0, min: 0, max: 50 },
      {
        id: "delim",
        label: "Output Delimiter",
        type: "select",
        defaultValue: "\t",
        options: [
          { label: "Tab (TSV)", value: "\t" },
          { label: "Pipe (|)", value: " | " },
          { label: "Semicolon (;)", value: ";" },
          { label: "Comma (,)", value: "," },
        ],
      },
    ],
    process({ input, options }) {
      const rows = input.trim().split(/\r?\n/).filter(Boolean).map((r) => r.split(",").map((c) => c.trim()));
      const col = Math.round(n(options.colIndex, 0));
      const out = col > 0 ? rows.map((r) => r[col - 1] ?? "").join("\n") : rows.map((r) => r.join(s(options.delim, "\t"))).join("\n");
      return { metrics: [{ label: "Rows Processed", value: String(rows.length), highlight: true }], outputText: out };
    },
  }),
  interDef({
    slug: "reverse-text-palindrome-checker",
    hub: "developer",
    title: "Text Reverser, Word Flipper & Line Order Inverter",
    description: "Reverse characters, flip word order, invert line sequence (bottom-to-top), and check palindromes.",
    keywords: ["reverse text lines", "palindrome checker"],
    inputLabel: "Input Text",
    inputPlaceholder: "Racecar",
    defaultInput: "First Line\nSecond Line\nThird Line",
    options: [
      {
        id: "mode",
        label: "Reverse Mode",
        type: "select",
        defaultValue: "lines",
        options: [
          { label: "Invert Line Order", value: "lines" },
          { label: "Reverse Characters", value: "chars" },
          { label: "Reverse Word Order", value: "words" },
        ],
      },
    ],
    process({ input, options }) {
      const out =
        options.mode === "chars"
          ? Array.from(input).reverse().join("")
          : options.mode === "words"
            ? input.split(/\s+/).reverse().join(" ")
            : input.split(/\r?\n/).reverse().join("\n");
      const norm = input.toLowerCase().replace(/[^a-z0-9]/g, "");
      const isPal = norm.length > 1 && norm === norm.split("").reverse().join("");
      return {
        metrics: [{ label: "Palindrome?", value: isPal ? "Yes" : "No", highlight: true }],
        outputText: out,
      };
    },
  }),
  interDef({
    slug: "morse-code-translator",
    hub: "developer",
    title: "Text to Morse Code & Morse Decoder",
    description: "Translate plain English text into International Morse Code (dots and dashes) and decode Morse back to text.",
    keywords: ["morse code translator", "text to morse"],
    inputLabel: "Text or Morse Code (.-)",
    inputPlaceholder: "SOS CONTENTVERSE",
    defaultInput: "SOS HELLO WORLD",
    options: [
      {
        id: "dir",
        label: "Direction",
        type: "select",
        defaultValue: "encode",
        options: [
          { label: "Text → Morse", value: "encode" },
          { label: "Morse → Text", value: "decode" },
        ],
      },
    ],
    process({ input, options }) {
      const MAP: Record<string, string> = { A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.", G: "--.", H: "....", I: "..", J: ".---", K: "-.-", L: ".-..", M: "--", N: "-.", O: "---", P: ".--.", Q: "--.-", R: ".-.", S: "...", T: "-", U: "..-", V: "...-", W: ".--", X: "-..-", Y: "-.--", Z: "--..", 0: "-----", 1: ".----", 2: "..---", 3: "...--", 4: "....-", 5: ".....", 6: "-....", 7: "--...", 8: "---..", 9: "----." };
      const REV = Object.fromEntries(Object.entries(MAP).map(([k, v]) => [v, k]));
      if (options.dir === "decode") {
        const out = input.trim().split(" / ").map((w) => w.trim().split(/\s+/).map((c) => REV[c] ?? "?").join("")).join(" ");
        return { metrics: [{ label: "Decoded Length", value: String(out.length), highlight: true }], outputText: out };
      }
      const out = input.toUpperCase().trim().split(/\s+/).map((w) => Array.from(w).map((ch) => MAP[ch] ?? "").filter(Boolean).join(" ")).join(" / ");
      return { metrics: [{ label: "Morse Symbols", value: String(out.length), highlight: true }], outputText: out };
    },
  }),
  interDef({
    slug: "nato-phonetic-alphabet-speller",
    hub: "lifestyle",
    title: "NATO Phonetic Alphabet Speller (Alpha Bravo Charlie)",
    description: "Spell out names, confirmation codes, or license plates in NATO phonetic words for clear phone calls.",
    keywords: ["nato phonetic translator", "alpha bravo charlie speller"],
    inputLabel: "Code, Name or Plate to Spell",
    inputPlaceholder: "PNR 84X9",
    defaultInput: "CV-2026",
    process({ input }) {
      const NATO: Record<string, string> = { A: "Alpha", B: "Bravo", C: "Charlie", D: "Delta", E: "Echo", F: "Foxtrot", G: "Golf", H: "Hotel", I: "India", J: "Juliett", K: "Kilo", L: "Lima", M: "Mike", N: "November", O: "Oscar", P: "Papa", Q: "Quebec", R: "Romeo", S: "Sierra", T: "Tango", U: "Uniform", V: "Victor", W: "Whiskey", X: "X-ray", Y: "Yankee", Z: "Zulu", 0: "Zero", 1: "One", 2: "Two", 3: "Three", 4: "Four", 5: "Five", 6: "Six", 7: "Seven", 8: "Eight", 9: "Nine" };
      const words = Array.from(input.toUpperCase()).map((ch) => NATO[ch] ?? (ch === " " ? "/" : ch));
      return {
        metrics: [{ label: "Characters Spelled", value: String(input.length), highlight: true }],
        outputText: words.join(" · "),
      };
    },
  }),
  interDef({
    slug: "acrostic-list-alphabetizer",
    hub: "developer",
    title: "Comma-Separated List to Bullet / Numbered List Converter",
    description: "Convert comma-separated tags or items into clean newline lists, bullet points, or SQL IN() clauses.",
    keywords: ["comma to newline converter", "sql in clause generator"],
    inputLabel: "Comma-Separated Items",
    inputPlaceholder: "react, nextjs, typescript, tailwind",
    defaultInput: "react, nextjs, typescript, tailwind, prisma",
    options: [
      {
        id: "fmt",
        label: "Output Format",
        type: "select",
        defaultValue: "bullets",
        options: [
          { label: "Bullet List (- item)", value: "bullets" },
          { label: "Newlines Only", value: "lines" },
          { label: "SQL IN ('a', 'b')", value: "sql" },
        ],
      },
    ],
    process({ input, options }) {
      const items = input.split(/[,\n]+/).map((x) => x.trim()).filter(Boolean);
      const out =
        options.fmt === "sql"
          ? `(${items.map((x) => `'${x.replace(/'/g, "''")}'`).join(", ")})`
          : options.fmt === "lines"
            ? items.join("\n")
            : items.map((x) => `- ${x}`).join("\n");
      return { metrics: [{ label: "Items", value: String(items.length), highlight: true }], outputText: out };
    },
  }),
  interDef({
    slug: "passive-voice-adverb-highlighter",
    hub: "seo",
    title: "Passive Voice, Weak Adverb & Long Sentence Checker",
    description: "Spot passive-voice constructions, '-ly' adverbs, and overly long sentences (>25 words) to sharpen prose.",
    keywords: ["passive voice checker", "long sentence detector"],
    inputLabel: "Draft Paragraph or Article",
    inputPlaceholder: "Paste draft text...",
    defaultInput: "The report was written very quickly by the team. It was reviewed carefully before the final presentation was delivered to all stakeholders in the conference room.",
    process({ input }) {
      const passiveMatches = input.match(/\b(?:is|are|was|were|be|been|being)\s+\w+(?:ed|en)\b/gi) ?? [];
      const adverbs = input.match(/\b\w+ly\b/gi) ?? [];
      const sentences = input.split(/[.!?]+/).map((x) => x.trim()).filter(Boolean);
      const longSentences = sentences.filter((s) => s.split(/\s+/).length > 22);
      return {
        metrics: [
          { label: "Passive Constructions", value: String(passiveMatches.length), highlight: true },
          { label: "-ly Adverbs", value: String(adverbs.length) },
          { label: "Long Sentences (>22w)", value: String(longSentences.length) },
        ],
        outputText: `Passive phrases: ${passiveMatches.join(", ") || "None"}\nAdverbs (-ly): ${adverbs.join(", ") || "None"}\nLong sentences: ${longSentences.length}`,
      };
    },
  }),
  interDef({
    slug: "bib-apa-mla-citation-formatter",
    hub: "education",
    title: "APA 7th & MLA 9th Website/Book Citation Generator",
    description: "Format clean APA 7th edition and MLA 9th edition bibliography citations for websites, articles, and books.",
    keywords: ["apa citation generator", "mla 9 citation formatter"],
    inputLabel: "Article / Page Title",
    inputPlaceholder: "Global Utility Design Patterns",
    defaultInput: "Global Utility Design Patterns",
    options: [
      { id: "author", label: "Author (Last, F.)", type: "text", defaultValue: "Sharma, A." },
      { id: "year", label: "Year", type: "text", defaultValue: "2026" },
      { id: "site", label: "Publisher / Website", type: "text", defaultValue: "ContentVerse" },
      { id: "url", label: "URL", type: "text", defaultValue: "https://contentverse.co.in" },
    ],
    process({ input, options }) {
      const title = input.trim() || "Untitled";
      const author = s(options.author, "Author, A.");
      const year = s(options.year, "2026");
      const site = s(options.site, "Publisher");
      const url = s(options.url, "https://example.com");
      const apa = `${author} (${year}). ${title}. ${site}. ${url}`;
      const mla = `${author} "${title}." ${site}, ${year}, ${url}.`;
      return {
        metrics: [{ label: "Formats Ready", value: "APA 7 + MLA 9", highlight: true }],
        outputText: `APA 7th Edition:\n${apa}\n\nMLA 9th Edition:\n${mla}`,
      };
    },
  }),
  interDef({
    slug: "syllable-haiku-line-checker",
    hub: "education",
    title: "Syllable Counter & Haiku (5-7-5) Poetry Checker",
    description: "Count English syllables per line and verify 5-7-5 Haiku structure and cadence.",
    keywords: ["syllable counter haiku", "5 7 5 haiku checker"],
    inputLabel: "Enter 3-Line Haiku or Poem",
    inputPlaceholder: "An old silent pond\nA frog jumps into the pond\nSplash silence again",
    defaultInput: "An old silent pond\nA frog jumps into the pond\nSplash silence again",
    process({ input }) {
      const countWord = (w: string) => {
        const clean = w.toLowerCase().replace(/[^a-z]/g, "");
        if (!clean) return 0;
        if (clean.length <= 3) return 1;
        const m = clean.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "").match(/[aeiouy]{1,2}/g);
        return Math.max(1, m ? m.length : 1);
      };
      const lines = input.split(/\r?\n/).filter((l) => l.trim());
      const counts = lines.map((l) => l.trim().split(/\s+/).reduce((a, w) => a + countWord(w), 0));
      const isHaiku = counts.length === 3 && counts[0] === 5 && counts[1] === 7 && counts[2] === 5;
      return {
        metrics: [
          { label: "Syllable Pattern", value: counts.join(" - ") || "0", highlight: true },
          { label: "5-7-5 Haiku Match?", value: isHaiku ? "Yes (5-7-5)" : "No" },
        ],
        outputText: lines.map((l, i) => `[${counts[i]} syl] ${l}`).join("\n"),
      };
    },
  }),
  interDef({
    slug: "markdown-toc-heading-extractor",
    hub: "developer",
    title: "Markdown Table of Contents (TOC) & Heading Extractor",
    description: "Extract H1–H4 headings from Markdown documents and generate GitHub-compatible anchor Table of Contents links.",
    keywords: ["markdown toc generator", "extract markdown headings"],
    inputLabel: "Paste Markdown Document",
    inputPlaceholder: "# Title\n## Setup\n### Install",
    defaultInput: "# ContentVerse Guide\n## Getting Started\n### Local Setup\n## API Reference",
    process({ input }) {
      const headings = input.split(/\r?\n/).map((l) => l.match(/^(#{1,4})\s+(.+)$/)).filter(Boolean) as RegExpMatchArray[];
      const toc = headings.map((m) => {
        const level = m[1].length;
        const title = m[2].trim();
        const anchor = title.toLowerCase().replace(/[^\w\s-]/g, "").replace(/\s+/g, "-");
        return `${"  ".repeat(Math.max(0, level - 1))}- [${title}](#${anchor})`;
      });
      return {
        metrics: [{ label: "Headings Indexed", value: String(toc.length), highlight: true }],
        outputText: toc.join("\n") || "No # headings found.",
      };
    },
  }),
];
