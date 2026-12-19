/**
 * Useful-news structure for newly rewritten stories.
 * Facts stay limited to the source text. Existing published posts are not rewritten here.
 */

import type { ToiRssItem } from "@/lib/seo/toi-rss";

export const USEFUL_NEWS_KEYWORD = "news-useful";

const REQUIRED_HEADINGS = [
  "summary",
  "what happened",
  "official source",
  "impact for readers in india",
  "what you can do next",
  "confirmed and not confirmed",
  "sources",
] as const;

const OFFICIAL_NAMES = [
  "Supreme Court",
  "High Court",
  "Election Commission",
  "Reserve Bank of India",
  "SEBI",
  "IRCTC",
  "Indian Railways",
  "Income Tax",
  "GST Council",
  "CBDT",
  "CBI",
  "Enforcement Directorate",
  "NIA",
  "IMD",
  "ISRO",
  "RBI",
  "NITI Aayog",
  "Parliament",
  "Lok Sabha",
  "Rajya Sabha",
  "police",
  "Ministry",
];

type TopicHelp = {
  match: RegExp;
  steps: string[];
  tools: { href: string; label: string }[];
};

const TOPIC_HELP: TopicHelp[] = [
  {
    match:
      /\b(train|railway|railways|irctc|pnr|vande bharat|rajdhani|shatabdi|platform)\b/i,
    steps: [
      "For a railway complaint, use the official RailMadad page: https://railmadad.indianrailways.gov.in",
      "Indian Railways public helpline, where the issue is a rail service matter: 139",
      "These are general official channels. This article does not confirm that a complaint was filed in this case.",
    ],
    tools: [
      { href: "/tools/pnr-status", label: "PNR Status" },
      { href: "/tools/train-running-status", label: "Train Running Status" },
    ],
  },
  {
    match: /\b(income tax|itr|tds|tax refund|salary tax)\b/i,
    steps: [
      "Income-tax filing and refund status stay on the official portal: https://www.incometax.gov.in",
      "This article does not confirm any individual tax result.",
    ],
    tools: [
      { href: "/tools/salary-tax-calculator", label: "Salary Tax Calculator" },
    ],
  },
  {
    match: /\b(gst|gstin)\b/i,
    steps: [
      "GST registration and return information stay on the official portal: https://www.gst.gov.in",
      "This article does not confirm any taxpayer's live GST status.",
    ],
    tools: [
      { href: "/tools/gst-calculator", label: "GST Calculator" },
      { href: "/tools/pan-gstin-checker", label: "PAN / GSTIN Check" },
    ],
  },
  {
    match: /\b(ifsc|neft|rtgs|imps|bank branch)\b/i,
    steps: [
      "Match the bank branch from the IFSC printed by the bank before a transfer.",
      "This article does not confirm that any transfer in the news has settled.",
    ],
    tools: [{ href: "/tools/ifsc-finder", label: "IFSC Finder" }],
  },
  {
    match: /\b(emi|home loan|car loan|personal loan|repo rate)\b/i,
    steps: [
      "Loan EMI depends on the lender's sanctioned rate and tenure. Use the lender's own statement for the amount due.",
    ],
    tools: [{ href: "/tools/emi-calculator", label: "EMI Calculator" }],
  },
  {
    match: /\b(voter|epic|electoral roll|election commission|lok sabha election)\b/i,
    steps: [
      "Voter-roll search stays on the Election Commission service: https://electoralsearch.eci.gov.in",
      "This article does not confirm any person's enrolment.",
    ],
    tools: [{ href: "/tools/election-info", label: "Voter ID / EPIC Check" }],
  },
];

export function isUsefulNewsArticle(content: string): boolean {
  const headings = sectionHeadings(content);
  return REQUIRED_HEADINGS.every((heading) => headings.has(heading));
}

export type UsefulNewsSections = {
  summary: string;
  whatHappened: string;
  officialSource: string;
  impact: string;
  nextSteps: string;
  confirmed: string;
  relatedTools: string;
  sources: string;
};

