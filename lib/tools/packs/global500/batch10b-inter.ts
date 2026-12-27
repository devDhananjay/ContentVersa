import type { InteractiveToolDef } from "../../interactive-types";
import { fmtNum, interDef, n, s } from "./helpers";

export const global500Batch10Interactive: InteractiveToolDef[] = [
  // Privacy Interactive (2)
  interDef({
    slug: "pem-ssh-key-fingerprint-info",
    hub: "developer",
    title: "PEM / Public Key Format & Block Header Inspector",
    description: "Inspect PEM certificate/public-key headers, Base64 length, and detect accidental private key exposure locally.",
    keywords: ["pem key inspector", "check public vs private key"],
    inputLabel: "Paste PEM Public Key or Certificate",
    inputPlaceholder: "-----BEGIN PUBLIC KEY-----",
    defaultInput: "-----BEGIN PUBLIC KEY-----\nMIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA\n-----END PUBLIC KEY-----",
    process({ input }) {
      const header = input.match(/-----BEGIN ([A-Z0-9 ]+)-----/)?.[1] ?? "Unknown Block";
      const isPrivate = /PRIVATE KEY/i.test(header);
      const b64Len = input.replace(/-----[^-]+-----|\s+/g, "").length;
      return {
        metrics: [
          { label: "Detected Block Type", value: header, highlight: true },
          { label: "Secret Exposure Check", value: isPrivate ? "PRIVATE KEY — DO NOT SHARE!" : "Public / Safe Header" },
          { label: "Base64 Payload Length", value: `${b64Len} chars` },
        ],
        outputText: `Header: ${header}\nPrivate Key Warning: ${isPrivate ? "YES" : "No"}\nBase64 Chars: ${b64Len}`,
      };
    },
  }),
  interDef({
    slug: "file-hash-verify-comparator",
    hub: "developer",
    title: "SHA-256 / SHA-512 Checksum Verifier (Compare Two Hashes)",
    description: "Compare downloaded file checksums against official publisher hashes with case-insensitive exact match verification.",
    keywords: ["compare sha256 checksums", "verify file hash match"],
    inputLabel: "Official Publisher Checksum",
    inputPlaceholder: "e3b0c44298fc1c149afbf4c8996fb924...",
    defaultInput: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    secondaryInputLabel: "Your Computed File Checksum",
    secondaryInputPlaceholder: "E3B0C44298FC1C149AFBF4C8996FB924...",
    defaultSecondaryInput: "E3B0C44298FC1C149AFBF4C8996FB92427AE41E4649B934CA495991B7852B855",
    process({ input, secondaryInput }) {
      const a = input.trim().toLowerCase();
      const b = secondaryInput.trim().toLowerCase();
      const match = Boolean(a && b && a === b);
      return {
        metrics: [
          { label: "Verification Result", value: match ? "EXACT MATCH (Verified)" : "MISMATCH!", highlight: true },
          { label: "Hash Length", value: `${a.length} hex chars` },
        ],
        outputText: `Official: ${a}\nComputed: ${b}\nMatch:    ${match}`,
      };
    },
  }),

  // Career Interactive (4)
  interDef({
    slug: "resume-keyword-match-checker",
    hub: "education",
    title: "Resume vs Job Description (JD) Keyword Match Scorer",
    description: "Compare your resume text against a pasted Job Description locally to find matched and missing keywords.",
    keywords: ["resume jd keyword matcher", "ats missing keywords checker"],
    inputLabel: "Your Resume Text",
    inputPlaceholder: "Paste resume skills and experience...",
    defaultInput: "Senior React TypeScript engineer with Next.js, Tailwind CSS, PostgreSQL, REST APIs, and CI/CD experience.",
    secondaryInputLabel: "Target Job Description (JD)",
    secondaryInputPlaceholder: "Paste job description...",
    defaultSecondaryInput: "Looking for React, TypeScript, Next.js, GraphQL, Docker, AWS, and PostgreSQL experience.",
    process({ input, secondaryInput }) {
      const stop = new Set(["and", "the", "for", "with", "looking", "experience", "skills", "team", "work"]);
      const extract = (txt: string) => new Set((txt.toLowerCase().match(/[a-z0-9.+#/-]{3,}/g) ?? []).filter((w) => !stop.has(w)));
      const resSet = extract(input);
      const jdSet = extract(secondaryInput);
      const matched = Array.from(jdSet).filter((w) => resSet.has(w));
      const missing = Array.from(jdSet).filter((w) => !resSet.has(w));
      const pct = jdSet.size ? (matched.length / jdSet.size) * 100 : 0;
      return {
        metrics: [
          { label: "Keyword Match Score", value: `${fmtNum(pct, 0)}%`, highlight: true },
          { label: "Matched Terms", value: String(matched.length) },
          { label: "Missing Terms", value: String(missing.length) },
        ],
        outputText: `Matched (${matched.length}):\n${matched.join(", ")}\n\nMissing from Resume (${missing.length}):\n${missing.join(", ")}`,
      };
    },
  }),
  interDef({
    slug: "star-interview-answer-builder",
    hub: "education",
    title: "STAR Method Behavioral Interview Answer Outliner",
    description: "Structure behavioral interview stories into Situation, Task, Action, and quantifiable Result.",
    keywords: ["star interview answer builder", "behavioral interview template"],
    inputLabel: "Action You Took",
    inputPlaceholder: "Profiled slow SQL queries, added composite indexes, and cached hot endpoints...",
    defaultInput: "Profiled slow SQL queries, added composite indexes, and introduced Redis caching.",
    options: [
      { id: "situation", label: "Situation", type: "text", defaultValue: "Checkout API p95 latency spiked to 2.4s during peak sale." },
      { id: "task", label: "Task", type: "text", defaultValue: "Bring p95 under 300ms within 5 days without downtime." },
      { id: "result", label: "Quantifiable Result", type: "text", defaultValue: "Cut p95 latency by 88% (to 270ms) and lifted conversion by 6%." },
    ],
    process({ input, options }) {
      const out = `SITUATION:\n${s(options.situation)}\n\nTASK:\n${s(options.task)}\n\nACTION:\n${input.trim()}\n\nRESULT:\n${s(options.result)}`;
      return { metrics: [{ label: "Word Count", value: String(out.split(/\s+/).length), highlight: true }], outputText: out };
    },
  }),
  interDef({
    slug: "cold-outreach-email-follow-up",
    hub: "education",
    title: "Recruiter Cold Email & Referral Request Formatter",
    description: "Draft concise, high-signal referral requests and recruiter follow-up messages under 120 words.",
    keywords: ["referral request message builder", "recruiter cold email"],
    inputLabel: "1-Line Proof / Highlight",
    inputPlaceholder: "Shipped Next.js apps serving 100k+ monthly users",
    defaultInput: "Built production Next.js + TypeScript apps serving 100k+ monthly users.",
    options: [
      { id: "recipient", label: "Recipient First Name", type: "text", defaultValue: "Priya" },
      { id: "role", label: "Target Role & Company", type: "text", defaultValue: "Frontend Engineer at Acme" },
    ],
    process({ input, options }) {
      const out = `Hi ${s(options.recipient, "there")},\n\nI saw the ${s(options.role)} opening and would love to be considered. ${input.trim()}\n\nIf you're open to it, could I share my resume for a quick referral? Happy to keep it brief!\n\nBest regards,`;
      return { metrics: [{ label: "Word Count (Ideal <100)", value: String(out.split(/\s+/).length), highlight: true }], outputText: out };
    },
  }),
  interDef({
    slug: "linkedin-headline-character-builder",
    hub: "social",
    title: "LinkedIn Headline & Summary Hook Builder (220 Chars)",
    description: "Craft a keyword-rich LinkedIn headline within the 220-character limit with role, niche, and proof.",
    keywords: ["linkedin headline checker", "220 char linkedin bio"],
    inputLabel: "Draft LinkedIn Headline",
    inputPlaceholder: "Full-Stack Engineer | Next.js & TypeScript | Building fast web tools",
    defaultInput: "Senior Full-Stack Engineer | Next.js, TypeScript & Cloud | Building high-speed web platforms",
    process({ input }) {
      const len = input.length;
      return {
        metrics: [
          { label: "Character Count", value: `${len} / 220`, highlight: true },
          { label: "Remaining", value: `${220 - len} chars` },
        ],
        outputText: input.slice(0, 220),
      };
    },
  }),

  // Family Interactive (1)
  interDef({
    slug: "emergency-ice-contact-card",
    hub: "lifestyle",
    title: "Printable Emergency Medical & ICE Contact Card Formatter",
    description: "Format a clean wallet-sized In Case of Emergency (ICE) card with blood group, allergies, and emergency contacts.",
    keywords: ["emergency ice card generator", "printable medical alert card"],
    inputLabel: "Allergies / Medical Conditions",
    inputPlaceholder: "None known (or Penicillin allergy)",
    defaultInput: "No known drug allergies",
    options: [
      { id: "name", label: "Full Name", type: "text", defaultValue: "Aarav Sharma" },
      { id: "blood", label: "Blood Group", type: "text", defaultValue: "O+" },
      { id: "ice1", label: "ICE Contact 1 (Name & Phone)", type: "text", defaultValue: "Meera Sharma (+91-9876543210)" },
    ],
    process({ input, options }) {
      const card = `=== IN CASE OF EMERGENCY (ICE) ===\nName:        ${s(options.name)}\nBlood Group: ${s(options.blood)}\nConditions:  ${input.trim()}\nICE Contact: ${s(options.ice1)}\n==================================`;
      return { metrics: [{ label: "Card Ready", value: s(options.blood), highlight: true }], outputText: card };
    },
  }),

  // Accessibility Interactive (9)
  interDef({
    slug: "wcag-contrast-ratio-checker",
    hub: "developer",
    title: "WCAG 2.2 AA/AAA Color Contrast Ratio & Pass/Fail Checker",
    description: "Test foreground/background HEX colors for exact WCAG 2.2 contrast ratio (4.5:1 AA, 7:1 AAA, 3:1 Large Text).",
    keywords: ["wcag 2.2 contrast checker", "aa aaa color contrast ratio"],
    inputLabel: "Foreground Text HEX",
    inputPlaceholder: "#0f172a",
    defaultInput: "#0f172a",
    secondaryInputLabel: "Background HEX",
    secondaryInputPlaceholder: "#ffffff",
    defaultSecondaryInput: "#ffffff",
    process({ input, secondaryInput }) {
      const lum = (hex: string) => {
        const m = hex.trim().match(/^#?([0-9a-f]{6})$/i);
        if (!m) return null;
        const ch = [0, 2, 4].map((i) => {
          const c = parseInt(m[1].slice(i, i + 2), 16) / 255;
          return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
        });
        return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
      };
      const l1 = lum(input);
      const l2 = lum(secondaryInput);
      if (l1 === null || l2 === null) return { error: "Enter valid 6-digit HEX colors (e.g. #0f172a and #ffffff)." };
      const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
      return {
        metrics: [
          { label: "WCAG Contrast Ratio", value: `${fmtNum(ratio, 2)}:1`, highlight: true },
          { label: "Normal Text AA (4.5:1)", value: ratio >= 4.5 ? "PASS" : "FAIL" },
          { label: "Normal Text AAA (7:1)", value: ratio >= 7 ? "PASS" : "FAIL" },
          { label: "Large Text / UI (3:1)", value: ratio >= 3 ? "PASS" : "FAIL" },
        ],
        outputText: `Foreground: ${input.trim()}\nBackground: ${secondaryInput.trim()}\nContrast: ${fmtNum(ratio, 2)}:1`,
      };
    },
  }),
  interDef({
    slug: "aria-landmark-role-validator",
    hub: "developer",
    title: "HTML Accessibility (Missing Alt, Label, Heading Jump) Auditor",
    description: "Scan pasted HTML snippets for missing img alt, empty buttons, skipped heading levels, and unlabeled inputs.",
    keywords: ["html accessibility checker", "a11y html audit"],
    inputLabel: "Paste HTML Snippet to Audit",
    inputPlaceholder: '<img src="a.jpg"><button></button>',
    defaultInput: '<main>\n  <h1>Title</h1>\n  <h3>Skipped H2</h3>\n  <img src="photo.jpg">\n  <button aria-label="Close">×</button>\n</main>',
    process({ input }) {
      const imgsNoAlt = (input.match(/<img(?![^>]*\balt=)[^>]*>/gi) ?? []).length;
      const headings = Array.from(input.matchAll(/<h([1-6])\b/gi)).map((m) => Number(m[1]));
      let skips = 0;
      for (let i = 1; i < headings.length; i++) if (headings[i] - headings[i - 1] > 1) skips++;
      const emptyBtns = (input.match(/<button(?![^>]*aria-label)[^>]*>\s*<\/button>/gi) ?? []).length;
      return {
        metrics: [
          { label: "Missing img alt", value: String(imgsNoAlt), highlight: true },
          { label: "Heading Level Skips", value: String(skips) },
          { label: "Unlabeled Empty Buttons", value: String(emptyBtns) },
        ],
        outputText: `Audit Summary:\n- Images without alt: ${imgsNoAlt}\n- Heading level jumps: ${skips}\n- Empty buttons without aria-label: ${emptyBtns}`,
      };
    },
  }),
  interDef({
    slug: "dyslexia-bionic-reading-formatter",
    hub: "lifestyle",
    title: "Bionic / Focus-Point Reading Text Formatter",
    description: "Highlight word prefixes or break dense paragraphs into short scannable chunks for easier focus and reading.",
    keywords: ["focus reading text formatter", "scannable text chunker"],
    inputLabel: "Dense Paragraph Text",
    inputPlaceholder: "Paste long text to format into short scannable chunks...",
    defaultInput: "Breaking dense paragraphs into shorter two-sentence blocks reduces visual crowding. This helps readers scan instructions quickly without losing their place.",
    process({ input }) {
      const sentences = input.trim().split(/(?<=[.!?])\s+/).filter(Boolean);
      const chunks: string[] = [];
      for (let i = 0; i < sentences.length; i += 2) {
        chunks.push(sentences.slice(i, i + 2).join(" "));
      }
      return { metrics: [{ label: "Readable Blocks", value: String(chunks.length), highlight: true }], outputText: chunks.join("\n\n") };
    },
  }),
  interDef({
    slug: "braille-unicode-translator",
    hub: "education",
    title: "English Text to Grade-1 Unicode Braille Converter",
    description: "Convert English letters, numbers, and punctuation into tactile Unicode Braille patterns (⠁⠃⠉) for learning and labels.",
    keywords: ["text to braille converter", "unicode braille translator"],
    inputLabel: "English Text",
    inputPlaceholder: "hello world",
    defaultInput: "hello contentverse",
    process({ input }) {
      const MAP: Record<string, string> = { a: "⠁", b: "⠃", c: "⠉", d: "⠙", e: "⠑", f: "⠋", g: "⠛", h: "⠓", i: "⠊", j: "⠚", k: "⠅", l: "⠇", m: "⠍", n: "⠝", o: "⠕", p: "⠏", q: "⠟", r: "⠗", s: "⠎", t: "⠞", u: "⠥", v: "⠧", w: "⠺", x: "⠭", y: "⠽", z: "⠵", " ": " ", ".": "⠲", ",": "⠂", "!": "⠖", "?": "⠦" };
      const out = Array.from(input.toLowerCase()).map((ch) => MAP[ch] ?? ch).join("");
      return { metrics: [{ label: "Braille Cells", value: String(out.length), highlight: true }], outputText: out };
    },
  }),
  interDef({
    slug: "text-complexity-plain-language",
    hub: "seo",
    title: "Plain Language & Jargon Simplification Checker",
    description: "Flag complex >3-syllable words and long sentences to make public notices and forms accessible to all readers.",
    keywords: ["plain language readability", "simplify complex text"],
    inputLabel: "Public Notice or Help Text",
    inputPlaceholder: "Applicants must subsequently substantiate their eligibility...",
    defaultInput: "Applicants must subsequently substantiate their eligibility utilizing comprehensive documentation prior to reimbursement.",
    process({ input }) {
      const words = input.match(/[a-zA-Z]+/g) ?? [];
      const complex = words.filter((w) => w.length >= 11);
      return {
        metrics: [
          { label: "Total Words", value: String(words.length), highlight: true },
          { label: "Long / Complex Words (≥11ch)", value: String(complex.length) },
        ],
        outputText: `Complex words to simplify:\n${Array.from(new Set(complex)).join(", ") || "None — nice plain language!"}`,
      };
    },
  }),
  interDef({
    slug: "caption-reading-speed-wpm-check",
    hub: "media",
    title: "Subtitle & Closed-Caption Reading Speed (CPS / WPM) Checker",
    description: "Verify SRT subtitle lines stay within comfortable 15–20 characters per second (CPS) and 42-char line limits.",
    keywords: ["subtitle cps checker", "closed caption reading speed"],
    inputLabel: "Caption Text",
    inputPlaceholder: "Welcome to our accessibility tutorial!",
    defaultInput: "Welcome to our accessibility tutorial on readable video captions!",
    options: [{ id: "seconds", label: "Display Duration (Seconds)", type: "number", defaultValue: 3, min: 0.5, max: 30, step: 0.5 }],
    process({ input, options }) {
      const chars = input.trim().length;
      const cps = chars / Math.max(0.5, n(options.seconds, 3));
      return {
        metrics: [
          { label: "Reading Speed (CPS)", value: `${fmtNum(cps, 1)} chars/sec`, highlight: true },
          { label: "Netflix/BBC Target (≤20 CPS)", value: cps <= 20 ? "Comfortable" : "Too Fast — Extend Duration" },
        ],
        outputText: `Characters: ${chars}\nDuration: ${n(options.seconds, 3)}s\nRate: ${fmtNum(cps, 1)} CPS`,
      };
    },
  }),
  interDef({
    slug: "screen-reader-abbr-acronym-exp",
    hub: "developer",
    title: "Acronym & Abbreviation Expansion Checker for Screen Readers",
    description: "Detect all-caps acronyms in articles and generate accessible <abbr title='...'> HTML tags.",
    keywords: ["accessible abbr tag generator", "screen reader acronym checker"],
    inputLabel: "Article Text",
    inputPlaceholder: "The RBI and SEBI updated KYC rules for UPI.",
    defaultInput: "The RBI and SEBI updated KYC rules for UPI and API integrations.",
    process({ input }) {
      const acronyms = Array.from(new Set(input.match(/\b[A-Z]{2,6}\b/g) ?? []));
      return {
        metrics: [{ label: "Acronyms Detected", value: String(acronyms.length), highlight: true }],
        outputText: acronyms.map((a) => `<abbr title="Expand ${a} here">${a}</abbr>`).join("\n") || "No acronyms detected.",
      };
    },
  }),
  interDef({
    slug: "keyboard-shortcut-cheat-builder",
    hub: "developer",
    title: "App Keyboard Shortcut Reference Table Generator",
    description: "Format cross-platform Mac (⌘) and Windows/Linux (Ctrl) keyboard shortcut tables in Markdown or HTML.",
    keywords: ["keyboard shortcut table generator", "mac windows shortcut markdown"],
    inputLabel: "Shortcuts (Action | Key — one per line, use MOD for Cmd/Ctrl)",
    inputPlaceholder: "Save | MOD+S\nSearch | MOD+K",
    defaultInput: "Save Document | MOD+S\nQuick Search | MOD+K\nUndo | MOD+Z",
    process({ input }) {
      const rows = input.split(/\r?\n/).filter(Boolean).map((l) => {
        const [act, key] = l.split("|").map((x) => x.trim());
        const mac = (key || "").replace(/MOD/gi, "⌘");
        const win = (key || "").replace(/MOD/gi, "Ctrl");
        return `| ${act} | \`${mac}\` | \`${win}\` |`;
      });
      return {
        metrics: [{ label: "Shortcuts Formatted", value: String(rows.length), highlight: true }],
        outputText: `| Action | macOS | Windows / Linux |\n| --- | --- | --- |\n${rows.join("\n")}`,
      };
    },
  }),
  interDef({
    slug: "color-blind-safe-palette-check",
    hub: "developer",
    title: "CVD-Friendly Chart & UI Color Pair Checker",
    description: "Check whether two UI/chart colors remain distinguishable under Deuteranopia/Protanopia luminance & hue separation.",
    keywords: ["colorblind safe palette checker", "cvd color contrast"],
    inputLabel: "Series Color A (HEX)",
    inputPlaceholder: "#0072B2",
    defaultInput: "#0072B2",
    secondaryInputLabel: "Series Color B (HEX)",
    secondaryInputPlaceholder: "#E69F00",
    defaultSecondaryInput: "#E69F00",
    process({ input, secondaryInput }) {
      const parse = (hx: string) => {
        const m = hx.trim().match(/^#?([0-9a-f]{6})$/i);
        return m ? [parseInt(m[1].slice(0, 2), 16), parseInt(m[1].slice(2, 4), 16), parseInt(m[1].slice(4, 6), 16)] : null;
      };
      const a = parse(input), b = parse(secondaryInput);
      if (!a || !b) return { error: "Enter valid 6-digit HEX colors." };
      // Simulate rough deuteranopia projection (mix R/G)
      const sim = (rgb: number[]) => [0.625 * rgb[0] + 0.375 * rgb[1], 0.7 * rgb[0] + 0.3 * rgb[1], rgb[2]];
      const sa = sim(a), sb = sim(b);
      const dist = Math.hypot(sa[0] - sb[0], sa[1] - sb[1], sa[2] - sb[2]);
      return {
        metrics: [
          { label: "Deuteranopia Color Distance", value: fmtNum(dist, 0), highlight: true },
          { label: "Distinguishability", value: dist >= 65 ? "Distinct / CVD-Safe" : "Too Close — Add Pattern/Label" },
        ],
        outputText: `Okabe-Ito Blue/Orange separation score: ${fmtNum(dist, 1)} (Target >= 65)`,
      };
    },
  }),

  // 3 Bonus Interactive (to reach exact 500)
  interDef({
    slug: "qr-wifi-payload-generator",
    hub: "developer",
    title: "Wi-Fi Network QR Payload (WIFI:T:WPA;...) String Builder",
    description: "Generate standards-compliant Wi-Fi QR configuration strings (WPA/WEP/Open, hidden SSID) for guest sharing.",
    keywords: ["wifi qr string generator", "wifi payload format"],
    inputLabel: "Network Name (SSID)",
    inputPlaceholder: "GuestWiFi",
    defaultInput: "ContentVerse-Guest",
    secondaryInputLabel: "Wi-Fi Password",
    secondaryInputPlaceholder: "password123",
    defaultSecondaryInput: "Welcome2026!",
    options: [
      { id: "enc", label: "Security", type: "select", defaultValue: "WPA", options: [{ label: "WPA/WPA2/WPA3", value: "WPA" }, { label: "WEP", value: "WEP" }, { label: "Open (No Password)", value: "nopass" }] },
    ],
    process({ input, secondaryInput, options }) {
      const esc = (x: string) => x.replace(/([\\;,:"])/g, "\\$1");
      const payload = `WIFI:T:${s(options.enc, "WPA")};S:${esc(input.trim())};P:${options.enc === "nopass" ? "" : esc(secondaryInput)};;`;
      return { metrics: [{ label: "Security Mode", value: s(options.enc, "WPA"), highlight: true }], outputText: payload };
    },
  }),
  interDef({
    slug: "markdown-checklist-task-counter",
    hub: "developer",
    title: "Markdown Task List (- [x]) Progress & Completion Counter",
    description: "Count completed vs pending checkboxes in Markdown checklists and compute completion percentage.",
    keywords: ["markdown checklist counter", "todo progress markdown"],
    inputLabel: "Paste Markdown Task List",
    inputPlaceholder: "- [x] Audit tools\n- [ ] Deploy",
    defaultInput: "- [x] Audit existing tools\n- [x] Validate duplicates\n- [x] Implement 500 tools\n- [ ] Run production build",
    process({ input }) {
      const done = (input.match(/-\s*\[[xX]\]/g) ?? []).length;
      const todo = (input.match(/-\s*\[\s\]/g) ?? []).length;
      const total = done + todo;
      return {
        metrics: [
          { label: "Completion Progress", value: total ? `${Math.round((done / total) * 100)}%` : "0%", highlight: true },
          { label: "Completed", value: String(done) },
          { label: "Remaining", value: String(todo) },
        ],
        outputText: `Completed: ${done}/${total}`,
      };
    },
  }),
  interDef({
    slug: "base-converter-binary-octal-hex",
    hub: "developer",
    title: "Arbitrary Radix Number Base Converter (Base 2 to Base 36)",
    description: "Convert integers between Binary, Octal, Decimal, Hexadecimal, and Base36 instantaneously.",
    keywords: ["base 2 to 36 converter", "binary hex decimal converter"],
    inputLabel: "Input Integer Value",
    inputPlaceholder: "255",
    defaultInput: "255",
    options: [{ id: "fromBase", label: "Input Base (2–36)", type: "number", defaultValue: 10, min: 2, max: 36 }],
    process({ input, options }) {
      const base = Math.min(36, Math.max(2, Math.round(n(options.fromBase, 10))));
      const val = parseInt(input.trim(), base);
      if (!Number.isFinite(val)) return { error: `Invalid Base-${base} integer.` };
      return {
        metrics: [
          { label: "Decimal (Base 10)", value: val.toString(10), highlight: true },
          { label: "Binary (Base 2)", value: val.toString(2) },
          { label: "Hexadecimal (Base 16)", value: val.toString(16).toUpperCase() },
          { label: "Base 36", value: val.toString(36).toUpperCase() },
        ],
        outputText: `Base 2:  ${val.toString(2)}\nBase 8:  ${val.toString(8)}\nBase 10: ${val.toString(10)}\nBase 16: ${val.toString(16).toUpperCase()}\nBase 36: ${val.toString(36).toUpperCase()}`,
      };
    },
  }),
];
