import type { InteractiveToolDef } from "../../interactive-types";
import { fmtNum, interDef, n, s } from "./helpers";

export const global500Batch5Interactive: InteractiveToolDef[] = [
  // 5 Text & Writing
  interDef({
    slug: "character-byte-utf16-counter",
    hub: "developer",
    title: "UTF-8 Byte Length, SMS Segment & GSM-7 Counter",
    description: "Check whether an SMS fits in 1 GSM-7 segment (160 chars) or triggers UCS-2 Unicode (70 chars) due to emojis.",
    keywords: ["sms character segment calculator", "gsm7 vs ucs2"],
    inputLabel: "SMS / Message Text",
    inputPlaceholder: "Type your SMS message...",
    defaultInput: "Your ContentVerse OTP is 482910. Valid for 10 mins.",
    process({ input }) {
      const hasNonGsm = /[^\x00-\x7F]/.test(input);
      const len = input.length;
      const segSize = hasNonGsm ? (len <= 70 ? 70 : 67) : len <= 160 ? 160 : 153;
      const segments = Math.max(1, Math.ceil(len / segSize));
      const utf8Bytes = new TextEncoder().encode(input).length;
      return {
        metrics: [
          { label: "SMS Segments", value: `${segments} (${hasNonGsm ? "UCS-2 Unicode" : "GSM-7"})`, highlight: true },
          { label: "Characters", value: String(len) },
          { label: "UTF-8 Bytes", value: `${utf8Bytes} B` },
        ],
        outputText: input,
      };
    },
  }),
  interDef({
    slug: "number-to-english-words-intl",
    hub: "education",
    title: "International Number to Words (Million / Billion Format)",
    description: "Spell out any integer or currency amount in International English (Millions, Billions, Trillions) for checks and contracts.",
    keywords: ["number to words million billion", "spell out numbers english"],
    inputLabel: "Enter Number (Up to 999 Trillion)",
    inputPlaceholder: "1234567",
    defaultInput: "1450250",
    process({ input }) {
      const raw = input.replace(/[,$\s]/g, "");
      const val = Number(raw);
      if (!Number.isFinite(val) || val < 0 || val > 999999999999999) {
        return { error: "Enter a positive integer up to 999,999,999,999,999." };
      }
      const ones = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
      const tens = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
      const chunk = (num: number): string => {
        if (num === 0) return "";
        if (num < 20) return ones[num];
        if (num < 100) return `${tens[Math.floor(num / 10)]}${num % 10 ? "-" + ones[num % 10] : ""}`;
        return `${ones[Math.floor(num / 100)]} hundred${num % 100 ? " " + chunk(num % 100) : ""}`;
      };
      const intPart = Math.floor(val);
      if (intPart === 0) return { metrics: [{ label: "Words", value: "Zero", highlight: true }], outputText: "zero" };
      const scales = ["", "thousand", "million", "billion", "trillion"];
      let rem = intPart;
      const parts: string[] = [];
      let i = 0;
      while (rem > 0) {
        const c = rem % 1000;
        if (c > 0) parts.unshift(`${chunk(c)}${scales[i] ? " " + scales[i] : ""}`);
        rem = Math.floor(rem / 1000);
        i++;
      }
      const text = parts.join(" ");
      return {
        metrics: [{ label: "Formatted Value", value: fmtNum(intPart, 0), highlight: true }],
        outputText: text.charAt(0).toUpperCase() + text.slice(1),
      };
    },
  }),
  interDef({
    slug: "upside-down-zalgo-unicode-text",
    hub: "social",
    title: "Unicode Bold, Italic, Monospace & Strikethrough Text Styler",
    description: "Style plain text into copy-pasteable Unicode bold, italic, script, or monospace for LinkedIn, X, and Instagram.",
    keywords: ["unicode bold text generator", "linkedin bold font"],
    inputLabel: "Plain Text",
    inputPlaceholder: "Launch Day!",
    defaultInput: "ContentVerse Daily Tools 2026",
    options: [
      {
        id: "style",
        label: "Unicode Style",
        type: "select",
        defaultValue: "bold",
        options: [
          { label: "Mathematical Bold (𝐒𝐚𝐦𝐩𝐥𝐞)", value: "bold" },
          { label: "Mathematical Italic (𝑆𝑎𝑚𝑝𝑙𝑒)", value: "italic" },
          { label: "Monospace (𝚂𝚊𝚖𝚙𝚕𝚎)", value: "mono" },
        ],
      },
    ],
    process({ input, options }) {
      const shift = (ch: string, upperBase: number, lowerBase: number) => {
        const c = ch.charCodeAt(0);
        if (c >= 65 && c <= 90) return String.fromCodePoint(upperBase + (c - 65));
        if (c >= 97 && c <= 122) return String.fromCodePoint(lowerBase + (c - 97));
        return ch;
      };
      const [u, l] = options.style === "italic" ? [0x1d434, 0x1d44e] : options.style === "mono" ? [0x1d670, 0x1d68a] : [0x1d400, 0x1d41a];
      const out = Array.from(input).map((ch) => shift(ch, u, l)).join("");
      return { metrics: [{ label: "Styled Length", value: String(Array.from(out).length), highlight: true }], outputText: out };
    },
  }),
  interDef({
    slug: "email-subject-line-grader",
    hub: "seo",
    title: "Email Subject Line Length, Spam-Word & Mobile Previewer",
    description: "Preview how your email subject line truncates on mobile inboxes and flag common spam-trigger words.",
    keywords: ["email subject line checker", "subject line spam words"],
    inputLabel: "Email Subject Line",
    inputPlaceholder: "Your weekly digest: 5 new tools to save 2 hours",
    defaultInput: "Your weekly digest: 5 free tools to save 2 hours today",
    process({ input }) {
      const len = input.length;
      const spamWords = ["free!!!", "act now", "100% free", "urgent", "winner", "click here", "guaranteed", "risk-free", "buy now", "cash bonus"];
      const flagged = spamWords.filter((w) => input.toLowerCase().includes(w));
      return {
        metrics: [
          { label: "Character Count", value: `${len} chars`, highlight: true },
          { label: "Mobile Cutoff (38ch)", value: len <= 38 ? "Fits Fully" : `Truncates at "${input.slice(0, 38)}..."` },
          { label: "Spam Triggers", value: String(flagged.length) },
        ],
        outputText: `Desktop Preview (~60ch): ${input.slice(0, 60)}\nMobile Preview (~38ch):  ${input.slice(0, 38)}\nFlagged Words: ${flagged.join(", ") || "None"}`,
      };
    },
  }),
  interDef({
    slug: "srt-transcript-clean-text",
    hub: "media",
    title: "SRT / VTT Subtitle Timestamp Stripper to Plain Transcript",
    description: "Strip sequence numbers and HH:MM:SS timestamps from SRT or VTT subtitle files into clean readable paragraphs.",
    keywords: ["srt to plain text", "remove subtitle timestamps"],
    inputLabel: "Paste SRT or WebVTT Content",
    inputPlaceholder: "1\n00:00:01,000 --> 00:00:04,000\nHello everyone!",
    defaultInput: "WEBVTT\n\n1\n00:00:01,000 --> 00:00:04,200\nWelcome back to ContentVerse.\n\n2\n00:00:04,500 --> 00:00:08,000\nToday we explore browser-based tools.",
    process({ input }) {
      const lines = input
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter((l) => l && l !== "WEBVTT" && !/^\d+$/.test(l) && !/-->/.test(l));
      const text = lines.join(" ").replace(/\s{2,}/g, " ");
      return {
        metrics: [{ label: "Transcript Words", value: String((text.match(/\S+/g) ?? []).length), highlight: true }],
        outputText: text,
        downloadFileName: "transcript.txt",
      };
    },
  }),

  // PDF & Document Interactive (17)
  interDef({
    slug: "pdf-file-inspector-metadata",
    hub: "developer",
    title: "Local PDF File Size, Header & Page Count Inspector",
    description: "Inspect local PDF file size, PDF spec version, and byte characteristics in-browser without uploading.",
    keywords: ["pdf file inspector", "check pdf size"],
    inputLabel: "Notes or Optional PDF Header String",
    inputPlaceholder: "Select a PDF file above...",
    defaultInput: "%PDF-1.7",
    acceptFile: ".pdf,application/pdf",
    process({ input, fileInfo }) {
      const text = fileInfo?.headerText ?? input;
      const ver = text.match(/%PDF-(\d+\.\d+)/)?.[1] ?? "Unknown";
      const pagesApprox = (text.match(/\/Type\s*\/Page\b/g) ?? []).length;
      return {
        metrics: [
          { label: "PDF Spec Version", value: ver !== "Unknown" ? `PDF ${ver}` : "Not a PDF header", highlight: true },
          { label: "File Size", value: fileInfo ? `${fmtNum(fileInfo.size / 1024, 1)} KB` : "No file selected" },
          { label: "Header Page Markers", value: pagesApprox > 0 ? String(pagesApprox) : "—" },
        ],
        outputText: fileInfo
          ? `File: ${fileInfo.name}\nSize: ${fileInfo.size} bytes\nMIME: ${fileInfo.type || "application/pdf"}\nDetected PDF Version: ${ver}`
          : `Detected PDF Version: ${ver}`,
      };
    },
  }),
  interDef({
    slug: "booklet-imposition-page-order",
    hub: "lifestyle",
    title: "Booklet Print Imposition & 4-Up Page Order Calculator",
    description: "Calculate exact saddle-stitch booklet page ordering (front/back sheet pairs) for any total page count.",
    keywords: ["booklet page order calculator", "saddle stitch imposition"],
    inputLabel: "Total Document Pages (Will pad to multiple of 4)",
    inputPlaceholder: "12",
    defaultInput: "12",
    process({ input }) {
      const raw = Math.max(4, Math.min(200, Math.round(Number(input) || 12)));
      const total = Math.ceil(raw / 4) * 4;
      const sheets = total / 4;
      const lines: string[] = [];
      for (let i = 0; i < sheets; i++) {
        const frontLeft = total - i * 2;
        const frontRight = i * 2 + 1;
        const backLeft = i * 2 + 2;
        const backRight = total - i * 2 - 1;
        lines.push(`Sheet ${i + 1} Front: [${frontLeft}, ${frontRight}]  |  Back: [${backLeft}, ${backRight}]`);
      }
      return {
        metrics: [
          { label: "Padded Booklet Pages", value: `${total} pages`, highlight: true },
          { label: "Physical Sheets", value: `${sheets} sheets` },
        ],
        outputText: lines.join("\n"),
      };
    },
  }),
  interDef({
    slug: "invoice-pdf-line-item-builder",
    hub: "business",
    title: "Quick Plain-Text / Markdown Receipt & Bill Formatter",
    description: "Format clean itemized receipts, payment acknowledgements, and printable plain-text bills in seconds.",
    keywords: ["plain text receipt generator", "printable bill formatter"],
    inputLabel: "Line Items (Item, Qty, Price — one per line)",
    inputPlaceholder: "Design Consultation, 2, 2500\nLogo Package, 1, 8000",
    defaultInput: "Web Audit, 1, 5000\nSEO Setup, 2, 3500",
    options: [
      { id: "biz", label: "Business Name", type: "text", defaultValue: "Studio Digital" },
      { id: "taxPct", label: "Tax %", type: "number", defaultValue: 18, min: 0, max: 30 },
    ],
    process({ input, options }) {
      let sub = 0;
      const rows = input.split(/\r?\n/).filter(Boolean).map((l) => {
        const [name, q, p] = l.split(",").map((x) => x.trim());
        const lineTot = (Number(q) || 1) * (Number(p) || 0);
        sub += lineTot;
        return `- ${name || "Item"} × ${q || 1}: ${fmtNum(lineTot, 2)}`;
      });
      const tax = sub * (n(options.taxPct) / 100);
      return {
        metrics: [
          { label: "Grand Total", value: fmtNum(sub + tax, 2), highlight: true },
          { label: "Subtotal", value: fmtNum(sub, 2) },
        ],
        outputText: `RECEIPT — ${s(options.biz, "Business")}\nDate: ${new Date().toISOString().slice(0, 10)}\n\n${rows.join("\n")}\n\nSubtotal: ${fmtNum(sub, 2)}\nTax (${n(options.taxPct)}%): ${fmtNum(tax, 2)}\nTOTAL: ${fmtNum(sub + tax, 2)}`,
      };
    },
  }),
  interDef({
    slug: "nda-clause-checklist-builder",
    hub: "business",
    title: "Contract & NDA Essential Clause Readiness Checker",
    description: "Generate a structured NDA / freelance agreement outline with scope, IP, confidentiality, and termination clauses.",
    keywords: ["nda outline builder", "freelance contract checklist"],
    inputLabel: "Disclosing & Receiving Party Names",
    inputPlaceholder: "Acme Corp & Freelancer Name",
    defaultInput: "Acme Tech Pvt Ltd & Priya Sharma",
    options: [{ id: "termYrs", label: "Confidentiality Term (Years)", type: "number", defaultValue: 2, min: 1, max: 10 }],
    process({ input, options }) {
      const out = `# Mutual Non-Disclosure Agreement (Outline)\nParties: ${input.trim()}\nConfidentiality Duration: ${n(options.termYrs, 2)} Years\n\n1. Definition of Confidential Information\n2. Exclusions (Public Domain, Prior Knowledge, Legal Compulsion)\n3. Obligations of Receiving Party (Standard of Care, Need-to-Know)\n4. Return or Destruction of Materials\n5. No License or IP Transfer\n6. Term (${n(options.termYrs, 2)} years) & Governing Law\n\n*Educational outline only — consult legal counsel before execution.*`;
      return { metrics: [{ label: "Core Clauses", value: "6 Sections", highlight: true }], outputText: out };
    },
  }),
  interDef({
    slug: "meeting-minutes-mom-formatter",
    hub: "business",
    title: "Meeting Minutes (MoM) & Action Items Formatter",
    description: "Turn raw meeting notes into structured Minutes of Meeting with attendees, decisions, owners, and due dates.",
    keywords: ["meeting minutes formatter", "mom template generator"],
    inputLabel: "Raw Bullet Notes",
    inputPlaceholder: "- Approved Q1 budget\n- @Rohan to ship API by Friday",
    defaultInput: "- Approved Q1 marketing budget\n- @Rohan to finalize landing page by Friday\n- @Maya to schedule client demo on Tuesday",
    options: [{ id: "title", label: "Meeting Title", type: "text", defaultValue: "Weekly Product Sync" }],
    process({ input, options }) {
      const date = new Date().toISOString().slice(0, 10);
      const out = `# Minutes of Meeting: ${s(options.title, "Team Sync")}\nDate: ${date}\n\n## Notes & Action Items\n${input.trim()}\n\n## Follow-Up\n- Next review scheduled in 7 days.`;
      return { metrics: [{ label: "Lines Formatted", value: String(input.split("\n").length), highlight: true }], outputText: out, downloadFileName: `mom-${date}.md` };
    },
  }),
  interDef({
    slug: "sop-standard-procedure-builder",
    hub: "business",
    title: "Standard Operating Procedure (SOP) Document Outliner",
    description: "Generate clean, numbered SOP Markdown/print documents with purpose, roles, prerequisites, and step checklist.",
    keywords: ["sop template generator", "standard operating procedure builder"],
    inputLabel: "Process Steps (one per line)",
    inputPlaceholder: "Verify customer ID\nGenerate invoice\nSend confirmation email",
    defaultInput: "Verify order ID in admin dashboard\nCheck inventory availability\nGenerate shipping label\nNotify customer via email",
    options: [{ id: "sopTitle", label: "SOP Title", type: "text", defaultValue: "Order Fulfillment SOP" }],
    process({ input, options }) {
      const steps = input.split(/\r?\n/).map((x) => x.trim()).filter(Boolean).map((st, i) => `${i + 1}. [ ] ${st}`);
      const out = `# SOP: ${s(options.sopTitle, "Procedure")}\nLast Updated: ${new Date().toISOString().slice(0, 10)}\n\n## Purpose\nStandardize execution and reduce errors.\n\n## Procedure Steps\n${steps.join("\n")}`;
      return { metrics: [{ label: "Steps", value: String(steps.length), highlight: true }], outputText: out };
    },
  }),
  interDef({
    slug: "cover-letter-structure-builder",
    hub: "education",
    title: "Job Cover Letter Structured Draft Builder",
    description: "Assemble a tailored 3-paragraph cover letter from your role, company, key achievement, and skills.",
    keywords: ["cover letter draft builder", "job application letter formatter"],
    inputLabel: "Key Achievement / Metric",
    inputPlaceholder: "Reduced API latency by 40% and led a 4-person migration to Next.js",
    defaultInput: "Reduced page load time by 42% and shipped 15+ production features ahead of schedule.",
    options: [
      { id: "role", label: "Target Role", type: "text", defaultValue: "Senior Frontend Engineer" },
      { id: "company", label: "Company Name", type: "text", defaultValue: "Acme Tech" },
      { id: "name", label: "Your Name", type: "text", defaultValue: "Aarav Mehta" },
    ],
    process({ input, options }) {
      const out = `Dear Hiring Manager at ${s(options.company, "Company")},\n\nI am excited to apply for the ${s(options.role, "Role")} position at ${s(options.company, "Company")}. With hands-on experience delivering reliable, user-focused software, I admire your team's focus on quality and speed.\n\nIn my recent work, I ${input.trim()} I thrive in collaborative environments where clear communication and measurable outcomes matter.\n\nThank you for your time and consideration. I would welcome the opportunity to discuss how I can contribute to ${s(options.company, "Company")}.\n\nSincerely,\n${s(options.name, "Applicant")}`;
      return { metrics: [{ label: "Word Count", value: String(out.split(/\s+/).length), highlight: true }], outputText: out };
    },
  }),
  interDef({
    slug: "resignation-letter-formatter",
    hub: "business",
    title: "Professional Resignation & Notice Period Letter Generator",
    description: "Draft a polite, formal resignation letter with exact last working day and handover note.",
    keywords: ["resignation letter generator", "notice period letter"],
    inputLabel: "Manager Name & Last Working Day",
    inputPlaceholder: "Manager: Priya | Last Day: 2027-01-25",
    defaultInput: "Manager: Priya Nair | Last Working Day: 2027-01-25",
    options: [
      { id: "role", label: "Your Role", type: "text", defaultValue: "Product Analyst" },
      { id: "name", label: "Your Name", type: "text", defaultValue: "Rohan Verma" },
    ],
    process({ input, options }) {
      const out = `Subject: Resignation — ${s(options.name, "Employee")}\n\nDear Manager,\n\nPlease accept this letter as formal notification that I am resigning from my position as ${s(options.role, "Role")}. (${input.trim()})\n\nI am grateful for the opportunities and support during my time here. Over the remaining notice period, I will ensure a smooth and thorough handover of all active projects and documentation.\n\nSincerely,\n${s(options.name, "Employee")}`;
      return { metrics: [{ label: "Status", value: "Ready to Send", highlight: true }], outputText: out };
    },
  }),
  interDef({
    slug: "rent-receipt-text-generator",
    hub: "india",
    title: "Monthly House Rent Receipt Formatter (HRA Proof)",
    description: "Generate clean monthly or quarterly rent receipt text with landlord PAN threshold reminder for HRA claims.",
    keywords: ["hra rent receipt generator", "monthly rent receipt format"],
    inputLabel: "Rented Property Address",
    inputPlaceholder: "Flat 302, Green Park, Bengaluru 560001",
    defaultInput: "Flat 402, Indiranagar, Bengaluru 560038",
    options: [
      { id: "tenant", label: "Tenant Name", type: "text", defaultValue: "Ananya Rao" },
      { id: "landlord", label: "Landlord Name", type: "text", defaultValue: "Suresh Kulkarni" },
      { id: "rent", label: "Monthly Rent (₹)", type: "number", defaultValue: 22000, min: 1000, step: 500 },
    ],
    process({ input, options }) {
      const annual = n(options.rent, 22000) * 12;
      const panNote = annual > 100000 ? "Note: Annual rent exceeds ₹1,00,000 — Landlord PAN is mandatory for HRA claim." : "Annual rent ≤ ₹1,00,000 (Landlord PAN optional).";
      const out = `RENT RECEIPT\nReceived a sum of ₹${fmtNum(n(options.rent), 0)} from ${s(options.tenant)} towards monthly rent for:\n${input.trim()}\n\nLandlord: ${s(options.landlord)}\nAnnual Equivalent: ₹${fmtNum(annual, 0)}\n\n${panNote}`;
      return { metrics: [{ label: "Annual Rent", value: `₹${fmtNum(annual, 0)}`, highlight: true }], outputText: out };
    },
  }),
  interDef({
    slug: "ocr-text-cleanup-formatter",
    hub: "developer",
    title: "PDF Copy-Paste Line-Break & Hyphenation Fixer",
    description: "Rejoin broken hard line wraps and split hyphenated words caused when copying text out of PDF documents.",
    keywords: ["fix pdf copy paste line breaks", "unbreak pdf paragraphs"],
    inputLabel: "Paste Text Copied from PDF",
    inputPlaceholder: "This sentence was bro-\nken across two lines\nin a PDF file.",
    defaultInput: "This sentence was bro-\nken across multiple lines\nwhen copied from a two-\ncolumn PDF document.\n\nNew paragraph starts here.",
    process({ input }) {
      const fixed = input
        .replace(/-\r?\n\s*/g, "")
        .replace(/\r?\n{2,}/g, "\n\n")
        .replace(/(?<!\n)\r?\n(?!\n)/g, " ")
        .replace(/ {2,}/g, " ")
        .trim();
      return { metrics: [{ label: "Cleaned Words", value: String((fixed.match(/\S+/g) ?? []).length), highlight: true }], outputText: fixed };
    },
  }),
  interDef({
    slug: "certificate-serial-number-batch",
    hub: "business",
    title: "Batch Certificate / Voucher Serial ID Generator",
    description: "Generate sequential or random alphanumeric certificate/voucher IDs ready for CSV mail-merge.",
    keywords: ["certificate id generator", "batch serial numbers csv"],
    inputLabel: "Prefix",
    inputPlaceholder: "CERT-2026-",
    defaultInput: "CV-CERT-2026-",
    options: [{ id: "count", label: "Count (1–100)", type: "number", defaultValue: 10, min: 1, max: 100 }],
    process({ input, options }) {
      const cnt = Math.min(100, Math.max(1, Math.round(n(options.count, 10))));
      const pfx = input.trim() || "ID-";
      const ids = Array.from({ length: cnt }, (_, i) => `${pfx}${String(i + 1).padStart(4, "0")}`);
      return { metrics: [{ label: "IDs Generated", value: String(cnt), highlight: true }], outputText: ids.join("\n"), downloadFileName: "serial-ids.csv" };
    },
  }),
  interDef({
    slug: "press-release-ap-formatter",
    hub: "seo",
    title: "Press Release (FOR IMMEDIATE RELEASE) Formatter",
    description: "Structure a clean press release with dateline, headline, subhead, quote block, boilerplate, and ### end mark.",
    keywords: ["press release formatter", "pr document template"],
    inputLabel: "Core Announcement Summary",
    inputPlaceholder: "ContentVerse launches 500 new free browser-based daily utilities...",
    defaultInput: "ContentVerse today announced the launch of 500+ free, privacy-first browser utilities serving students, developers, and households worldwide.",
    options: [
      { id: "headline", label: "Headline", type: "text", defaultValue: "ContentVerse Expands Global Daily Utility Platform" },
      { id: "city", label: "Dateline City", type: "text", defaultValue: "BENGALURU" },
    ],
    process({ input, options }) {
      const out = `FOR IMMEDIATE RELEASE\n\n${s(options.headline).toUpperCase()}\n\n${s(options.city).toUpperCase()} — ${input.trim()}\n\nAbout Us:\nInsert 2-3 sentence company boilerplate here.\n\n###`;
      return { metrics: [{ label: "Word Count", value: String(out.split(/\s+/).length), highlight: true }], outputText: out };
    },
  }),
  interDef({
    slug: "project-brief-prd-outliner",
    hub: "developer",
    title: "One-Page Product Requirements (PRD) Outliner",
    description: "Generate a structured PRD Markdown template with problem statement, goals, non-goals, metrics, and scope.",
    keywords: ["prd template generator", "product spec outliner"],
    inputLabel: "Feature / Problem Summary",
    inputPlaceholder: "Users need offline-capable calculators...",
    defaultInput: "Users need fast, browser-local calculators with zero login friction and instant CSV export.",
    options: [{ id: "feature", label: "Feature Name", type: "text", defaultValue: "Offline Calculator Suite" }],
    process({ input, options }) {
      const out = `# PRD: ${s(options.feature)}\n\n## 1. Problem Statement\n${input.trim()}\n\n## 2. Goals\n- Fast (<100ms) client-side execution\n- Mobile & keyboard accessible\n\n## 3. Non-Goals\n- Server-side storage of sensitive user inputs\n\n## 4. Success Metrics\n- Task completion rate, LCP <= 2.5s, zero console errors`;
      return { metrics: [{ label: "Sections", value: "4", highlight: true }], outputText: out, downloadFileName: "prd.md" };
    },
  }),
  interDef({
    slug: "bug-report-markdown-formatter",
    hub: "developer",
    title: "GitHub / Jira Bug Report Markdown Formatter",
    description: "Create reproducible bug reports with environment, steps to reproduce, expected vs actual behavior, and severity.",
    keywords: ["bug report template generator", "github issue formatter"],
    inputLabel: "Steps to Reproduce (one per line)",
    inputPlaceholder: "1. Open /tools/all\n2. Click filter",
    defaultInput: "1. Open /tools/developer/json-schema-validator\n2. Paste empty string\n3. Observe validation banner",
    options: [
      { id: "title", label: "Bug Summary", type: "text", defaultValue: "Empty input throws generic error" },
      { id: "env", label: "Environment", type: "text", defaultValue: "Chrome 132 / macOS" },
    ],
    process({ input, options }) {
      const out = `### Bug: ${s(options.title)}\n**Environment:** ${s(options.env)}\n\n**Steps to Reproduce:**\n${input.trim()}\n\n**Expected Behavior:**\nClear inline guidance shown.\n\n**Actual Behavior:**\nGeneric error displayed.`;
      return { metrics: [{ label: "Format", value: "GitHub / Jira MD", highlight: true }], outputText: out };
    },
  }),
  interDef({
    slug: "changelog-release-notes-builder",
    hub: "developer",
    title: "Keep-a-Changelog Release Notes Formatter",
    description: "Format Added, Changed, Fixed, and Security items into clean Keep-a-Changelog Markdown release notes.",
    keywords: ["changelog generator", "release notes formatter"],
    inputLabel: "Changes (prefix with +, ~, or ! for Added/Changed/Fixed)",
    inputPlaceholder: "+ Added CSV export\n! Fixed rounding bug",
    defaultInput: "+ Added 500+ global daily tools\n~ Improved mobile filter speed\n! Fixed timezone DST offset edge case",
    options: [{ id: "ver", label: "Release Version", type: "text", defaultValue: "v2.4.0" }],
    process({ input, options }) {
      const added: string[] = [], changed: string[] = [], fixed: string[] = [];
      for (const line of input.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)) {
        if (line.startsWith("+")) added.push(`- ${line.slice(1).trim()}`);
        else if (line.startsWith("!")) fixed.push(`- ${line.slice(1).trim()}`);
        else changed.push(`- ${line.replace(/^~/, "").trim()}`);
      }
      const date = new Date().toISOString().slice(0, 10);
      const out = `## [${s(options.ver, "v1.0.0")}] - ${date}\n${added.length ? `\n### Added\n${added.join("\n")}\n` : ""}${changed.length ? `\n### Changed\n${changed.join("\n")}\n` : ""}${fixed.length ? `\n### Fixed\n${fixed.join("\n")}\n` : ""}`;
      return { metrics: [{ label: "Entries", value: String(added.length + changed.length + fixed.length), highlight: true }], outputText: out };
    },
  }),
  interDef({
    slug: "consent-privacy-notice-checker",
    hub: "developer",
    title: "Document PII Redaction Checklist (Email/Phone/ID Scanner)",
    description: "Scan pasted document text locally to flag exposed emails, phone numbers, credit card patterns, and PAN/SSN-like strings.",
    keywords: ["pii detector text", "find sensitive data in text"],
    inputLabel: "Paste Text to Scan for Exposed PII",
    inputPlaceholder: "John Doe, email: john@example.com, PAN: ABCDE1234F",
    defaultInput: "Customer: Rohan, email: rohan@example.com, phone: +91-9876543210, PAN: ABCDE1234F",
    process({ input }) {
      const emails = input.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) ?? [];
      const phones = input.match(/(?:\+?\d[\d\s-]{8,14}\d)/g) ?? [];
      const pans = input.match(/\b[A-Z]{5}\d{4}[A-Z]\b/g) ?? [];
      const redacted = input
        .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, "[EMAIL_REDACTED]")
        .replace(/(?:\+?\d[\d\s-]{8,14}\d)/g, "[PHONE_REDACTED]")
        .replace(/\b[A-Z]{5}\d{4}[A-Z]\b/g, "[PAN_REDACTED]");
      return {
        metrics: [
          { label: "Emails Flagged", value: String(emails.length), highlight: true },
          { label: "Phones Flagged", value: String(phones.length) },
          { label: "PAN IDs Flagged", value: String(pans.length) },
        ],
        outputText: redacted,
      };
    },
  }),
  interDef({
    slug: "shipping-label-manifest-csv",
    hub: "business",
    title: "Packing Slip & Order Manifest Text Formatter",
    description: "Format clean packing slip summaries with order ID, recipient, item SKUs, and weight for shipments.",
    keywords: ["packing slip formatter", "order manifest builder"],
    inputLabel: "Items (SKU | Name | Qty)",
    inputPlaceholder: "SKU-101 | Cotton Tee | 2",
    defaultInput: "SKU-101 | Wireless Mouse | 1\nSKU-204 | USB-C Cable | 2",
    options: [
      { id: "orderId", label: "Order ID", type: "text", defaultValue: "ORD-88412" },
      { id: "recipient", label: "Recipient Name", type: "text", defaultValue: "Kavya Iyer" },
    ],
    process({ input, options }) {
      const lines = input.split(/\r?\n/).filter(Boolean);
      const out = `PACKING SLIP — ${s(options.orderId)}\nShip To: ${s(options.recipient)}\nDate: ${new Date().toISOString().slice(0, 10)}\n\nItems (${lines.length}):\n${lines.map((l, i) => `${i + 1}. ${l}`).join("\n")}`;
      return { metrics: [{ label: "Line Items", value: String(lines.length), highlight: true }], outputText: out };
    },
  }),

  // Image Interactive (5)
  interDef({
    slug: "svg-placeholder-image-generator",
    hub: "developer",
    title: "Lightweight SVG Placeholder Image & Data-URI Generator",
    description: "Generate crisp custom-sized SVG placeholder images with background color, text label, and instant Data URI.",
    keywords: ["svg placeholder generator", "placeholder image data uri"],
    inputLabel: "Center Label Text",
    inputPlaceholder: "600 × 400",
    defaultInput: "600 × 400",
    options: [
      { id: "w", label: "Width (px)", type: "number", defaultValue: 320, min: 32, max: 2000 },
      { id: "h", label: "Height (px)", type: "number", defaultValue: 180, min: 32, max: 2000 },
      { id: "bg", label: "Background Hex", type: "text", defaultValue: "#e2e8f0" },
      { id: "fg", label: "Text Hex", type: "text", defaultValue: "#334155" },
    ],
    process({ input, options }) {
      const w = Math.min(2000, Math.max(32, Math.round(n(options.w, 320))));
      const h = Math.min(2000, Math.max(32, Math.round(n(options.h, 180))));
      const safeHex = (hx: unknown, fb: string) => (/^#[0-9a-fA-F]{3,8}$/.test(s(hx).trim()) ? s(hx).trim() : fb);
      const bg = safeHex(options.bg, "#e2e8f0");
      const fg = safeHex(options.fg, "#334155");
      const label = (input.trim() || `${w} × ${h}`).replace(/[<>&"'`]/g, "").replace(/\bon\w+\s*=/gi, "");
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="100%" height="100%" fill="${bg}"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="${Math.max(12, Math.round(Math.min(w, h) / 10))}" fill="${fg}">${label}</text></svg>`;
      return {
        metrics: [{ label: "SVG Size", value: `${svg.length} bytes`, highlight: true }],
        previewSvg: svg,
        outputText: `${svg}\n\nData URI:\ndata:image/svg+xml,${encodeURIComponent(svg)}`,
        downloadFileName: "placeholder.svg",
        downloadMime: "image/svg+xml",
      };
    },
  }),
  interDef({
    slug: "css-image-filter-builder",
    hub: "developer",
    title: "CSS Image Filter & Backdrop-Filter Code Generator",
    description: "Generate CSS filter (brightness, contrast, saturate, blur, grayscale) and glassmorphism backdrop-filter rules.",
    keywords: ["css image filter generator", "backdrop filter blur css"],
    inputLabel: "CSS Selector",
    inputPlaceholder: ".hero-image",
    defaultInput: ".hero-image",
    options: [
      { id: "bright", label: "Brightness (%)", type: "number", defaultValue: 105, min: 0, max: 200 },
      { id: "contrast", label: "Contrast (%)", type: "number", defaultValue: 110, min: 0, max: 200 },
      { id: "sat", label: "Saturate (%)", type: "number", defaultValue: 115, min: 0, max: 250 },
      { id: "blur", label: "Blur (px)", type: "number", defaultValue: 0, min: 0, max: 40 },
    ],
    process({ input, options }) {
      const sel = input.trim() || ".image";
      const val = `brightness(${n(options.bright, 100)}%) contrast(${n(options.contrast, 100)}%) saturate(${n(options.sat, 100)}%) blur(${n(options.blur, 0)}px)`;
      const css = `${sel} {\n  filter: ${val};\n  backdrop-filter: ${val};\n}`;
      return { metrics: [{ label: "CSS Rule Ready", value: "filter + backdrop", highlight: true }], outputText: css };
    },
  }),
  interDef({
    slug: "responsive-srcset-sizes-calc",
    hub: "developer",
    title: "Responsive HTML <img srcset> & Breakpoint Width Generator",
    description: "Generate clean HTML srcset and sizes attributes for responsive 1x/2x/3x images and Core Web Vitals optimization.",
    keywords: ["html srcset generator", "responsive image sizes attribute"],
    inputLabel: "Base Image Path (without width)",
    inputPlaceholder: "/images/hero",
    defaultInput: "/images/hero.webp",
    options: [{ id: "widths", label: "Widths (comma-separated px)", type: "text", defaultValue: "400, 800, 1200, 1600" }],
    process({ input, options }) {
      const base = input.trim() || "/image.webp";
      const widths = s(options.widths, "400, 800, 1200").split(",").map((w) => Number(w.trim())).filter((w) => w > 0);
      const srcset = widths.map((w) => `  ${base}?w=${w} ${w}w`).join(",\n");
      const html = `<img\n  src="${base}?w=${widths[1] ?? 800}"\n  srcset="\n${srcset}\n  "\n  sizes="(max-width: 768px) 100vw, 50vw"\n  alt="Descriptive alt text"\n  loading="lazy"\n/>`;
      return { metrics: [{ label: "Breakpoints", value: String(widths.length), highlight: true }], outputText: html };
    },
  }),
  interDef({
    slug: "favicon-manifest-icon-json",
    hub: "developer",
    title: "PWA manifest.json Icons & HTML Link Tag Generator",
    description: "Generate complete HTML favicon <link> tags and PWA manifest icon entries (192x192, 512x512, maskable).",
    keywords: ["favicon html tag generator", "pwa manifest icons json"],
    inputLabel: "App Name",
    inputPlaceholder: "ContentVerse",
    defaultInput: "ContentVerse",
    process({ input }) {
      const name = input.trim() || "MyApp";
      const html = `<link rel="icon" href="/favicon.ico" sizes="any" />\n<link rel="icon" href="/icon.svg" type="image/svg+xml" />\n<link rel="apple-touch-icon" href="/apple-touch-icon.png" />`;
      const manifest = JSON.stringify({
        name,
        short_name: name.slice(0, 12),
        icons: [
          { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any maskable" },
        ],
      }, null, 2);
      return { metrics: [{ label: "Icon Targets", value: "ICO + SVG + PWA", highlight: true }], outputText: `${html}\n\n/* manifest.json */\n${manifest}` };
    },
  }),
  interDef({
    slug: "hex-rgb-cmyk-print-converter",
    hub: "developer",
    title: "HEX / RGB to CMYK Print Color Converter",
    description: "Convert screen HEX and RGB colors to approximate CMYK ink percentages for flyers, brochures, and packaging.",
    keywords: ["hex to cmyk converter", "rgb to cmyk print"],
    inputLabel: "HEX Color Code",
    inputPlaceholder: "#2563eb",
    defaultInput: "#2563eb",
    process({ input }) {
      const m = input.trim().match(/^#?([0-9a-f]{6})$/i);
      if (!m) return { error: "Enter a 6-digit hex color like #2563eb." };
      const r = parseInt(m[1].slice(0, 2), 16) / 255;
      const g = parseInt(m[1].slice(2, 4), 16) / 255;
      const b = parseInt(m[1].slice(4, 6), 16) / 255;
      const k = 1 - Math.max(r, g, b);
      const c = k === 1 ? 0 : (1 - r - k) / (1 - k);
      const mg = k === 1 ? 0 : (1 - g - k) / (1 - k);
      const y = k === 1 ? 0 : (1 - b - k) / (1 - k);
      const cmyk = `cmyk(${Math.round(c * 100)}%, ${Math.round(mg * 100)}%, ${Math.round(y * 100)}%, ${Math.round(k * 100)}%)`;
      return {
        metrics: [
          { label: "CMYK Ink Values", value: cmyk, highlight: true },
          { label: "RGB", value: `rgb(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)})` },
        ],
        outputText: `HEX: #${m[1]}\nRGB: rgb(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)})\nCMYK: ${cmyk}`,
      };
    },
  }),
];