export function parseUsefulNewsSections(
  content: string
): UsefulNewsSections | null {
  if (!isUsefulNewsArticle(content)) return null;
  const sections = splitSections(content);
  return {
    summary: sections.get("summary") || "",
    whatHappened: sections.get("what happened") || "",
    officialSource: sections.get("official source") || "",
    impact: sections.get("impact for readers in india") || "",
    nextSteps: sections.get("what you can do next") || "",
    confirmed: sections.get("confirmed and not confirmed") || "",
    relatedTools: sections.get("related tools") || "",
    sources: sections.get("sources") || "",
  };
}

/** News body used for the existing length gate, without utility sections. */
export function usefulNewsNarrative(content: string): string {
  const sections = splitSections(content);
  const narrative = [
    sections.get("summary") || "",
    sections.get("what happened") || "",
  ]
    .join("\n\n")
    .trim();
  return narrative || content.trim();
}

export function applyUsefulNewsFormat(
  content: string,
  item: ToiRssItem,
  categorySlug: string
): string {
  const cleaned = redactPrivateIds(content.trim());
  const source = sourceBlob(item);
  const useful = isUsefulNewsArticle(cleaned)
    ? cleaned
    : buildUsefulArticle(cleaned, item, categorySlug, source);

  return redactPrivateIds(
    ensureSourcesAndTools(useful, item, `${source}\n${cleaned}`)
  );
}

function buildUsefulArticle(
  narrative: string,
  item: ToiRssItem,
  categorySlug: string,
  source: string
): string {
  const story = narrative.trim() || source;
  const summary = summarize(story);
  const officials = namedOfficials(source);
  const help = topicHelp(`${item.title}\n${source}\n${categorySlug}`);
  const confirmed = confirmedBullets(story);

  const parts = [
    "## Summary",
    summary,
    "## What happened",
    story,
    "## Official source",
    officials.length
      ? `The source report names ${joinNames(officials)}. This article adds no official order, penalty, or statement that is absent from that report.`
      : "The available source text does not name a separate official order or authority beyond the report itself.",
    "## Impact for readers in India",
    `The source report is about: ${item.title}. Any effect on readers is limited to what that report states. This article does not estimate losses, penalties, or a wider national effect beyond the source.`,
    "## What you can do next",
    help.steps.length
      ? help.steps.map((step) => `- ${step}`).join("\n")
      : "The source report does not set out an extra step. Use the source link below for later updates.",
    "## Confirmed and not confirmed",
    [
      "Confirmed in the source report:",
      ...confirmed.map((line) => `- ${line}`),
      "",
      "Not confirmed here: any detail, outcome, penalty, or later official action that the source report does not state.",
    ].join("\n"),
    "## Related tools",
    relatedToolsMarkdown(help.tools),
    "## Sources",
    sourcesMarkdown(item),
  ];

  return parts.join("\n\n");
}

function ensureSourcesAndTools(
  content: string,
  item: ToiRssItem,
  topicText: string
): string {
  const help = topicHelp(topicText);
  let next = replaceSection(content, "Related tools", relatedToolsMarkdown(help.tools));
  const sources = sectionBody(next, "sources");
  if (!sources || (item.link && !sources.includes(item.link))) {
    next = replaceSection(next, "Sources", sourcesMarkdown(item, sources));
  }
  return next.trim();
}

function relatedToolsMarkdown(tools: { href: string; label: string }[]): string {
  if (!tools.length) {
    return "No matching ContentVerse tool is needed for this report.";
  }
  return tools.map((tool) => `- [${tool.label}](${tool.href})`).join("\n");
}

function sourcesMarkdown(item: ToiRssItem, existing?: string): string {
  const lines = [
    `- Original headline: ${item.title}`,
    item.link ? `- Source report: ${item.link}` : "",
    item.publishedAt ? `- Source date: ${item.publishedAt}` : "",
  ].filter(Boolean);
  const prior = (existing || "").trim();
  if (prior && item.link && prior.includes(item.link)) return prior;
  if (prior && !item.link) return prior;
  return lines.join("\n");
}

function topicHelp(text: string): { steps: string[]; tools: { href: string; label: string }[] } {
  const steps: string[] = [];
  const tools: { href: string; label: string }[] = [];
  const seen = new Set<string>();
  for (const topic of TOPIC_HELP) {
    if (!topic.match.test(text)) continue;
    for (const step of topic.steps) {
      if (!steps.includes(step)) steps.push(step);
    }
    for (const tool of topic.tools) {
      if (seen.has(tool.href)) continue;
      seen.add(tool.href);
      tools.push(tool);
    }
  }
  return { steps, tools };
}

function namedOfficials(source: string): string[] {
  const found: string[] = [];
  for (const name of OFFICIAL_NAMES) {
    const re = new RegExp(`\\b${escapeRegExp(name)}\\b`, "i");
    if (re.test(source) && !found.some((item) => item.toLowerCase() === name.toLowerCase())) {
      found.push(name);
    }
  }
  return found.slice(0, 4);
}

function confirmedBullets(story: string): string[] {
  const plain = story
    .replace(/^#+\s+.*$/gm, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
  const sentences = plain
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.length > 40)
    .slice(0, 4);
  return sentences.length ? sentences : [plain.slice(0, 220) || "The source report is the basis for this article."];
}

function summarize(story: string): string {
  const plain = story
    .replace(/^#+\s+.*$/gm, "")
    .replace(/\s+/g, " ")
    .trim();
  const sentences = plain
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean)
    .slice(0, 3);
  return sentences.join(" ") || plain.slice(0, 280);
}

function sourceBlob(item: ToiRssItem): string {
  return [item.title, item.description || "", item.articleBody || ""]
    .join("\n")
    .trim();
}

function splitSections(content: string): Map<string, string> {
  const sections = new Map<string, string>();
  const chunks = content.split(/^##\s+/m);
  for (const chunk of chunks.slice(1)) {
    const newline = chunk.indexOf("\n");
    const heading = (newline === -1 ? chunk : chunk.slice(0, newline))
      .trim()
      .toLowerCase();
    const body = (newline === -1 ? "" : chunk.slice(newline + 1)).trim();
    if (heading) sections.set(heading, body);
  }
  return sections;
}

function sectionHeadings(content: string): Set<string> {
  return new Set(splitSections(content).keys());
}

function sectionBody(content: string, heading: string): string {
  return splitSections(content).get(heading.toLowerCase()) || "";
}

const SECTION_ORDER = [
  "summary",
  "what happened",
  "official source",
  "impact for readers in india",
  "what you can do next",
  "confirmed and not confirmed",
  "related tools",
  "sources",
];

const SECTION_LABELS: Record<string, string> = {
  summary: "Summary",
  "what happened": "What happened",
  "official source": "Official source",
  "impact for readers in india": "Impact for readers in India",
  "what you can do next": "What you can do next",
  "confirmed and not confirmed": "Confirmed and not confirmed",
  "related tools": "Related tools",
  sources: "Sources",
};

function replaceSection(content: string, heading: string, body: string): string {
  const sections = splitSections(content);
  sections.set(heading.toLowerCase(), body.trim());
  const keys = [
    ...SECTION_ORDER.filter((key) => sections.has(key)),
    ...[...sections.keys()].filter((key) => !SECTION_ORDER.includes(key)),
  ];
  return keys
    .map((key) => {
      const label =
        SECTION_LABELS[key] ||
        key.replace(/\b\w/g, (letter) => letter.toUpperCase());
      return `## ${label}\n\n${sections.get(key) || ""}`.trim();
    })
    .join("\n\n");
}

function redactPrivateIds(text: string): string {
  return text
    .replace(/\b(?:aadhaar|aadhar)\s*(?:no\.?|number)?\s*[:#-]?\s*\d[\d\s-]{10,16}\d/gi, "Aadhaar number withheld")
    .replace(/\bPNR\s*(?:no\.?|number)?\s*[:#-]?\s*\d{10}\b/gi, "PNR withheld");
}

function joinNames(names: string[]): string {
  if (names.length === 1) return names[0]!;
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(", ")}, and ${names[names.length - 1]}`;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
